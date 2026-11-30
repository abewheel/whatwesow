# Farm scenery assets

`public/art/farm-atlas.png` is a six-cell atlas: farmhouse, barn, apple tree, well, garden shed, and flowering tree. Cells are arranged left to right, then top to bottom. Phaser derives cell dimensions from the image so the source remains independent of display scale. Before registering frames, `atlas-isolation.ts` assigns connected silhouettes to their owning cells and fits crossed edges inside transparent gutters. The same pass covers seasonal and construction buildings, animal pens, and woodland; rendering, shadows, and alpha hit tests share the isolated texture.

Created with the built-in image generation tool. Generation brief: a transparent, three-column, two-row atlas of detailed pixel-style farm sprites, all using the same fixed isometric camera and warm upper-left light. Include a cream farmhouse with terracotta tiles, green shutters, porch, and flower boxes; a red timber barn with slate roof and hay; an apple tree with clustered leaves; a stone well with blue canopy; a mossy garden shed with tools; and a pink flowering tree. Use rich material texture, warm outlines, and no text or UI. A second extraction pass removes the colored backdrop while preserving the six sprites and their positions.

`farm-atlas-fall.png` and `farm-atlas-winter.png` use the same six-cell layout. Variant prompts preserve the exact objects, cell boundaries, and positions while changing vegetation and ground details. Autumn uses amber and russet leaves with no pink blossoms. Winter uses bare snow-covered branches, snow on roofs and ground footprints, dormant flower boxes, and warm windows.

The construction renderer uses these sprites for player-owned structures. The mill, greenhouse, market, and hall use `distinct-buildings.png`, as do the village nursery, builder, and field shed, so each building type has a distinct silhouette. Upgrade levels affect gameplay but still share the base artwork. Autumn and winter use distinct atlases so foliage and roofs change with the terrain. Summer adds a warm tint to the spring artwork.

See the [complete building and plant inventory](asset-inventory.md) for required seasonal, upgrade, growth, and disrepair states, current coverage, and proposed additions.

## Woodland boundary

`public/art/woodland-seasons.png` is a four-cell, two-column atlas: spring and summer on the top row, autumn and winter below. Created with the built-in image generation tool. Prompt: a transparent isometric pixel-art cluster of three non-fruiting woodland trees, including a pine, repeated at the same camera and scale in all four seasons. Use fresh spring growth, deep summer foliage, amber and russet autumn leaves, and bare snowy winter broadleaf branches beside a snowy evergreen. Preserve clustered leaves, textured bark, warm outlines, transparent gutters, and root footprints; omit labels and UI.

The river, road, bridge, wall, and hedges are deterministic seasonal geometry in `src/game/boundary.ts`. Every border remains outside buildable cells and uses the farm’s shared projection. The woodland uses its own four-season artwork rather than reusing orchard fruit trees.

`public/art/hedgerow-seasons.png` uses the same four-season, two-column layout. Built-in image generation prompt: a transparent isometric pixel-art atlas of one short dry-stone wall with three low rounded cottage hedges. Keep the wall on the 2:1 grid axis, with a low silhouette in the bottom half of each cell. Show pink and cream spring flowers, dense green summer foliage with gold and lavender blooms, russet autumn leaves and berries, and sparse snowy winter twigs with no flowers. Preserve irregular shaded stones, leaf clusters, transparent margins, and a consistent pivot.

The hedgerow source has an uneven row gutter. Its four frames use explicit rectangles in the scene loader, cropped to each complete sprite’s vertical bounds and anchored at the bottom. Keep this metadata with the source asset when replacing the sheet; equal-height slicing clips the spring and summer wall ends.

## Riverside and woodland variation

`public/art/woodland-variation-seasons.png` adds a second four-season, two-column woodland atlas. Created with the built-in image generation tool. Prompt: a transparent pixel-art grouping of a tall silver birch, short blue-green spruce, and mossy fallen log, repeated at the same isometric camera and pivot in spring, summer, autumn, and winter. Show airy fresh spring leaves, full summer foliage, golden autumn birch leaves, and bare snowy winter birch beside a snowy evergreen. Keep generous transparent cell margins, root footprints, crisp leaf clusters, pale peeling bark, upper-left lighting, and no fruit or labels.

The southwest river is a narrow winding channel with a visible far bank and meadow beyond it. The northeast hedge borders a second seasonal forest that continues through the upper scroll corners. Woodland fills the northwest exterior with deterministic, irregular groves selected from both seasonal sets. Deeper stands and edge trees vary in spacing, size, and shade; all tree feet remain outside the buildable grid. Water depth bands and ripples remain procedural; seasonal reeds, bank stones, flowers, and undergrowth use the border detail atlas. The road crosses the river at the south corner and continues beyond the view.

## Farmer and HUD

`public/art/farmer-sprites.png` and `public/art/farmer-female-sprites.png` supply matching 48-pose male and female farmer animation frames; [the sprite specification](../public/art/farmer-sprites.md) records its layout. `src/game/farmer.ts` handles animation, contact points, grounded shadows, and presentation tasks. `farmer-route.ts` finds permitted adjacent work positions around actual plot and structure footprints, and `farmer-task.ts` maps successful actions to visual targets. Work and visits use the nearest reachable adjacent stance. [Rear work atlases](../public/art/farmer-rear-work.md) add planting, watering, harvest, digging and basket poses facing away from the camera. Front/rear contact poses preserve heading when the farmer stops, and held movement continues across tile boundaries. Layout changes invalidate old destinations. Farmer position and tasks are not saved and do not delay economic results.

The detailed HUD frame and 4 × 4 icon atlas are documented in [HUD artwork](art/hud-generation.md). They are static shipped assets, with no runtime generation.

## Distinct buildings and farmer frames

`distinct-buildings.png` is a transparent 1254 × 1254 atlas. Its nine cells show a windmill, greenhouse, market, hall, nursery, carpenter workshop, field shed, barn, and farmhouse. The last two remain reference cells; the existing seasonal barn and farmhouse artwork stays in use. Explicit native-pixel frame bounds in `building-artwork.ts` preserve complete roofs and steps. Building names remain in accessible hit targets and inspection menus, with a parchment tooltip in the game font on hover and no permanent building labels or native tooltips. Hovering any occupied cell highlights the complete footprint. The four structures have dedicated worksite sprites during construction. Upgrades and teardowns use faded artwork with timber scaffolding until work finishes.

The selected farmer uses the male or female sprite sheet for idle and work, and `farmer-walk.png` or `farmer-female-walk.png` for walking. The start screen defaults to male and saves the choice with the farm. Measured rectangles preserve complete work poses without adjacent-frame bleed. Each walking sheet contains four complete painted poses for each of the front and rear views: contact, passing, opposite contact, and opposite passing. These drawings follow the original idle character designs. No body-part scaling or procedural limb assembly runs in the game. See [walking artwork](../public/art/farmer-walk.md) for the source references and generation prompts. Screen movement selects the front or rear view and horizontal flip. Distance traveled drives the gait, and movement carries unused distance across cell boundaries. Work contact points account for the rectangle offset. Idle uses one stable pose with continuous, foot-anchored breathing; reduced motion keeps it still. Farmer depth compares the farmer’s feet with both front edges of each building footprint, keeping the farmer visible along front paths and occluded behind buildings. Buildings sit directly on the seasonal terrain, without a filled or outlined foundation tile; their ground artwork stays inside the occupied footprint. Cast shadows sweep from each opaque sprite to its ground projection so sloped front edges remain attached.

The building asset used the built-in image generation tool. Building prompt: a warm painted pixel-style isometric farm atlas with a four-sail grain windmill, glass greenhouse, striped produce market, bell-tower hall, green-roof nursery with sapling racks, open carpenter workshop with lumber, and slate-roof tool shed. Each building has a distinct silhouette, with no text. A second pass removed the backdrop, then a layout pass added clear row gutters.

## Ground materials and border details

`public/art/ground-materials.png` contains grass, cultivated soil, woodland floor, and gravel. `src/game/terrain.ts` samples adjacent material regions, applies seasonal colors, and bakes them into a cached 2:1 tile atlas. Grass has restrained contrast and broad tonal variation; tilled beds have inset edges, earth clods, and shallow furrows. Grass is flattened into one viewport-sized render texture when the view or farm changes. Soil tiles remain separate views so deleted fields can fade into the grass beneath them.

`public/art/border-details-seasons.png` adds seasonal wildflowers, fern and berry shrubs, mossy boulders with fallen branches, and cattails. Explicit rectangles in `border-artwork.ts` preserve uneven gutters. Woodland canopies overlap densely; meadow trees, flowers, and undergrowth vary along the hedge and gravel lane. The short footbridge spans only the river, and the lane continues across the far bank. All scattering uses stable world coordinates and stays outside the estate.

Both assets were made with the built-in image generation tool. [Source layouts and full prompts](../public/art/ground-materials.md) record their generation and rendering contract.

The seasonal crop expansion uses `seasonal-crops.png` for distinct radish, tomato, and pumpkin seedlings and ripe plants. Their produce icons are separate transparent PNGs, cropped from the same generated sheet to match the detailed HUD. Explicit frame bounds preserve the uneven gutters; source-independent display widths keep seedlings smaller than ripe plants and align the new plants with the original crops. [Layout and generation prompt](../public/art/seasonal-crops.md).

## Exterior village and orchard

Beyond the southwest river, seasonal cottages, barns, garden sheds, wells, flowering trees, and garden borders form a decorative village. Gravel lanes connect its blocks. The southeast lane borders an orchard with fruit trees, flowering trees, garden sheds, and wells. Both areas continue through the visible scroll bounds at every zoom, using the existing seasonal farm atlases. They remain outside buildable land and do not add services or income.

Decorative villagers walk along the paths using the existing farmer frames. Their positions and gait follow scene time, so camera redraws do not restart their walks. Reduced motion keeps them in a stationary idle pose. All exterior placement uses stable world coordinates.

## Lane, fence, and entrance

`public/art/lane-seasons.png` contains four seasonal rows of timber fence spans, an open stone-pillared entrance, and bronze lantern posts. `src/game/lane-artwork.ts` records the measured gutters and aligns the fence and gate contacts to the 2:1 grid with a canvas shear. The fence leaves complete spans clear of the entrance; small verge stones edge the textured gravel lane. Lamps flank the entrance and repeat beside the orchard. Winter adds snow to rails, caps, and lanterns; autumn uses russet vines.

Created with the built-in image generation tool. Prompt: a transparent three-column, four-row atlas of detailed painted pixel-art timber fence spans with capped posts and cross braces, an open entrance with cream stone pillars and terracotta caps, and ornate bronze amber lantern posts. Use warm upper-left light, wood grain, bolts, ivy, stone and flower barrels; repeat the geometry in spring, summer, autumn, and snowy winter, with generous transparent gutters and no labels.

## Animal pens

`public/art/animal-buildings-seasons.png` is a three-column, four-row atlas: chicken coop, dairy barn, and sheepfold in spring, summer, fall, and winter. `public/art/livestock-sprites.png` contains four idle/feeding poses for each animal. Both were generated with the built-in image tool using the existing building atlas as a style reference. The full briefs are in [animal artwork](art/animal-generation.md).

`src/game/animal-layout.ts` records source rectangles and a shared seasonal envelope. Rendering and pixel-alpha hit tests use the same placement, scale, and front-edge limits. Animal pens register with farmer depth sorting; overlapping artwork receives clicks in visual depth order. Animals animate within the fenced yard, with stable foot pivots. Reduced motion uses a still frame. Construction uses a dedicated worksite sprite with no livestock. Upgrades and teardowns use faded pen artwork with scaffolding. A shared painted harvest basket marks products ready to collect.

The beginning tent uses `starter-tent.png`, a detailed canvas shelter with timber poles, ropes, stakes, a crate, and bedrolls. It shares the buildings' warm isometric lighting and has no permanent name label. Its alpha silhouette drives artwork clicks and it participates in farmer depth sorting. [Sprite layout and generation prompt](../public/art/starter-tent.md).

## Wild and wooden beehives

At the topmost corner, a permanent tree has a natural golden hive hanging from its branch. Four transparent sprites show spring blossoms, summer foliage, autumn leaves, and bare snowy winter branches. Foreground woodland and the first hedge spans leave the tree visible. Extra camera headroom keeps this corner reachable below the phone HUD, including at minimum zoom.

The wooden hive artwork is now used only for paid 2 × 2 structures. Construction shows an open hive box and a detached lid. The finished hive uses the snowy wooden hive sprite in winter. Drawing, alpha hit tests, menu bounds, and depth sorting share `src/game/hive-artwork.ts`. Both kinds show a shared painted harvest basket when honey is ready. [Assets and generation prompts](../public/art/beehive.md).

## Clearable debris

Starting farms contain seasonal berry bushes, weeds, stones, logs, boulders, rocky outcrops, and L-shaped fallen trees. The debris renderer uses detailed transparent woodland sprites, with one-, two-, four-, five-, and nine-tile footprints. [Asset layout, rendering contract, and generation prompt](art/debris-generation.md).

## Seized land

`public/art/seized-land.png` is a transparent 2 × 2 atlas of cracked fields, ruined stone foundations, collapsed timber, and dead orchard remnants. All county-taken cells use these scars in both eminent-domain events, replacing the former water overlay. Variants follow stable cell coordinates and stay through seasonal changes, with cooler winter and faded autumn tints. This is symbolic disrepair artwork; removed structures are not retained in the save. `seized-artwork.ts` trims each cell's transparent gutters and shares the farm's projection and depth order.

Created with the built-in image generation tool, using `farm-atlas.png` as a style reference. Prompt: four isolated low diamond ground patches in an evenly spaced 2 × 2 transparent atlas; cracked stripped earth and dead stubble, crumbling stone foundation with terracotta fragments and splintered beams, collapsed timber shed with broken slate, and dead orchard stump with roots and broken fence. Match the detailed warm painted pixel art, 2:1 isometric camera and upper-left light. Use dusty earth, weathered stone, faded terracotta and grey timber, generous gutters, no living plants, water, people or text.

## Worksites and council office

`public/art/worksites.png` has nine transparent isometric sprites. In row order, the atlas shows construction for the grain mill, greenhouse, market, legacy hall, chicken coop, dairy barn, sheepfold, and wooden hive, followed by the finished council office. Each worksite shows the building's materials and open framing. The same frame drives placement previews, construction artwork, shadows, and sprite clicks. Summer and fall tint the temperate atlas. `public/art/worksites-winter.png` has the same nine frames with snow on the exposed beams, stonework, ground, and office roof.

Built-in ImageGen prompt, using the original construction, finished buildings, animal pens, and wooden hive atlases as references: paint a transparent 3 × 3 atlas in the farm's 2:1 perspective with warm upper-left light and dark pixel-art outlines. Show the mill's bare sail spars, the greenhouse's exposed frame and stacked panes, the market's rolled striped awning, the hall's unfinished bell tower, the coop's incomplete wire run, the dairy barn's open paddock, the sheepfold's unfinished stone shelter, and the hive's open box and detached teal lid. Give the finished cream-stone office a blue slate roof, orange flag, and exterior notice board. Leave clear gutters and open space between beams. Omit people, animals, and text.

Winter edit prompt: keep the same nine sprites, camera, positions, palette, and open frames. Add a natural layer of snow to the tops of beams, ledges, rails, roof tiles, and the ground at each structure’s feet. Keep the glass blue, the market awning striped, and the office flag orange. Preserve transparent gaps and gutters.
