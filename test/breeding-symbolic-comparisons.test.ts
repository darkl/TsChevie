import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { breedingBorelReference, breedingBorelRows } from './fixtures/BreedingTable8.ts';
import {
  canonicalBreedingTerms,
  verifyBreedingBorelRow,
} from './fixtures/verify-breeding-table-eight.ts';

for (const row of breedingBorelRows) {
  it(
    'agrees coefficientwise with the unevaluated characters in Breeding Table 8 ' + row.row,
    () => {
      verifyBreedingBorelRow(api, row);
    },
  );
}

it('pins the published row, coordinate and field conventions independently of q', () => {
  expect(breedingBorelReference.version).toBe('arXiv:1104.0705v2, 2016-04-24');
  expect(breedingBorelReference.characters).toEqual(['chi1', 'chi2', 'sigma']);
  expect(breedingBorelReference.eigenvalueBasis).toEqual(['z', 'r', 's']);
  expect(breedingBorelReference.characteristic).toBe('odd');
  expect(breedingBorelRows.map((row) => row.row)).toEqual(['C1', 'C3', 'C4', 'C5', 'C6']);
});

it('canonicalizes products, negative powers, row order and exact q coefficient collection', () => {
  const x: api.EigenvalueExpression = { kind: 'eigenvalue', name: 'x', degree: 1 };
  const mu: api.EigenvalueExpression = { kind: 'eigenvalue', name: 'mu', degree: 1 };
  const one: api.EigenvalueExpression = { kind: 'constant', value: 1 };
  const f: api.DeligneLusztigExpressionTerm = {
    coefficient: new api.LaurentPolynomial([1, 1]),
    theta: { kind: 'theta', argument: [x, one, mu] },
  };
  const reciprocal: api.EigenvalueExpression = {
    kind: 'product',
    factors: [mu, { kind: 'power', value: x, exponent: -1 }, x],
  };
  const alternate: api.DeligneLusztigExpressionTerm[] = [
    {
      coefficient: new api.LaurentPolynomial([0, 1]),
      theta: { kind: 'theta', argument: [x, one, reciprocal] },
    },
    {
      coefficient: new api.LaurentPolynomial([1]),
      theta: { kind: 'theta', argument: [x, one, mu] },
    },
  ];
  const alignment = { x: [1, 0, 0] as const, mu: [2, 1, 0] as const };
  expect(canonicalBreedingTerms(alternate, alignment)).toEqual(
    canonicalBreedingTerms([f], alignment),
  );
  expect(canonicalBreedingTerms([...alternate].reverse(), alignment)).toEqual(
    canonicalBreedingTerms([f], alignment),
  );
  const wrong: api.DeligneLusztigExpressionTerm = {
    ...f,
    theta: { kind: 'theta', argument: [x, one, one] },
  };
  expect(canonicalBreedingTerms([wrong], alignment)).not.toEqual(
    canonicalBreedingTerms([f], alignment),
  );
});
