import type { FarmPolicy } from "../contracts/farm-policy";
import { crisisAhead } from "../game/crisis";
import { councilState, type CrisisRules } from "../game/crisis-rules";
import type { WaterOutlook } from "../game/state";
import type { CrisisRecord } from "../macro/state";
import { rotationApplies, salesThisTurn } from "../micro/money";
import { crops, thirstyPlots, type MicroState } from "../micro/state";
import { buildings, type BuildingKind } from "../micro/world";
import { engine, type CrisisState } from "./engine";
import { draftEngine } from "./draft";

// The farmhouse's "Council rules": the council's standing rules in its own words, what
// they mean for the farm this season, and the trades a crisis opens up. The meeting lists
// the same standing rules (`standingRules`).
type Context = {
  turn: number;
  policy: FarmPolicy;
  drought?: boolean;
  /** What End turn does to the thirsty crops; without it, no water facts are stated. */
  water?: WaterOutlook;
  activeFunds?: Pick<CrisisRules, "waterFund" | "blightFund" | "cornFund">;
};
const seasonNames = ["spring", "summer", "fall", "winter"];
const when = (turn: number) =>
  `year ${Math.ceil(turn / 4)} ${seasonNames[(turn - 1) % 4]}`;
const percent = (mult: number) => `${Math.round(mult * 100)}%`;
const nameOf = (id: string) =>
  Object.hasOwn(crops, id)
    ? crops[id as keyof typeof crops].name
    : Object.hasOwn(buildings, id)
      ? buildings[id as BuildingKind].name
      : id;
const names = (ids: string[]) => ids.map(nameOf).join(", ");
const thirstyCrops = (n: number) => `${n} thirsty crop${n === 1 ? "" : "s"}`;
const others = (n: number) => `${n} other${n === 1 ? "" : "s"}`;
/** The verb for a count: `verb(1, "gets", "get")`. */
const verb = (n: number, one: string, many: string) => (n === 1 ? one : many);

/**
 * What End turn does to the thirsty crops growing now, in the outlook's own numbers:
 * a drought dries them unless something waters them, and a water limit withers the rest.
 */
export function waterFact(
  state: MicroState,
  { drought = false, water, policy }: Context,
) {
  if (!water || (!drought && !water.withering)) return undefined;
  const { thirsty, drying, withering } = water;
  if (policy.meteredWater) {
    if (!thirsty) return "No thirsty crops are growing this season.";
    if (policy.publicWells)
      return `Town water ration: ${thirsty - withering} of ${thirsty} thirsty plots receive water. ${withering} will wither at End Turn.`;
    return drying
      ? `Drought: ${thirstyCrops(drying)} will dry to half yield at End Turn unless you get more water.`
      : "Your thirsty crops have enough water this season.";
  }
  const lead = drought ? "Drought this season: " : "Water limit: ";
  if (!thirsty) return `${lead}no thirsty crops are growing.`;
  if (drought && water.sold) {
    const losses = [
      drying && `${thirstyCrops(drying)} will dry to half yield`,
      withering && `${withering} will wither`,
    ].filter(Boolean);
    return `${lead}you sold your water${losses.length ? `, so ${losses.join(" and ")}` : ""}.`;
  }
  // A limit waters only some thirsty crops; in a drought, those dry unless protected.
  const fed = thirsty - withering;
  if (!fed)
    return `${lead}your ${thirstyCrops(thirsty)} ${verb(thirsty, "gets", "get")} no water and ${verb(thirsty, "withers", "wither")} at End turn.`;
  if (withering)
    return `${lead}${drought ? "" : "only "}${fed} of your ${thirstyCrops(thirsty)} ${verb(fed, "gets", "get")} water${drought && water.well && !water.atCost ? " from your well" : ""}${drying === fed ? ", but only enough to survive at half yield" : drying ? `, and ${drying} of those dry to half yield` : ""}${drought ? "" : " at End turn"}; the other ${withering === 1 ? "one withers" : `${withering} wither`}.${water.atCost ? " Water at cost is 1 coin per thirsty crop at End turn." : ""}`;
  if (water.atCost)
    return `${lead}your ${thirstyCrops(thirsty)} ${verb(thirsty, "is", "are")} watered, 1 coin each at End turn.`;
  if (water.well)
    return `${lead}your well waters your ${thirstyCrops(thirsty)}.`;
  // Otherwise each thirsty crop has bought water, dries now, or dried before.
  const plots = thirstyPlots(state).map((i) => ({
    id: state.plotIds[i],
    dry: !!state.plots[i]!.dry,
  }));
  const bought = plots.filter(
      (p) => !p.dry && water.bought.includes(p.id),
    ).length,
    dried = plots.filter((p) => p.dry).length;
  const unless = policy.waterTrade ? " unless you buy water" : "";
  return `${lead}${[
    bought && `the water you bought keeps ${thirstyCrops(bought)} from drying`,
    drying &&
      `${bought ? others(drying) : thirstyCrops(drying)} will dry to half yield${unless}`,
    dried &&
      `${bought || drying ? others(dried) : `your ${thirstyCrops(dried)}`} already dried`,
  ]
    .filter(Boolean)
    .join("; ")}.`;
}

/**
 * What each `when` of a policy's later wordings (`dragLater` in content.json) asks. Each reads
 * the farm rules in force, the policy the farm plays by, never a second account of them.
 */
export const laterWhen: Record<string, (policy: FarmPolicy) => boolean> = {
  /** Water can be bought and sold again. */
  waterTrade: (policy) => policy.waterTrade !== undefined,
  /** Wells are not sealed, and new ones can be built. */
  wellsOpen: (policy) =>
    !policy.sealedBuildings?.includes("well") &&
    !policy.blockedBuildings?.includes("well"),
  /** Seed costs nothing. */
  freeSeed: (policy) => policy.seedMultiplier === 0,
};

/**
 * Whether a plot names the rotation rule ("grew here last"): only while it is a rule of its own
 * and the list still names it. Free seed comes with the county's named crop, so the plot stays
 * quiet in fall and winter too, when no crop can be planted or named.
 */
export const rotationNamed = (policy: FarmPolicy) =>
  rotationApplies(policy) && !laterWhen.freeSeed(policy);

/**
 * "Rules you still have to follow" as the farm lists them. The engine adds each passed
 * policy's `drag` once and never changes it. Here a line takes the first of its later wordings
 * whose condition holds under `policy`, the farm rules in force, and leaves the list when that
 * wording is empty. A line about one crop starts by naming the crops saved at its meetings.
 */
export function standingRules(
  records: CrisisRecord[] = [],
  policy: FarmPolicy,
): CrisisState["standing"] {
  const { standing, ledger } = councilState(records);
  if (records[0]?.seven) return standing;
  return standing.flatMap((rule) => {
    const { dragLater, dragCrop, dragCrops } = engine.policyAt(
      engine.crisisById[rule.crisisId],
      rule.pos,
    );
    const later = dragLater?.find(
      ({ when }) => Object.hasOwn(laterWhen, when) && laterWhen[when](policy),
    );
    const text = later ? later.text : rule.text;
    if (!text) return [];
    // The meetings that put this line in force, in order: a refused deal bound nothing.
    const named = records.flatMap((record, k) =>
      record.crop &&
      record.id === rule.crisisId &&
      ledger[k]?.enactedPos === rule.pos &&
      (!ledger[k].offer || ledger[k].accepted === true)
        ? [nameOf(record.crop).toLowerCase()]
        : [],
    );
    const cropNames = [...new Set(named)];
    // Two crops share the two-crop sentence; a policy without one names each crop in turn.
    const lead =
      cropNames.length > 1 && dragCrops
        ? engine.text.fill(dragCrops, { crops: cropNames.join(" and ") })
        : dragCrop
          ? cropNames
              .map((crop) => engine.text.fill(dragCrop, { crop }))
              .join(" ")
          : "";
    return [{ ...rule, text: lead ? `${lead} ${text}` : text }];
  });
}

/** Facts the player needs this season, plus the water and price trades on offer. */
export function councilFacts(
  state: MicroState & { crises?: CrisisRecord[] },
  context: Context,
) {
  const { turn, policy, drought = false } = context;
  const facts: string[] = [];
  const water = waterFact(state, context);
  if (water) facts.push(water);
  if (policy.publicFarm) {
    facts.push(
      "The town owns this farm. It pays the farm’s bills and gets its earnings and relief checks.",
    );
    if (state.townOwed)
      facts.push(
        `The town-run farm owes ${state.townOwed} coins. Its income pays that first.`,
      );
  } else if (state.owed)
    facts.push(`You owe ${state.owed} coins. Income pays it first.`);
  if (state.held)
    facts.push(`Held sales: ${state.held} coins, paid next season.`);
  if (context.activeFunds) {
    const active = context.activeFunds;
    const votes = councilState(state.crises).ledger;
    for (const [id, fund] of [
      ["Drought", active.waterFund],
      ["Blight", active.blightFund],
      ["Overproduction", active.cornFund],
    ] as const) {
      if (!fund) continue;
      const vote = votes.filter((r) => r.crisisId === id).at(-1);
      if (vote)
        facts.push(
          draftEngine.policyAt(draftEngine.crisisById[id], vote.enactedPos)
            .modifier,
        );
    }
  }
  if (policy.quota !== undefined)
    facts.push(
      `Sales allowed: ${salesThisTurn(state, turn)} of ${policy.quota} this season.`,
    );
  if (policy.permitsRequired)
    facts.push(
      `Planting permit: ${state.permits?.includes(turn) ? "granted for this season" : "none this season"}; next season's ${state.permits?.includes(turn + 1) ? "is filed" : "is not filed"}.`,
    );
  if (state.contract && state.contract.until >= turn)
    facts.push(
      `Price locked at ${percent(state.contract.mult)} through ${when(state.contract.until)}.`,
    );
  if (policy.assignedCrops?.length)
    facts.push(
      `Crop you may plant this season: ${names(policy.assignedCrops)}.`,
    );
  if (policy.recoveringCrops?.length)
    facts.push(
      `Recovering from blight: ${names(policy.recoveringCrops)}. It cannot be planted yet.`,
    );
  // The multiplier a sale uses: fixed prices cap it, as in priceSale.
  const prices = Object.entries(policy.cropPrices ?? {})
    .map(([id, mult]): [string, number] =>
      policy.priceCeiling !== undefined ||
      Object.hasOwn(policy.fixedPrices ?? {}, id)
        ? [id, Math.min(mult, policy.priceCeiling ?? 1)]
        : [id, mult],
    )
    .filter(([, mult]) => mult !== 1);
  const locked =
    state.contract &&
    state.contract.from <= turn &&
    turn <= state.contract.until;
  if (prices.length && !locked)
    facts.push(
      `Sale prices: ${
        new Set(prices.map(([, mult]) => mult)).size === 1 &&
        prices.length >= Object.keys(crops).length
          ? `everything at ${percent(prices[0][1])}`
          : prices
              .map(([id, mult]) => `${nameOf(id)} ${percent(mult)}`)
              .join(", ")
      }.`,
    );
  // Droughts come only as crises. Once none can come, the lines about droughts leave the list.
  // On schedule the droughts are in years 2 and 18; a save behind schedule meets its own later,
  // if it can still reach one by year 30.
  const droughtLeft =
    drought || crisisAhead(state.crises, turn, "Drought") !== undefined;
  if (policy.waterTrade && !drought && droughtLeft)
    facts.push(
      `In a drought you can buy water at ${policy.waterTrade.buy} coins or sell your water rights at ${policy.waterTrade.sell} per thirsty crop.`,
    );
  if (policy.droughtWells && droughtLeft)
    facts.push(
      `A working well waters your thirsty crops in a drought${policy.waterTrade ? ", unless you sell your water rights" : ""}.`,
    );
  // Premium seed is bought at the seed shop; while all seed is free, it costs nothing more.
  if (policy.premiumSeed)
    facts.push(
      `Premium seed is offered at the seed shop: it ${laterWhen.freeSeed(policy) ? "" : "costs more and "}yields more, but some plantings fail.`,
    );
  const trade = drought ? policy.waterTrade : undefined;
  const contract = state.contract && state.contract.until >= turn;
  const offer = contract ? undefined : policy.forwardContract;
  // Bought water reaches the crops growing when it was bought; a sale gives up the season's water.
  const traded = state.water?.turn === turn ? state.water : undefined;
  const thirsty = thirstyPlots(state)
    .filter((i) => !state.plots[i]!.dry)
    .map((i) => state.plotIds[i]);
  const unwatered =
    traded?.choice === "bought"
      ? thirsty.filter((id) => !traded.plots.includes(id)).length
      : thirsty.length;
  return {
    facts,
    standing: standingRules(state.crises, policy),
    water: trade && {
      thirsty: thirsty.length,
      /** Thirsty crops that bought water does not reach yet. */
      unwatered,
      buy: trade.buy * unwatered,
      sell: trade.sell * thirsty.length,
      traded: traded?.choice,
      /** A well or water at cost already keeps every thirsty crop from drying. */
      covered:
        traded?.choice !== "sold" &&
        !!(context.water?.atCost || context.water?.well),
    },
    lock: offer && {
      label: `Lock in ${percent(offer.mult)} for ${Math.min(offer.seasons, 161 - turn)} season${Math.min(offer.seasons, 161 - turn) === 1 ? "" : "s"}`,
    },
  };
}

/**
 * Whether the farmhouse's "Council rules" section has anything to see: a fact other than the
 * water outlook, a trade, the price lock or a standing rule. The farmhouse gives the outlook
 * (`waterFact`) to screen readers only, since End turn's icons show it, so alone it draws no
 * section.
 */
export const councilVisible = (
  { facts, water, lock, standing }: ReturnType<typeof councilFacts>,
  outlook?: string,
) =>
  facts.some((fact) => fact !== outlook) ||
  !!water ||
  !!lock ||
  standing.length > 0;
