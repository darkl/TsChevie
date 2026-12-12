import assert from 'node:assert/strict';
import type { LaurentPolynomial } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';

/** Two distinct kinds of primary, with and without a linear Jordan chain of length two. */
export function verifyMixedLinearSplitting(api: FixtureAPI): void {
  const G = api.rootdatum('sl', 6);
  const catalog = api.specialLinearClassTypes(G, { scope: 'all' });
  assert.equal(catalog.group, G);
  const family = (partition: readonly number[]) =>
    catalog.classInfo({
      primary: [
        { degree: 1, partition },
        { degree: 2, partition: [2] },
      ],
    });
  const even = family([2]);
  const single = family([1, 1]);
  const a = { kind: 'eigenvalue', name: 'x1', degree: 1 };
  const b = { kind: 'eigenvalue', name: 'x2', degree: 2 };
  const norm = { kind: 'norm', value: b, fromDegree: 2, toDegree: 1 };
  const determinant = { kind: 'product', factors: [a, a, norm, norm] };
  assert.deepEqual(even.parameter.determinant, determinant);
  assert.deepEqual(single.parameter.determinant, determinant);
  assert.deepEqual(even.parameter.conditions.at(-1), {
    kind: 'equal',
    left: determinant,
    right: { kind: 'constant', value: 1 },
  });

  // Every exact quadratic orbit allows a = 1/N(b), and also −1/N(b)
  // in odd characteristic. The second factor of two comes from the
  // centralizer determinant image and disappears for the partition [1,1].
  const q = new api.LaurentPolynomial([0, 1]);
  const quadratic = q.pow(2).sub(q);
  const term = (order: number, p: LaurentPolynomial | number, denominator = 1) => ({
    order,
    polynomial: new api.RationalLaurentPolynomial(p, denominator),
  });
  const projected = [term(1, quadratic, 2), term(2, quadratic, 2)];
  for (const info of [even, single]) {
    assert.equal(info.isSemisimple, false);
    assert.deepEqual(info.determinantOneMultiplicity.terms, projected);
  }
  assert.deepEqual(even.splittingIndex.terms, [term(1, 1), term(2, 1)]);
  assert.deepEqual(single.splittingIndex.terms, [term(1, 1)]);
  assert.deepEqual(even.classMultiplicity.terms, [
    term(1, quadratic, 2),
    term(2, quadratic.mul(3), 2),
  ]);
  assert.deepEqual(single.classMultiplicity.terms, projected);

  // In GL, the two local centralizers have orders q(q−1) and q²(q²−1).
  // Replacing the first by GL2 multiplies its order by q²−1.
  const kernel = q.pow(3).mul(q.pow(2).sub(1));
  assert.deepEqual(even.centralizerOrder.terms, [term(1, kernel), term(2, kernel)]);
  assert.deepEqual(single.centralizerOrder.terms, [term(1, kernel.mul(q.pow(2).sub(1)))]);

  for (const [fieldSize, filtered, index, count, order] of [
    [7, 42n, 2n, 84n, 32928n],
    [4, 6n, 1n, 6n, 960n],
  ] as const) {
    const records = [...catalog.specialize(fieldSize)];
    const record = records.find((c) => c.name === even.name);
    assert(record);
    assert.equal(record.determinantOneMultiplicity, filtered);
    assert.equal(record.splittingIndex, index);
    assert.equal(record.classMultiplicity, count);
    assert.equal(record.centralizerOrder, order);
    assert.equal(record.classSize * order, catalog.groupOrder.evaluate(fieldSize).toBigInt());
    assert.deepEqual(record.labels, even.labelsAt(fieldSize));
    assert.equal(single.classMultiplicity.evaluate(fieldSize).toBigInt(), filtered);
    assert.deepEqual(single.labelsAt(fieldSize), [{ order: 1, power: 0, name: '' }]);
  }
  assert.deepEqual(even.labelsAt(7), [
    { order: 2, power: 0, name: '11' },
    { order: 2, power: 1, name: '2' },
  ]);

  const eigenvalues = { x1: new api.Rational(1, 3), x2: new api.Rational(1, 48) };
  // Both eigenvalue pairs occur twice. Their norm product is −1.
  const point = even.semisimplePart({ fieldSize: 7, eigenvalues });
  assert.deepEqual(
    catalog.weightFrame.map((w) => point.evaluate(w).toString()),
    ['1/3', '1/3', '1/48', '1/48', '7/48', '7/48'],
  );
  assert.deepEqual(point.toJSON(), ['1/3', '2/3', '11/16', '17/24', '41/48']);
  assert(point.equals(single.semisimplePart({ fieldSize: 7, eigenvalues })));
  assert.throws(
    () => even.semisimplePart({ fieldSize: 7, eigenvalues: { ...eigenvalues, x1: 0 } }),
    /equality|determinant/,
  );
  assert.throws(
    () =>
      even.semisimplePart({
        fieldSize: 7,
        eigenvalues: { x1: new api.Rational(1, 6), x2: new api.Rational(1, 6) },
      }),
    /regularity|period/,
  );
}
