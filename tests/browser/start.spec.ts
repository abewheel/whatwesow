import { test, expect } from "@playwright/test";
import { visitBuilding } from "./helpers";
import { readFarm, setFarm } from "./context-helpers";
test("loads behind a cover, starts bare, builds fields and completes a home next season", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("requestfailed", (r) => errors.push(r.url()));
  await page.route("**/art/farm-atlas.png", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
  await page.goto(
    `${process.env.BUILDING_ACTIONS_URL ?? ""}/?instance=validation-first-season`,
  );
  await expect(page.locator("#startup")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Inherit your farm" }),
  ).toBeVisible();
  await expect(page.locator("main")).toBeHidden();
  await page.reload();
  await page.locator("#begin-farm").click();
  await expect(page.locator("#season")).toContainText("300 coins");
  await page.locator("#open-inventory").click();
  await page.locator("#open-seed-shop").click();
  await expect(page.locator("#tile-actions")).toContainText(
    "Build a farmhouse to buy seeds.",
  );
  await expect(page.locator(".shop-grid")).toHaveCount(0);
  await page.locator("#close-service").click();
  await expect(page.locator("[data-plot]")).toHaveCount(0);
  await expect(page.locator("[data-structure]")).toHaveCount(0);
  await expect(page.locator("[data-service]")).toHaveCount(2);
  await page.locator('[data-cell="16,16"]').click();
  await page.locator("#expand").click();
  await expect(page.locator("[data-plot]")).toHaveCount(1);
  await page.locator("#close-service").click();
  await page.locator('[data-cell="12,18"]').click();
  await page.locator('[data-build="home"]').click();
  await page.locator('[data-cell="12,18"]').press("Enter");
  await expect(page.locator("#farm-message")).toContainText(
    "construction started",
  );
  await expect(page.locator('[data-service="home"]')).toHaveCount(1);
  await page.reload();
  await expect(page.locator("#startup")).toBeHidden();
  await page.locator('[data-structure="1"]').press("Enter");
  await expect(page.locator("#tile-actions")).toContainText(
    "Under construction",
  );
  await expect(page.locator("#teardown-building")).toBeDisabled();
  await expect(page.locator("#next-season")).toBeDisabled();
  await expect(page.locator("#farm-upgrades")).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Order seeds" }),
  ).toBeDisabled();
  await expect(page.locator("#close-service")).toBeEnabled();
  if (process.env.BUILDING_ACTIONS_SCREENSHOTS)
    await page.screenshot({
      path: `${process.env.BUILDING_ACTIONS_SCREENSHOTS}/construction.png`,
    });
  await page.locator("#close-service").click();
  await page.locator("#open-inventory").click();
  await page.locator("#open-seed-shop").click();
  await expect(page.locator("#tile-actions")).toContainText(
    "End the turn at your tent to finish the farmhouse.",
  );
  await visitBuilding(page, "home");
  await page.locator("#next-season").click();
  await expect(page.locator("#season")).toContainText("summer");
  await expect(page.locator("[data-service]")).toHaveCount(1);
  await expect(page.locator('[data-structure="1"]')).toHaveAttribute(
    "aria-label",
    /level 1/,
  );
  await page.locator("#close-service").click();
  await visitBuilding(page, "home");
  await expect(page.locator("#next-season")).toBeVisible();
  await expect(page.locator(".building-stats")).toHaveCount(0);
  await expect(page.locator("#tile-actions")).not.toContainText(
    "coins / season",
  );
  await expect(
    page.getByRole("button", { name: "Prepare fields", exact: true }),
  ).toHaveCount(0);
  if (process.env.BUILDING_ACTIONS_SCREENSHOTS) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({
      path: `${process.env.BUILDING_ACTIONS_SCREENSHOTS}/order-seeds.png`,
    });
  }
  await page.getByRole("button", { name: "Order seeds", exact: true }).click();
  await expect(page.locator("#service-title")).toHaveText("Seed shop");
  await page.locator('[data-buy-seed="turnip"]').click();
  await expect(page.locator("#season")).toContainText("146 coins");
  await page.locator("#close-service").click();
  await page.locator("#open-inventory").click();
  await expect(page.locator('[data-inventory-crop="turnip"]')).toHaveAttribute(
    "aria-label",
    "Turnip: 1 seeds, 0 premium seeds",
  );
  expect(errors).toEqual([]);
});

test("the tent can end turn one before a house is commissioned", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/?instance=validation-tent-only");
  await page.locator("#begin-farm").click();
  await visitBuilding(page, "home");
  await page.locator("#next-season").click();
  await expect(page.locator("#season")).toContainText("summer");
  await expect(page.locator("[data-structure]")).toHaveCount(0);
  await expect(page.locator('[data-service="home"]')).toHaveCount(1);
  await expect(page.locator("#next-season")).toBeEnabled();
  const farm = await readFarm(page);
  await setFarm(page, { ...farm, farmPolicy: { permitsRequired: true } });
  await visitBuilding(page, "home");
  await expect(page.locator("#council-rules")).toContainText(/permit/i);
  await expect(page.locator("#water-delivery summary")).toHaveText("Buy water");
  await expect(page.locator("#work")).toHaveCount(0);
});

test("the starter title waits for the pixel font instead of flashing fallback text", async ({
  page,
}) => {
  let releaseFont!: () => void;
  const fontGate = new Promise<void>((resolve) => {
    releaseFont = resolve;
  });
  await page.route("**/fonts/pixelify-sans.ttf", async (route) => {
    await fontGate;
    await route.continue();
  });
  await page.goto("/?instance=validation-font-loading", {
    waitUntil: "commit",
  });
  await expect(page.locator("#startup")).toBeVisible();
  await expect(page.locator(".arrival")).toBeHidden();
  releaseFont();
  await expect(page.locator("#startup-title")).toBeVisible();
  await expect(page.locator("#begin-farm")).toBeVisible();
});

for (const saved of [false, true]) {
  test(`artwork failure keeps ${saved ? "a saved" : "a new"} farm behind a retry screen`, async ({
    page,
  }) => {
    const url = `/?instance=validation-artwork-failure-${saved}`;
    if (saved) {
      await page.goto(url);
      await page.locator("#begin-farm").click();
      await visitBuilding(page, "home");
      await page.locator("#next-season").click();
      await expect(page.locator("#season")).toContainText("summer");
    }
    await page.route("**/art/farm-atlas-fall.png", (route) => route.abort());
    await page.goto(url);
    await expect(page.locator("#startup-copy")).toContainText(
      "artwork could not load",
    );
    await expect(
      page.getByRole("button", { name: "Reload farm", exact: true }),
    ).toBeVisible();
    await expect(page.locator("main")).toBeHidden();
    // All other artwork has finished loading; it must not dismiss the error.
    await expect(page.locator("#save-status")).toHaveText(
      "Saved on this browser",
    );
    await expect(page.locator("#startup")).toBeVisible();
    await page.unroute("**/art/farm-atlas-fall.png");
    await page
      .getByRole("button", { name: "Reload farm", exact: true })
      .click();
    if (saved) {
      await expect(page.locator("#startup")).toBeHidden();
      await expect(page.locator("#season")).toContainText("summer");
    } else {
      await expect(
        page.getByRole("button", { name: "Inherit your farm", exact: true }),
      ).toBeVisible();
    }
  });
}

for (const viewport of [
  { width: 1280, height: 720 },
  { width: 320, height: 568 },
  { width: 667, height: 375 },
]) {
  test(`the detailed tent stays in view and opens from its canvas at ${viewport.width}×${viewport.height}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport, hasTouch: true });
    const page = await context.newPage();
    await page.goto(
      `${process.env.BUILDING_ACTIONS_URL ?? ""}/?instance=validation-tent-art-${viewport.width}`,
    );
    await page.locator("#begin-farm").click();
    await expect(page.locator("#startup")).toBeHidden();
    const target = await page.locator('[data-service="home"]').boundingBox();
    expect(target).not.toBeNull();
    // Tap opaque canvas above the service's ground tile, away from the HUD.
    const zoom =
      parseFloat((await page.locator("#zoom-level").textContent())!) / 100;
    const x = target!.x + target!.width / 2 + 10 * zoom;
    const y = target!.y + target!.height / 2 - 20 * zoom;
    expect(x).toBeGreaterThan(80);
    expect(x).toBeLessThan(viewport.width - 70);
    expect(y).toBeGreaterThan(90);
    const hud = await page.locator("#season").boundingBox();
    // The entire 160 × 106⅔ tent, anchored 48px below its service, clears the HUD.
    expect(
      target!.y + target!.height / 2 - (160 * (2 / 3) - 48) * zoom,
    ).toBeGreaterThan(hud!.y + hud!.height);
    await page.touchscreen.tap(x, y);
    await expect(page.locator("#service-panel")).toBeVisible();
    await expect(page.locator("#service-title")).toHaveText("Your tent");
    await expect(page.locator("#water-delivery summary")).toHaveText(
      "Buy water",
    );
    await expect(page.locator("#work")).toHaveCount(0);
    await expect(page.locator("#next-season")).toBeEnabled();
    if (process.env.BUILDING_ACTIONS_SCREENSHOTS)
      await page.screenshot({
        path: `${process.env.BUILDING_ACTIONS_SCREENSHOTS}/tent-${viewport.width}.png`,
      });
    await context.close();
  });
}
