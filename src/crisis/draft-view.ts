import { crops, type CropId } from "../micro/state";
import { sevenMeetingCount, type CrisisRecord } from "../macro/state";
import type { CrisisState, LedgerRecord } from "./engine";
import { draftContent, draftEngine } from "./draft";
import { esc } from "./view";
import "./draft-council.css";

const { strings, draftStrings } = draftContent;
const { fill, shown } = draftEngine.text;
const step = (value: number) => Math.round(Number(shown(value)));
const heading = (n: number, title: string) =>
  fill(strings.crisisHeading, { n: `${n} of ${sevenMeetingCount}`, title });

function spectrum(state: CrisisState, id: string, vote?: LedgerRecord) {
  const crisis = draftEngine.crisisById[id];
  const { extreme, halfWidth } = state.config;
  const pct = (value: number) =>
    50 + 50 * Math.min(1, Math.max(-1, value / extreme));
  const mood = state.center;
  const left = pct(mood - halfWidth),
    right = pct(mood + halfWidth);
  const rungs = draftEngine.rungs(state.config);
  const steps = rungs
    .map((pos) => {
      const policy = draftEngine.policyAt(crisis, pos);
      const marks = [
        vote?.ask === pos ? "Asked for" : "",
        vote?.enactedPos === pos ? "Passed" : "",
      ].filter(Boolean);
      return `<li><b>${step(pos)}</b> ${esc(policy.name)}${marks.length ? ` <strong>· ${marks.join(" · ")}</strong>` : ""}</li>`;
    })
    .join("");
  return `<figure class="council-meter seven-meter"><figcaption>Council mood <b>${shown(mood)}</b> · Open range <b>${Math.round(left)}–${Math.round(right)}</b></figcaption><div class="meter-track" aria-hidden="true"><span class="meter-window" style="left:${left}%;width:${right - left}%"></span>${rungs.map((pos) => `<span class="meter-tick" style="left:${pct(pos)}%"></span>`).join("")}<span class="meter-mood" style="left:${pct(mood)}%"></span></div><div class="seven-scale" aria-hidden="true">${rungs.map((pos) => `<span style="left:${pct(pos)}%">${step(pos)}</span>`).join("")}</div><div class="meter-ends"><span>${esc(strings.axisControl)}</span><span>${esc(strings.axisFreedom)}</span></div><details><summary>${esc(draftStrings.rowPolicies)}</summary><ol>${steps}</ol></details></figure>`;
}

function outbreak(record?: CrisisRecord) {
  if (!record?.blight) return "";
  if (!record.blight.hit)
    return "Your crops stayed healthy. Blight hit a neighbor’s farm.";
  const name =
    record.crop && Object.hasOwn(crops, record.crop)
      ? crops[record.crop as CropId].name.toLowerCase()
      : "crop";
  return `Blight hit your ${name} plants. You lost a crop worth ${record.blight.lostValue} coins. You keep the land and can plant again in the next growing season.`;
}

export function draftHand(
  state: CrisisState,
  id: string,
  record?: CrisisRecord,
) {
  const crisis = draftEngine.crisisById[id],
    n = state.ledger.length;
  const previous = state.ledger.filter((r) => r.crisisId === id).at(-1);
  const cards = draftEngine
    .hand(id, n)
    .map((card) => {
      const pos = card.conclusionPos,
        policy = draftEngine.policyAt(crisis, pos);
      return `<button class="crisis-card seven-card" data-pick="${esc(card.id)}"><strong>${esc(card.personaLabel)}</strong><span>${esc(card.argument)}</span><small>${esc(strings.cardAskLabel)} · ${step(pos)} · ${esc(policy.name)}</small></button>`;
    })
    .join("");
  const owner = state.farmOwner === "town" ? draftStrings.townFarmContext : "";
  const onYourFarm = outbreak(record);
  const trigger = onYourFarm
    ? "Blight has hit the valley. Should healthy farms pay into a fund to help farms that lost their crops?"
    : record && id === "Overproduction"
      ? "Too many farms grew corn. Your corn sells for a quarter less this fall, and some farms earn too little to cover their bills. Should farms pay a tax on corn profit so every farm gets a check?"
      : crisis.trigger;
  return {
    heading: heading(n + 1, crisis.title),
    body: `<p class="crisis-trigger">${esc(trigger)}</p>${owner ? `<p class="crisis-note">${esc(owner)}</p>` : ""}${onYourFarm ? `<p class="crisis-outcome">${esc(onYourFarm)}</p>` : ""}${previous ? `<p class="crisis-note">${esc(fill(strings.facedBefore, { policy: previous.enactedName }))}</p>` : ""}${spectrum(state, id)}<h3>${esc(strings.handHeading)}</h3><p class="crisis-note">${esc(strings.handHint)}</p><div class="crisis-hand seven-hand">${cards}</div>`,
  };
}

export function draftReveal(
  state: CrisisState,
  after = "",
  record?: CrisisRecord,
) {
  const vote = state.ledger.at(-1)!;
  const text = draftEngine.text.reveal(state),
    crisis = draftEngine.crisisById[vote.crisisId],
    card = draftEngine.cardById[vote.cardId];
  const policy = draftEngine.policyAt(crisis, vote.enactedPos);
  const requested = vote.ask !== null && draftEngine.policyAt(crisis, vote.ask);
  const tax = draftEngine
    .effectsFor(vote)
    .find((effect) => effect.type === "waterSalesTax");
  const effect = tax
    ? fill(draftStrings.waterTaxNow, {
        rate: policy.modifier,
        seasons: Number(tax.seasons),
      })
    : text.immediate;
  const ownsFarm = state.farmOwner === "town";
  const ended = (vote.rulesEnded ?? [])
    .map((old) => {
      const previous = draftEngine.policyAt(
        draftEngine.crisisById[old.crisisId],
        old.pos,
      );
      return `<p>${esc(previous.endedText ?? `The rule “${old.policy}” has ended.`)}</p>`;
    })
    .join("");
  const onYourFarm =
    record?.blight?.hit && record.blight.check !== undefined
      ? `The blight fund paid ${ownsFarm ? "the town-run farm" : "your farm"} ${record.blight.check} ${record.blight.check === 1 ? "coin" : "coins"}.`
      : "";
  const discussion = [text.answer, text.shift, text.attribution]
    .filter(Boolean)
    .map((line) => `<p>${esc(line)}</p>`)
    .join("");
  const debate = `<details class="seven-debate"><summary>What the council heard</summary><blockquote>${esc(text.argument)}</blockquote><p>${esc(text.label)}</p>${text.opposition ? `<blockquote>${esc(text.opposition.argument)}</blockquote><p>${esc(text.opposition.label)}</p>` : ""}${discussion}</details>`;
  return {
    heading: heading(vote.n, crisis.title),
    pending: false,
    body: `${requested && vote.ask !== null ? `<p>${esc(card.personaLabel)} asked for <strong>${step(vote.ask)} · ${esc(requested.name)}</strong>.</p>` : ""}<p class="crisis-outcome">The council passed <strong>${step(vote.enactedPos)} · ${esc(policy.name)}</strong>.</p><h3>${esc(text.immediateHeading)}</h3>${ownsFarm && crisis.townFarmResult ? `<p>${esc(crisis.townFarmResult)}</p>` : ""}<p>${esc(effect)}</p>${ended}${onYourFarm ? `<p>${esc(onYourFarm)}</p>` : ""}${after}${spectrum(state, crisis.id, vote)}${debate}`,
  };
}
