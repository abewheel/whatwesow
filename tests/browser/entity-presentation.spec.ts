import { expect, test } from "./fixtures";
import { readFarm, setFarm } from "./context-helpers";

for (const viewport of [
  { width: 1280, height: 800 },
  { width: 320, height: 568 },
  { width: 667, height: 375 },
]) {
  test.describe(`entity presentation ${viewport.width}`, () => {
    test.use({ viewport, hasTouch: viewport.width < 1000 });
    test("trees and hives cast shadows without permanent text; details remain selectable", async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("requestfailed", (request) => errors.push(request.url()));
      await page.goto("/?instance=validation-entity-presentation");
      const state = await readFarm(page);
      state.structures.push(
        {
          id: 2,
          kind: "apple",
          row: 15,
          col: 18,
          level: 1,
          age: 12,
          product: true,
        },
        { id: 3, kind: "oak", row: 16, col: 19, level: 1, age: 2 },
        { id: 4, kind: "beehive", row: 19, col: 18, level: 1, product: true },
      );
      state.nextStructureId = 5;
      const canvas = page.locator("canvas");
      for (const season of ["spring", "summer", "fall", "winter"]) {
        state.season = season;
        await setFarm(page, state);
        await expect(canvas).toHaveAttribute("data-scene-labels", "0");
        await page.getByText("Playtest tools", { exact: true }).click();
        const tree = page.locator('[data-structure="2"]').first();
        await tree.scrollIntoViewIfNeeded();
        await expect
          .poll(async () =>
            JSON.parse((await canvas.getAttribute("data-scene-shadows"))!),
          )
          .toEqual(
            expect.arrayContaining([
              "tree-apple",
              "tree-oak",
              season === "winter" ? "beehive-winter" : "beehive",
            ]),
          );
        if (viewport.width >= 1000) {
          await tree.hover();
          await expect(page.getByRole("tooltip")).toHaveText("Apple tree");
          await page.locator('[data-cell="20,20"]').hover();
          // Leaving the world clears its shared tooltip.
          await expect(page.getByRole("tooltip")).toBeHidden();
        }
        if (viewport.width < 1000) await tree.tap();
        else await tree.click();
        await expect(tree).not.toHaveAttribute(
          "aria-label",
          /ready to harvest/,
        );
        await expect(page.locator("#service-panel")).toBeHidden();
        if (viewport.width < 1000) await tree.tap();
        else await tree.click();
        await expect(page.locator("#service-panel")).toBeVisible();
        await expect(page.locator("#teardown-building")).toBeVisible();
        await page.keyboard.press("Escape");
        await page.getByText("Playtest tools", { exact: true }).click();
      }
      expect(errors).toEqual([]);
    });
    test("canopies and fruit are selectable while covered ground targets keep their actions", async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("requestfailed", (request) => errors.push(request.url()));
      await page.goto("/?instance=validation-tree-crown");
      const state = await readFarm(page);
      state.structures.push({
        id: 2,
        kind: "apple",
        row: 19,
        col: 16,
        level: 1,
        age: 12,
      });
      state.nextStructureId = 3;
      await setFarm(page, state);
      await page.getByText("Playtest tools", { exact: true }).click();
      await page.evaluate(() => window.scrollTo(0, 0));
      const tree = page.locator('[data-structure="2"]');
      await expect(tree).toBeInViewport();
      const base = (await tree.boundingBox())!;
      const zoom =
        parseFloat((await page.locator("#zoom-level").textContent())!) / 100;
      const x = base.x + base.width / 2;
      const y = base.y + base.height / 2 - 80 * zoom;
      if (viewport.width < 1000) await page.touchscreen.tap(x, y);
      else await page.mouse.click(x, y);
      await expect(page.locator("#service-title")).toHaveText("Apple tree");
      await page.locator("#close-service").click();
      const plot = page.locator('[data-plot="6"]');
      if (viewport.width < 1000) await plot.tap();
      else await plot.click();
      await expect(page.locator("#service-title")).toHaveText(
        "Plant this plot",
      );
      await page.locator("#close-service").click();
      await page.getByText("Playtest tools", { exact: true }).click();
      state.season = "winter";
      state.structures[1].product = true;
      await setFarm(page, state);
      await page.getByText("Playtest tools", { exact: true }).click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(tree).toHaveAttribute("aria-label", /ready to harvest/);
      const winterBase = (await tree.boundingBox())!;
      // This apple sits in a gap in the bare winter branches.
      const fruitX = winterBase.x + winterBase.width / 2 - 7 * zoom;
      const fruitY = winterBase.y + winterBase.height / 2 - 93 * zoom;
      if (viewport.width < 1000) await page.touchscreen.tap(fruitX, fruitY);
      else await page.mouse.click(fruitX, fruitY);
      await expect(tree).not.toHaveAttribute("aria-label", /ready to harvest/);
      await page.getByText("Playtest tools", { exact: true }).click();
      state.season = "spring";
      state.structures[1].product = false;
      state.structures.push({
        id: 3,
        kind: "shed",
        row: 15,
        col: 12,
        level: 1,
      });
      state.nextStructureId = 4;
      await setFarm(page, state);
      await page.getByText("Playtest tools", { exact: true }).click();
      await page.evaluate(() => window.scrollTo(0, 0));
      const shedTile = page.locator('[data-cell="16,13"]');
      await expect(shedTile).toHaveAttribute("aria-label", /Seed storehouse/);
      if (viewport.width < 1000) await shedTile.tap();
      else await shedTile.click();
      await expect(page.locator("#service-title")).toHaveText(
        "Seed storehouse",
      );
      expect(errors).toEqual([]);
    });
  });
}
