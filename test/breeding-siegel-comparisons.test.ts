import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  breedingSiegelReference,
  breedingSiegelRows,
  breedingSiegelSourceArguments,
} from './fixtures/BreedingTable9.ts';
import {
  breedingSiegelFormula,
  canonicalBreedingSiegelTerms,
  verifyBreedingGL2Sign,
  verifyBreedingSiegelRow,
} from './fixtures/verify-breeding-table-nine.ts';

for (const row of breedingSiegelRows) {
  it('agrees with the symbolic cuspidal conversion of Breeding Table 9 ' + row.row, () => {
    verifyBreedingSiegelRow(api, row);
  });
}

it('calibrates the negative GL2 cuspidal sign before Siegel induction', () => {
  verifyBreedingGL2Sign(api);
});

it('keeps a and a^q distinct and sigma(mu) formal under the prescribed norm', () => {
  const formula = breedingSiegelFormula(api, breedingSiegelRows[0]);
  const source = breedingSiegelSourceArguments.map((argument) => ({
    coefficient: new api.LaurentPolynomial([1, 1]),
    theta: { kind: 'theta' as const, argument },
  }));
  const expected = canonicalBreedingSiegelTerms(source);
  expect(canonicalBreedingSiegelTerms(formula.terms)).toEqual(expected);

  const collapsed = formula.terms.map((term) => ({
    ...term,
    theta: { kind: 'theta' as const, argument: formula.terms[0].theta.argument },
  }));
  expect(canonicalBreedingSiegelTerms(collapsed)).not.toEqual(expected);
  const trivialMultiplier = formula.terms.map((term) => ({
    ...term,
    theta: {
      kind: 'theta' as const,
      argument: [term.theta.argument[0], { kind: 'constant' as const, value: 1 as const }],
    },
  }));
  expect(canonicalBreedingSiegelTerms(trivialMultiplier)).not.toEqual(expected);
});

it('pins the source and verifies the generator norm without a numerical field size', () => {
  expect(breedingSiegelReference.table).toBe(9);
  expect(breedingSiegelReference.printedPage).toBe(23);
  expect(breedingSiegelReference.characteristic).toBe('odd');
  expect(breedingSiegelReference.characters).toEqual(['Lambda', 'sigma']);
  expect(breedingSiegelReference.gl2CuspidalSign).toBe(-1);
  expect(breedingSiegelReference.deligneLusztigInductionSign).toBe(-1);
  expect(breedingSiegelRows.map((row) => row.row)).toEqual(['D2', 'D5']);

  // With gamma=vartheta^(q+1), the coefficient of k in the two norm
  // exponents differs by q^2-1; the coefficient of i agrees exactly.
  const qPlusOne = new api.LaurentPolynomial([1, 1]);
  expect(qPlusOne.pow(2).sub(qPlusOne.mul(2)).toJSON()).toEqual({
    valuation: 0,
    coefficients: ['-1', '0', '1'],
  });
});
