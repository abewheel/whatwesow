import { expect, test } from "@playwright/test";

test("End Turn totals farm earnings and taxes water sales separately", async ({
  page,
}) => {
  await page.goto("/crisis-layer/draft/index.html#start=0&half=180");
  await page.locator('button[data-id="D-LIB-M"]').click();
  await page.getByText("Test a turn", { exact: true }).click();
  await page.getByLabel("Town tax to try").selectOption("example");
  await page.getByLabel("Crop sales (coins)", { exact: true }).fill("10");
  await page.getByLabel("Water sales (1 coin per unit)").fill("8");
  await page.getByLabel(/^Other earnings/).fill("2");
  await page.getByRole("button", { name: "End Turn", exact: true }).click();

  const receipt = page.getByRole("region", { name: "Turn 1 receipt" });
  await expect(receipt.getByRole("definition")).toHaveText([
    "20 coins",
    "3 coins",
    "1 coin",
    "0 coins",
    "4 coins",
  ]);
  await expect(page.getByRole("button", { name: "End Turn" })).toHaveCount(0);
  await page.getByRole("button", { name: "Start next turn" }).click();
  await expect(
    page.getByRole("heading", { name: "Sample turn 2" }),
  ).toBeVisible();
});
