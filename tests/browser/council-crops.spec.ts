import { expect, test } from "./fixtures";
import { loadPreset, readFarm } from "./context-helpers";
import { callCouncil, shot } from "./crisis-helpers";
import { endTurn, visitBuilding } from "./helpers";

test.describe("blight on a phone", () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true });
  test("the player sees whose crop was lost before voting and keeps the same outcome on reload", async ({
    page,
  }) => {
    await page.goto(
      `${process.env.COUNCIL_FARM_URL ?? ""}/?instance=validation-council-blight`,
    );
    await loadPreset(page, "council-2");
    const dialog = await callCouncil(page);
    await expect(dialog.locator("h2")).toHaveText(
      "Crisis 2 of 10: Crop disease",
    );
    const outbreak = dialog.locator(".crisis-outcome");
    await expect(outbreak).toContainText(
      /Blight hit your|Your crops stayed healthy/,
    );
    const notice = await outbreak.innerText();
    await shot(page, "blight-opening-portrait");
    await page.reload();
    await expect(dialog).toBeVisible();
    await expect(outbreak).toHaveText(notice);
    await dialog.locator('[data-pick="B-PRO-M"]').scrollIntoViewIfNeeded();
    await shot(page, "blight-choices-portrait");
    await dialog.locator('[data-pick="B-PRO-M"]').click();
    await expect(dialog).toContainText("Warren asked for 17");
    await expect(dialog).toContainText("The council passed");
    await shot(page, "blight-vote-portrait");
    await dialog.getByRole("button", { name: "Back to the farm" }).click();
    const farm = await readFarm(page);
    const saved = farm.crises.at(-1).blight;
    expect(saved.hit).toBe(notice.startsWith("Blight hit your"));
    if (saved.hit) expect(saved.check).toBeLessThanOrEqual(saved.lostValue);
  });
});

test.describe("corn oversupply in landscape", () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true });
  test("a farm with no corn sales receives the enacted check at fall End Turn", async ({
    page,
  }) => {
    await page.goto(
      `${process.env.COUNCIL_FARM_URL ?? ""}/?instance=validation-council-corn`,
    );
    await loadPreset(page, "council-3");
    const dialog = await callCouncil(page);
    await expect(dialog.locator("h2")).toHaveText(
      "Crisis 3 of 10: Too much of one crop",
    );
    await dialog.locator('[data-pick="O-PRO-M"]').click();
    await expect(dialog).toContainText("Warren asked for 17");
    await expect(dialog).toContainText("The council passed 50");
    await shot(page, "corn-vote-landscape");
    await dialog.getByRole("button", { name: "Back to the farm" }).click();
    await endTurn(page);
    await visitBuilding(page, "home");
    const receipt = page.locator("#turn-receipt");
    await receipt.locator("summary").click();
    await expect(receipt).toContainText("Fall, year 10");
    await expect(receipt.locator("dt")).toHaveText(["Corn fund check"]);
    await expect(receipt.locator("dd")).toHaveText(["+4"]);
    await shot(page, "corn-receipt-landscape");
  });
  test("the final corn vote can restore the farm to its family", async ({
    page,
  }) => {
    await page.goto(
      `${process.env.COUNCIL_FARM_URL ?? ""}/?instance=validation-last-corn`,
    );
    await loadPreset(page, "council-10");
    const dialog = await callCouncil(page);
    await expect(dialog.locator("h2")).toHaveText(
      "Crisis 10 of 10: Too much of one crop",
    );
    await dialog.locator('[data-pick="O-OBJ"]').click();
    await expect(dialog).toContainText("Rand asked for 100");
    await expect(dialog).toContainText("Your family owns its farm again.");
    await expect(dialog).toContainText("The council passed");
    const range = dialog.locator(".seven-meter details");
    await range.locator("summary").click();
    await expect(
      range.locator("li").filter({ hasText: "Passed" }),
    ).not.toHaveText(/The town takes all the farms/);
    await shot(page, "final-corn-spectrum-landscape");
  });
});
