// Runs the draft's tests without a browser: `npm run test:draft` in crisis-layer/.
globalThis.CONTENT = require('./content.json');
const { sim } = require('./engine.js');
process.exit(sim.tests() ? 0 : 1);
