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
it('retains the local comparison bound when higher cuspidal columns contribute', () => {
  const values = a.unipotentCharacterValues(
    a.rootdatum('sp', 12),
    point([fixed(3, 1, '42(11,11)'), fixed(3, -1, '42(11,11)')]),
    { scope: 'all' },
  );
  expect(values.conditions).toContainEqual({ kind: 'field-size-greater-than', bound: 12 });
  expect(() => values.specialize({ fieldSize: 11, eigenvalues: {} })).toThrow(/bound|greater/);
  expect(values.specialize({ fieldSize: 13, eigenvalues: {} }).scalar).toHaveLength(86);
});
it('reduces the field bound to the two-sign core, independently of the ambient rank', () => {
  const values = a.unipotentCharacterValues(
    a.rootdatum('sp', 14),
    point([fixed(3, 1, '42(11,11)'), fixed(3, -1, '42(11,11)')], true),
    { scope: 'all' },
  );
  expect(values.conditions).toContainEqual({ kind: 'field-size-greater-than', bound: 12 });
  expect(values.conditions).not.toContainEqual({ kind: 'field-size-greater-than', bound: 14 });
  expect(
    values.specialize({ fieldSize: 13, eigenvalues: { a: new a.Rational(1, 14) } }).scalar,
  ).toHaveLength(148);
});

it('uses the all-q defect-three comparison at arbitrary ambient rank', () => {
  const group = a.rootdatum('sp', 14);
  const uc = a.unipotentClasses(a.rootdatum('sp', 10), 0);
  const support = uc.classes.findIndex((c) => c.partition.length === 1);
  const column = uc.rationalClasses.findIndex(([c, j]) => c === support && j === 0);
  const regular = uc.rationalClassNames[column];
  const complete = a.unipotentCharacterValues(
    group,
    point([fixed(2, 1, '4(11)'), fixed(5, -1, regular)]),
  );
  expect(complete.conditions).toEqual([{ kind: 'characteristic-not', prime: 2 }]);
  expect(complete.specialize({ fieldSize: 3, eigenvalues: {} }).scalar).toHaveLength(148);
  const four = a.unipotentCharacterValues(group, {
    kind: 'symplectic-involution',
    plus: { rank: 2, unipotentLabel: '4(11)' },
    minus: { rank: 5, unipotentLabel: regular },
  });
  for (const [i, index] of four.characterIndices.entries()) {
    expect(coefficients(complete.scalar[index])).toEqual(coefficients(four.scalar[i]));
  }
});
it('requires no higher comparison phase when every higher localized column vanishes', () => {
  const values = a.unipotentCharacterValues(
    a.rootdatum('sp', 12),
    point([fixed(3, 1, '111111'), fixed(3, -1, '42(11,11)')]),
  );
  expect(values.conditions).toEqual([{ kind: 'characteristic-not', prime: 2 }]);
  expect(values.scalar.map(coefficients)).toEqual(values.uniform.map(coefficients));
  expect(values.specialize({ fieldSize: 3, eigenvalues: {} }).scalar).toHaveLength(86);
});
