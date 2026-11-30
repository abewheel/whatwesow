import { expect, it } from "vitest";
import { advanceSeason, initialState } from "./state";
import {
  actOnFarm,
  seedShopRequirement,
  type FarmAction,
} from "../micro/rules";
import {
  buildRequirement,
  canPlant as unlocked,
  upgradeRemaining,
} from "../micro/progression";
import {
  canPlant,
  crops,
  PLOT_COST,
  growthSeasons,
  soilCost,
  type CropId,
} from "../micro/state";
import {
  buildings,
  buildingProducts,
  cellKey,
  debrisFootprint,
  footprint,
  isProducer,
  type ProducerKind,
  upgradeCost,
  upgradeYear,
  occupiedCells,
  WORLD_SIZE,
  type BuildingKind,
  type Cell,
} from "../micro/world";
import { saleQuote, seedQuote } from "../micro/money";

const estate = Array.from({ length: WORLD_SIZE ** 2 }, (_, index) => ({
  row: Math.floor(index / WORLD_SIZE),
  col: index % WORLD_SIZE,
})).sort((a, b) => distance(a) - distance(b));
function distance({ row, col }: Cell) {
  return Math.abs(row - 16) + Math.abs(col - 16);
}

const industrialKinds: BuildingKind[] = [
  "mill",
  "market",
  "greenhouse",
  "hall",
];

const strategies: { name: string; fields: number; plans: BuildingKind[] }[] = [
  {
    name: "crop reinvestment",
    fields: 48,
    plans: ["mill", "greenhouse", "market", "hall", "dairy", "sheepfold"],
  },
  {
    name: "mixed farm",
    fields: 30,
    plans: [
      "dairy",
      "sheepfold",
      "barn",
      "market",
      "greenhouse",
      "mill",
      "hall",
    ],
  },
  {
    name: "part-time expansion",
    fields: 16,
    plans: ["coop", "dairy", "barn", "market", "greenhouse", "mill", "hall"],
  },
];

it.each(strategies)(
  "plays all 160 policy-free turns with $name",
  ({ name, fields, plans }) => {
    let state = initialState();
    let turn = 1;
    let nextPlan = 0;
    const flagships = new Map<BuildingKind, number>();
    const act = (action: FarmAction) => {
      state = { ...state, ...actOnFarm(state, action, turn).state };
    };
    const site = (kind?: BuildingKind) => {
      const used = occupiedCells(state);
      const { width, height } = kind
        ? buildings[kind]
        : { width: 1, height: 1 };
      return estate.find((cell) =>
        footprint(cell, width, height).every(
          ({ row, col }) =>
            row < WORLD_SIZE &&
            col < WORLD_SIZE &&
            row % 11 !== 0 &&
            col % 11 !== 0 &&
            !used.has(cellKey({ row, col })),
        ),
      );
    };
    const coverage = () => {
      const debris = state.debris?.flatMap(debrisFootprint).length ?? 0;
      return (occupiedCells(state).size - debris) / estate.length;
    };
    const snapshots = [];
    act({ type: "build", kind: "home", cell: { row: 10, col: 17 } });
    for (; turn <= 160; turn++) {
      act({ type: "collectHoney" });
      for (const s of state.structures
        .filter(
          (s) => isProducer(s.kind) && !s.pendingConstruction && s.product,
        )
        .sort(
          (a, b) =>
            buildingProducts[b.kind as ProducerKind].value * b.level -
            buildingProducts[a.kind as ProducerKind].value * a.level,
        )
        .slice(0, 8)) {
        if (!s.pendingConstruction && s.product)
          act({
            type: s.kind === "beehive" ? "collectHive" : "collectAnimal",
            id: s.id,
          });
      }
      for (const [plot, crop] of state.plots.entries())
        if (crop && crop.growth === crops[crop.crop].steps)
          act({ type: "harvest", plot });

      if (turn < 160) {
        const reserve = 14 * state.plots.length;
        const build = (kind: BuildingKind) => {
          if (
            buildRequirement(state, kind, turn) ||
            state.coins < reserve + buildings[kind].cost
          )
            return false;
          const cell = site(kind);
          if (!cell) return false;
          act({ type: "build", kind, cell });
          return true;
        };
        for (const kind of [
          "shed",
          "well",
          "coop",
          "barn",
          "mill",
          "greenhouse",
          "market",
          "hall",
        ] as const)
          if (!flagships.has(kind)) {
            const existing = state.structures.find((s) => s.kind === kind);
            if (existing || build(kind))
              flagships.set(kind, existing?.id ?? state.structures.at(-1)!.id);
          }
        if (
          state.soilLevel < 3 &&
          state.opportunities.includes(
            `soil${state.soilLevel + 1}` as "soil1",
          ) &&
          state.coins >= reserve + soilCost(state)
        )
          act({ type: "improve" });

        for (
          let n = 0;
          n < 4 &&
          state.plots.length < fields &&
          state.coins >= 14 * (state.plots.length + 1) + PLOT_COST;
          n++
        ) {
          const cell = site();
          if (!cell) break;
          act({ type: "expand", cell });
        }

        // Reinvest in a mix of buildings while leaving lanes for the farmer.
        // Clear peripheral land as the farm grows, using ordinary paid actions.
        if (state.plots.length === fields) {
          for (const debris of (state.debris ?? []).slice(0, 3))
            if (state.coins >= reserve + 54)
              act({ type: "clearDebris", cell: debris });
          const savingForFirstFacility = (
            ["market", "greenhouse", "hall"] as const
          ).some(
            (kind) =>
              !flagships.has(kind) && !buildRequirement(state, kind, turn),
          );
          const projects = savingForFirstFacility
            ? 0
            : name === "part-time expansion"
              ? turn % 2 === 0
                ? 1
                : 0
              : 2;
          for (let n = 0; n < projects; n++) {
            const ordered = [
              ...plans.slice(nextPlan),
              ...plans.slice(0, nextPlan),
            ];
            const built = [...ordered, ...(["barn", "coop"] as const)].find(
              build,
            );
            if (!built) break;
            const index = plans.indexOf(built);
            if (index >= 0) nextPlan = (index + 1) % plans.length;
          }
          // Upgrade a flagship of each kind while keeping money for expansion.
          if (name !== "part-time expansion")
            for (const b of state.structures) {
              if (
                !industrialKinds.includes(b.kind) ||
                flagships.get(b.kind) !== b.id ||
                b.pendingConstruction ||
                b.pendingUpgrade ||
                b.level >= buildings[b.kind].levels ||
                state.year < upgradeYear(b.kind, b.level) ||
                upgradeRemaining(state, b) ||
                state.coins < reserve + upgradeCost(b) + 2500
              )
                continue;
              act({ type: "upgrade", id: b.id });
            }
          // Use narrow gaps between facilities for orchards once the layout fills in.
          if (name !== "part-time expansion" && coverage() > 0.55)
            for (let n = 0; n < 12; n++) if (!build("apple")) break;
        }

        const choices = (Object.keys(crops) as CropId[])
          .filter(
            (c) =>
              !seedShopRequirement(state) &&
              unlocked(state, c, turn) &&
              canPlant(c, turn) &&
              ((turn - 1) % 4) + growthSeasons(state, c) < 3,
          )
          .sort(
            (a, b) =>
              saleQuote(state, b).value -
              seedQuote(state, b) -
              (saleQuote(state, a).value - seedQuote(state, a)),
          );
        const empty = state.plots.flatMap((crop, plot) => (crop ? [] : [plot]));
        for (const crop of choices) {
          // One of each starter crop opens the corn offer.
          const requested =
            crop === "carrot" && !state.harvests.carrot ? 1 : empty.length;
          const quantity = Math.min(
            requested,
            empty.length,
            Math.floor(state.coins / seedQuote(state, crop)),
          );
          if (!quantity) continue;
          act({ type: "buySeeds", crop, quantity });
          for (const plot of empty.splice(0, quantity))
            act({ type: "plant", plot, crop });
        }
      }

      if ([4, 20, 40, 80, 120, 160].includes(turn))
        snapshots.push({
          turn,
          plots: state.plots.length,
          used: Math.round(coverage() * 100),
          coins: state.coins,
        });
      if (turn < 160) state = advanceSeason(state).state;
    }
    console.table(snapshots);
    const lateFacilities = state.structures.filter(
      (s) => industrialKinds.includes(s.kind) && flagships.get(s.kind) === s.id,
    );
    console.info("Late investments", {
      goldenTomatoes: state.harvests.goldenTomato,
      pumpkins: state.harvests.pumpkin,
      facilities: lateFacilities.map((s) => [s.kind, s.level]),
    });
    expect(snapshots[0].plots).toBe(4);
    expect(snapshots[0].coins).toBeLessThan(100);
    expect(state.harvests.goldenTomato).toBeGreaterThan(0);
    expect(state.harvests.pumpkin).toBeGreaterThan(0);
    expect(state.coins).toBeLessThan(250000);
    if (name !== "part-time expansion") {
      // A developed farm should occupy most of the estate, with room for paths.
      expect(snapshots[3].used).toBeGreaterThanOrEqual(30);
      expect(snapshots.at(-1)!.used).toBeGreaterThanOrEqual(75);
      expect(lateFacilities.filter((s) => s.level === 3)).toHaveLength(4);
    }
    expect(state.year).toBe(40);
    expect(state.season).toBe("winter");
  },
  120_000,
);
