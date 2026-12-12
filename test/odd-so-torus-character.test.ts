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
  oddSOCharacterFormula,
  oddSOHigherCharacterFormula,
  verifyOddSOHigherCharacters,
  oddSOMixedCharacterFormula,
  verifyOddSOCharacterParameters,
  verifyOddSOCharacterSpecialization,
  verifyOddSOMixedCharacters,
} from './fixtures/verify-odd-so-torus-character.ts';

for (const swapped of [false, true]) {
  it('exposes exact mixed signed-cycle moduli and typed phases in SO7, swapped=' + swapped, () => {
    verifyOddSOCharacterParameters(api, swapped);
  });
  it('specializes the SO7 character periods exactly, swapped=' + swapped, () => {
    verifyOddSOCharacterSpecialization(api, swapped);
  });
}
it('retains the mixed SO7 Jordan class and independent reciprocal theta arguments', () => {
  verifyOddSOMixedCharacters(api);
});
for (const q of [3, 5]) {
  it('matches the finite character lattice on every torus point, q=' + q, () => {
    for (const formula of [
      oddSOCharacterFormula(api),
      oddSOCharacterFormula(api, true),
      oddSOMixedCharacterFormula(api),
    ]) {
      // This torus-lattice comparison is independent of whether the marked class occurs at q.
      const lattice = fixedTorusLattice(formula.torus.F, BigInt(q));
      verifyFiniteCharacterAgreement(formula, api.torusCharacterPresentation(formula), q, api, {
        order: lattice.order,
        invariantFactors: lattice.diagonal.filter((d) => d > 1n),
        points: fixedTorusPoints(formula.group, lattice),
      });
    }
  });
}
it('preserves the integral caller lattice, reordered roots and identity Frobenius', () => {
  const original = oddSOCharacterFormula(api);
  const change = [
    [1, 2, 0],
    [0, 1, -3],
    [0, 0, 1],
  ];
  const inverse = integerInverse(change);
  const order = [2, 0, 1];
  const group = new api.RootDatum(
    multiply(
      order.map((i) => original.group.simpleroots[i]),
      change,
    ),
    multiply(
      order.map((i) => original.group.simplecoroots[i]),
      transpose(inverse),
    ),
  );
  const coset = api.spets(group);
  const formula = api.deligneLusztigExpression(
    coset,
    original.torus.twistWord.map((i) => order.indexOf(i)),
    original.parameter,
  );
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
  expect(api.cyclicTorusCharacterParameters(formula)).toEqual(
    api.cyclicTorusCharacterParameters(original),
  );
  expect(formula.terms).toEqual(original.terms);
});
it('includes the SO3 signed rank-one boundary', () => {
  for (const sign of [1, -1] as const) {
    let word: number[] = [];
    let element = api.symbolicElement('a', { fieldDegree: 1 });
    if (sign === -1) {
      word = [0];
      element = api.symbolicElement('a', { fieldDegree: 2, norm: api.symbolicConstant(1) });
    }
    const formula = api.deligneLusztigExpression(api.rootdatum('so', 3), word, {
      kind: 'odd-orthogonal',
      stratum: 'regular-cycles',
      minusOne: 'absent',
      cycles: [{ length: 1, sign, element }],
    });
    expect(api.cyclicTorusCharacterParameters(formula)[0].modulus.coefficients).toEqual([
      -BigInt(sign),
      1n,
    ]);
    expect(api.torusCharacterPresentation(formula).specialize(3).order).toBe(3n - BigInt(sign));
  }
});
it('constructs the odd-SO character metadata without selecting a finite field', () => {
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was selected');
  });
  try {
    verifyOddSOCharacterParameters(api, false);
    verifyOddSOCharacterParameters(api, true);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

it('checks SO9 positive/negative two-cycles against the finite lattice', () => {
  verifyOddSOHigherCharacters(api);
  const formula = oddSOHigherCharacterFormula(api);
  const lattice = fixedTorusLattice(formula.torus.F, 3n);
  verifyFiniteCharacterAgreement(formula, api.torusCharacterPresentation(formula), 3, api, {
    order: lattice.order,
    invariantFactors: lattice.diagonal.filter((d) => d > 1n),
    points: fixedTorusPoints(formula.group, lattice),
  });
});
