# Integrating the crisis layer into the farm game

This folder is the crisis layer: the council debates, the Overton window, and the policy text. It has no farm in it. This document is the contract for wiring it into the farm game.

Three files cross over. Nothing else in this folder is needed by the farm game.

| File | What it is | How the farm game uses it |
|---|---|---|
| `content.json` | Every crisis, policy, argument, number and sentence | Load it as data. Never retype its contents |
| `engine.js` | The rules: how a pick moves the council and which policy passes | Call it. Or port it line by line and run `test.js` against the port |
| `test.js` | The acceptance tests from the design workbook | `npm test` must pass after any change to either file |

`index.html` is the prototype's screen. It calls the same engine functions the farm game will, so it doubles as a reference for what to show and when.

<a id="pending-migration-from-the-seven-step-simulator"></a>

## The seven-step farm campaign

The draft has three crises. Its five meetings are drought, crop disease, too much of one crop, drought, and too much of one crop, in that order. The playable farm repeats this rotation twice, every four years from year 2 through year 38. The ninth meeting is drought in year 34 and the tenth is corn in year 38. Land and market-crash meetings belong to earlier saved campaigns. See the [farm migration plan](../docs/crisis-simulator-migration-plan.md) for the implementation steps and playtests.

Use the four authored arguments at every meeting, including repeat droughts and oversupply meetings. Carry each speaker’s proposal, moral reason and result text together. This keeps Friedman’s reason for a small tax, Warren’s objection to the gap between farms, Marx’s choice to put town needs first and Rand’s defense of the owner’s own interests recognizable in the hand, results and report. [Draft cards](draft/content.json) · [Character standards](draft/GLOSSARY.md#what-the-player-chooses)

Across all three crises, Rand asks for 100, Friedman for 83, Warren for 17 and Marx for 0 on the displayed meter. Warren’s proposal at 17 taxes half of the farm’s water sales in drought, half of a healthy farm’s crop profit in blight, or half of its corn profit during oversupply. Apply the rate at the step the council actually passes.

### One council mood for every crisis

Carry the same council mood into every meeting. Moving toward statism in a blight debate shifts the range of policies the council will accept in all three crises. Movement toward freedom works the same way. For example, a blight argument can put a stricter water tax within reach. Enact a water policy only when drought actually comes up for a vote. At the blight meeting, apply the enacted blight effects. Existing drought rules continue on their own terms, including their expiry dates. Save the shared mood through the existing picks and replay logic.

When porting the draft, use the mood to set the council’s voting window. Omit the separate town tax and the automatic town rules and services tied to mood thresholds, including planting permits, fire brigade, school and family help. Every tax on the farm’s End Turn receipt should trace back to an enacted crisis policy.

### Open a crisis turn before farm work

1. Settle the previous season at End Turn using the rules that were in force during that season. Save its receipt and advance the calendar.
2. If a crisis is due in the new season, apply its opening event and hold the council vote before the player can plant, harvest, buy, sell or end the turn. Save the pending meeting so reloading returns the player to the vote.
3. Apply the policy the council passes and let the player work. The new rule covers eligible activity from the first action of this turn. Count this season as the first of any fixed duration.
4. At this season’s End Turn, settle the new policy on this season’s transactions. A four-season policy covers this End Turn and the next three. A one-fall corn tax settles at this fall’s End Turn.

For example, a farmer sells 8 units of water in spring under free trade and pays 0 coins at spring End Turn. Summer opens with a drought vote that passes the 1-in-8 water tax. Selling 8 units in summer costs 1 coin at summer End Turn.

### Collect crisis taxes at End Turn

Each policy settles from the player's own farm records. The story can mention neighbors and a town fund. Payouts need no roster, fund balance, or cost for running the fund. Show the coins the player pays and receives.

If the town already owns the player's farm, post water trades, relief payments and taxes to the town-run farm's account. The family has no personal charge or check for that farm.

Credit sales at their full value and record each sale once in the season it was earned. At **End Turn**, charge only the crisis taxes active for that season. If none apply, the farm owes zero tax. Keep relief checks and water-bill discounts separate from the taxable sales or profit on the receipt.

Use the departing season's rates. Each tax has its own base. The water seller tax uses water sales. Blight uses a healthy farm's positive crop profit. Oversupply uses positive corn profit. For profit, match seed, water and other growing costs to the crop sold in that season, even if the player bought the seed earlier. Total each base across all the season's sales, apply its rate once, and round down to whole coins. Drop each tax's leftover fraction at season close. For example, with a 5% blight tax, two sales with 10 coins of crop profit each in one season make a 1-coin bill. The same sales in separate seasons each make a 0-coin bill.

Save the season's running totals with the farm. At End Turn, apply the taxes once, record any amount the player cannot pay as owed, and reset the totals together with the move to the next turn. This lets a mid-season reload preserve the earnings and a retried season close preserve the payment.

### Drought

Use the [draft drought policies and water prices](draft/content.json) when porting the simulator to the farm. A well costs **180 coins** to dig. A player can build one in the first season with zero plots and zero harvests. Each finished well level supplies **30 units per season**. One unit waters one regular plot. A crop specifically marked as needing extra water needs two units per plot. Set that amount per crop when migrating.

Reserve water used on the player's plots and sell any spare units for which there is demand. Water costs **1 coin per unit, delivery included**. Pay the seller 1 coin for each unit sold at the time of the sale. At End Turn charge the seller tax once on those sales. Water used on the owner's land and crop sales are outside its tax base. A water-only business can sell all 30 units, including outside a drought. At full demand and with no water tax or other costs, that brings in 30 coins per season and pays back the 180 coins in six seasons.

For each of the four seasons, add up the units the player sold that season. At End Turn, multiply the total by the policy's coins per eight units and divide by eight. Round down to get the seller's tax for that season. For example, at 83 selling three units and then five in one season costs 1 coin in tax.

For the buyer's discount, keep a separate count of eligible units bought over the policy's four seasons. Check eligibility at End Turn. Selling any water that season makes that season's purchases ineligible. At 83, a buyer qualifies if their own crop sales in the four preceding seasons totaled less than 100 coins. At 67, 50, 33 and 17, a buyer who sold no water qualifies at any income.

To find the credit earned so far, multiply all eligible units by the promised discount per eight units, divide by eight, and round down. Apply any new whole coins to the water bill. Carry the remaining progress toward the next coin until the policy ends. For example, at 67 a player who buys four units, sells water the next season, and buys four more units in a later eligible season still gets 1 coin off the two eligible bills together. The seller receives the full price before paying the water sales tax.

| Meter | You sell 8 units | You buy 8 units and sell none |
|---|---|---|
| 100 | Pay 0 coins and keep 8. | Pay 8 coins. |
| 83 | Pay 1 coin and keep 7. | Below 100 coins in crop sales, you pay 7 and the fund pays 1. Otherwise you pay 8. |
| 67 | Pay 1 coin and keep 7. | Pay 7 coins at any crop income. The fund pays 1. |
| 50 | Pay 2 coins and keep 6. | Pay 6 coins. The fund pays 2. |
| 33 | Pay 3 coins and keep 5. | Pay 5 coins. The fund pays 3. |
| 17 | Pay 4 coins and keep 4. | Pay 4 coins. The fund pays 4. |
| 0 | The council takes your well for 0 coins and ends private sales. | Your water ration is free and keeps about 2 of 5 thirsty crops alive. Those crops sell for half price. |

When a later vote ends public ownership, return the wells to the owners of their sites, including wells built during the takeover. Resume private sales under the new policy.

### Crop disease

Decide whether blight hits the player's crop **before the player chooses an argument**. Save this outcome and the sale value of the player's own lost crop with the outbreak. If it hits, remove the affected plants from their plots once. They yield zero harvest. The land and soil improvements stay, and the player can replant in the next normal planting season with **zero extra seasons of waiting**. If the player's crop stays healthy, the story can say that a neighbor lost crops.

For a healthy player, charge the blight tax at each of the four End Turns covered by the policy. Add up the season's crop sales and subtract what it cost to grow the crops sold. Tax any profit left at the policy's `pct`. A season that breaks even or loses money owes zero blight tax.

If blight hit the player's crop, the player pays zero into that outbreak's fund. As soon as the fund passes, pay one check equal to the smaller of its `checkCoins` and the saved value of the lost crop. Save the payment with the outbreak so a reload or another harvest cannot issue a second check. The player chooses whether to buy seed or cover another bill. For example, a check of up to 90 coins pays just 21 coins if the player lost one tomato plot worth 21.

Check the two possible outcomes using the same five tomato plots. In one season, healthy tomatoes sell for 105 coins and cost 45 coins in seed, leaving 60 coins of profit. If blight kills the tomato plants on all five plots, the loss is 105 coins and all five plots are available for replanting in tomato season. Fresh seed costs 9 coins per plot, or 45 coins for all five.

| Meter | Tax on crop profit | You pay if healthy | You receive if hit | Plots you can replant with the check |
|---|---|---|---|---|
| 100 | 0% | 0 | 0 | 0 from the town. Help from neighbors is voluntary. |
| 83 | 5% | 3 | 9 | 1 |
| 67 | 10% | 6 | 18 | 2 |
| 50 | 20% | 12 | 36 | 4 |
| 33 | 30% | 18 | 54 | All 5, with 9 coins left |
| 17 | 50% | 30 | 90 | All 5, with 45 coins left |
| 0 | The board takes produce | One fifth of the healthy harvest, worth 21 coins | 0 coins. The board assigns food and seed by need. | The board chooses the crop and how much seed to supply. |

At 0, the board supplies the seed and controls planting. Preserve the harvest that actually grew and transfer one basket in five to the board. If a later blight vote ends this rule, restore farm choice and end the board's harvest share.

### Too much of one crop

Oversupply drops the price of corn by a quarter for one fall. In the example, a basket that sold for 4 coins sells for 3, while the rent stays the same. Families can sell their whole harvest at every private-ownership step.

Settle the player's corn tax and check once at the fall End Turn. Start with the player's fall corn sales and subtract the costs of growing the corn sold, including seed, water and its share of fixed bills such as rent. Apply the whole-coin rule to the tax on any profit left before the check arrives. A player who breaks even or loses money pays zero corn tax.

Each policy sets a tax rate and a fixed check in coins (`pct` and `checkCoins`). In the story, the town uses the corn tax to send the same check to every farm, including farms that paid in. The game only needs the player's corn profit and those two policy values. The check is independent of the number of neighbors, their harvests, and the cost of running the fund. Record settlement once so a reload preserves the same balance.

| Meter | Tax on corn profit | Check your farm gets |
|---|---:|---:|
| 100 | 0% | 0 coins |
| 83 | 5% | 1 coin |
| 67 | 10% | 2 coins |
| 50 | 20% | 4 coins |
| 33 | 30% | 6 coins |
| 17 | 50% | 10 coins |

At 50, a player who made 80 coins of corn profit pays 16 coins, receives 4 and finishes with 68. If their corn sales left them 4 coins short instead, they pay zero and the same 4-coin check covers the shortfall. At 100, the family decides whether and how to help a neighbor.

At 0, record the town as the owner of every farm, with zero payment to the families. Keep the fields in production. The council directs planting, takes the harvest, distributes food by need and receives the coins from crop sales. Use the standing ownership rule across subsequent meetings. When a later oversupply decision ends the takeover, return each farm to its family and apply the other crisis rules still in force.

## 1. The shape of a crisis

1. The farm game decides a crisis fires (drought, blight, price crash, eminent domain, overproduction). The order in the prototype is fixed in `params.runOrder`. What We Sow keeps that order, fires one every four years, and picks the season from farm state (end of §4).
2. The player reads the crisis description and the hand of arguments, and picks one.
3. The engine works out which policy passes and how far the council's mood moved.
4. The farm game shows the result text, applies the policy's effects, and records any standing rule.
5. If the policy is an offer, the player accepts or declines before the game continues. Declining applies nothing.

## 2. Calling the engine

Load `content.json` into a global named `CONTENT` before loading `engine.js`. In Node:

```js
globalThis.CONTENT = require('./content.json');
const { Engine } = require('./engine.js');
```

In a page, `content.js` (generated from `content.json`, see the README) sets `window.CONTENT`, and `engine.js` sets `window.Engine`.

The engine keeps no state. The whole run is an array of picks, and every call replays it from the start. The farm game keeps that array in its save file.

```js
let picks = [];                                  // one entry per crisis played, in order

// When a crisis fires: the cards to show, in display order.
const hand = Engine.hand(crisisId, picks.length);   // five cards; show card.argument only

// When the player picks one:
picks.push(card.id);
let state = Engine.replay(picks);               // config optional; see §5
const record = state.ledger[state.ledger.length - 1];
const text = Engine.text.reveal(state);         // every sentence for the result screen, §3
let effects = Engine.effectsFor(record);        // what to apply to the farm, §4

// If text.offer === 'pending', ask the player, then store the answer on the pick:
picks[picks.length - 1] = card.id + ':accept';  // or ':decline'
state = Engine.replay(picks);
effects = Engine.effectsFor(state.ledger[state.ledger.length - 1]);
```

`Engine.replay` throws if a pick is not a card for that crisis. It never throws otherwise.

### What comes back

`state`:

| Field | Meaning |
|---|---|
| `center` | The council's mood after the last pick, on a −100…+100 scale (+ is freedom) |
| `ledger` | One record per crisis played, below |
| `standing` | Rules still in force: `{ crisisId, pos, policy, text }`. A repeated policy adds one entry, not two. The engine never rewords or removes an entry; What We Sow shapes the list on the game side before showing it (§3) |
| `tilesTaken`, `tilesSold`, `tilesRemaining` | The prototype's stand-in for farm damage. The farm game applies the effects instead and can ignore these |
| `done` | True after the last crisis in `params.runOrder` |

`record` (one ledger entry):

| Field | Meaning |
|---|---|
| `crisisId`, `cardId` | What fired and what the player said |
| `before`, `after`, `net` | The council's mood before and after this pick, and the move |
| `ask`, `askSource`, `inWindow` | What was asked for and whether the council was open to it (`null` under the `center` rule) |
| `enactedPos`, `enactedName` | The policy that passed: its position and its name |
| `offer`, `accepted` | Whether it was an offer, and `true` / `false` / `null` (not yet answered) |
| `attributionCrisis` | Which earlier crisis's argument put the ask out of reach, or `null` |

## 3. Text

`Engine.text.reveal(state)` returns plain strings, in the order the result screen shows them. The farm game decides the layout. The words are the engine's, with three exceptions in What We Sow, the first two built from templates in `strings`, the third from fields on the policy. It words `shift` itself, and swaps the `opposition` lead, when the player's own card asks for control (`conclusionPos` below 0): the case for control is not the other side there. It words `attribution` itself (`strings.attributionNow`) when the argument that closed the door was made at this same meeting. And it shapes the `standing` list before showing it, below.

| Field | What it is | Show it |
|---|---|---|
| `heading` | "Crisis 3 of 8: Eminent domain" | As the title |
| `argument`, `label` | The player's argument, and who made it: "Objectivist · Your rights" | The label only after the pick, never on the hand |
| `opposition` | The case for control, made every crisis: `{ lead, argument, label }`. `null` when the player picked it. When the player's card asks for control too, What We Sow shows `strings.revealOppositionAlly` as the lead | After the player's argument |
| `answer` | Whether the player answered the case for control, by the kind of argument they made | One line |
| `shift` | How far each side moved the council, and where it sits now. It calls the case for control's push "the other side" whatever was picked. When the player's card asks for control, What We Sow builds the line from the same templates with `strings.oppositionAlly` as the label; when `opposition` is `null`, it shows `strings.shiftMood` alone, filled with the whole move | One line |
| `resolution` | What was asked for and what passed | One line |
| `attribution` | Which earlier argument put the ask out of reach, quoting it. Empty when there is nothing to say | One line, when present |
| `immediateHeading`, `immediate` | "What happens to you" and the policy's immediate effect in words | Before the effects land |
| `offer`, `offerResult` | `null`, `'pending'`, `'accepted'` or `'declined'`, and the sentence for an answered offer | Accept / Decline buttons while pending |
| `standing` | The standing rules as sentences | On the farm screen, under "Rules you still have to follow". What We Sow shows its own shaped list there, below |

For the crisis screen itself: `crisis.trigger` is the description, `card.argument` the text of each card in the hand, and `strings.handHeading` / `strings.handHint` the heading and prompt. If the same crisis has fired before, `strings.facedBefore` takes the policy name that passed last time.

All sentence templates live in `content.json` under `strings`. Placeholders in `{braces}` are filled by the engine. Edit the wording there, not in code. Two kinds of sentence sit elsewhere: a policy's `dragCrop` and `dragCrops`, which are on the policy and which What We Sow fills (below), and the notes What We Sow adds to its own outcome line, which are in its code (section 6).

Two labels in `strings` are worth knowing: `premiseLabel` names the five kinds of argument, and a card's optional `personaLabel` overrides its persona name on screen (the two libertarian cards use it).

### The rules list in What We Sow

The engine adds a policy's `drag` to `standing` when the policy passes and never changes it. The farm's rules move on: a later vote can give back part of what an earlier one took, and a rule about "your top crop" is tied to the crop saved at its meeting. So What We Sow shapes the list on the game side (`standingRules` in `src/crisis/council.ts`) from `state.standing`, the ledger, the saved crops and the farm rules in force, and shows that at the meeting and in the farmhouse. It uses three optional fields on a policy, right under its `drag`. The engine ignores all three, so the prototype's page and the game's development Crisis test, which have no farm, keep showing `standing` as it is.

| Field | Meaning |
|---|---|
| `dragLater` | Later wordings of the line: a list of `{ when, text }`, each `text` the whole line as it reads then. The first entry whose `when` holds on the farm is shown in place of `drag`. An empty `text` takes the line off the list. When none holds, `drag` shows. `when` is `waterTrade` (water can be bought and sold again), `wellsOpen` (wells are not sealed, and new ones can be built) or `freeSeed` (seed costs nothing). A later wording only cuts from `drag`: every word of it must also be there |
| `dragCrop` | For a policy about one crop: a sentence shown first, right after the policy's name, with `{crop}` filled in by the game. The crop is the one saved at the meeting that put the line in force; an offer counts only where it was accepted |
| `dragCrops` | The same sentence for two crops, with `{crops}`, when the policy took effect at both of its crisis's meetings for different crops. A policy that has it also has `dragCrop` |

When you reword a `drag` that has a `dragLater`, reword the later wording with it. What We Sow's unit tests fail on an unknown `when`, on a later wording with a word its `drag` lacks, and on a `dragCrops` without a `dragCrop`.

## 4. Effects

Every policy in `content.json` carries an `effects` list. This is the authoritative description of what the policy does to the farm. The older `modifier` string on each policy is a human note and should not be parsed.

`Engine.effectsFor(record)` returns the list to apply for a ledger record. It leaves out effects marked `onAccept` unless the offer was accepted, so the farm game can apply whatever comes back without checking the offer itself.

Each effect has a `type`, a `duration`, and its own fields. Fields with defaults may be left out; the farm game uses the default shown.

`duration` is one of:

| Value | Meaning |
|---|---|
| `once` | Apply when the pick (or the offer's answer) is committed, one time |
| `season` | Lasts the season the crisis fired in |
| `crisis` | Lasts as long as the crisis's own effect does: Drought 1 season, Price crash 2, Overproduction 2, Blight until its recovery seasons have passed, counted in the blighted crop's planting seasons |
| `standing` | Permanent from the season the pick was committed. Also listed in `state.standing` in words, which What We Sow shapes before showing (§3). A policy that passes twice binds once, and an offer binds only once accepted, so a declined offer does not count toward that. What We Sow counts Overproduction's per crop |

Effect types, with the policy that uses each:

| Type | Fields | Meaning | Used by |
|---|---|---|---|
| `unlockAction` | `action` | The player gains an action: `tradeWaterRights`, `drillWell`, `premiumSeed`, `forwardContract`. In What We Sow `drillWell` also lifts an earlier policy's seal and lock on wells, so the newest vote on wells counts; the rest of that policy stays | Drought +80, +40; Blight +80; Price crash +40 |
| | `buy` (12), `sell` (6) | `tradeWaterRights`: coins per thirsty crop to buy water in a drought, or earned by selling it. In What We Sow, bought water reaches the crops growing when it is bought, and selling gives up every other source of water that season (wells, water at cost) | Drought +80 |
| | `seedMult` (1.5), `yieldMult` (1.3), `failOneIn` (8) | `premiumSeed`: seed price and yield multipliers, and about one planting in `failOneIn` dies of disease | Blight +80 |
| | `mult` (0.85), `seasons` (4) | `forwardContract`: during the crash's seasons, lock this share of the normal price for this many seasons | Price crash +40 |
| `lockAction` | `action` | The player loses an action: `tradeWater`, `drillWell`. Removes the matching unlock from an earlier policy | Drought 0, −40, −80 |
| `sealBuilding` | `building` | Buildings of this kind stay but give no benefits | Drought 0, −40, −80 |
| `waterAtCost` | | Water is sold at cost while the effect lasts: thirsty crops are protected from the drought for 1 coin each, unless the player sold their water rights. Drought 0 uses `duration: crisis`, so it covers the drought's one season | Drought 0 |
| `fee` | `per` (`tick`, `planting`, `tileAboveCap`), `amount`, `crop`, `cap` | A recurring charge: a water bill each season, a fee per planting, or 5 coins per tile of `crop` above `cap` each season | Drought 0; Blight 0, −40; Overproduction 0 |
| `waterTax` | `schedule: rising` | A tax on each unit pumped, at a rate that rises with the amount pumped: n(n+1)/2 coins for n watered thirsty tiles each season | Drought −40 |
| `irrigationCap` | `fraction` | Only this fraction of planted water-hungry tiles can be watered, rounded to the nearest whole tile; the rest wither | Drought −40 (what the tax makes affordable), −80 |
| `recoverySeasons` | `seasons` | How long the blighted crop takes to grow back (default is two), counted in that crop's own planting seasons | Blight 0, −40 |
| `permitDelay` | `on: plant` | Every planting needs a permit, filed at the council office the season before. The season the rule passes is covered | Blight −40; Eminent domain −40, −80 |
| `cropRotation` | | The same crop can't be planted twice in a row in one tile. What We Sow exempts the crop `cropChoiceLocked` names | Blight 0, −40 |
| `fine` | `perPlanting` | Planting against a rule costs this many times the crop's base sale instead of being refused | Blight 0, −40, −80; Eminent domain −40, −80; Overproduction −40, −80 |
| `freeSeed` | | Replacement seed costs nothing | Blight −80; Eminent domain −40, −80 |
| `cropChoiceLocked` | | The player no longer chooses crops: one plantable crop is named each season, a different one each year. What We Sow skips a crop another rule bans, blocks while it recovers, caps, or charges a fee past a cap, by naming the next crop in order | Blight −80; Eminent domain −40, −80 |
| `yieldMult` | `mult` | Every crop harvest yields this multiple | Blight 0, −40, −80 |
| `loan` | `repayOverSeasons` | Cash now (100 coins, or 20 per tile if more), repaid in equal parts over that many seasons | Price crash 0 |
| `priceFloor` | `mult` | Sale prices can't fall below this multiple of normal (the crash alone would be 0.6) | Price crash −40 |
| `harvestTax` | `rate`, `fund` | This share of every harvest's income goes to the named fund | Price crash −40 |
| `priceFixed` | `level` (`preCrash`, `current`) | Each crop's price is frozen at its value when the policy passes, before any crash or glut cut, and no multiplier lifts a sale above normal. `level` is only a label. In What We Sow a crash's cut is cancelled, while a glut's still runs its two seasons. An accepted `priceMult` offer is the one exception: accepted before or after, it still lifts its crop's sale, unless `confiscateAboveAverage` is in force. Then What We Sow takes the offer's multiplier back out of that crop's price | Price crash −80 (`preCrash`); Overproduction −40, −80 (`current`) |
| `sellViaBoard` | | All sales go through the state board | Price crash −80 |
| `quota` | `varies`, `progress` | The player may make only so many sales each season. `varies`: the allowance changes every season; `false` keeps it steady. `progress: false`: sales over it earn nothing and don't count toward upgrades | Price crash −80; Overproduction −40 (steady), −80 |
| `seedCostMult` | `mult` | Seed costs this multiple | Blight +40, 0, −40 (1.25); Price crash −80 (1.5) |
| `sellTiles` | `count`, `selection`, `cashPerTile`, `onAccept` | The player sells tiles at this multiple of value. Only if accepted | Eminent domain +40 |
| `removeTiles` | `count`, `selection` (`edge`, `random`, `mostProductive`), `cashPerTile` | Tiles are taken, with this much cash per tile | Eminent domain 0, −40, −80 |
| `buildDelay` | `seasons` | New buildings and upgrades take this many seasons longer | Eminent domain −40 |
| `buildingCap` | | No more buildings of any kind than the farm has when the policy passes | Eminent domain −80 |
| `priceMult` | `crop`, `mult`, `onAccept` | The named crop sells at this multiple. Only if accepted | Overproduction +40 |
| `maxTilesPerCrop` | `crop`, `tiles`, `onAccept` on the offer | The named crop may not be planted on more tiles than this | Overproduction +40 (if accepted), −40 |
| `sellDelay` | `on: excess` | Sales of the top crop are held until the next season while it is planted on more than 5 tiles, the fee's cap. What We Sow keeps one hold per crop | Overproduction 0 |
| `destroyCrop` | `crop`, `aboveTiles` | Tiles of the crop beyond this count are destroyed now (0 means all) | Overproduction −40, −80 |
| `banCrop` | `crop` | The crop may not be planted | Overproduction −80 |
| `fallow` | `share` | This share of tiles must stay empty each season | Overproduction −40 |
| `confiscateAboveAverage` | `fraction` | This share of output above the valley average is taken at each harvest | Overproduction −80 |
| `freezeUpgrades` | | Buildings can't be upgraded; new ones can still be built | Overproduction −80 |

`crop: top` means the player's most valuable crop at the time the crisis fires. `amount: small` and the unnamed fee sizes are left for the farm game to tune.

The crises' own triggers act before any pick: a drought dries unprotected thirsty crops to half yield, the blight kills every tile of the most planted crop and blocks it for its recovery seasons, the price crash cuts every sale to 0.6 for two seasons, and overproduction cuts the top crop's price to 0.75 for two seasons. Eminent domain does nothing until a policy passes.

What We Sow fires one crisis every four years, in years 2, 6, 10, 14, 18, 22, 26 and 30, at the start of a season where it can hurt: drought, blight and the price crash in summer, eminent domain in spring, or in summer when the farm has fewer than 6 plots, and overproduction in fall. A farm condition can delay a crisis only to a later season of its year. A save behind schedule catches up one year apart, and nothing fires after year 30. Farm actions wait while a crisis or its offer is unanswered. See [crises](../docs/crises.md#when-each-crisis-fires).

### What the farm game must have for these to work

What We Sow implements these in `src/micro` (farm rules), `src/contracts/farm-policy.ts` (the policy fields) and `src/game/crisis.ts` with `src/game/crisis-rules.ts` (timing, and effects compiled into those fields). It has:

- Money with a debt: seasonal charges the coins can't cover become owed coins, and income pays them first.
- A harvest sale chain: per-crop price multipliers, fixed prices with a ceiling, a yield multiplier, a harvest tax, a cap holding a crop's base value to its base sale, a per-season quota counter, and sales held until the next season. The relief fund, loan, price floor, quota and forward contract all hang off it.
- Thirsty crops (corn, tomato, pumpkin), dry and withered tiles, and water trades in a drought season (bought water reaches the tiles growing when it is bought), so the irrigation cap, pumping tax, water at cost and drought wells have something to act on.
- A per-crop tile count and a last crop per tile, for the caps, the ban, fallow tiles and rotation.
- Planting rules that either block or fine, a planting fee, a seed price multiplier and premium seed.
- Planting permits and a council office to file them, shown only while permits are required.
- Building rules: sealed kinds, extra construction seasons, frozen upgrades, unlocked kinds and building limits.
- Tile value: the price of new land plus the crop's sale, for `selection: mostProductive` and `cashPerTile`, and taken cells that leave the farm.

The prototype's `tilesLost` and `offerTiles` numbers on each policy are stand-ins that let the prototype show land changing hands on a 24-tile farm. They are not part of the contract. The farm game derives land changes from the effects.

## 5. Settings

`Engine.replay(picks, config)` takes an optional `config`. Without one it uses `params` from `content.json` and the `proposal` rule. The fields:

| Field | Default | Meaning |
|---|---|---|
| `resolution` | `proposal` | `proposal`: the player's card asks for a policy. `lobby`: a named interest group asks, the same every time. `center`: whatever is nearest the council's mood passes |
| `order` | By rule | `resolveThenShift` (the argument shapes the next crisis) or `shiftThenResolve` (it shapes this one) |
| `startCenter`, `halfWidth`, `oppositionShift`, `spacing`, `extreme` | From `params` | The window's start, half-width, the case for control's push, and the policy grid |
| `acceptOffers` | unset | For headless runs only: `true` or `false` answers every offer |

The farm game should pass whatever it wants fixed and leave the rest. What We Sow passes `order: 'shiftThenResolve'`, so an argument moves the council before it votes, except in saves whose first crisis fired before it made that change. Keep `startCenter` in `content.json` as the designer's setting; it is the main lever for how hard the game is.

## 6. Keeping the two in step

- Change wording or numbers in `content.json`, then regenerate `content.js` with `npm run content`. The engine, the prototype and the farm game all read the same file. Some numbers live in What We Sow's code instead: the crash's 60% and the glut's 75% (`crashMult`, `glutMult` in `src/game/crisis-rules.ts`), the planting fee, the water bill and the loan amount. So do its two outcome sentences about a deal already taken ("Your deal still pays 15% more for corn." and the one for Overproduction −80), in `commit()` in `src/game/crisis.ts`, which carry the deal's 15% and 5 plots as words. Change those by hand if the numbers change.
- Run `npm test` after any change to `content.json` or `engine.js`. It replays the three runs from the design workbook and fails if any number differs. The reference runs for the other rules print alongside; those may legitimately change when the designer retunes.
- If the engine is ported to another language, port `test.js` too and keep both passing. The window arithmetic is small but easy to get subtly wrong, and the attribution logic (which earlier argument is quoted) is the part a port is most likely to miss.
- `params.handKeys` controls which five cards are in the hand and their order. The farm game should use `Engine.hand` rather than filtering cards itself, so a change there carries over.
