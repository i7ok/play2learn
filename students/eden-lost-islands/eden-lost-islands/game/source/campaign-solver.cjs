const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const sandbox = {
  atlasData: JSON.parse(read('maps.json')),
  structuredClone,
};
// Both the HTML build and this entry point consume the same trusted project files.
const { B, establish } = vm.runInNewContext(
  read('core.js') + '\n' + read('world.js') + '\n;({B, establish})',
  sandbox,
  { timeout: 1000 }
);
const seed = Number(process.argv[2] ?? 41);
const parent = establish(5).lines.find(line => line.g[3] === 2 && line.g[5] === 2 && line.g[0] === 1);
const result = B.seedStep(parent, seed, 'G', B.focusGene(5, parent));
console.log(JSON.stringify({parent, ...result}, null, 2));
