import { expect, it } from 'vitest';
import * as a from '../src/index.js';

function fixed(
  rank: number,
  value: 1 | -1,
  label: string,
): NonNullable<a.SymplecticSemisimpleCycleParameter['selfDualBlocks']>[number] {
  return { rank, element: a.symbolicConstant(value), unipotentClass: { label, characteristic: 0 } };
}
function point(
  blocks: NonNullable<a.SymplecticSemisimpleCycleParameter['selfDualBlocks']>,
  negative: boolean = false,
): a.SymplecticSemisimpleCycleParameter {
  const cycles: a.SymplecticSemisimpleCycleParameter['cycles'][number][] = [];
  if (negative) {
    cycles.push({
      length: 1,
      sign: -1,
      multiplicity: 1,
      element: a.symbolicElement('a', { fieldDegree: 2, norm: a.symbolicConstant(1) }),
    });
  }
  return { kind: 'symplectic', stratum: 'semisimple-cycles', cycles, selfDualBlocks: blocks };
}
function coefficients(value: a.ValuePolynomial): readonly string[] {
  return Array.from({ length: Math.max(0, value.degree + 1) }, (_, i) =>
    String(value.coefficient(i)),
  );
}
it('handles arbitrary Levi centralizers on all unipotent rows, with q formal', () => {
  const values = a.unipotentCharacterValues(
    a.rootdatum('sp', 6),
    point([fixed(2, 1, '4(11)')], true),
    { scope: 'all' },
  );
  expect(values.characters).toHaveLength(12);
  expect(values.scalar[8].equals(1)).toBe(true);
  expect(values.scalar[3].isZero).toBe(true);
  expect(values.conditions).toEqual([{ kind: 'characteristic-not', prime: 2 }]);
});
it('peels a nonselfdual primary while retaining the nonuniform two-sign core', () => {
  const values = (minus: string) =>
    a.unipotentCharacterValues(
      a.rootdatum('sp', 6),
      point([fixed(1, 1, '2(11)'), fixed(1, -1, minus)], true),
      { scope: 'all' },
    );
  const left = values('2(11)'),
    right = values('2(2)');
  expect(left.characters).toHaveLength(12);
  expect(left.scalar.map(coefficients)).not.toEqual(right.scalar.map(coefficients));
  expect(left.uniform.map(coefficients)).toEqual(right.uniform.map(coefficients));
  expect(left.conditions).toEqual([{ kind: 'characteristic-not', prime: 2 }]);
  expect(
    left.specialize({ fieldSize: 3, eigenvalues: { a: new a.Rational(1, 4) } }).scalar,
  ).not.toEqual(
    right.specialize({ fieldSize: 3, eigenvalues: { a: new a.Rational(1, 4) } }).scalar,
  );
});
it('preserves the four-family involution formula as a coefficientwise regression', () => {
  const group = a.rootdatum('sp', 8);
  const supplied = {
    kind: 'symplectic-involution' as const,
    plus: { rank: 2, unipotentLabel: '211(11)' },
    minus: { rank: 2, unipotentLabel: '211(2)' },
  };
  const old = a.unipotentCharacterValues(group, supplied);
  const complete = a.unipotentCharacterValues(
    group,
    point([fixed(2, 1, '211(11)'), fixed(2, -1, '211(2)')]),
    { scope: 'all' },
  );
  for (const [i, index] of old.characterIndices.entries()) {
    expect(coefficients(complete.scalar[index])).toEqual(coefficients(old.scalar[i]));
  }
});
it('states and enforces the local comparison bound for all nonuniform core columns', () => {
  const values = a.unipotentCharacterValues(
    a.rootdatum('sp', 6),
    point([fixed(1, 1, '2(11)'), fixed(2, -1, '211(11)')]),
    { scope: 'all' },
  );
  expect(values.conditions).toContainEqual({ kind: 'field-size-greater-than', bound: 6 });
  expect(() => values.specialize({ fieldSize: 5, eigenvalues: {} })).toThrow(/bound|greater/);
  expect(values.specialize({ fieldSize: 7, eigenvalues: {} }).scalar).toHaveLength(12);
});
it('reduces the field bound to the two-sign core, independently of the ambient rank', () => {
  const values = a.unipotentCharacterValues(
    a.rootdatum('sp', 8),
    point([fixed(1, 1, '2(11)'), fixed(2, -1, '211(11)')], true),
    { scope: 'all' },
  );
  expect(values.conditions).toContainEqual({ kind: 'field-size-greater-than', bound: 6 });
  expect(values.conditions).not.toContainEqual({ kind: 'field-size-greater-than', bound: 8 });
  expect(
    values.specialize({ fieldSize: 7, eigenvalues: { a: new a.Rational(1, 8) } }).scalar,
  ).toHaveLength(25);
});
