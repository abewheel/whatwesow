import { revealFarmShortcuts } from "./helpers";
import { test, expect } from "./fixtures";
import { readFarm } from "./context-helpers";

test.use({ hasTouch: true });

for (const viewport of [
  { width: 1280, height: 800 },
  { width: 1024, height: 420 },
  { width: 320, height: 568 },
  { width: 667, height: 375 },
  { width: 956, height: 440 },
]) {
  test(`corner shortcuts fit and stay usable at ${viewport.width} × ${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      Reflect.deleteProperty(Element.prototype, "checkVisibility");
    });
    await page.goto("/?instance=validation-corner-grid");
    await expect(page.locator("#save-status")).toHaveText(
      "Saved on this browser",
    );
    const compact =
      viewport.width <= 700 ||
      (viewport.width <= 1000 && viewport.height <= 500);
    await expect(page.locator("#zoom-level")).toHaveText(
      compact ? "75%" : "100%",
    );
    const toggle = page.getByRole("button", { name: "Farm shortcuts" });
    const row = page.getByRole("group", { name: "Farm controls" });
    if (compact) {
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(row).toBeHidden();
      await toggle.press("Enter");
      await expect(row).toBeVisible();
      await page.locator("#open-menu").press("Escape");
      await expect(row).toBeHidden();
      await expect(toggle).toBeFocused();
      await revealFarmShortcuts(page);
      await page.locator(".field-note").click();
      await expect(row).toBeVisible();
      await page.mouse.click(20, viewport.height - 20);
      await expect(row).toBeHidden();
      await page.keyboard.press("Escape");
      await revealFarmShortcuts(page);
      await page.locator("#farm").focus();
      await page.keyboard.press("Escape");
      await expect(row).toBeHidden();
      await expect(page.locator("#farm")).toBeFocused();
      await revealFarmShortcuts(page);
    } else {
      await expect(toggle).toBeHidden();
      await expect(row).toBeVisible();
    }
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
    if (compact) {
      const bar = (await page.locator("#season").boundingBox())!;
      const note = (await page.locator(".field-note").boundingBox())!;
      const drawer = (await row.boundingBox())!;
      expect(bar.height).toBeCloseTo(44, 0);
      expect(view.y - (bar.y + bar.height)).toBeCloseTo(4, 0);
      expect(note.y - (drawer.y + drawer.height)).toBeCloseTo(4, 0);
      expect(note.x).toBe(bar.x);
      expect(note.width).toBe(bar.width);
      expect(menu.x - view.x).toBeCloseTo(inventory.x - menu.x, 0);
      expect(inventory.x - menu.x).toBeCloseTo(shop.x - inventory.x, 0);
      expect(view.x - bar.x).toBeCloseTo(
        bar.x + bar.width - (shop.x + shop.width),
        0,
      );
      expect(inventory.y).toBe(view.y);
      expect(inventory.x).toBeGreaterThanOrEqual(menu.x + menu.width);
      expect(shop.x).toBeGreaterThanOrEqual(inventory.x + inventory.width);
    } else {
      expect(view.x).toBe(inventory.x);
      expect(menu.x).toBe(shop.x);
      expect(inventory.y).toBeGreaterThan(view.y);
      expect(shop.x + shop.width).toBeGreaterThan(viewport.width - 36);
    }
    await page.locator("#camera-controls > summary").press("Space");
    await expect(page.locator("#zoom-in")).toBeInViewport();
    if (compact) await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await page.locator("#close-camera").click();
    await revealFarmShortcuts(page);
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
    if (compact) await expect(row).toBeHidden();
    else expect(await iconOffset()).toEqual(iconBefore);
    await page.locator("#resume").click();
    if (compact) {
      await expect(toggle).toBeFocused();
      await revealFarmShortcuts(page);
      await page.locator("#open-actions").click();
      await expect(row).toBeHidden();
      await page.keyboard.press("Escape");
    }
    const before = await readFarm(page);
    await revealFarmShortcuts(page);
    await page.locator("#open-inventory").click();
    await expect(page.locator("#service-title")).toHaveText("Inventory");
    if (compact) {
      await expect(row).toBeHidden();
      const farm = page.locator("#farm");
      const scrollTop = await farm.evaluate((element) => {
        const top = element.scrollTop;
        element.scrollTop += 500;
        return top;
      });
      const panel = page.locator("#service-panel");
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      const collapsed = (await panel.boundingBox())!;
      await revealFarmShortcuts(page);
      expect((await panel.boundingBox())!.y).toBeGreaterThan(collapsed.y);
      await toggle.click();
      expect((await panel.boundingBox())!.y).toBeCloseTo(collapsed.y, 0);
      await revealFarmShortcuts(page);
      const shortcut = (await page.locator("#open-menu").boundingBox())!;
      await page.touchscreen.tap(
        shortcut.x + shortcut.width / 2,
        shortcut.y + shortcut.height - 3,
      );
      await expect(page.locator("#farm-menu")).toBeVisible();
      await page.locator("#resume").click();
      await farm.evaluate(
        (element, top) => (element.scrollTop = top),
        scrollTop,
      );
    }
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
  await revealFarmShortcuts(page);
  await page.locator("#open-inventory").click();
  await page.locator("#open-seed-shop").click();
  const turnip = page.locator('[data-buy-seed="turnip"]');
  const held = turnip.locator(".shop-held");
  await expect(held).toHaveText("(0)");
  await revealFarmShortcuts(page);
  await page.setViewportSize({ width: 667, height: 210 });
  await expect(page.locator("#hud-toggle")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(page.locator("#close-service")).toBeInViewport();
  await turnip.click();
  await expect(held).toHaveText("(1)");
  await page.setViewportSize({ width: 667, height: 375 });
  await turnip.click();
  await expect(held).toHaveText("(2)");
  await expect.poll(async () => (await readFarm(page)).seeds.turnip).toBe(2);
});
