import { test, expect } from "./fixtures";
import { closeActions, openCell, readFarm } from "./context-helpers";
import { applyState, farmAt, records } from "./crisis-helpers";
import { revealFarmShortcuts, endTurn, visitBuilding } from "./helpers";
import type { GameState } from "../../src/game/state";
import type { Plot } from "../../src/micro/state";

const farm = farmAt(6, records(["D-LIB-P"], [6]), []);
farm.seeds.tomato = 1;
for (const device of [
  {
    name: "desktop",
    width: 1280,
    height: 800,
  },
  { name: "portrait", width: 320, height: 568 },
  {
    name: "landscape",
    width: 667,
    height: 375,
  },
]) {
  test.describe(device.name, () => {
    test.use({
      farmState: farm,
      viewport: { width: device.width, height: device.height },
      hasTouch: device.name !== "desktop",
    });
    test("tomato drought forecast matches the harvested coins", async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("requestfailed", (request) => errors.push(request.url()));
      await page.goto(`/?instance=validation-harvest-prices-${device.name}`);
      await expect(page.locator("#save-status")).toHaveText(
        "Saved on this browser",
      );
      await revealFarmShortcuts(page);
      await page.locator("#open-inventory").click();
      await page.locator("#open-seed-shop").click();
      await expect(page.locator("#weather-status")).toHaveAttribute(
        "data-weather",
        "drought",
      );
      const range = page.locator('[data-buy-seed="tomato"] .seed-sale-range');
      await expect(range).toHaveAttribute("data-dry", "10");
      await expect(range).toHaveAttribute("data-wet", "21");
      await expect(page.locator("#sale-forecast-note")).toHaveCount(0);
      if (process.env.PRICE_SCREENSHOTS_DIR) {
        await range.evaluate((element) => {
          const body = element.closest(".service-body")!;
          body.scrollTop = body.scrollHeight;
        });
        await page.screenshot({
          path: `${process.env.PRICE_SCREENSHOTS_DIR}/shop-${device.name}.png`,
        });
      }
      await expect(page.locator('[data-buy-seed="tomato"]')).toHaveAttribute(
        "aria-label",
        /harvest 21 coins/,
      );
      await openCell(page, "16,16");
      const tomato = page.locator('[data-crop="tomato"]');
      await expect(tomato.locator('[data-metric="harvest"]')).toHaveAttribute(
        "data-water",
        "dry",
      );
      await expect(tomato.locator('[data-metric="harvest"]')).toContainText(
        "10",
      );
      await expect(tomato).not.toContainText(
        "Drought: half yield without water.",
      );
      if (process.env.PRICE_SCREENSHOTS_DIR)
        await page.screenshot({
          path: `${process.env.PRICE_SCREENSHOTS_DIR}/tomato-${device.name}.png`,
        });
      await tomato.click();
      await expect(page.locator('[data-plot="0"]')).toHaveAttribute(
        "aria-label",
        /Tomato, growing/,
      );
      await openCell(page, "16,16");
      await expect(page.locator(".crop-water-status")).toHaveAttribute(
        "data-water",
        "danger",
      );
      if (process.env.PRICE_SCREENSHOTS_DIR)
        await page.screenshot({
          path: `${process.env.PRICE_SCREENSHOTS_DIR}/crop-${device.name}.png`,
        });
      await visitBuilding(page, "home");
      await expect(page.locator("#water-transition")).toHaveAttribute(
        "data-drying",
        "1",
      );
      await expect(page.locator("#water-transition")).toHaveAttribute(
        "aria-label",
        "Ending summer: 1 growing crop will dry to half yield. Ripe crops are safe.",
      );
      if (process.env.PRICE_SCREENSHOTS_DIR) {
        await page.locator("#water-transition").evaluate((element) => {
          const body = element.closest(".service-body")!;
          body.scrollTop +=
            element.getBoundingClientRect().bottom -
            body.getBoundingClientRect().bottom;
        });
        await page.screenshot({
          path: `${process.env.PRICE_SCREENSHOTS_DIR}/transition-${device.name}.png`,
        });
      }
      await endTurn(page);
      await expect(page.locator("#weather-status")).toHaveAttribute(
        "data-weather",
        "normal",
      );
      const before = await readFarm(page);
      expect(before.plots[0].dry).toBe(true);
      await closeActions(page);
      await page.locator('[data-plot="0"]').press("Enter");
      await expect(page.locator("#farm-message")).toContainText(
        "Tomato harvested! +10 coins",
      );
      expect((await readFarm(page)).coins - before.coins).toBe(10);
      await expect(page.locator("#service-panel")).toBeHidden();
      expect(errors).toEqual([]);
    });
  });
}

test("water previews distinguish ripe, protected and previously dried crops", async ({
  page,
}) => {
  await page.goto("/?instance=validation-water-timing");
  await expect(page.locator("#save-status")).toHaveText(
    "Saved on this browser",
  );
  const thirsty = farmAt(6, records(["D-LIB-P"], [6]), [
    { crop: "tomato", growth: 0 },
  ]);
  thirsty.water = { turn: 6, choice: "bought", plots: [thirsty.plotIds[0]] };
  await applyState(page, thirsty);
  await openCell(page, "16,16");
  await expect(page.locator(".crop-water-status")).toHaveAttribute(
    "data-water",
    "watered",
  );
  await visitBuilding(page, "home");
  await expect(page.locator("#water-transition")).toHaveCount(0);
  delete thirsty.water;
  thirsty.plots[0] = { crop: "tomato", growth: 1 };
  await applyState(page, thirsty);
  await visitBuilding(page, "home");
  await expect(page.locator("#water-transition")).toHaveCount(0);
  const dry = farmAt(7, records(["D-LIB-P"], [6]), [
    { crop: "corn", growth: 1, dry: true },
  ]);
  await applyState(page, dry);
  await expect(page.locator("#weather-status")).toHaveAttribute(
    "data-weather",
    "normal",
  );
  await openCell(page, "16,16");
  await expect(page.locator(".crop-water-status")).toHaveAttribute(
    "data-water",
    "dry",
  );
});

test("irrigation limits show death separately from reduced harvests", async ({
  page,
}) => {
  await page.goto("/?instance=validation-water-limit-icons");
  await expect(page.locator("#save-status")).toHaveText(
    "Saved on this browser",
  );
  const capped = farmAt(
    70,
    records(
      ["D-LIB-P", "B-SOC", "E-SOC", "O-SOC", "D-PRO-M"],
      [6, 22, 37, 55, 70],
    ),
    [
      { crop: "corn", growth: 0 },
      { crop: "tomato", growth: 0 },
      { crop: "pumpkin", growth: 0 },
    ],
  );
  capped.seeds.tomato = 1;
  await applyState(page, capped);
  await visitBuilding(page, "home");
  await expect(page.locator("#water-transition .water-drying")).toContainText(
    "2",
  );
  await expect(
    page.locator("#water-transition .water-withering"),
  ).toContainText("1");
  await expect(page.locator("#water-transition")).toHaveAttribute(
    "aria-label",
    "Ending summer: 2 growing crops will dry to half yield; 1 crop will wither under the water limit. Ripe crops are safe.",
  );
  if (process.env.PRICE_SCREENSHOTS_DIR)
    await page.screenshot({
      path: `${process.env.PRICE_SCREENSHOTS_DIR}/mixed-water.png`,
    });
  await openCell(page, "15,17");
  const metric = page.locator('[data-crop="tomato"] [data-metric="harvest"]');
  await expect(metric).toHaveAttribute("data-water", "withering");
  await expect(metric.locator(".metric-value")).toHaveText("0");
  await page.locator('[data-crop="tomato"]').click();
  await expect(page.locator('[data-plot="3"]')).toHaveAttribute(
    "aria-label",
    /Tomato, growing/,
  );
  await endTurn(page);
  expect((await readFarm(page)).plots[3].withered).toBe(true);
});

test("after the last drought the shop shows one price, and every premium planting shows the premium harvest", async ({
  page,
}) => {
  await page.goto("/?instance=validation-after-last-drought");
  await expect(page.locator("#save-status")).toHaveText(
    "Saved on this browser",
  );
  // Year 19 summer: the fifth meeting held the last drought, and the crop disease passed premium seed.
  const late = farmAt(
    74,
    records(
      ["D-LIB-P", "B-OBJ", "E-OBJ", "O-OBJ", "D-OBJ"],
      [6, 22, 37, 55, 70],
    ),
    [
      { crop: "pumpkin", growth: 0, premium: "good", premiumYield: 1.3 },
      { crop: "pumpkin", growth: 0, premium: "bad", premiumYield: 1.3 },
    ],
  );
  await applyState(page, late);
  const forecasts: (string | null)[] = [];
  for (const cell of ["16,16", "15,15"]) {
    await openCell(page, cell);
    const status = page.locator(".crop-water-status");
    await expect(status).toHaveAttribute("data-water", "watered");
    forecasts.push(await status.getAttribute("aria-label"));
  }
  // A pumpkin is ripe by next season, so no later harm is forecast.
  expect(forecasts[0]).toBe(
    "Water available this season. Harvest 41 coins at current prices.",
  );
  // The diseased planting shows the same premium harvest as the healthy one.
  expect(forecasts[1]).toBe(forecasts[0]);
  await closeActions(page);
  await revealFarmShortcuts(page);
  await page.locator("#open-inventory").click();
  await page.locator("#open-seed-shop").click();
  await expect(page.locator("#service-title")).toHaveText("Seed shop");
  const tomato = page.locator('[data-buy-seed="tomato"]');
  await expect(tomato).toHaveAttribute(
    "aria-label",
    /harvest 21 coins · Thirsty/,
  );
  await expect(tomato.locator(".seed-sale-range")).toHaveCount(0);
  await expect(tomato.locator(".shop-price + .resource")).toHaveText("21");
});

test("a growing crop's forecast warns of later harm only while it can still come", async ({
  page,
}) => {
  await page.goto("/?instance=validation-later-harm");
  await expect(page.locator("#save-status")).toHaveText(
    "Saved on this browser",
  );
  const corn: Plot[] = [{ crop: "corn", growth: 0 }];
  const forecast = async (state: GameState) => {
    await applyState(page, state);
    await openCell(page, "16,16");
    const status = page.locator(".crop-water-status");
    await expect(status).toHaveAttribute("data-water", "watered");
    return status.getAttribute("aria-label");
  };
  // Spring corn grows into summer. Before year 18 a drought can still come.
  expect(
    await forecast(farmAt(25, records(["D-LIB-P", "B-OBJ"], [6, 22]), corn)),
  ).toMatch(
    /^Water available this season\. Harvest \d+ coins at current prices if no later drought damage\.$/,
  );
  // In year 19 no drought can come, and no water limit is on.
  expect(
    await forecast(
      farmAt(
        73,
        records(
          ["D-LIB-P", "B-OBJ", "E-OBJ", "O-OBJ", "D-OBJ"],
          [6, 22, 37, 55, 70],
        ),
        corn,
      ),
    ),
  ).toMatch(
    /^Water available this season\. Harvest \d+ coins at current prices\.$/,
  );
  // Under the water board's limit, corn can still die next season.
  expect(
    await forecast(
      farmAt(
        73,
        records(
          ["D-LIB-P", "B-SOC", "E-SOC", "O-SOC", "D-PRO-M"],
          [6, 22, 37, 55, 70],
        ),
        corn,
      ),
    ),
  ).toMatch(
    /^Water available this season\. Harvest \d+ coins at current prices if it still gets water next season\.$/,
  );
  // With water at cost, End turn says what the water does.
  await applyState(
    page,
    farmAt(
      70,
      records(
        ["D-LIB-P", "B-LIB-P", "E-LIB-P:accept", "O-LIB-P:accept", "D-PRO-M"],
        [6, 22, 37, 55, 70],
      ),
      [
        { crop: "tomato", growth: 0 },
        { crop: "pumpkin", growth: 0 },
      ],
    ),
  );
  await visitBuilding(page, "home");
  await expect(page.locator("#water-transition")).toHaveAttribute(
    "aria-label",
    "Ending summer: 2 thirsty crops get water at 1 coin each.",
  );
});
