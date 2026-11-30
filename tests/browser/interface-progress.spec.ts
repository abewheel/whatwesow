import { revealFarmShortcuts } from "./helpers";
import { test, expect } from "./fixtures";
import {
  closeActions,
  fits,
  openCell,
  readFarm,
  setFarm,
} from "./context-helpers";

for (const viewport of [
  { width: 1280, height: 800 },
  { width: 320, height: 568 },
  { width: 667, height: 375 },
]) {
  test.describe(`interface ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport, hasTouch: true });
    test("inventory shows held items and teardown needs confirmation beside close", async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("requestfailed", (request) => errors.push(request.url()));
      await page.goto(
        `${process.env.INTERFACE_URL ?? ""}/?instance=validation-interface-${viewport.width}`,
      );
      await expect(page.locator("#save-status")).toHaveText(
        "Saved on this browser",
      );
      await revealFarmShortcuts(page);
      await page.locator("#open-inventory").tap();
      await expect(page.locator("#inventory-empty")).toBeVisible();
      await expect(page.locator("[data-inventory-crop]")).toHaveCount(0);
      await fits(page);
      if (process.env.INTERFACE_SCREENSHOTS)
        await page.screenshot({
          path: `${process.env.INTERFACE_SCREENSHOTS}/empty-${viewport.width}.png`,
        });
      const state = await readFarm(page);
      state.seeds.carrot = 2;
      await setFarm(page, state);
      await closeActions(page);
      await revealFarmShortcuts(page);
      await page.locator("#open-inventory").tap();
      await expect(page.locator("[data-inventory-crop]")).toHaveCount(1);
      await expect(
        page.locator('[data-inventory-crop="carrot"]'),
      ).toContainText("2");
      if (process.env.INTERFACE_SCREENSHOTS)
        await page.screenshot({
          path: `${process.env.INTERFACE_SCREENSHOTS}/inventory-${viewport.width}.png`,
        });
      await openCell(page, "16,16");
      const trash = page.locator("#delete-plot");
      await expect(page.locator(".service-heading #delete-plot")).toBeVisible();
      const box = (await trash.boundingBox())!;
      expect(box.width).toBe(44);
      expect(box.height).toBe(44);
      await trash.tap();
      await fits(page, "#delete-confirm");
      await expect(page.locator("#delete-description")).toContainText(
        "any crop",
      );
      if (process.env.INTERFACE_SCREENSHOTS)
        await page.screenshot({
          path: `${process.env.INTERFACE_SCREENSHOTS}/confirm-${viewport.width}.png`,
        });
      await page.locator("#cancel-delete").tap();
      expect((await readFarm(page)).plotIds).toEqual(state.plotIds);
      await openCell(page, "16,16");
      await trash.tap();
      await page.locator("#confirm-delete").tap();
      await expect(page.locator("#delete-confirm")).not.toBeVisible();
      await expect
        .poll(async () => (await readFarm(page)).plotIds.length)
        .toBe(state.plotIds.length - 1);
      await openCell(page, "12,14");
      await expect(
        page.locator(".service-heading #teardown-building"),
      ).toBeVisible();
      const buildingBox = (await page
        .locator("#teardown-building")
        .boundingBox())!;
      expect(buildingBox.width).toBe(44);
      expect(buildingBox.height).toBe(44);
      await page.locator("#teardown-building").tap();
      await expect(page.locator("#delete-description")).toContainText(
        "next season",
      );
      await page.locator("#cancel-delete").tap();
      const homeHeadings = page.locator(
        '#farm-upgrades .tile-heading, #next-season .tile-heading, button[aria-label="Order seeds"] .tile-heading',
      );
      await expect(homeHeadings).toHaveCount(3);
      for (const heading of await homeHeadings.all()) {
        await expect(heading).toHaveCSS("column-gap", "7px");
        await expect(heading.locator("strong")).toHaveCSS("font-size", "14px");
      }
      await page.locator("#farm-upgrades").tap();
      await expect(page.locator("#back-home .tile-heading")).toHaveCSS(
        "column-gap",
        "7px",
      );
      await expect(page.locator("#tile-actions")).not.toContainText(
        "crops harvested",
      );
      await expect(page.locator(".upcoming-unlocks")).toContainText(
        "Corn seeds",
      );
      await expect(page.locator(".upcoming-unlocks")).toContainText(
        "Harvest a turnip and a carrot",
      );
      await fits(page);
      await page
        .locator(".upcoming-unlocks p")
        .first()
        .scrollIntoViewIfNeeded();
      if (process.env.INTERFACE_SCREENSHOTS)
        await page.screenshot({
          path: `${process.env.INTERFACE_SCREENSHOTS}/unlocks-${viewport.width}.png`,
        });
      expect(errors).toEqual([]);
    });
  });
}

test("open land shows each plan’s own milestones and benefits", async ({
  page,
}) => {
  await page.goto(
    `${process.env.INTERFACE_URL ?? ""}/?instance=validation-interface-plans`,
  );
  await expect(page.locator("#save-status")).toHaveText(
    "Saved on this browser",
  );
  await openCell(page, "20,20");
  await expect(page.locator("#expand .tile-heading strong")).toHaveCSS(
    "font-size",
    "14px",
  );
  await expect(page.locator("#expand .plan-duration")).toHaveText("0");
  await expect(
    page.locator("#expand .plan-duration .pixel-icon"),
  ).toBeVisible();
  for (const category of await page.locator(".plan-categories button").all()) {
    await expect(category).toHaveCSS("font-size", "14px");
    await expect(category).toHaveCSS("row-gap", "7px");
  }
  await page.locator('[data-category="animals"]').click();
  const coop = page.locator('[data-build="coop"]');
  await expect(coop).toBeDisabled();
  await expect(coop.locator(".tile-heading")).toHaveCSS("column-gap", "7px");
  await expect(coop.locator(".tile-heading strong")).toHaveCSS(
    "font-size",
    "14px",
  );
  await expect(coop).toContainText("Harvest 3 crops");
  await expect(coop.locator(".harvest-price")).toHaveCount(0);
  await expect(page.locator("#tile-actions")).not.toContainText(
    "crops harvested",
  );
  if (process.env.INTERFACE_SCREENSHOTS)
    await page.screenshot({
      path: `${process.env.INTERFACE_SCREENSHOTS}/plans.png`,
    });
});

for (const viewport of [
  { width: 320, height: 568 },
  { width: 667, height: 375 },
]) {
  test.describe(`next unlocks at ${viewport.width}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    test("previews one attainable unlock per menu and updates its remaining requirements", async ({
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
      await page.goto("/?instance=validation-next-unlocks");
      const shop = async () => {
        await closeActions(page);
        await revealFarmShortcuts(page);
        await page.locator("#open-inventory").tap();
        await page.locator("#open-seed-shop").tap();
        await expect(page.locator("#service-title")).toHaveText("Seed shop");
      };
      const animals = async () => {
        await openCell(page, "20,20");
        await page.locator('[data-category="animals"]').tap();
      };
      const corn = page.locator('[data-buy-seed="corn"]');
      const pumpkin = page.locator('[data-buy-seed="pumpkin"]');
      const goldenTomato = page.locator('[data-buy-seed="goldenTomato"]');
      const coop = page.locator('[data-build="coop"]');
      const dairy = page.locator('[data-build="dairy"]');
      const sheepfold = page.locator('[data-build="sheepfold"]');

      await shop();
      await expect(corn).toBeDisabled();
      await expect(corn.locator(".crop-rule")).toHaveText(
        "Harvest a turnip and a carrot",
      );
      await expect(pumpkin).toHaveCount(0);
      await animals();
      await expect(coop).toBeDisabled();
      await expect(dairy).toHaveCount(0);
      await expect(sheepfold).toHaveCount(0);
      await closeActions(page);

      const state = await readFarm(page);
      state.year = 2;
      state.harvests.turnip = 3;
      state.coins = 2500;
      await setFarm(page, state);
      await page.evaluate(() => window.scrollTo(0, 0));

      await shop();
      await expect(corn.locator(".crop-rule")).toHaveText("Harvest a carrot");
      if (process.env.INTERFACE_SCREENSHOTS && viewport.width === 320) {
        await corn.evaluate((element) =>
          element.scrollIntoView({ block: "end" }),
        );
        await page.locator("#service-panel").screenshot({
          path: `${process.env.INTERFACE_SCREENSHOTS}/next-seed.png`,
        });
      }
      await animals();
      await expect(coop).toBeEnabled();
      await expect(dairy).toBeDisabled();
      await expect(dairy.locator(".plan-requirement")).toHaveText(
        "Reach year 3 · Harvest 21 more crops",
      );
      if (process.env.INTERFACE_SCREENSHOTS && viewport.width === 667) {
        await dairy.evaluate((element) =>
          element.scrollIntoView({ block: "end" }),
        );
        await page.locator("#service-panel").screenshot({
          path: `${process.env.INTERFACE_SCREENSHOTS}/next-building.png`,
        });
      }

      await closeActions(page);
      state.year = 3;
      state.harvests.turnip = 23;
      state.harvests.carrot = 1;
      await setFarm(page, state);
      await page.evaluate(() => window.scrollTo(0, 0));
      await shop();
      await expect(corn).toBeEnabled();
      await expect(pumpkin).toHaveCount(0);
      await expect(goldenTomato).toBeDisabled();
      await expect(goldenTomato.locator(".crop-rule")).toHaveText(
        "Reach year 11 · Harvest 12 tomatoes",
      );
      await animals();
      await expect(dairy).toBeEnabled();
      await expect(sheepfold).toBeDisabled();
      expect(errors).toEqual([]);
    });
  });
}
