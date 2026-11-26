// Simulator-only copy of ../engine.js, which the farm game loads and which stays unchanged. Three changes:
// the council's mood stops at the ends of the meter, and meetings keep coming (the crisis order repeats)
// until the player stops; and (2026-11-16) each argument pulls the council toward its own ask but never past
// it, and a rights pick answers the other side, so long games no longer all slide to the 60% town tax; and
// (2026-11-16) a crisis's newest decision replaces its earlier lasting rule, so crisis rules don't pile up. Copied on 2026-11-15; the main changes are marked "draft:", and a diff against
// ../engine.js shows every change. If ../engine.js changes, copy it again and redo them.
// Discourse Layer engine. Pure: no DOM. Needs CONTENT (content.js in a page, or set globalThis.CONTENT in Node).
(function (root) {
  'use strict';
  const C = root.CONTENT;
  const ORDER_FOR = { proposal: 'resolveThenShift', lobby: 'resolveThenShift', center: 'shiftThenResolve' };
  const crisisById = {}, cardById = {};
  C.crises.forEach(c => { crisisById[c.id] = c; });
  C.cards.forEach(c => { cardById[c.id] = c; });

  function defaults(resolution) {
    const p = C.params, r = ORDER_FOR[resolution] ? resolution : 'proposal';
    return {
      resolution: r, order: ORDER_FOR[r],
      startCenter: p.startCenter, halfWidth: p.halfWidth, oppositionShift: p.oppositionShift,
      spacing: p.spacing, extreme: p.extreme,
      // draft: the two parts of the long-game fix, each 'on' or 'off'; both 'off' moves the mood exactly as before.
      pull: p.pullToAsk === false ? 'off' : 'on', answer: p.rightsAnswerOtherSide === false ? 'off' : 'on',
      // draft: how lasting crisis rules combine: 'replace' (newest decision per crisis), 'strictest' or 'pile' (as before).
      rules: p.crisisRules || 'replace'
    };
  }

  // Missing keys fall back to the content params; order falls back to the rule's default.
  function normalize(config) {
    const c = config || {};
    const out = defaults(c.resolution);
    Object.keys(c).forEach(k => { if (c[k] !== undefined && c[k] !== null && c[k] !== '') out[k] = c[k]; });
    if (out.extreme > 0) out.startCenter = Math.max(-out.extreme, Math.min(out.extreme, out.startCenter));   // draft: start on the meter
    return out;
  }

  function rungs(cfg) {
    const s = cfg.spacing, out = [];
    if (!(s > 0)) return [0];
    for (let p = s * Math.ceil(-cfg.extreme / s); p <= cfg.extreme; p += s) out.push(p + 0);
    return out;
  }

  function clamp(pos, center, cfg) {
    const s = cfg.spacing;
    const low = center - cfg.halfWidth, high = center + cfg.halfWidth;
    const lowRung = Math.max(-cfg.extreme, s * Math.ceil(low / s));
    const highRung = Math.min(cfg.extreme, s * Math.floor(high / s));
    return Math.max(lowRung, Math.min(highRung, pos)) + 0;
  }

  // Nearest rung; on an exact tie keep prev if it is one of the two, else the one nearer 0.
  function nearestRung(center, cfg, prev) {
    let best = Infinity, cands = [];
    rungs(cfg).forEach(r => {
      const d = Math.abs(center - r);
      if (d < best - 1e-9) { best = d; cands = [r]; } else if (Math.abs(d - best) <= 1e-9) cands.push(r);
    });
    if (cands.length === 1) return cands[0];
    if (cands.indexOf(prev) >= 0) return prev;
    return cands.slice().sort((a, b) => Math.abs(a) - Math.abs(b))[0];
  }

  function policyAt(crisis, pos) {
    return crisis.policies.find(p => p.pos === pos) || {
      pos, name: '(no policy at ' + pos + ')', immediate: 'None', drag: 'None', modifier: '—',
      tilesLost: 0, offer: false, offerTiles: 0, missing: true
    };
  }

  function cardsFor(crisisId) { return C.cards.filter(c => c.crisis === crisisId); }

  // A pick is a card id, optionally with ":accept" / ":decline" for an offer answered in play.
  function parsePick(raw) {
    const s = String(raw), i = s.lastIndexOf(':');
    if (i > 0 && (s.slice(i + 1) === 'accept' || s.slice(i + 1) === 'decline')) return { cardId: s.slice(0, i), decision: s.slice(i + 1) };
    return { cardId: s, decision: null };
  }

  // Index of the last shift that went from a center satisfying `from` to one satisfying `to`, or -1.
  function lastMove(shifts, from, to) {
    for (let j = shifts.length - 1; j >= 0; j--) if (from(shifts[j][0]) && to(shifts[j][1])) return j;
    return -1;
  }

  function replay(picks, config) {
    const cfg = normalize(config);
    if (cfg.extreme > 0) shownExtreme = cfg.extreme;   // draft: the 0-100 meter follows this game's ends
    const order = C.params.runOrder, orderAt = i => order[i % order.length];   // draft: repeat the order
    const sTR = cfg.order === 'shiftThenResolve';
    const ledger = [], enacted = [], standing = [];
    let center = cfg.startCenter, tilesTaken = 0, tilesSold = 0;

    (picks || []).forEach((raw, i) => {   // draft: no last meeting
      const pick = parsePick(raw);
      const crisis = crisisById[orderAt(i)];
      const card = cardById[pick.cardId];
      if (!card || card.crisis !== crisis.id) throw new Error('Pick ' + (i + 1) + ' ("' + raw + '") is not a card for ' + crisis.id);

      // draft: each argument pulls the council toward what it asks for, by its push, but never past it. Past it, the
      // argument pulls back. Rand and Marx ask for the two ends, so they move as before. Standing up for your rights
      // answers the other side, so its push doesn't land on a rights pick; it still lands on every other pick.
      const cardAsk = card.conclusionPos, size = Math.abs(card.explicitShift);
      const own = cfg.pull === 'off' || Math.abs(cardAsk) >= cfg.extreme ? card.explicitShift
        : Math.round(Math.sign(cardAsk - center) * Math.min(size, Math.abs(cardAsk - center)) * 1e9) / 1e9;   // no float dust
      const answered = cfg.answer !== 'off' && card.premiseType === 'moral_rights' && cfg.oppositionShift !== 0;
      const opp = answered ? 0 : cfg.oppositionShift;
      const pulledBack = own !== 0 && Math.sign(own) !== Math.sign(card.explicitShift);
      const atAsk = own === 0 && card.explicitShift !== 0;
      const net = own + opp;
      const before = center, pushed = center + net;
      const after = Math.max(-cfg.extreme, Math.min(cfg.extreme, pushed));   // draft: stop at the ends
      const at = sTR ? after : before;
      const prevPos = enacted.length ? enacted[enacted.length - 1].pos : null;
      // Shifts that had happened by the time this crisis resolved.
      const shifts = ledger.map(r => [r.before, r.after]);
      if (sTR) shifts.push([before, after]);

      let ask = null, askSource = null, pos, kind = null, k = -1, edge = null;
      if (cfg.resolution === 'center') {
        pos = nearestRung(at, cfg, prevPos);
        if (prevPos !== null && pos !== prevPos) { kind = 'moved'; k = sTR ? i : i - 1; }
        else {
          const inZone = c => nearestRung(c, cfg, null) === pos;
          k = lastMove(shifts, c => !inZone(c), inZone);
          kind = k >= 0 ? 'entered' : 'sinceStart';
        }
      } else {
        askSource = cfg.resolution === 'lobby' ? 'lobby' : 'proposal';
        ask = askSource === 'lobby' ? crisis.lobbyAsk : card.conclusionPos;
        pos = clamp(ask, at, cfg);
        if (pos !== ask) {
          const up = ask > pos;
          const T = up ? ask - cfg.halfWidth : ask + cfg.halfWidth;
          const included = up ? (c => c >= T) : (c => c <= T);
          k = lastMove(shifts, included, c => !included(c));
          kind = k >= 0 ? 'crossed' : 'outsideFromStart';
          edge = up ? at + cfg.halfWidth : at - cfg.halfWidth;
        }
      }

      const policy = policyAt(crisis, pos);
      const left = C.params.farmTiles - tilesTaken - tilesSold;   // draft: no more land than the farm has
      const lost = Math.min(policy.tilesLost, left), offered = !!policy.offer && !(policy.offerTiles > 0 && left - lost <= 0);
      tilesTaken += lost;
      let accepted = null, sold = 0;
      if (offered) {
        accepted = pick.decision ? pick.decision === 'accept'
          : (typeof cfg.acceptOffers === 'boolean' ? cfg.acceptOffers : null);
        if (accepted) { sold = Math.min(policy.offerTiles, left - lost); tilesSold += sold; }
      }
      // An offer's drag only binds if the offer was taken.
      const binds = !!policy.drag && policy.drag !== 'None' && (!policy.offer || accepted === true);
      // draft: the council's newest decision on a crisis replaces that crisis's earlier lasting rule, so one crisis
      // never leaves rules that pile up or contradict each other (2026-11-16). A decision with no lasting rule ends the
      // old one. The same rule chosen again (same words and lasting effects, maybe at another step) changes nothing on
      // the farm and is listed under this newest meeting. While a deal waits for the player's answer, nothing changes yet.
      // Debug: rules 'strictest' keeps a crisis's strictest rule so far (only a stricter rule replaces it); 'pile' keeps
      // every rule, as before.
      const key = crisis.id + '@' + pos, mode = cfg.rules || 'replace';
      const fresh = { key, crisisId: crisis.id, pos, policy: policy.name, text: policy.drag, n: i + 1, rank: pos };
      const old = standing.filter(s => s.crisisId === crisis.id), pending = offered && accepted === null;
      const ended = [], kept = [];
      const note = (s, why) => ({ n: s.n, crisisId: s.crisisId, pos: s.pos, policy: s.policy, why, same: why === 'same' });
      if (mode === 'pile') {
        if (binds && !standing.some(s => s.key === key)) standing.push(fresh);
      } else if (!pending) {
        const lasting = q => JSON.stringify((q.effects || []).filter(e => e.duration === 'standing'));
        const same = s => binds && (s.key === key || (s.text === policy.drag && lasting(policyAt(crisis, s.pos)) === lasting(policy)));
        old.forEach(s => {
          const at = standing.indexOf(s);
          if (same(s)) { standing.splice(at, 1, Object.assign({}, fresh, { rank: Math.min(s.rank === undefined ? s.pos : s.rank, pos) })); kept.push(note(s, 'same')); }
          else if (mode === 'strictest' && !(binds && pos < (s.rank === undefined ? s.pos : s.rank))) kept.push(note(s, binds ? 'freer' : 'noRule'));
          else { standing.splice(at, 1); ended.push(note(s, 'ended')); }
        });
        if (binds && !kept.length) standing.push(fresh);
      }
      enacted.push({ crisisId: crisis.id, pos });

      ledger.push({
        n: i + 1, crisisId: crisis.id, cardId: card.id, persona: card.persona, premiseType: card.premiseType,
        explicitShift: own, oppositionShift: opp, net, moved: after - before, stopped: after !== pushed,   // draft: the moves that happened
        cardShift: card.explicitShift, pulledBack, atAsk, answered,   // draft: the card's own push, and why this meeting's differs
        rulesEnded: ended, rulesKept: kept, rulesPending: pending && mode !== 'pile',   // draft: earlier rules from this crisis that this decision ended or left
        before, after, ask, askSource, inWindow: ask === null ? null : ask === pos,
        enactedPos: pos, enactedName: policy.name,
        tilesLost: lost, offer: offered, accepted, landLeft: left, noLandToSell: !!policy.offer && !offered,
        lostShort: policy.tilesLost - lost, soldShort: accepted ? policy.offerTiles - sold : 0,
        attributionCrisis: kind === null ? null : k + 1,
        // extras for the screens
        crisisTitle: crisis.title, cardType: card.cardType, resolvedAt: at,
        windowLow: at - cfg.halfWidth, windowHigh: at + cfg.halfWidth, edge,
        attributionKind: kind, sold
      });
      center = after;
    });

    return {
      config: cfg, center, ledger, enacted, standing, tilesTaken, tilesSold,
      tilesRemaining: Math.max(0, C.params.farmTiles - tilesTaken - tilesSold),
      done: false   // meetings keep coming until the player stops
    };
  }

  // ---------- headless runner ----------
  function toCard(choice, hand) {
    if (choice && typeof choice === 'object') choice = choice.id;
    const card = hand.find(c => c.id === choice) || hand.find(c => c.key === choice);
    if (!card) throw new Error('No card "' + choice + '" in ' + hand[0].crisis);
    return card;
  }

  function strategyLabel(strategy) {
    if (typeof strategy === 'function') return strategy.name || 'function';
    return Array.isArray(strategy) ? strategy.join(',') : String(strategy);
  }

  function run(strategy, config, meetings) {
    const cfg = normalize(Object.assign({ acceptOffers: true }, config));
    const picks = [];
    let state = replay(picks, cfg);
    const order = C.params.runOrder, count = meetings || order.length;   // draft: any number of meetings
    for (let i = 0; i < count; i++) {
      const hand = cardsFor(order[i % order.length]);
      const choice = typeof strategy === 'function' ? strategy(state, hand)
        : Array.isArray(strategy) ? strategy[i] : strategy;
      picks.push(toCard(choice, hand).id);
      state = replay(picks, cfg);
    }
    return {
      config: cfg, picks, ledger: state.ledger,
      final: {
        center: state.center, tilesTaken: state.tilesTaken, tilesSold: state.tilesSold,
        passedAsWritten: state.ledger.filter(r => r.inWindow === true).length,
        policies: state.ledger.map(r => r.enactedPos),
        standing: state.standing.map(s => s.policy + ': ' + s.text)
      }
    };
  }

  function compare(strategies, config) {
    const results = strategies.map(s => run(s, config));
    console.table(results.map((r, i) => ({
      strategy: strategyLabel(strategies[i]), rule: r.config.resolution, order: r.config.order,
      start: r.config.startCenter, center: r.final.center, tilesTaken: r.final.tilesTaken,
      tilesSold: r.final.tilesSold, passedAsWritten: r.final.passedAsWritten, policies: r.final.policies.join(',')
    })));
    return results;
  }

  function tests() {
    const pinned = { startCenter: 10, halfWidth: 40, oppositionShift: -5, spacing: 40, extreme: 80 };
    const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    const check = (cfg, key, center, tiles, policies) => {
      const f = run(key, Object.assign({}, pinned, cfg)).final;
      return { pass: f.center === center && f.tilesTaken === tiles && same(f.policies, policies), f };
    };
    const show = f => f.center + ' · ' + f.tilesTaken + ' tiles · ' + f.policies.join(',');
    let ok = true;
    const proposal = { resolution: 'proposal', order: 'resolveThenShift' };
    [['LIB-P', -30, 4, [40, 40, 40, 0, 0, 0, 0, 0]],
     ['LIB-M', -78, 15, [40, 0, 0, 0, 0, -40, -40, -40]],
     ['OBJ', 50, 0, [40, 40, 40, 40, 40, 40, 80, 80]]].forEach(([key, center, tiles, pols]) => {
      const r = check(proposal, key, center, tiles, pols);
      ok = ok && r.pass;
      console.log((r.pass ? 'PASS ' : 'FAIL ') + 'proposal, start 10, ' + key + ': ' + show(r.f) +
        (r.pass ? '' : '   expected ' + center + ' · ' + tiles + ' tiles · ' + pols.join(',')));
    });
    const R = 'resolveThenShift', S = 'shiftThenResolve';
    [[{ resolution: 'lobby', order: R, startCenter: 10 }, 'LIB-P', -30, 26, [0, 0, -40, -40, -40, -40, -40, -40]],
     [{ resolution: 'lobby', order: R, startCenter: 10 }, 'LIB-M', -78, 26, [0, -40, -40, -40, -40, -40, -40, -40]],
     [{ resolution: 'lobby', order: R, startCenter: 10 }, 'OBJ', 50, 8, [0, 0, 0, 0, 0, 0, 0, 40]],
     [{ resolution: 'lobby', order: R, startCenter: 50 }, 'LIB-P', 10, 8, [40, 40, 0, 0, 0, 0, 0, 0]],
     [{ resolution: 'lobby', order: R, startCenter: 50 }, 'LIB-M', -38, 15, [40, 0, 0, 0, 0, -40, -40, -40]],
     [{ resolution: 'lobby', order: R, startCenter: 50 }, 'OBJ', 90, 0, [40, 40, 40, 40, 40, 40, 40, 80]],
     [{ resolution: 'center', order: S, startCenter: 35 }, 'LIB-P', -5, 4, [40, 40, 40, 0, 0, 0, 0, 0]],
     [{ resolution: 'center', order: S, startCenter: 35 }, 'LIB-M', -53, 15, [40, 0, 0, 0, 0, -40, -40, -40]],
     [{ resolution: 'center', order: S, startCenter: 35 }, 'OBJ', 75, 0, [40, 40, 40, 40, 40, 80, 80, 80]]
    ].forEach(([cfg, key, center, tiles, pols]) => {
      const r = check(cfg, key, center, tiles, pols);
      console.log('ref  ' + (r.pass ? 'matches ' : 'DIFFERS ') + cfg.resolution + ', start ' + cfg.startCenter + ', ' + key + ': ' + show(r.f) +
        (r.pass ? '' : '   brief: ' + center + ' · ' + tiles + ' tiles · ' + pols.join(',')));
    });
    console.log(ok ? 'sim.tests(): all acceptance tests pass' : 'sim.tests(): FAILED');
    return ok;
  }

  // ---------- the hand ----------
  function seededShuffle(list, seed) {
    let a = seed >>> 0;
    const rand = () => { a = (a + 0x6D2B79F5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  }

  // The cards the player chooses from at crisis number n (0-based): params.handKeys in that order,
  // or, without the list, all six shuffled by crisis index so a replay shows the same order.
  function hand(crisisId, n) {
    const keys = C.params.handKeys;
    return keys ? keys.map(k => cardsFor(crisisId).find(c => c.key === k)).filter(Boolean)
      : seededShuffle(cardsFor(crisisId), 1013 * (n + 1));
  }

  // The case for control, made every crisis whatever the player picks.
  function opposition(crisisId) { return cardsFor(crisisId).find(c => c.key === 'SOC'); }

  // The farm-side effects to apply for a ledger record: the enacted policy's effects, minus any
  // that only bind when an offer is accepted (while the offer is unanswered or declined).
  function effectsFor(record) {
    const policy = policyAt(crisisById[record.crisisId], record.enactedPos);
    return (policy.effects || []).filter(e => !e.onAccept || record.accepted === true);
  }

  // ---------- player-facing text (plain strings; the page escapes them) ----------
  const S = C.strings || {};
  const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? vars[k] : m));
  // draft: what the player reads uses a 0-100 meter (0 = communism, 100 = laissez-faire capitalism); the math stays -90..+90.
  let shownExtreme = C.params.extreme;
  const shown = n => String(Math.round((n + shownExtreme) * 50 / shownExtreme * 10) / 10);

  function fmt(n) {
    if (n === null || n === undefined) return '—';
    const v = Math.round(n * 10) / 10;
    return v > 0 ? '+' + v : v < 0 ? '−' + Math.abs(v) : '0';
  }
  // "10 points toward freedom" / "5 points toward control"
  function amount(n) {
    const v = Math.round(Math.abs(n) * 50 / shownExtreme * 10) / 10, vars = { n: v, points: v === 1 ? S.point : S.points };   // draft: 0-100 points
    return n > 0 ? fill(S.amountFreedom, vars) : fill(S.amountControl, vars);
  }
  const position = n => fill(S.positionAt, { value: shown(n) });   // draft: "sits at 69.4"
  const moved = n => (n ? amount(n) : 'not at all');
  const immediate = policy => (policy.immediate === 'None' ? S.noImmediate : policy.immediate);
  // "Practical libertarian · What works"
  const label = card => fill(S.argumentType, { persona: card.personaLabel || card.persona, type: S.premiseLabel[card.premiseType] });

  const answer = record => S.answer[record.premiseType];

  function shift(record) {
    const oppLabel = record.premiseType === 'moral_rights' ? S.oppositionAnswered : S.oppositionUnanswered;
    // draft: each part is rounded on the 0-100 meter first and the total is their sum, so the three numbers add up.
    const part = n => { const v = Math.round(Math.abs(n) * 50 / shownExtreme * 10) / 10; return n < 0 ? -v : v; };
    const say = v => { const a = Math.abs(v); return fill(v > 0 ? S.amountFreedom : S.amountControl, { n: a, points: a === 1 ? S.point : S.points }); };
    const total = Math.round((part(record.explicitShift) + part(record.oppositionShift)) * 10) / 10 || part(record.net);
    // draft: at the end of the meter the arguments push but can't move it; say why your argument pulled back or
    // didn't move; and say that a rights pick answered the other side.
    const pushed = record.stopped && record.before === record.after;
    const mine = record.pulledBack && S.shiftMineBack ? S.shiftMineBack : pushed && S.shiftMinePushed ? S.shiftMinePushed : S.shiftMine;
    const opp = pushed && S.shiftOppPushed ? S.shiftOppPushed : S.shiftOpp;
    // draft: when only your card moved the council (2026-11-16, "I'd like for only my card to affect the mood"),
    // there is no total to add up, so the last sentence only says where the mood is now.
    const single = !record.oppositionShift && !record.answered && S.shiftOnly;
    const last = single
      ? (record.stopped ? fill(S.shiftOnlyStopped, { position: position(record.after) })
        : fill(record.net ? S.shiftOnly : S.shiftOnlyNone, { position: position(record.after) }))
      : record.stopped ? fill(S.shiftStopped, { amount: say(total), position: position(record.after) })
        : fill(record.net && total ? S.shiftNet : S.shiftNetNone, { amount: record.net && total ? say(total) : '', position: position(record.after) });
    return [
      record.explicitShift ? fill(mine, { amount: say(part(record.explicitShift)) })
        : record.atAsk && S.shiftMineAtAsk ? S.shiftMineAtAsk : S.shiftMineNone,
      record.oppositionShift ? fill(opp, { oppLabel, amount: say(part(record.oppositionShift)) }) : record.answered && S.shiftOppAnswered ? S.shiftOppAnswered : '',
      last
    ].filter(Boolean).join(' ');
  }

  // Numeric placeholders ({pos}, {edge}, {center}…) stay available for anyone who wants them back in the wording.
  function resolution(record) {
    const crisis = crisisById[record.crisisId];
    const vars = { enacted: record.enactedName, enactedPos: shown(record.enactedPos), lobby: crisis.lobby, center: shown(record.resolvedAt) };
    if (record.ask !== null) Object.assign(vars, { policy: policyAt(crisis, record.ask).name, pos: shown(record.ask), edge: shown(record.edge) });
    if (record.askSource === 'proposal') return fill(record.inWindow ? S.proposalIn : S.proposalOut, vars);
    if (record.askSource === 'lobby') return fill(record.inWindow ? S.lobbyIn : S.lobbyOut, vars);
    return fill(S.centerLine, Object.assign(vars, { policy: record.enactedName }));
  }

  // Which earlier argument put the ask out of reach (or moved the council here). '' when there is nothing to say.
  function attribution(record, state) {
    const k = record.attributionCrisis, kind = record.attributionKind;
    if (kind === null) return '';
    const crisis = crisisById[record.crisisId];
    const asked = record.ask === null ? '' : policyAt(crisis, record.ask).name, policy = record.enactedName;
    if (kind === 'outsideFromStart') return fill(S.attributionStart, { asked });
    if (kind === 'sinceStart') return fill(S.centerStart, { policy });
    const cited = state.ledger[k - 1], by = cardById[cited.cardId], title = crisisById[C.params.runOrder[(k - 1) % C.params.runOrder.length]].title;
    const tpl = kind === 'crossed' ? S.attribution : kind === 'moved' ? S.centerMoved : S.centerHeld;
    // draft: a pick that pulled the council back, and moved it that way, gets its own reason, not the one for its usual push.
    const back = cited.pulledBack && cited.after !== cited.before && Math.sign(cited.after - cited.before) === Math.sign(cited.explicitShift);
    return fill(tpl, { k, title, asked, policy, argument: by.argument, tail: back && S.answerPastBack ? S.answerPastBack : S.answerPast[by.premiseType] });
  }

  const offerResult = record => (!record.offer || record.accepted === null ? '' : record.accepted ? S.offerAccepted : S.offerDeclined);

  // Everything the result screen says after pick number i (0-based) in `state`, in display order.
  function reveal(state, i) {
    const record = state.ledger[i === undefined ? state.ledger.length - 1 : i];
    const crisis = crisisById[record.crisisId], card = cardById[record.cardId];
    const policy = policyAt(crisis, record.enactedPos), soc = opposition(crisis.id);
    return {
      heading: fill(S.crisisHeading, { n: record.n, total: C.params.runOrder.length, title: crisis.title }),
      argument: card.argument, label: label(card),
      opposition: card.key === 'SOC' ? null : { lead: S.revealOpposition, argument: soc.argument, label: label(soc) },
      answer: answer(record), shift: shift(record), resolution: resolution(record), attribution: attribution(record, state),
      immediateHeading: S.immediateHeading, immediate: immediate(policy),
      offer: !record.offer ? null : record.accepted === null ? 'pending' : record.accepted ? 'accepted' : 'declined',
      offerResult: offerResult(record),
      standing: state.standing.map(s => s.policy + ': ' + s.text),
      effects: effectsFor(record)
    };
  }

  const text = { fill, fmt, shown, amount, position, moved, immediate, label, answer, shift, resolution, attribution, offerResult, reveal };

  root.Engine = { replay, normalize, defaults, rungs, clamp, nearestRung, policyAt, cardsFor, parsePick, crisisById, cardById, ORDER_FOR,
    hand, opposition, effectsFor, text };
  root.sim = { run, compare, tests };
  if (typeof module !== 'undefined' && module.exports) module.exports = { Engine: root.Engine, sim: root.sim };
})(typeof window !== 'undefined' ? window : globalThis);
