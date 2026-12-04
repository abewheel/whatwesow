# Playtesting recipes

Launch an isolated instance:

```sh
pnpm dev --instance validation-my-feature
```

Keep its printed query string. Open **Playtest tools**, choose **Work on**, and edit JSON. **Apply state** validates, persists, and renders the change. Invalid input leaves the current game and save untouched. **Read current state** discards editor changes and reads the live state. Switching domains also refreshes the editor.

| Scope | Example JSON | Preserves |
| --- | --- | --- |
| Micro · farming | Read current state, then edit coins, crops, layout, or structures | Current year and season |
| Macro · lifetime | `{"year":20,"season":"fall"}` | Current farm state |
| Whole game | Version 3 export, or a legacy version 1 or 2 save | Nothing; replaces the save |

**Load preset** fills the editor for the selected scope without applying it. Presets cover a new farm, year 20 fall, year 40 winter, [each farming stage](micro-game.md#iterate), [construction and policy scenarios](construction.md#iterate), and [each council crisis](#crisis-content). For arbitrary supported states, edit those values. Extra fields are stripped, including fields owned by the other domain. Applying the macro scope also reconciles land revocation through `applyMacroChange`; micro edits preserve the current date and policy. Export save downloads the complete state for sharing; Import save accepts a complete version 3 save or migrates version 1 and 2 saves.

## Crisis content

Two separate tools play the [crisis layer](../crisis-layer/INTEGRATION.md).

**The farm’s council.** Choose **Whole game**, then a preset in **Council votes**, load it, apply it and end the turn at home. The ten presets cover each scheduled meeting. **Year 2 · Drought next turn** opens with the starting mood. Choose Warren to see a request for 17 pass at 50. In **Year 22 · Drought next turn**, earlier Warren votes put 17 within reach. Use **Sell water** at the well or **Buy water** at home and inspect the receipt after End Turn. The year 34 and 38 presets use earlier Marx votes to make town ownership reachable. The **Earlier campaigns** group exercises the original rules for older saves.

**Crisis test** in the development toolbar previews the new cards and policies without changing the farm. It saves its own choices locally. Use a farm preset to test actual money, crops and ownership changes.

The current campaign and the standalone simulator share `crisis-layer/draft/content.json` and `crisis-layer/draft/engine.js`. Regenerate the draft’s `content.js` after editing its JSON so the offline page receives the same change. Run `npm run test:draft` inside `crisis-layer` and `pnpm validate` in the project root. [Crisis-layer instructions](../crisis-layer/README.md)

## Fast rule iteration

```sh
pnpm test:micro
pnpm test:macro
pnpm test:integration
pnpm exec vitest src/micro # watch while editing
pnpm exec vitest run src/crisis src/game/crisis.test.ts # council meeting and crisis rules
(cd crisis-layer && npm test) # after editing content.json or engine.js
pnpm validate
```

Import the owning domain's parser and initial state directly in unit tests. Use integration tests for interactions between domains. See [ownership and contracts](game-boundaries.md) before extending the schema.

## Browser and agent iteration

Use Playwright against your own named instance. Wait for `#save-status` to read `Saved on this browser`, then select `Work on`, fill `Game state JSON`, and click `Apply state`. Wait for `#dev-status` to report success and inspect `#season` and the farm canvas. The regression example is `tests/browser/shell.spec.ts`. HUD behavior is covered by `tests/browser/hud.spec.ts`; farmer adjacency and animation by `tests/browser/farmer.spec.ts`. Crises are covered by `tests/browser/crisis-game.spec.ts` (council meeting, waiting, deals, reload), `tests/browser/crisis-answers.spec.ts` (one check per crisis), `tests/browser/crisis-rules.spec.ts` (council rules on the farm), `tests/browser/crisis-phone.spec.ts` (phones), `tests/browser/crisis-scene.spec.ts` (dry, withered, taken and sealed marks and the council office) and `tests/browser/crisis-trial.spec.ts` (the Crisis test). The `endTurn` helper in `tests/browser/helpers.ts` waits for the farmer to walk home and the season change to play, then answers any council meeting that opens: it picks the first card, says no to a deal, and closes the meeting. `tests/browser/crisis-helpers.ts` holds the crisis specs' shared helpers, including `openPlot` and `work` for a plot's popup. Specs can import integration code such as `homesteadState` from `src/game/state.ts` and `answerCrisis` from `src/game/crisis.ts`: `src/crisis/content.ts` loads the crisis layer's `content.json` with a JSON import attribute, which Node accepts. Save status lives inside the farm menu, so `#save-status` can be asserted by text while the menu is closed; open **Open farm menu** to review it visually. Open **Estate controls** before clicking navigation, zoom, or season controls.

Check invalid input, switching scopes, persistence after reload, import/export when touched, console errors, failed requests, and server logs. Capture screenshots with Playwright and inspect each image. Specs that take screenshots write them only when an environment variable names a folder: `CROP_SCREENSHOTS_DIR` for `tests/browser/seasonal.spec.ts`, `SCENE_SCREENSHOTS_DIR` for `tests/browser/crisis-scene.spec.ts`, and `CRISIS_SCREENSHOTS_DIR` for the `tests/browser/crisis-*.spec.ts` files (the council meeting, Council rules and the farm's popups), such as `CRISIS_SCREENSHOTS_DIR=test-results/crisis-shots pnpm exec playwright test crisis-`. Without them, the specs write no screenshot files. Stop the named instance afterward. Playtest code is dynamically imported only in development; production tests verify tools are absent and instance parameters cannot split player saves.

State is local to the instance and origin. A different port has different storage. Use export/import for a durable handoff to your co-builder.
