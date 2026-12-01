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
const cardTargets = Engine.hand('Drought', 0).map(card => {
  const vote = Engine.replay([card.id], { startCenter: 0, halfWidth: 90, order: 'resolveThenShift' });
  return [card.id, vote.ledger[0].enactedPos];
});
assert.deepEqual(Object.fromEntries(cardTargets), { 'D-OBJ': 90, 'D-LIB-M': 60, 'D-PRO-M': -30, 'D-SOC': -90 });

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

process.exit(sim.tests() ? 0 : 1);
