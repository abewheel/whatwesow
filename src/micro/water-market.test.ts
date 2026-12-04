import { describe, expect, it } from "vitest";
import type { FarmPolicy } from "../contracts/farm-policy";
import {
  actOnFarm,
  completeUpgrades,
  growCrops,
  waterCrops,
  waterMarket,
} from "./rules";
import {
  homesteadMicroState,
  parseMicroState,
  initialMicroState,
  type MicroState,
} from "./state";
import { chargeFarm, creditFarm } from "./money";

const policy: FarmPolicy = {
  meteredWater: {
    unitsPerLevel: 30,
    unitPrice: 1,
    regularPlotUnits: 1,
    thirstyPlotUnits: 2,
  },
};
const summer = { policy, turn: 2 };
function withWell(state: MicroState, level = 1) {
  state.structures.push({
    id: state.nextStructureId++,
    kind: "well",
    row: 0,
    col: 0,
    level,
  });
  return state;
}

describe("seven-step farm accounts", () => {
  it("opens a water-only business in the first season and sells only completed capacity", () => {
    const farm = { ...initialMicroState(), debris: [] };
    const action = {
      type: "build",
      kind: "well",
      cell: { row: 1, col: 1 },
    } as const;
    const built = actOnFarm(farm, action, { policy, turn: 1 }).state;
    expect(built.coins).toBe(120);
    expect(waterMarket(built, policy, 1).availableToSell).toBe(0);
    expect(() => actOnFarm(farm, action, 1)).toThrow(/Harvest/);

    const complete = completeUpgrades(built);
    const sell = (state: MicroState, quantity: number) =>
      actOnFarm(state, { type: "sellWater", quantity }, summer).state;
    const first = sell(complete, 8);
    expect(first.coins).toBe(128);
    expect(waterMarket(first, policy, 2).availableToSell).toBe(22);
    expect(() => sell(first, 23)).toThrow(/22 units/);
    const rest = sell(parseMicroState(first), 22);
    expect(rest.farmSeason?.waterSold).toBe(30);
    expect(waterMarket(rest, policy, 3).availableToSell).toBe(30);
  });

  it("reserves one unit for regular crops and two for thirsty crops, with well-free purchases", () => {
    const farm = homesteadMicroState();
    farm.plots[0] = { crop: "turnip", growth: 0, growingCost: 4 };
    farm.plots[1] = { crop: "tomato", growth: 0, growingCost: 9 };
    const bought = actOnFarm(
      farm,
      { type: "buyWater", quantity: 2 },
      summer,
    ).state;
    const supply = waterMarket(bought, policy, 2);
    expect(supply).toMatchObject({
      bought: 2,
      used: 2,
      produced: 0,
      availableToSell: 0,
      wateredPlots: [2],
      purchasedCostByPlot: { 2: 2 },
    });
    const wet = waterCrops(bought, {
      drought: true,
      protectedFromDrought: false,
      ...supply,
    }).state;
    expect(wet.plots[1]).toMatchObject({ growingCost: 11 });
    expect(wet.plots[1]?.dry).toBeUndefined();
    const owner = withWell(farm, 2);
    expect(waterMarket(owner, policy, 2)).toMatchObject({
      availableToSell: 57,
      used: 3,
      produced: 60,
    });
    const sold = actOnFarm(
      owner,
      { type: "sellWater", quantity: 57 },
      summer,
    ).state;
    expect(waterMarket(sold, policy, 2).availableToSell).toBe(0);
    const afterPurchase = actOnFarm(
      sold,
      { type: "buyWater", quantity: 1 },
      summer,
    ).state;
    expect(afterPurchase.farmSeason).toMatchObject({
      waterSold: 57,
      waterBought: 1,
    });
    expect(waterMarket(afterPurchase, policy, 2).availableToSell).toBe(1);
  });

  it("blocks both private water trades while the town owns wells", () => {
    const owner = withWell(homesteadMicroState());
    for (const type of ["buyWater", "sellWater"] as const) {
      expect(() =>
        actOnFarm(
          owner,
          { type, quantity: 1 },
          { policy: { ...policy, publicWells: true }, turn: 2 },
        ),
      ).toThrow(/town owns the wells/);
    }
    expect(
      waterMarket(owner, { ...policy, publicWells: true }, 2).availableToSell,
    ).toBe(0);
    expect(waterMarket(owner, policy, 3).availableToSell).toBe(30);
    const id = owner.structures.at(-1)!.id;
    const publicContext = { turn: 3, policy: { ...policy, publicWells: true } };
    expect(() =>
      actOnFarm(owner, { type: "teardown", id }, publicContext),
    ).toThrow(/town owns/);
    expect(() =>
      actOnFarm(
        owner,
        { type: "move", id, cell: { row: 30, col: 30 } },
        publicContext,
      ),
    ).toThrow(/town owns/);
  });

  it("counts the levels of all finished wells and excludes works in progress", () => {
    const farm = withWell(homesteadMicroState(), 2);
    farm.structures.push({
      id: farm.nextStructureId++,
      kind: "well",
      row: 30,
      col: 30,
      level: 1,
    });
    farm.structures.push({
      id: farm.nextStructureId++,
      kind: "well",
      row: 35,
      col: 35,
      level: 1,
      pendingConstruction: true,
    });
    expect(waterMarket(farm, policy, 3).produced).toBe(90);
    expect(waterMarket(completeUpgrades(farm), policy, 4).produced).toBe(120);
  });

  it("matches the seed price actually paid to the crop when it sells", () => {
    const farm = homesteadMicroState();
    const bought = actOnFarm(
      farm,
      { type: "buySeeds", crop: "tomato", quantity: 2 },
      { policy: { ...policy, seedMultiplier: 2 }, turn: 1 },
    ).state;
    const planted = actOnFarm(
      bought,
      { type: "plant", crop: "tomato", plot: 0 },
      summer,
    ).state;
    expect(planted.plots[0]?.growingCost).toBe(18);
    const watered = actOnFarm(
      planted,
      { type: "buyWater", quantity: 2 },
      summer,
    ).state;
    const supply = waterMarket(watered, policy, 2);
    const grown = growCrops(
      waterCrops(watered, {
        ...supply,
        protectedFromDrought: false,
        drought: true,
      }).state,
    );
    const harvested = actOnFarm(
      grown,
      { type: "harvest", plot: 0 },
      { policy, turn: 3 },
    ).state;
    expect(harvested.farmSeason).toMatchObject({
      cropSales: 21,
      cropCosts: 20,
      cornSales: 0,
      waterBought: 0,
    });
    expect(harvested.seedCosts).toEqual({ regular: { tomato: 18 } });
  });

  it("lets the board plant its assigned crop from supplied seed and collects every fifth basket", () => {
    const board = {
      turn: 2,
      policy: {
        ...policy,
        boardSeed: true,
        assignedCrops: ["tomato"],
        boardHarvestShare: 0.2,
      },
    };
    let farm = homesteadMicroState();
    expect(() =>
      actOnFarm(farm, { type: "plant", crop: "turnip", plot: 0 }, board),
    ).toThrow();
    for (let i = 0; i < 5; i++)
      farm = actOnFarm(
        farm,
        { type: "plant", crop: "tomato", plot: i },
        board,
      ).state;
    expect(farm.coins).toBe(100);
    farm = growCrops(farm);
    for (let i = 0; i < 5; i++)
      farm = actOnFarm(
        farm,
        { type: "harvest", plot: i },
        { ...board, turn: 3 },
      ).state;
    expect(farm.coins).toBe(184);
    expect(farm.farmSeason).toMatchObject({ cropSales: 84, cropCosts: 0 });
    expect(farm.harvests.tomato).toBe(5);
  });

  it("posts water, harvest, spend, and debt to the town on publicly owned farms", () => {
    const town = { turn: 2, policy: { ...policy, publicFarm: true } };
    let farm = withWell(homesteadMicroState());
    farm.plots[0] = { crop: "tomato", growth: 1 };
    farm = actOnFarm(farm, { type: "harvest", plot: 0 }, town).state;
    farm = actOnFarm(farm, { type: "sellWater", quantity: 8 }, town).state;
    farm = actOnFarm(farm, { type: "buyWater", quantity: 1 }, town).state;
    expect(farm).toMatchObject({ coins: 100, townCoins: 29 });
    farm = chargeFarm(farm, 35, true).state;
    expect(farm).toMatchObject({ coins: 100, townOwed: 6 });
    farm = creditFarm(farm, 10, true).state;
    expect(farm).toMatchObject({ coins: 100, townCoins: 4 });
    expect(farm.townOwed).toBeUndefined();
  });
});
