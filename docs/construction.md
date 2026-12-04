# Construction and progression

The estate is a 64 × 64 grid with 4,096 cells. Plots, buildings, and trees all occupy cells; multi-cell footprints cannot overlap or cross its edge. Every building type can be repeated, with no one-per-type caps of its own. Money, footprint space, authored unlocks, any macro policy, and the [council's rules](#council-rules-for-buildings) determine what the player can build.

New farms start with a tent, no fields or buildings, and 300 coins. Face open land, then press E, Space, or the corner Actions button for fields and house plans. Tap the tent for End turn. A house costs 120 coins and takes one season to complete. The tent stays until then, and End turn moves into the finished farmhouse. The seed shop opens when the farmhouse is complete. Other construction unlocks through farming.

If structures block a walking path, tap the blocking building or tree and choose the trashcan and confirm. Teardown needs no walking path and clears the footprint next season, without a refund.

The farmer walks beside the selected land or structure and faces it before its actions open. Popups flip and clamp to the viewport, keep their close control visible, and follow camera movement. End turn is a farmhouse interaction, with the tent providing it before construction finishes. The farmer walks home before advancing the season. The farmhouse popup also lists the council's rules, and a [council office](#council-office) stands by the road while planting permits are required. Building teardown remains available without a walking path so blocked layouts can be repaired.

Choose land, then a plan in that tile's popup. Plans that cannot fit or cannot be afforded stay disabled. On a touchscreen, tap or drag to position a building preview, then tap **Place**. Tap a structure for upgrades or teardown. Tap a ripe tree to collect on arrival without a menu; tap it again for care and teardown. The square trashcan sits beside Close in field, building, and tree menus. Removal asks for confirmation: a field clears immediately, including its crop; buildings clear after one seasonal turn of teardown. Neither returns coins. Drag to pan or scroll to zoom. WASD and arrow keys move the farmer; E and Space interact with the tile in front. The top-right magnifying-glass **View controls** button holds zoom, four-direction pan, and **Center farm**. The canvas stays viewport-sized and renders nearby terrain.

Use **Zoom out** and **Zoom in** for 50%–200% views, or **100%** to reset. With the farm focused, `+`, `−`, and `0` do the same. Zoom preserves the view center where map edges allow it, scales click targets and placement previews together, and resets on reload without changing the save.

## Farming opportunities

Definitions live in `src/micro/world.ts`. Each new building or tree costs its listed base price before council policy. Upgrades add capacity within the existing footprint. The highest completed well, harvest barn, mill, greenhouse, and legacy hall of each kind contribute their crop price bonuses. Wells still combine for growth, seed storehouses still combine for discounts, and markets and animal buildings earn separately.

| Build           | Milestone                               | Base cost | Footprint | Effect                                                |
| --------------- | --------------------------------------- | --------- | --------- | ----------------------------------------------------- |
| Farmhouse       | Available at start                      | 120       | 5 × 4     | Home and calendar                                     |
| Wooden beehive | Available at the start | 120 | 2 × 2 | Collect 15 coins of honey each season |
| Chicken coop    | 3 harvests                              | 240       | 4 × 4     | Collect eggs for 30 coins per level each season       |
| Dairy barn      | Year 3, 24 harvests                             | 750       | 5 × 5     | Collect milk for 75 coins per level each season       |
| Sheepfold       | Year 7, 60 harvests                             | 1,200     | 5 × 5     | Collect wool for 120 coins per level each season      |
| Seed storehouse | 3 harvests                              | 60        | 3 × 3     | Seeds cost 1 less, minimum 1 before policy            |
| Oak tree        | Available at start                      | 15        | 1 × 1     | Acorns each fall after five years                     |
| Apple tree      | 6 harvests                              | 60        | 1 × 1     | 24 coins per level per fall harvest after three years |
| Irrigation well | Available from turn 1 in new campaigns | 180 | 3 × 3 | 30 water units per finished level each season, plus existing growth and harvest bonuses |
| Harvest barn    | 24 harvests                             | 600       | 5 × 4     | 2 extra harvest coins                                 |
| Grain mill      | 12 corn harvests                        | 1,800     | 5 × 5     | 15 extra coins per corn harvest                       |
| Greenhouse      | Year 14, 80 harvests and soil level 1   | 3,900     | 5 × 4     | 10 extra coins per crop and 8 more per pumpkin         |
| Farm market     | Year 10, 160 harvests including turnip, carrot, and corn | 5,000     | 5 × 5     | 150, 450, or 1,000 coins per season at levels 1–3      |
| Legacy hall     | Year 23, 300 harvests and a farm market | 14,000    | 5 × 5     | 50 extra harvest coins                                |

Turnips and carrots are available as soon as the seed shop opens. Harvest one of each to receive Eli's corn seed offer. Each category on open land shows available plans and the next locked plan, with its remaining requirements, cost, and benefit. The seed shop shows available seeds and the next locked crop. Farm upgrades at home shows the next unlock in each category and the soil improvements. Selected buildings show upgrade requirements. Earned milestones carry forward after land or building losses. New construction still follows the listed years, including on farms that already own those facilities. There is no research currency.

Production buildings other than wooden beehives, and apple trees, have three levels. Wooden beehives have one level. Each individual building earns level 2 after 12 harvests made since construction completes, and level 3 after 24 more harvests since its last upgrade completes. Mills count only corn harvests. Most upgrades cost base cost × the new level. Mills, greenhouses, markets, and halls have their own investment schedule. Homes and oaks have one level.

| Facility | Level 2 | Level 3 |
| --- | --- | --- |
| Grain mill | 3,600 coins after 12 corn harvests | Year 20, 10,000 coins |
| Greenhouse | Year 20, 8,000 coins | Year 29, 14,000 coins |
| Farm market | Year 17, 13,000 coins | Year 27, 25,000 coins |
| Legacy hall | Year 28, 23,000 coins | Year 34, 26,000 coins |

The harvest requirement still applies to each upgrade. Soil improvements need 3, 30, and 90 total harvests, in order, and cost 80, 160, and 240 coins.

Upgrades and soil improvements cost coins when started and finish at the start of the next turn. Their benefits stay at the current level until then. Each building and the soil can have one upgrade underway; different buildings can upgrade together. Pending work survives saving and reloading. Losing a building also loses its pending upgrade, without a refund. After choosing a plan, the farmer steps beside its future footprint, then construction charges and begins. Closing the menu or choosing another destination before arrival cancels the purchase. Construction finishes next season. Its footprint stays reserved while work is underway, but its benefits remain inactive. Buildings use unfinished timber-and-stone artwork, with a work symbol and grey name while construction or an upgrade is pending. Trees start as saplings and grow over multiple years, with visible sapling, growing, and mature stages. The starting farmhouse and structures in older saves are already complete.

**End turn** advances one season, grows crops using the previous turn's irrigation, completes construction and upgrades, then pays seasonal market income at the completed levels. Under council rules it also waters thirsty crops and charges the council's bills; see [crises](crises.md#end-turn-step-by-step). Mature trees produce in fall; click a ripe tree to harvest it. The tree stays planted and produces again the following fall. Unpicked fruit keeps without stacking, and fruit earns no automatic income. Tap a tree to inspect, or care for it. Seed discounts and harvest bonuses apply to actions in the new turn. Turn 160 is year 40, winter; the calendar stops there, so new construction and upgrades cannot start in that final season. There is no end-of-life narrative in this slice.

Tune harvest milestones in `src/micro/progression.ts` and industrial upgrades in `src/micro/world.ts`. A first market repays its price in 34 season transitions. Its two upgrades repay their costs in 44 and 46 transitions using the additional income. Late purchases may cost more than they earn before the final winter.

## Council rules for buildings

[Council crises](crises.md) can change what you may build. Each rule comes from a policy that passed and applies from then on. While the council waits for an answer, building, moving plots or buildings, upgrades and soil improvements are refused along with every other farm action.

| Rule            | Policy                                    | Effect                                                                                                                                                                                                                      |
| --------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build delay     | Eminent domain −40                        | New buildings and building upgrades take one extra season and show "ready in 2 seasons". The structure saves the remaining delay as `wait`. Saplings and soil improvements are not delayed.                                 |
| Building cap    | Eminent domain −80                        | Each building kind is capped at its count when the policy passed, including work underway. Kinds the farm lacks cannot be built. Trees are not capped, and upgrades still work.                                             |
| Frozen upgrades | Overproduction −80                        | Building upgrades are refused: "Upgrades are frozen by the council." New construction and soil improvements still work.                                                                                                     |
| Unlocked wells  | Drought +40                               | An irrigation well can be built without its 12 harvests and 10 plots. A finished well also protects thirsty crops in a drought, unless the water rights were sold that season. A later sealed-wells policy takes this back. |
| Sealed wells    | Drought 0, −40, −80                       | Wells stay but give no extra growth or harvest coin. New wells and well upgrades are blocked. A later Drought +40 opens them again.                                                                                         |
| Taken land      | Eminent domain 0, −40, −80, or a +40 deal | The cells of taken plots leave the farm: nothing can be built, planted or moved there.                                                                                                                                      |

Any kind listed in `sealedBuildings` stays standing and still counts as built, but gives no growth, harvest bonus, seed discount or income. Sealed buildings are drawn faded and grey under crossed planks, and their labels and popups say "sealed by the council". In the default council, every rule above can pass; sealed wells can come as early as the first drought, in year 2. See [reachable policies](crises.md#reachable-policies).

### Council office

The council office is a village service, shown only while planting permits are required (Blight −40, or Eminent domain −40 or −80). It takes a 3 × 3 lot west of the seed shop, at row 7, column 9, or the nearest free lot if that one is used. While it stands, its lot cannot be built on and the farmer walks around it. Tap it for this season's and next season's permit status and **File next season's permit · free**. Planting without a permit for the season breaks the council's rules and costs a fine. The office is drawn as a procedural placeholder with a slate roof, a flag, a notice board and a name label. It is defined as `councilOffice` in `src/micro/world.ts`; `serviceLocations(layout, { council: true })` places it.

The Eminent domain policies that bring the office also have the county name the one crop you may plant each season and give out its seed free; planting another crop costs a fine. See [crises](crises.md#eminent-domain).

## System boundaries

- `src/contracts/farm-policy.ts`: shared serializable policy contract and validation. Macro owns policy decisions.
- `src/micro/world.ts`: definitions, footprints, geometric placement, derived effects.
- `src/micro/rules.ts`: pure build, upgrade, move, plant, grow, and harvest actions.
- `src/micro/consequences.ts`: pure loss reconciliation and stable entity removal.
- `src/game/state.ts`: save migration, context projection, atomic macro/farm changes, and farm actions refused while the council waits (`actOnGame`).
- `src/game/crisis.ts`, `src/game/crisis-rules.ts`: when crises fire, and the farm rules their answers impose.
- `src/game/scene.ts`: drawing only. Changing art does not change placement, ownership, or economic rules.

Micro state owns placed objects, crops, soil, and money. Macro owns time, optional `farmPolicy`, and crisis records. Both domains import shared contracts, never each other's implementation. Use [the macro integration contract](macro-farm-contract.md) when adding narrative restrictions or losses.

Harvest counts, earned opportunities, and each building’s harvest baseline persist in version 3 saves. Older saves default to zero recorded harvests, retain corn seed access and offers for owned structures, and preserve their existing upgrades and soil. Obsolete `unlockTurns` policy fields are ignored on import.

Version 3 saves carry `plotCells`, `plotIds`, `nextPlotId`, `structures`, and `nextStructureId` alongside crops and money. IDs survive moves and removals; counters never go backward or reuse removed IDs. Plots retain their array indices only until a removal. Narrative events must target stable IDs. Version 1 and 2 saves migrate, retaining coins, date, crop growth, and soil level.

## Iterate

Whole-game presets cover **Building · turn 1**, **Community · turn 25**, **Industry · turn 81**, **Legacy · turn 159**, **Policy · land and building loss**, **Large estate · far corner**, and [one per council crisis](crises.md#test-crises). They include affordable money and existing structures. Presets include farming history appropriate to their farms. Use the whole-game scope to check calendar behavior. The micro scope intentionally preserves the live date and policy.

Run `pnpm test:micro` for construction, repeated effects, losses, relocation, and policies; `pnpm test:integration` for migration and macro consequences; `pnpm test:browser` for placement, panning, repeated builds, upgrades, and persistence. Finish with `pnpm validate`.

Trees start as saplings and grow only when the calendar advances. Apples first bear after 12 seasons (three years); oaks bear acorns after 20 seasons (five years). Mature trees produce each fall. Click a tree with visible product to harvest apples for 24 coins per level or acorns for 16 coins. Trees and unpicked product persist through winter. Older completed trees without ages load as mature, preserving any saved fruit readiness. Newly planted trees start at age zero.

## Animals

Chicken coops, dairy barns, and sheepfolds include visible animated animals and seasonal pens, including snow in winter. Tap a ready building to send the farmer for eggs, milk, or wool and receive coins on arrival without opening its menu. Tap it again to inspect or upgrade it. Each completed building produces one batch per season, including its completion season. Uncollected batches keep without stacking. Collection state survives saves. Animal buildings have three levels, use the normal construction and upgrade rules, and never pay automatic seasonal income. Produce sells like fruit under the council's rules: price locks, the relief fund tax and the sales limit apply, and the coins pay what is owed first. Reduced motion keeps animals still.

Building sprites keep their native proportions and use larger physical lots. Old saves enlarge buildings once, preserving crops and paid work; a building moves to nearby clear ground if its old site is too small, never onto land the council's rules have taken. A fully packed historical building can retain its compact lot after migration. New construction always reserves the full catalog footprint.

## Tile actions

Click or tap open land to walk beside it and open plot and building plans on arrival. You can also face it with WASD or arrow keys and press E, Space, or the corner Actions button. Building plans enter placement mode: move the ghost over the grid, then click or tap a valid lot to lock it in. Construction artwork is used when available, otherwise the building artwork appears. Footprint tiles turn red on blocked land. Drag or pinch to adjust the view; Escape or Cancel placement cancels before the farmer arrives and pays. Plans show costs, benefits, and completion time; unaffordable plans are disabled. Tap a ripe plot to harvest on arrival, or an empty plot to plant. Other plot actions open in its menu. Open Farm upgrades at the finished farmhouse for soil improvements that apply to every plot. Tap buildings for upgrades and teardown, and trees for harvest and care. End turn moves from the tent to the finished farmhouse, where delivery work is also available. Inventory and its seed shop open from the top-right bag button.

## Seed inventory

The square seed-bag button at the top right opens inventory; I toggles it. Hotkeys ignore text fields and modal dialogs. Inventory shows only items you hold and an empty message when there are none. Open the shop from inventory or **Order seeds** at home. Each tap buys one regular or premium seed at the current council-adjusted price. The number in the corner shows how many you have for planting. Normal and premium quantities remain separate, and premium stock keeps its purchased yield and failure terms after an offer expires. Older saves start with empty seed inventory.

The basket with a small coin shows sale proceeds under the current council rules, including tax, price locks and quotas. Shop cards show total seed prices and harvest previews; premium offers show yield and failure risk. Planting fees appear in the shop and on the chosen plot. Plot-specific restrictions and fines stay active at planting. Seeds are charged only when bought. Restart in Your farm requires confirmation and saves the replacement farm before closing.
