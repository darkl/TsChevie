import { expect, it } from 'vitest';
import * as a from '../src/index.js';

it('descends PGL2 cuspidal values without multiplying by a scalar stabilizer', () => {
  const G = a.rootdatum('pgl', 2);
  const family = a
    .projectiveLinearClassTypes(G, { scope: 'all' })
    .classInfo({ primary: [{ degree: 2, partition: [1] }], scalarOrder: 2 });
  const f = a.projectiveLinearCharacterExpression(
    G,
    { factors: [{ degree: 2, partition: [1], character: 'eta' }] },
    family.parameter,
  );
  const b = family.parameter.primary[0].element.expression;
  expect(f.terms.map((t) => t.theta.argument)).toEqual([
    [b],
    [{ kind: 'frobenius', value: b, power: 1 }],
  ]);
  expect(f.terms.every((t) => t.coefficient.equals(-1))).toBe(true);
  expect(f.characterConditions.at(-1)).toEqual({
    kind: 'scalar-trivial',
    weights: [1],
    modulus: a.q.sub(1),
  });
  const first = f.specialize({
    fieldSize: 3,
    character: [2],
    eigenvalues: { x1: new a.Rational(1, 4) },
  });
  const shifted = f.specialize({
    fieldSize: 3,
    character: [2],
    eigenvalues: { x1: new a.Rational(3, 4) },
  });
  expect(first.value.equals(2)).toBe(true);
  expect(first.rationalKey).toBe(shifted.rationalKey);
  expect(() =>
    f.specialize({ fieldSize: 3, character: [1], eigenvalues: { x1: new a.Rational(1, 4) } }),
  ).toThrow(/scalar/);
});

it('preserves both SL4 and PSL4 mixed labels for a row obtained from fixed rational lines', () => {
  const G = a.rootdatum('sl', 4),
    b = a.symbolicElement('b', { fieldDegree: 2 });
  const source = {
    kind: 'special-linear',
    primary: [{ degree: 2, partition: [2], element: b }],
  } as const;
  const row = { factors: [{ degree: 1, partition: [3, 1], character: 'eta' }] } as const;
  for (const labelPower of [0, 1])
    for (const descent of [undefined, 'psl'] as const) {
      const selected = a.determinantOneJordanClass(G, source, labelPower);
      const f = a.specialLinearCharacterExpression(
        G,
        { ...row, ...(descent && { descent }) },
        selected,
      );
      // The companion has no rational eigenline. Its fixed-line character minus one is -1.
      expect(f.terms).toHaveLength(1);
      expect(f.terms[0].coefficient.equals(-1)).toBe(true);
      expect(f.terms[0].theta.argument).toEqual([
        {
          kind: 'power',
          value: { kind: 'norm', value: b.expression, fromDegree: 2, toDegree: 1 },
          exponent: 2,
        },
      ]);
      expect(f.parameter.labelPower).toBe(labelPower);
      expect(f.characterConditions.some((c) => c.kind === 'determinant-stabilizer-trivial')).toBe(
        true,
      );
      expect(f.determinantTwist.map(String)).toEqual(['1']);
      for (const exponent of [0, 1]) {
        const value = f.specialize({
          fieldSize: 3,
          character: [exponent],
          eigenvalues: { b: new a.Rational(1, 4) },
        });
        expect(value.label.power).toBe(labelPower);
        expect(value.value.equals(-1)).toBe(true);
      }
    }
});

it('detects the ordered SL2 constituent obstruction instead of returning the GL sum as one row', () => {
  const G = a.rootdatum('sl', 2);
  const selected = a.determinantOneJordanClass(G, {
    kind: 'special-linear',
    primary: [{ degree: 1, partition: [2], element: a.symbolicConstant(1) }],
  });
  const f = a.specialLinearCharacterExpression(
    G,
    { factors: [{ degree: 2, partition: [1], character: 'eta' }] },
    selected,
  );
  // On SL2(3), a quadratic determinant self-twist fixes this GL2 cuspidal row.
  // Its two constituents are the nontrivial A4 linear characters, with values zeta3,zeta3².
  expect(f.restrictionIndex(3, [2])).toBe(2);
  expect(f.lift.terms[0].coefficient.equals(-1)).toBe(true);
  expect(() => f.specialize({ fieldSize: 3, character: [2], eigenvalues: {} })).toThrow(
    /individual SL constituent/,
  );
  expect(f.restrictionIndex(3, [1])).toBe(1);
  expect(f.specialize({ fieldSize: 3, character: [1], eigenvalues: {} }).value.equals(-1)).toBe(
    true,
  );
});

it('keeps full dual Frobenius conditions separate from class constraints and zero values', () => {
  const b = a.symbolicElement('b', { fieldDegree: 2 });
  const f = a.generalLinearCharacterExpression(
    a.rootdatum('gl', 2),
    { factors: [{ degree: 2, partition: [1], character: 'eta' }] },
    [{ degree: 2, partition: [1], element: b }],
  );
  expect(() =>
    f.specialize({ fieldSize: 3, character: [0], eigenvalues: { b: new a.Rational(1, 8) } }),
  ).toThrow(/full Frobenius/);
  expect(() => f.specialize({ fieldSize: 3, character: [1], eigenvalues: { b: 0 } })).toThrow(
    /regularity/,
  );
});
it('keeps the higher-rank PSL4 split trace guarded on both surviving determinant labels', () => {
  const G = a.rootdatum('sl', 4),
    b = a.symbolicElement('b', { fieldDegree: 2 });
  for (const label of [0, 1]) {
    const selected = a.determinantOneJordanClass(
      G,
      {
        kind: 'special-linear',
        primary: [{ degree: 2, partition: [2], element: b }],
      },
      label,
    );
    const f = a.specialLinearCharacterExpression(
      G,
      {
        factors: [{ degree: 2, partition: [2], character: 'eta' }],
        descent: 'psl',
      },
      selected,
    );
    expect(f.restrictionIndex(3, [2])).toBe(2);
    expect(f.parameter.labelPower).toBe(label);
    const options = { fieldSize: 3, character: [2], eigenvalues: { b: new a.Rational(1, 4) } };
    expect(f.lift.specialize(options).value.equals(3)).toBe(true);
    expect(() => f.specialize(options)).toThrow(/individual SL constituent/);
  }
});
