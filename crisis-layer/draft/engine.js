// Simulator-only copy of ../engine.js, which the farm game loads and which stays unchanged. Three changes:
// the council's mood stops at the ends of the meter, and meetings keep coming (the crisis order repeats)
// until the player stops; and (2026-11-16) each argument pulls the council toward its own ask but never past
// it, and a rights pick answers the other side, so long games no longer all slide to the 60% town tax; and
// (2026-11-16) a crisis's newest decision replaces its earlier lasting rule, so crisis rules don't pile up. Copied on 2026-11-15; the main changes are marked "draft:", and a diff against
// ../engine.js shows every change. If ../engine.js changes, copy it again and redo them. tests() is the draft's own
// (2026-11-30), not the brief's: run it with `npm run test:draft` in crisis-layer/.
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
    let farmOwner = 'family';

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
      const townOwnsFarm = standing.some(rule => policyAt(crisisById[rule.crisisId], rule.pos).effects?.some(effect =>
        effect.type === 'transferFarmOwnership' && effect.duration === 'standing' && effect.owner === 'town'));
      farmOwner = townOwnsFarm ? 'town' : 'family';
      enacted.push({ crisisId: crisis.id, pos });

      ledger.push({
        n: i + 1, crisisId: crisis.id, cardId: card.id, persona: card.persona, premiseType: card.premiseType,
        explicitShift: own, oppositionShift: opp, net, moved: after - before, stopped: after !== pushed,   // draft: the moves that happened
        cardShift: card.explicitShift, pulledBack, atAsk, answered,   // draft: the card's own push, and why this meeting's differs
        rulesEnded: ended, rulesKept: kept, rulesPending: pending && mode !== 'pile',   // draft: earlier rules from this crisis that this decision ended or left
        before, after, ask, askSource, inWindow: ask === null ? null : ask === pos,
        enactedPos: pos, enactedName: policy.name, farmOwner,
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
      config: cfg, center, ledger, enacted, standing, farmOwner, tilesTaken, tilesSold,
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
        center: state.center, farmOwner: state.farmOwner, tilesTaken: state.tilesTaken, tilesSold: state.tilesSold,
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

  // draft: the draft's own tests (2026-11-30). ../engine.js keeps the brief's acceptance runs, but this draft has no LIB-P
  // card and a different meter, so the rows below pin the draft's results as they stood on that date. They catch a change
  // nobody meant; they are not the designer's numbers. When a change to content.json or this file is meant, check each
  // failing row's "now" line and copy it into the row. The checks after the rows hold whatever the numbers are, as long as
  // each card asks for a step on the meter or past its ends.
  // Run with `npm run test:draft` in crisis-layer/, or sim.tests() in the draft page's console.
  function tests() {
    const keep = shownExtreme;   // replay() sets the page's 0-100 meter to each run's ends; put it back afterwards
    try {
      const page = defaults('proposal');   // what the page plays: it votes after the mood moves
      if (C.params.proposalOrder) page.order = C.params.proposalOrder;
      const voteFirst = 'resolveThenShift', voteAfter = 'shiftThenResolve', long = 24;
      const repeat = (keys, n) => Array.from({ length: n }, (_, i) => keys[i % keys.length]);
      const plans = {
        swing: repeat(['SOC'], 8).concat(repeat(['OBJ'], 8)),   // all the way to control, then all the way back
        'swing twice': repeat(['SOC'], 8).concat(repeat(['OBJ'], 8), repeat(['SOC'], 8)),
        'recovery': repeat(['SOC'], 10).concat(repeat(['OBJ'], 14)),   // the mood recovers after a long swing toward control
        alternate: repeat(['SOC', 'OBJ'], long)
      };
      const plan = name => plans[name] || name;
      const describe = extra => Object.keys(extra).map(k => k + ' ' + extra[k]).join(', ') || 'page settings';
      // Lasting rules at the end, the step passed at each meeting, and the mood after each meeting.
      const show = r => 'rules ' + r.final.standing.length +
        ' · passed ' + r.final.policies.join(',') + ' · mood ' + r.ledger.map(x => x.after).join(',');
      let ok = true;

      // [settings on top of the page's, strategy, meetings, expected]
      [[{}, 'OBJ', 5, 'rules 0 · passed 90,90,90,90,90 · mood 60,70,80,90,90'],
       [{}, 'LIB-M', 5, 'rules 0 · passed 60,60,60,60,60 · mood 60,60,60,60,60'],
       [{}, 'PRO-M', 5, 'rules 0 · passed 0,0,0,-30,-30 · mood 38,26,14,2,-10'],
       [{}, 'SOC', 5, 'rules 0 · passed 0,0,-30,-30,-60 · mood 35,20,5,-10,-25'],
       [{ halfWidth: 180 }, 'SOC', 5, 'rules 3 · passed -90,-90,-90,-90,-90 · mood 35,20,5,-10,-25'],
       // Meetings keep coming: the order repeats, and the mood stops at the ends of the meter.
       [{}, 'OBJ', long, 'rules 0 · passed 90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90 · mood 60,70,80,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90,90'],
       [{}, 'SOC', long, 'rules 3 · passed 0,0,-30,-30,-60,-60,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90 · mood 35,20,5,-10,-25,-40,-55,-70,-85,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90,-90'],
       [{}, 'swing', 16, 'rules 0 · passed 0,0,-30,-30,-60,-60,-90,-90,-30,-30,0,0,0,30,30,30 · mood 35,20,5,-10,-25,-40,-55,-70,-60,-50,-40,-30,-20,-10,0,10'],
       [{}, 'recovery', long, 'rules 0 · passed 0,0,-30,-30,-60,-60,-90,-90,-90,-90,-60,-30,-30,-30,0,0,0,30,30,30,60,60,60,90 · mood 35,20,5,-10,-25,-40,-55,-70,-85,-90,-80,-70,-60,-50,-40,-30,-20,-10,0,10,20,30,40,50'],
       // The debug settings.
       [{ order: voteFirst }, 'LIB-M', 5, 'rules 0 · passed 60,60,60,60,60 · mood 60,60,60,60,60'],
       [{ resolution: 'lobby', order: voteFirst }, 'PRO-M', 5, 'rules 0 · passed 30,0,0,0,-30 · mood 38,26,14,2,-10'],
       [{ resolution: 'center', order: voteAfter }, 'PRO-M', 5, 'rules 0 · passed 30,30,0,0,0 · mood 38,26,14,2,-10'],
       // Ties: 15 is halfway between two steps and goes to the one nearer 0; 45 and 75 keep the step already passed.
       [{ resolution: 'center', order: voteAfter, startCenter: 5 }, 'OBJ', 5, 'rules 0 · passed 0,30,30,30,60 · mood 15,25,35,45,55'],
       [{ oppositionShift: -5 }, 'OBJ', 5, 'rules 0 · passed 90,90,90,90,90 · mood 60,70,80,90,90'],
       [{ oppositionShift: -5 }, 'LIB-M', 5, 'rules 0 · passed 60,60,60,60,60 · mood 55,55,55,55,55'],
       [{ oppositionShift: -5, answer: 'off' }, 'OBJ', 5, 'rules 0 · passed 90,90,90,90,90 · mood 55,60,65,70,75'],
       [{ pull: 'off' }, 'LIB-M', 5, 'rules 0 · passed 60,60,60,60,60 · mood 39,28,39,28,39'],
       [{ rules: 'strictest' }, 'swing', 16, 'rules 2 · passed 0,0,-30,-30,-60,-60,-90,-90,-30,-30,0,0,0,30,30,30 · mood 35,20,5,-10,-25,-40,-55,-70,-60,-50,-40,-30,-20,-10,0,10'],
       [{ rules: 'pile' }, 'swing', 16, 'rules 2 · passed 0,0,-30,-30,-60,-60,-90,-90,-30,-30,0,0,0,30,30,30 · mood 35,20,5,-10,-25,-40,-55,-70,-60,-50,-40,-30,-20,-10,0,10']
      ].forEach(([extra, strategy, meetings, expected]) => {
        const name = describe(extra) + ', ' + strategy + ', ' + meetings + ' meetings';
        let now;
        try { now = show(run(plan(strategy), Object.assign({}, page, extra), meetings)); } catch (e) { now = 'error: ' + e.message; }
        ok = ok && now === expected;
        console.log(now === expected ? 'PASS ' + name + ': ' + now : 'FAIL ' + name + '\n     now:      ' + now + '\n     expected: ' + expected);
      });

      // Check each meeting in long games with different voting windows and starting moods.
      const setups = [{}, { order: voteFirst }, { resolution: 'lobby', order: voteFirst }, { resolution: 'center', order: voteAfter },
        { oppositionShift: -5 }, { oppositionShift: -5, pull: 'off', answer: 'off' }, { rules: 'strictest' }, { rules: 'pile' },
        { halfWidth: 15 }, { halfWidth: 180 }, { extreme: 60 }, { extreme: 120 }, { startCenter: 150 },
        { startCenter: -150, order: voteFirst }];
      const strategies = cardsFor(C.params.runOrder[0]).map(c => c.key).concat(['swing twice', 'recovery', 'alternate']);
      const near = (a, b) => Math.abs(a - b) < 1e-9;
      const problems = [];
      setups.forEach(extra => strategies.forEach(strategy => {
        const fail = (n, why) => problems.push(describe(extra) + ', ' + strategy + (n ? ', meeting ' + n : '') + ': ' + why);
        let r;
        try { r = run(plan(strategy), Object.assign({}, page, extra), long); } catch (e) { fail(0, 'error: ' + e.message); return; }
        const cfg = r.config, E = cfg.extreme, steps = rungs(cfg), isStep = p => steps.some(q => near(p, q));
        const want = {}, strictest = {};   // the lasting rules each crisis should leave
        r.ledger.forEach(x => {
          const card = cardById[x.cardId], ask = card.conclusionPos, own = x.explicitShift, pos = x.enactedPos;
          const policy = policyAt(crisisById[x.crisisId], pos), waiting = x.offer && x.accepted === null;
          if (x.tilesLost || x.sold) fail(x.n, 'a crisis changed the number of plots on the farm');
          // The argument pushes by its own amount, or (the draft's pull) moves toward its ask by its push and stops there.
          const pullsToAsk = cfg.pull !== 'off' && Math.abs(ask) < E;
          const expected = pullsToAsk ? Math.sign(ask - x.before) * Math.min(Math.abs(card.explicitShift), Math.abs(ask - x.before)) : card.explicitShift;
          if (!near(own, expected)) fail(x.n, pullsToAsk ? 'the argument did not pull toward its ask by its push (' + x.before + ' by ' + own + ', ask ' + ask + ')' : 'the argument did not push by its own amount');
          // A rights pick answers the other side; on every other pick the other side pushes.
          const answered = cfg.answer !== 'off' && card.premiseType === 'moral_rights';
          if (x.oppositionShift !== (answered ? 0 : cfg.oppositionShift)) fail(x.n, answered ? 'a rights pick did not answer the other side' : 'the other side did not push');
          // The mood starts and ends on the meter, and moves by both pushes, stopping only at the ends.
          if (x.before < -E || x.before > E || x.after < -E || x.after > E) fail(x.n, 'the mood left the meter (' + x.before + ' to ' + x.after + ')');
          if (!near(x.after, Math.max(-E, Math.min(E, x.before + own + x.oppositionShift)))) fail(x.n, 'the mood did not move by the two pushes (' + x.before + ' to ' + x.after + ')');
          // The council passes a step: by the center rule the one nearest its mood; otherwise the step in its window nearest
          // what was asked, or a step just outside a window too narrow to hold one.
          if (!isStep(pos)) fail(x.n, 'passed ' + pos + ', which is not a step on the meter');
          if (x.ask === null) {
            if (steps.some(p => Math.abs(p - x.resolvedAt) < Math.abs(pos - x.resolvedAt) - 1e-9)) fail(x.n, 'passed ' + pos + ', not the step nearest the mood');
          } else {
            const inside = steps.filter(p => p > x.windowLow - 1e-9 && p < x.windowHigh + 1e-9);
            const beside = [Math.max(...steps.filter(p => p < x.windowLow)), Math.min(...steps.filter(p => p > x.windowHigh))];
            if (!(inside.length ? inside : beside).some(p => near(p, pos))) fail(x.n, 'passed ' + pos + ', outside the window ' + x.windowLow + ' to ' + x.windowHigh);
            else if (inside.some(p => Math.abs(p - x.ask) < Math.abs(pos - x.ask) - 1e-9)) fail(x.n, 'passed ' + pos + ', but a step in the window is nearer the ask ' + x.ask);
          }
          // Lasting rules: by default a crisis keeps the rule of its newest decision, or none if that decision has none;
          // 'strictest' keeps the strictest rule it has passed; 'pile' keeps every rule passed. A waiting deal changes nothing.
          const id = x.crisisId, had = want[id] || [];
          const binds = !!policy.drag && policy.drag !== 'None' && (!policy.offer || x.accepted === true);
          if (cfg.rules === 'pile') want[id] = binds && had.indexOf(pos) < 0 ? had.concat([pos]) : had;
          else if (waiting) want[id] = had;
          else if (cfg.rules !== 'strictest') want[id] = binds ? [policy.drag] : [];
          else if (binds && !(strictest[id] <= pos)) { strictest[id] = pos; want[id] = [policy.drag]; }
          else want[id] = had;
        });
        const standing = replay(r.picks, cfg).standing;
        Object.keys(want).forEach(id => {
          const got = standing.filter(s => s.crisisId === id).map(s => cfg.rules === 'pile' ? s.pos : s.text).sort().join(' | ');
          const exp = want[id].slice().sort().join(' | ');
          if (got !== exp) fail(0, id + ' left the wrong lasting rules: ' + (got || 'none') + '; expected ' + (exp || 'none'));
        });
      }));
      problems.slice(0, 10).forEach(p => console.log('FAIL ' + p));
      if (problems.length > 10) console.log('     …and ' + (problems.length - 10) + ' more');
      ok = ok && !problems.length;
      console.log((problems.length ? 'FAIL ' : 'PASS ') + 'checks on ' + setups.length * strategies.length + ' runs of ' + long + ' meetings: ' +
        'how each argument and the other side move the mood, the ends of the meter, what the council passes, ' +
        'and which lasting rules stand');
      console.log(ok ? 'sim.tests(): all draft tests pass' : 'sim.tests(): FAILED');
      return ok;
    } finally {
      shownExtreme = keep;
    }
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

  // Round the share after adding up all qualifying amounts for the settlement.
  function wholeCoinShare(total, rate, per) {
    return Math.floor(Math.max(0, total) * rate / per);
  }

  // Each source is a separate subtotal of gross earnings from the completed turn.
  const earnedSources = ['cropSales', 'fruitSales', 'animalProductSales', 'honeySales', 'waterSales', 'marketIncome', 'otherEarnings'];
  function communityTaxForTurn(earnings, rate) {
    const gross = earnedSources.reduce((sum, source) => sum + (earnings[source] ?? 0), 0);
    return wholeCoinShare(gross, rate, 100);
  }

  function waterFundForFarm(seasons, effects) {
    const taxRule = effects.find(e => e.type === 'waterSalesTax');
    const help = effects.find(e => e.type === 'waterHelp');
    let tax = 0, eligibleBought = 0;
    for (const season of seasons) {
      if (taxRule) tax += wholeCoinShare(season.unitsSold, taxRule.coinsPerBatch, taxRule.unitsPerBatch);
      if (help && season.unitsSold === 0 &&
          (help.salesBelow === undefined || season.cropSalesLastFourSeasons < help.salesBelow)) {
        eligibleBought += season.unitsBought;
      }
    }
    return {
      tax,
      discount: help ? wholeCoinShare(eligibleBought, help.coinsPerBatch, help.unitsPerBatch) : 0
    };
  }

  // A hit generates one check at the outbreak. A healthy farm owes tax on this turn's crop profit.
  function blightFundForFarm({ hit, profit, lostValue }, effect) {
    if (hit) return { tax: 0, check: Math.min(effect.checkCoins, Math.max(0, lostValue)) };
    return { tax: wholeCoinShare(profit, effect.pct, 100), check: 0 };
  }

  function cornFundForFarm(profit, effect) {
    const tax = wholeCoinShare(profit, effect.pct, 100);
    const check = effect.checkCoins;
    return { tax, check, balance: profit - tax + check };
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
    hand, opposition, effectsFor, wholeCoinShare, communityTaxForTurn, waterFundForFarm, blightFundForFarm, cornFundForFarm, text };
  root.sim = { run, compare, tests };
  if (typeof module !== 'undefined' && module.exports) module.exports = { Engine: root.Engine, sim: root.sim };
})(typeof window !== 'undefined' ? window : globalThis);
