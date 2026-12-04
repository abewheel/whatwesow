import { draftContent, draftEngine } from "../crisis/draft";
import type { Effect, LedgerRecord } from "../crisis/engine";
import {
  sevenMeetingCount,
  type CrisisReceipt,
  type CrisisRecord,
  type MacroState,
  type WaterSeason,
} from "../macro/state";
import { chargeFarm, creditFarm } from "../micro/money";
import { farmSeasonFor, type CropId, type MicroState } from "../micro/state";
import type { CrisisRules } from "./crisis-rules";

export const sevenOrder = Array.from(
  { length: sevenMeetingCount },
  (_, i) =>
    draftContent.params.runOrder[i % draftContent.params.runOrder.length],
);
const market = draftContent.crises.find(
  (c) => c.id === "Drought",
)!.waterMarket!;
type Enacted = { record: CrisisRecord; effects: Effect[] };

export function compileSevenRules(
  rules: CrisisRules,
  records: CrisisRecord[],
  ledger: LedgerRecord[],
  turn: number,
  plantingCrop: () => CropId | undefined,
) {
  const policy = rules.policy;
  policy.meteredWater = {
    unitsPerLevel: market.unitsPerLevelPerSeason,
    unitPrice: market.deliveredPricePerUnit,
    regularPlotUnits: market.unitsPerRegularPlot,
    thirstyPlotUnits: market.unitsPerThirstyPlot,
  };
  policy.unlockedBuildings = ["well"];
  const latest = new Map<string, Enacted>();
  for (const [i, record] of records.entries()) {
    if (turn < record.turn) break;
    if (turn === record.turn) {
      if (record.id === "Drought") rules.drought = true;
      if (record.id === "Overproduction") policy.cropPrices = { corn: 0.75 };
    }
    if (ledger[i])
      latest.set(record.id, {
        record,
        effects: draftEngine.effectsFor(ledger[i]),
      });
  }
  for (const { record, effects } of latest.values()) {
    for (const effect of effects) {
      if (
        effect.duration !== "standing" &&
        turn - record.turn >= Number(effect.seasons)
      )
        continue;
      switch (effect.type) {
        case "waterSalesTax":
          rules.waterFund = { record, effects };
          break;
        case "blightReliefFund":
          rules.blightFund = { record, effect };
          break;
        case "cornProfitFund":
          rules.cornFund = effect;
          break;
        case "transferWellOwnership":
          policy.publicWells = true;
          policy.sealedBuildings = ["well"];
          break;
        case "irrigationCap":
          rules.irrigationCap = Number(effect.fraction);
          break;
        case "cropChoiceLocked": {
          const crop = plantingCrop();
          if (crop) policy.assignedCrops = [crop];
          break;
        }
        case "boardSuppliesSeed":
          policy.boardSeed = true;
          break;
        case "boardHarvestShare":
          policy.boardHarvestShare = Number(effect.fraction);
          break;
        case "transferFarmOwnership":
          policy.publicFarm = true;
          policy.boardSeed = true;
          break;
      }
    }
  }
  return rules;
}

export const fundRates = (effect: Effect) => ({
  pct: Number(effect.pct),
  checkCoins: Number(effect.checkCoins),
});

/** Close the player's farm account under the policy in force during the departing turn. */
export function settleSevenSeason(
  farm: MicroState,
  state: MacroState,
  rules: CrisisRules,
  turn: number,
  townAccount: boolean,
) {
  const totals = farmSeasonFor(farm, turn);
  const recent = (state.recentSeasons ?? []).filter(
    (row) => row.turn >= turn - 4 && row.turn < turn,
  );
  const season: WaterSeason = {
    turn,
    cropSales: totals.cropSales,
    unitsSold: totals.waterSold,
    unitsBought: totals.waterBought,
    cropSalesLastFourSeasons: recent.reduce(
      (sum, row) => sum + row.cropSales,
      0,
    ),
  };
  const receipt: CrisisReceipt = {
    turn,
    townAccount,
    waterTax: 0,
    waterDiscount: 0,
    cornTax: 0,
    cornCheck: 0,
    blightTax: 0,
    blightCheck: 0,
  };
  if (rules.waterFund) {
    const { record, effects } = rules.waterFund;
    const history = recent.filter((row) => row.turn >= record.turn);
    const previous = draftEngine.waterFundForFarm(history, effects);
    const total = draftEngine.waterFundForFarm([...history, season], effects);
    receipt.waterTax = total.tax - previous.tax;
    receipt.waterDiscount = total.discount - previous.discount;
  }
  if (rules.blightFund) {
    const { record, effect } = rules.blightFund;
    const result = draftEngine.blightFundForFarm(
      {
        hit: record.blight?.hit ?? false,
        lostValue: record.blight?.lostValue ?? 0,
        profit: totals.cropSales - totals.cropCosts,
      },
      fundRates(effect),
    );
    receipt.blightTax = result.tax;
    // The hit farm already received this check when the council voted.
    if (turn === record.turn) receipt.blightCheck = record.blight?.check ?? 0;
  }
  if (rules.cornFund) {
    const result = draftEngine.cornFundForFarm(
      totals.cornSales - totals.cornCosts,
      fundRates(rules.cornFund),
    );
    receipt.cornTax = result.tax;
    receipt.cornCheck = result.check;
  }
  const taxed = chargeFarm(
    farm,
    receipt.waterTax + receipt.blightTax + receipt.cornTax,
    receipt.townAccount,
  );
  const paid = creditFarm(
    taxed.state,
    receipt.waterDiscount + receipt.cornCheck,
    receipt.townAccount,
  );
  return {
    farm: paid.state,
    crisisReceipt: receipt,
    recentSeasons: [...recent, season].slice(-4),
  };
}
