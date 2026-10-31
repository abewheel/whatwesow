import { openCanvasHarness } from "./canvas-harness";
import { test, expect } from "./fixtures";
import { visitBuilding } from "./helpers";
import { homesteadState } from "../../src/game/state";

test.use({
  farmState: { ...homesteadState(), selfBuilt: true, season: "summer" },
});

for (const viewport of [{ width: 1440, height: 900 }]) {
  test(`isolated artwork renders in farm controls at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("requestfailed", (r) => errors.push(r.url()));
    await page.goto(`/?instance=validation-artwork-${viewport.width}`);
    await expect(page.locator("main")).toHaveJSProperty("inert", false);
    await visitBuilding(page, "home");
    await page.evaluate(() => document.fonts.ready);
    const icons = await page
      .locator(".pixel-icon:visible")
      .evaluateAll(async (elements) => {
        return Promise.all(
          elements.map(async (element) => {
            const css = getComputedStyle(element);
            const url = css.backgroundImage.slice(5, -2);
            const image = new Image();
            image.src = url;
            await image.decode();
            return {
              url,
              width: image.naturalWidth,
              height: image.naturalHeight,
              size: css.backgroundSize,
            };
          }),
        );
      });
    expect(icons.length).toBeGreaterThan(3);
    for (const icon of icons) {
      expect(icon.url).toContain("/art/icons/");
      expect(icon.width).toBe(icon.height);
      expect(icon.size).toBe("contain");
    }
    expect(errors).toEqual([]);
  });
}

test("crossing silhouettes stay whole and cannot leak into the next frame", async ({
  page,
}) => {
  await openCanvasHarness(page);
  const samples = await page.evaluate(async () => {
    const modulePath = "/src/game/atlas-isolation.ts";
    const { isolateAtlas, gridFrames } = await import(
      /* @vite-ignore */ modulePath
    );
    const source = document.createElement("canvas");
    source.width = 120;
    source.height = 60;
    const context = source.getContext("2d")!;
    // Red crosses the nominal 60px cell boundary, blue stays in the next cell.
    context.fillStyle = "red";
    context.fillRect(10, 10, 54, 40);
    context.fillStyle = "blue";
    context.fillRect(80, 10, 30, 40);
    const isolated = isolateAtlas(source, gridFrames(120, 60, 2, 1));
    const pixels = isolated.getContext("2d")!.getImageData(0, 0, 120, 60).data;
    let red = 0,
      blue = 0,
      leaked = 0;
    for (let y = 0; y < 60; y++)
      for (let x = 0; x < 120; x++) {
        const offset = (y * 120 + x) * 4;
        if (!pixels[offset + 3]) continue;
        if (pixels[offset]) {
          red++;
          if (x >= 60) leaked++;
        }
        if (pixels[offset + 2]) {
          blue++;
          if (x < 60) leaked++;
        }
      }
    return { red, blue, leaked };
  });
  expect(samples).toEqual({ red: 54 * 40, blue: 30 * 40, leaked: 0 });
});
