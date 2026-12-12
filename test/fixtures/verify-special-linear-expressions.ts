import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { verifyDeterminantGreen } from './verify-determinant-green.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';
import { canonicalPolynomial } from './canonical.ts';

/** The three marked quadratic slots carry one scalar and two independent conjugates. */
export function verifySplitLinearFormula(api: FixtureAPI): void {
  const G = api.rootdatum('sl', 6);
  const catalog = api.specialLinearClassTypes(G, { scope: 'all' });
  const profile = {
    primary: [
      { degree: 1, partition: [2] },
      { degree: 2, partition: [2] },
    ],
  };
  const word = [0, 2, 4];
  const f = catalog.expression(word, profile);
  const a = { kind: 'eigenvalue', name: 'x1', degree: 1 };
  const b = { kind: 'eigenvalue', name: 'x2', degree: 2 };
  const norm = { kind: 'norm', value: b, fromDegree: 2, toDegree: 1 };
  const conjugates = [b, { kind: 'frobenius', value: b, power: 1 }];
  const points = conjugates.flatMap((x) =>
    conjugates.flatMap((y) => [
      [a, x, y],
      [x, a, y],
      [x, y, a],
    ]),
  );

  assert.equal(f.group, G);
  assert.equal(f.coset, catalog.coset);
  assert.equal(f.torus.parent, catalog.coset);
  assert.equal(f.torus.W.rank, 5);
  assert.deepEqual(f.torus.F, api.subspets(catalog.coset, [], word).F);
  assert.deepEqual(f.weightFrame, catalog.weightFrame);
  assert.deepEqual(f.coordinateWeights, [
    [1, 0, 0, 0, 0],
    [0, -1, 1, 0, 0],
    [0, 0, 0, -1, 1],
  ]);
  assert.deepEqual(f.determinant, { kind: 'product', factors: [a, a, norm, norm] });
  assert.deepEqual(f.conditions.at(-1), {
    kind: 'equal',
    left: f.determinant,
    right: { kind: 'constant', value: 1 },
  });
  assert.equal(f.terms.length, 12);
  assert.deepEqual(new Set(f.terms.map((t) => t.theta.argument)), new Set(points));
  for (const term of f.terms) {
    assert.deepEqual(canonicalPolynomial(term.coefficient), [[0, '1', '0']]);
  }
  const direct = api.deligneLusztigExpression(G, word, catalog.classInfo(profile).parameter);
  assert.deepEqual(direct.terms, f.terms);
  assert.deepEqual(direct.parameter, f.parameter);

  // In F49, g has order 48, a=g^-8 and b=g. The first exponent 6 gives
  // theta(g)=zeta_8. The determinant twist adds 1+q on each factor.
  const at = {
    fieldSize: 7,
    eigenvalues: { x1: new api.Rational(-1, 6), x2: new api.Rational(1, 48) },
  };
  const values = f.specializeLabels({ ...at, character: [6, 0, 0] });
  assert.deepEqual(
    values.map((r) => r.label),
    [
      { order: 2, power: 0, name: '11' },
      { order: 2, power: 1, name: '2' },
    ],
  );
  const twisted = direct.specialize({ ...at, character: [14, 8, 8] });
  for (const r of values) {
    assert.equal(r.determinant.toString(), '1');
    assert.deepEqual(r.value.toCanonical(8), ['4', '4', '0', '-4']);
    assert.equal(r.terms.length, 12);
    assert(r.terms.every((term, i) => term.theta.equals(twisted.terms[i].theta)));
    assert(r.value.equals(twisted.value));
  }
  assert.equal(f.specialize(at).value.toString(), '12');
  const even = f.specializeLabels({
    fieldSize: 4,
    eigenvalues: { x1: new api.Rational(-1, 3), x2: new api.Rational(1, 15) },
  });
  assert.equal(even.length, 1);
  assert.equal(even[0].value.toString(), '12');
}

/** A valid off-torus class, a cancelled sum, and an empty determinant fiber. */
export function verifySpecialLinearObstruction(api: FixtureAPI): void {
  const catalog = api.specialLinearClassTypes(api.rootdatum('sl', 2));
  const primary = [{ degree: 2, partition: [1] }];
  const hit = catalog.expression([0], primary);
  const miss = catalog.expression([], primary);
  const at = { fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 4) } };
  assert(miss.classExists(3));
  assert.deepEqual(miss.terms, []);
  assert.equal(miss.specialize(at).value.toString(), '0');
  const sum = hit.specialize({ ...at, character: [1] });
  assert.equal(sum.terms.length, 2);
  assert.equal(sum.value.toString(), '0');

  // All four nonzero F5 scalars multiply to -1, even before checking the torus.
  const four = api.specialLinearClassTypes(api.rootdatum('sl', 4));
  const impossible = four.expression(
    [0, 1, 2],
    Array.from({ length: 4 }, () => ({ degree: 1, partition: [1] })),
  );
  assert.equal(impossible.classExists(5), false);
  assert.equal(impossible.classExists(7), true);
  assert.throws(
    () =>
      impossible.specializeLabels({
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
}

/** Compare each ordinary SL4 Green coefficient on every rational Chevie.jl column. */
export function verifySpecialLinearGreen(api: FixtureAPI): void {
  const catalog = api.specialLinearClassTypes(api.rootdatum('sl', 4), { scope: 'all' });
  const oracle = readFixture(
    'split-a-center-values.json',
    new URL('./oracles/split-a-center-values.json', import.meta.url),
  );
  const tori = [
    ['1111', []],
    ['211', [0]],
    ['22', [0, 2]],
    ['31', [0, 1]],
    ['4', [0, 1, 2]],
  ] as const;
  for (const q of [2, 3, 5]) {
    const table = requiredFixture(
      oracle.cases.find((c) => c.family === 'sl' && c.dimension === 4 && c.fieldBranch === q),
    );
    verifyDeterminantGreen(api, catalog, table, tori);
  }
}
