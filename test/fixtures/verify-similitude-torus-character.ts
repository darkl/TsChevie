import assert from 'node:assert/strict';
import type {
  ConstrainedDeligneLusztigExpression,
  EigenvalueExpression,
  TorusCharacterPresentation,
} from '../../src/index.js';
import {
  fixedTorusLattice,
  fixedTorusPoints,
} from '../../src/rootdata/semisimple/tori/RationalTorusPoints.js';

type PublicAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'deligneLusztigExpression'
  | 'symbolicElement'
  | 'symbolicConstant'
  | 'torusCharacterPresentation'
  | 'CyclotomicNumber'
  | 'Rational'
>;

/** Literal signed-cycle examples with a common variable multiplier. */
export function similitudeCharacterFormula(
  api: PublicAPI,
  kind: 'negative' | 'mixed' | 'double',
): ConstrainedDeligneLusztigExpression {
  const mu = api.symbolicElement('mu', { fieldDegree: 1 });
  if (kind === 'negative') {
    return api.deligneLusztigExpression(api.rootdatum('csp', 2), [0], {
      kind: 'symplectic',
      stratum: 'regular-cycles',
      multiplier: mu,
      cycles: [
        {
          length: 1,
          sign: -1,
          element: api.symbolicElement('a', {
            fieldDegree: 2,
            norm: mu,
          }),
        },
      ],
    });
  }
  if (kind === 'double') {
    return api.deligneLusztigExpression(api.rootdatum('csp', 4), [0, 1, 0, 1], {
      kind: 'symplectic',
      stratum: 'regular-cycles',
      multiplier: mu,
      cycles: ['a', 'b'].map((name) => ({
        length: 1,
        sign: -1 as const,
        element: api.symbolicElement(name, {
          fieldDegree: 2,
          norm: mu,
        }),
      })),
    });
  }
  return api.deligneLusztigExpression(api.rootdatum('csp', 6), [2, 1, 0, 1], {
    kind: 'symplectic',
    stratum: 'regular-cycles',
    multiplier: mu,
    cycles: [
      { length: 1, sign: 1, element: api.symbolicElement('a', { fieldDegree: 1 }) },
      {
        length: 2,
        sign: -1,
        element: api.symbolicElement('b', {
          fieldDegree: 4,
          norm: mu,
          normToDegree: 2,
        }),
      },
    ],
  });
}

function assertRelations(
  presentation: TorusCharacterPresentation,
  slope: readonly (readonly number[])[],
): void {
  assert.deepEqual(
    presentation.relations.map((row) => row.map((p) => p.coefficient(1))),
    slope.map((row) => row.map(BigInt)),
  );
  assert.deepEqual(
    presentation.relations.map((row) => row.map((p) => p.coefficient(0))),
    slope.map((row, i) => row.map((_, j) => -BigInt(i === j))),
  );
  for (const row of presentation.relations) {
    assert(Object.isFrozen(row));
    for (const p of row) {
      assert(p.valuation >= 0 && p.degree <= 1);
    }
  }
  assert(Object.isFrozen(presentation));
  assert(Object.isFrozen(presentation.generators));
  assert(Object.isFrozen(presentation.relations));
}

/** The rank-one negative torus is cyclic of order q²−1, not a product with C_(q−1). */
export function verifyNegativeSimilitudeCharacters(api: PublicAPI): void {
  const formula = similitudeCharacterFormula(api, 'negative');
  const presentation = api.torusCharacterPresentation(formula, ['r', 'm']);
  assertRelations(presentation, [
    [-1, 1],
    [0, 1],
  ]);
  assert.equal(presentation.torus, formula.torus);
  assert.equal(presentation.similitudeCoordinate, 1);
  assert.deepEqual(
    presentation.generators.map(({ name, index }) => [name, index]),
    [
      ['r', 0],
      ['m', 1],
    ],
  );
  assert.deepEqual(presentation.argumentWeights, [
    [1, 0],
    [0, 1],
  ]);
  const finite = presentation.specialize(3);
  assert.deepEqual(finite.invariantFactors, [8n]);
  assert.equal(finite.order, 8n);
  const options = {
    fieldSize: 3,
    eigenvalues: { a: new api.Rational(1, 8), mu: new api.Rational(1, 2) },
  };
  const evaluate = (exponents: readonly bigint[]) =>
    formula.specialize({ ...options, character: finite.argumentExponents(exponents) }).value;
  const z = api.CyclotomicNumber.rootOfUnity(8);
  const expected = z.add(z.pow(3));
  assert(evaluate([1n, 0n]).equals(expected));
  assert(evaluate([5n, 0n]).equals(expected.neg()));
  assert(evaluate([5n, -1n]).equals(expected));
  assert(evaluate([1n, 2n]).equals(expected));
  const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 2 };
  const mu: EigenvalueExpression = { kind: 'eigenvalue', name: 'mu', degree: 1 };
  assert.deepEqual(
    formula.terms.map((term) => term.theta.argument),
    [
      [a, mu],
      [{ kind: 'product', factors: [mu, { kind: 'power', exponent: -1, value: a }] }, mu],
    ],
  );
}

/** Both negative cycles use the same multiplier generator; mixed cycles retain ordinary q phases. */
export function verifyMixedSimilitudeCharacters(api: PublicAPI): void {
  const mixed = similitudeCharacterFormula(api, 'mixed');
  const presentation = api.torusCharacterPresentation(mixed, ['r', 's', 't', 'm']);
  assertRelations(presentation, [
    [1, 0, 0, 0],
    [0, 0, 1, 0],
    [0, -1, 0, 1],
    [0, 0, 0, 1],
  ]);
  assert.equal(presentation.similitudeCoordinate, 3);
  assert.deepEqual(presentation.argumentWeights, [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 0, 1],
  ]);
  assert.deepEqual(presentation.specialize(3).invariantFactors, [2n, 20n]);
  assert.equal(presentation.specialize(3).order, 40n);
  const argumentsBefore = mixed.terms.map((term) => term.theta.argument);
  presentation.specialize(5).argumentExponents([2n, -1n, 3n, 1n]);
  assert.deepEqual(
    mixed.terms.map((term) => term.theta.argument),
    argumentsBefore,
  );
  assert.equal(mixed.terms.length, 8);
  const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 1 };
  const b: EigenvalueExpression = { kind: 'eigenvalue', name: 'b', degree: 4 };
  const mu: EigenvalueExpression = { kind: 'eigenvalue', name: 'mu', degree: 1 };
  const qb: EigenvalueExpression = { kind: 'frobenius', value: b, power: 1 };
  const reciprocal = (value: EigenvalueExpression): EigenvalueExpression => ({
    kind: 'product',
    factors: [mu, { kind: 'power', value, exponent: -1 }],
  });
  assert.deepEqual(
    mixed.terms.map((term) => term.theta.argument),
    [a, reciprocal(a)].flatMap((x) =>
      [b, reciprocal(b), qb, reciprocal(qb)].map((y) => [x, y, mu]),
    ),
  );
  const double = api.torusCharacterPresentation(similitudeCharacterFormula(api, 'double'));
  assertRelations(double, [
    [-1, 0, 1],
    [0, -1, 1],
    [0, 0, 1],
  ]);
  assert.equal(double.similitudeCoordinate, 2);
  assert.deepEqual(double.specialize(3).invariantFactors, [4n, 8n]);
  assert.equal(double.specialize(3).order, 32n);
}

/** Compare every character generator and relation on every point of the independent qF−I lattice. */
export function verifyFiniteSimilitudeCharacters(
  api: PublicAPI,
  kind: 'negative' | 'mixed' | 'double',
  q: number,
): void {
  const formula = similitudeCharacterFormula(api, kind);
  const presentation = api.torusCharacterPresentation(formula);
  verifyFiniteCharacterAgreement(formula, presentation, q, api);
}

/** Shared finite-lattice control, also used for transported caller bases. */
export function verifyFiniteCharacterAgreement(
  formula: ConstrainedDeligneLusztigExpression,
  presentation: TorusCharacterPresentation,
  q: number,
  api: Pick<PublicAPI, 'Rational'>,
): void {
  const finite = presentation.specialize(q);
  const oracle = fixedTorusLattice(formula.torus.F, BigInt(q));
  assert.equal(finite.order, oracle.order);
  assert.deepEqual(
    finite.invariantFactors,
    oracle.diagonal.filter((d) => d > 1n),
  );
  const size = presentation.generators.length;
  const characters = [
    ...Array.from({ length: size }, (_, i) =>
      Array.from({ length: size }, (_, j) => BigInt(i === j)),
    ),
    ...finite.relations,
    Array.from({ length: size }, (_, i) => BigInt(2 * i - 3)),
  ];
  let points = 0n;
  for (const point of fixedTorusPoints(formula.group, oracle)) {
    for (const relation of finite.relations) {
      assert(point.evaluate(finite.ambientCharacter(relation)).equals(0));
    }
    for (const exponents of characters) {
      const actual = point.evaluate(finite.ambientCharacter(exponents));
      const reduced = finite.argumentExponents(exponents);
      // Evaluate the returned argument exponents on the original chart weights.
      const chartPhase = formula.coordinateWeights.reduce(
        (sum, weight, i) => sum.add(point.evaluate(weight).mul(reduced[i])),
        new api.Rational(0),
      );
      assert(chartPhase.sub(actual).denominator === 1n);
    }
    points++;
  }
  assert.equal(points, oracle.order);
}
