import assert from 'node:assert/strict';
import type {
  DeligneLusztigContributionExpression,
  EigenvalueExpression,
  LaurentPolynomial,
  RootDatum,
  SymbolicElement,
} from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import {
  g2CoxeterPowers,
  g2MixedLiteratureRows,
  g2GenericRowEntry,
  g2LiteratureReference,
  type G2ExactQPolynomial,
  type G2MixedLiteratureRow,
} from './G2Literature.ts';

/** Public primitives shared by source and installed mathematical comparisons. */
export type G2LiteratureAPI = Pick<
  FixtureAPI,
  | 'rootdatum'
  | 'RootDatum'
  | 'Coxeter'
  | 'allwords'
  | 'subspets'
  | 'ss'
  | 'Rational'
  | 'rationalSemisimpleClasses'
  | 'mixedClasses'
  | 'semisimpleTorusIntersection'
  | 'deligneLusztigContributionExpression'
  | 'CyclotomicHalfPolynomial'
  | 'greenTable'
  | 'LaurentPolynomial'
  | 'q'
  | 'symbolicElement'
  | 'symbolicConstant'
>;

type IntegralMatrix = readonly (readonly number[])[];

function polynomial(api: G2LiteratureAPI, data: G2ExactQPolynomial): LaurentPolynomial {
  return new api.LaurentPolynomial(data.coefficients.map(BigInt), data.valuation);
}

function matrixProduct(a: IntegralMatrix, b: IntegralMatrix): number[][] {
  return a.map((row) => b[0].map((_, j) => row.reduce((sum, x, k) => sum + x * b[k][j], 0)));
}

function wordMatrix(group: RootDatum, word: readonly number[]): IntegralMatrix {
  return word.reduce<IntegralMatrix>(
    (matrix, generator) => matrixProduct(matrix, group.reflectionMatrices[generator]),
    [
      [1, 0],
      [0, 1],
    ],
  );
}

function sameMatrix(a: IntegralMatrix, b: IntegralMatrix): boolean {
  return a.every((row, i) => row.every((x, j) => x === b[i][j]));
}

function normalizerWords(api: G2LiteratureAPI, group: RootDatum, F: IntegralMatrix) {
  return api.allwords(new api.Coxeter(group.cartan)).filter((word) => {
    const matrix = wordMatrix(group, word);
    return sameMatrix(matrixProduct(matrix, F), matrixProduct(F, matrix));
  });
}

function torusPolynomial(api: G2LiteratureAPI, F: IntegralMatrix): LaurentPolynomial {
  return api.q
    .mul(F[0][0])
    .sub(1)
    .mul(api.q.mul(F[1][1]).sub(1))
    .sub(api.q.pow(2).mul(F[0][1] * F[1][0]));
}

/** Reduce multiplicative exponents by q^2-q+1, independently of every Green coefficient. */
export function reduceG2CoxeterPower(
  api: G2LiteratureAPI,
  input: LaurentPolynomial,
): LaurentPolynomial {
  let constant = 0n;
  let linear = 0n;
  for (const [i, coefficient] of input.coefficients.entries()) {
    const exponent = input.valuation + i;
    let a = coefficient;
    let b = 0n;
    for (let k = 0; k < exponent; k++) {
      [a, b] = [-b, a + b];
    }
    for (let k = 0; k > exponent; k--) {
      [a, b] = [a + b, -a];
    }
    constant += a;
    linear += b;
  }
  return new api.LaurentPolynomial([constant, linear]);
}

/** Oi's cyclic Coxeter normalizer, using the original G2 X lattice and no field size. */
export function verifyG2CoxeterTransport(api: G2LiteratureAPI): void {
  const group = api.rootdatum('G2');
  const torus = api.subspets(group, [], [0, 1]);
  assert.deepEqual(torus.F, [
    [-1, -3],
    [1, 2],
  ]);
  const modulus = api.q.pow(2).sub(api.q).add(1);
  assert(torusPolynomial(api, torus.F).equals(modulus));
  assert.equal(normalizerWords(api, group, torus.F).length, 6);

  // Rows of qF-I add to -(1,q+1). Thus lambda1=-(q+1)*lambda2.
  // q*row1+(q+1)*row2=(0,-Phi_6), proving lambda2 is a cyclic generator.
  const relations = torus.F.map((row, i) => row.map((x, j) => api.q.mul(x).sub(Number(i === j))));
  assert(relations[0][0].add(relations[1][0]).equals(-1));
  assert(relations[0][1].add(relations[1][1]).equals(api.q.add(1).neg()));
  assert(relations[0][0].mul(api.q).add(relations[1][0].mul(api.q.add(1))).isZero);
  assert(
    relations[0][1]
      .mul(api.q)
      .add(relations[1][1].mul(api.q.add(1)))
      .equals(modulus.neg()),
  );

  const initial = [api.q.add(1).neg(), new api.LaurentPolynomial([1])];
  // The inverse written Coxeter word acts as a -> a^q on this primitive coordinate.
  const actual = g2CoxeterPowers.map((_, i) => {
    const word = Array.from({ length: i }, () => [1, 0]).flat();
    const action = wordMatrix(group, word);
    const powers = action.map((row) =>
      row.reduce((sum, x, j) => sum.add(initial[j].mul(x)), new api.LaurentPolynomial([0])),
    );
    const exponent = reduceG2CoxeterPower(api, powers[1]);
    assert(
      reduceG2CoxeterPower(api, powers[0]).equals(
        reduceG2CoxeterPower(api, exponent.mul(initial[0])),
      ),
    );
    return exponent.toJSON();
  });
  assert.deepEqual(
    actual,
    g2CoxeterPowers.map((p) => polynomial(api, p).toJSON()),
  );
  assert(reduceG2CoxeterPower(api, api.q.pow(6).sub(1)).isZero);
  assert(reduceG2CoxeterPower(api, api.q.pow(3).add(1)).isZero);

  const table = api.greenTable(group);
  const row = table.rowNames.indexOf('G2');
  const identity = table.columnNames.indexOf('1');
  assert(row >= 0 && identity >= 0);
  const degree = api.q.sub(1).pow(2).mul(api.q.add(1).pow(2)).mul(api.q.pow(2).add(api.q).add(1));
  assert.deepEqual(
    api.CyclotomicHalfPolynomial.of(table.scalar[row][identity]).toCanonical(1),
    api.CyclotomicHalfPolynomial.of(api.greenTable(torus).scalar[0][0]).mul(degree).toCanonical(1),
  );
}

function orderThreeArgument(
  api: G2LiteratureAPI,
  variable: SymbolicElement,
  power: bigint,
): SymbolicElement {
  if (power === 0n) {
    return api.symbolicConstant(1);
  }
  if (power === 1n) {
    return variable;
  }
  assert.equal(power, 2n);
  return { ...variable, expression: { kind: 'power', value: variable.expression, exponent: -1 } };
}

function argumentPower(expression: EigenvalueExpression): number {
  switch (expression.kind) {
    case 'constant':
      assert.equal(expression.value, 1);
      return 0;
    case 'eigenvalue':
      assert.equal(expression.name, 'z');
      return 1;
    case 'power':
      return argumentPower(expression.value) * expression.exponent;
    case 'product':
      return expression.factors.reduce((sum, factor) => sum + argumentPower(factor), 0);
    default:
      throw new Error('The order-three chart must keep its two original lattice coordinates');
  }
}

/** Exact mixed formula on one certified branch, with theta unevaluated at the two order-three points. */
export function verifyG2MixedLiterature(
  api: G2LiteratureAPI,
  fixture: G2MixedLiteratureRow,
  referenceField: number,
  reverseSimpleRoots: boolean = false,
): DeligneLusztigContributionExpression {
  const original = api.rootdatum('G2');
  let group = original;
  if (reverseSimpleRoots) {
    group = new api.RootDatum(
      [...original.simpleroots].reverse(),
      [...original.simplecoroots].reverse(),
    );
  }
  const s = api.ss(group, [0, new api.Rational(1, 3)]);
  const splitting = api.rationalSemisimpleClasses(group, s, referenceField);
  assert.equal(s.order, 3n);
  assert.equal(splitting.classes.length, 1);
  const centralizer = splitting.centralizer;
  assert.equal(centralizer.componentGroupOrder, 1n);
  assert.equal(centralizer.connected.orderBigInt, 6n);
  assert.deepEqual([...centralizer.connected.simpleroots].map((row) => row.join(',')).sort(), [
    '1,0',
    '1,3',
  ]);
  assert.deepEqual(centralizer.connected.cartan, [
    [2, -1],
    [-1, 2],
  ]);
  const connected = splitting.classes[0].connectedFrobenius;
  let expectedF = [
    [1, 0],
    [0, 1],
  ];
  if (fixture.residueModuloThree === -1) {
    expectedF = original.reflectionMatrices[1].map((row) => [...row]);
  }
  assert.deepEqual(connected.F, expectedF);
  const mixed = api.mixedClasses(splitting, 0);
  const selected = mixed.classes.find((c) => c.representative.name === '21');
  assert(selected !== undefined);
  assert.equal(selected.members.length, 1);
  assert.equal(mixed.unipotentClasses.classes[selected.representative.geometricIndex].dimBu, 1);

  const word = fixture.torusWord.map((i) => {
    if (reverseSimpleRoots) {
      return 1 - i;
    }
    return i;
  });
  const torus = api.subspets(group, [], word);
  assert(torusPolynomial(api, torus.F).equals(polynomial(api, fixture.torusOrder)));
  const normalizer = normalizerWords(api, group, torus.F);
  assert.equal(normalizer.length, g2LiteratureReference.mixed.ambientRationalWeylOrder);
  assert.equal(
    normalizer.filter((w) => s.act(w).equals(s)).length,
    g2LiteratureReference.mixed.centralizerRationalWeylOrder,
  );
  const intersection = api.semisimpleTorusIntersection(splitting, torus, 0);
  assert.equal(intersection.points.length, 2);
  assert(intersection.points[0].point.equals(s));
  assert(intersection.points[1].point.equals(s.inverse()));
  let variable = api.symbolicElement('z', { fieldDegree: 1 });
  if (fixture.residueModuloThree === -1) {
    variable = api.symbolicElement('z', { fieldDegree: 2, norm: api.symbolicConstant(1) });
  }
  const charts = intersection.points.map((point) => ({
    point,
    argument: point.point.coordinates.map((coordinate) =>
      orderThreeArgument(api, variable, coordinate.mul(3).toBigInt()),
    ),
  }));
  const expression = api.deligneLusztigContributionExpression(
    intersection,
    mixed.unipotentClasses,
    selected.representative,
    charts,
  );
  const expectedCoefficient = polynomial(api, fixture.coefficient).toJSON();
  assert.equal(expression.contributions.length, 2);
  for (const contribution of expression.contributions) {
    assert(contribution.weight.equals(1));
    assert.equal(contribution.point.transports.length, 1);
    assert.deepEqual(contribution.coefficient.toJSON(), expectedCoefficient);
  }
  assert.deepEqual(
    expression.terms.map((term) => ({
      coefficient: term.coefficient.toJSON(),
      powers: term.theta.argument.map(argumentPower),
    })),
    [
      { coefficient: expectedCoefficient, powers: [0, 1] },
      { coefficient: expectedCoefficient, powers: [0, -1] },
    ],
  );
  assert.equal(expression.pointArguments[0].argument[1].field.degree, variable.field.degree);
  assert.deepEqual(expression.pointArguments[0].argument[1].constraints, variable.constraints);

  const missing = api.subspets(
    group,
    [],
    fixture.missingWord.map((i) => {
      if (reverseSimpleRoots) {
        return 1 - i;
      }
      return i;
    }),
  );
  const empty = api.semisimpleTorusIntersection(splitting, missing, 0);
  const zero = api.deligneLusztigContributionExpression(
    empty,
    mixed.unipotentClasses,
    selected.representative,
    [],
  );
  assert.equal(empty.points.length, 0);
  assert.deepEqual(zero.terms, []);
  assert.equal(zero.unipotentClass.label, '21');
  return expression;
}

/** Selected independent Chang-Ree X3 / k_{3,1} entry in G2.111, with exact degree and class-order alignment. */
export function verifyG2GenericCharacterEntry(api: G2LiteratureAPI): void {
  // 13 fixes the public rational matching certificate in q=1 mod 12.
  // Both coefficients and all theta arguments remain formal in the result.
  const expression = verifyG2MixedLiterature(api, g2MixedLiteratureRows[0], 13);
  const group = expression.intersection.W;
  const torus = expression.intersection.torus;
  const relations = torus.F.map((row, i) => row.map((x, j) => api.q.mul(x).sub(Number(i === j))));
  assert(relations[0][0].add(relations[1][0].mul(2)).equals(-1));
  assert(relations[0][1].add(relations[1][1].mul(2)).equals(api.q.add(2).neg()));
  assert(relations[0][0].mul(api.q).add(relations[1][0].mul(api.q.mul(2).add(1))).isZero);
  assert(
    relations[0][1]
      .mul(api.q)
      .add(relations[1][1].mul(api.q.mul(2).add(1)))
      .equals(api.q.pow(2).add(api.q).add(1).neg()),
  );
  // lambda2 generates the torus; z has original X phases (0,1/3).
  // Hence theta_k(z)=exp(2*pi*i*k/3), fixing the reference table's k.
  assert.deepEqual(
    expression.terms.map((term) => ({
      coefficient: term.coefficient.toJSON(),
      powers: term.theta.argument.map(argumentPower),
    })),
    g2GenericRowEntry.powers.map((powers) => ({
      coefficient: polynomial(api, g2GenericRowEntry.coefficient).toJSON(),
      powers,
    })),
  );
  const ambient = api.greenTable(group);
  const row = ambient.rowNames.indexOf('A2');
  const identity = ambient.columnNames.indexOf('1');
  assert(row >= 0 && identity >= 0);
  assert.deepEqual(
    api.CyclotomicHalfPolynomial.of(ambient.scalar[row][identity]).toCanonical(1),
    api.CyclotomicHalfPolynomial.of(polynomial(api, g2GenericRowEntry.degree)).toCanonical(1),
  );
  const connected = api.greenTable(expression.uc, { exact: true });
  const column = connected.columnNames.indexOf('21');
  assert(column >= 0);
  const classSize = api.CyclotomicHalfPolynomial.of(connected.cardClass[column]);
  const centralizer = polynomial(api, g2GenericRowEntry.centralizerOrder);
  const order = expression.intersection.semisimpleClass.connectedOrderPolynomial;
  assert.deepEqual(
    classSize.mul(centralizer).toCanonical(1),
    api.CyclotomicHalfPolynomial.of(order).toCanonical(1),
  );
}
