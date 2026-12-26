import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { goOuterDatum, type OrthogonalForm } from './fixtures/OrthogonalSimilitudes.ts';

const forms: readonly OrthogonalForm[] = ['split', 'nonsplit'];
const one = a.symbolicConstant(1);
const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const plane = { rank: 1, characterIndex: 0 };
const reflection = {
  kind: 'odd-field',
  plusOne: { rank: 1 },
  minusOne: { rank: 0 },
  minusDiscriminant: 1,
  cycles: [],
} as const;

it('orders a pair by the plus O constituent and its conjugate even when given the minus mark', () => {
  for (const form of forms) {
    for (const constituent of ['+', '-'] as const) {
      for (const spinorTwist of [false, true]) {
        for (const extension of [1, -1] as const) {
          const row: a.GOCharacter = {
            row: 'ordinary',
            extension,
            connected: {
              orthogonal: {
                factors: [],
                residual: { ...plane, form },
                negative: plane,
                constituent,
                spinorTwist,
              },
              extension: 'induced',
              multiplierCharacter: 'omega',
            },
          };
          const f = a.goCharacterExpression(goOuterDatum(2, form), row, {
            kind: 'square-outer',
            multiplier: one,
            scalarRoot: one,
            orthogonal: reflection,
          });
          // The two ordered O traces are (q+1,0) or (1,q) in the native split
          // and nonsplit labels respectively. The second acquires the spin sign.
          let degree = a.q.add(1).pow(2);
          let expected = a.q.add(1);
          if (form === 'nonsplit') {
            degree = a.q.pow(2).add(1);
            if (spinorTwist) {
              expected = a.q.neg().add(1);
            }
          }
          expect(f.degree.equals(degree)).toBe(true);
          expect(f.terms).toHaveLength(1);
          expect(f.terms[0].coefficient.equals(expected.mul(extension))).toBe(true);
          const g = a.goCharacterExpression(goOuterDatum(2, form), row, {
            kind: 'nonsquare-outer',
            multiplier: mu,
            scalarRoot: c,
            exchanged: { rank: 0 },
            cycles: [{ length: 1, sign: 1, multiplicity: 1, element: one }],
          });
          expect(g.degree.equals(degree)).toBe(true);
          expect(g.terms).toEqual([]);
        }
      }
    }
  }
});

it('takes one PGO label through all four class branches, including nontrivial scalar relifts', () => {
  for (const form of forms) {
    const G = goOuterDatum(2, form, true);
    const V = goOuterDatum(2, form);
    const characterIndex = a.unipotentCharacters(V).characters.findIndex((x) => x.degree.equals(1));
    const row: a.GOCharacter = {
      row: 'ordinary',
      extension: -1,
      connected: {
        orthogonal: { factors: [], residual: { rank: 2, form, characterIndex } },
        extension: -1,
        multiplierCharacter: 'omega',
      },
    };
    const identity = a
      .evenOrthogonalClassTypes(V, { scope: 'all' })
      .classInfo({ primary: [], plusOne: { rank: 2, form } }).parameter;
    const z = a.symbolicElement('z', { fieldDegree: 1 });
    const options = {
      fieldSize: 5,
      character: [2],
      eigenvalues: { mu: new a.Rational(1, 2), z: new a.Rational(1, 4) },
    };
    const square = { multiplier: mu, scalarRoot: z };
    const supplied = { ...identity };
    const proper = a.pgoCharacterExpression(G, row, {
      kind: 'connected',
      class: { kind: 'square', ...square, orthogonal: supplied },
    });
    supplied.orientation = 'odd';
    if (proper.parameter.kind !== 'connected' || proper.parameter.class.kind !== 'square') {
      throw new Error('Expected a proper class of square multiplier');
    }
    expect(Object.isFrozen(proper.parameter.class.orthogonal)).toBe(true);
    expect(proper.parameter.class.orthogonal.orientation).toBe(identity.orientation);
    const outer = a.pgoCharacterExpression(G, row, {
      kind: 'square-outer',
      ...square,
      orthogonal: reflection,
    });
    expect(proper.specialize(options).value.equals(1)).toBe(true);
    expect(outer.specialize(options).value.equals(-1)).toBe(true);
    expect(() => outer.specialize({ ...options, character: [1] })).toThrow(/scalar/);
    expect(() =>
      outer.specialize({ ...options, eigenvalues: { mu: 0, z: new a.Rational(1, 4) } }),
    ).toThrow();
    const twist = {
      fieldSize: 5,
      character: [2],
      eigenvalues: { mu: new a.Rational(1, 4), c: new a.Rational(1, 8) },
    };
    const first = a.pgoCharacterExpression(G, row, {
      kind: 'connected',
      class: {
        kind: 'nonsquare',
        multiplier: mu,
        scalarRoot: c,
        orientation: 'even',
        cycles: [],
        exchanged: { rank: 1, form },
      },
    });
    const second = a.pgoCharacterExpression(G, row, {
      kind: 'nonsquare-outer',
      multiplier: mu,
      scalarRoot: c,
      cycles: [{ length: 1, sign: 1, element: one, multiplicity: 1 }],
      exchanged: { rank: 0 },
    });
    expect(first.specialize(twist).value.equals(1)).toBe(true);
    expect(second.specialize(twist).value.equals(-1)).toBe(true);
  }
});

it('distinguishes induction to GO from induction to GSO and rejects an incompatible stabilizer', () => {
  const G = goOuterDatum(2, 'split');
  const connected: a.GSOCharacter = {
    orthogonal: { factors: [], residual: { rank: 2, characterIndex: 3 }, spinorTwist: true },
    extension: 1,
    multiplierCharacter: 'omega',
  };
  const row: a.GOCharacter = { row: 'ordinary', connected, extension: 'induced' };
  const parameter: a.GOClass = {
    kind: 'square-outer',
    multiplier: one,
    scalarRoot: one,
    orthogonal: reflection,
  };
  expect(a.goCharacterExpression(G, row, parameter).degree.equals(2)).toBe(true);
  expect(a.pgoCharacterExpression(goOuterDatum(2, 'split', true), row, parameter).terms).toEqual(
    [],
  );
  expect(() => a.goCharacterExpression(G, { ...row, extension: 1 }, parameter)).toThrow(/induc/i);
});

it('keeps the integral spin correction and the coupled norm residue in the original frame', () => {
  const w = a.symbolicElement('w', { fieldDegree: 2, norm: mu });
  const parameter: a.GOClass = {
    kind: 'nonsquare-outer',
    multiplier: mu,
    scalarRoot: c,
    exchanged: { rank: 0 },
    cycles: [{ length: 1, sign: -1, multiplicity: 2, element: w, unipotentPartition: [2] }],
  };
  for (const form of forms) {
    const label: a.GOCharacter = {
      row: 'ordinary',
      extension: 1,
      connected: {
        extension: 1,
        multiplierCharacter: 'omega',
        orthogonal: {
          negativePlane: { form },
          spinorTwist: true,
          factors: [{ degree: 1, sign: -1, partition: [1, 1], character: 'k' }],
        },
      },
    };
    const f = a.pgoCharacterExpression(goOuterDatum(3, form, true), label, parameter);
    // The U2 Steinberg determinant on this regular partition is mu.
    // Its exponent is k+(q+1)/2, with an extra -1 on mu in the split form.
    const shift = new a.RationalLaurentPolynomial(a.q.add(1), 2);
    expect(f.terms).toHaveLength(1);
    const [term] = f.terms;
    expect(term.coefficient.equals(1)).toBe(true);
    expect(term.theta.argument).toEqual([mu.expression, mu.expression]);
    expect(term.orthogonalPhase?.[0]).toEqual({ argument: mu.expression, exponent: shift });
    let omega = 1;
    if (form === 'split') {
      expect(term.orthogonalPhase?.[1]?.exponent.equals(-1)).toBe(true);
    } else {
      omega = 0;
      expect(term.orthogonalPhase).toHaveLength(1);
    }
    const options = {
      fieldSize: 5,
      eigenvalues: { mu: new a.Rational(1, 4), c: new a.Rational(1, 8), w: new a.Rational(1, 24) },
    };
    const first = f.specialize({ ...options, character: [1, omega] });
    expect(first.value.equals(1)).toBe(true);
    const reduced = f.specialize({ ...options, character: [7, omega - 2] });
    expect(first.value.equals(reduced.value)).toBe(true);
    expect(() => f.specialize({ ...options, character: [1, omega + 1] })).toThrow(/scalar/);
  }
});

it('agrees with independent singular-line branching when marked and unmarked cycles meet', () => {
  const z = a.symbolicElement('z', { fieldDegree: 1 });
  for (const form of forms) {
    const records = a.unipotentCharacters(goOuterDatum(3, form)).characters;
    const characterIndex = records.findIndex((row) => row.degree.equals(1));
    const G = goOuterDatum(4, form);
    const label: a.GOCharacter = {
      row: 'ordinary',
      extension: 1,
      connected: {
        extension: 1,
        multiplierCharacter: 'omega',
        orthogonal: {
          residual: { rank: 3, form, characterIndex },
          factors: [{ degree: 1, sign: 1, partition: [1], character: 'k' }],
        },
      },
    };
    for (const partition of [[1, 1, 1], [2, 1], [3]]) {
      const parameter: a.GOClass = {
        kind: 'nonsquare-outer',
        multiplier: mu,
        scalarRoot: c,
        exchanged: { rank: 0 },
        cycles: [
          { length: 1, sign: 1, multiplicity: 3, element: z, unipotentPartition: partition },
        ],
      };
      const ordinary = a.goCharacterExpression(G, label, parameter);
      const weighted = a.goNonsquareOuterCharacterExpression(
        G,
        { row: 'weighted-line', extension: 1, multiplierCharacter: 'omega', lineCharacter: 'k' },
        parameter,
      );
      expect(ordinary.degree.equals(weighted.degree)).toBe(true);
      expect(ordinary.terms.map((t) => t.theta)).toEqual(weighted.terms.map((t) => t.theta));
      for (const [i, term] of ordinary.terms.entries()) {
        expect(canonicalPolynomial(term.coefficient)).toEqual(
          canonicalPolynomial(weighted.terms[i].coefficient),
        );
      }
      expect(() => a.goCharacterExpression(G, label, parameter, 1)).toThrow(/maximumTerms/);
    }
  }
});
