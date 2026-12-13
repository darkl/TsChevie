import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { g2LiteratureReference, g2MixedLiteratureRows } from './fixtures/G2Literature.ts';
import {
  reduceG2CoxeterPower,
  verifyG2CoxeterTransport,
  verifyG2GenericCharacterEntry,
  verifyG2MixedLiterature,
} from './fixtures/verify-g2-literature.ts';

it('checks the q-free Coxeter transport against Oi separately from character-table data', () => {
  verifyG2CoxeterTransport(api);
  expect(g2LiteratureReference.transport.kind).toBe(
    'torus transport, not a generic character-table row',
  );
});

for (const row of g2MixedLiteratureRows) {
  for (const field of row.referenceFields) {
    it(
      'matches the literature-derived mixed formula on ' +
        row.name +
        ' at reference field ' +
        field,
      () => {
        verifyG2MixedLiterature(api, row, field);
      },
    );
  }
  it('preserves the mixed formula after paired-root reversal on ' + row.name, () => {
    verifyG2MixedLiterature(api, row, row.referenceFields[0], true);
  });
}

it('normalizes Laurent exponents in the torus relation without reducing Green coefficients', () => {
  expect(reduceG2CoxeterPower(api, new api.LaurentPolynomial([1], -1)).toJSON()).toEqual(
    api.q.neg().add(1).toJSON(),
  );
  expect(reduceG2CoxeterPower(api, api.q.pow(7)).toJSON()).toEqual(api.q.toJSON());
  expect(reduceG2CoxeterPower(api, new api.LaurentPolynomial([1], -6)).toJSON()).toEqual(
    new api.LaurentPolynomial([1]).toJSON(),
  );
});

it('matches the independent generic X3/k_{3,1} entry with q and theta still formal', () => {
  verifyG2GenericCharacterEntry(api);
  expect(g2LiteratureReference.genericRow.character).toBe('X_3');
  expect(g2LiteratureReference.genericRow.class).toBe('k_{3,1}');
  expect(g2LiteratureReference.genericRow.fieldCondition).toBe('q=1 (mod 12)');
});
