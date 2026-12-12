import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';

// Wall's product, as given in Fulman–Guralnick, arXiv:0902.2238 §3.3.
// For each partition of n into l parts of r distinct sizes, expand
// q^(l-r)(q+1)^r. Rows are the sums in ascending powers of q.
const totals = [
  [1, 1],
  [1, 2, 1],
  [2, 3, 2, 1],
  [2, 5, 4, 2, 1],
  [3, 7, 7, 4, 2, 1],
  [4, 10, 11, 8, 4, 2, 1],
  [5, 14, 17, 13, 8, 4, 2, 1],
  [6, 19, 25, 21, 14, 8, 4, 2, 1],
  [8, 25, 36, 33, 23, 14, 8, 4, 2, 1],
] as const;

/** Compare coefficients both directly and by summing all decorated primary types. */
export function verifyUnitaryTotals(api: FixtureAPI): void {
  const variable = new api.LaurentPolynomial([0, 1]);
  let factorial = 1n;
  let order = new api.LaurentPolynomial([1]);
  for (const [index, row] of totals.entries()) {
    const n = index + 1;
    factorial *= BigInt(n);
    order = order.mul(variable.pow(n).sub((-1) ** n)).shift(n - 1);
    const catalog = api.unitaryClassTypes(api.rootdatum('u', n));
    const expected = new api.LaurentPolynomial(row);
    assert.deepEqual(catalog.classCountPolynomial.toJSON(), expected.toJSON());
    assert(catalog.groupOrder.equals(order));
    assert.equal(catalog.classCount(2), expected.evaluate(2).toBigInt());
    if (n > 7) {
      continue;
    }

    // Clearing n! suffices for every orbit and decoration symmetry factor.
    let total = new api.LaurentPolynomial([]);
    let semisimple = total;
    let mass = total;
    const names = new Set<string>();
    for (const info of catalog.classTypes) {
      assert(!names.has(info.name));
      names.add(info.name);
      const { numerator, denominator } = info.classMultiplicity;
      assert.equal(factorial % denominator, 0n);
      const scaled = numerator.mul(factorial / denominator);
      total = total.add(scaled);
      if (info.isSemisimple) {
        semisimple = semisimple.add(scaled);
      }
      assert(info.centralizerOrder.mul(info.classSize).equals(order));
      mass = mass.add(scaled.mul(info.classSize));
    }
    assert(total.equals(expected.mul(factorial)));
    assert(
      semisimple.equals(
        variable
          .add(1)
          .shift(n - 1)
          .mul(factorial),
      ),
    );
    assert(mass.equals(order.mul(factorial)));
  }
}

/** Orbit length means exact period under x ↦ x^(-q). Check the first six degrees. */
export function verifyUnitarySupply(api: FixtureAPI): void {
  const catalog = api.unitaryClassTypes(api.rootdatum('u', 4));
  const fixed = [
    [1, 1],
    [-2, -1, 1],
    [0, -1, 0, 1],
    [0, 0, -1, 0, 1],
    [0, -1, 0, 0, 0, 1],
    [0, 1, -1, -1, 0, 0, 1],
  ];
  for (const [k, coefficients] of fixed.entries()) {
    const degree = k + 1;
    const expected = new api.RationalLaurentPolynomial(
      new api.LaurentPolynomial(coefficients),
      degree,
    );
    assert.deepEqual(catalog.orbitCount(degree).toJSON(), expected.toJSON());
  }

  // F4× is the entire norm-one group at q=2. There is no exact
  // length-two primary even though all three length-one values exist.
  const one = catalog.classInfo({ primary: [{ degree: 1, partition: [1, 1, 1, 1] }] });
  const four = catalog.classInfo({
    primary: Array.from({ length: 4 }, () => ({ degree: 1, partition: [1] })),
  });
  const quadratic = catalog.classInfo({ primary: [{ degree: 2, partition: [2] }] });
  assert.deepEqual(one.conditions, [
    { kind: 'orbit-capacity', degree: 1, required: 1, available: catalog.orbitCount(1) },
  ]);
  assert.equal(four.conditions[0].required, 4);
  assert(one.classExists(2));
  assert.equal(one.classMultiplicity.evaluate(2).toBigInt(), 3n);
  assert(!four.classExists(2));
  assert.equal(four.classMultiplicity.evaluate(3).toBigInt(), 1n);
  assert(!quadratic.classExists(2));
  assert(quadratic.classExists(3));
  assert.equal(quadratic.classMultiplicity.evaluate(3).toBigInt(), 2n);
  assert(quadratic.centralizerOrder.equals(new api.LaurentPolynomial([0, 0, -1, 0, 1])));

  // Distinct decorations can be assigned in either order. Two copies
  // with the same partition are indistinguishable.
  const mixed = catalog.classInfo({
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [1] },
      { degree: 1, partition: [1] },
    ],
  });
  assert.equal(mixed.conditions[0].required, 3);
  assert(
    mixed.classMultiplicity.equals(
      new api.RationalLaurentPolynomial(new api.LaurentPolynomial([0, -1, 0, 1]), 2),
    ),
  );
  assert.equal(mixed.classMultiplicity.evaluate(2).toBigInt(), 3n);
  const paired = catalog.classInfo({
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [2] },
    ],
  });
  assert(
    paired.classMultiplicity.equals(
      new api.RationalLaurentPolynomial(new api.LaurentPolynomial([0, 1, 1]), 2),
    ),
  );
  const finite = [...catalog.specialize(2)];
  assert(!finite.some((c) => c.name === quadratic.name || c.name === four.name));
  assert.equal(
    finite.reduce((sum, c) => sum + c.classMultiplicity, 0n),
    60n,
  );
  assert.equal(
    finite.reduce((sum, c) => sum + c.classSize * c.classMultiplicity, 0n),
    77760n,
  );
}
