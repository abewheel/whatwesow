import { revealFarmShortcuts } from "./helpers";
import { test as startupTest } from "@playwright/test";
import { test, expect } from "./fixtures";
import { openCell, fits, closeActions } from "./context-helpers";
for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 900 },
  { width: 601, height: 768 },
  { width: 1024, height: 600 },
])
  test(`compact HUD and anchored menus fit at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto(`/?instance=validation-hud-${viewport.width}`);
    await expect(page.locator("#save-status")).toHaveText(
      "Saved on this browser",
    );
    await expect(
      page.locator(
        "#seed-selection,#end-turn,#build-shop,#crop-options,#structure-target",
      ),
    ).toHaveCount(0);
    await expect(page.locator(".farm-tools")).toBeHidden();
    await openCell(page, "16,16");
    await fits(page);
    await fits(page, "#close-service");
    await closeActions(page);
    await revealFarmShortcuts(page);
    await page.locator("#open-menu").click();
    await page.keyboard.press("Escape");
    const toggle = page.locator("#hud-toggle");
    await expect(
      (await toggle.isVisible()) ? toggle : page.locator("#open-menu"),
    ).toBeFocused();
  });
// Storage failure must reach startup without a fixture trying to seed a save.
startupTest(
  "startup storage errors stay visible outside save controls",
  async ({ page }) => {
    await page.addInitScript(() => {
      indexedDB.open = () => {
        throw Error("Storage unavailable");
      };
    });
    await page.goto("/?instance=validation-storage-warning");
    await expect(page.locator("#farm-message")).toContainText(
      "Could not load local save",
    );
  },
);

test("the mobile landscape bar fits its calendar and balance", async ({
  page,
}) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.goto("/?instance=validation-landscape-hud");
  await expect(page.locator("main")).toHaveJSProperty("inert", false);
  await expect(page.locator("#farm-status")).toHaveCount(0);
  await expect(page.locator("#season-summary")).toHaveRole("status");
  const [bar, calendar, balance, feedback] = await Promise.all(
    ["#season", ".calendar", ".coin-balance", ".field-note"].map((selector) =>
      page.locator(selector).boundingBox(),
    ),
  );
  expect(bar!.width).toBeLessThan(page.viewportSize()!.width / 2);
  expect(balance!.x).toBeGreaterThan(calendar!.x + calendar!.width);
  expect(feedback!.x).toBe(bar!.x);
  expect(feedback!.width).toBe(bar!.width);
  expect(feedback!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height);
  await revealFarmShortcuts(page);
  expect((await page.locator("#season").boundingBox())!.width).toBe(bar!.width);
  await page.keyboard.press("Escape");
  await openCell(page, "16,16");
  await fits(page);
  await fits(page, "#close-service");
});

test("large balances and debt fit beside the calendar on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/?instance=validation-end-game-hud");
  await expect(page.locator("main")).toHaveJSProperty("inert", false);
  await page.evaluate(() => {
    const balance = document.querySelector("#coin-count")!;
    balance.textContent = Number.MAX_SAFE_INTEGER.toLocaleString();
    const owed = document.createElement("span");
    owed.id = "owed";
    owed.textContent = `Owed ${Number.MAX_SAFE_INTEGER.toLocaleString()}`;
    balance.after(owed);
  });
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 667, height: 375 },
  ]) {
    await page.setViewportSize(viewport);
    const [bar, calendar, balance] = await Promise.all(
      ["#season", ".calendar", ".coin-balance"].map((selector) =>
        page.locator(selector).boundingBox(),
      ),
    );
    expect(calendar!.x + calendar!.width).toBeLessThan(balance!.x);
    expect(balance!.x + balance!.width).toBeLessThan(bar!.x + bar!.width);
    await fits(page, "#coin-count");
    await fits(page, "#owed");
  }
});
