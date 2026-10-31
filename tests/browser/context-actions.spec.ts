import { test, expect } from "@playwright/test";
import { test as farmTest } from "./fixtures";
import { visitBuilding } from "./helpers";
import { fits, openCell } from "./context-helpers";
test("popup follows its tile and flips away from viewport edges", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/?instance=validation-anchor");
  await page.locator("#begin-farm").click();
  await openCell(page, "16,16");
  const cell = page.locator('[data-cell="16,16"]'),
    panel = page.locator("#service-panel");
  const before = (await panel.boundingBox())!,
    target = (await cell.boundingBox())!;
  const targetCenter = target.x + target.width / 2;
  // Either side is valid: the menu stays across the target from the farmer.
  expect(
    Math.min(
      Math.abs(before.x - targetCenter),
      Math.abs(before.x + before.width - targetCenter),
    ),
  ).toBeLessThan(target.width / 2 + 24);
  await page.locator("#farm").evaluate((e) => (e.scrollLeft += 90));
  await expect
    .poll(async () => Math.round((await panel.boundingBox())!.x))
    .toBe(Math.round(before.x - 90));
  await page.evaluate(() => window.scrollTo(0, 40));
  await expect
    .poll(async () => (await panel.boundingBox())!.y)
    .toBeGreaterThanOrEqual(0);
  await page.setViewportSize({ width: 320, height: 568 });
  await fits(page);
  await fits(page, "#close-service");
  await page.setViewportSize({ width: 667, height: 375 });
  await fits(page);
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});

for (const viewport of [
  { width: 320, height: 568 },
  { width: 667, height: 375 },
]) {
  farmTest.describe(`seeded anchored actions at ${viewport.width}px`, () => {
    farmTest.use({ viewport, hasTouch: true });
    farmTest(
      "plot and home actions fit and remain reachable",
      async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("requestfailed", (request) => errors.push(request.url()));
        await page.goto(
          `/?instance=validation-context-layout-${viewport.width}`,
        );
        await openCell(page, "16,16");
        await fits(page);
        await fits(page, "#close-service");
        await expect(page.locator("#service-title")).toHaveText(
          "Plant this plot",
        );
        await expect(page.locator('[data-crop="turnip"]')).toBeVisible();
        await visitBuilding(page, "home");
        await fits(page);
        await expect(page.locator("#teardown-building")).toBeVisible();
        await expect(page.locator("#next-season")).toBeVisible();
        await expect(
          page.locator(
            "#move-building,#seed-selection,#end-turn,#build-shop,#structure-target,#crop-options,#home-actions",
          ),
        ).toHaveCount(0);
        await page.locator("#close-service").tap();
        await expect(page.locator("#service-panel")).toBeHidden();
        expect(errors).toEqual([]);
      },
    );
  });
}
