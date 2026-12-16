// Loads the built package through both entry points (ESM and CJS) and checks
// that they behave the same. Run after `npm run build`.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esm = await import('../dist/esm/index.js');
const cjs = require('../dist/cjs/index.js');

for (const [name, mod] of [['esm', esm], ['cjs', cjs]]) {
  assert.equal(mod.isValidCnic('35202-1234567-1'), true, `${name}: isValidCnic`);
  assert.equal(mod.formatMobile('03001234567', 'international'), '+92 300 1234567', `${name}: formatMobile`);
  assert.equal(mod.isValidIban('PK36SCBL0000001123456702'), true, `${name}: isValidIban`);
  assert.equal(mod.ibanBankCode('PK36 SCBL 0000 0011 2345 6702'), 'SCBL', `${name}: ibanBankCode`);
  assert.equal(mod.isValidNtn('1234567-8'), true, `${name}: isValidNtn`);
  assert.equal(mod.isValidPostalCode(74200), true, `${name}: isValidPostalCode`);
}

assert.deepEqual(Object.keys(esm).sort(), Object.keys(cjs).filter((k) => k !== '__esModule').sort());

console.log('ESM and CJS builds OK:', Object.keys(esm).sort().join(', '));
