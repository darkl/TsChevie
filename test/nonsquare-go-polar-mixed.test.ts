import { expect, it } from 'vitest';
import * as a from '../src/index.js';

type PolarRow = 'polar-r' | 'polar-s';
type Form = 'split' | 'nonsplit';
const forms = ['split', 'nonsplit'] as const;
const rows = ['polar-r', 'polar-s'] as const;
const one = a.q.pow(0);
const zero = a.q.mul(0);
const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const x = a.symbolicElement('x', { fieldDegree: 1 });
const z = a.symbolicElement('z', { fieldDegree: 2, norm: mu });

function datum(n: number, form: Form, projective: boolean = false) {
  if (projective) {
    return form === 'split' ? a.rootdatum('pso', 2 * n) : a.rootdatum('pso-', 2 * n);
  }
  return form === 'split' ? a.rootdatum('so', 2 * n) : a.rootdatum('so-', 2 * n);
}
function character(row: PolarRow, extension: 1 | -1 = 1) {
  return { row, extension, multiplierCharacter: 'omega' } as const;
}
function primary(sign: 1 | -1, partition: readonly number[]): a.SignedJordanCycle {
  return {
    length: 1,
    sign,
    element: sign === 1 ? x : z,
    multiplicity: partition.reduce((s, n) => s + n, 0),
    unipotentPartition: partition,
  };
}
function parameter(...cycles: readonly a.SignedJordanCycle[]): a.GONonsquareOuterClass {
  return { multiplier: mu, scalarRoot: c, exchanged: { rank: 0 }, cycles };
}
function expectTrace(
  f: Pick<a.GONonsquareOuterCharacterExpression, 'terms'>,
  expected: a.LaurentPolynomial,
  argument: a.EigenvalueExpression = mu.expression,
) {
  if (expected.isZero) {
    expect(f.terms).toEqual([]);
  } else {
    expect(f.terms).toHaveLength(1);
    expect(f.terms[0].coefficient.equals(expected)).toBe(true);
    expect(f.terms[0].theta.argument).toEqual([argument]);
  }
}

it('orders the exact mixed singleton coefficients in both vector and projective forms', () => {
  // Direct line/pencil calculations are proved in orthogonal-similitudes.md.
  // (2) has (N,F) = (93,2)/(69,2) on a split primary over F3,
  // and (105,0)/(57,0) on a norm primary, in ambient split/nonsplit order.
  const fixtures = [
    { partition: [2], positive: [one, zero], negative: [one.neg(), zero] },
    { partition: [3], positive: [one, zero], negative: [one.neg(), zero] },
    { partition: [2, 1], positive: [a.q.add(1), a.q], negative: [a.q.sub(1), a.q.neg()] },
    { partition: [2, 2], positive: [a.q.add(1), a.q], negative: [a.q.sub(1), a.q.neg()] },
    {
      partition: [3, 2, 1],
      positive: [a.q.pow(2).add(a.q).add(1), a.q.pow(2).add(a.q)],
      negative: [a.q.pow(2).sub(a.q).add(1).neg(), a.q.pow(2).sub(a.q)],
    },
  ];
  for (const { partition, positive, negative } of fixtures) {
    const n = 1 + partition.reduce((s, k) => s + k, 0);
    for (const sign of [1, -1] as const) {
      const input = parameter(primary(sign, partition));
      const expected = sign === 1 ? positive : negative;
      for (const form of forms) {
        for (const projective of [false, true]) {
          const evaluate = projective
            ? a.projectiveOrthogonalOuterCharacterExpression
            : a.goNonsquareOuterCharacterExpression;
          for (const extension of [1, -1] as const) {
            for (const [i, name] of rows.entries()) {
              const f = evaluate(datum(n, form, projective), character(name, extension), input);
              expectTrace(f, expected[i].mul(extension));
              expect(f.character.row).toBe(name);
              expect(f.character.extension).toBe(extension);
            }
          }
        }
      }
    }
  }
});

it('distinguishes unequal mixed allocations and merges repeated primary slots', () => {
  for (const form of forms) {
    for (const swapped of [false, true]) {
      const positive = primary(1, swapped ? [2] : [2, 1]);
      const negative = primary(-1, swapped ? [2, 1] : [2]);
      const input = parameter(positive, negative);
      const r = a.goNonsquareOuterCharacterExpression(datum(6, form), character('polar-r'), input);
      const s = a.goNonsquareOuterCharacterExpression(datum(6, form), character('polar-s'), input);
      expectTrace(r, a.q);
      expectTrace(s, swapped ? one.sub(a.q) : a.q.add(1));
    }
    const combined = parameter(primary(1, [2, 1]), primary(-1, [2]));
    const separated = parameter(primary(1, [2]), primary(-1, [2]), primary(1, [1]));
    for (const name of rows) {
      const f = a.goNonsquareOuterCharacterExpression(datum(6, form), character(name), combined);
      const g = a.goNonsquareOuterCharacterExpression(datum(6, form), character(name), separated);
      expect(g.terms).toEqual(f.terms);
      expect(g.parameter.cycles).toEqual(f.parameter.cycles);
    }
  }
});

it('validates longer mixed primaries while omitting their contribution to the polar traces', () => {
  for (const sign of [1, -1] as const) {
    const element = a.symbolicElement(
      'y',
      sign === 1 ? { fieldDegree: 2 } : { fieldDegree: 4, norm: mu, normToDegree: 2 },
    );
    const input = parameter({
      length: 2,
      sign,
      element,
      multiplicity: 3,
      unipotentPartition: [2, 1],
    });
    for (const form of forms) {
      for (const name of rows) {
        const f = a.goNonsquareOuterCharacterExpression(datum(7, form), character(name), input);
        expectTrace(f, name === 'polar-r' ? zero : one.neg());
        const options = {
          fieldSize: 5,
          character: [0],
          eigenvalues: {
            mu: new a.Rational(1, 4),
            c: new a.Rational(1, 8),
            y: new a.Rational(1, sign === 1 ? 12 : 104),
          },
        };
        expect(f.specialize(options).value.equals(name === 'polar-r' ? 0 : -1)).toBe(true);
        expect(() =>
          f.specialize({ ...options, eigenvalues: { ...options.eigenvalues, y: 0 } }),
        ).toThrow();
        expect(() =>
          a.goNonsquareOuterCharacterExpression(datum(7, form), character(name), {
            ...input,
            cycles: [{ ...input.cycles[0], unipotentPartition: [2] }],
          }),
        ).toThrow(/partition/);
      }
    }
  }
});

it('retains exchanged rational labels although these polar values are independent of them', () => {
  const returns = [
    { rank: 1, unipotentLabel: '2' },
    { rank: 2, unipotentLabel: '311(11)' },
    { rank: 2, unipotentLabel: '311(2)' },
  ];
  for (const exchanged of returns) {
    for (const form of forms) {
      for (const name of rows) {
        const input = { ...parameter(), exchanged };
        const n = 2 * exchanged.rank + 1;
        const f = a.goNonsquareOuterCharacterExpression(datum(n, form), character(name), input);
        expectTrace(f, name === 'polar-r' ? zero : one.neg());
        expect(f.parameter.exchanged.unipotentLabel).toBe(exchanged.unipotentLabel);
        const withFree = { ...input, cycles: [primary(-1, [2, 1])] };
        const g = a.goNonsquareOuterCharacterExpression(
          datum(n + 3, form),
          character(name),
          withFree,
        );
        expectTrace(g, name === 'polar-r' ? a.q.sub(1) : a.q.neg());
        expect(() =>
          a.goNonsquareOuterCharacterExpression(datum(n, form), character(name), {
            ...input,
            exchanged: { ...exchanged, unipotentLabel: 'not-a-label' },
          }),
        ).toThrow(/native/);
      }
    }
  }
});

it('preserves semisimple degrees and class conditions with nonidentity partitions', () => {
  for (const form of forms) {
    for (const name of rows) {
      const mixed = a.goNonsquareOuterCharacterExpression(
        datum(4, form),
        character(name),
        parameter(primary(-1, [2, 1])),
      );
      const semisimple = a.goNonsquareOuterCharacterExpression(
        datum(4, form),
        character(name),
        parameter(primary(-1, [1, 1, 1])),
      );
      expect(mixed.degree).toEqual(semisimple.degree);
      expect(mixed.conditions).toEqual(semisimple.conditions);
      expect(mixed.characterCoordinates).toEqual(semisimple.characterCoordinates);
      expectTrace(mixed, name === 'polar-r' ? a.q.sub(1) : a.q.neg());
      expectTrace(
        semisimple,
        name === 'polar-r' ? a.q.pow(2).sub(a.q).add(1).neg() : a.q.pow(2).sub(a.q),
      );
    }
  }
});

it('enforces PGO scalar descent and field conditions even on a zero mixed trace', () => {
  for (const form of forms) {
    const f = a.projectiveOrthogonalOuterCharacterExpression(
      datum(3, form, true),
      character('polar-s'),
      parameter(primary(-1, [2])),
    );
    expect(f.terms).toEqual([]);
    expect(f.characterConditions).toEqual([
      { kind: 'scalar-trivial', weights: [2], modulus: a.q.sub(1) },
    ]);
    const options = {
      fieldSize: 5,
      character: [2],
      eigenvalues: { mu: new a.Rational(1, 4), c: new a.Rational(1, 8), z: new a.Rational(1, 24) },
    };
    expect(f.specialize(options).value.equals(0)).toBe(true);
    expect(() => f.specialize({ ...options, character: [1] })).toThrow(/scalar/);
    expect(() => f.specialize({ ...options, fieldSize: 4 })).toThrow();
    expect(() => f.specialize({ ...options, eigenvalues: { mu: 0, c: 0, z: 0 } })).toThrow();
  }
});

it('keeps mixed PGO values under scalar relifts, with both roots and extension signs', () => {
  const nu = a.symbolicElement('nu', { fieldDegree: 1 });
  const d = a.symbolicElement('d', { fieldDegree: 2 });
  const w = a.symbolicElement('w', { fieldDegree: 2, norm: nu });
  for (const form of forms) {
    for (const name of rows) {
      for (const extension of [1, -1] as const) {
        const f = a.projectiveOrthogonalOuterCharacterExpression(
          datum(4, form, true),
          character(name, extension),
          parameter(primary(-1, [2, 1])),
        );
        const g = a.projectiveOrthogonalOuterCharacterExpression(
          datum(4, form, true),
          character(name, extension),
          {
            multiplier: nu,
            scalarRoot: d,
            exchanged: { rank: 0 },
            cycles: [{ ...primary(-1, [2, 1]), element: w }],
          },
        );
        expectTrace(g, (name === 'polar-r' ? a.q.sub(1) : a.q.neg()).mul(extension), nu.expression);
        const options = {
          fieldSize: 5,
          character: [2],
          eigenvalues: {
            mu: new a.Rational(1, 4),
            c: new a.Rational(1, 8),
            z: new a.Rational(1, 24),
          },
        };
        const expected = extension * (name === 'polar-r' ? -4 : 5);
        expect(f.specialize(options).value.equals(expected)).toBe(true);
        for (const root of [3, 7]) {
          expect(
            g
              .specialize({
                ...options,
                eigenvalues: {
                  nu: new a.Rational(3, 4),
                  d: new a.Rational(root, 8),
                  w: new a.Rational(7, 24),
                },
              })
              .value.equals(expected),
          ).toBe(true);
        }
      }
    }
  }
});

it('keeps the trivial and Steinberg mixed behavior at the shared supplied-class entry point', () => {
  for (const form of forms) {
    for (const exchanged of [{ rank: 0 }, { rank: 1, unipotentLabel: '2' }]) {
      const input = { ...parameter(primary(-1, [2])), exchanged };
      const group = datum(2 * exchanged.rank + 3, form);
      for (const extension of [1, -1] as const) {
        expectTrace(
          a.goNonsquareOuterCharacterExpression(
            group,
            { ...character('polar-r', extension), row: 'trivial' },
            input,
          ),
          one.mul(extension),
        );
        expectTrace(
          a.goNonsquareOuterCharacterExpression(
            group,
            { ...character('polar-r', extension), row: 'steinberg' },
            input,
          ),
          zero,
        );
      }
    }
  }
});
