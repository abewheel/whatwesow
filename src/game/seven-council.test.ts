import { describe, expect, it } from "vitest";
import { draftEngine } from "../crisis/draft";
import { seasons, turnNumber, type CrisisRecord } from "../macro/state";
import { farmSeasonFor, type Plot } from "../micro/state";
import { answerCrisis, endTurn, fireCrisis } from "./crisis";
import { councilLedger, pendingCrisis } from "./crisis-rules";
import { sevenOrder } from "./seven-council";
import {
  actOnGame,
  advanceSeason,
  farmContext,
  homesteadState,
  parseState,
  type GameState,
} from "./state";

const scheduled = [6, 22, 39, 54, 71, 86, 102, 119, 134, 151];
const marx = [
  "D-SOC",
  "B-SOC",
  "O-SOC",
  "D-SOC",
  "O-SOC",
  "D-SOC",
  "B-SOC",
  "O-SOC",
  "D-SOC",
  "O-SOC",
];
function atTurn(
  turn: number,
  picks: string[] = [],
  extra: Partial<GameState> = {},
) {
  const records: CrisisRecord[] = picks.map((pick, i) => ({
    id: sevenOrder[i],
    pick,
    turn: scheduled[i],
    seven: true,
    shiftFirst: true,
    ...(sevenOrder[i] === "Blight"
      ? { blight: { hit: false, lostValue: 0 } }
      : {}),
  }));
  return parseState({
    ...homesteadState(),
    year: Math.ceil(turn / 4),
    season: seasons[(turn - 1) % 4],
    crisisVersion: "seven",
    crises: records,
    ...extra,
  });
}
function withWell(state: GameState) {
  return parseState({
    ...state,
    nextStructureId: state.nextStructureId + 1,
    structures: [
      ...state.structures,
      { kind: "well", level: 1, id: state.nextStructureId, row: 0, col: 0 },
    ],
  });
}
const reload = (s: GameState) => parseState(JSON.parse(JSON.stringify(s)));

describe("the playable seven-step council", () => {
  it("settles the prior turn, holds the new farm, and bills the enacted opening rule for four turns", () => {
    let state = withWell(atTurn(5));
    state = actOnGame(state, { type: "sellWater", quantity: 8 }).state;
    state = endTurn(state).state;
    expect(state.crisisReceipt).toMatchObject({ turn: 5, waterTax: 0 });
    expect(pendingCrisis(state)?.id).toBe("Drought");
    expect(() =>
      actOnGame(reload(state), { type: "sellWater", quantity: 8 }),
    ).toThrow(/waiting/);
    state = answerCrisis(reload(state), "D-PRO-M").state;
    expect(councilLedger(state.crises)[0]).toMatchObject({
      ask: -60,
      enactedPos: 0,
    });
    for (const tax of [2, 2, 2, 2, 0]) {
      const previous = state.coins;
      for (const quantity of [3, 5])
        state = actOnGame(state, { type: "sellWater", quantity }).state;
      state = endTurn(reload(state)).state;
      expect(state.crisisReceipt?.waterTax).toBe(tax);
      expect(state.coins).toBe(previous + 8 - tax);
    }
  });

  it("opens all ten meetings through year 38, including a takeover of privately held wells", () => {
    let state = homesteadState();
    const meetings: number[] = [];
    while (turnNumber(state) < 160) {
      state = endTurn(state).state;
      const pending = pendingCrisis(state);
      if (!pending) continue;
      const n = meetings.length;
      meetings.push(turnNumber(state));
      expect(pending.id).toBe(sevenOrder[n]);
      state = answerCrisis(reload(state), marx[n]).state;
      const expected = draftEngine
        .replay(marx.slice(0, n + 1), { order: "shiftThenResolve" })
        .ledger.at(-1)!;
      expect(councilLedger(state.crises).at(-1)).toMatchObject({
        after: expected.after,
        enactedPos: expected.enactedPos,
      });
      if (n === 8) {
        expect(farmContext(state).policy.publicWells).toBe(true);
        expect(() =>
          actOnGame(state, { type: "buyWater", quantity: 1 }),
        ).toThrow();
      }
    }
    expect(meetings).toEqual(scheduled);
    expect(reload(state).crises).toHaveLength(10);
    expect(farmContext(state).policy.publicFarm).toBe(true);
    const finished = endTurn(state).state;
    expect(turnNumber(finished)).toBe(160);
    expect(finished.crisisReceipt).toMatchObject({
      turn: 160,
      townAccount: true,
    });
    expect(() => endTurn(reload(finished))).toThrow(/final season/);
    expect(() => actOnGame(finished, { type: "work" })).toThrow(/final season/);
  });

  it("keeps the town’s account separate and restores the family’s next harvest when the corn takeover ends", () => {
    const corn: Plot[] = homesteadState().plots.map((_, i) =>
      i === 0 ? { crop: "corn", growth: 2 } : null,
    );
    let state = atTurn(151, marx.slice(0, 9), { plots: corn });
    const family = state.coins;
    const stillPublic = answerCrisis(fireCrisis(state), "O-SOC").state;
    const harvested = actOnGame(stillPublic, {
      type: "harvest",
      plot: 0,
    }).state;
    expect(harvested.coins).toBe(family);
    expect(harvested.townCoins).toBeGreaterThan(0);
    expect(endTurn(harvested).state.crisisReceipt?.townAccount).toBe(true);
    state = answerCrisis(fireCrisis(state), "O-OBJ").state;
    expect(farmContext(state).policy.publicFarm).toBeUndefined();
    expect(farmContext(state).policy.publicWells).toBe(true);
    expect(
      actOnGame(state, { type: "harvest", plot: 0 }).state.coins,
    ).toBeGreaterThan(family);
  });

  it("preserves the previous eight-meeting system for a saved unanswered council", () => {
    const fresh = atTurn(6);
    const waiting = parseState({
      ...fresh,
      crisisVersion: undefined,
      crises: [{ id: "Drought", turn: 6 }],
    });
    expect(farmContext(waiting).policy.meteredWater).toBeUndefined();
    expect(
      answerCrisis(reload(waiting), "D-LIB-P").state.crises?.[0].pick,
    ).toBe("D-LIB-P");
    expect(
      farmContext(
        parseState({ ...fresh, crisisVersion: undefined, crises: undefined }),
      ).policy.meteredWater,
    ).toBeDefined();
    expect(() => answerCrisis(fireCrisis(fresh), "D-LIB-P")).toThrow(/hand/);
  });

  it("opens the new market on a mid-season save without a vote and leaves earlier income untouched", () => {
    const old = { ...homesteadState(), year: 2, season: "spring", coins: 127 };
    let state = reload(parseState(old));
    expect(state.coins).toBe(127);
    expect(farmContext(state).policy.meteredWater?.unitPrice).toBe(1);
    state = actOnGame(state, { type: "buyWater", quantity: 8 }).state;
    const closed = endTurn(reload(state)).state;
    expect(closed.coins).toBe(119);
    expect(closed.crisisReceipt).toMatchObject({
      turn: 5,
      waterTax: 0,
      waterDiscount: 0,
    });
    expect(closed.crises?.[0]).toMatchObject({ seven: true, id: "Drought" });
    const voted = answerCrisis(reload(closed), "D-LIB-M").state;
    expect(endTurn(voted).state.coins).toBe(119);
  });

  it("keeps the prior four seasons' income cutoff strict and credits split purchases once", () => {
    for (const [cropSales, eligible] of [
      [99, true],
      [100, false],
    ] as const) {
      let state = answerCrisis(
        fireCrisis(
          atTurn(6, [], {
            recentSeasons: [
              {
                turn: 5,
                cropSales,
                unitsBought: 0,
                unitsSold: 0,
                cropSalesLastFourSeasons: 0,
              },
            ],
          }),
        ),
        "D-LIB-M",
      ).state;
      const opening = state.coins;
      state = actOnGame(state, { type: "buyWater", quantity: 4 }).state;
      state = endTurn(state).state;
      expect(state.crisisReceipt?.waterDiscount).toBe(0);
      state = actOnGame(reload(state), { type: "buyWater", quantity: 4 }).state;
      state = endTurn(state).state;
      expect(state.crisisReceipt?.waterDiscount).toBe(eligible ? 1 : 0);
      expect(state.coins).toBe(opening - 8 + (eligible ? 1 : 0));
    }
  });

  it("settles the actual 50% policy at 17, and sellers cannot claim their own discount", () => {
    const start = answerCrisis(
      fireCrisis(withWell(atTurn(86, marx.slice(0, 5)))),
      "D-PRO-M",
    ).state;
    expect(councilLedger(start.crises).at(-1)?.enactedPos).toBe(-60);
    for (const [sold, discount] of [
      [0, 4],
      [8, 0],
    ]) {
      let s = actOnGame(start, { type: "buyWater", quantity: 8 }).state;
      if (sold) s = actOnGame(s, { type: "sellWater", quantity: sold }).state;
      s = endTurn(s).state;
      expect(s.crisisReceipt).toMatchObject({
        waterTax: sold / 2,
        waterDiscount: discount,
      });
      expect(s.coins).toBe(start.coins - 8 + sold - sold / 2 + discount);
    }
  });

  it("expands the step 67 discount to any buyer and carries small eligible purchases past a selling turn", () => {
    const prior = ["D-LIB-M", "B-LIB-M", "O-LIB-M"];
    let state = answerCrisis(
      fireCrisis(
        withWell(
          atTurn(54, prior, {
            recentSeasons: [
              {
                turn: 53,
                cropSales: 120,
                unitsBought: 0,
                unitsSold: 0,
                cropSalesLastFourSeasons: 0,
              },
            ],
          }),
        ),
      ),
      "D-PRO-M",
    ).state;
    expect(councilLedger(state.crises).at(-1)?.enactedPos).toBe(30);
    state = endTurn(
      actOnGame(state, { type: "buyWater", quantity: 4 }).state,
    ).state;
    expect(state.crisisReceipt?.waterDiscount).toBe(0);
    state = actOnGame(state, { type: "buyWater", quantity: 8 }).state;
    state = endTurn(
      actOnGame(state, { type: "sellWater", quantity: 8 }).state,
    ).state;
    expect(state.crisisReceipt).toMatchObject({
      waterDiscount: 0,
      waterTax: 1,
    });
    state = endTurn(
      actOnGame(reload(state), { type: "buyWater", quantity: 4 }).state,
    ).state;
    expect(state.crisisReceipt).toMatchObject({
      waterDiscount: 1,
      waterTax: 0,
    });
  });

  it("persists the blight outcome and pays the losing farmer once, before they work", () => {
    const crops: Plot[] = homesteadState().plots.map((_, i) =>
      i < 5 ? { crop: "tomato", growth: 1 } : null,
    );
    const seen = new Set<boolean>();
    for (let extraId = 0; extraId < 20 && seen.size < 2; extraId++) {
      let state = atTurn(102, marx.slice(0, 6), {
        plots: crops,
        nextPlotId: 30 + extraId,
      });
      state = fireCrisis(state);
      const outbreak = state.crises!.at(-1)!.blight!;
      expect(reload(state).crises!.at(-1)!.blight).toEqual(outbreak);
      seen.add(outbreak.hit);
      const initial = state.coins;
      state = answerCrisis(state, "B-PRO-M").state;
      expect(councilLedger(state.crises).at(-1)?.enactedPos).toBe(-60);
      if (outbreak.hit) {
        expect(outbreak.lostValue).toBe(105);
        expect(state.plots.every((p) => p === null)).toBe(true);
        expect(state.coins).toBe(initial + 90);
        expect(endTurn(reload(state)).state.coins).toBe(initial + 90);
      } else {
        expect(state.plots.filter(Boolean)).toHaveLength(5);
        for (let i = 0; i < 5; i++)
          state = actOnGame(state, { type: "harvest", plot: i }).state;
        expect(endTurn(state).state.crisisReceipt?.blightTax).toBe(30);
      }
    }
    expect(seen.size).toBe(2);
  });

  it("pays the same corn check for a profit, a loss, and no corn sales", () => {
    const initial = answerCrisis(
      fireCrisis(atTurn(119, marx.slice(0, 7))),
      "O-PRO-M",
    ).state;
    expect(councilLedger(initial.crises).at(-1)?.enactedPos).toBe(-60);
    expect(farmContext(initial).policy.cropPrices).toEqual({ corn: 0.75 });
    for (const [cornSales, cornCosts, tax] of [
      [100, 20, 40],
      [20, 24, 0],
      [0, 0, 0],
    ]) {
      const state = {
        ...initial,
        farmSeason: {
          ...farmSeasonFor(initial, 119),
          cornSales,
          cornCosts,
          cropSales: cornSales + 50,
          cropCosts: cornCosts,
        },
      };
      const next = endTurn(state).state;
      expect(next.crisisReceipt).toMatchObject({ cornTax: tax, cornCheck: 10 });
      expect(next.coins).toBe(state.coins - tax + 10);
      expect(advanceSeason(reload(next)).state.crisisReceipt?.cornCheck).toBe(
        0,
      );
    }
  });
});
