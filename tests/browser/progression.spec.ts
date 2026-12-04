import { test, expect } from "./fixtures";
import {
  loadPreset,
  openCell,
  readFarm,
  setFarm,
  closeActions,
} from "./context-helpers";
import { endTurn, visitBuilding } from "./helpers";
test("harvest milestones expose new plans on open land", async ({ page }) => {
  await page.goto("/?instance=validation-context-unlocks");
  await expect(page.locator("#save-status")).toHaveText(
    "Saved on this browser",
  );
  const state = await readFarm(page);
  state.plots[0] = { crop: "turnip", growth: 1 };
  state.harvests.turnip = 2;
  await setFarm(page, state);
  await openCell(page, "20,20");
  await expect(page.locator('[data-build="shed"]')).toBeDisabled();
  await closeActions(page);
  await page.locator('[data-cell="16,16"]').press("Enter");
  await expect(page.locator('[data-plot="0"]')).toHaveAttribute(
    "aria-label",
    /empty/,
  );
  await openCell(page, "20,20");
  await expect(page.locator('[data-build="shed"]')).toBeVisible();
});
test("the last turn settles once and blocks purchases, upgrades and further seasons", async ({
  page,
}) => {
  await page.goto("/?instance=validation-final-context");
  await loadPreset(page, "legacy");
  await endTurn(page);
  await visitBuilding(page, "home");
  await expect(page.locator("#next-season")).toHaveAccessibleName(
    "End turn · 160/160",
  );
  await page.locator("#next-season").click();
  await expect(page.locator("#next-season")).toBeDisabled();
  await expect(page.locator("#turn-receipt summary")).toContainText(
    "Winter, year 40",
  );
  await closeActions(page);
  await openCell(page, "25,25");
  await expect(page.locator("#expand")).toBeDisabled();
  await expect(page.locator('[data-build="shed"]')).toBeDisabled();
  const state = await readFarm(page);
  const shed = state.structures.find(
    (structure: { kind: string }) => structure.kind === "shed",
  );
  shed.harvestsAtLevel = 1000;
  await setFarm(page, state);
  await openCell(page, `${shed.row},${shed.col}`);
  const upgrade = page.locator("#upgrade-building");
  await expect(upgrade).toBeDisabled();
  await expect(upgrade).toHaveAccessibleName("Upgrade · No next season");
  await expect(upgrade).toHaveText("No next season");
});
