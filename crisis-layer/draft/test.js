// Runs the draft's tests without a browser: `npm run test:draft` in crisis-layer/.
const assert = require('node:assert/strict');
globalThis.CONTENT = require('./content.json');
const { Engine, sim } = require('./engine.js');

// The general tax settles once per turn on gross earnings from every source.
assert.equal(Engine.communityTaxForTurn({ cropSales: 10, animalProductSales: 10 }, 5), 1);
assert.equal(Engine.communityTaxForTurn({ cropSales: 10 }, 5), 0);
assert.equal(Engine.communityTaxForTurn({ animalProductSales: 10 }, 5), 0);
const earned = { cropSales: 10, fruitSales: 15, animalProductSales: 15, honeySales: 12,
  waterSales: 8, marketIncome: 35, otherEarnings: 5 };
const unearnedCoins = { openingBalance: 300, loan: 50, cornCheck: 10, blightCheck: 9, waterDiscount: 4 };
assert.equal(Engine.communityTaxForTurn({ ...earned, ...unearnedCoins }, 5), 5);
assert.equal(Engine.communityTaxForTurn(unearnedCoins, 5), 0);
assert.equal(Engine.communityTaxForTurn(earned, 0), 0);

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

assert.deepEqual(passDroughtAt(90).effects, []);
assert.equal(eightUnitPrice, 8);
for (const [pos, coinsPerBatch, buyerPays] of [[60, 1, 7], [30, 1, 7], [0, 2, 6], [-30, 3, 5], [-60, 4, 4]]) {
  const { effects } = passDroughtAt(pos);
  const help = effects.find(e => e.type === 'waterHelp');
  assert.deepEqual(help, {
    type: 'waterHelp', coinsPerBatch, unitsPerBatch: 8, seasons: 4, excludeWaterSellers: true,
    ...(pos === 60 ? { lookbackSeasons: 4, salesBelow: 100, incomeSources: ['harvestSales'] } : {})
  });
  for (const sales of [99, 100, 150]) {
    const buyer = Engine.waterFundForFarm([{ unitsSold: 0, unitsBought: 8, cropSalesLastFourSeasons: sales }], effects);
    const bill = pos === 60 && sales >= 100 ? eightUnitPrice : buyerPays;
    assert.deepEqual(buyer, { tax: 0, discount: eightUnitPrice - bill }, 'Cash impact on buyer at ' + pos + ', crop sales ' + sales);
  }
  const seller = Engine.waterFundForFarm([{ unitsSold: 8, unitsBought: 8, cropSalesLastFourSeasons: 0 }], effects);
  assert.deepEqual(seller, { tax: effects.find(e => e.type === 'waterSalesTax').coinsPerBatch, discount: 0 });
}

const smallSales = passDroughtAt(60).effects;
// All deals this turn count together.
let previouslyDue = 0;
for (let units = 1; units <= 16; units++) {
  const seller = Engine.waterFundForFarm([{ unitsSold: units, unitsBought: 0, cropSalesLastFourSeasons: 0 }], smallSales);
  const buyer = Engine.waterFundForFarm([{ unitsSold: 0, unitsBought: units, cropSalesLastFourSeasons: 0 }], smallSales);
  const expectedNewCoin = units % 8 === 0 ? 1 : 0;
  assert.equal(seller.tax - previouslyDue, expectedNewCoin);
  assert.equal(buyer.discount, seller.tax);
  previouslyDue = seller.tax;
}
assert.deepEqual(Engine.waterFundForFarm([{ unitsSold: 8, unitsBought: 0, cropSalesLastFourSeasons: 0 }], []), { tax: 0, discount: 0 });
// Selling 3 then 5 within a turn gives a whole coin of tax. Selling in separate turns leaves each below a coin.
assert.equal(Engine.waterFundForFarm([{ unitsSold: 3 + 5, unitsBought: 0 }], smallSales).tax, 1);
assert.equal(Engine.waterFundForFarm([{ unitsSold: 3, unitsBought: 0 }, { unitsSold: 5, unitsBought: 0 }], smallSales).tax, 0);
// Count eligible purchases across seasons even if this farm also had a selling season and a richer season.
assert.deepEqual(Engine.waterFundForFarm([
  { unitsSold: 0, unitsBought: 4, cropSalesLastFourSeasons: 25 },
  { unitsSold: 8, unitsBought: 8, cropSalesLastFourSeasons: 25 },
  { unitsSold: 0, unitsBought: 8, cropSalesLastFourSeasons: 100 },
  { unitsSold: 0, unitsBought: 4, cropSalesLastFourSeasons: 99 }
], smallSales), { tax: 1, discount: 1 });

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
assert.deepEqual(voluntary.effects, []);
assert.deepEqual(voluntary.standing, []);

const example = blight.blightExample;
assert.deepEqual(example, { plotsPerFarm: 5, salePerPlot: 21, seedPerPlot: 9 });
const lostHarvest = example.plotsPerFarm * example.salePerPlot;
const replantCost = example.plotsPerFarm * example.seedPerPlot;
assert.equal(lostHarvest, 105);
assert.equal(replantCost, 45);
const healthyProfit = lostHarvest - replantCost;
// [position, profit tax rate, healthy player's tax, check to the hit player, plots that check can replant]
for (const [pos, pct, tax, check, replanted] of [[60, 5, 3, 9, 1], [30, 10, 6, 18, 2], [0, 20, 12, 36, 4], [-30, 30, 18, 54, 5], [-60, 50, 30, 90, 5]]) {
  const { effects, standing } = passBlightAt(pos);
  assert.deepEqual(effects, [{
    type: 'blightReliefFund', pct, seasons: 4, payer: 'healthyFarms', base: 'positiveCropProfit',
    recipients: 'blightHitFarms', distribution: 'oncePerOutbreak', cap: 'actualCropLoss', checkCoins: check, label: 'Blight relief fund'
  }]);
  assert.deepEqual(standing, [], 'A temporary relief fund left a standing rule at ' + pos);
  const effect = effects[0];
  assert.deepEqual(Engine.blightFundForFarm({ hit: false, profit: healthyProfit, lostValue: 0 }, effect), { tax, check: 0 });
  for (const profit of [0, -3]) {
    assert.deepEqual(Engine.blightFundForFarm({ hit: false, profit, lostValue: 0 }, effect), { tax: 0, check: 0 });
  }
  const hit = Engine.blightFundForFarm({ hit: true, profit: healthyProfit, lostValue: lostHarvest }, effect);
  assert.deepEqual(hit, { tax: 0, check });
  assert.equal(Math.min(example.plotsPerFarm, Math.floor(hit.check / example.seedPerPlot)), replanted);
  assert.deepEqual(Engine.blightFundForFarm({ hit: true, profit: 0, lostValue: 7 }, effect), { tax: 0, check: 7 });
  assert.deepEqual(Engine.blightFundForFarm({ hit: true, profit: 0, lostValue: 0 }, effect), { tax: 0, check: 0 });
}

// A 5% share reaches a whole coin at 20 coins of profit, even when the harvest came in small sales.
assert.equal(Engine.wholeCoinShare(19, 5, 100), 0);
assert.equal(Engine.wholeCoinShare(20, 5, 100), 1);
assert.equal(Engine.wholeCoinShare(-5, 5, 100), 0);
const smallBlightFund = passBlightAt(60).effects[0];
const blightTax = profit => Engine.blightFundForFarm({ hit: false, profit }, smallBlightFund).tax;
assert.equal(blightTax(10 + 10), 1);
assert.equal(blightTax(10) + blightTax(10), 0);
// Gross town earnings include water and animal goods; the blight tax uses only crop earnings after growing costs.
assert.equal(Engine.communityTaxForTurn({ cropSales: 21, waterSales: 8, animalProductSales: 11 }, 5), 2);
assert.equal(blightTax(21 - 9), 0);

const seedBoard = passBlightAt(-90);
assert.deepEqual(seedBoard.effects, [
  { type: 'cropChoiceLocked', duration: 'standing' },
  { type: 'boardHarvestShare', fraction: 0.2, distribution: 'byNeed', duration: 'standing' },
  { type: 'boardSuppliesSeed', duration: 'standing' }
]);
assert.equal(seedBoard.standing.length, 1);
console.log('PASS blight donations, relief amounts and replanting at five tax rates, and board control at the endpoint');

const rotation = ['Drought', 'Blight', 'Overproduction', 'Drought', 'Overproduction'];
assert.deepEqual(Object.keys(Engine.crisisById).sort(), [...new Set(rotation)].sort());
assert.deepEqual(CONTENT.params.runOrder, rotation);
assert.deepEqual(sim.run('OBJ', {}, rotation.length * 2).ledger.map(record => record.crisisId), [...rotation, ...rotation]);
assert.ok(CONTENT.cards.every(card => rotation.includes(card.crisis)));
console.log('PASS three active crises repeat in the five-meeting order');

const oversupply = Engine.crisisById.Overproduction;
assert.deepEqual(oversupply.policies.map(p => p.pos).sort((a, b) => b - a), positions);
checkCardTargets('Overproduction', ['D-SOC', 'B-OBJ'], { 'O-OBJ': 90, 'O-LIB-M': 60, 'O-PRO-M': -60, 'O-SOC': -90 });
assert.equal(Engine.cardById['O-LIB-M'].explicitShift, 11);

function passOversupplyAt(pos, choice = 'O-OBJ') {
  // The first two speakers pull in opposite directions so the council stays closest to this step.
  const state = Engine.replay(['D-SOC', 'B-OBJ', choice], { startCenter: pos, resolution: 'center', order: 'resolveThenShift' });
  const record = state.ledger[2];
  assert.equal(record.enactedPos, pos);
  return { state, reveal: Engine.text.reveal(state) };
}

const unrestricted = passOversupplyAt(90);
assert.equal(unrestricted.state.farmOwner, 'family');
assert.equal(unrestricted.reveal.offer, null);
assert.deepEqual(unrestricted.reveal.effects, []);
assert.equal(passOversupplyAt(60, 'O-LIB-M').reveal.answer, CONTENT.strings.answer.practical);
const cornExample = oversupply.cornFundExample;
assert.deepEqual(cornExample, { profit: 80, short: 4 });

// [spectrum position, tax rate, tax on an 80-coin profit, check for any farm]
for (const [pos, pct, tax, check] of [[60, 5, 4, 1], [30, 10, 8, 2], [0, 20, 16, 4], [-30, 30, 24, 6], [-60, 50, 40, 10]]) {
  const { state, reveal } = passOversupplyAt(pos);
  assert.equal(reveal.offer, null);
  assert.equal(state.farmOwner, 'family');
  assert.ok(!state.standing.some(rule => rule.crisisId === 'Overproduction'));
  assert.deepEqual(reveal.effects, [{
    type: 'cornProfitFund', pct, checkCoins: check, seasons: 1, base: 'positiveCornProfit',
    recipients: 'allFarms', distribution: 'equalPerFarm', label: 'Corn fund'
  }]);
  const effect = reveal.effects[0];
  assert.deepEqual(Engine.cornFundForFarm(cornExample.profit, effect), { tax, check, balance: 80 - tax + check });
  assert.deepEqual(Engine.cornFundForFarm(-cornExample.short, effect), { tax: 0, check, balance: -4 + check });
  assert.deepEqual(Engine.cornFundForFarm(0, effect), { tax: 0, check, balance: check });
}

// The fixed check is paid in full when the total tax for the fall is below one whole coin.
const halfTax = Engine.policyAt(oversupply, -60).effects[0];
assert.deepEqual(Engine.cornFundForFarm(1, halfTax), { tax: 0, check: 10, balance: 11 });

const openWindow = { startCenter: 0, halfWidth: 180, order: CONTENT.params.proposalOrder };
const takeoverPicks = ['D-SOC', 'B-SOC', 'O-SOC'];
const beforeTakeover = Engine.replay(takeoverPicks.slice(0, 2), openWindow);
assert.equal(beforeTakeover.farmOwner, 'family');
assert.deepEqual(beforeTakeover.standing.map(rule => rule.crisisId), ['Drought', 'Blight']);
const takeover = Engine.replay(takeoverPicks, openWindow);
assert.equal(takeover.farmOwner, 'town');
assert.deepEqual(takeover.ledger.map(record => record.farmOwner), ['family', 'family', 'town']);
assert.deepEqual(takeover.standing.filter(rule => rule.crisisId !== 'Overproduction'), beforeTakeover.standing);
assert.deepEqual(Engine.text.reveal(takeover).effects, [
  { type: 'transferFarmOwnership', owner: 'town', compensation: 0, duration: 'standing' },
  { type: 'cropChoiceLocked', duration: 'standing' },
  { type: 'collectiveHarvest', fraction: 1, salesDecidedBy: 'town', saleIncomeTo: 'town', distribution: 'byNeed', duration: 'standing' }
]);
assert.equal(sim.run('SOC', openWindow, 3).final.farmOwner, 'town');

// Other crises can change their own rules while the town still owns the farm.
const intervening = [...takeoverPicks, 'D-OBJ'];
const stillTown = Engine.replay(intervening, openWindow);
assert.equal(stillTown.farmOwner, 'town');
assert.ok(!stillTown.standing.some(rule => rule.crisisId === 'Drought'));
assert.ok(stillTown.standing.some(rule => rule.crisisId === 'Blight'));
const restored = Engine.replay([...intervening, 'O-OBJ'], openWindow);
assert.equal(restored.farmOwner, 'family');
assert.deepEqual(restored.standing.filter(rule => rule.crisisId !== 'Overproduction'),
  stillTown.standing.filter(rule => rule.crisisId !== 'Overproduction'));
for (const pick of ['O-LIB-M', 'O-LIB-M:accept', 'O-LIB-M:decline']) {
  // An old answer to the retired crop deal cannot delay a new corn fund or the return of family ownership.
  const state = Engine.replay([...intervening, pick], openWindow);
  assert.equal(state.farmOwner, 'family');
  assert.equal(Engine.text.reveal(state).offer, null);
  assert.deepEqual(Engine.text.reveal(state).effects, Engine.policyAt(oversupply, 60).effects);
}
for (const rules of ['strictest', 'pile']) {
  assert.equal(Engine.replay([...intervening, 'O-OBJ'], { ...openWindow, rules }).farmOwner, 'town');
}
console.log('PASS all seven oversupply steps, equal checks and standing collective ownership');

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
