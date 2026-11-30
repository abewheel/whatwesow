import { test, expect } from "./fixtures";
import { readFarm } from "./context-helpers";

for (const viewport of [
  { width: 1280, height: 800 },
  { width: 320, height: 568 },
  { width: 667, height: 375 },
]) {
  test(`corner shortcuts stay in a usable grid at ${viewport.width} × ${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/?instance=validation-corner-grid");
    await expect(page.locator("#save-status")).toHaveText(
      "Saved on this browser",
    );
    const boxes = await Promise.all(
      [
        "#camera-controls > summary",
        "#open-menu",
        "#open-inventory",
        "#open-actions",
      ].map((selector) => page.locator(selector).boundingBox()),
    );
    for (const selector of [
      "#camera-controls > summary",
      "#open-menu",
      "#open-inventory",
      "#open-actions",
    ]) {
      const control = page.locator(selector);
      const box = (await control.boundingBox())!;
      const icon = (await control.locator(".pixel-icon").boundingBox())!;
      expect(icon.x + icon.width / 2).toBeCloseTo(box.x + box.width / 2, 0);
      expect(icon.y + icon.height / 2).toBeCloseTo(box.y + box.height / 2, 0);
      expect(icon.x - box.x).toBeGreaterThanOrEqual(8);
      expect(icon.y - box.y).toBeGreaterThanOrEqual(8);
      expect(box.x + box.width - icon.x - icon.width).toBeGreaterThanOrEqual(8);
      expect(box.y + box.height - icon.y - icon.height).toBeGreaterThanOrEqual(
        8,
      );
    }
    const [view, menu, inventory, shop] = boxes.map((box) => {
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
      return box!;
    });
    for (const box of [view, menu, inventory, shop]) {
      expect(box.width).toBe(view.width);
      expect(box.height).toBe(view.height);
    }
    expect(view.y).toBe(menu.y);
    expect(inventory.y).toBe(shop.y);
    expect(view.x).toBe(inventory.x);
    expect(menu.x).toBe(shop.x);
    expect(inventory.y).toBeGreaterThan(view.y);
    const trial = await page.locator("#crisis-test").boundingBox();
    expect(trial!.y).toBeGreaterThanOrEqual(shop.y + shop.height + 7);
    const overview = await page
      .locator(".farm-overview")
      .evaluate((element) => {
        const boxes = ["#season", "#farm-status", ".field-note"].map(
          (selector) =>
            element.querySelector(selector)!.getBoundingClientRect(),
        );
        return boxes.slice(1).map((box, i) => box.top - boxes[i].bottom);
      });
    // Landscape places the calendar and crop counts side by side.
    for (const gap of viewport.height < 500 ? overview.slice(1) : overview)
      expect(gap).toBeCloseTo(viewport.height < 500 ? 6 : 8, 0);
    await page.locator("#camera-controls > summary").click();
    await expect(page.locator("#zoom-in")).toBeInViewport();
    await page.locator("#close-camera").click();
    const iconOffset = () =>
      page.locator("#open-menu").evaluate((button) => {
        const outer = button.getBoundingClientRect();
        const inner = button
          .querySelector(".pixel-icon")!
          .getBoundingClientRect();
        return { x: inner.x - outer.x, y: inner.y - outer.y };
      });
    const iconBefore = await iconOffset();
    await page.locator("#open-menu").click();
    await expect(page.locator("#farm-menu")).toBeVisible();
    expect(await iconOffset()).toEqual(iconBefore);
    await page.locator("#resume").click();
    const before = await readFarm(page);
    await page.locator("#open-inventory").click();
    await expect(page.locator("#service-title")).toHaveText("Inventory");
    await page.locator("#open-seed-shop").click();
    const turnip = page.locator('[data-buy-seed="turnip"]');
    const title = turnip.locator(".tile-heading strong");
    const held = turnip.locator(".shop-held");
    await expect(held).toBeVisible();
    await expect(title).toHaveCSS("font-size", "14px");
    await expect(turnip.locator(".tile-heading")).toHaveCSS(
      "column-gap",
      "7px",
    );
    const titleBox = (await title.boundingBox())!;
    const heldBox = (await held.boundingBox())!;
    expect(
      Math.abs(
        titleBox.y + titleBox.height / 2 - heldBox.y - heldBox.height / 2,
      ),
    ).toBeLessThan(1);
    await turnip.click();
    await expect
      .poll(async () => (await readFarm(page)).seeds.turnip)
      .toBe(before.seeds.turnip + 1);
  });
}

test("landscape shop keeps its buttons reachable in a shorter viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await page.goto("/?instance=validation-shop-keyboard");
  await expect(page.locator("#save-status")).toHaveText(
    "Saved on this browser",
  );
  await page.locator("#open-inventory").click();
  await page.locator("#open-seed-shop").click();
  const turnip = page.locator('[data-buy-seed="turnip"]');
  const held = turnip.locator(".shop-held");
  await expect(held).toHaveText("(0)");
  await page.setViewportSize({ width: 667, height: 210 });
  await expect(page.locator("#close-service")).toBeInViewport();
  await turnip.click();
  await expect(held).toHaveText("(1)");
  await page.setViewportSize({ width: 667, height: 375 });
  await turnip.click();
  await expect(held).toHaveText("(2)");
  await expect.poll(async () => (await readFarm(page)).seeds.turnip).toBe(2);
});
