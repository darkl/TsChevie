import { expect, it } from 'vitest';
import * as a from '../src/index.js';

type Form = 'split' | 'nonsplit';
type PolarRow = 'polar-r' | 'polar-s';
const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const x = a.symbolicElement('x', { fieldDegree: 1 });
const z = a.symbolicElement('z', { fieldDegree: 2, norm: mu });
const row = (name: PolarRow, extension: 1 | -1 = 1) =>
  ({ row: name, extension, multiplierCharacter: 'omega' }) as const;
function vector(n: number, form: Form) {
  return form === 'split' ? a.rootdatum('so', 2 * n) : a.rootdatum('so-', 2 * n);
}
function adjoint(n: number, form: Form) {
  return form === 'split' ? a.rootdatum('pso', 2 * n) : a.rootdatum('pso-', 2 * n);
}
function point(sign: 1 | -1, multiplicity: number = 2): a.GONonsquareOuterClass {
  return {
    multiplier: mu,
    scalarRoot: c,
    exchanged: { rank: 0 },
    cycles: [{ length: 1, sign, element: sign === 1 ? x : z, multiplicity }],
  };
}

it('orders the two polar rows by their line eigenvalues in both Witt forms', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    for (const sign of [1, -1] as const) {
      for (const extension of [1, -1] as const) {
        for (const [name, expected] of [
          ['polar-r', sign === 1 ? a.q.add(1) : a.q.sub(1)],
          ['polar-s', a.q.mul(sign)],
        ] as const) {
          const f = a.goNonsquareOuterCharacterExpression(
            vector(3, form),
            row(name, extension),
            point(sign),
          );
          // The two F3 split/nonsplit matrix models count (129,8)/(33,8)
          // or (33,0)/(129,0) pencil zeros and fixed lines respectively.
          expect(f.terms).toHaveLength(1);
          expect(f.terms[0].coefficient.equals(expected.mul(extension))).toBe(true);
          expect(f.terms[0].theta.argument).toEqual([mu.expression]);
          expect(f.character.row).toBe(name);
        }
      }
    }
  }
});

it('keeps the polar degrees in the marked symbol order instead of external row numbers', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const parameter = point(1, 3);
    const r = a.goNonsquareOuterCharacterExpression(vector(4, form), row('polar-r'), parameter);
    const s = a.goNonsquareOuterCharacterExpression(vector(4, form), row('polar-s'), parameter);
    expect(r.degree.equals(a.q.pow(6).add(a.q.pow(4)).add(a.q.pow(2)))).toBe(true);
    const expected = a.q.pow(5).add(a.q);
    expect(s.degree.equals(form === 'split' ? expected.add(a.q.pow(3).mul(2)) : expected)).toBe(
      true,
    );
  }
});

it('uses one full multiplicity per primary and separates split from norm returns', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const parameter = {
      multiplier: mu,
      scalarRoot: c,
      exchanged: { rank: 0 },
      cycles: [
        { length: 1, sign: 1, element: x, multiplicity: 2 },
        { length: 1, sign: -1, element: z, multiplicity: 3 },
      ],
    } as const;
    const r = a.goNonsquareOuterCharacterExpression(vector(6, form), row('polar-r'), parameter);
    const s = a.goNonsquareOuterCharacterExpression(vector(6, form), row('polar-s'), parameter);
    // [2]_q = 1+q and [3]_-q = 1-q+q².
    expect(r.terms[0].coefficient.equals(a.q.mul(2).sub(a.q.pow(2)))).toBe(true);
    expect(s.terms[0].coefficient.equals(a.q.pow(2).add(1))).toBe(true);
    const repeated = {
      ...parameter,
      cycles: [
        { ...parameter.cycles[0], multiplicity: 1 },
        { ...parameter.cycles[0], multiplicity: 1 },
        parameter.cycles[1],
      ],
    };
    expect(
      a.goNonsquareOuterCharacterExpression(vector(6, form), row('polar-r'), repeated).terms,
    ).toEqual(r.terms);
  }
});

it('omits longer Frobenius cycles and retains the ordered involution control', () => {
  const y = a.symbolicElement('y', { fieldDegree: 4, norm: mu, normToDegree: 2 });
  for (const form of ['split', 'nonsplit'] as const) {
    for (const n of [3, 5, 7]) {
      const p = { multiplier: mu, scalarRoot: c, exchanged: { rank: (n - 1) / 2 }, cycles: [] };
      const r = a.goNonsquareOuterCharacterExpression(vector(n, form), row('polar-r'), p);
      const s = a.goNonsquareOuterCharacterExpression(vector(n, form), row('polar-s'), p);
      expect(r.terms).toEqual([]);
      expect(s.terms[0].coefficient.equals(-1)).toBe(true);
    }
    const p = {
      multiplier: mu,
      scalarRoot: c,
      exchanged: { rank: 0 },
      cycles: [{ length: 2, sign: -1, element: y, multiplicity: 1 }],
    } as const;
    const r = a.goNonsquareOuterCharacterExpression(vector(3, form), row('polar-r'), p);
    const s = a.goNonsquareOuterCharacterExpression(vector(3, form), row('polar-s'), p);
    expect(r.terms).toEqual([]);
    expect(s.terms[0].coefficient.equals(-1)).toBe(true);
  }
});

it('keeps a certified zero distinct from an invalid field or square multiplier', () => {
  const f = a.goNonsquareOuterCharacterExpression(vector(3, 'split'), row('polar-r'), {
    multiplier: mu,
    scalarRoot: c,
    exchanged: { rank: 1 },
    cycles: [],
  });
  expect(f.terms).toEqual([]);
  expect(
    f
      .specialize({
        fieldSize: 3,
        character: [0],
        eigenvalues: { mu: new a.Rational(1, 2), c: new a.Rational(1, 4) },
      })
      .value.equals(0),
  ).toBe(true);
  expect(() =>
    f.specialize({ fieldSize: 3, character: [0], eigenvalues: { mu: 0, c: 0 } }),
  ).toThrow();
  expect(() =>
    f.specialize({ fieldSize: 4, character: [0], eigenvalues: { mu: 0, c: 0 } }),
  ).toThrow();
});

it('descends both polar extensions to PGO with the coupled scalar condition', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    for (const name of ['polar-r', 'polar-s'] as const) {
      for (const extension of [1, -1] as const) {
        const f = a.projectiveOrthogonalOuterCharacterExpression(
          adjoint(3, form),
          row(name, extension),
          point(-1),
        );
        expect(f.characterConditions).toEqual([
          { kind: 'scalar-trivial', weights: [2], modulus: a.q.sub(1) },
        ]);
        const values = {
          fieldSize: 5,
          character: [2],
          eigenvalues: {
            mu: new a.Rational(1, 4),
            c: new a.Rational(1, 8),
            z: new a.Rational(1, 24),
          },
        };
        const expected = name === 'polar-r' ? -4 : 5;
        expect(f.specialize(values).value.equals(extension * expected)).toBe(true);
        expect(() => f.specialize({ ...values, character: [1] })).toThrow(/scalar/);
      }
    }
  }
});

it('preserves PGO values under rational scalar relifting and the opposite square root', () => {
  const nu = a.symbolicElement('nu', { fieldDegree: 1 });
  const d = a.symbolicElement('d', { fieldDegree: 2 });
  const w = a.symbolicElement('w', { fieldDegree: 2, norm: nu });
  for (const form of ['split', 'nonsplit'] as const) {
    for (const name of ['polar-r', 'polar-s'] as const) {
      const original = a.projectiveOrthogonalOuterCharacterExpression(
        adjoint(3, form),
        row(name),
        point(-1),
      );
      const relift = a.projectiveOrthogonalOuterCharacterExpression(adjoint(3, form), row(name), {
        multiplier: nu,
        scalarRoot: d,
        exchanged: { rank: 0 },
        cycles: [{ length: 1, sign: -1, element: w, multiplicity: 2 }],
      });
      expect(relift.terms.map((t) => t.coefficient)).toEqual(
        original.terms.map((t) => t.coefficient),
      );
      expect(relift.terms[0].theta.argument).toEqual([nu.expression]);
      for (const exponent of [0, 2]) {
        const value = original.specialize({
          fieldSize: 5,
          character: [exponent],
          eigenvalues: {
            mu: new a.Rational(1, 4),
            c: new a.Rational(1, 8),
            z: new a.Rational(1, 24),
          },
        }).value;
        // Relift by a base-field scalar with phase 1/4, then choose either root.
        for (const root of [3, 7]) {
          expect(
            relift
              .specialize({
                fieldSize: 5,
                character: [exponent],
                eigenvalues: {
                  nu: new a.Rational(3, 4),
                  d: new a.Rational(root, 8),
                  w: new a.Rational(7, 24),
                },
              })
              .value.equals(value),
          ).toBe(true);
        }
      }
    }
  }
});

it('rejects nonsemisimple free and exchanged parts instead of applying the polar formula', () => {
  for (const name of ['polar-r', 'polar-s'] as const) {
    for (const form of ['split', 'nonsplit'] as const) {
      expect(() =>
        a.goNonsquareOuterCharacterExpression(vector(3, form), row(name), {
          ...point(1),
          cycles: [{ ...point(1).cycles[0], unipotentPartition: [2] }],
        }),
      ).toThrow(/semisimple/);
      expect(() =>
        a.goNonsquareOuterCharacterExpression(vector(3, form), row(name), {
          multiplier: mu,
          scalarRoot: c,
          cycles: [],
          exchanged: { rank: 1, unipotentLabel: '2' },
        }),
      ).toThrow(/semisimple/);
      expect(() =>
        a.goNonsquareOuterCharacterExpression(vector(2, form), row(name), point(1, 1)),
      ).toThrow(/rank.*three|rank.*3/);
    }
  }
});
