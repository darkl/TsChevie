import assert from 'node:assert/strict';
import { formalArgumentsKey } from './verify-projective-linear-expressions.ts';
import type { ProjectiveSymplecticParameter } from '../../src/index.js';

/** Public source/installed boundary for regular adjoint symplectic formulas. */
export type ProjectiveSymplecticExpressionAPI = Pick<
  typeof import('../../src/index.js'),
  | 'rootdatum'
  | 'projectiveSymplecticClassTypes'
  | 'deligneLusztigExpression'
  | 'symbolicConstant'
  | 'Rational'
  | 'torusCharacterPresentation'
>;

/** Exact projective arguments, scalar-stabilized coefficients and scalar-trivial covering controls. */
export function verifyProjectiveSymplecticExpressions(
  api: ProjectiveSymplecticExpressionAPI,
): void {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 2));
  const profile = {
    primary: [{ degree: 1, sign: 1 as const }],
    multiplierSquareClass: 'nonsquare' as const,
    scalarOrder: 2 as const,
  };
  const generic = catalog.expression([], profile);
  assert.equal(generic.terms.length, 2);
  assert.deepEqual(generic.coveringWeights, [[2, -1]]);
  assert.deepEqual(generic.coordinateWeights, [[1]]);
  assert(generic.terms.every((term) => term.coefficient.equals(1)));
  const parameter: ProjectiveSymplecticParameter = {
    ...generic.parameter,
    multiplier: api.symbolicConstant(-1),
    cycles: [{ length: 1, sign: 1, element: api.symbolicConstant(1) }],
  };
  const marked = api.deligneLusztigExpression(catalog.group, [], parameter);
  assert.equal(marked.terms.length, 1);
  assert.deepEqual(marked.terms[0].coefficient.toJSON(), { valuation: 0, coefficients: ['2'] });
  assert.deepEqual(marked.terms[0].theta.argument, [{ kind: 'constant', value: -1 }]);
  const covering = api.deligneLusztigExpression(catalog.coveringGroup, [], {
    kind: 'symplectic',
    stratum: 'regular-cycles',
    multiplier: parameter.multiplier,
    cycles: parameter.cycles,
  });
  for (const fieldSize of [3, 7, 11]) {
    const point = { fieldSize, eigenvalues: {} };
    const value = marked.specialize({ ...point, character: [1] });
    assert.equal(value.terms.length, 1);
    assert(value.value.equals(-2));
    assert(covering.specialize({ ...point, character: [2, -1] }).value.equals(value.value));
  }
  const existing = { fieldSize: 3, eigenvalues: { mu: new api.Rational(1, 2), x1: 0 } };
  assert(generic.specialize({ ...existing, character: [1] }).value.equals(-2));
  assert.equal(generic.specialize(existing).terms.length, 1);
  assert.equal(api.torusCharacterPresentation(generic).specialize(3).order, 2n);
  const miss = catalog.expression([0], profile);
  assert.equal(miss.terms.length, 0);
  assert(miss.classExists(3));
  assert(miss.specialize(existing).value.equals(0));
  assert.throws(
    () => miss.specialize({ fieldSize: 3, eigenvalues: { mu: 0, x1: new api.Rational(1, 4) } }),
    RangeError,
  );

  const rankTwo = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4));
  const positiveTwo = rankTwo.expression([1], {
    primary: [{ degree: 2, sign: 1 }],
    multiplierSquareClass: 'square',
    scalarOrder: 2,
  });
  assert.deepEqual(api.torusCharacterPresentation(positiveTwo).specialize(3).invariantFactors, [
    2n,
    4n,
  ]);
  const regular = rankTwo.expression([], {
    primary: [
      { degree: 1, sign: 1 },
      { degree: 1, sign: 1 },
    ],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  const projected = api.deligneLusztigExpression(rankTwo.group, [], {
    ...regular.parameter,
    cycles: [
      { length: 1, sign: 1, element: api.symbolicConstant(1) },
      { length: 1, sign: 1, element: api.symbolicConstant(-1) },
    ],
  });
  assert.equal(projected.terms.length, 4);
  assert.equal(
    new Set(projected.terms.map((term) => formalArgumentsKey(term.theta.argument))).size,
    4,
  );
  assert(projected.terms.every((term) => term.coefficient.equals(2)));
  const point = { fieldSize: 5, eigenvalues: { mu: new api.Rational(1, 4) } };
  assert.equal(projected.specialize(point).terms.length, 4);
  assert(projected.specialize(point).value.equals(8));
  assert(projected.specialize({ ...point, character: [1, 0] }).value.equals(0));
  for (const record of [
    projected,
    projected.parameter,
    projected.parameter.cycles,
    projected.terms,
    projected.coordinateWeights,
    projected.torusConditions,
  ]) {
    assert(Object.isFrozen(record));
  }
}
