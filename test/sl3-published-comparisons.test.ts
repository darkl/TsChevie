import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { simpsonFrameSL3Reference, simpsonFrameSL3Rows } from './fixtures/SimpsonFrameSL3.ts';
import {
  canonicalSL3CharacterTerms,
  sl3CharacterPhase,
  verifySL3EllipticFixedCharacter,
  verifySL3PublishedNormalization,
  verifySL3PublishedRow,
} from './fixtures/verify-sl3-published.ts';

for (const row of simpsonFrameSL3Rows) {
  it('matches the symbolic nonsplit SL3 chi_rt subfamily on Simpson-Frame ' + row.row, () => {
    verifySL3PublishedRow(api, row);
  });
}

it('checks the negative DL degree and the original determinant-kernel character lattice', () => {
  verifySL3PublishedNormalization(api);
  expect(simpsonFrameSL3Reference.delta).toBe(1);
  expect(simpsonFrameSL3Reference.characterAdmissibility).toBe('q+1 does not divide (q-1)*v');
  expect(simpsonFrameSL3Reference.normalization).toBe('R_T(theta_v)=-chi_rt^((q-1)*v)');
});

it('reduces character phases without reducing any q-polynomial coefficients', () => {
  expect(sl3CharacterPhase(api.q)).toBe(-1n);
  expect(sl3CharacterPhase(new api.LaurentPolynomial([1], -1))).toBe(-1n);
  const terms = canonicalSL3CharacterTerms(api, [
    { coefficient: { valuation: 0, coefficients: ['1', '-1'] }, phase: api.q.add(2).toJSON() },
  ]);
  expect(terms).toEqual([{ phase: '1', coefficient: { valuation: 0, coefficients: ['1', '-1'] } }]);
});

it('rejects a positive Green sign even though the printed irreducible degree is positive', () => {
  const row = simpsonFrameSL3Rows[0];
  expect(() =>
    verifySL3PublishedRow(api, {
      ...row,
      terms: [{ ...row.terms[0], coefficient: { valuation: 0, coefficients: ['1', '1'] } }],
    }),
  ).toThrow(/Full Simpson-Frame/);
});

it('retains the full C7 point when the restricted character cannot distinguish inversion', () => {
  const row = simpsonFrameSL3Rows[2];
  const [first, second] = row.terms;
  expect(() =>
    verifySL3PublishedRow(api, {
      ...row,
      terms: [
        first,
        {
          ...second,
          argument: [{ kind: 'power', value: first.argument[0], exponent: -1 }, second.argument[1]],
        },
      ],
    }),
  ).toThrow(/Full Simpson-Frame/);
  expect(() => verifySL3PublishedRow(api, { ...row, terms: [first, first] })).toThrow(
    /Full Simpson-Frame/,
  );
});

it('matches the three C8 constituents for a nontrivial Frobenius-fixed elliptic theta', () => {
  verifySL3EllipticFixedCharacter(api);
});
