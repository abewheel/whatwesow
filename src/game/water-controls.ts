import { icon } from "./icons";
import { waterMarket, type FarmAction } from "../micro/rules";
import type { FarmPolicy } from "../contracts/farm-policy";
import type { GameState } from "./state";

/** At home the player buys from neighbors. At a finished well they sell their surplus. */
export function waterControls(
  state: GameState,
  policy: FarmPolicy,
  turn: number,
  selling: boolean,
  disabled: boolean,
  submit: (action: FarmAction) => void,
) {
  const details = document.createElement("details");
  details.className = "water-market";
  details.id = selling ? "well-sales" : "water-delivery";
  const { produced, bought, sold, used, availableToSell } = waterMarket(
    state,
    policy,
    turn,
  );
  const price = policy.meteredWater!.unitPrice;
  const coins = policy.publicFarm ? (state.townCoins ?? 0) : state.coins;
  const maximum = selling ? availableToSell : Math.floor(coins / price);
  const verb = selling ? "Sell" : "Buy";
  details.innerHTML = `<summary>${icon("water")}${verb} water</summary>
    <p>${selling ? `${produced} units from wells · ${used} used on fields · ${sold} sold · ${availableToSell} left to sell` : `Delivered to your farm · ${bought} units bought this season`}</p>
    <form><label>Water units<input name="units" type="number" inputmode="numeric" min="1" step="1" required value="1"></label>
    <button type="submit"></button><p role="alert" hidden></p></form>`;
  const form = details.querySelector("form")!;
  const input = form.querySelector("input")!;
  const button = form.querySelector("button")!;
  const error = form.querySelector("p")!;
  form.noValidate = true;
  input.max = String(maximum);
  input.disabled = disabled || maximum === 0;
  button.disabled = input.disabled;
  const update = () => {
    const cost = input.valueAsNumber * price;
    button.textContent =
      Number.isSafeInteger(cost) && cost > 0
        ? `${verb} for ${cost} coin${cost === 1 ? "" : "s"}`
        : `${verb} water`;
    input.removeAttribute("aria-invalid");
    error.hidden = true;
  };
  input.addEventListener("input", update);
  update();
  if (maximum === 0)
    button.textContent = selling
      ? "No spare water to sell"
      : "Need coins to buy water";
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const quantity = input.valueAsNumber;
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > maximum) {
      input.setAttribute("aria-invalid", "true");
      error.textContent = `Enter a whole number from 1 to ${maximum}.`;
      error.hidden = false;
      input.focus();
      return;
    }
    submit({ type: selling ? "sellWater" : "buyWater", quantity });
  });
  return details;
}

export function seasonReceipt(
  receipt: NonNullable<GameState["crisisReceipt"]>,
) {
  const section = document.createElement("details");
  section.id = "turn-receipt";
  const summary = document.createElement("summary");
  const season = ["Spring", "Summer", "Fall", "Winter"][(receipt.turn - 1) % 4];
  summary.textContent = `${season}, year ${Math.ceil(receipt.turn / 4)} · End Turn receipt`;
  const amounts = document.createElement("dl");
  const tax = receipt.waterTax + receipt.blightTax + receipt.cornTax;
  const rows: [string, number][] = [
    ["Tax on water sales", -receipt.waterTax],
    ["Water bill discount", receipt.waterDiscount],
    ["Tax on healthy crop profit", -receipt.blightTax],
    ["Blight relief paid at the vote", receipt.blightCheck],
    ["Tax on corn profit", -receipt.cornTax],
    ["Corn fund check", receipt.cornCheck],
  ];
  for (const [label, amount] of rows.filter((row) => row[1] !== 0)) {
    const term = document.createElement("dt");
    term.textContent = label;
    const value = document.createElement("dd");
    value.textContent = `${amount > 0 ? "+" : "−"}${Math.abs(amount)}`;
    amounts.append(term, value);
  }
  const total = document.createElement("p");
  total.textContent = `${receipt.townAccount ? "Town farm" : "Your farm"} paid ${tax} coin${tax === 1 ? "" : "s"} in crisis taxes.`;
  section.append(summary, amounts, total);
  return section;
}
