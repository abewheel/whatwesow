import { expect, test } from "@playwright/test";

const simulator = "/crisis-layer/draft/index.html";

test("each crisis vote opens its turn before the farm can act", async ({
  page,
}) => {
  await page.goto(simulator + "#start=-90&half=180");
  const turnForm = page.locator("#turnForm");
  const endTurn = page.getByRole("button", { name: "End Turn", exact: true });
  await expect(page.locator('button[data-id="D-OBJ"]')).toBeVisible();
  await expect(page.getByText("Test a turn", { exact: true })).toBeHidden();
  await expect(turnForm).toHaveCount(0);
  await page.locator('button[data-id="D-OBJ"]').click();
  await page.reload();
  await page.getByText("Test a turn", { exact: true }).click();
  await endTurn.click();

  const receipt = page.getByRole("region", { name: "Turn 1 receipt" });
  await expect(receipt.getByRole("term")).toHaveText([
    "Total farm earnings",
    "Total tax at End Turn",
  ]);
  await expect(receipt.getByRole("definition")).toHaveText([
    "20 coins",
    "0 coins",
  ]);
  await page.getByRole("button", { name: "Next crisis" }).click();
  await expect(page.locator('button[data-id="B-LIB-M"]')).toBeVisible();
  await expect(turnForm).toHaveCount(0);
  await page.reload();
  await expect(page.locator('button[data-id="B-LIB-M"]')).toBeVisible();
  await expect(turnForm).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.locator('button[data-id="D-OBJ"]')).toBeVisible();
  await expect(turnForm).toHaveCount(0);
});

test("End Turn taxes only water sales during drought", async ({ page }) => {
  await page.goto(simulator + "#start=0&half=180");
  await page.locator('button[data-id="D-LIB-M"]').click();
  await page.getByText("Test a turn", { exact: true }).click();
  await page.getByLabel("Crop sales (coins)", { exact: true }).fill("10");
  await page.getByLabel("Water sales (1 coin per unit)").fill("8");
  await page.getByLabel(/^Other earnings/).fill("2");
  await page.getByRole("button", { name: "End Turn", exact: true }).click();

  const receipt = page.getByRole("region", { name: "Turn 1 receipt" });
  await expect(receipt.getByRole("definition")).toHaveText([
    "20 coins",
    "1 coin",
    "0 coins",
    "1 coin",
  ]);
  await expect(page.getByRole("button", { name: "End Turn" })).toHaveCount(0);
  await page.getByRole("button", { name: "Start next turn" }).click();
  await expect(
    page.getByRole("heading", { name: "Sample turn 2" }),
  ).toBeVisible();
});

test("the enacted drought tax starts this turn and lasts four turns", async ({
  page,
}) => {
  await page.goto(simulator);
  // Warren asks for step 17. The default council passes step 50.
  await page.locator('button[data-id="D-PRO-M"]').click();
  await expect(page.locator("#bar .is-ask")).toContainText("Pay half the bill");
  await expect(page.locator("#bar .is-enacted")).toContainText(
    "Pay more of the bill",
  );
  await page.getByText("Test a turn", { exact: true }).click();
  const endTurn = page.getByRole("button", { name: "End Turn", exact: true });
  const nextTurn = page.getByRole("button", { name: "Start next turn" });
  for (let turn = 1; turn <= 4; turn++) {
    await page.getByLabel("Water sales (1 coin per unit)").fill("8");
    await endTurn.click();
    const receipt = page.getByRole("region", { name: `Turn ${turn} receipt` });
    await expect(receipt.getByRole("definition")).toHaveText([
      "28 coins",
      "2 coins",
      "0 coins",
      "2 coins",
    ]);
    await nextTurn.click();
  }
  await page.getByLabel("Water sales (1 coin per unit)").fill("8");
  await endTurn.click();
  const afterExpiry = page.getByRole("region", { name: "Turn 5 receipt" });
  await expect(afterExpiry.getByRole("definition")).toHaveText([
    "28 coins",
    "0 coins",
  ]);
});

test("Warren’s drought rule takes half of water sales and covers half a buyer’s bill", async ({
  page,
}) => {
  await page.goto(simulator + "#start=0&half=180");
  await page.locator('button[data-id="D-PRO-M"]').click();
  await expect(page.locator("#bar .is-ask.is-enacted")).toContainText(
    "Pay half the bill",
  );
  await page.getByText("Test a turn", { exact: true }).click();
  const sold = page.getByLabel("Water sales (1 coin per unit)");
  const bought = page.getByLabel("Water you bought (units)");
  const endTurn = page.getByRole("button", { name: "End Turn", exact: true });
  const totals = page
    .getByRole("region", { name: "Turn 1 receipt" })
    .getByRole("definition");
  await sold.fill("8");
  await bought.fill("8");
  await endTurn.click();
  await expect(totals).toHaveText([
    "28 coins",
    "4 coins",
    "0 coins",
    "4 coins",
  ]);

  await page.getByRole("button", { name: "Try again" }).click();
  await sold.fill("0");
  await bought.fill("8");
  await endTurn.click();
  await expect(totals).toHaveText([
    "20 coins",
    "0 coins",
    "4 coins",
    "0 coins",
  ]);
});

test("blight taxes healthy crop profit and gives a hit farm one relief check", async ({
  page,
}) => {
  await page.goto(simulator + "#start=0&half=180&picks=D-OBJ");
  await page.locator('button[data-id="B-LIB-M"]').click();
  await page.getByText("Test a turn", { exact: true }).click();
  await page.getByLabel("Crop sales (coins)", { exact: true }).fill("105");
  await page.getByLabel("Cost to grow the crops you sold (coins)").fill("45");
  await page.getByLabel(/^Other earnings/).fill("95");
  await page.getByRole("button", { name: "End Turn", exact: true }).click();

  const receipt = page.getByRole("region", { name: "Turn 1 receipt" });
  await expect(receipt.getByRole("definition")).toHaveText([
    "200 coins",
    "3 coins",
    "3 coins",
  ]);

  await page.getByRole("button", { name: "Try again" }).click();
  await page.getByLabel("What happened to your crop?").selectOption("hit");
  await page.getByLabel("Sales from crops that survived (coins)").fill("0");
  await page.getByRole("button", { name: "End Turn", exact: true }).click();
  await expect(receipt.getByRole("definition")).toHaveText([
    "10 coins",
    "0 coins",
    "9 coins",
    "0 coins",
  ]);
  await page.getByRole("button", { name: "Start next turn" }).click();
  await page.getByRole("button", { name: "End Turn", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Turn 2 receipt" }).getByRole("term"),
  ).toHaveText([
    "Total farm earnings",
    "Blight tax on healthy crop profit",
    "Total tax at End Turn",
  ]);
});

test("oversupply taxes only corn profit and pays the equal check", async ({
  page,
}) => {
  await page.goto(simulator + "#start=0&half=180&picks=D-OBJ,B-OBJ");
  await page.locator('button[data-id="O-PRO-M"]').click();
  await page.getByText("Test a turn", { exact: true }).click();
  await page.getByLabel("Corn sales (coins)", { exact: true }).fill("80");
  await page.getByLabel("Cost to grow the corn you sold (coins)").fill("40");
  await page.getByLabel("Sales of crops besides corn (coins)").fill("20");
  await page.getByLabel("Water sales (1 coin per unit)").fill("8");
  await page.getByLabel(/^Other earnings/).fill("12");
  await page.getByRole("button", { name: "End Turn", exact: true }).click();

  const receipt = page.getByRole("region", { name: "Turn 1 receipt" });
  await expect(receipt.getByRole("definition")).toHaveText([
    "120 coins",
    "20 coins",
    "10 coins",
    "20 coins",
  ]);
  await page.getByRole("button", { name: "Start next turn" }).click();
  await page.getByRole("button", { name: "End Turn", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Turn 2 receipt" }).getByRole("term"),
  ).toHaveText(["Total farm earnings", "Total tax at End Turn"]);
});
