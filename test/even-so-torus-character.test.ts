import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import { integerInverse, multiply, transpose, type Matrix } from '../src/algebra/Matrix.js';
import {
  fixedTorusLattice,
  fixedTorusPoints,
} from '../src/rootdata/semisimple/tori/RationalTorusPoints.js';
import { verifyFiniteCharacterAgreement } from './fixtures/verify-similitude-torus-character.ts';
import {
  evenSOCharacterCases,
  evenSOOrientationFormula,
  evenSOScalarCharacterFormula,
  verifyEvenSOMixedCharacters,
  verifyEvenSOOrientations,
  verifyEvenSOSignedParameters,
} from './fixtures/verify-even-so-torus-character.ts';

for (const fork of [0, 1] as const) {
  it('distinguishes both exact order-ten SO4− theta orientations, fork=' + fork, () => {
    verifyEvenSOOrientations(api, fork);
  });
}

for (const fixture of evenSOCharacterCases) {
  const name = 'rank=' + fixture.rank + ' split=' + fixture.split;
  it('uses the exact total signed Frobenius return, ' + name, () => {
    verifyEvenSOSignedParameters(api, fixture);
  });
  it('agrees with every finite torus point at q=3, ' + name, () => {
    const formula = evenSOScalarCharacterFormula(api, fixture);
    const lattice = fixedTorusLattice(formula.torus.F, 3n);
    verifyFiniteCharacterAgreement(formula, api.torusCharacterPresentation(formula), 3, api, {
      order: lattice.order,
      invariantFactors: lattice.diagonal.filter((d) => d > 1n),
      points: fixedTorusPoints(formula.group, lattice),
    });
  });
}

it('couples mixed SO6− inversion and unequal Green factors to the right character coordinates', () => {
  verifyEvenSOMixedCharacters(api);
});

it('retains the nonsplit outer sign instead of using only the relative Weyl word', () => {
  const formula = evenSOOrientationFormula(api, 'even', 0);
  expect(formula.coset?.order).toBe(2);
  expect(formula.torus.F).not.toEqual(formula.group.reflectionMatrices[0]);
  expect(api.cyclicTorusCharacterParameters(formula)[0].modulus.coefficients).toEqual([1n, 0n, 1n]);
  for (const q of [3, 5]) {
    const lattice = fixedTorusLattice(formula.torus.F, BigInt(q));
    expect(lattice.order).toBe(BigInt(q * q + 1));
    verifyFiniteCharacterAgreement(formula, api.torusCharacterPresentation(formula), q, api, {
      order: lattice.order,
      invariantFactors: lattice.diagonal.filter((d) => d > 1n),
      points: fixedTorusPoints(formula.group, lattice),
    });
  }
});

for (const split of [true, false]) {
  it(
    'preserves the original vector lattice and total Frobenius after a basis change, split=' +
      split,
    () => {
      const fixture = evenSOCharacterCases.find(
        (entry) => entry.rank === 3 && entry.split === split,
      )!;
      const original = evenSOScalarCharacterFormula(api, fixture);
      const change = [
        [1, 2, 0],
        [0, 1, -3],
        [0, 0, 1],
      ];
      const inverse = integerInverse(change);
      const group = new api.RootDatum(
        multiply(original.group.simpleroots, change),
        multiply(original.group.simplecoroots, transpose(inverse)),
      );
      let action: Matrix | undefined;
      if (original.coset !== undefined) {
        action = multiply(multiply(inverse, original.coset.F), change);
      }
      const coset = api.spets(group, action);
      const formula = api.deligneLusztigExpression(coset, fixture.word, original.parameter);
      expect(formula.group).toBe(group);
      expect(formula.coset).toBe(coset);
      expect(formula.torus.F).toEqual(multiply(multiply(inverse, original.torus.F), change));
      const native = api.torusCharacterPresentation(original);
      const moved = api.torusCharacterPresentation(formula);
      expect(moved.generators.map((g) => g.weight)).toEqual(
        multiply(
          native.generators.map((g) => g.weight),
          change,
        ),
      );
      expect(moved.relations).toEqual(native.relations);
      expect(moved.argumentWeights).toEqual(native.argumentWeights);
      expect(api.cyclicTorusCharacterParameters(formula)).toEqual(
        api.cyclicTorusCharacterParameters(original),
      );
    },
  );
}

it('builds even-SO character metadata with no numerical field choice', () => {
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was selected');
  });
  try {
    for (const fixture of evenSOCharacterCases) {
      verifyEvenSOSignedParameters(api, fixture);
    }
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});
