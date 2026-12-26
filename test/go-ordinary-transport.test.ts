import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import {
  elementPower,
  elementProduct,
} from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import { goOuterDatum, type OrthogonalForm } from './fixtures/OrthogonalSimilitudes.ts';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const forms: readonly OrthogonalForm[] = ['split', 'nonsplit'];
const Q = a.q.pow(2);

function ordinary(orthogonal: a.OrthogonalJordanCharacter): a.GOOrdinaryCharacter {
  return {
    row: 'ordinary',
    extension: 1,
    connected: { orthogonal, extension: 1, multiplierCharacter: 'omega' },
  };
}

it('counts the common quadratic phase once per allocation of doubled slots', () => {
  const z = a.symbolicElement('z', { fieldDegree: 2 });
  for (const form of forms) {
    const G = goOuterDatum(5, form);
    const row = ordinary({
      factors: [],
      residual: { rank: 1, form, characterIndex: 0 },
      negative: { rank: 4, characterIndex: 8 },
    });
    // On the exchanged block, two starts of +4 or four pairs for (+2,+2).
    // Each supplies the same phase, leaving just two allocations in the Fourier budget.
    const exchanged = a.goCharacterExpression(
      G,
      row,
      {
        kind: 'nonsquare-outer',
        multiplier: mu,
        scalarRoot: c,
        cycles: [],
        exchanged: { rank: 2 },
      },
      4,
    );
    expect(exchanged.terms).toHaveLength(1);
    expect(exchanged.terms[0].coefficient.equals(Q.add(1).mul(Q.pow(2).add(1)))).toBe(true);

    // On the degree-two GL primary the same weights become 4/4 and 16/8.
    // Twice the split Green row plus the nonsplit one is Q+3 or 3.
    for (const [partition, value] of [
      [[1, 1], Q.add(3)],
      [[2], Q.mul(0).add(3)],
    ] as const) {
      const f = a.goNonsquareOuterCharacterExpression(
        G,
        row,
        {
          multiplier: mu,
          scalarRoot: c,
          cycles: [
            { length: 2, sign: 1, element: z, multiplicity: 2, unipotentPartition: partition },
          ],
          exchanged: { rank: 0 },
        },
        4,
      );
      expect(f.terms).toHaveLength(1);
      expect(f.terms[0].coefficient.equals(value)).toBe(true);
      expect(f.terms[0].orthogonalPhase).toBeUndefined();
    }
  }
});

it('retains the minus sign of the relative determinant when a free cycle consumes the return', () => {
  for (const form of forms) {
    for (const sign of [1, -1] as const) {
      const row = ordinary({
        factors: [{ degree: 1, sign, partition: [2], character: 'k' }],
        residual: { rank: 1, form, characterIndex: 0 },
      });
      const f = a.goCharacterExpression(goOuterDatum(3, form), row, {
        kind: 'nonsquare-outer',
        multiplier: mu,
        scalarRoot: c,
        cycles: [],
        exchanged: { rank: 1 },
      });
      expect(f.terms).toHaveLength(1);
      expect(f.terms[0].coefficient.equals(Q.add(1).mul(sign))).toBe(true);
      const negative = elementProduct([a.symbolicConstant(-1), mu]);
      expect(f.terms[0].theta.argument).toEqual([negative.expression, mu.expression]);
    }
  }
});

it('transports independent free characters in the caller’s order and descends across scalar relifts', () => {
  const z = a.symbolicElement('z', { fieldDegree: 1 });
  const w = a.symbolicElement('w', { fieldDegree: 2, norm: mu });
  const reciprocal = (x: typeof w) => elementProduct([mu, elementPower(x, -1)]);
  const parameter: a.GOClass = {
    kind: 'nonsquare-outer',
    multiplier: mu,
    scalarRoot: c,
    exchanged: { rank: 0 },
    cycles: [
      { length: 1, sign: 1, element: z, multiplicity: 1 },
      { length: 1, sign: -1, element: w, multiplicity: 1 },
    ],
  };
  for (const [form, residualForm] of [
    ['split', 'nonsplit'],
    ['nonsplit', 'split'],
  ] as const) {
    const row = ordinary({
      factors: [
        { degree: 1, sign: -1, partition: [1], character: 'u' },
        { degree: 1, sign: 1, partition: [1], character: 'v' },
      ],
      residual: { rank: 1, form: residualForm, characterIndex: 0 },
    });
    const f = a.pgoCharacterExpression(goOuterDatum(3, form, true), row, parameter);
    expect(f.characterCoordinates.map((d) => d.name)).toEqual(['u', 'v', 'omega']);
    expect(f.terms).toHaveLength(4);
    expect(f.terms.every((t) => t.coefficient.equals(1))).toBe(true);
    for (const x of [w, reciprocal(w)]) {
      for (const y of [z, reciprocal(z)]) {
        expect(f.terms.map((t) => t.theta.argument)).toContainEqual([
          x.expression,
          y.expression,
          mu.expression,
        ]);
      }
    }
    const options = { fieldSize: 5, character: [1, 1, 1] };
    const base = {
      mu: new a.Rational(1, 4),
      c: new a.Rational(1, 8),
      z: 0,
      w: new a.Rational(1, 24),
    };
    const relift = {
      mu: new a.Rational(3, 4),
      c: new a.Rational(3, 8),
      z: new a.Rational(1, 4),
      w: new a.Rational(7, 24),
    };
    const value = f.specialize({ ...options, eigenvalues: base }).value;
    expect(value.equals(0)).toBe(false);
    expect(f.specialize({ ...options, eigenvalues: relift }).value.equals(value)).toBe(true);
    expect(() => f.specialize({ ...options, eigenvalues: base, character: [1, 1, 0] })).toThrow(
      /scalar/,
    );
  }
});
