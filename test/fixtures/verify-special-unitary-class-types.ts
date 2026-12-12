import assert from 'node:assert/strict';
import type { Rational } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';

/** Exact determinant-one projections for squarefree spectra, before choosing a field. */
export function verifySpecialUnitaryCounts(api: FixtureAPI): void {
  const profile = { primary: Array.from({ length: 4 }, () => ({ degree: 1, partition: [1] })) };
  const full = api.unitaryClassTypes(api.rootdatum('u', 4)).classInfo(profile);
  const catalog = api.specialUnitaryClassTypes(api.rootdatum('su', 4));
  const fixed = catalog.classInfo(profile);
  const fraction = (coefficients: number[], denominator: number) =>
    new api.RationalLaurentPolynomial(new api.LaurentPolynomial(coefficients), denominator);

  // The t^4 coefficient of (1-(-t)^m)^((q+1)/m), weighted by
  // phi(m)/(q+1), for each character order m dividing 4 and q+1.
  assert.deepEqual(fixed.classMultiplicity.terms, [
    { order: 1, polynomial: fraction([0, 2, -3, 1], 24) },
    { order: 2, polynomial: fraction([-1, 1], 8) },
    { order: 4, polynomial: fraction([-1], 2) },
  ]);
  assert.deepEqual(fixed.conditions, full.conditions);
  // At q=3 the four eigenvalues exhaust the norm-one group.
  // They are distinct, but their product is -1.
  assert.equal(full.classMultiplicity.evaluate(3).toBigInt(), 1n);
  assert(!fixed.classExists(3));
  assert(![...catalog.specialize(3)].some((info) => info.name === fixed.name));
  assert(fixed.classExists(4));
  assert.equal(fixed.classMultiplicity.evaluate(4).toBigInt(), 1n);
  assert(fixed.classSize.equals(full.classSize));
  assert(fixed.centralizerOrder.equals(new api.LaurentPolynomial([1, 3, 3, 1])));

  const cubic = api.specialUnitaryClassTypes(api.rootdatum('su', 3)).classInfo({
    primary: [{ degree: 3, partition: [1] }],
  });
  // A norm kernel of order q²-q+1 contains gcd(3,q+1) shorter returns.
  assert.deepEqual(cubic.classMultiplicity.terms, [
    { order: 1, polynomial: fraction([0, -1, 1], 3) },
    { order: 3, polynomial: fraction([-2], 3) },
  ]);
  assert(!cubic.classExists(2));
  assert.equal(cubic.classMultiplicity.evaluate(5).toBigInt(), 6n);
}

/** Periods two and three can cancel in the determinant without either being trivial. */
export function verifySpecialUnitaryMarks(api: FixtureAPI): void {
  const G = api.rootdatum('su', 5);
  const catalog = api.specialUnitaryClassTypes(G);
  assert.equal(catalog.coset, G);
  assert.equal(catalog.group, G.W);
  assert.equal(catalog.rank, 4);
  assert.equal(catalog.dimension, 5);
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
  const a = { kind: 'eigenvalue', name: 'x1', degree: 2 };
  const b = { kind: 'eigenvalue', name: 'x2', degree: 6 };
  const determinant = {
    kind: 'product',
    factors: [
      a,
      { kind: 'norm', value: b, fromDegree: 6, toDegree: 2 },
      { kind: 'power', value: { kind: 'frobenius', value: a, power: 1 }, exponent: -1 },
    ],
  };
  const marks = info.parameter;
  assert.equal(marks.kind, 'special-unitary');
  assert.deepEqual(marks.determinant, determinant);
  assert.deepEqual(marks.conditions.at(-1), {
    kind: 'equal',
    left: determinant,
    right: { kind: 'constant', value: 1 },
  });
  assert.equal(marks.conditions.filter((c) => c.kind === 'not-equal').length, 3);
  assert.deepEqual(marks.primary[1].element.constraints, [
    {
      kind: 'norm',
      fromDegree: 6,
      toDegree: 3,
      value: b,
      equals: { kind: 'constant', value: 1 },
    },
  ]);

  // At q=3 the products of the two orbits have phases 3/4 and 1/4.
  const specialize = (x2: Rational) =>
    info.representative({
      fieldSize: 3,
      eigenvalues: { x1: new api.Rational(1, 8), x2 },
    });
  const s = specialize(new api.Rational(1, 28));
  assert.deepEqual(s.toJSON(), ['1/8', '3/4', '11/14', '19/28']);
  assert.deepEqual(
    catalog.weightFrame.map((w) => s.evaluate(w).toString()),
    ['1/8', '5/8', '1/28', '25/28', '9/28'],
  );
  const rational = api.rationalSemisimpleClasses(G, s, 3);
  assert.equal(rational.centralizer.connected.semisimpleRank, 0);
  assert.deepEqual(
    rational.classes.map((c) => c.centralizerOrder),
    [56n],
  );
  assert.equal(info.centralizerOrder.evaluate(3).toBigInt(), 56n);
  assert.throws(() => specialize(new api.Rational(3, 28)), /equality|determinant/i);
  assert.throws(() => specialize(new api.Rational(1, 4)), /regularity/i);
  assert.throws(() => specialize(new api.Rational(1, 8)), /norm/i);
}
