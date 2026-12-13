import { expect, it } from 'vitest';
import * as a from '../src/index.js';

function scalar(value: 1 | -1, label: string): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      { rank: 1, element: a.symbolicConstant(value), unipotentClass: { characteristic: 0, label } },
    ],
  };
}
function regular(sign: 1 | -1): a.SymplecticSemisimpleCycleParameter {
  let element = a.symbolicElement('a', { fieldDegree: 1 });
  if (sign === -1) {
    element = a.symbolicElement('a', { fieldDegree: 2, norm: a.symbolicConstant(1) });
  }
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [{ length: 1, sign, multiplicity: 1, element }],
  };
}
function coefficients(value: a.ValuePolynomial): readonly string[] {
  return Array.from({ length: Math.max(0, value.degree + 1) }, (_, i) =>
    String(value.coefficient(i)),
  );
}
for (const form of ['sp', 'sl'] as const) {
  it(form + '2 retains the actual partition records and exact central/mixed values', () => {
    const group = a.rootdatum(form, 2),
      catalog = a.unipotentCharacters(group);
    for (const sign of [1, -1] as const) {
      for (const label of ['11', '2(11)', '2(2)']) {
        const value = a.unipotentCharacterValues(group, scalar(sign, label));
        expect(value.characters.map((c) => c.parameter)).toEqual(
          catalog.characters.map((c) => c.parameter),
        );
        expect(value.characters.map((c) => c.name)).toEqual(['11', '2']);
        expect(value.characterIndices).toEqual([0, 1]);
        let steinberg: readonly string[] = [];
        if (label === '11') {
          steinberg = ['0', '1'];
        }
        expect(value.scalar.map(coefficients)).toEqual([steinberg, ['1']]);
        expect(value.uniform.map(coefficients)).toEqual(value.scalar.map(coefficients));
        expect(value.almost.map(coefficients)).toEqual(value.scalar.map(coefficients));
        expect(value.conditions).toEqual([{ kind: 'characteristic-not', prime: 2 }]);
      }
    }
  });
  it(form + '2 uses the exact Steinberg sign on both rational torus types', () => {
    const group = a.rootdatum(form, 2);
    for (const sign of [1, -1] as const) {
      const value = a.unipotentCharacterValues(group, regular(sign), { scope: 'all' });
      expect(value.scalar.map(coefficients)).toEqual([[String(sign)], ['1']]);
      const marks = { fieldSize: 5, eigenvalues: { a: new a.Rational(1, 4) } };
      if (sign === -1) {
        marks.eigenvalues.a = new a.Rational(1, 6);
      }
      expect(value.specialize(marks).scalar).toEqual([BigInt(sign), 1n]);
    }
  });
}
it('retains the caller lattice/coset and validates the rank-one scope and class domain', () => {
  const group = new a.RootDatum([[-2]], [[-1]]),
    coset = a.spets(group);
  const value = a.unipotentCharacterValues(coset, regular(1));
  expect(value.group).toBe(group);
  expect(value.coset).toBe(coset);
  expect(() =>
    a.unipotentCharacterValues(group, scalar(1, '11'), { scope: 'four-symbols' }),
  ).toThrow(/rank|two/);
  expect(() =>
    value.specialize({ fieldSize: 3, eigenvalues: { a: new a.Rational(1, 2) } }),
  ).toThrow(/condition|class|distinct/);
});
