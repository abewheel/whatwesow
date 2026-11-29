import { expect, it } from "vitest";
import { actOnFarm, growCrops, completeUpgrades } from "./rules";
import {
  crops,
  homesteadMicroState as initialMicroState,
  parseMicroState,
  type MicroState,
  type CropId,
} from "./state";
import {
  buildRequirement,
  canBuild,
  canPlant,
  totalHarvests,
} from "./progression";
import { buildingIncome } from "./world";

function harvest(s: MicroState, crop: CropId = "turnip") {
  let next = actOnFarm(
    actOnFarm(s, { type: "buySeeds", crop, quantity: 1 }).state,
    { type: "plant", plot: 0, crop },
  ).state;
  while (next.plots[0]!.growth < crops[crop].steps) next = growCrops(next);
  return actOnFarm(next, { type: "harvest", plot: 0 });
}
it("earns corn and early story offers through real harvests, not money or time", () => {
  let s = { ...initialMicroState(), coins: 10000 };
  expect(() =>
    actOnFarm(s, { type: "plant", plot: 0, crop: "corn" }, 160),
  ).toThrow(/turnip and a carrot/);
  expect(() =>
    actOnFarm(
      s,
      { type: "build", kind: "shed", cell: { row: 1, col: 1 } },
      157,
    ),
  ).toThrow(/Harvest 3/);
  s = harvest(s).state;
  const trial = harvest(s, "carrot");
  expect(trial.message).not.toContain("Farm news");
  s = trial.state;
  expect(canPlant(s, "corn")).toBe(true);
  s = harvest(s, "corn").state;
  expect(totalHarvests(s)).toBe(3);
  expect(canBuild(s, "shed")).toBe(true);
  expect(s.opportunities).toContain("soil1");
  expect(JSON.parse(JSON.stringify(s))).toEqual(parseMicroState(s));
});
it("requires harvests after each individual building level, and corn for a mill", () => {
  let s = parseMicroState({
    ...initialMicroState(),
    coins: 20000,
    harvests: {
      radish: 0,
      tomato: 0,
      pumpkin: 0,
      turnip: 30,
      carrot: 1,
      corn: 12,
    },
  });
  s = actOnFarm(s, {
    type: "build",
    kind: "mill",
    cell: { row: 1, col: 1 },
  }).state;
  s = completeUpgrades(s);
  const id = s.structures.at(-1)!.id;
  expect(() => actOnFarm(s, { type: "upgrade", id }, 157)).toThrow(
    /12 more corn/,
  );
  for (let i = 0; i < 12; i++) s = harvest(s).state;
  expect(() => actOnFarm(s, { type: "upgrade", id })).toThrow(/12 more corn/);
  for (let i = 0; i < 12; i++) s = harvest(s, "corn").state;
  s = actOnFarm(s, { type: "upgrade", id }).state;
  s = completeUpgrades(s);
  expect(s.structures.at(-1)!.level).toBe(2);
  expect(() => actOnFarm(s, { type: "upgrade", id })).toThrow(/24 more corn/);
  const second = completeUpgrades(
    actOnFarm(s, {
      type: "build",
      kind: "mill",
      cell: { row: 7, col: 1 },
    }).state,
  );
  expect(() =>
    actOnFarm(second, { type: "upgrade", id: second.structures.at(-1)!.id }),
  ).toThrow(/Construction|12 more corn/);
});
it("keeps earned opportunities after land and building losses and enforces soil milestones", () => {
  let s = parseMicroState({
    ...initialMicroState(),
    coins: 1000,
    harvests: {
      radish: 0,
      tomato: 0,
      pumpkin: 0,
      turnip: 90,
      carrot: 1,
      corn: 12,
    },
  });
  expect(canBuild(s, "well")).toBe(false);
  s = actOnFarm(s, { type: "expand" }).state;
  expect(canBuild(s, "well")).toBe(true);
  s = parseMicroState({
    ...s,
    plots: s.plots.slice(0, 9),
    plotCells: s.plotCells.slice(0, 9),
    plotIds: s.plotIds.slice(0, 9),
  });
  expect(canBuild(s, "well")).toBe(true);
  for (let i = 0; i < 3; i++)
    s = completeUpgrades(actOnFarm(s, { type: "improve" }).state);
  expect(s.soilLevel).toBe(3);
  expect(canBuild(s, "greenhouse")).toBe(true);
});
it("migrates old saves without inventing harvest history and rejects corrupt progression", () => {
  const old = {
    ...initialMicroState(),
    harvests: undefined,
    opportunities: undefined,
  };
  expect(parseMicroState(old).opportunities).toContain("corn");
  expect(totalHarvests(parseMicroState(old))).toBe(0);
  for (const patch of [
    {
      harvests: {
        radish: 0,
        tomato: 0,
        pumpkin: 0,
        turnip: -1,
        carrot: 0,
        corn: 0,
      },
    },
    { harvests: [] },
    { opportunities: ["unknown"] },
    {
      harvests: {
        radish: 0,
        tomato: 0,
        pumpkin: 0,
        turnip: Number.MAX_SAFE_INTEGER,
        carrot: 1,
        corn: 0,
      },
    },
  ])
    expect(() =>
      parseMicroState({ ...initialMicroState(), ...patch }),
    ).toThrow();
});
it("checks every later opportunity at its farming boundary", () => {
  const farm = (turnip: number, carrot = 0, corn = 0, soilLevel = 0) =>
    parseMicroState({
      ...initialMicroState(),
      harvests: { radish: 0, tomato: 0, pumpkin: 0, turnip, carrot, corn },
      soilLevel,
    });
  expect(canBuild(farm(5), "apple")).toBe(false);
  expect(canBuild(farm(6), "apple")).toBe(true);
  expect(canBuild(farm(23), "barn")).toBe(false);
  expect(canBuild(farm(24), "barn")).toBe(true);
  expect(canBuild(farm(100, 0, 11), "mill")).toBe(false);
  expect(canBuild(farm(0, 0, 12), "mill")).toBe(true);
  expect(canBuild(farm(80), "greenhouse")).toBe(false);
  expect(canBuild(farm(79, 0, 0, 1), "greenhouse")).toBe(false);
  expect(canBuild(farm(80, 0, 0, 1), "greenhouse")).toBe(true);
  expect(canBuild(farm(160), "market")).toBe(false);
  expect(canBuild(farm(157, 1, 1), "market")).toBe(false);
  expect(canBuild(farm(158, 1, 1), "market")).toBe(true);
  const s = farm(300);
  expect(canBuild(s, "hall")).toBe(false);
  const withMarket = {
    ...s,
    structures: [
      ...s.structures,
      { id: 2, kind: "market", level: 1, row: 0, col: 0 },
    ],
    nextStructureId: 3,
  };
  expect(canBuild(parseMicroState(withMarket), "hall")).toBe(true);
  expect(
    canBuild(
      parseMicroState({
        ...withMarket,
        harvests: {
          radish: 0,
          tomato: 0,
          pumpkin: 0,
          turnip: 299,
          carrot: 0,
          corn: 0,
        },
      }),
      "hall",
    ),
  ).toBe(false);
});

it("gates premium crops and industry by year as well as farming progress", () => {
  const state = parseMicroState({
    ...initialMicroState(),
    coins: 100000,
    harvests: {
      ...initialMicroState().harvests,
      turnip: 300,
      carrot: 1,
      corn: 12,
      tomato: 12,
    },
    structures: [
      ...initialMicroState().structures,
      { id: 2, kind: "market", row: 24, col: 24, level: 1, harvestsAtLevel: 0 },
    ],
    nextStructureId: 3,
  });
  const seeds = { type: "buySeeds", crop: "pumpkin", quantity: 1 } as const;
  expect(() => actOnFarm(state, seeds, 80)).toThrow(/year 21/);
  expect(() =>
    actOnFarm(
      { ...state, harvests: { ...state.harvests, tomato: 11 } },
      seeds,
      81,
    ),
  ).toThrow(/1 more tomato/);
  expect(actOnFarm(state, seeds, 81).state.seeds.pumpkin).toBe(1);
  const legacy = parseMicroState({
    ...state,
    seeds: { ...state.seeds, pumpkin: 1 },
    harvests: Object.fromEntries(
      Object.entries(state.harvests).filter(
        ([crop]) => crop !== "goldenTomato",
      ),
    ),
  });
  expect(actOnFarm(legacy, seeds, 2).state.seeds.pumpkin).toBe(2);

  const hall = {
    type: "build",
    kind: "hall",
    cell: { row: 25, col: 30 },
  } as const;
  expect(() => actOnFarm(state, hall, 88)).toThrow(/year 23/);
  expect(actOnFarm(state, hall, 89).state.coins).toBe(86000);
  const upgrade = { type: "upgrade", id: 2 } as const;
  expect(() => actOnFarm(state, upgrade, 64)).toThrow(/year 17/);
  const paid = actOnFarm(state, upgrade, 65).state;
  expect(paid.coins).toBe(87000);
  expect(buildingIncome("market", paid.structures[1].level)).toBe(150);
  expect(
    buildingIncome("market", completeUpgrades(paid).structures[1].level),
  ).toBe(450);
});

it("spaces out livestock plans and states the remaining milestones", () => {
  const initial = initialMicroState();
  const farm = (turnip: number) =>
    parseMicroState({
      ...initial,
      harvests: { ...initial.harvests, turnip },
    });
  expect(buildRequirement(farm(0), "coop", 1)).toBe("Harvest 3 crops");
  expect(buildRequirement(farm(2), "coop", 1)).toBe("Harvest 1 more crop");
  expect(buildRequirement(farm(20), "dairy", 8)).toBe(
    "Reach year 3 · Harvest 4 more crops",
  );
  expect(buildRequirement(farm(24), "dairy", 8)).toBe("Available in year 3");
  expect(buildRequirement(farm(24), "dairy", 9)).toBeUndefined();
  expect(buildRequirement(farm(60), "sheepfold", 24)).toBe(
    "Available in year 7",
  );
  expect(buildRequirement(farm(59), "sheepfold", 25)).toBe(
    "Harvest 1 more crop",
  );
  expect(buildRequirement(farm(60), "sheepfold", 25)).toBeUndefined();
});

it("unlocks golden tomatoes midway between the starter crops and pumpkins", () => {
  const farm = initialMicroState();
  const seed = { type: "buySeeds", crop: "goldenTomato", quantity: 1 } as const;
  farm.harvests.tomato = 11;
  expect(() => actOnFarm(farm, seed, 40)).toThrow(
    /Reach year 11.*1 more tomato/,
  );
  expect(() => actOnFarm(farm, seed, 41)).toThrow(/1 more tomato/);
  farm.harvests.tomato++;
  expect(() => actOnFarm(farm, seed, 40)).toThrow(/Available in year 11/);
  const bought = actOnFarm(farm, seed, 41).state;
  expect(bought.coins).toBe(farm.coins - 12);
  expect(
    parseMicroState(JSON.parse(JSON.stringify(bought))).seeds.goldenTomato,
  ).toBe(1);
});

it("loads existing seed inventories and harvest history without a golden tomato entry", () => {
  const save = initialMicroState();
  const originalCrops = (counts: Record<CropId, number>) =>
    Object.fromEntries(
      Object.entries(counts).filter(([crop]) => crop !== "goldenTomato"),
    );
  expect(
    parseMicroState({
      ...save,
      seeds: originalCrops(save.seeds),
      premiumSeeds: originalCrops(save.premiumSeeds),
      harvests: originalCrops(save.harvests),
    }),
  ).toEqual(save);
});

it("does not keep a permanent pumpkin unlock from a temporary county assignment", () => {
  const farm = initialMicroState();
  const order = { type: "buySeeds", crop: "pumpkin", quantity: 1 } as const;
  const assigned = { turn: 22, policy: { assignedCrops: ["pumpkin"] } };
  const stocked = actOnFarm(farm, order, assigned).state;
  const planted = actOnFarm(
    stocked,
    { type: "plant", crop: "pumpkin", plot: 0 },
    assigned,
  ).state;
  const harvested = actOnFarm(
    growCrops(planted),
    { type: "harvest", plot: 0 },
    23,
  ).state;
  expect(harvested.harvests.pumpkin).toBe(1);
  expect(() => actOnFarm(harvested, order, 26)).toThrow(/Reach year 21/);
});

it("keeps the original corn milestone when the county assigns corn", () => {
  const farm = initialMicroState();
  const context = { turn: 29, policy: { assignedCrops: ["corn"] } };
  expect(() =>
    actOnFarm(farm, { type: "buySeeds", crop: "corn", quantity: 1 }, context),
  ).toThrow(/turnip and a carrot/);
});
