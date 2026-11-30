import { expect, it } from "vitest";
import { initialState, advanceSeason, parseState } from "./state";
import { actOnFarm } from "../micro/rules";
import { serviceLocations } from "../micro/world";
import { canBuild } from "../micro/progression";
it("starts from bare land and keeps the tent until the paid house completes", () => {
  const start = initialState();
  expect(start.structures).toEqual([]);
  expect(start.plots).toEqual([]);
  expect(start.coins).toBe(300);
  expect(serviceLocations(start).map((s) => s.name)).toEqual([
    "Wild beehive",
    "Your tent",
  ]);
  expect(canBuild(start, "oak")).toBe(false);
  const order = { type: "buySeeds", crop: "turnip", quantity: 1 } as const;
  expect(() => actOnFarm(start, order)).toThrow("Build a farmhouse");
  const building = {
    ...start,
    ...actOnFarm(start, {
      type: "build",
      kind: "home",
      cell: { row: 14, col: 14 },
    }).state,
  };
  expect(building.coins).toBe(180);
  expect(building.structures[0].pendingConstruction).toBe(true);
  expect(serviceLocations(building)).toHaveLength(2);
  expect(() =>
    actOnFarm(building, {
      type: "build",
      kind: "home",
      cell: { row: 20, col: 20 },
    }),
  ).toThrow(/already/);
  expect(() => actOnFarm(building, order)).toThrow("End the turn at your tent");
  const next = advanceSeason(building).state;
  const purchase = actOnFarm(next, order, 2).state;
  expect(purchase.seeds.turnip).toBe(1);
  expect(purchase.coins).toBe(176);
  expect(next.season).toBe("summer");
  expect(next.structures[0].pendingConstruction).toBeUndefined();
  expect(serviceLocations(next).map((s) => s.id)).toEqual(["hive"]);
  expect(parseState(JSON.parse(JSON.stringify(next)))).toEqual(next);
});
it("can end the first season without commissioning a house", () => {
  const next = advanceSeason(initialState()).state;
  expect(next.season).toBe("summer");
  expect(serviceLocations(next).find((s) => s.id === "home")!.tent).toBe(true);
});

it("shows a delayed farmhouse's remaining construction and opens the shop if another is complete", () => {
  const start = initialState();
  const order = { type: "buySeeds", crop: "turnip", quantity: 1 } as const;
  const building = {
    ...start,
    ...actOnFarm(
      start,
      { type: "build", kind: "home", cell: { row: 14, col: 14 } },
      { turn: 1, policy: { buildDelay: 1 } },
    ).state,
  };
  expect(() => actOnFarm(building, order)).toThrow(
    "Farmhouse ready in 2 seasons",
  );
  const next = advanceSeason(building).state;
  expect(() => actOnFarm(next, order, 2)).toThrow("End the turn at your tent");
  const imported = parseState({
    ...building,
    debris: [],
    structures: [
      ...building.structures,
      { id: 2, kind: "home", row: 30, col: 30, level: 1 },
    ],
    nextStructureId: 3,
  });
  expect(serviceLocations(imported).map((s) => s.id)).toEqual(["hive"]);
  expect(actOnFarm(imported, order).state.seeds.turnip).toBe(1);
});
