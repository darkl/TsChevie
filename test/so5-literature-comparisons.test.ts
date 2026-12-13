import { it } from 'vitest';
import * as api from '../src/index.js';
import { so5LiteratureRows } from './fixtures/SO5Literature.ts';
import {
  verifySO5LiteratureDegree,
  verifySO5LiteratureFrame,
  verifySO5LiteratureRow,
} from './fixtures/verify-so5-literature.ts';

it('matches the published PGSp4-to-SO5 vector frame, quotient lattice and Frobenius', () => {
  verifySO5LiteratureFrame(api);
});

for (const row of so5LiteratureRows) {
  it('matches the literal SO5 symbolic image of Breeding Table 9 ' + row.sourceClass, () => {
    verifySO5LiteratureRow(api, row);
  });
}

it('fixes the negative Deligne–Lusztig degree independently of the class values', () => {
  verifySO5LiteratureDegree(api);
});
