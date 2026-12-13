import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { simpsonFrameSU3Reference, simpsonFrameSU3Rows } from './fixtures/SimpsonFrameSU3.ts';
import {
  canonicalSU3PublishedTerms,
  reduceSU3Power,
  verifySU3PublishedRow,
} from './fixtures/verify-su3-published.ts';

for (const row of simpsonFrameSU3Rows) {
  it('matches the symbolic SU3 chi_rt column on Simpson-Frame ' + row.row, () => {
    verifySU3PublishedRow(api, row);
  });
}

it('aligns the two papers primitive generators and keeps the character admissibility', () => {
  expect(simpsonFrameSU3Reference.hoyerNebeTorusGenerator).toBe('tau');
  expect(simpsonFrameSU3Reference.simpsonFrameTorusGenerator).toBe('sigma');
  expect(simpsonFrameSU3Reference.simpsonFrameCharacterRoot).toBe('eta');
  expect(simpsonFrameSU3Reference.delta).toBe(-1);
  expect(simpsonFrameSU3Reference.characterAdmissibility).toBe(
    'q-1 does not divide v; v is modulo q^2-1 and v~-q*v',
  );
  // The Hoyer-Nebe real-family power q+1 kills the norm-one argument algebraically.
  // This does not choose a numerical character or assert that all printed indices are generic.
  expect(reduceSU3Power(api, api.q.add(1), 'q+1').isZero).toBe(true);
  expect(api.q.add(1).mul(api.q.sub(1)).equals(api.q.pow(2).sub(1))).toBe(true);
});

it('keeps SU3 in the original lattice and rejects the adjoint PGU datum as a substitute', () => {
  const adjoint = api.rootdatum('psu', 3);
  if (!(adjoint instanceof api.RootDatumCoset)) {
    throw new Error('The adjoint unitary datum must retain its graph Frobenius');
  }
  expect(() => api.specialUnitaryClassTypes(adjoint)).toThrow();
});

it('normalizes equivalent argument trees and detects the inverse-q sign without specializing', () => {
  const x: api.EigenvalueExpression = { kind: 'eigenvalue', name: 'x', degree: 2 };
  const b: api.EigenvalueExpression = { kind: 'eigenvalue', name: 'b', degree: 2 };
  const alignment = { x: new api.LaurentPolynomial([1]), b: api.q.sub(1) };
  const f: api.DeligneLusztigExpressionTerm = {
    coefficient: new api.LaurentPolynomial([1, 1]),
    theta: { kind: 'theta', argument: [x, b] },
  };
  const same: api.DeligneLusztigExpressionTerm[] = [
    {
      coefficient: api.q,
      theta: { kind: 'theta', argument: [{ kind: 'frobenius', value: x, power: 2 }, b] },
    },
    {
      coefficient: new api.LaurentPolynomial([1]),
      theta: {
        kind: 'theta',
        argument: [
          x,
          {
            kind: 'product',
            factors: [
              { kind: 'power', value: x, exponent: -1 },
              { kind: 'frobenius', value: x, power: 1 },
            ],
          },
        ],
      },
    },
  ];
  expect(canonicalSU3PublishedTerms(api, same, alignment, 'q^2-1')).toEqual(
    canonicalSU3PublishedTerms(api, [f], alignment, 'q^2-1'),
  );
  const plus: api.DeligneLusztigExpressionTerm = {
    ...f,
    theta: { kind: 'theta', argument: [{ kind: 'frobenius', value: x, power: 1 }, b] },
  };
  const minus: api.DeligneLusztigExpressionTerm = {
    ...f,
    theta: {
      kind: 'theta',
      argument: [{ kind: 'power', value: plus.theta.argument[0], exponent: -1 }, b],
    },
  };
  expect(canonicalSU3PublishedTerms(api, [plus], alignment, 'q^2-1')).not.toEqual(
    canonicalSU3PublishedTerms(api, [minus], alignment, 'q^2-1'),
  );
});

it('uses one exact schema even when fixture keys and term order differ', () => {
  const row = simpsonFrameSU3Rows[2];
  verifySU3PublishedRow(api, {
    ...row,
    terms: [...row.terms].reverse().map((term) => ({
      coefficient: {
        coefficients: term.coefficient.coefficients,
        valuation: term.coefficient.valuation,
      },
      arguments: term.arguments.map((p) => ({
        coefficients: p.coefficients,
        valuation: p.valuation,
      })) as [(typeof term.arguments)[0], (typeof term.arguments)[1]],
    })),
  });
});
