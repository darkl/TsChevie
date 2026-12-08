import { it } from 'vitest';
import * as api from '../src/index.js';
import {
  scalarSymbolicCases,
  verifyScalarIdentity,
  verifyScalarSymbolicCase,
} from './fixtures/verify-deligne-lusztig-scalar.ts';

for (const form of ['sp', 'csp'] as const) {
  it(`constructs the scalar semisimple signed degree for ${form}`, () => {
    verifyScalarIdentity(api, form);
  });
}

for (const c of scalarSymbolicCases()) {
  it(`constructs the exact scalar Green coefficient: ${c.form} p=${c.characteristic} ${c.label}`, () => {
    verifyScalarSymbolicCase(api, c);
  });
}
