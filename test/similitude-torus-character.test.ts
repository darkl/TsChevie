import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import {
  fixedTorusLattice,
  fixedTorusPoints,
} from '../src/rootdata/semisimple/tori/RationalTorusPoints.js';
import {
  similitudeCharacterFormula,
  verifyNegativeSimilitudeCharacters,
  verifyMixedSimilitudeCharacters,
  verifyFiniteCharacterAgreement,
  type FiniteCharacterOracle,
} from './fixtures/verify-similitude-torus-character.ts';

function finiteOracle(
  formula: api.ConstrainedDeligneLusztigExpression,
  q: number,
): FiniteCharacterOracle {
  const lattice = fixedTorusLattice(formula.torus.F, BigInt(q));
  return {
    order: lattice.order,
    invariantFactors: lattice.diagonal.filter((d) => d > 1n),
    points: fixedTorusPoints(formula.group, lattice),
  };
}

it('retains the negative-cycle multiplier relation and its exact character value', () => {
  verifyNegativeSimilitudeCharacters(api);
});

it('couples all negative cycles to one multiplier and preserves formal arguments', () => {
  verifyMixedSimilitudeCharacters(api);
});

for (const kind of ['negative', 'mixed', 'double'] as const) {
  for (const q of [2, 3, 5]) {
    it('matches every finite torus character: ' + kind + ', q=' + q, () => {
      const formula = similitudeCharacterFormula(api, kind);
      verifyFiniteCharacterAgreement(
        formula,
        api.torusCharacterPresentation(formula),
        q,
        api,
        finiteOracle(formula, q),
      );
    });
  }
}

it('retains the caller lattice after an integral similitude-frame change', () => {
  const original = similitudeCharacterFormula(api, 'mixed');
  const change = [
    [1, 2, 0, 0],
    [0, 1, -3, 0],
    [0, 0, 1, 2],
    [0, 0, 0, 1],
  ];
  const inverse = integerInverse(change);
  const moved = new api.RootDatum(
    multiply(original.group.simpleroots, change),
    multiply(original.group.simplecoroots, transpose(inverse)),
  );
  const formula = api.deligneLusztigExpression(moved, original.torus.twistWord, original.parameter);
  const native = api.torusCharacterPresentation(original);
  const transported = api.torusCharacterPresentation(formula);
  expect(transported.generators.map((g) => g.weight)).toEqual(
    multiply(
      native.generators.map((g) => g.weight),
      change,
    ),
  );
  expect(transported.relations).toEqual(native.relations);
  expect(transported.argumentWeights).toEqual(native.argumentWeights);
  expect(formula.terms).toEqual(original.terms);
  verifyFiniteCharacterAgreement(formula, transported, 3, api, finiteOracle(formula, 3));
});

it('validates names, field sizes and integral character tuples', () => {
  const formula = similitudeCharacterFormula(api, 'negative');
  expect(() => api.torusCharacterPresentation(formula, ['r'])).toThrow(RangeError);
  expect(() => api.torusCharacterPresentation(formula, ['r', 'r'])).toThrow(RangeError);
  expect(() => api.torusCharacterPresentation(formula, ['bad-name', 'm'])).toThrow(RangeError);
  const presentation = api.torusCharacterPresentation(formula);
  expect(() => presentation.specialize(1)).toThrow(RangeError);
  const finite = presentation.specialize(3);
  expect(() => finite.argumentExponents([1n])).toThrow(RangeError);
  expect(() => finite.ambientCharacter([1n, 0.5])).toThrow(RangeError);
});

it('transports the common multiplier through the existing coupled x,y,z chart', () => {
  const formula = api.deligneLusztigExpression(api.rootdatum('csp', 4), [0], {
    kind: 'symplectic',
    stratum: 'mixed-involution',
  });
  const presentation = api.torusCharacterPresentation(formula);
  expect(presentation.similitudeCoordinate).toBe(2);
  expect(presentation.argumentWeights).toEqual([
    [0, 1, 0],
    [0, -1, 1],
    [1, 0, 0],
  ]);
  verifyFiniteCharacterAgreement(formula, presentation, 3, api, finiteOracle(formula, 3));
});

it('retains exact presentation specializations for GL, U and Sp', () => {
  const formulas = [
    api.deligneLusztigExpression(
      api.rootdatum('gl', 2),
      [0],
      [{ eigenvalue: 'a', degree: 2, partition: [1] }],
    ),
    api
      .unitaryClassTypes(api.rootdatum('u', 2))
      .expression([], { primary: [{ degree: 2, partition: [1] }] }),
    api.deligneLusztigExpression(api.rootdatum('sp', 2), [0], {
      kind: 'symplectic',
      stratum: 'regular-cycles',
      cycles: [
        {
          length: 1,
          sign: -1,
          element: api.symbolicElement('a', {
            fieldDegree: 2,
            norm: api.symbolicConstant(1),
          }),
        },
      ],
    }),
  ];
  const expected = [[8n], [8n], [4n]];
  for (const [index, formula] of formulas.entries()) {
    const presentation = api.torusCharacterPresentation(formula);
    expect(presentation.similitudeCoordinate).toBeUndefined();
    expect(presentation.specialize(3).invariantFactors).toEqual(expected[index]);
  }
});
