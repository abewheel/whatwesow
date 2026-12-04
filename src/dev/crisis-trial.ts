import { draftContent, draftEngine } from "../crisis/draft";
import { draftHand, draftReveal } from "../crisis/draft-view";
import type { CrisisState } from "../crisis/engine";
import { esc, standing } from "../crisis/view";
import { sevenMeetingCount } from "../macro/state";
import { shiftFirst } from "../game/crisis-rules";

// This preview uses the farm's meeting slots and keeps its own run outside the farm save.
const { runOrder } = draftContent.params;
const storeKey = "whatwesow-crisis-trial-seven";
type View = "crisis" | "reveal" | "report";
type Run = { picks: string[]; view: View };

function restore(): Run {
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey) ?? "null");
    if (
      Array.isArray(saved?.picks) &&
      saved.picks.length <= sevenMeetingCount &&
      ["crisis", "reveal", "report"].includes(saved.view)
    ) {
      draftEngine.replay(saved.picks, shiftFirst);
      return saved;
    }
  } catch {
    // A stale preview or unavailable local storage can start a fresh run.
  }
  return { picks: [], view: "crisis" };
}

function report(state: CrisisState) {
  const rows = state.ledger
    .map((vote) => {
      const card = draftEngine.cardById[vote.cardId];
      const crisis = draftEngine.crisisById[vote.crisisId];
      return `<li><div><strong>${vote.n}. ${esc(crisis.title)} · ${esc(card.personaLabel)}</strong><span>${esc(draftEngine.text.resolution(vote))}</span></div></li>`;
    })
    .join("");
  return {
    heading: draftContent.strings.reportHeading,
    body: `<ol class="crisis-report">${rows}</ol><p>Final council mood <b>${draftEngine.text.shown(state.center)}</b></p>${standing(state.standing)}`,
  };
}

const button = (action: string, label: string) =>
  `<button data-step="${action}">${label}</button>`;

export function mountCrisisTrial() {
  let { picks, view } = restore();
  const open = document.createElement("button");
  open.id = "crisis-test";
  open.setAttribute("aria-haspopup", "dialog");
  open.textContent = "Crisis test";
  document.querySelector(".corner-controls")!.append(open);
  const dialog = document.createElement("dialog");
  dialog.id = "crisis-trial";
  dialog.setAttribute("aria-labelledby", "crisis-title");
  dialog.innerHTML = `<form method="dialog" class="menu-heading"><div><span class="eyebrow">Council test</span><h2 id="crisis-title" tabindex="-1"></h2></div><button aria-label="Close crisis test">✕</button></form><div class="crisis-body"></div>`;
  document.querySelector(".farm-card")!.append(dialog);
  const title = dialog.querySelector<HTMLElement>("#crisis-title")!;
  const body = dialog.querySelector<HTMLElement>(".crisis-body")!;

  function render() {
    const state = draftEngine.replay(picks, shiftFirst),
      n = picks.length;
    const done = n === sevenMeetingCount;
    if (view === "reveal" && !n) view = "crisis";
    if (view !== "reveal") view = done ? "report" : "crisis";
    let screen, actions;
    if (view === "report") {
      screen = report(state);
      actions = button("restart", "Start over");
    } else if (view === "reveal") {
      const effects = draftEngine.effectsFor(state.ledger[n - 1]);
      const rows = effects
        .map((e) => `<li><code>${esc(e.type)}</code></li>`)
        .join("");
      screen = draftReveal(
        state,
        `<details class="crisis-effects"><summary>Farm effects · not applied in this test</summary>${rows ? `<ul>${rows}</ul>` : "<p>None.</p>"}</details>`,
      );
      actions =
        button("next", done ? "See how it went" : "Next crisis") +
        button("undo", "Undo pick");
    } else {
      screen = draftHand(state, runOrder[n % runOrder.length]);
      actions =
        (n ? button("undo", "Undo last pick") : "") +
        button("restart", "Start over");
    }
    title.textContent = screen.heading;
    body.innerHTML =
      screen.body +
      (view === "report" ? "" : standing(state.standing)) +
      `<div class="crisis-actions">${actions}</div>`;
    dialog.scrollTop = 0;
    title.focus();
    try {
      localStorage.setItem(storeKey, JSON.stringify({ picks, view }));
    } catch {
      // The run still works without storage.
    }
  }
  open.addEventListener("click", () => {
    dialog.showModal();
    render();
  });
  body.addEventListener("click", (event) => {
    const target = (event.target as HTMLElement).closest("button");
    if (!target) return;
    const { pick, step } = target.dataset;
    if (pick) {
      picks.push(pick);
      view = "reveal";
    } else if (step === "next") view = "crisis";
    else if (step === "undo") {
      picks.pop();
      view = "crisis";
    } else if (step === "restart") {
      picks = [];
      view = "crisis";
    } else return;
    render();
  });
}
