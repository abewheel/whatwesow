import { describe, expect, it } from "vitest";
import {
  councilFacts,
  councilVisible,
  laterWhen,
  rotationNamed,
  standingRules,
  waterFact,
} from "./council";
import { councilView } from "./dialog";
import { content, engine } from "./engine";
import { revealView } from "./view";
import type { FarmPolicy } from "../contracts/farm-policy";
import { seedQuote } from "../micro/money";
import { homesteadMicroState, type CropId, type Plot } from "../micro/state";
import { seasons, turnNumber, type CrisisRecord } from "../macro/state";
import { answerCrisis, answerOffer, endTurn } from "../game/crisis";
import { councilLedger, pendingCrisis } from "../game/crisis-rules";
import {
  advanceSeason,
  farmContext,
  homesteadState,
  parseState,
  type GameState,
} from "../game/state";

const sown = (...crops: CropId[]): Plot[] =>
  Array.from({ length: 9 }, (_, i) =>
    crops[i] ? { crop: crops[i], growth: 0 } : null,
  );
const card = (crisisId: string, key: string) =>
  content.cards.find((c) => c.crisis === crisisId && c.key === key)!.id;

/** A homestead farm at a turn: plots 1–9 sown with these crops, then empty. */
const farmAt = (
  turn: number,
  crises: CrisisRecord[],
  plots: Plot[],
  fields: Partial<GameState> = {},
) =>
  parseState({
    ...homesteadState(),
    crisisVersion: "legacy",
    year: Math.ceil(turn / 4),
    season: seasons[(turn - 1) % 4],
    crises,
    plots,
    ...fields,
  });
/** The farmhouse facts under the rules now, and what End turn then does. */
const outlook = (state: GameState) => ({
  council: councilFacts(state, farmContext(state)),
  next: advanceSeason(state),
});
const drySown = (...list: [CropId, number, boolean?][]): Plot[] =>
  Array.from({ length: 9 }, (_, i) =>
    list[i]
      ? {
          crop: list[i][0],
          growth: list[i][1],
          ...(list[i][2] ? { dry: true as const } : {}),
        }
      : null,
  );
// Real answers, replayed by the engine: no policy is forced.
const records = (picks: string[], turns: number[]): CrisisRecord[] =>
  picks.map((pick, k) => ({
    id: content.params.runOrder[k],
    turn: turns[k],
    pick,
    ...(k === 1 ? { crop: "corn" } : k === 3 ? { crop: "pumpkin" } : {}),
  }));
/** Crisis 1 passes the wells (+40) or the water trade (+80). */
const wells = records(["D-LIB-P"], [6]),
  trade = records(["D-OBJ"], [6]);
/** Crisis 5 passes the wells again (+40), the public water company (0) or the water board (−40). */
const pumping = (turn: number) =>
  records(
    ["D-LIB-P", "B-LIB-P", "E-LIB-P:accept", "O-LIB-P:accept", "D-LIB-P"],
    [6, 10, 14, 19, turn],
  );
const atCost = (turn: number) =>
  records(
    ["D-LIB-P", "B-LIB-P", "E-LIB-P:accept", "O-LIB-P:accept", "D-PRO-M"],
    [6, 10, 14, 19, turn],
  );
const board = records(
  ["D-LIB-P", "B-SOC", "E-SOC", "O-SOC", "D-PRO-M"],
  [6, 10, 14, 19, 26],
);
const three = drySown(["tomato", 0], ["pumpkin", 0], ["corn", 1]);

describe("council rules in the farmhouse", () => {
  it("prices the drought water trade by the thirsty crops bought water does not reach", () => {
    const farm = {
      ...homesteadMicroState(),
      plots: sown("corn", "corn", "tomato", "turnip"),
    };
    const council = councilFacts(farm, {
      turn: 6,
      drought: true,
      policy: { waterTrade: { buy: 12, sell: 6 } },
    });
    expect(council.water).toEqual({
      thirsty: 3,
      unwatered: 3,
      buy: 36,
      sell: 18,
      traded: undefined,
      covered: false,
    });
    // Without the season's water outlook, no drought fact is guessed.
    expect(council.facts).toEqual([]);
    // Outside a drought the trade is a standing right, not a button.
    const later = councilFacts(farm, {
      turn: 7,
      policy: { waterTrade: { buy: 12, sell: 6 } },
    });
    expect(later.water).toBeUndefined();
    expect(later.facts).toContain(
      "In a drought you can buy water at 12 coins or sell your water rights at 6 per thirsty crop.",
    );
    const partly = councilFacts(
      { ...farm, water: { turn: 6, choice: "bought", plots: [1] } },
      { turn: 6, drought: true, policy: { waterTrade: { buy: 12, sell: 6 } } },
    );
    expect(partly.water).toMatchObject({ unwatered: 2, buy: 24, sell: 18 });
    expect(partly.water?.traded).toBe("bought");
    const traded = councilFacts(
      { ...farm, water: { turn: 6, choice: "sold" } },
      { turn: 6, drought: true, policy: { waterTrade: { buy: 12, sell: 6 } } },
    );
    expect(traded.water?.traded).toBe("sold");
  });
  it("states what a drought does to unprotected crops, and what End turn then does", () => {
    const plain = outlook(farmAt(6, wells, three));
    expect(plain.council.facts[0]).toBe(
      "Drought this season: 3 thirsty crops will dry to half yield.",
    );
    expect(plain.next.message).toContain("Drought: 3 thirsty crops dried");
    const none = outlook(farmAt(6, wells, drySown(["turnip", 0])));
    expect(none.council.facts[0]).toBe(
      "Drought this season: no thirsty crops are growing.",
    );
    // A crop that has already dried is not dried a second time.
    const dried = outlook(
      farmAt(26, pumping(26), drySown(["corn", 1, true], ["tomato", 0])),
    );
    expect(dried.council.facts[0]).toBe(
      "Drought this season: 1 thirsty crop will dry to half yield; 1 other already dried.",
    );
    expect(dried.next.message).toContain("Drought: 1 thirsty crop dried");
    // A drought lasts one season: the season after the meeting has none.
    const after = outlook(farmAt(27, pumping(26), three));
    expect(after.council.facts.join(" ")).not.toContain("Drought this season");
  });
  it("states bought, partly bought and sold water truthfully", () => {
    const unwatered = outlook(farmAt(6, trade, three));
    expect(unwatered.council.facts[0]).toBe(
      "Drought this season: 3 thirsty crops will dry to half yield unless you buy water.",
    );
    const some = farmAt(6, trade, three, {
      water: { turn: 6, choice: "bought", plots: [1, 2] },
    });
    const partly = outlook(some);
    expect(partly.council.facts[0]).toBe(
      "Drought this season: the water you bought keeps 2 thirsty crops from drying; 1 other will dry to half yield unless you buy water.",
    );
    expect(partly.council.water).toMatchObject({ unwatered: 1, buy: 12 });
    expect(partly.next.message).toContain("Drought: 1 thirsty crop dried");
    const all = outlook(
      farmAt(6, trade, three, {
        water: { turn: 6, choice: "bought", plots: [1, 2, 3] },
      }),
    );
    expect(all.council.facts[0]).toBe(
      "Drought this season: the water you bought keeps 3 thirsty crops from drying.",
    );
    expect(all.council.water).toMatchObject({ unwatered: 0, buy: 0 });
    expect(all.next.message).not.toContain("Drought");
    const sold = outlook(
      farmAt(6, trade, three, { water: { turn: 6, choice: "sold" } }),
    );
    expect(sold.council.facts[0]).toBe(
      "Drought this season: you sold your water, so 3 thirsty crops will dry to half yield.",
    );
    expect(sold.next.message).toContain("Drought: 3 thirsty crops dried");
  });
  it("states a working well and water at cost as watering every thirsty crop", () => {
    const well = outlook(
      farmAt(6, wells, three, {
        structures: [
          ...homesteadState().structures,
          { id: 2, kind: "well", row: 20, col: 20, level: 1 },
        ],
        nextStructureId: 3,
      }),
    );
    expect(well.council.facts[0]).toBe(
      "Drought this season: your well waters your 3 thirsty crops.",
    );
    expect(well.next.message).not.toContain("Drought");
    expect(well.council.facts).toContain(
      "A working well waters your thirsty crops in a drought.",
    );
    // With water rights too, selling them gives up the well's water.
    expect(
      councilFacts(farmAt(6, wells, three), {
        ...farmContext(farmAt(6, wells, three)),
        policy: { droughtWells: true, waterTrade: { buy: 12, sell: 6 } },
      }).facts,
    ).toContain(
      "A working well waters your thirsty crops in a drought, unless you sell your water rights.",
    );
    const company = outlook(farmAt(26, atCost(26), three));
    expect(company.council.facts[0]).toBe(
      "Drought this season: your 3 thirsty crops are watered, 1 coin each at End turn.",
    );
    expect(company.council.water).toBeUndefined();
    expect(company.next.message).not.toContain("Drought:");
    expect(company.next.message).toContain("Water at cost: −3 coins.");
  });
  it("states the water board's limit in its real numbers, in a drought and after", () => {
    const five = drySown(
      ["tomato", 0],
      ["tomato", 0],
      ["tomato", 0],
      ["tomato", 0],
      ["tomato", 0],
    );
    const drought = outlook(farmAt(26, board, five));
    expect(drought.council.facts[0]).toBe(
      "Drought this season: 3 of your 5 thirsty crops get water, but only enough to survive at half yield; the other 2 wither.",
    );
    expect(drought.next.message).toContain("Drought: 3 thirsty crops dried");
    expect(drought.next.message).toContain("2 thirsty crops withered");
    // The limit stands after the drought: the next spring's corn.
    const corn = drySown(
      ["corn", 0],
      ["corn", 0],
      ["corn", 0],
      ["corn", 0],
      ["corn", 0],
    );
    const spring = outlook(farmAt(29, board, corn));
    expect(spring.council.facts[0]).toBe(
      "Water limit: only 3 of your 5 thirsty crops get water at End turn; the other 2 wither.",
    );
    expect(spring.next.message).not.toContain("Drought");
    expect(spring.next.message).toContain("2 thirsty crops withered");
    const lone = outlook(farmAt(29, board, drySown(["corn", 0], ["corn", 0])));
    expect(lone.council.facts[0]).toBe(
      "Water limit: only 1 of your 2 thirsty crops gets water at End turn; the other one withers.",
    );
  });
  it("offers a price lock until one is signed, then states its term", () => {
    const farm = homesteadMicroState();
    const policy = { forwardContract: { mult: 0.85, seasons: 4 } };
    expect(councilFacts(farm, { turn: 37, policy }).lock).toEqual({
      label: "Lock in 85% for 4 seasons",
    });
    // The game ends at turn 160, so the lock cannot outlast it.
    expect(councilFacts(farm, { turn: 159, policy }).lock?.label).toBe(
      "Lock in 85% for 2 seasons",
    );
    const locked = councilFacts(
      { ...farm, contract: { from: 37, until: 40, mult: 0.85 } },
      { turn: 38, policy },
    );
    expect(locked.lock).toBeUndefined();
    expect(locked.facts).toContain(
      "Price locked at 85% through year 10 winter.",
    );
  });
  it("states debts, held sales, the sales limit, permits and the crop you may plant", () => {
    const farm = {
      ...homesteadMicroState(),
      owed: 25,
      held: 40,
      permits: [12],
      seasonSales: { turn: 11, count: 2 },
    };
    const { facts } = councilFacts(farm, {
      turn: 11,
      policy: {
        quota: 4,
        permitsRequired: true,
        assignedCrops: ["tomato"],
        recoveringCrops: ["corn"],
        cropPrices: { pumpkin: 0.75 },
      },
    });
    expect(facts).toEqual([
      "You owe 25 coins. Income pays it first.",
      "Held sales: 40 coins, paid next season.",
      "Sales allowed: 2 of 4 this season.",
      "Planting permit: none this season; next season's is filed.",
      "Crop you may plant this season: Tomato.",
      "Recovering from blight: Corn. It cannot be planted yet.",
      "Sale prices: Pumpkin 75%.",
    ]);
    const crash = Object.fromEntries(
      ["turnip", "carrot", "corn", "radish", "tomato", "pumpkin", "apple"].map(
        (id) => [id, 0.6],
      ),
    );
    expect(
      councilFacts(homesteadMicroState(), {
        turn: 37,
        policy: { cropPrices: crash },
      }).facts,
    ).toEqual(["Sale prices: everything at 60%."]);
    // A price ceiling of 1 caps a deal's price at 100%, so the farmhouse does not list it.
    // The council leaves that ceiling over a deal only where it takes what is above average.
    expect(
      councilFacts(homesteadMicroState(), {
        turn: 122,
        policy: {
          cropPrices: { pumpkin: 1.15, corn: 0.75 },
          fixedPrices: { pumpkin: 32, corn: 34 },
          priceCeiling: 1,
        },
      }).facts,
    ).toEqual(["Sale prices: Corn 75%."]);
    // A signed lock replaces those prices while it runs.
    expect(
      councilFacts(
        {
          ...homesteadMicroState(),
          contract: { from: 37, until: 40, mult: 0.85 },
        },
        { turn: 38, policy: { cropPrices: crash } },
      ).facts,
    ).toEqual(["Price locked at 85% through year 10 winter."]);
  });
  it("lists the standing rules of every answered crisis in the council's words", () => {
    const answered: CrisisRecord[] = [
      { id: "Drought", turn: 6, pick: card("Drought", "SOC") },
      { id: "Blight", turn: 13, crop: "corn", pick: card("Blight", "SOC") },
    ];
    const rules = (crises: CrisisRecord[]) =>
      councilFacts(
        { ...homesteadMicroState(), crises },
        { turn: 13, policy: {} },
      ).standing.map((rule) => `${rule.policy}: ${rule.text}`);
    expect(rules(answered)).toEqual([
      "You pay the county to check seed: You pay a fee every time you plant. Checked seed costs about a quarter more. It is treated to stop the disease, so you harvest 10% less. To keep the disease out of the soil, you can't plant the same crop twice in a row on one plot. If you break that rule, you pay a fine.",
    ]);
    // A crisis still waiting for its answer has passed no rule yet.
    expect(rules([answered[0], { ...answered[1], pick: undefined }])).toEqual(
      [],
    );
    expect(
      councilFacts(homesteadMicroState(), { turn: 1, policy: {} }),
    ).toEqual({ facts: [], standing: [], water: undefined, lock: undefined });
  });
});

// One fire turn per crisis in run order, as the timing table allows.
const fired = [6, 10, 14, 19, 26, 30, 34, 39];
/**
 * Real answers by card key, one meeting each; ":accept" or ":decline" answers a deal. `crops`
 * are the crops saved at the meetings, by meeting number. Today's saves move the council's
 * mood before its vote; `voteFirst` builds a save from before that change.
 */
const meetings = (
  answers: string[],
  crops: Record<number, CropId> = { 1: "corn", 3: "pumpkin", 7: "tomato" },
  voteFirst = false,
): CrisisRecord[] =>
  answers.map((answer, k) => {
    const [key, deal] = answer.split(":");
    const id = content.params.runOrder[k];
    return {
      id,
      turn: fired[k],
      pick: card(id, key) + (deal ? `:${deal}` : ""),
      ...(crops[k] ? { crop: crops[k] } : {}),
      ...(voteFirst ? {} : { shiftFirst: true as const }),
    };
  });
const every = (key: string, n: number) => Array<string>(n).fill(key);
/** The policies those meetings passed, by name. */
const passed = (crises: CrisisRecord[]) =>
  councilLedger(crises).map((record) => record.enactedName);
/** A policy with its name and its own lasting line, as content.json words them. */
const policyAt = (crisisId: string, pos: number) =>
  engine.policyAt(engine.crisisById[crisisId], pos);
/** The farmhouse's list in the season of the latest meeting, under that farm's own rules. */
const listed = (crises: CrisisRecord[]) => {
  const state = farmAt(crises.at(-1)!.turn, crises, sown());
  return councilFacts(state, farmContext(state)).standing.map(
    (rule) => `${rule.policy}: ${rule.text}`,
  );
};
/** The next meeting, fired and waiting for its answer; `crop` is the crop it saved, if any. */
const waiting = (answered: CrisisRecord[], crop?: CropId) => {
  const n = answered.length;
  return farmAt(
    fired[n],
    [
      ...answered,
      {
        id: content.params.runOrder[n],
        turn: fired[n],
        ...(crop ? { crop } : {}),
        shiftFirst: true,
      },
    ],
    sown(),
  );
};
/** The meeting's screen for a save, fed as the game feeds it: that save's records and farm rules. */
const meeting = (state: GameState) =>
  councilView(state.crises!, farmContext(state).policy);
/** One line of the list, as the meeting marks it up. */
const item = (name: string, text: string) =>
  `<li><strong>${name}:</strong> ${text}</li>`;
/** The meeting's result screen for an answered save: what passed, then the rules under it. */
const result = (state: GameState) => {
  const view = meeting(state);
  return `${revealView(view.state!).body}${view.rules}`;
};

describe("rules you still have to follow", () => {
  const company = policyAt("Drought", 0),
    label = policyAt("Blight", 40),
    check = policyAt("Blight", 0),
    government = policyAt("Price crash", -80),
    halfPrice = policyAt("Eminent domain", -40),
    bestLand = policyAt("Eminent domain", -80),
    waterBoard = policyAt("Drought", -40),
    deal = policyAt("Overproduction", 40),
    fee = policyAt("Overproduction", 0),
    office = policyAt("Overproduction", -40),
    ban = policyAt("Overproduction", -80);

  it("shortens the water company's line by what a later drought vote gives back", () => {
    const whole = `${company.name}: ${company.drag}`;
    expect(listed(meetings(["PRO-M"]))).toEqual([whole]);
    // Ada Kessler's card at the second drought brings water trading back; wells stay sealed.
    const trading = meetings(["PRO-M", "OBJ", "OBJ", "OBJ", "OBJ"]);
    expect(passed(trading).at(-1)).toBe("Farms can buy and sell water");
    expect(listed(trading)).toEqual([
      `${company.name}: From now on, you pay a water bill. Any well on your farm stays sealed. You can't build a new well.`,
    ]);
    // Walt Finch's card opens the wells again; water still cannot be bought or sold.
    const reopened = meetings(["PRO-M", "OBJ", "OBJ", "OBJ", "LIB-P"]);
    expect(passed(reopened).at(-1)).toBe("Every farm can build its own well");
    expect(listed(reopened)).toEqual([
      `${company.name}: From now on, you pay a water bill. You can't buy or sell water with other farms.`,
    ]);
    // In the other order the water company seals the wells last, so its whole line stays.
    expect(passed(atCost(26)).at(-1)).toBe(company.name);
    expect(listed(atCost(26))).toContain(whole);
  });
  it("takes the first later wording whose condition holds, and the whole line when none does", () => {
    const texts = (policy: FarmPolicy) =>
      standingRules(meetings(["PRO-M"]), policy).map((rule) => rule.text);
    expect(
      texts({ sealedBuildings: ["well"], blockedBuildings: ["well"] }),
    ).toEqual([company.drag]);
    // Wells that are unsealed but still cannot be built are not open, and nor are wells that
    // can be built but stay sealed.
    expect(texts({ blockedBuildings: ["well"] })).toEqual([company.drag]);
    expect(texts({ sealedBuildings: ["well"] })).toEqual([company.drag]);
    // No game opens the wells and brings trading back together. Were both to hold, the
    // order in content.json decides: the wording for open wells comes first.
    expect(texts({ waterTrade: { buy: 12, sell: 6 } })).toEqual([
      "From now on, you pay a water bill. You can't buy or sell water with other farms.",
    ]);
  });
  it("says water can't be bought or sold with other farms, in each water line and its shorter one", () => {
    // Nora Delgado's card brings the water company at the first drought.
    expect(listed(meetings(["PRO-M"]))).toEqual([
      `${company.name}: From now on, you pay a water bill. Any well on your farm stays sealed. You can't build a new well, and you can't buy or sell water with other farms.`,
    ]);
    // Walt Finch's card at the second drought opens the wells again; the shorter line keeps
    // the other farms.
    const reopened = meetings(["PRO-M", "OBJ", "OBJ", "OBJ", "LIB-P"]);
    expect(passed(reopened)[0]).toBe(company.name);
    expect(passed(reopened).at(-1)).toBe("Every farm can build its own well");
    expect(listed(reopened)).toEqual([
      `${company.name}: From now on, you pay a water bill. You can't buy or sell water with other farms.`,
    ]);
    // Tom Brennan's card at both droughts: the water board's line says the same.
    const control = meetings(every("SOC", 5));
    expect(passed(control).at(-1)).toBe(waterBoard.name);
    expect(listed(control)).toContain(
      `${waterBoard.name}: The rising water tax stays. From now on, only about 60% of your thirsty crops get water each season, and the rest die. Any well on your farm stays sealed. You can't build a new well, and you can't buy or sell water with other farms.`,
    );
    // No card passes water handed out by need, but its line says the same.
    expect(policyAt("Drought", -80).drag).toBe(
      "Your water stays limited to about 40% of your thirsty crops. Your well stays sealed. You can't buy or sell water with other farms.",
    );
  });
  it("gives the farm office's own number of sales, the one the farmhouse counts", () => {
    // Tom Brennan's card brings the farm office at the first "Too much of one crop", on pumpkin.
    const answered = meetings(every("SOC", 4));
    expect(passed(answered).at(-1)).toBe(office.name);
    expect(listed(answered)).toContain(
      `${office.name}: In this rule, your top crop is pumpkin. It was your top crop when the rule passed. You can't grow your top crop on more than 5 plots. One plot in five must stay empty each season. Breaking either rule costs a fine. Each season the farm office lets you make 3 sales. With more than 6 plots, it lets you make about one for every two plots. Sales over that number earn nothing and don't count toward upgrades. Crop prices never go up when you improve your farm.`,
    );
    // The farmhouse's own count agrees: 3 sales up to 6 plots, then one for every two.
    const allowed = (plots: number) => {
      const state = farmAt(19, answered, sown().slice(0, plots), {
        plotCells: homesteadState().plotCells.slice(0, plots),
        plotIds: homesteadState().plotIds.slice(0, plots),
      });
      return councilFacts(state, farmContext(state)).facts.filter((fact) =>
        fact.startsWith("Sales allowed"),
      );
    };
    expect([4, 6, 7, 9].map(allowed)).toEqual([
      ["Sales allowed: 0 of 3 this season."],
      ["Sales allowed: 0 of 3 this season."],
      ["Sales allowed: 0 of 4 this season."],
      ["Sales allowed: 0 of 5 this season."],
    ]);
  });
  it("says the ban caps a crop's price, and the land rule counts buildings from when it passed", () => {
    // Tom Brennan's card every time: the best land for nothing at the second dam, then the ban.
    const control = meetings(every("SOC", 8));
    expect(passed(control).slice(-2)).toEqual([bestLand.name, ban.name]);
    const lines = listed(control);
    expect(lines).toContain(
      `${bestLand.name}: The county limits building on your farm. You can't have more of any kind of building than you had when the rule passed. You can't build any kind you didn't have then. Trees don't count. You need a permit to plant. Get it at the council office the season before you plant. Each season the county picks the one crop you may plant. All seed is free. You pay a fine if you plant anything else or plant without a permit.`,
    );
    expect(lines.at(-1)).toBe(
      `${ban.name}: The banned crop is tomato. At every harvest, you get no higher price for a crop than the average farm in the valley does. Anything above that is taken. Crop prices never go up. Your buildings can't be upgraded. Each season the council sets a limit on how many sales you can make, and the limit changes each season. Sales over the limit earn nothing and don't count toward upgrades. Planting the banned crop costs a fine.`,
    );
  });
  it("takes the seed label's line off the list once a land vote makes all seed free", () => {
    // Walt Finch's card at the crop disease passes the label; Tom Brennan's at the second dam
    // takes land at half price, with free seed.
    const answers = ["OBJ", "LIB-P", "OBJ", "SOC", "SOC", "SOC", "SOC"];
    const named = `${fee.name}: In this rule, your top crop is pumpkin. It was your top crop when the rule passed. ${fee.drag}`;
    expect(listed(meetings(answers.slice(0, 6)))).toEqual([
      `${label.name}: ${label.drag}`,
      named,
      `${company.name}: ${company.drag}`,
    ]);
    expect(passed(meetings(answers)).at(-1)).toBe(halfPrice.name);
    expect(listed(meetings(answers))).toEqual([
      named,
      `${company.name}: ${company.drag}`,
      `${halfPrice.name}: ${halfPrice.drag}`,
    ]);
  });
  it("keeps what still binds of the other seed price lines once seed is free", () => {
    // Nora Delgado's card every time: the county seed check, then land at half price.
    expect(listed(meetings(every("PRO-M", 6)))).toContain(
      `${check.name}: ${check.drag}`,
    );
    expect(listed(meetings(every("PRO-M", 7)))).toContain(
      `${check.name}: You pay a fee every time you plant. Checked seed is treated to stop the disease, so you harvest 10% less.`,
    );
    // Tom Brennan's card every time: the government's set prices, then the best land for nothing.
    expect(listed(meetings(every("SOC", 6)))).toContain(
      `${government.name}: ${government.drag}`,
    );
    expect(listed(meetings(every("SOC", 7)))).toContain(
      `${government.name}: You can sell only to the government, at a price that never goes up. Each season the government allows only a set number of sales, and that number changes every season. Sales over it earn no coins and don't count toward upgrades.`,
    );
  });
  it("lets a plot name rotation in every season the list does, and in no other", () => {
    // Nora Delgado's card every time: the county seed check brings rotation at the crop
    // disease; land at half price brings free seed and the county's crop at the second dam.
    const at = (crises: CrisisRecord[], turn: number) => {
      const state = farmAt(turn, crises, sown());
      const context = farmContext(state);
      return {
        named: rotationNamed(context.policy),
        listed: councilFacts(state, context).standing.some((rule) =>
          rule.text.includes("twice in a row"),
        ),
        county: context.policy.assignedCrops,
      };
    };
    const before = meetings(every("PRO-M", 6));
    for (const turn of [30, 31, 32, 33])
      expect(at(before, turn)).toMatchObject({ named: true, listed: true });
    // The county names a crop in spring and summer only, but seed stays free all year.
    const after = meetings(every("PRO-M", 7));
    expect(
      [34, 35, 36, 37].map((turn) => at(after, turn).county !== undefined),
    ).toEqual([true, false, false, true]);
    for (const turn of [34, 35, 36, 37])
      expect(at(after, turn)).toMatchObject({ named: false, listed: false });
  });
  it("lists the rules as they stand on both of the meeting's screens", () => {
    // The second drought opens with the water company's whole line.
    const drought = waiting(meetings(["PRO-M", "OBJ", "OBJ", "OBJ"]));
    expect(meeting(drought).body).toContain(item(company.name, company.drag));
    // Its result screen already counts the vote for wells it reports.
    const reopened = answerCrisis(drought, card("Drought", "LIB-P")).state;
    expect(meeting(reopened).rules).toBe(
      `<h3>Rules you still have to follow</h3><ul class="crisis-standing">${item(company.name, "From now on, you pay a water bill. You can't buy or sell water with other farms.")}</ul>`,
    );
    // The next meeting's first screen lists the same shorter line, not the engine's whole one.
    const crash = meeting(waiting(reopened.crises!)).body;
    expect(crash).toContain(
      item(
        company.name,
        "From now on, you pay a water bill. You can't buy or sell water with other farms.",
      ),
    );
    expect(crash).not.toContain("sealed");
    // A first screen also names the crop of a top-crop rule that passed earlier.
    expect(meeting(waiting(meetings(every("PRO-M", 4)))).body).toContain(
      item(
        fee.name,
        `In this rule, your top crop is pumpkin. It was your top crop when the rule passed. ${fee.drag}`,
      ),
    );
    // Likewise the seed label's line is gone on the screen where a land vote makes seed free.
    const dam = waiting(meetings(["OBJ", "LIB-P", "OBJ", "SOC", "SOC", "SOC"]));
    expect(meeting(dam).body).toContain(item(label.name, label.drag));
    const taken = answerCrisis(dam, card("Eminent domain", "SOC")).state;
    expect(meeting(taken).rules).not.toContain(label.name);
    expect(meeting(taken).rules).toContain(
      item(halfPrice.name, halfPrice.drag),
    );
  });
  it("starts a top-crop rule's line by naming the crop saved at its meeting", () => {
    // Nora Delgado's card four times passes the fee at the first "Too much of one crop".
    expect(listed(meetings(every("PRO-M", 4))).at(-1)).toBe(
      `${fee.name}: In this rule, your top crop is pumpkin. It was your top crop when the rule passed. ${fee.drag}`,
    );
    // A save with no crop on that meeting has none to name.
    expect(listed(meetings(every("PRO-M", 4), {})).at(-1)).toBe(
      `${fee.name}: ${fee.drag}`,
    );
    // Tom Brennan's card every time: the farm office at the first one, the ban at the second.
    const control = listed(meetings(every("SOC", 8)));
    expect(control[2]).toBe(
      `${office.name}: In this rule, your top crop is pumpkin. It was your top crop when the rule passed. ${office.drag}`,
    );
    expect(control.at(-1)).toBe(
      `${ban.name}: The banned crop is tomato. ${ban.drag}`,
    );
  });
  it("names both crops, in meeting order, when a policy passed for each", () => {
    const crops = { 3: "tomato", 7: "corn" } as const;
    // The fee at both "Too much of one crop" meetings.
    const fees = ["OBJ", "LIB-P", "OBJ", "SOC", "OBJ", "OBJ", "OBJ", "SOC"];
    expect(listed(meetings(fees, crops)).at(-1)).toBe(
      `${fee.name}: In this rule, your top crops are tomato and corn. Each was your top crop when the rule passed. Each crop has its own first 5 plots. ${fee.drag}`,
    );
    // The same crop both times is bound once and named once.
    expect(listed(meetings(fees, { 3: "tomato", 7: "tomato" })).at(-1)).toBe(
      `${fee.name}: In this rule, your top crop is tomato. It was your top crop when the rule passed. ${fee.drag}`,
    );
    // The farm office at both.
    const offices = ["LIB-P", "SOC", "SOC", "SOC", "OBJ", "OBJ", "SOC", "SOC"];
    expect(listed(meetings(offices, crops))).toContain(
      `${office.name}: In this rule, your top crops are tomato and corn. Each was your top crop when the rule passed. Each crop has its own 5 plots. ${office.drag}`,
    );
  });
  it("names a deal's crop only for the meetings where the deal was taken", () => {
    // Walt Finch's card at both "Too much of one crop" meetings brings the farmers' deal.
    const offered = (first: string, second: string) =>
      listed(
        meetings(
          [
            "OBJ",
            "OBJ",
            "OBJ",
            `LIB-P:${first}`,
            "OBJ",
            "OBJ",
            "OBJ",
            `LIB-P:${second}`,
          ],
          { 3: "corn", 7: "pumpkin" },
        ),
      );
    expect(offered("decline", "accept")).toEqual([
      `${deal.name}: In this deal, your top crop is pumpkin. It was your top crop when you took the deal. ${deal.drag}`,
    ]);
    expect(offered("accept", "decline")).toEqual([
      `${deal.name}: In this deal, your top crop is corn. It was your top crop when you took the deal. ${deal.drag}`,
    ]);
    expect(offered("accept", "accept")).toEqual([
      `${deal.name}: In this deal, your top crops are corn and pumpkin. You took the deal for each one. Each crop has its own 5 plots. ${deal.drag}`,
    ]);
    expect(offered("decline", "decline")).toEqual([]);
  });
  it("loads a save from before the council's mood moved first and shapes its list too", () => {
    // Tom Brennan's card every time, in the older vote order.
    const old = meetings(every("SOC", 8), undefined, true);
    expect(old[0].shiftFirst).toBeUndefined();
    const lines = listed(old);
    expect(lines.map((line) => line.split(":")[0])).toEqual([
      check.name,
      fee.name,
      "A water board with a rising water tax",
      "A harvest tax pays to hold prices up",
      "Take the best land, pay nothing",
      ban.name,
    ]);
    expect(lines[0]).toBe(
      `${check.name}: You pay a fee every time you plant. Checked seed is treated to stop the disease, so you harvest 10% less.`,
    );
    expect(lines[1]).toContain("In this rule, your top crop is pumpkin.");
    expect(lines.at(-1)).toContain("The banned crop is tomato.");
  });
  it("leaves no placeholder unfilled, whichever card is played, in either vote order", () => {
    // One card all game, with every deal taken or every deal refused.
    for (const key of content.params.handKeys)
      for (const voteFirst of [false, true])
        for (const answer of ["accept", "decline"]) {
          const answers: string[] = [];
          for (let k = 0; k < fired.length; k++) {
            answers.push(key);
            if (councilLedger(meetings(answers, undefined, voteFirst))[k].offer)
              answers[k] = `${key}:${answer}`;
          }
          for (const line of listed(meetings(answers, undefined, voteFirst)))
            expect(line).not.toMatch(/[{}]/);
        }
  });
  it("keeps content.json's later wordings and crop sentences in step with each policy", () => {
    expect(Object.keys(laterWhen).sort()).toEqual([
      "freeSeed",
      "waterTrade",
      "wellsOpen",
    ]);
    const words = (text: string) =>
      text.toLowerCase().match(/[a-z0-9%']+/g) ?? [];
    for (const crisis of content.crises)
      for (const { pos } of crisis.policies) {
        const policy = engine.policyAt(crisis, pos);
        for (const later of policy.dragLater ?? []) {
          expect(Object.keys(laterWhen)).toContain(later.when);
          // A later wording only cuts from the policy's own line: every word of it is there.
          expect(words(policy.drag)).toEqual(
            expect.arrayContaining(words(later.text)),
          );
        }
        if (policy.dragCrop !== undefined)
          expect(policy.dragCrop).toContain("{crop}");
        if (policy.dragCrops !== undefined) {
          expect(policy.dragCrops).toContain("{crops}");
          expect(policy.dragCrop).toBeDefined();
        }
      }
  });
});

describe("the meeting's result screen and the rules under it", () => {
  const happens = (text: string) =>
    `<h3>What happens to you</h3><p>${text}</p>`;
  const none = `<h3>Rules you still have to follow</h3><p class="crisis-note">None yet.</p>`;
  const company = policyAt("Drought", 0),
    loan = policyAt("Price crash", 0),
    deal = policyAt("Overproduction", 40),
    office = policyAt("Overproduction", -40);

  it("says wells are open, and nothing under it says they are sealed, after the water company", () => {
    // Nora Delgado's card brought the water company at the first drought. At the second, Ada
    // Kessler asks for water trading and the council passes wells, the closest idea it is open to.
    const drought = waiting(meetings(every("PRO-M", 4)));
    expect(meeting(drought).body).toContain(item(company.name, company.drag));
    const { state, message } = answerCrisis(drought, card("Drought", "OBJ"));
    expect(message).toBe("Passed: Every farm can build its own well.");
    const screen = result(state);
    expect(screen).toContain(
      happens(
        "You can build your own well. A new well is ready next season. In a drought, a working well waters your thirsty crops.",
      ),
    );
    expect(screen).toContain(
      item(
        company.name,
        "From now on, you pay a water bill. You can't buy or sell water with other farms.",
      ),
    );
    expect(screen).not.toContain("sealed");
    expect(screen).not.toContain("You can't build a new well");
  });
  it("tells of a loan where it passes and never lists it, so an empty list still says none yet", () => {
    // Walt Finch's cards and Ada Kessler's leave no rule to follow when every deal is refused.
    // Then Nora Delgado's card at the price crash brings the loan.
    const crash = waiting(
      meetings(["LIB-P", "OBJ", "LIB-P:decline", "LIB-P:decline", "LIB-P"]),
    );
    expect(meeting(crash).body).toContain(none);
    const { state, message } = answerCrisis(
      crash,
      card("Price crash", "PRO-M"),
    );
    expect(message).toBe(
      `Passed: ${loan.name}. Loan: +180 coins, repaid over 4 seasons.`,
    );
    expect(result(state)).toContain(
      happens(
        "You get a loan now. You pay it back over the next four seasons.",
      ),
    );
    expect(meeting(state).rules).toBe(none);
    expect(listed(state.crises!)).toEqual([]);
    // With the loan passed and still unpaid, the next meeting opens on an empty list too.
    expect(meeting(waiting(state.crises!)).body).toContain(none);
    // June Calloway's card every time passes the loan among other rules: it is not one of them.
    const others = meetings([
      "LIB-M",
      "LIB-M",
      "LIB-M:accept",
      "LIB-M:accept",
      "LIB-M",
      "LIB-M",
    ]);
    expect(passed(others).at(-1)).toBe(loan.name);
    expect(listed(others)).toHaveLength(3);
    for (const line of listed(others)) {
      expect(line).not.toContain(loan.name);
      expect(line).not.toContain("pay it back");
    }
  });
  it("keeps a deal's line and the farm office's line true together", () => {
    // Walt Finch's card brings the farmers' deal at the first "Too much of one crop", on corn,
    // and it is taken. Nora Delgado's cards at the last two meetings bring the farm office,
    // on pumpkin.
    const answered = meetings(
      [
        "LIB-P",
        "LIB-P",
        "LIB-P:decline",
        "LIB-P:accept",
        "LIB-P",
        "LIB-P",
        "PRO-M",
      ],
      { 1: "corn", 3: "corn" },
    );
    const { state, message } = answerCrisis(
      waiting(answered, "pumpkin"),
      card("Overproduction", "PRO-M"),
    );
    expect(message).toBe(
      `Passed: ${office.name}. Your deal still pays 15% more for corn.`,
    );
    const { rules } = meeting(state);
    expect(rules).toContain(
      item(
        deal.name,
        "In this deal, your top crop is corn. It was your top crop when you took the deal. You can grow your top crop on 5 plots at most. That's your part of the deal.",
      ),
    );
    expect(rules).toContain(
      item(
        office.name,
        "In this rule, your top crop is pumpkin. It was your top crop when the rule passed. You can't grow your top crop on more than 5 plots. One plot in five must stay empty each season. Breaking either rule costs a fine. Each season the farm office lets you make 3 sales. With more than 6 plots, it lets you make about one for every two plots. Sales over that number earn nothing and don't count toward upgrades. Crop prices never go up when you improve your farm.",
      ),
    );
    // The farmhouse still shows the deal's price beside the farm office's fixed ones.
    expect(councilFacts(state, farmContext(state)).facts).toContain(
      "Sale prices: Corn 115%, Pumpkin 75%.",
    );
  });
  it("words the mood line for a card that asks for control as the game replays the meeting", () => {
    const first = waiting([]);
    // Nora Delgado's card: Tom Brennan's speech is one more argument for control.
    const nora = result(answerCrisis(first, card("Drought", "PRO-M")).state);
    expect(nora).toContain(
      '<p class="crisis-line">Someone else also argued for more control:</p>',
    );
    expect(nora).toContain(
      '<p class="crisis-line">Your argument moved the council 7 points toward control. The other argument moved the council 5 points toward control. In total, the council\'s mood moved 12 points toward control. Now it leans 38 points toward freedom overall.</p>',
    );
    // Tom Brennan's own card: the only speech, and one line for the whole move.
    const tom = result(answerCrisis(first, card("Drought", "SOC")).state);
    expect(tom).toContain(
      '<p class="crisis-line">The council\'s mood moved 15 points toward control. Now it leans 35 points toward freedom overall.</p>',
    );
    for (const screen of [nora, tom])
      expect(screen).not.toContain("other side");
    expect(tom).not.toContain("Someone else");
  });
});

describe("the farmhouse's lines on droughts and premium seed, and when it draws them", () => {
  const premium = policyAt("Blight", 80),
    halfPrice = policyAt("Eminent domain", -40),
    waterTrading = policyAt("Drought", 80),
    wells = policyAt("Drought", 40);
  const well = "A working well waters your thirsty crops in a drought.",
    trade =
      "In a drought you can buy water at 12 coins or sell your water rights at 6 per thirsty crop.";
  /** Every turn from `first` to `last`. */
  const span = (first: number, last: number) =>
    Array.from({ length: last - first + 1 }, (_, i) => first + i);
  /**
   * A whole game through End turn, from a save with no crises at `start`: one person's card at
   * every meeting, every deal refused. The farmhouse's facts and trades in each season, once
   * the meeting fired that season has its answer.
   */
  const game = (start: number, key: string) => {
    let state = farmAt(start, [], sown());
    const farmhouse = new Map<number, ReturnType<typeof councilFacts>>();
    const visible = new Map<number, boolean>();
    for (;;) {
      const waiting = pendingCrisis(state);
      if (waiting) {
        state = waiting.pick
          ? answerOffer(state, false).state
          : answerCrisis(state, card(waiting.id, key)).state;
        continue;
      }
      const turn = turnNumber(state),
        context = farmContext(state),
        council = councilFacts(state, context);
      farmhouse.set(turn, council);
      visible.set(turn, councilVisible(council, waterFact(state, context)));
      if (turn === 160) break;
      state = endTurn(state).state;
    }
    /** The turns whose farmhouse states this fact. */
    const stating = (fact: string) =>
      [...farmhouse].flatMap(([turn, c]) =>
        c.facts.includes(fact) ? [turn] : [],
      );
    /** The turns whose farmhouse offers the drought's water trade. */
    const trading = [...farmhouse].flatMap(([turn, c]) =>
      c.water ? [turn] : [],
    );
    return { crises: state.crises!, stating, trading, visible };
  };

  it("points to the seed shop for premium seed, and drops its higher price while all seed is free", () => {
    const premiumLine = (
      crises: CrisisRecord[],
      turn = crises.at(-1)!.turn,
    ) => {
      const state = farmAt(turn, crises, sown());
      const context = farmContext(state);
      return {
        facts: councilFacts(state, context).facts.filter((fact) =>
          fact.startsWith("Premium seed"),
        ),
        seed: seedQuote(state, "corn", context.policy),
        premium: seedQuote(state, "corn", context.policy, true),
      };
    };
    // Ada Kessler's card at the crop disease passes premium seed, which costs more at the shop.
    const sold = meetings(every("OBJ", 2));
    expect(passed(sold).at(-1)).toBe(premium.name);
    expect(premiumLine(sold)).toEqual({
      facts: [
        "Premium seed is offered at the seed shop: it costs more and yields more, but some plantings fail.",
      ],
      seed: 12,
      premium: 18,
    });
    // Nora Delgado's card at the second dam takes land at half price, and all seed is free,
    // premium seed too, in every season after.
    const answers = [
      "PRO-M",
      "OBJ",
      "PRO-M",
      "LIB-P:decline",
      "LIB-P",
      "PRO-M",
      "PRO-M",
    ];
    expect(premiumLine(meetings(answers.slice(0, 6)))).toMatchObject({
      facts: [
        "Premium seed is offered at the seed shop: it costs more and yields more, but some plantings fail.",
      ],
      premium: 18,
    });
    const free = meetings(answers);
    expect(passed(free)).toContain(premium.name);
    expect(passed(free).at(-1)).toBe(halfPrice.name);
    for (const turn of [34, 35, 36, 37, 160])
      expect(premiumLine(free, turn)).toEqual({
        facts: [
          "Premium seed is offered at the seed shop: it yields more, but some plantings fail.",
        ],
        seed: 0,
        premium: 0,
      });
  });
  it("states the wells and the water trade while a drought is on or still to come, and never after", () => {
    // On schedule the droughts come in year 2 and year 18 summer: turns 6 and 70.
    const walt = game(1, "LIB-P");
    expect(walt.crises.map((r) => r.turn)).toEqual([
      6, 22, 37, 55, 70, 86, 101, 119,
    ]);
    // Walt Finch's card passes the wells at both droughts.
    expect(
      passed(walt.crises).filter((_, k) => walt.crises[k].id === "Drought"),
    ).toEqual([wells.name, wells.name]);
    // Every season from the first answer through the last drought, then none.
    expect(walt.stating(well)).toEqual(span(6, 70));
    // Ada Kessler's card passes the water trade at both droughts.
    const ada = game(1, "OBJ");
    expect(
      passed(ada.crises).filter((_, k) => ada.crises[k].id === "Drought"),
    ).toEqual([waterTrading.name, waterTrading.name]);
    // In each drought it is a trade on offer; in every season between, a line; after, neither.
    expect(ada.trading).toEqual([6, 70]);
    expect(ada.stating(trade)).toEqual(span(7, 69));
  });
  it("keeps them until a save behind schedule has met its own last drought", () => {
    // A save with no crises in year 17 spring catches up a year apart: its second drought
    // comes in year 22 summer, turn 86, not 70.
    const walt = game(65, "LIB-P");
    expect(walt.crises.map((r) => r.turn).slice(0, 5)).toEqual([
      66, 70, 74, 79, 86,
    ]);
    expect(walt.stating(well)).toEqual(span(66, 86));
    const ada = game(65, "OBJ");
    expect(ada.trading).toEqual([66, 86]);
    expect(ada.stating(trade)).toEqual(span(67, 85));
    // A save with no crises in year 26 spring meets four. The second drought would come no
    // sooner than turn 119, in fall, and droughts come in summer, so it never comes by year 30:
    // the lines leave once the first drought ends, though a drought is left in the run order.
    const later = game(101, "LIB-P");
    expect(later.crises.map((r) => `${r.id} ${r.turn}`)).toEqual([
      "Drought 102",
      "Blight 106",
      "Eminent domain 110",
      "Overproduction 115",
    ]);
    expect(later.stating(well)).toEqual([102]);
    const laterTrade = game(101, "OBJ");
    expect(laterTrade.trading).toEqual([102]);
    expect(laterTrade.stating(trade)).toEqual([]);
    // A save with no crises in year 30 spring meets one, a drought in summer. No crisis fires
    // after year 30, so the lines leave in year 30 fall; with nothing else to see, the
    // farmhouse draws no Council rules.
    const late = game(117, "LIB-P");
    expect(late.crises.map((r) => r.id)).toEqual(["Drought"]);
    expect(late.stating(well)).toEqual([118]);
    expect(
      [...late.visible].flatMap(([turn, shown]) => (shown ? [turn] : [])),
    ).toEqual([118]);
    const lateTrade = game(117, "OBJ");
    expect(lateTrade.trading).toEqual([118]);
    expect(lateTrade.stating(trade)).toEqual([]);
  });
  it("draws the Council rules only with something to see besides the water outlook", () => {
    // End turn brings the first drought over five growing corn plots, and the council waits.
    const corn = drySown(
      ["corn", 0],
      ["corn", 0],
      ["corn", 0],
      ["corn", 0],
      ["corn", 0],
    );
    const waiting = endTurn(farmAt(5, [], corn)).state;
    expect(pendingCrisis(waiting)?.id).toBe("Drought");
    const shown = (state: GameState) => {
      const context = farmContext(state);
      return councilVisible(
        councilFacts(state, context),
        waterFact(state, context),
      );
    };
    // Its only fact is the water outlook, which the farmhouse gives to screen readers alone.
    const outlook =
      "Drought this season: 5 thirsty crops will dry to half yield.";
    expect(councilFacts(waiting, farmContext(waiting))).toEqual({
      facts: [outlook],
      standing: [],
      water: undefined,
      lock: undefined,
    });
    expect(shown(waiting)).toBe(false);
    // Each answer leaves something to see beside the outlook: a line on wells, the water
    // company's rule, or the water trade.
    const after = (key: string) => {
      const state = answerCrisis(waiting, card("Drought", key)).state;
      return {
        shown: shown(state),
        council: councilFacts(state, farmContext(state)),
      };
    };
    for (const key of content.params.handKeys)
      expect(after(key).shown).toBe(true);
    expect(after("LIB-P").council.facts).toEqual([outlook, well]);
    expect(after("PRO-M").council).toMatchObject({
      facts: [
        "Drought this season: your 5 thirsty crops are watered, 1 coin each at End turn.",
      ],
      standing: [
        expect.objectContaining({ policy: policyAt("Drought", 0).name }),
      ],
    });
    expect(after("OBJ").council).toMatchObject({
      facts: [
        "Drought this season: 5 thirsty crops will dry to half yield unless you buy water.",
      ],
      standing: [],
      water: { thirsty: 5 },
    });
    // Any fact but the outlook, a trade, the price lock or a standing rule draws it on its own.
    const nothing = councilFacts(homesteadMicroState(), {
      turn: 37,
      policy: {},
    });
    expect(councilVisible(nothing)).toBe(false);
    expect(councilVisible({ ...nothing, facts: [outlook] }, outlook)).toBe(
      false,
    );
    expect(councilVisible({ ...nothing, facts: [outlook] })).toBe(true);
    expect(
      councilVisible(
        councilFacts(
          { ...homesteadMicroState(), owed: 25 },
          { turn: 37, policy: {} },
        ),
      ),
    ).toBe(true);
    expect(
      councilVisible(
        councilFacts(homesteadMicroState(), {
          turn: 37,
          policy: { forwardContract: { mult: 0.85, seasons: 4 } },
        }),
      ),
    ).toBe(true);
  });
});
