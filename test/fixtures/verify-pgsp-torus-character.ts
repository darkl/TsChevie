import assert from 'node:assert/strict';
import type { ProjectiveSymplecticJordanExpression } from '../../src/index.js';
import { formalArgumentsKey } from './verify-projective-linear-expressions.ts';

/** Public operations consumed unchanged by source and installed-package checks. */
export type PGSpCharacterAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'projectiveSymplecticClassTypes'
  | 'deligneLusztigExpression'
  | 'torusCharacterPresentation'
  | 'LaurentPolynomial'
  | 'Rational'
>;

/** A repeated unitary primary, optionally accompanied by a rational Sp2 block. */
export function pgspCharacterFormula(
  api: PGSpCharacterAPI,
  rank: 2 | 3,
): ProjectiveSymplecticJordanExpression {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 2 * rank), {
    scope: 'all',
  });
  if (rank === 2) {
    return catalog.expression([1], {
      primary: [{ degree: 1, sign: -1, partition: [2] }],
      selfDual: [],
      multiplierSquareClass: 'square',
      scalarOrder: 1,
    });
  }
  return catalog.expression([0, 2], {
    primary: [{ degree: 1, sign: -1, partition: [2] }],
    selfDual: [{ root: 'plus', rank: 1, unipotentLabel: '2(11)' }],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  });
}

/**
 * Independent defining-weight calculation: alpha0=2*lambda1-mu,
 * alphai=lambda(i+1)-lambda(i). Swapping lambda1/lambda2 in rank two
 * sends (alpha0,alpha1) to (alpha0+2*alpha1,-alpha1). In rank three,
 * inverting lambda1 and swapping lambda2/lambda3 gives the second matrix.
 * Thus qF-I is coupled even though the theta chart is the original X basis.
 */
export function verifyPGSpCharacterDomain(api: PGSpCharacterAPI): void {
  for (const rank of [2, 3] as const) {
    const formula = pgspCharacterFormula(api, rank);
    let action = [
      [1, 2],
      [0, -1],
    ];
    let weights = [
      [2, 0, -1],
      [-1, 1, 0],
    ];
    let names = ['r', 's'];
    if (rank === 3) {
      action = [
        [-1, 0, 0],
        [1, 1, 1],
        [0, 0, -1],
      ];
      weights = [
        [2, 0, 0, -1],
        [-1, 1, 0, 0],
        [0, -1, 1, 0],
      ];
      names = ['r', 's', 't'];
    }
    const before = formula.terms;
    const presentation = api.torusCharacterPresentation(formula, names);
    assert(!('fieldSize' in presentation));
    assert.equal(presentation.torus, formula.torus);
    assert.equal(presentation.similitudeCoordinate, undefined);
    assert.equal(presentation.determinantRelation, undefined);
    assert.deepEqual(formula.coveringWeights, weights);
    assert.deepEqual(formula.torus.F, action);
    assert.deepEqual(
      presentation.generators.map(({ name, index }) => [name, index]),
      names.map((name, index) => [name, index]),
    );
    assert.deepEqual(
      presentation.relations.map((row) => row.map((p) => p.toJSON())),
      action.map((row, i) =>
        row.map((value, j) => new api.LaurentPolynomial([-Number(i === j), value]).toJSON()),
      ),
    );
    assert.deepEqual(
      presentation.argumentWeights,
      action.map((row, i) => row.map((_, j) => Number(i === j))),
    );
    // Each original-X generator has scalar weight sum(v_i)+2*m=0 over Z,
    // before choosing q. There is one common multiplier, counted exactly once.
    for (const row of formula.coveringWeights) {
      assert.equal(
        row.slice(0, rank).reduce((sum, v) => sum + v, 2 * row[rank]),
        0,
      );
    }
    const cover = api.deligneLusztigExpression(
      api.rootdatum('csp', 2 * rank),
      formula.torus.twistWord,
      formula.parameter.lift,
    );
    const coverPresentation = api.torusCharacterPresentation(cover);
    for (const q of [3, 4, 5, 7]) {
      const field = BigInt(q);
      let expected = [2n, (field ** 2n - 1n) / 2n];
      let order = field ** 2n - 1n;
      if (rank === 3) {
        expected = [field + 1n, field ** 2n - 1n];
        order *= field + 1n;
      } else if (q % 2 === 0) {
        expected = [field ** 2n - 1n];
      }
      const finite = presentation.specialize(q);
      assert.deepEqual(finite.invariantFactors, expected);
      assert.equal(finite.order, order);
      assert.equal(coverPresentation.specialize(q).order, (field - 1n) * order);
    }
    assert.equal(formula.terms, before);
    assert(Object.isFrozen(presentation));
    assert(presentation.relations.every(Object.isFrozen));
  }
  // The torus exists independently of this particular rational class family.
  const absent = pgspCharacterFormula(api, 2);
  assert(!absent.classExists(3));
  assert(absent.classExists(7));
  assert.equal(api.torusCharacterPresentation(absent).specialize(3).order, 8n);
}

/** Nontrivial variable theta trees survive character selection before a marked specialization. */
export function verifyPGSpMixedCharacterTransport(api: PGSpCharacterAPI): void {
  const formula = pgspCharacterFormula(api, 3);
  const presentation = api.torusCharacterPresentation(formula, ['r', 's', 't']);
  const a = { kind: 'eigenvalue' as const, name: 'x1', degree: 2 };
  const mu = { kind: 'eigenvalue' as const, name: 'mu', degree: 1 };
  const rho = { kind: 'eigenvalue' as const, name: 'rho', degree: 1 };
  const one = { kind: 'constant' as const, value: 1 as const };
  const expected = [
    [
      one,
      {
        kind: 'product' as const,
        factors: [rho, a, { kind: 'power' as const, value: mu, exponent: -1 }],
      },
      {
        kind: 'product' as const,
        factors: [mu, { kind: 'power' as const, value: a, exponent: -2 }],
      },
    ],
    [
      one,
      {
        kind: 'product' as const,
        factors: [rho, { kind: 'power' as const, value: a, exponent: -1 }],
      },
      {
        kind: 'product' as const,
        factors: [
          { kind: 'power' as const, value: mu, exponent: -1 },
          { kind: 'power' as const, value: a, exponent: 2 },
        ],
      },
    ],
  ];
  assert.deepEqual(
    formula.terms.map((term) => formalArgumentsKey(term.theta.argument)).sort(),
    expected.map(formalArgumentsKey).sort(),
  );
  assert.deepEqual(
    formula.terms.map((t) => t.coefficient.toJSON()),
    [
      { valuation: 0, coefficients: ['1'] },
      { valuation: 0, coefficients: ['1'] },
    ],
  );
  const marked = formula.classInfo.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { mu: 0, rho: 0, x1: new api.Rational(1, 4) },
  });
  const finite = presentation.specialize(marked.fieldSize);
  const tuple = [0n, 0n, 1n];
  const options = { fieldSize: marked.fieldSize, eigenvalues: marked.eigenvalues };
  const result = formula.specialize({ ...options, character: finite.argumentExponents(tuple) });
  assert.equal(result.rationalKey, marked.rationalKey);
  assert(result.value.equals(-2));
  assert.deepEqual(
    result.terms.map((term) => term.theta.toString()),
    ['-1', '-1'],
  );
  for (const row of finite.relations) {
    const shifted = tuple.map((value, i) => value + row[i]);
    const same = formula.specialize({ ...options, character: finite.argumentExponents(shifted) });
    assert.equal(same.rationalKey, marked.rationalKey);
    assert(same.value.equals(result.value));
    assert(same.terms.every((term, i) => term.theta.equals(result.terms[i].theta)));
  }
  const natural = formula.coveringWeights[0].map((_, j) =>
    formula.coveringWeights.reduce((sum, row, i) => sum + tuple[i] * BigInt(row[j]), 0n),
  );
  assert.deepEqual(natural, [0n, -1n, 1n, 0n]);
  const cover = api.deligneLusztigExpression(
    api.rootdatum('csp', 6),
    formula.torus.twistWord,
    marked.parameter.lift,
  );
  const covering = cover.specialize({
    ...options,
    character: api.torusCharacterPresentation(cover).specialize(3).argumentExponents(natural),
  });
  assert(covering.value.equals(result.value));
}

/** Separate rational labels can give equal uniform values for the same descending character. */
export function verifyPGSpCharacterLabels(api: PGSpCharacterAPI): void {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), { scope: 'all' });
  const keys: string[] = [];
  for (const unipotentLabel of ['2(11)', '2(2)']) {
    const selected = catalog.classInfo({
      primary: [],
      selfDual: [{ root: 'exchanged', rank: 1, unipotentLabel }],
      multiplierSquareClass: 'nonsquare',
      scalarOrder: 2,
    });
    const formula = catalog.expression([1], selected.profile);
    const characters = api.torusCharacterPresentation(formula, ['r', 's']);
    assert.deepEqual(
      formula.terms.map((term) => term.coefficient.toJSON()),
      [{ valuation: 0, coefficients: ['2'] }],
    );
    assert.deepEqual(formula.terms[0].theta.argument, [
      { kind: 'constant', value: 1 },
      { kind: 'constant', value: -1 },
    ]);
    const marked = selected.rationalRepresentative({
      fieldSize: 3,
      eigenvalues: { mu: new api.Rational(1, 2), rho: new api.Rational(1, 4) },
    });
    const result = formula.specialize({
      fieldSize: marked.fieldSize,
      eigenvalues: marked.eigenvalues,
      character: characters.specialize(3).argumentExponents([0n, 1n]),
    });
    assert(result.value.equals(-2));
    assert.equal(result.rationalKey, marked.rationalKey);
    assert.equal(marked.scalarStabilizer.rationalOrder, 2);
    keys.push(marked.rationalKey);
  }
  assert.notEqual(keys[0], keys[1]);
}
