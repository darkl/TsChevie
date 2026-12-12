import assert from 'node:assert/strict';
import type { EigenvalueExpression } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { canonicalPolynomial } from './canonical.ts';
import { formalArgumentsKey } from './verify-projective-linear-expressions.ts';

const one: EigenvalueExpression = { kind: 'constant', value: 1 };
function variable(name: string, degree: number = 2): EigenvalueExpression {
  return { kind: 'eigenvalue', name, degree };
}
function quotient(a: EigenvalueExpression, b: EigenvalueExpression): EigenvalueExpression {
  return { kind: 'product', factors: [a, { kind: 'power', value: b, exponent: -1 }] };
}
function adjacent(point: readonly EigenvalueExpression[]): readonly EigenvalueExpression[] {
  return point.slice(0, -1).map((value, i) => quotient(value, point[i + 1]));
}

/** U2 identity degrees 1-q and q+1 accompany the two allocations to the actual (2,1,1) torus. */
export function verifyProjectiveUnitaryMixedFormula(api: FixtureAPI): void {
  const G = api.rootdatum('psu', 4);
  const catalog = api.projectiveUnitaryClassTypes(G, { scope: 'all' });
  const profile = {
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [1, 1] },
    ],
    scalarOrder: 1,
  };
  const f = catalog.expression([1], profile);
  assert.equal(f.coset, catalog.coset);
  assert.equal(f.group, catalog.group);
  assert.equal(f.torus.parent, catalog.coset);
  assert.deepEqual(
    f.parameter.primary.map((p) => p.partition),
    [[1, 1], [2]],
  );
  assert.deepEqual(f.coordinateWeights, [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]);
  assert.deepEqual(f.weightFrame, catalog.weightFrame);
  const a = variable('x2');
  const b = variable('x1');
  const expected = new Map([
    [
      formalArgumentsKey([quotient(a, b), one, quotient(b, a)]),
      [
        [0, '1', '0'],
        [1, '-1', '0'],
      ],
    ],
    [
      formalArgumentsKey([quotient(b, a), one, quotient(a, b)]),
      [
        [0, '1', '0'],
        [1, '1', '0'],
      ],
    ],
  ]);
  assert.equal(f.terms.length, 2);
  assert.deepEqual(
    new Map(
      f.terms.map((t) => [
        formalArgumentsKey(t.theta.argument),
        canonicalPolynomial(t.coefficient),
      ]),
    ),
    expected,
  );
  assert(f.classExists(3));
  const direct = api.deligneLusztigExpression(G, [1], f.classInfo.parameter);
  assert.deepEqual(direct.terms, f.terms);
  const marked = {
    ...f.parameter,
    primary: f.parameter.primary.map((p, i) => {
      let element = api.symbolicConstant(1);
      if (i === 1) {
        element = api.symbolicConstant(-1);
      }
      return { ...p, element: { ...element, field: p.element.field } };
    }),
    conditions: [],
  };
  const combined = api.deligneLusztigExpression(G, [1], marked);
  assert.equal(combined.terms.length, 1);
  assert.deepEqual(combined.terms[0].theta.argument, [
    { kind: 'constant', value: -1 },
    one,
    { kind: 'constant', value: -1 },
  ]);
  assert.deepEqual(canonicalPolynomial(combined.terms[0].coefficient), [[0, '2', '0']]);
  assert.equal(combined.specialize({ fieldSize: 3, eigenvalues: {} }).value.toString(), '2');
  assert.equal(
    combined.specialize({ fieldSize: 3, eigenvalues: {}, character: [1, 0, 0] }).value.toString(),
    '-2',
  );

  // Equal regular partitions retain the rational scalar C2. The two lifted
  // points are already in the U sum; their projective contribution is 2, not 4.
  const equal = api.deligneLusztigExpression(G, [], {
    ...marked,
    primary: marked.primary.map((p) => ({ ...p, partition: [2] })),
    scalarOrder: 2,
  });
  assert.equal(equal.terms.length, 1);
  assert.deepEqual(canonicalPolynomial(equal.terms[0].coefficient), [[0, '2', '0']]);
  const unitary = api.deligneLusztigExpression(api.rootdatum('u', 4), [], {
    kind: 'unitary',
    primary: equal.parameter.primary,
  });
  const pgu = equal.specialize({ fieldSize: 3, eigenvalues: {}, character: [1, 0, 0] });
  const u = unitary.specialize({ fieldSize: 3, eigenvalues: {}, character: [1, -1] });
  assert(pgu.value.equals(u.value));
  assert.equal(pgu.value.toString(), '-2');
  const family = catalog.classInfo({
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [2] },
    ],
    scalarOrder: 2,
  });
  assert.equal(
    pgu.rationalKey,
    family.rationalRepresentative({
      fieldSize: 3,
      eigenvalues: { x1: 0, x2: new api.Rational(1, 2) },
    }).rationalKey,
  );
  assert.throws(() => equal.specialize({ fieldSize: 4, eigenvalues: {} }), /characteristic|scalar/);
}

/** Independently assigned U4 and GL2(q²) blocks retain unequal coefficients and inverse phases. */
export function verifyProjectiveUnitaryAllocation(api: FixtureAPI): void {
  const catalog = api.projectiveUnitaryClassTypes(api.rootdatum('psu', 8), { scope: 'all' });
  const profile = {
    primary: [
      { degree: 1, partition: [1, 1, 1, 1] },
      { degree: 2, partition: [2] },
    ],
    scalarOrder: 1,
  };
  const f = catalog.expression([0], profile);
  const a = variable('x1');
  const b = variable('x2');
  const conjugate: EigenvalueExpression = {
    kind: 'power',
    value: { kind: 'frobenius', value: b, power: 1 },
    exponent: -1,
  };
  // Native unitary reversal gives cycles (0,6,1,7), (2,5), (3,4).
  const long = canonicalPolynomial(new api.LaurentPolynomial([1, 1, -1, 0, 1, -1, -1]));
  const shorts = canonicalPolynomial(new api.LaurentPolynomial([1, 1, 1, 2, 1, 1, 1]));
  const expected = new Map<string, ReturnType<typeof canonicalPolynomial>>();
  for (const first of [b, conjugate]) {
    for (const second of [b, conjugate]) {
      let backFirst = b;
      let backSecond = b;
      if (first === b) {
        backFirst = conjugate;
      }
      if (second === b) {
        backSecond = conjugate;
      }
      expected.set(
        formalArgumentsKey(adjacent([a, a, first, second, backSecond, backFirst, a, a])),
        long,
      );
    }
  }
  expected.set(formalArgumentsKey(adjacent([b, b, a, a, a, a, conjugate, conjugate])), shorts);
  expected.set(formalArgumentsKey(adjacent([conjugate, conjugate, a, a, a, a, b, b])), shorts);
  assert.equal(f.terms.length, 6);
  assert.deepEqual(
    new Map(
      f.terms.map((t) => [
        formalArgumentsKey(t.theta.argument),
        canonicalPolynomial(t.coefficient),
      ]),
    ),
    expected,
  );
  const full = api
    .unitaryClassTypes(api.rootdatum('u', 8))
    .expression([0], { primary: profile.primary });
  const at = { fieldSize: 3, eigenvalues: { x1: 0, x2: new api.Rational(1, 8) } };
  const pgu = f.specialize({ ...at, character: [0, 2, 0, 0, 0, 0, 0] });
  // Adjacent root 1 is lambda1/lambda2. In the U chart it reads
  // the long cycle to power 2q² and the first short cycle to power -2.
  const u = full.specialize({ ...at, character: [18, -2, 0] });
  assert(pgu.value.equals(u.value));
  assert.deepEqual(pgu.value.toCanonical(4), ['0', '5824']);
  const shifted = f.specialize({
    ...at,
    character: [0, 2, 0, 0, 0, 0, 0],
    eigenvalues: { x1: new api.Rational(1, 4), x2: new api.Rational(3, 8) },
  });
  assert(shifted.value.equals(pgu.value));
  assert.equal(shifted.rationalKey, pgu.rationalKey);
}

/** Rational labels, empty intersections, impossible scalar strata and theta cancellation are separate. */
export function verifyProjectiveUnitaryFormulaLabels(api: FixtureAPI): void {
  const G = api.rootdatum('psu', 2);
  const catalog = api.projectiveUnitaryClassTypes(G);
  const pair = {
    primary: [
      { degree: 1, partition: [1] },
      { degree: 1, partition: [1] },
    ],
    scalarOrder: 2,
  };
  const quadratic = { primary: [{ degree: 2, partition: [1] }], scalarOrder: 2 };
  const atPair = { fieldSize: 3, eigenvalues: { x1: 0, x2: new api.Rational(1, 2) } };
  const atQuadratic = { fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 8) } };
  for (const word of [[], [0]]) {
    const a = catalog.expression(word, pair).specialize(atPair);
    const b = catalog.expression(word, quadratic).specialize(atQuadratic);
    assert.notEqual(a.rationalKey, b.rationalKey);
    let expected = ['0', '2'];
    if (word.length !== 0) {
      expected = ['2', '0'];
    }
    assert.deepEqual([a.value.toString(), b.value.toString()], expected);
  }
  assert.equal(catalog.expression([0], pair).classExists(2), false);
  const generic = { ...pair, scalarOrder: 1 };
  const atSeven = {
    fieldSize: 7,
    eigenvalues: { x1: 0, x2: new api.Rational(1, 4) },
    character: [1],
  };
  const cancelled = catalog.expression([0], generic).specialize(atSeven);
  assert.equal(cancelled.terms.length, 2);
  assert.equal(cancelled.value.toString(), '0');
  const missed = catalog.expression([], generic);
  assert(missed.classExists(7));
  assert.equal(missed.terms.length, 0);
  assert.equal(missed.specialize(atSeven).value.toString(), '0');
  assert.throws(() => missed.specialize(atPair), /scalar/);
  assert.throws(
    () =>
      catalog.expression([], quadratic).specialize({
        fieldSize: 3,
        eigenvalues: { x1: 0 },
      }),
    { name: 'RangeError', message: /regularity/ },
  );
}
