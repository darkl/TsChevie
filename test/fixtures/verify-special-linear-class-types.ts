import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';

/** Full splitting at q=5 consumes all four nonzero scalars and forces determinant −1. */
export function verifySpecialLinearCounts(api: FixtureAPI): void {
  const fraction = (coefficients: number[], denominator: number) =>
    new api.RationalLaurentPolynomial(new api.LaurentPolynomial(coefficients), denominator);
  const full = api
    .deligneLusztigCharacter(api.rootdatum('gl', 4))
    .classInfo(Array.from({ length: 4 }, () => ({ degree: 1, partition: [1] })));
  const catalog = api.specialLinearClassTypes(api.rootdatum('sl', 4));
  const fixed = catalog.classInfo(full.parameter);
  assert.deepEqual(fixed.profile.primary, full.parameter);
  assert.equal(fixed.name, full.name);
  // The t^4 coefficient of (1−(−t)^m)^((q−1)/m) gives the sum
  // over four-element subsets for each determinant character of order m.
  assert.deepEqual(fixed.classMultiplicity.terms, [
    { order: 1, polynomial: fraction([-24, 26, -9, 1], 24) },
    { order: 2, polynomial: fraction([-3, 1], 8) },
    { order: 4, polynomial: fraction([-1], 2) },
  ]);
  assert.equal(fixed.conditions[0].required, 4);
  assert.equal(fixed.conditions[0].available.evaluate(5).toBigInt(), 4n);
  assert.equal(full.classMultiplicity.evaluate(5).toBigInt(), 1n);
  assert.equal(fixed.classExists(5), false);
  assert(![...catalog.specialize(5)].some((c) => c.name === fixed.name));
  assert.equal(fixed.classMultiplicity.evaluate(7).toBigInt(), 3n);
  assert(fixed.classSize.equals(full.classSize));
  assert(fixed.centralizerOrder.equals(new api.LaurentPolynomial([-1, 3, -3, 1])));
  assert.throws(
    () =>
      fixed.representative({
        fieldSize: 5,
        eigenvalues: {
          x1: 0,
          x2: new api.Rational(1, 4),
          x3: new api.Rational(1, 2),
          x4: new api.Rational(3, 4),
        },
      }),
    /equality|determinant/,
  );

  // The cubic norm kernel has order q²+q+1. Its base-field subgroup
  // has order gcd(3,q−1) and all remaining orbits have length three.
  const cubic = api
    .specialLinearClassTypes(api.rootdatum('sl', 3))
    .classInfo({ primary: [{ degree: 3, partition: [1] }] });
  assert.deepEqual(cubic.classMultiplicity.terms, [
    { order: 1, polynomial: fraction([0, 1, 1], 3) },
    { order: 3, polynomial: fraction([-2], 3) },
  ]);
  assert.equal(cubic.classMultiplicity.evaluate(4).toBigInt(), 6n);
  assert.equal(cubic.classMultiplicity.evaluate(5).toBigInt(), 10n);
}

/** Periods two and three with separate norms −1 in SL5(3). */
export function verifySpecialLinearMarks(api: FixtureAPI): void {
  const G = api.rootdatum('sl', 5);
  const catalog = api.specialLinearClassTypes(G);
  assert.equal(catalog.group, G);
  assert.equal(catalog.dimension, 5);
  assert.equal(catalog.rank, 4);
  assert.deepEqual(catalog.weightFrame, [
    [1, 0, 0, 0],
    [-1, 1, 0, 0],
    [0, -1, 1, 0],
    [0, 0, -1, 1],
    [0, 0, 0, -1],
  ]);
  const info = catalog.classInfo({
    primary: [
      { degree: 3, partition: [1] },
      { degree: 2, partition: [1] },
    ],
  });
  assert.equal(info.name, '2:[1] | 3:[1]');
  const parameter = info.parameter;
  assert.equal(parameter.kind, 'special-linear');
  const marks = [
    { kind: 'eigenvalue', name: 'x1', degree: 2 },
    { kind: 'eigenvalue', name: 'x2', degree: 3 },
  ];
  assert.deepEqual(
    parameter.primary.map((p) => p.element.expression),
    marks,
  );
  const determinant = {
    kind: 'product',
    factors: marks.map((value) => ({ kind: 'norm', value, fromDegree: value.degree, toDegree: 1 })),
  };
  assert.deepEqual(parameter.determinant, determinant);
  assert.deepEqual(parameter.conditions.at(-1), {
    kind: 'equal',
    left: determinant,
    right: { kind: 'constant', value: 1 },
  });
  assert.equal(parameter.conditions.filter((c) => c.kind === 'not-equal').length, 3);
  const options = {
    fieldSize: 3,
    eigenvalues: { x1: new api.Rational(1, 8), x2: new api.Rational(1, 26) },
  };
  const s = info.representative(options);
  assert.deepEqual(s.toJSON(), ['1/8', '1/2', '7/13', '17/26']);
  assert.deepEqual(
    catalog.weightFrame.map((w) => s.evaluate(w).toString()),
    ['1/8', '3/8', '1/26', '3/26', '9/26'],
  );
  const split = api.rationalSemisimpleClasses(G, s, 3);
  assert.equal(split.centralizer.connected.semisimpleRank, 0);
  assert.deepEqual(
    split.classes.map((c) => c.centralizerOrder),
    [104n],
  );
  assert.equal(info.centralizerOrder.evaluate(3).toBigInt(), 104n);
  assert.throws(
    () =>
      info.representative({
        ...options,
        eigenvalues: { ...options.eigenvalues, x2: new api.Rational(1, 13) },
      }),
    /equality|determinant/,
  );
}
