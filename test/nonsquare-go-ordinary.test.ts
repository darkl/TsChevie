import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import {
  elementPower,
  elementProduct,
} from '../src/unipotent/class-functions/symbolic/SymbolicElementArithmetic.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { goOuterDatum, type OrthogonalForm } from './fixtures/OrthogonalSimilitudes.ts';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const w = a.symbolicElement('w', { fieldDegree: 2, norm: mu });
const forms: readonly OrthogonalForm[] = ['split', 'nonsplit'];
const plane = { rank: 1, characterIndex: 0 };
const Q = a.q.pow(2);
const one = a.q.pow(0);
const zero = a.q.mul(0);

function ordinary(
  orthogonal: a.OrthogonalJordanCharacter,
  extension: 1 | -1 = 1,
  lift: a.GSOCharacter['extension'] = 1,
): a.GOOrdinaryCharacter {
  return {
    row: 'ordinary',
    extension,
    connected: { orthogonal, extension: lift, multiplierCharacter: 'omega' },
  };
}

function point(
  rank: number,
  unipotentLabel?: string,
  cycles: a.GONonsquareOuterClass['cycles'] = [],
): a.GONonsquareOuterClass {
  return {
    multiplier: mu,
    scalarRoot: c,
    cycles,
    exchanged: { rank, ...(unipotentLabel !== undefined && { unipotentLabel }) },
  };
}

function opposite(form: OrthogonalForm): OrthogonalForm {
  if (form === 'split') {
    return 'nonsplit';
  }
  return 'split';
}

it('directs a multiplier pair to Clifford induction', () => {
  const row = ordinary({
    residual: { rank: 2, characterIndex: 3 },
    spinorTwist: true,
    factors: [],
  });
  const parameter = point(0, undefined, [
    { length: 1, sign: 1, multiplicity: 1, element: a.symbolicConstant(1) },
  ]);
  expect(() =>
    a.goNonsquareOuterCharacterExpression(goOuterDatum(2, 'split'), row, parameter),
  ).toThrow(/induc/i);
});

it('orders the two SO4 forks, connected lifts and GO signs independently', () => {
  for (const form of forms) {
    const G = goOuterDatum(3, form);
    for (const [characterIndex, sigma] of [
      [1, 1],
      [2, -1],
    ] as const) {
      for (const lift of [1, -1] as const) {
        for (const extension of [1, -1] as const) {
          const row = ordinary(
            { factors: [], residual: { ...plane, form }, negative: { rank: 2, characterIndex } },
            extension,
            lift,
          );
          for (const [label, expected] of [
            [undefined, Q.add(1)],
            ['2', one],
          ] as const) {
            const f = a.goNonsquareOuterCharacterExpression(G, row, point(1, label));
            expect(f.terms).toHaveLength(1);
            expect(f.terms[0].quadraticMinusOne).toBe(true);
            expect(f.terms[0].coefficient.equals(expected.mul(-sigma * extension * lift))).toBe(
              true,
            );
            expect(f.terms[0].theta.argument).toEqual([mu.expression]);
          }
        }
      }
    }
  }
});

it('descends the second symbol and keeps the two square root choices at q=3 and q=5', () => {
  for (const form of forms) {
    const row = ordinary({
      factors: [],
      residual: { ...plane, form },
      negative: { rank: 2, characterIndex: 1 },
    });
    const f = a.projectiveOrthogonalOuterCharacterExpression(
      goOuterDatum(3, form, true),
      row,
      point(1),
    );
    for (const [q, delta] of [
      [3, -1],
      [5, 1],
    ] as const) {
      for (const root of [1, q]) {
        const options = {
          fieldSize: q,
          eigenvalues: { mu: new a.Rational(1, q - 1), c: new a.Rational(root, 2 * (q - 1)) },
        };
        expect(
          f.specialize({ ...options, character: [0] }).value.equals(-delta * (q * q + 1)),
        ).toBe(true);
        expect(
          f.specialize({ ...options, character: [(q - 1) / 2] }).value.equals(delta * (q * q + 1)),
        ).toBe(true);
        if (q > 3) {
          expect(() => f.specialize({ ...options, character: [1] })).toThrow(/scalar/);
        }
      }
    }
  }
});

// Half sum and difference of the positive B2 Green rows at q² in classical-bc.json.
// The native D4 indices and their opposite forks come from unipotent-characters-d.json.
it('retains the two doubled positive cycle types and both rational marks on the B2 return', () => {
  const lines = Q.add(1).mul(Q.pow(2).add(1));
  const cases = [
    ['11111', lines, Q.mul(lines)],
    ['311(11)', Q.add(1), Q.mul(2)],
    ['311(2)', Q.add(1), zero],
    ['221', Q.pow(2).add(Q).add(1), Q],
    ['5', one, zero],
  ] as const;
  for (const form of forms) {
    for (const [label, trivial, steinberg] of cases) {
      for (const [characterIndex, expected] of [
        [8, trivial],
        [7, trivial.neg()],
        [1, steinberg],
        [0, steinberg.neg()],
      ] as const) {
        const row = ordinary({
          factors: [],
          residual: { ...plane, form },
          negative: { rank: 4, characterIndex },
        });
        const f = a.goNonsquareOuterCharacterExpression(
          goOuterDatum(5, form),
          row,
          point(2, label),
        );
        expect(f.terms).toHaveLength(Number(!expected.isZero));
        expect(f.terms[0]?.quadraticMinusOne).toBeUndefined();
        expect((f.terms[0]?.coefficient ?? zero).equals(expected)).toBe(true);
      }
    }
  }
});

it('collects repeated U2 starts with the correct Ennola weights on both Jordan partitions', () => {
  const v = elementProduct([mu, elementPower(w, -1)]);
  for (const form of forms) {
    for (const unipotentPartition of [[2], [1, 1]]) {
      const parameter = point(0, undefined, [
        { length: 1, sign: -1, element: w, multiplicity: 2, unipotentPartition },
      ]);
      let R = zero;
      if (unipotentPartition.length === 2) {
        R = a.q;
      }
      for (const [partition, square, product] of [
        [[2], one.neg(), R.sub(1)],
        [[1, 1], R.neg(), one.sub(R)],
      ] as const) {
        const row = ordinary({
          residual: { ...plane, form },
          factors: [{ degree: 1, sign: -1, character: 'k', partition }],
        });
        const f = a.goNonsquareOuterCharacterExpression(goOuterDatum(3, form), row, parameter);
        expect(f.characterCoordinates.map((d) => [d.name, d.multiplierPower])).toEqual([
          ['k', 2],
          ['omega', undefined],
        ]);
        expect(f.terms).toHaveLength(1 + 2 * Number(!square.isZero));
        for (const [start, expected] of [
          [elementPower(w, 2), square],
          [elementPower(v, 2), square],
          [mu, product],
        ] as const) {
          const term = f.terms.find(
            (t) =>
              JSON.stringify(t.theta.argument) ===
              JSON.stringify([start.expression, mu.expression]),
          );
          expect((term?.coefficient ?? zero).equals(expected)).toBe(true);
        }
      }
    }
  }
});

it('uses one U3 Green row for a doubled slot and a free slot on the same primary', () => {
  for (const form of forms) {
    const row = ordinary({
      factors: [{ degree: 1, sign: -1, partition: [1], character: 'k' }],
      residual: { ...plane, form: opposite(form) },
      negative: { rank: 2, characterIndex: 1 },
    });
    for (const [partition, value] of [
      [[1, 1, 1], a.q.pow(3).add(1)],
      [[2, 1], one],
      [[3], one],
    ] as const) {
      const parameter = point(0, undefined, [
        { length: 1, sign: -1, element: w, multiplicity: 3, unipotentPartition: partition },
      ]);
      const f = a.goNonsquareOuterCharacterExpression(goOuterDatum(4, form), row, parameter);
      expect(f.terms).toHaveLength(2);
      expect(
        f.terms.every((t) => t.coefficient.equals(value.neg()) && t.orthogonalPhase === undefined),
      ).toBe(true);
    }
  }
});

it('transports an individual nonuniform row and all six starts of a GL or U primary', () => {
  const q4 = Q.pow(2);
  const q8 = q4.pow(2);
  const cases = [
    ['531(11,11)', q4.mul(3).add(q8)],
    ['531(11,2)', q8.sub(q4)],
    ['531(2,11)', q4.sub(q8)],
    ['531(2,2)', q4.sub(q8)],
  ] as const;
  for (const [form, characterIndex, epsilon] of [
    ['split', 56, 1],
    ['nonsplit', 185, -1],
  ] as const) {
    for (const sign of [1, -1] as const) {
      let ambient: OrthogonalForm = form;
      let z = a.symbolicElement('z', { fieldDegree: 3 });
      if (sign === -1) {
        ambient = opposite(form);
        z = a.symbolicElement('z', { fieldDegree: 6, norm: mu, normToDegree: 3 });
      }
      const row = ordinary({
        residual: { rank: 9, form, characterIndex },
        factors: [{ degree: 3, sign, partition: [1], character: 'k' }],
      });
      for (const [label, value] of cases) {
        const f = a.goNonsquareOuterCharacterExpression(
          goOuterDatum(12, ambient),
          row,
          point(4, label, [{ length: 3, sign, multiplicity: 1, element: z }]),
        );
        expect(f.terms).toHaveLength(6);
        const expected = new a.RationalLaurentPolynomial(value.mul(epsilon), 4);
        for (const term of f.terms) {
          expect(term.theta.argument[1]).toEqual(mu.expression);
          expect(canonicalPolynomial(term.coefficient)).toEqual(canonicalPolynomial(expected));
        }
      }
    }
  }
}, 30_000);

it('swaps fixed symbols and transports spin, embedding parity and the unitary determinant', () => {
  const z = a.symbolicElement('z', { fieldDegree: 2 });
  const y = a.symbolicElement('y', { fieldDegree: 4, norm: mu, normToDegree: 2 });
  for (const form of forms) {
    for (const orientation of ['even', 'odd'] as const) {
      const row = ordinary({
        residual: { rank: 2, characterIndex: 1 },
        negativePlane: { form: opposite(form) },
        spinorTwist: true,
        orientation,
        factors: [{ degree: 2, sign: -1, partition: [1], character: 'k' }],
      });
      const f = a.goNonsquareOuterCharacterExpression(
        goOuterDatum(5, form),
        row,
        point(0, undefined, [
          { length: 2, sign: 1, multiplicity: 1, element: z },
          { length: 2, sign: -1, multiplicity: 1, element: y },
        ]),
      );
      expect(f.terms).toHaveLength(4);
      for (const term of f.terms) {
        expect(term.coefficient.equals(2 * (-1) ** Number(orientation === 'odd'))).toBe(true);
        expect(term.orthogonalPhase).toEqual([
          { argument: z.expression, exponent: new a.RationalLaurentPolynomial(Q.sub(1), 2) },
          {
            argument: term.theta.argument[0],
            exponent: new a.RationalLaurentPolynomial(Q.add(1), 2),
          },
        ]);
      }
    }
  }
});

it('checks free orbits and scalar descent even when each ordered trace vanishes', () => {
  for (const form of forms) {
    for (const constituent of ['+', '-'] as const) {
      for (const extension of [1, -1] as const) {
        const row = ordinary(
          {
            factors: [{ degree: 1, sign: 1, partition: [1], character: 'k' }],
            residual: { ...plane, form },
            negativePlane: { form: 'split' },
            constituent,
          },
          extension,
          'induced',
        );
        const f = a.projectiveOrthogonalOuterCharacterExpression(
          goOuterDatum(3, form, true),
          row,
          point(1),
        );
        expect(f.terms).toEqual([]);
        const options = {
          fieldSize: 7,
          eigenvalues: { mu: new a.Rational(1, 6), c: new a.Rational(1, 12) },
        };
        expect(f.specialize({ ...options, character: [1, 1] }).value.equals(0)).toBe(true);
        expect(() => f.specialize({ ...options, character: [0, 0] })).toThrow(/regular|orbit|dual/);
        expect(() => f.specialize({ ...options, character: [1, 0] })).toThrow(/scalar/);
      }
    }
  }
});
