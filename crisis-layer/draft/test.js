// Runs the draft's tests without a browser: `npm run test:draft` in crisis-layer/.
const assert = require('node:assert/strict');
globalThis.CONTENT = require('./content.json');
const { Engine, sim } = require('./engine.js');

// A one-step voting window lets us inspect the actual result and lasting rules at each position.
// [position, seller's tax per eight units, seller's net receipts for eight units]
const waterTaxes = [[90, 0, 8], [60, 1, 7], [30, 2, 6], [0, 3, 5], [-30, 4, 4], [-60, 6, 2]];
const positions = waterTaxes.map(([pos]) => pos).concat(-90);
const drought = Engine.crisisById.Drought;
assert.deepEqual(drought.policies.map(p => p.pos).sort((a, b) => b - a), positions);
assert.deepEqual(drought.waterMarket, {
  wellCost: 180, unitsPerLevelPerSeason: 30, deliveredPricePerUnit: 1,
  unitsPerRegularPlot: 1, unitsPerThirstyPlot: 2
});
const eightUnitPrice = 8 * drought.waterMarket.deliveredPricePerUnit;

function passDroughtAt(pos) {
  const state = Engine.replay(['D-OBJ'], { startCenter: pos, halfWidth: 0, order: 'resolveThenShift' });
  assert.equal(state.ledger[0].enactedPos, pos);
  return Engine.text.reveal(state);
}

// With the whole spectrum open, each card should enact the policy its speaker asks for.
function checkCardTargets(crisisId, previousPicks, expected) {
  const cardTargets = Engine.hand(crisisId, previousPicks.length).map(card => {
    const vote = Engine.replay([...previousPicks, card.id], { startCenter: 0, halfWidth: 180, order: 'resolveThenShift' });
    return [card.id, vote.ledger[previousPicks.length].enactedPos];
  });
  assert.deepEqual(Object.fromEntries(cardTargets), expected);
}
checkCardTargets('Drought', [], { 'D-OBJ': 90, 'D-LIB-M': 60, 'D-PRO-M': -30, 'D-SOC': -90 });

for (const [pos, coinsPerBatch, sellerKeeps] of waterTaxes) {
  const { effects, standing } = passDroughtAt(pos);
  const taxes = effects.filter(e => e.type === 'waterSalesTax');
  assert.deepEqual(taxes, coinsPerBatch ? [{
    type: 'waterSalesTax', coinsPerBatch, unitsPerBatch: 8, seasons: 4, label: 'Water sales tax'
  }] : [], 'Seller tax at ' + pos);
  const sellerTax = taxes.length ? taxes[0].coinsPerBatch * 8 / taxes[0].unitsPerBatch : 0;
  assert.equal(eightUnitPrice - sellerTax, sellerKeeps, 'Receipts for eight units sold at ' + pos);
  assert.deepEqual(standing, [], 'A private-well policy left a standing rule at ' + pos);
  assert.ok(effects.every(e => e.duration !== 'standing' && e.type !== 'transferWellOwnership' &&
    !(e.type === 'lockAction' && ['tradeWater', 'drillWell'].includes(e.action)) &&
    !(e.type === 'sealBuilding' && e.building === 'well')), 'Wells must stay private and open to trade at ' + pos);
}

const voucher = {
  type: 'waterVoucher', coins: 1, seasons: 4, maxUnitsPerFarmPerSeason: 1,
  lookbackSeasons: 4, salesBelow: 100, incomeSources: ['harvestSales'],
  priority: 'lowestSalesFirst', funding: 'waterSalesTax', excludeWaterSellers: true
};
assert.deepEqual(passDroughtAt(90).effects, []);
assert.equal(eightUnitPrice, 8);
assert.equal(globalThis.CONTENT.waste.shareLost, 0.25);
for (const [pos, expectedVouchers] of [[60, 3], [30, 6]]) {
  const { effects } = passDroughtAt(pos);
  const aid = effects.filter(e => e.type !== 'waterSalesTax');
  assert.deepEqual(aid, [voucher], 'The two voucher policies must use the same eligibility, priority and benefit');
  const tax = effects.find(e => e.type === 'waterSalesTax');
  const collected = 32 / tax.unitsPerBatch * tax.coinsPerBatch;
  const fund = collected * (1 - globalThis.CONTENT.waste.shareLost);
  assert.equal(Math.floor(fund / aid[0].coins), expectedVouchers, 'Vouchers funded by 32 units sold at ' + pos);
  assert.equal(eightUnitPrice - aid[0].coins, 7, 'Eight-unit bill for a grower receiving a voucher');
}

for (const [pos, coinsPerBatch, buyerPays] of [[0, 2, 6], [-30, 3, 5], [-60, 4, 4]]) {
  const aid = passDroughtAt(pos).effects.filter(e => e.type !== 'waterSalesTax');
  assert.deepEqual(aid, [{
    type: 'waterHelp', coinsPerBatch, unitsPerBatch: 8, seasons: 4, excludeWaterSellers: true
  }], 'Rebate for buyers who do not sell water at ' + pos);
  const rebate = 8 / aid[0].unitsPerBatch * aid[0].coinsPerBatch;
  assert.equal(eightUnitPrice - rebate, buyerPays, 'Eight-unit bill after rebate at ' + pos);
}

const nationalized = passDroughtAt(-90);
const transfers = nationalized.effects.filter(e => e.type === 'transferWellOwnership');
assert.deepEqual(transfers.map(e => [e.owner, e.compensation, e.duration]), [['board', 0, 'standing']]);
assert.ok(nationalized.effects.some(e => e.type === 'lockAction' && e.action === 'tradeWater' && e.duration === 'standing'));
assert.ok(!nationalized.effects.some(e => e.type === 'waterSalesTax'));
assert.equal(nationalized.standing.length, 1);
console.log('PASS drought taxes and private well sales at six positions, and uncompensated nationalization at the control endpoint');

const blight = Engine.crisisById.Blight;
assert.deepEqual(blight.policies.map(p => p.pos).sort((a, b) => b - a), positions);
assert.equal(blight.replantDelaySeasons, 0);
checkCardTargets('Blight', ['D-OBJ'], { 'B-OBJ': 90, 'B-LIB-M': 60, 'B-PRO-M': -60, 'B-SOC': -90 });

function passBlightAt(pos) {
  // The first drought pick shifts the center by at most ten points, so the same 30-point step is nearest at blight.
  const state = Engine.replay(['D-OBJ', 'B-OBJ'], { startCenter: pos, resolution: 'center', order: 'resolveThenShift' });
  const record = state.ledger[1];
  assert.equal(record.crisisId, 'Blight');
  assert.equal(record.enactedPos, pos);
  return { effects: Engine.effectsFor(record), standing: state.standing.filter(rule => rule.crisisId === 'Blight') };
}

const voluntary = passBlightAt(90);
assert.deepEqual(voluntary.effects, [{ type: 'damages', on: 'spreadBlight', per: 'actualCropLoss', duration: 'standing' }]);
assert.equal(voluntary.standing.length, 1);

const example = blight.blightExample;
assert.deepEqual(example, { healthyFarms: 4, hitFarms: 1, plotsPerFarm: 5, salePerPlot: 21, seedPerPlot: 9 });
const lostHarvest = example.plotsPerFarm * example.salePerPlot;
const replantCost = example.plotsPerFarm * example.seedPerPlot;
assert.equal(lostHarvest, 105);
assert.equal(replantCost, 45);
const healthyProfit = lostHarvest - replantCost;
// [position, share of healthy profits, payout to the affected farm, plots it can replant from the payout]
for (const [pos, pct, payout, replanted] of [[60, 5, 9, 1], [30, 10, 18, 2], [0, 20, 36, 4], [-30, 30, 54, 5], [-60, 50, 90, 5]]) {
  const { effects, standing } = passBlightAt(pos);
  assert.deepEqual(effects, [{
    type: 'blightReliefFund', pct, seasons: 4, payer: 'healthyFarms', base: 'positiveCropProfit',
    recipients: 'blightHitFarms', distribution: 'byCropLoss', cap: 'actualCropLoss', label: 'Blight relief fund'
  }]);
  assert.deepEqual(standing, [], 'A temporary relief fund left a standing rule at ' + pos);
  const collected = example.healthyFarms * healthyProfit * effects[0].pct / 100;
  const available = collected * (1 - globalThis.CONTENT.waste.shareLost);
  const reliefPerFarm = Math.min(lostHarvest, available / example.hitFarms);
  assert.equal(reliefPerFarm, payout);
  assert.equal(Math.min(example.plotsPerFarm, Math.floor(reliefPerFarm / example.seedPerPlot)), replanted);
}

const seedBoard = passBlightAt(-90);
assert.deepEqual(seedBoard.effects, [
  { type: 'cropChoiceLocked', duration: 'standing' },
  { type: 'boardHarvestShare', fraction: 0.2, distribution: 'byNeed', duration: 'standing' },
  { type: 'boardSuppliesSeed', duration: 'standing' }
]);
assert.equal(seedBoard.standing.length, 1);
console.log('PASS blight donations, relief amounts and replanting at five tax rates, and board control at the endpoint');

const rotation = ['Drought', 'Blight', 'Overproduction', 'Drought', 'Price crash', 'Overproduction'];
assert.deepEqual(Object.keys(Engine.crisisById).sort(), [...new Set(rotation)].sort());
assert.deepEqual(CONTENT.params.runOrder, rotation);
assert.deepEqual(sim.run('OBJ', {}, rotation.length * 2).ledger.map(record => record.crisisId), [...rotation, ...rotation]);
assert.ok(CONTENT.cards.every(card => rotation.includes(card.crisis)));
console.log('PASS four active crises repeat in the six-meeting order');

// The overproduction deal involves crops and only takes effect if the farmer agrees.
for (const [choice, result] of [['O-OBJ', 'pending'], ['O-OBJ:decline', 'declined'], ['O-OBJ:accept', 'accepted']]) {
  const state = Engine.replay(['D-SOC', 'B-OBJ', choice], { startCenter: 60, resolution: 'center', order: 'resolveThenShift' });
  const record = state.ledger[2];
  const reveal = Engine.text.reveal(state);
  assert.equal(record.enactedPos, 60);
  assert.equal(reveal.offer, result);
  const deal = Engine.policyAt(Engine.crisisById.Overproduction, 60);
  assert.deepEqual(reveal.effects, result === 'accepted' ? deal.effects : []);
  assert.equal(state.standing.some(rule => rule.crisisId === 'Overproduction'), result === 'accepted');
  assert.equal(state.tilesRemaining, CONTENT.params.farmTiles);
}

// Two towns make the same picks except at blight. Their next drought vote sees the different council moods.
const pageSettings = { order: globalThis.CONTENT.params.proposalOrder };
const firstDrought = Engine.replay(['D-OBJ'], pageSettings);
for (const [blightPick, mood, reachableDrought, nextMood, nextDrought] of [
  ['B-PRO-M', 48, 60, 33, 60],
  ['B-OBJ', 70, 90, 55, 90]
]) {
  const picks = ['D-OBJ', blightPick];
  const afterBlight = Engine.replay(picks, pageSettings);
  assert.equal(afterBlight.center, mood);
  assert.equal(Engine.clamp(90, afterBlight.center, afterBlight.config), reachableDrought);
  assert.deepEqual(afterBlight.ledger[0], firstDrought.ledger[0]);
  assert.deepEqual(afterBlight.enacted.filter(p => p.crisisId === 'Drought'), firstDrought.enacted);
  assert.deepEqual(afterBlight.standing.filter(rule => rule.crisisId === 'Drought'), firstDrought.standing);
  const blightRecord = afterBlight.ledger[1];
  assert.equal(blightRecord.crisisId, 'Blight');
  assert.deepEqual(Engine.text.reveal(afterBlight).effects, Engine.policyAt(blight, blightRecord.enactedPos).effects);

  const nextMeeting = Engine.replay([...picks, 'O-SOC', 'D-OBJ'], pageSettings);
  const nextDroughtRecord = nextMeeting.ledger[3];
  assert.equal(nextMeeting.ledger[2].before, afterBlight.center);
  assert.equal(nextDroughtRecord.before, nextMood);
  assert.deepEqual(nextMeeting.enacted.filter(p => p.crisisId === 'Drought'), [
    { crisisId: 'Drought', pos: 90 }, { crisisId: 'Drought', pos: nextDrought }
  ]);
}
console.log('PASS blight shifts the window for a future drought vote while its earlier outcome stays in force');

process.exit(sim.tests() ? 0 : 1);
