import content from "../../crisis-layer/draft/content.json" with { type: "json" };
import { test, expect } from "./fixtures";

test("the council preview shows the farm’s four choices and the policy actually passed", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/?instance=validation-crisis-trial");
  await expect(page.locator("#save-status")).toHaveText(
    "Saved on this browser",
  );
  const coins = await page.locator("#coin-count").textContent();
  const open = page.getByRole("button", { name: "Crisis test" });
  await open.click();
  const dialog = page.locator("#crisis-trial");
  await expect(dialog.locator("h2")).toHaveText("Crisis 1 of 10: Drought");
  await expect(dialog).toContainText(content.crises[0].trigger);
  const cards = dialog.locator(".crisis-card");
  await expect(cards).toHaveCount(4);
  await expect(cards.locator("strong")).toHaveText([
    "Friedman",
    "Warren",
    "Marx",
    "Rand",
  ]);
  await cards.filter({ hasText: "Warren" }).click();
  await expect(dialog).toContainText("Warren asked for 17 · Pay half the bill");
  await expect(dialog).toContainText(
    "The council passed 50 · Pay more of the bill",
  );
  await expect(dialog).toContainText(
    "For every 8 units you sell, you pay 2 coins",
  );
  await dialog
    .getByText("What the council could pass", { exact: true })
    .click();
  await expect(dialog.locator(".seven-meter li")).toHaveCount(7);
  await expect(
    dialog.locator(".seven-meter li").filter({ hasText: "Asked for" }),
  ).toContainText("17");
  await expect(
    dialog.locator(".seven-meter li").filter({ hasText: "Passed" }),
  ).toContainText("50");
  await dialog.getByRole("button", { name: "Next crisis" }).click();
  await expect(dialog.locator("h2")).toHaveText("Crisis 2 of 10: Crop disease");
  await cards.filter({ hasText: "Rand" }).click();
  await dialog.getByRole("button", { name: "Next crisis" }).click();
  await expect(dialog.locator("h2")).toHaveText(
    "Crisis 3 of 10: Too much of one crop",
  );

  await dialog.getByRole("button", { name: "Close crisis test" }).click();
  await expect(page.locator("#coin-count")).toHaveText(coins!);
  await page.reload();
  await open.click();
  await expect(dialog.locator("h2")).toHaveText(
    "Crisis 3 of 10: Too much of one crop",
  );
  await dialog.getByRole("button", { name: "Undo last pick" }).click();
  await expect(dialog.locator("h2")).toHaveText("Crisis 2 of 10: Crop disease");
  await dialog.getByRole("button", { name: "Start over" }).click();
  await expect(dialog.locator("h2")).toHaveText("Crisis 1 of 10: Drought");
  expect(errors).toEqual([]);
});

test("the tenth vote finishes the council preview after repeating the five-meeting rotation", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "whatwesow-crisis-trial-seven",
      JSON.stringify({
        picks: [
          "D-OBJ",
          "B-OBJ",
          "O-OBJ",
          "D-OBJ",
          "O-OBJ",
          "D-OBJ",
          "B-OBJ",
          "O-OBJ",
          "D-OBJ",
        ],
        view: "crisis",
      }),
    ),
  );
  await page.goto("/?instance=validation-crisis-restore");
  await page.getByRole("button", { name: "Crisis test" }).click();
  const dialog = page.locator("#crisis-trial");
  await expect(dialog.locator("h2")).toHaveText(
    "Crisis 10 of 10: Too much of one crop",
  );
  await dialog.locator('[data-pick="O-PRO-M"]').click();
  await dialog.getByRole("button", { name: "See how it went" }).click();
  await expect(dialog.locator(".crisis-report li")).toHaveCount(10);
  await expect(dialog.locator(".crisis-report li").last()).toContainText(
    "Warren",
  );
});
