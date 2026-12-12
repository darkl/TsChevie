import { sp4CycleColumns, sp4CycleTypes } from './sp4-two.ts';
import { symmetricSixFixedFlags } from './EvenSymplecticOracle.ts';
import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';

/**
 * Independent stable-flag and central-quotient controls, shared by source and
 * fresh-package tests. For Sp4 type (2,2), the split symmetric form has two
 * isotropic lines and 3q+1 flags; the anisotropic form has q+1. Each projective
 * point below has two covering transports. Expected coefficients are literal
 * integer arrays, independent of the production Green and scalar algorithms.
 */
export function verifyProjectiveSymplecticMixedExpressions(api: FixtureAPI): void {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
  const profile = {
    primary: [],
    selfDual: [
      { root: 'plus' as const, rank: 2, unipotentLabel: '22(11)' },
      { root: 'minus' as const, rank: 2, unipotentLabel: '22(2)' },
    ],
    multiplierSquareClass: 'square' as const,
    scalarOrder: 1 as const,
  };
  const mixed = catalog.expression([], profile);
  const stable = catalog.expression([], {
    ...profile,
    selfDual: profile.selfDual.map((block) => ({ ...block, unipotentLabel: '22(2)' })),
    scalarOrder: 2,
  });
  const expected = [
    { formula: mixed, coefficients: ['2', '8', '6'], value: 240 },
    { formula: stable, coefficients: ['2', '4', '2'], value: 96 },
  ];
  for (const { formula, coefficients, value } of expected) {
    assert.equal(formula.terms.length, 3);
    for (const term of formula.terms) {
      assert.deepEqual(term.coefficient.toJSON(), { valuation: 0, coefficients });
      assert(term.theta.argument.every((argument) => argument.kind === 'constant'));
    }
    const mark = { fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } };
    assert(formula.specialize(mark).value.equals(value));
    assert.deepEqual(
      api.deligneLusztigExpression(catalog.group, [], formula.parameter).terms,
      formula.terms,
    );
    const cover = api.deligneLusztigExpression(catalog.coveringGroup, [], formula.parameter.lift);
    // Each integral original-X character pulls back with scalar weight zero.
    const character = [1, 0, 1, -1];
    const natural = formula.coveringWeights[0].map((_, column) =>
      formula.coveringWeights.reduce((sum, row, i) => sum + character[i] * row[column], 0),
    );
    const extending = api
      .torusCharacterPresentation(cover)
      .specialize(3)
      .argumentExponents(natural);
    assert(
      formula
        .specialize({ ...mark, character })
        .value.equals(cover.specialize({ ...mark, character: extending }).value),
    );
    for (const item of [
      formula.parameter,
      formula.parameter.lift,
      formula.parameter.profile,
      formula.terms,
    ]) {
      assert(Object.isFrozen(item));
    }
  }
  assert(mixed.classInfo.rationalScalarAction.selfDualFixed === false);
  assert(stable.classInfo.rationalScalarAction.selfDualFixed === true);
  assert(!catalog.classInfo({ ...profile, scalarOrder: 2 }).classExists(3));
  const at = { fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } };
  assert.notEqual(mixed.specialize(at).rationalKey, stable.specialize(at).rationalKey);
}

/** At q=2 the adjoint group is Sp4(2)=S6; fixed full flags are counted independently in S6. */
export function verifyEvenProjectiveSymplecticMixedExpressions(api: FixtureAPI): void {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), {
    scope: 'all',
    characteristic: 2,
  });
  for (const [index, label] of sp4CycleColumns.entries()) {
    const formula = catalog.expression([], {
      primary: [],
      selfDual: [{ root: 'unique', rank: 2, unipotentLabel: label }],
      multiplierSquareClass: 'square',
      scalarOrder: 1,
    });
    assert.equal(formula.terms.length, 1);
    assert(
      formula.terms[0].theta.argument.every(
        (argument) => argument.kind === 'constant' && argument.value === 1,
      ),
    );
    const expected = symmetricSixFixedFlags(sp4CycleTypes[index]);
    assert(
      formula.specialize({ fieldSize: 2, eigenvalues: { mu: 0, rho: 0 } }).value.equals(expected),
    );
    const covering = api.deligneLusztigExpression(
      catalog.coveringGroup,
      [],
      formula.parameter.lift,
    );
    assert.deepEqual(formula.terms[0].coefficient.toJSON(), covering.terms[0].coefficient.toJSON());
  }
}
