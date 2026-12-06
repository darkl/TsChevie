import type { OracleFixtureMap } from './fixtures/OracleFixtureTypes.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { it } from 'vitest';
import * as api from '../src/index.js';
import {
  verifyGSpinInventory,
  verifyGSpinCase,
  verifySpinTorusCase,
  verifyEvenTwistedGSpinCase,
} from './fixtures/verify-gspin-values.ts';

const fixture = readFixture('gspin-values.json', new URL('./fixtures/oracles/gspin-values.json', import.meta.url));
const spin = readFixture('spin-values.json', new URL('./fixtures/oracles/spin-values.json', import.meta.url));

it('pins complete GSpin coefficients, ambient Frobenius and both column conventions', () => {
  verifyGSpinInventory(fixture);
});

for (const entry of fixture.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    if (entry[kind] === undefined) {
      continue;
    }

    it(`GSpin${entry.dimension} p=${entry.characteristic} twisted=${entry.twisted} central inversion=${entry.invertCenter}: exact ${kind} in both column modes`, () => {
      verifyGSpinCase(api, entry, kind);
    }, 600000);
  }
}

for (const entry of spin.cases) {
  for (const kind of ['green', 'unipotent'] as const) {
    it(`Spin${entry.dimension} × Gm ${entry.family} field branch ${entry.fieldBranch}: exact ${kind} in both column modes`, () => {
      verifySpinTorusCase(api, entry, kind);
    }, 600000);
  }
}

it('checks characteristic-two twisted GSpin values by independent ordinary/nonuniform recomposition', () => {
  const independent = readFixture('even-twisted-d-values.json', new URL('./fixtures/oracles/even-twisted-d-values.json', import.meta.url));
  const green = fixture.cases.find((entry) => entry.characteristic === 2 && entry.twisted);
  verifyEvenTwistedGSpinCase(api, green, independent.cases[0]);
});
