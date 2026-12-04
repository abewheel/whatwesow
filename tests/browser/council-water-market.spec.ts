import type { GameState } from "../../src/game/state";
import { test, expect } from "./fixtures";
import { callCouncil, shot } from "./crisis-helpers";
import { closeActions, loadPreset, readFarm, setFarm } from "./context-helpers";
import { endTurn, visitBuilding } from "./helpers";

for (const role of ["buyer", "seller"] as const) {
  const buying = role === "buyer";
  test.describe(`water ${role}`, () => {
    test.use({
      viewport: buying
        ? { width: 320, height: 568 }
        : { width: 667, height: 375 },
      hasTouch: true,
    });
    test("Warren’s enacted vote applies to this season’s eight units and survives reload", async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (entry) => {
        if (entry.type() === "error") errors.push(entry.text());
      });
      await page.goto(
        `${process.env.COUNCIL_FARM_URL ?? ""}/?instance=validation-water-${role}`,
      );
      await loadPreset(page, "council-6");
      const farm: GameState = await readFarm(page);
      await setFarm(page, {
        ...farm,
        plots: [],
        plotCells: [],
        plotIds: [],
        structures: farm.structures.filter(
          (building) => !buying || building.kind !== "well",
        ),
      });
      const dialog = await callCouncil(page);
      const cards = dialog.locator(".crisis-card");
      await expect(cards).toHaveCount(4);
      await cards.filter({ hasText: "Warren" }).click();
      await expect(dialog.locator(".crisis-outcome")).toContainText(
        "The council passed 17 · Pay half the bill",
      );
      await shot(page, `council-warren-${role}`);
      await dialog.getByRole("button", { name: "Back to the farm" }).click();
      if (buying) await visitBuilding(page, "home");
      else {
        await closeActions(page);
        await page
          .locator('[data-structure][aria-label^="Irrigation well"]')
          .press("Enter");
        await expect(page.locator("#service-title")).toHaveText(
          "Irrigation well",
        );
      }
      const market = page.locator(buying ? "#water-delivery" : "#well-sales");
      await market.locator("summary").tap();
      const quantity = market.getByLabel("Water units");
      await quantity.fill("0");
      await market.locator('[type="submit"]').click();
      await expect(market.getByRole("alert")).toBeVisible();
      await quantity.fill("8");
      await market
        .getByRole("button", {
          name: buying ? "Buy for 8 coins" : "Sell for 8 coins",
        })
        .tap();
      await expect(market).toContainText(buying ? "8 units bought" : "8 sold");
      await page.reload();
      await endTurn(page);
      await visitBuilding(page, "home");
      const receipt = page.locator("#turn-receipt");
      await receipt.locator("summary").tap();
      await expect(receipt).toContainText("Summer, year 22");
      await expect(receipt.locator("dt")).toHaveText([
        buying ? "Water bill discount" : "Tax on water sales",
      ]);
      await expect(receipt.locator("dd")).toHaveText([buying ? "+4" : "−4"]);
      await shot(page, `water-receipt-${role}`);
      expect(errors).toEqual([]);
    });
  });
}
