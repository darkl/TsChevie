import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import {
  fixedTorusLattice,
  fixedTorusPoints,
} from '../src/rootdata/semisimple/tori/RationalTorusPoints.js';
import { verifyFiniteCharacterAgreement } from './fixtures/verify-similitude-torus-character.ts';
import {
  determinantCharacterFormula,
  verifyDeterminantCharacterRelation,
  verifyDeterminantCharacterRestriction,
  mixedDeterminantCharacterFormula,
  verifyMixedDeterminantCharacters,
  type DeterminantCharacterFormula,
} from './fixtures/verify-determinant-torus-character.ts';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { canonicalUnitaryPolynomial } from './fixtures/verify-unitary-values.ts';

for (const unitary of [false, true]) {
  it('exposes the exact (2,3) determinant relation, unitary=' + unitary, () => {
    verifyDeterminantCharacterRelation(api, unitary);
  });
  it('identifies every determinant twist term by term, unitary=' + unitary, () => {
    verifyDeterminantCharacterRestriction(api, unitary);
  });
  it('keeps mixed (2,4) coefficients and both rational labels, unitary=' + unitary, () => {
    verifyMixedDeterminantCharacters(api, unitary);
  });
  for (const q of [2, 3, 5]) {
    it(
      'matches every fixed torus point and kills determinant characters, unitary=' +
        unitary +
        ', q=' +
        q,
      () => {
        const formula = determinantCharacterFormula(api, unitary);
        const presentation = api.torusCharacterPresentation(formula);
        const relation = presentation.determinantRelation!;
        // The torus lattice is defined even if this particular primary family is absent at q.
        const lattice = fixedTorusLattice(formula.torus.F, BigInt(q));
        const oracle = {
          order: lattice.order,
          invariantFactors: lattice.diagonal.filter((d) => d > 1n),
          points: fixedTorusPoints(formula.group, lattice),
        };
        verifyFiniteCharacterAgreement(formula, presentation, q, api, oracle);
        let divisor = q - 1;
        let secondOrder = q ** 3 - 1;
        if (unitary) {
          divisor = q + 1;
          secondOrder = q ** 3 + 1;
        }
        expect(presentation.specialize(q).order).toBe(
          BigInt(((q * q - 1) * secondOrder) / divisor),
        );
        const determinantWeight = formula.coordinateWeights[0].map((_, column) =>
          relation.reduce(
            (sum, p, i) =>
              sum + p.evaluate(q).toBigInt() * BigInt(formula.coordinateWeights[i][column]),
            0n,
          ),
        );
        for (const point of fixedTorusPoints(formula.group, lattice)) {
          expect(point.evaluate(determinantWeight).denominator).toBe(1n);
        }
      },
    );
  }
  it(
    'preserves the actual lattice and Frobenius under integral transport, unitary=' + unitary,
    () => {
      const original = determinantCharacterFormula(api, unitary);
      const change = [
        [1, 2, 0, 0],
        [0, 1, -3, 0],
        [0, 0, 1, 2],
        [0, 0, 0, 1],
      ];
      const inverse = integerInverse(change);
      const group = new api.RootDatum(
        multiply(original.group.simpleroots, change),
        multiply(original.group.simplecoroots, transpose(inverse)),
      );
      const coset = api.spets(group, multiply(multiply(inverse, original.coset.F), change));
      const parameter = original.parameter;
      let formula: api.ConstrainedDeligneLusztigExpression<
        api.SpecialLinearParameter | api.SpecialUnitaryParameter
      >;
      if (parameter.kind === 'special-linear') {
        formula = api.deligneLusztigExpression(coset, original.torus.twistWord, parameter);
      } else {
        formula = api.deligneLusztigExpression(coset, original.torus.twistWord, parameter);
      }
      const native = api.torusCharacterPresentation(original);
      const moved = api.torusCharacterPresentation(formula);
      expect(formula.group).toBe(group);
      expect(formula.coset).toBe(coset);
      expect(moved.generators.map((g) => g.weight)).toEqual(
        multiply(
          native.generators.map((g) => g.weight),
          change,
        ),
      );
      expect(moved.relations).toEqual(native.relations);
      expect(moved.argumentWeights).toEqual(native.argumentWeights);
      expect(moved.determinantRelation).toEqual(native.determinantRelation);
      expect(formula.terms).toEqual(original.terms);
    },
  );
}

it('uses the exact committed U4 Coxeter Green coefficient in the mixed SU6 case', () => {
  const formula = mixedDeterminantCharacterFormula(api, true);
  expect(api.torusCharacterPresentation(formula).determinantRelation).toBeDefined();
  const oracle = readFixture(
    'unitary-values.json',
    new URL('./fixtures/oracles/unitary-values.json', import.meta.url),
  );
  const entry = requiredFixture(
    oracle.cases.find((c) => c.family === 'u' && c.dimension === 4 && c.fieldBranch === 3),
  );
  expect(canonicalUnitaryPolynomial(api, formula.terms[0].coefficient, entry)).toEqual(
    entry.green[entry.greenRowNames.indexOf('4')][entry.columnNames.indexOf('22')],
  );
});

it('retains the SL2/SU2 determinant relation at the coincident A1 root boundary', () => {
  for (const unitary of [false, true]) {
    for (const word of [[], [0]]) {
      let formula: DeterminantCharacterFormula = api
        .specialLinearClassTypes(api.rootdatum('sl', 2), { scope: 'all' })
        .expression(word, {
          primary: [{ degree: 1, partition: [1, 1] }],
        });
      if (unitary) {
        formula = api
          .specialUnitaryClassTypes(api.rootdatum('su', 2), { scope: 'all' })
          .expression(word, {
            primary: [{ degree: 1, partition: [1, 1] }],
          });
      }
      const presentation = api.torusCharacterPresentation(formula);
      let expected = [[1n], [1n]];
      if (word.length === 1 && !unitary) {
        expected = [[1n, 1n]];
      }
      if (word.length === 0 && unitary) {
        expected = [[1n, -1n]];
      }
      expect(presentation.determinantRelation?.map((p) => p.coefficients)).toEqual(expected);
      const lattice = fixedTorusLattice(formula.torus.F, 3n);
      verifyFiniteCharacterAgreement(formula, presentation, 3, api, {
        order: lattice.order,
        invariantFactors: lattice.diagonal.filter((d) => d > 1n),
        points: fixedTorusPoints(formula.group, lattice),
      });
    }
  }
});

it('does not choose q while constructing determinant-kernel character metadata', () => {
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was selected');
  });
  try {
    verifyDeterminantCharacterRelation(api, false);
    verifyDeterminantCharacterRelation(api, true);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});
