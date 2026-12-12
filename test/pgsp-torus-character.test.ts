import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import {
  fixedTorusLattice,
  fixedTorusPoints,
} from '../src/rootdata/semisimple/tori/RationalTorusPoints.js';
import {
  pgspCharacterFormula,
  verifyPGSpCharacterDomain,
  verifyPGSpMixedCharacterTransport,
  verifyPGSpCharacterLabels,
} from './fixtures/verify-pgsp-torus-character.ts';
import { verifyFiniteCharacterAgreement } from './fixtures/verify-similitude-torus-character.ts';

it('already exposes scalar-trivial pullback and the q-dependent coupled character domain', () => {
  verifyPGSpCharacterDomain(api);
});

it('retains variable theta trees and exact Green terms through a marked mixed class', () => {
  verifyPGSpMixedCharacterTransport(api);
});

it('preserves distinct marked rational labels when descending character values agree', () => {
  verifyPGSpCharacterLabels(api);
});

for (const rank of [2, 3] as const) {
  for (const q of [3, 4, 5]) {
    it('agrees with the full finite adjoint torus lattice: rank ' + rank + ', q=' + q, () => {
      const formula = pgspCharacterFormula(api, rank);
      const lattice = fixedTorusLattice(formula.torus.F, BigInt(q));
      verifyFiniteCharacterAgreement(formula, api.torusCharacterPresentation(formula), q, api, {
        order: lattice.order,
        invariantFactors: lattice.diagonal.filter((d) => d > 1n),
        points: fixedTorusPoints(formula.group, lattice),
      });
    });
  }
}

it('keeps scalar descent and character relations in a transported caller lattice', () => {
  const native = pgspCharacterFormula(api, 3);
  const change = [
    [1, 2, 0],
    [0, 1, -1],
    [0, 0, 1],
  ];
  const order = [2, 0, 1];
  const group = new api.RootDatum(
    multiply(
      order.map((i) => native.group.simpleroots[i]),
      change,
    ),
    multiply(
      order.map((i) => native.group.simplecoroots[i]),
      transpose(integerInverse(change)),
    ),
  );
  const word = native.torus.twistWord.map((i) => order.indexOf(i));
  const formula = api.deligneLusztigExpression(group, word, native.parameter);
  const presentation = api.torusCharacterPresentation(formula);
  expect(formula.group).toBe(group);
  expect(presentation.generators.map((g) => g.weight)).toEqual([
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]);
  expect(presentation.relations.map((row) => row.map((p) => p.coefficient(1)))).toEqual(
    formula.torus.F.map((row) => row.map(BigInt)),
  );
  expect(formula.coveringWeights).toEqual(multiply(integerInverse(change), native.coveringWeights));
  const options = {
    fieldSize: 3,
    eigenvalues: { mu: 0, rho: 0, x1: new api.Rational(1, 4) },
  };
  const character = [0, 0, 1];
  expect(
    formula
      .specialize({ ...options, character: multiply([character], change)[0] })
      .value.equals(native.specialize({ ...options, character }).value),
  ).toBe(true);
  const lattice = fixedTorusLattice(formula.torus.F, 3n);
  verifyFiniteCharacterAgreement(formula, presentation, 3, api, {
    order: lattice.order,
    invariantFactors: lattice.diagonal.filter((d) => d > 1n),
    points: fixedTorusPoints(formula.group, lattice),
  });
});
