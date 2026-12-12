import assert from 'node:assert/strict';
import type { LaurentPolynomial } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';

/** For one Jordan block, a commuting isometry has diagonal c repeated four times.
 * Its determinant ranges over fourth powers in the norm-one group. */
export function verifyRegularUnitarySplitting(api: FixtureAPI): void {
  const G = api.rootdatum('su', 4);
  const catalog = api.specialUnitaryClassTypes(G, { scope: 'all' });
  const profile = { primary: [{ degree: 1, partition: [4] }] };
  const family = catalog.classInfo(profile);
  const constant = (order: number, n: number) => ({
    order,
    polynomial: new api.RationalLaurentPolynomial(n),
  });
  // Project x^4 = 1 to count full-unitary orbits first, then split each.
  // These two counts happen to be equal for one Jordan block.
  const fourthRoots = [constant(1, 1), constant(2, 1), constant(4, 2)];
  assert.deepEqual(family.determinantOneMultiplicity.terms, fourthRoots);
  assert.deepEqual(family.splittingIndex.terms, fourthRoots);
  assert.deepEqual(family.classMultiplicity.terms, [
    constant(1, 1),
    constant(2, 3),
    constant(4, 12),
  ]);
  assert.deepEqual(family.parameter.determinant, {
    kind: 'power',
    value: { kind: 'eigenvalue', name: 'x1', degree: 2 },
    exponent: 4,
  });

  for (const [q, names] of [
    [3, ['1', 'E4', '-1', 'E4^3']],
    [5, ['11', '2']],
    [2, ['']],
  ] as const) {
    const r = BigInt(names.length);
    assert.equal(family.classMultiplicity.evaluate(q).toBigInt(), r * r);
    assert.equal(family.centralizerOrder.evaluate(q).toBigInt(), BigInt(q) ** 3n * r);
    const labels = family.labelsAt(q);
    assert.deepEqual(
      labels,
      names.map((name, power) => ({ name, order: names.length, power })),
    );
    const uc = api.unipotentClasses(G, q);
    const i = uc.classes.findIndex((c) => c.name === '4');
    assert.deepEqual(
      labels.map((label) => label.power),
      uc
        .rationalClassesAt(q)
        .filter(([index]) => index === i)
        .map(([, power]) => power),
    );
  }
  // The U class has q^3 (q^2-1) (q^3+1) (q^4-1) elements.
  // The reciprocal splitting index is 1 - [2|N]/2 - [4|N]/4 for N=q+1.
  const variable = new api.LaurentPolynomial([0, 1]);
  const size = variable
    .pow(2)
    .sub(1)
    .mul(variable.pow(3).add(1))
    .mul(variable.pow(4).sub(1))
    .shift(3);
  assert.deepEqual(family.classSize.terms, [
    { order: 1, polynomial: new api.RationalLaurentPolynomial(size) },
    { order: 2, polynomial: new api.RationalLaurentPolynomial(size.neg(), 2) },
    { order: 4, polynomial: new api.RationalLaurentPolynomial(size.neg(), 4) },
  ]);
  const finite = [...catalog.specialize(3)].find((c) => c.name === family.name);
  assert(finite);
  assert.equal(finite.determinantOneMultiplicity, 4n);
  assert.equal(finite.splittingIndex, 4n);
  assert.equal(finite.classMultiplicity, 16n);
  assert.deepEqual(finite.labels, family.labelsAt(3));
  assert.equal(finite.centralizerOrder, 108n);
  assert.equal(finite.classSize, 120960n);
  assert.deepEqual(family.semisimplePart({ fieldSize: 3, eigenvalues: { x1: 0 } }).toJSON(), [
    '0',
    '0',
    '0',
  ]);
}

/** Same determinant and eigenspace dimensions, different determinant images on centralizers. */
export function verifyMixedUnitarySplitting(api: FixtureAPI): void {
  const G = api.rootdatum('su', 6);
  const catalog = api.specialUnitaryClassTypes(G, { scope: 'all' });
  const family = (first: readonly number[]) =>
    catalog.classInfo({
      primary: [
        { degree: 1, partition: [4] },
        { degree: 1, partition: first },
      ],
    });
  const two = family([2]);
  const one = family([1, 1]);
  assert.deepEqual(two.parameter.determinant, {
    kind: 'product',
    factors: [
      { kind: 'power', value: { kind: 'eigenvalue', name: 'x1', degree: 2 }, exponent: 2 },
      { kind: 'power', value: { kind: 'eigenvalue', name: 'x2', degree: 2 }, exponent: 4 },
    ],
  });
  assert.deepEqual(two.parameter.determinant, one.parameter.determinant);
  // For N=q+1, x² y⁴=1 admits N gcd(2,N) ordered pairs, including
  // gcd(6,N) forbidden equal pairs. The two assignments have different sizes.
  const q = new api.LaurentPolynomial([0, 1]);
  const term = (order: number, p: LaurentPolynomial | number) => ({
    order,
    polynomial: new api.RationalLaurentPolynomial(p),
  });
  const filtered = [term(1, q), term(2, q), term(3, -2), term(6, -2)];
  for (const info of [two, one]) {
    assert.deepEqual(info.determinantOneMultiplicity.terms, filtered);
    assert.equal(info.classExists(2), false);
    assert.deepEqual(info.labelsAt(2), []);
    assert.equal(info.determinantOneMultiplicity.evaluate(3).toBigInt(), 6n);
    assert.equal(info.isSemisimple, false);
  }
  assert.deepEqual(two.splittingIndex.terms, [term(1, 1), term(2, 1)]);
  assert.deepEqual(one.splittingIndex.terms, [term(1, 1)]);
  assert.equal(two.classMultiplicity.evaluate(3).toBigInt(), 12n);
  assert.equal(one.classMultiplicity.evaluate(3).toBigInt(), 6n);
  assert.equal(two.centralizerOrder.evaluate(3).toBigInt(), 648n);
  assert.deepEqual(
    two.labelsAt(3).map((l) => l.power),
    [0, 1],
  );
  assert.deepEqual(
    one.labelsAt(3).map((l) => l.power),
    [0],
  );

  const options = { fieldSize: 3, eigenvalues: { x1: 0, x2: new api.Rational(1, 4) } };
  const s = two.semisimplePart(options);
  assert.deepEqual(s.toJSON(), ['0', '0', '1/4', '1/2', '3/4']);
  assert(s.equals(one.semisimplePart(options)));
  assert.throws(
    () => two.semisimplePart({ fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 4), x2: 0 } }),
    /equality|determinant/,
  );
  assert.throws(
    () => two.semisimplePart({ fieldSize: 3, eigenvalues: { x1: 0, x2: 0 } }),
    /regularity/,
  );
}
