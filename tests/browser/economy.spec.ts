import type { Locator } from "@playwright/test";
import type { Structure } from "../../src/micro/world";
import { test, expect } from "./fixtures";
import { revealFarmShortcuts, endTurn, openFarmUpgrades } from "./helpers";
import { openPlot } from "./crisis-helpers";
import { closeActions, openCell, readFarm, setFarm } from "./context-helpers";
import { join } from "node:path";
import { presetState } from "../../src/dev/presets";
import { actOnGame, homesteadState } from "../../src/game/state";

let farmState = presetState("community");
for (let i = 0; i < 12; i++)
  farmState = actOnGame(farmState, { type: "expand" }).state;

for (const viewport of [
  { width: 320, height: 568 },
  { width: 667, height: 375 },
]) {
  test.describe(`touch ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true, farmState });

    test("expands an established farm at the listed base prices", async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("requestfailed", (request) =>
        errors.push(`${request.url()}: ${request.failure()?.errorText}`),
      );
      await page.goto("/?instance=validation-estate-economy");

      await openCell(page, "22,24");
      await expect(page.locator("#expand")).toHaveAccessibleName(
        "Prepare crop plot · 30 coins · Ready immediately",
      );
      const shed = page.locator('[data-build="shed"]');
      await expect(shed).toHaveAccessibleName(/60 coins/);
      if (process.env.ECONOMY_SCREENSHOTS_DIR) {
        const priceCard =
          viewport.width === 320 ? page.locator("#expand") : shed;
        await priceCard.evaluate((element) =>
          element.scrollIntoView({ block: "center" }),
        );
        await page.locator("#service-panel").screenshot({
          path: join(
            process.env.ECONOMY_SCREENSHOTS_DIR,
            `farm-prices-${viewport.width}.png`,
          ),
        });
      }

      await shed.tap();
      await page.locator('[data-cell="22,24"]').press("Enter");
      await expect(page.locator("#farm-message")).toContainText(
        "Seed storehouse construction started",
      );
      const built = await readFarm(page);
      expect(built.coins).toBe(farmState.coins - 60);
      expect(
        built.structures.filter((s: { kind: string }) => s.kind === "shed"),
      ).toHaveLength(2);

      await page.evaluate(() => window.scrollTo(0, 0));
      await openCell(page, "21,24");
      await expect(page.locator("#expand")).toHaveAccessibleName(
        "Prepare crop plot · 30 coins · Ready immediately",
      );
      await page.locator("#expand").tap();
      await expect(page.locator("#farm-message")).toContainText(
        "A new plot is ready",
      );
      expect((await readFarm(page)).coins).toBe(built.coins - 30);
      expect(errors).toEqual([]);
    });
  });
}

for (const viewport of [
  { width: 320, height: 568 },
  { width: 667, height: 375 },
]) {
  test.describe(`progression ${viewport.width}x${viewport.height}`, () => {
    const industry = {
      ...homesteadState(),
      year: 16,
      season: "summer" as const,
      soilLevel: 1,
      coins: 50000,
    };
    industry.harvests = {
      ...industry.harvests,
      turnip: 320,
      carrot: 1,
      corn: 12,
      tomato: 12,
    };
    industry.structures.push({
      id: 2,
      kind: "market",
      row: 20,
      col: 18,
      level: 1,
      footprint: { width: 5, height: 5 },
    });
    industry.structures.push({
      id: 3,
      kind: "greenhouse",
      row: 20,
      col: 10,
      level: 1,
      footprint: { width: 5, height: 4 },
    });
    industry.nextStructureId = 4;
    test.use({ viewport, hasTouch: true, isMobile: true, farmState: industry });

    test("shows when industrial plans, upgrades, and pumpkins become available", async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("requestfailed", (request) =>
        errors.push(`${request.url()}: ${request.failure()?.errorText}`),
      );
      const screenshot = async (target: Locator, name: string) => {
        if (!process.env.ECONOMY_SCREENSHOTS_DIR) return;
        await target.evaluate((element) =>
          element.scrollIntoView({ block: "end" }),
        );
        await page.locator("#service-panel").screenshot({
          path: join(
            process.env.ECONOMY_SCREENSHOTS_DIR,
            `${name}-${viewport.width}.png`,
          ),
        });
      };
      const shop = async () => {
        await closeActions(page);
        await revealFarmShortcuts(page);
        await page.locator("#open-inventory").tap();
        await page.locator("#open-seed-shop").tap();
        await expect(page.locator("#service-title")).toHaveText("Seed shop");
      };
      const market = async () => {
        await closeActions(page);
        await page.locator('[data-structure="2"]').first().press("Enter");
        await expect(page.locator("#service-title")).toHaveText("Farm market");
      };

      await page.goto("/?instance=validation-late-economy");
      const lot = "20,24";
      const hall = page.locator('[data-build="hall"]');
      const upgrade = page.locator("#upgrade-building");
      const pumpkin = page.locator('[data-buy-seed="pumpkin"]');
      await openFarmUpgrades(page);
      await expect(page.locator(".upcoming-unlocks")).toContainText(
        "Available in year 21",
      );
      await expect(page.locator(".upcoming-unlocks")).toContainText(
        "Available in year 23",
      );
      await openCell(page, lot);
      await page.locator('[data-category="trade"]').tap();
      await expect(hall).toBeDisabled();
      await expect(hall).toHaveAccessibleName(/Locked: Available in year 23/);
      await expect(hall.locator(".plan-cost")).toHaveCount(0);
      if (viewport.width === 667) await screenshot(hall, "legacy-lock");

      await market();
      await expect(upgrade).toBeDisabled();
      await expect(upgrade).toHaveAccessibleName(
        /Locked: Available in year 17/,
      );
      await expect(upgrade.locator(".resource")).toHaveCount(0);
      if (viewport.width === 320) await screenshot(upgrade, "market-upgrade");

      await closeActions(page);
      await page.locator('[data-structure="3"]').first().press("Enter");
      await expect(page.locator("#service-title")).toHaveText("Greenhouse");
      await expect(upgrade.locator(".upgrade-requirement")).toBeVisible();
      await expect(page.locator("#tile-actions")).not.toContainText(
        "At level 2, +20 coins per harvest and 16 extra per pumpkin",
      );
      if (viewport.width === 320)
        await screenshot(upgrade, "greenhouse-upgrade");

      await shop();
      await expect(pumpkin).toBeDisabled();
      await expect(pumpkin).toHaveAccessibleName(/Available in year 21/);
      if (viewport.width === 320) await screenshot(pumpkin, "pumpkin-lock");

      await closeActions(page);
      await setFarm(page, { ...industry, year: 23 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await shop();
      await expect(pumpkin).toBeEnabled();
      await pumpkin.tap();
      await expect(page.locator("#farm-message")).toContainText(
        "Pumpkin seeds bought",
      );
      await openPlot(page, 0);
      await page.locator('[data-crop="pumpkin"]').tap();
      await expect(page.locator('[data-plot="0"]')).toHaveAccessibleName(
        /Pumpkin, growing/,
      );
      await market();
      await expect(upgrade).toBeEnabled();
      await upgrade.tap();
      await expect(upgrade).toHaveAccessibleName(/Upgrade underway/);

      await openCell(page, lot);
      await page.locator('[data-category="trade"]').tap();
      await expect(hall).toBeEnabled();
      await hall.tap();
      await page.locator(`[data-cell="${lot}"]`).press("Enter");
      await expect(page.locator("#farm-message")).toContainText(
        "Legacy hall construction started",
      );
      const paid = await readFarm(page);
      expect(paid.coins).toBe(50000 - 14 - 13000 - 14000);
      expect(paid.seeds.pumpkin).toBe(0);
      expect(
        paid.structures.find((s: Structure) => s.kind === "market")
          .pendingUpgrade,
      ).toBe(true);
      expect(
        paid.structures.find((s: Structure) => s.kind === "hall")
          .pendingConstruction,
      ).toBe(true);

      await page.evaluate(() => window.scrollTo(0, 0));
      await endTurn(page);
      await market();
      await expect(page.locator(".building-stats")).toHaveAccessibleName(
        /450 coins each season · Level 2/,
      );
      expect((await readFarm(page)).coins).toBe(paid.coins + 450);
      expect(errors).toEqual([]);
    });
  });
}

for (const viewport of [
  { width: 320, height: 568 },
  { width: 667, height: 375 },
]) {
  test.describe(`golden tomatoes at ${viewport.width}`, () => {
    const farm = homesteadState();
    farm.year = 11;
    farm.season = "summer";
    farm.harvests = { ...farm.harvests, turnip: 1, carrot: 1, tomato: 11 };
    farm.plots[0] = { crop: "tomato", growth: 1 };
    test.use({ viewport, hasTouch: true, isMobile: true, farmState: farm });

    test("unlocks, grows, and sells a golden tomato", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("requestfailed", (request) =>
        errors.push(`${request.url()}: ${request.failure()?.errorText}`),
      );
      await page.goto("/?instance=validation-golden-tomato");
      const shop = async () => {
        await closeActions(page);
        await revealFarmShortcuts(page);
        await page.locator("#open-inventory").tap();
        await page.locator("#open-seed-shop").tap();
        await expect(page.locator("#service-title")).toHaveText("Seed shop");
      };
      const seed = page.locator('[data-buy-seed="goldenTomato"]');
      const plot = page.locator('[data-plot="0"]');
      await shop();
      await expect(seed).toBeDisabled();
      await expect(seed.locator(".crop-rule")).toHaveText(
        "Harvest 1 more tomato",
      );
      await expect(page.locator('[data-buy-seed="pumpkin"]')).toHaveCount(0);
      if (viewport.width === 320 && process.env.ECONOMY_SCREENSHOTS_DIR) {
        await seed.evaluate((element) =>
          element.scrollIntoView({ block: "end" }),
        );
        await page.locator("#service-panel").screenshot({
          path: join(
            process.env.ECONOMY_SCREENSHOTS_DIR,
            "golden-tomato-unlock.png",
          ),
        });
      }

      await closeActions(page);
      await plot.press("Enter");
      await expect(plot).toHaveAccessibleName(/empty/);
      await shop();
      await expect(seed).toBeEnabled();
      await expect(seed).toHaveAccessibleName(/12 coins.*27 coins/);
      await expect(page.locator('[data-buy-seed="pumpkin"]')).toBeDisabled();
      await seed.tap();
      await expect(page.locator("#farm-message")).toContainText(
        "Golden tomato seeds bought",
      );
      await openPlot(page, 0);
      await page.locator('[data-crop="goldenTomato"]').tap();
      await expect(plot).toHaveAccessibleName(/Golden tomato, growing/);
      await endTurn(page);
      await closeActions(page);
      await expect(plot).toHaveAccessibleName(
        /Golden tomato, ready to harvest/,
      );
      if (viewport.width === 667 && process.env.ECONOMY_SCREENSHOTS_DIR)
        await page.screenshot({
          path: join(
            process.env.ECONOMY_SCREENSHOTS_DIR,
            "golden-tomato-harvest.png",
          ),
        });
      await plot.press("Enter");
      await expect(plot).toHaveAccessibleName(/empty/);
      const saved = await readFarm(page);
      expect(saved.coins).toBe(100 + 21 - 12 + 27);
      expect(saved.harvests.goldenTomato).toBe(1);
      expect(saved.seeds.goldenTomato).toBe(0);
      expect(errors).toEqual([]);
    });
  });
}
