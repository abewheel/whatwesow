import { expect, it } from "vitest";
import { content, engine } from "./engine";
import { shiftFirst } from "../game/crisis-rules";
import { handView, revealView, speakerFor } from "./view";

const personas = [
  ...content.personas.map((p) => p.id),
  ...content.cards.flatMap((c) => (c.personaLabel ? [c.personaLabel] : [])),
];
const card = (crisisId: string, key: string) =>
  content.cards.find((c) => c.crisis === crisisId && c.key === key)!.id;

it("deals the hand as five named speakers, never by persona", () => {
  const view = handView(engine.replay([]), "Drought", 0);
  expect(view.heading).toBe("Crisis 1 of 8: Drought");
  const picks = [...view.body.matchAll(/data-pick="([^"]+)"/g)].map(
    (m) => m[1],
  );
  expect(picks).toEqual(engine.hand("Drought", 0).map((c) => c.id));
  for (const c of engine.hand("Drought", 0))
    expect(view.body).toContain(speakerFor(c).name);
  expect(view.body).toContain(content.strings.handHeading);
  for (const persona of personas) expect(view.body).not.toContain(persona);
});

it("keeps a deal open until it is taken or refused", () => {
  const picks = [
    card("Drought", "LIB-P"),
    card("Blight", "LIB-P"),
    card("Eminent domain", "LIB-P"),
  ];
  const pending = revealView(engine.replay(picks), "<p>after</p>");
  expect(pending.pending).toBe(true);
  expect(pending.body).toContain('data-offer="accept"');
  expect(pending.body.endsWith("<p>after</p>")).toBe(true);
  picks[2] += ":decline";
  const answered = revealView(engine.replay(picks));
  expect(answered.pending).toBe(false);
  expect(answered.body).toContain(content.strings.offerDeclined);
  for (const persona of personas) expect(answered.body).not.toContain(persona);
  // Other content after the reveal keeps the deal's result.
  const notes = revealView(engine.replay(picks), "<p>notes</p>");
  expect(notes.body.split(content.strings.offerDeclined)).toHaveLength(2);
  // The farm's outcome repeats the deal's result, so it is shown once.
  const outcome = `<p class="crisis-outcome">${content.strings.offerDeclined} The farm is unchanged.</p>`;
  const after = revealView(engine.replay(picks), outcome, true);
  expect(after.body.split(content.strings.offerDeclined)).toHaveLength(2);
  expect(after.body.endsWith(outcome)).toBe(true);
});

it("names this meeting when its own arguments closed the door", () => {
  // Tom Brennan three times takes the council from +50 to +5. June Calloway then asks for the
  // farmers' group (+40); her argument and the case for control move it to −6 before the vote.
  const picks = [
    card("Drought", "SOC"),
    card("Blight", "SOC"),
    card("Eminent domain", "SOC"),
    card("Overproduction", "LIB-M"),
  ];
  const record = engine.replay(picks, shiftFirst).ledger[3];
  expect([record.before, record.after, record.enactedPos]).toEqual([5, -6, 0]);
  expect(record.attributionCrisis).toBe(4);
  const view = revealView(engine.replay(picks, shiftFirst));
  expect(view.body).toContain(
    "The arguments at this meeting moved the council away from that idea.",
  );
  expect(view.body).not.toContain("back in crisis 4");
});

// Today's vote order, and the one kept by saves whose first crisis fired before the mood moved first.
const orders = [shiftFirst, {}];
const line = (text: string) => `<p class="crisis-line">${text}</p>`;

it("keeps the engine's mood line for a card that asks for more freedom", () => {
  for (const order of orders)
    for (const key of ["OBJ", "LIB-P", "LIB-M"]) {
      const state = engine.replay([card("Drought", key)], order);
      const shift = engine.text.shift(state.ledger[0]);
      expect(shift).toContain("The other side");
      const view = revealView(state);
      expect(view.body).toContain(line(content.strings.revealOpposition));
      expect(view.body).toContain(line(shift));
    }
});

it("calls Tom Brennan's case the other argument when the player asked for control too", () => {
  for (const order of orders) {
    const view = revealView(engine.replay([card("Drought", "PRO-M")], order));
    expect(view.body).toContain(
      line("Someone else also argued for more control:"),
    );
    expect(view.body).toContain(
      line(
        "Your argument moved the council 7 points toward control. The other argument moved the council 5 points toward control. In total, the council's mood moved 12 points toward control. Now it leans 38 points toward freedom overall.",
      ),
    );
    expect(view.body).not.toContain(content.strings.revealOpposition);
    expect(view.body).not.toContain("other side");
  }
});

it("gives the whole move in one line when Tom Brennan's case is the player's own", () => {
  for (const order of orders) {
    const view = revealView(engine.replay([card("Drought", "SOC")], order));
    expect(view.body).toContain(
      line(
        "The council's mood moved 15 points toward control. Now it leans 35 points toward freedom overall.",
      ),
    );
    for (const words of ["other side", "Your argument", "Someone else"])
      expect(view.body).not.toContain(words);
  }
});

it("ends both of the game's own mood lines in the middle when the mood lands there", () => {
  const answers = (...keys: string[]) =>
    keys.map((key, n) => card(content.params.runOrder[n], key));
  for (const order of orders) {
    // Tom Brennan's card last: 50 − 12 − 12 − 11 − 15 = 0.
    expect(
      revealView(
        engine.replay(answers("PRO-M", "PRO-M", "LIB-M", "SOC"), order),
      ).body,
    ).toContain(
      line(
        "The council's mood moved 15 points toward control. Now it sits right in the middle.",
      ),
    );
    // Nora Delgado's card last: 50 − 15 − 12 − 11 − 12 = 0.
    expect(
      revealView(
        engine.replay(answers("SOC", "PRO-M", "LIB-M", "PRO-M"), order),
      ).body,
    ).toContain(
      line(
        "Your argument moved the council 7 points toward control. The other argument moved the council 5 points toward control. In total, the council's mood moved 12 points toward control. Now it sits right in the middle.",
      ),
    );
  }
});

it("tells of a loan under What happens to you and keeps it off the standing rules", () => {
  // June Calloway's card every time passes the loan at the price crash, in either vote order.
  const loan = "Loans that farmers pay back later";
  const picks = content.params.runOrder
    .slice(0, 6)
    .map((id) => card(id, "LIB-M"));
  for (const order of orders) {
    const state = engine.replay(picks, order);
    expect(state.ledger[5].enactedName).toBe(loan);
    expect(revealView(state).body).toContain(
      `<h3>${content.strings.immediateHeading}</h3><p>You get a loan now. You pay it back over the next four seasons.</p>`,
    );
    expect(state.standing.map((rule) => rule.policy)).not.toContain(loan);
  }
});

it("opens the crop disease on a crop it hit, which died only if it was growing", () => {
  const view = handView(engine.replay([card("Drought", "PRO-M")]), "Blight", 1);
  expect(view.body).toContain(
    `<p class="crisis-trigger">A crop disease called blight is spreading through the valley. It comes from bad seed and spreads to nearby farms. It has already hit one of your crops. If that crop was growing in your fields, it died. You can't plant that crop again for two planting seasons.</p>`,
  );
});

it("keeps Sam Okafor's Drought card, which no hand deals, in step with the water rules", () => {
  const sam = engine.cardById["D-PRO-P"];
  for (const n of [0, 4]) expect(engine.hand("Drought", n)).not.toContain(sam);
  expect(sam.argument).toBe(
    "Scientists know how much water each crop needs. Follow their plan: tax farms more when they use more water. That will give every farm a reason to use less.",
  );
});
