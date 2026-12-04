import type { FarmPolicy } from "../contracts/farm-policy";
import type { MicroState, CropId } from "./state";
import type { BuildingKind, Structure } from "./world";

const harvestGoals = {
  coop: 3,
  shed: 3,
  apple: 6,
  well: 12,
  dairy: 24,
  barn: 24,
  sheepfold: 60,
  greenhouse: 80,
  market: 160,
  hall: 300,
} as const;
export const opportunities = {
  ...harvestGoals,
  corn: true,
  pumpkin: true,
  mill: true,
  soil1: { need: "Harvest 3 crops" },
  soil2: { need: "Harvest 30 crops and improve soil once" },
  soil3: { need: "Harvest 90 crops and improve soil twice" },
} as const;
export type Opportunity = keyof typeof opportunities;
export const totalHarvests = (s: MicroState) =>
  Object.values(s.harvests).reduce((a, b) => a + b, 0);
export const hasOpportunity = (s: MicroState, id: Opportunity) =>
  s.opportunities.includes(id);
export const canBuild = (s: MicroState, kind: BuildingKind) =>
  kind === "home" ||
  kind === "beehive" ||
  (kind === "oak" &&
    s.structures.some(
      (b) =>
        b.kind === "home" && !b.pendingConstruction && !b.pendingDemolition,
    )) ||
  (kind !== "oak" && hasOpportunity(s, kind));
const constructionYears: Partial<Record<BuildingKind, number>> = {
  dairy: 3,
  sheepfold: 7,
  market: 10,
  greenhouse: 14,
  hall: 23,
};

export const seedUnlockOrder = ["corn", "goldenTomato", "pumpkin"] as const;
const summerCropUnlocks = {
  goldenTomato: { year: 11, tomatoes: 12 },
  pumpkin: { year: 21, tomatoes: 12 },
} as const;

function harvestGoal(
  count: number,
  goal: number,
  crop = "crop",
  plural = `${crop}s`,
) {
  const remaining = goal - count;
  return remaining > 0
    ? `Harvest ${remaining}${count ? " more" : ""} ${remaining === 1 ? crop : plural}`
    : undefined;
}

function missingStarterCrops(s: MicroState, includeCorn = false) {
  const missing = (
    ["turnip", "carrot", ...(includeCorn ? ["corn" as const] : [])] as const
  )
    .filter((crop) => !s.harvests[crop])
    .map((crop) => (crop === "corn" ? "corn" : `a ${crop}`));
  return missing.length ? `Harvest ${missing.join(" and ")}` : undefined;
}

function buildingGoals(s: MicroState, kind: BuildingKind) {
  if (kind === "oak") return ["Finish the farmhouse"];
  if (kind === "mill") return [harvestGoal(s.harvests.corn, 12, "corn crop")];
  const goal = harvestGoals[kind as keyof typeof harvestGoals];
  return [
    goal ? harvestGoal(totalHarvests(s), goal) : undefined,
    kind === "well" && s.plots.length < 10
      ? `Open ${10 - s.plots.length} more ${s.plots.length === 9 ? "plot" : "plots"}`
      : undefined,
    kind === "greenhouse" && s.soilLevel < 1 ? "Improve soil once" : undefined,
    kind === "market" ? missingStarterCrops(s, true) : undefined,
    kind === "hall" && !s.structures.some((b) => b.kind === "market")
      ? "Build a farm market"
      : undefined,
  ];
}

function requirementText(
  turn: number,
  year: number,
  goals: (string | undefined)[],
) {
  const remaining = goals.filter(Boolean);
  if (turn < (year - 1) * 4 + 1)
    remaining.unshift(
      remaining.length ? `Reach year ${year}` : `Available in year ${year}`,
    );
  return remaining.length ? remaining.join(" · ") : undefined;
}

export function buildRequirement(
  s: MicroState,
  kind: BuildingKind,
  turn: number,
  policy: FarmPolicy = {},
) {
  if (kind === "well" && policy.meteredWater) return;
  return requirementText(
    turn,
    constructionYears[kind] ?? 1,
    canBuild(s, kind) ? [] : buildingGoals(s, kind),
  );
}

export function cropRequirement(
  s: MicroState,
  crop: CropId,
  turn: number,
  policy: FarmPolicy = {},
) {
  if (
    (crop === "pumpkin" || policy.boardSeed) &&
    policy.assignedCrops?.includes(crop)
  )
    return;
  if (crop === "corn" && !hasOpportunity(s, crop))
    return missingStarterCrops(s);
  if (
    crop === "goldenTomato" ||
    (crop === "pumpkin" && !hasOpportunity(s, crop))
  ) {
    const { year, tomatoes } = summerCropUnlocks[crop];
    return requirementText(turn, year, [
      harvestGoal(s.harvests.tomato, tomatoes, "tomato", "tomatoes"),
    ]);
  }
}
export const canPlant = (
  s: MicroState,
  crop: CropId,
  turn = 1,
  policy?: FarmPolicy,
) => cropRequirement(s, crop, turn, policy) === undefined;

export const upgradeHarvests = (s: MicroState, b: Pick<Structure, "kind">) =>
  b.kind === "mill" ? s.harvests.corn : totalHarvests(s);
export const upgradeRemaining = (s: MicroState, b: Structure) =>
  Math.max(
    0,
    12 * b.level - (upgradeHarvests(s, b) - (b.harvestsAtLevel ?? 0)),
  );
export const upgradeHint = (s: MicroState, b: Structure) =>
  `Harvest ${upgradeRemaining(s, b)} more ${b.kind === "mill" ? "corn crops" : "crops"} with this level to earn an expansion`;
export function earnOpportunities(s: MicroState): Opportunity[] {
  const n = totalHarvests(s),
    h = s.harvests;
  const ready: Record<Opportunity, boolean> = {
    coop: n >= harvestGoals.coop,
    dairy: n >= harvestGoals.dairy,
    sheepfold: n >= harvestGoals.sheepfold,
    shed: n >= harvestGoals.shed,
    apple: n >= harvestGoals.apple,
    corn: h.turnip > 0 && h.carrot > 0,
    pumpkin: false,
    well: n >= harvestGoals.well && s.plots.length >= 10,
    barn: n >= harvestGoals.barn,
    mill: h.corn >= 12,
    greenhouse: n >= harvestGoals.greenhouse && s.soilLevel >= 1,
    market:
      n >= harvestGoals.market && h.turnip > 0 && h.carrot > 0 && h.corn > 0,
    hall:
      n >= harvestGoals.hall && s.structures.some((b) => b.kind === "market"),
    soil1: n >= 3 || s.soilLevel >= 1,
    soil2: (n >= 30 && s.soilLevel >= 1) || s.soilLevel >= 2,
    soil3: (n >= 90 && s.soilLevel >= 2) || s.soilLevel >= 3,
  };
  // Existing saves retain access to crops and structures they already own.
  for (const b of s.structures)
    if (b.kind !== "home" && b.kind !== "oak" && b.kind !== "beehive")
      ready[b.kind] = true;
  if (s.plots.some((p) => p?.crop === "corn")) ready.corn = true;
  return [
    ...new Set([
      ...s.opportunities,
      ...(Object.keys(ready) as Opportunity[]).filter((id) => ready[id]),
    ]),
  ];
}
