import { integerPolynomialAtMinusOne } from './canonical.ts';
import assert from 'node:assert/strict';
import type {
  DeligneLusztigExpressionTerm,
  EigenvalueExpression,
  LaurentPolynomial,
  SpecialUnitaryExpression,
  SpecialUnitaryJordanInfo,
} from '../../src/index.js';
import type { SU3PublishedRow, SU3PublishedTerm, SU3TorusPowers } from './SimpsonFrameSU3.ts';

/** Public operations used by source and installed published-row comparisons. */
export type SU3PublishedAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'specialUnitaryClassTypes'
  | 'torusCharacterPresentation'
  | 'LaurentPolynomial'
  | 'q'
>;

type PowerAlignment = Readonly<Record<string, LaurentPolynomial>>;

/** q is a multiplicative exponent here, independently of the unreduced Green-polynomial coefficients. */
export function reduceSU3Power(
  api: SU3PublishedAPI,
  value: LaurentPolynomial,
  order: SU3PublishedRow['eigenvalueOrder'],
): LaurentPolynomial {
  if (order === 'q+1') {
    return new api.LaurentPolynomial([integerPolynomialAtMinusOne(value)]);
  }
  const coefficients = [0n, 0n];
  for (const [i, coefficient] of value.coefficients.entries()) {
    const exponent = (((value.valuation + i) % 2) + 2) % 2;
    coefficients[exponent] += coefficient;
  }
  return new api.LaurentPolynomial(coefficients);
}

/** Read typed multiplicative arguments in Fq2; norm and Frobenius use their mathematical definitions. */
function power(
  api: SU3PublishedAPI,
  value: EigenvalueExpression,
  alignment: PowerAlignment,
): LaurentPolynomial {
  switch (value.kind) {
    case 'constant':
      assert.equal(value.value, 1, 'This oracle has no fixed order-two character value');
      return new api.LaurentPolynomial([0]);
    case 'eigenvalue': {
      assert.equal(value.degree, 2);
      const result = alignment[value.name];
      assert(result !== undefined, 'Each class variable needs a published generator alignment');
      return result;
    }
    case 'power':
      return power(api, value.value, alignment).mul(value.exponent);
    case 'product':
      return value.factors.reduce(
        (sum, factor) => sum.add(power(api, factor, alignment)),
        new api.LaurentPolynomial([0]),
      );
    case 'frobenius': {
      // Fq2 gives q^2=1 on multiplicative exponents, including inverse Frobenius.
      const exponent = ((value.power % 2) + 2) % 2;
      return power(api, value.value, alignment).mul(api.q.pow(exponent));
    }
    case 'even-square-root':
      throw new RangeError('Unexpected characteristic-two similitude in this character comparison');
    case 'norm':
      assert.equal(value.fromDegree, 2);
      assert.equal(value.toDegree, 1);
      return power(api, value.value, alignment).mul(api.q.add(1));
  }
}

function pointKey(args: SU3TorusPowers): string {
  return JSON.stringify(args.map((p) => [p.valuation, p.coefficients]));
}

function compareKeys(a: string, b: string): number {
  if (a < b) {
    return -1;
  }
  if (a > b) {
    return 1;
  }
  return 0;
}

/** Normalize full torus points and exact q coefficients without choosing q, a character or a finite generator. */
export function canonicalSU3PublishedTerms(
  api: SU3PublishedAPI,
  terms: readonly DeligneLusztigExpressionTerm[],
  alignment: PowerAlignment,
  order: SU3PublishedRow['eigenvalueOrder'],
): readonly SU3PublishedTerm[] {
  const collected = new Map<
    string,
    { arguments: SU3TorusPowers; coefficient: LaurentPolynomial }
  >();
  for (const term of terms) {
    assert.equal(term.theta.argument.length, 2);
    const args: SU3TorusPowers = [
      reduceSU3Power(api, power(api, term.theta.argument[0], alignment), order).toJSON(),
      reduceSU3Power(api, power(api, term.theta.argument[1], alignment), order).toJSON(),
    ];
    const key = pointKey(args);
    const old = collected.get(key);
    let coefficient = term.coefficient;
    if (old !== undefined) {
      coefficient = old.coefficient.add(coefficient);
    }
    collected.set(key, { arguments: args, coefficient });
  }
  return [...collected.entries()]
    .sort(([a], [b]) => compareKeys(a, b))
    .filter(([, term]) => !term.coefficient.isZero)
    .map(([, term]) => ({ arguments: term.arguments, coefficient: term.coefficient.toJSON() }));
}

/** Original simply connected SU3 datum; the empty word is the rational Borel torus of order q^2-1. */
export function su3PublishedFormula(
  api: SU3PublishedAPI,
  row: SU3PublishedRow['row'],
): SpecialUnitaryExpression<SpecialUnitaryJordanInfo> {
  const group = api.rootdatum('su', 3);
  const catalog = api.specialUnitaryClassTypes(group, { scope: 'all' });
  let primary = [
    { degree: 1, partition: [1] },
    { degree: 1, partition: [1, 1] },
  ];
  if (row === 'C5') {
    primary = [
      { degree: 1, partition: [1] },
      { degree: 1, partition: [2] },
    ];
  } else if (row === 'C7') {
    primary = [
      { degree: 1, partition: [1] },
      { degree: 2, partition: [1] },
    ];
  }
  return catalog.expression([], { primary });
}

/** Table 1a geometry and Table 1b chi_rt^(v), retaining the full determinant-kernel theta chart. */
export function verifySU3PublishedRow(api: SU3PublishedAPI, oracle: SU3PublishedRow): void {
  const formula = su3PublishedFormula(api, oracle.row);
  assert(!('fieldSize' in formula));
  assert.equal(formula.classInfo.isSemisimple, oracle.isSemisimple);
  assert.equal(formula.torus.parent, formula.coset);
  assert.deepEqual(formula.weightFrame, [
    [1, 0],
    [-1, 1],
    [0, -1],
  ]);
  assert.deepEqual(
    formula.classInfo.centralizerOrder.terms.map((term) => ({
      order: term.order,
      polynomial: term.polynomial.toJSON(),
    })),
    [{ order: 1, polynomial: oracle.centralizer }],
  );
  const presentation = api.torusCharacterPresentation(formula);
  assert.deepEqual(presentation.argumentWeights, [
    [1, 0],
    [0, 1],
  ]);
  const expectedRelations = [
    [api.q.sub(1), api.q],
    [new api.LaurentPolynomial([0]), api.q.mul(-1).sub(1)],
  ];
  assert.deepEqual(
    presentation.relations.map((r) => r.map((p) => p.toJSON())),
    expectedRelations.map((r) => r.map((p) => p.toJSON())),
  );
  const relation = presentation.determinantRelation;
  assert(relation !== undefined);
  assert.deepEqual(
    relation.map((p) => p.toJSON()),
    [api.q.mul(-1).add(1).toJSON(), new api.LaurentPolynomial([1]).toJSON()],
  );
  // Add the two presentation rows to get (q-1,-1): lambda2=(q-1)*lambda1.
  // (q+1)*row1+q*row2 gives ((q^2-1),0), so lambda1 is a full cyclic generator.
  for (const j of [0, 1]) {
    let target = new api.LaurentPolynomial([0]);
    if (j === 0) {
      target = api.q.pow(2).sub(1);
    }
    assert(
      presentation.relations[0][j]
        .mul(api.q.add(1))
        .add(presentation.relations[1][j].mul(api.q))
        .equals(target),
    );
  }
  let alignment: PowerAlignment = {
    x1: new api.LaurentPolynomial([-2]),
    x2: new api.LaurentPolynomial([1]),
  };
  if (oracle.row === 'C7') {
    alignment = { x1: api.q.sub(1), x2: new api.LaurentPolynomial([1]) };
  }
  for (const primary of formula.parameter.primary) {
    assert.equal(primary.element.field.degree, 2);
    if (primary.degree === 1) {
      assert(primary.element.constraints.some((constraint) => constraint.kind === 'norm'));
    }
    for (const constraint of primary.element.constraints) {
      if (constraint.kind === 'norm') {
        assert.equal(constraint.fromDegree, 2);
        assert.equal(constraint.toDegree, 1);
        const exponent = power(api, constraint.value, alignment)
          .mul(api.q.add(1))
          .sub(power(api, constraint.equals, alignment));
        assert(reduceSU3Power(api, exponent, oracle.eigenvalueOrder).isZero);
      }
    }
  }
  for (const condition of formula.conditions) {
    if (condition.kind === 'equal') {
      assert(
        reduceSU3Power(
          api,
          power(api, condition.left, alignment).sub(power(api, condition.right, alignment)),
          oracle.eigenvalueOrder,
        ).isZero,
      );
    }
  }
  // The distinct-primary guards give a^3!=1 on C4/C5 and a^(q+1)!=1 on C7.
  // This is an eigenvalue condition, separate from profile availability at any field size.
  const exclusions = formula.conditions.filter((condition) => condition.kind === 'not-equal');
  assert.equal(exclusions.length, 1);
  const exclusion = exclusions[0];
  assert(exclusion.kind === 'not-equal');
  let expectedPower = new api.LaurentPolynomial([3]);
  if (oracle.row === 'C7') {
    expectedPower = api.q.add(1);
  }
  assert(
    reduceSU3Power(
      api,
      power(api, exclusion.left, alignment).sub(power(api, exclusion.right, alignment)),
      oracle.eigenvalueOrder,
    ).equals(expectedPower),
  );
  const actual = canonicalSU3PublishedTerms(api, formula.terms, alignment, oracle.eigenvalueOrder);
  const expected = [...oracle.terms].sort((a, b) =>
    compareKeys(pointKey(a.arguments), pointKey(b.arguments)),
  );
  assert.deepEqual(actual, expected, 'Simpson-Frame SU3 ' + oracle.row);
  // Every extending determinant twist is identically trivial at these torus points.
  for (const term of actual) {
    const exponent = term.arguments.reduce(
      (sum, p, i) =>
        sum.add(
          new api.LaurentPolynomial(p.coefficients.map(BigInt), p.valuation).mul(relation[i]),
        ),
      new api.LaurentPolynomial([0]),
    );
    assert(reduceSU3Power(api, exponent, oracle.eigenvalueOrder).isZero);
  }
}
