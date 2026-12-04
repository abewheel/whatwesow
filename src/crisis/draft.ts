import draftContent from "./draft-content";
import "../../crisis-layer/draft/engine.js";
import type { CrisisEngine, Effect, PolicyInfo } from "./engine";

export { draftContent };
export type DraftCard = (typeof draftContent.cards)[number];
type DraftCrisis = (typeof draftContent.crises)[number];
type DraftPolicy = PolicyInfo & { modifier: string; endedText?: string };
type WaterSeason = {
  unitsBought: number;
  unitsSold: number;
  cropSalesLastFourSeasons: number;
};
type Fund = { checkCoins: number; pct: number };

type DraftEngine = Omit<
  CrisisEngine,
  "hand" | "opposition" | "cardById" | "crisisById" | "policyAt" | "text"
> & {
  hand(crisisId: string, n: number): DraftCard[];
  opposition(crisisId: string): DraftCard;
  cardById: Record<string, DraftCard>;
  crisisById: Record<string, DraftCrisis>;
  policyAt(crisis: DraftCrisis, pos: number): DraftPolicy;
  text: Omit<CrisisEngine["text"], "label"> & {
    label(card: DraftCard): string;
    shown(pos: number): string;
  };
  wholeCoinShare(total: number, rate: number, per: number): number;
  waterFundForFarm(
    seasons: WaterSeason[],
    effects: Effect[],
  ): { tax: number; discount: number };
  blightFundForFarm(
    farm: { hit: boolean; profit: number; lostValue: number },
    effect: Fund,
  ): { tax: number; check: number };
  cornFundForFarm(
    profit: number,
    effect: Fund,
  ): { tax: number; check: number; balance: number };
};

export const draftEngine = (
  globalThis as unknown as { sevenStepCouncil: { Engine: DraftEngine } }
).sevenStepCouncil.Engine;
