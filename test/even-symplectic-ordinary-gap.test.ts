import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import oracle from './fixtures/oracles/even-symplectic-ordinary.json' with { type: 'json' };

const unit = a.symbolicConstant(1);
function primary(
  name: string,
  degree: number,
  multiplicity: number,
  partition: readonly number[],
): a.SymplecticSemisimpleCycleParameter['cycles'][number] {
  return {
    length: degree,
    sign: -1,
    multiplicity,
    unipotentPartition: partition,
    element: a.symbolicElement(name, { fieldDegree: 2 * degree, norm: unit, normToDegree: degree }),
  };
}
function fixed(
  rank: number,
  label: string,
): NonNullable<a.SymplecticSemisimpleCycleParameter['selfDualBlocks']>[number] {
  return { rank, element: unit, unipotentClass: { label, characteristic: 2 } };
}
function sp4Classes(): readonly a.SymplecticSemisimpleCycleParameter[] {
  return [
    ...['1111', '22', '(22)', '211', '4(11)', '4(2)'].map((label) => ({
      cycles: [],
      selfDualBlocks: [fixed(2, label)],
    })),
    ...['11', '2'].map((label) => ({
      cycles: [primary('a', 1, 1, [1])],
      selfDualBlocks: [fixed(1, label)],
    })),
    ...[[1, 1], [2]].map((partition) => ({ cycles: [primary('a', 1, 2, partition)] })),
    { cycles: [primary('b', 2, 1, [1])] },
  ].map((point) => ({ kind: 'symplectic', stratum: 'semisimple-cycles', ...point }));
}
function sp4Characters(): readonly a.SymplecticJordanCharacter[] {
  return [
    ...Array.from({ length: 6 }, (_, characterIndex) => ({
      residual: { rank: 2, characterIndex },
      factors: [],
    })),
    ...[0, 1].map((characterIndex) => ({
      residual: { rank: 1, characterIndex },
      factors: [{ degree: 1, sign: -1 as const, partition: [1], character: 'eta' }],
    })),
    { factors: [{ degree: 2, sign: -1, partition: [1], character: 'eta' }] },
    ...[[2], [1, 1]].map((partition) => ({
      factors: [{ degree: 1, sign: -1 as const, partition, character: 'eta' }],
    })),
  ];
}
it('recovers all eleven ordinary rows on all classes of Sp4(2), including repeated unitary blocks', () => {
  const group = a.rootdatum('sp', 4);
  const actual = sp4Characters()
    .map((character) =>
      sp4Classes()
        .map((point) =>
          a
            .symplecticCharacterExpression(group, character, point)
            .specialize({
              fieldSize: 2,
              eigenvalues: { a: new a.Rational(1, 3), b: new a.Rational(1, 5) },
              character: character.factors.map(() => 1),
            })
            .value.toString(),
        )
        .join('|'),
    )
    .sort();
  const table = oracle.tables[0];
  // One shared permutation, fixed by the natural six-point action and power maps.
  const columns = [0, 1, 6, 7, 4, 8, 3, 10, 2, 9, 5];
  expect(columns.map((i) => table.orders[i])).toEqual([1, 2, 2, 2, 4, 4, 3, 6, 3, 6, 5]);
  const expected = table.values
    .map((row) => columns.map((c) => String(row[c][0])).join('|'))
    .sort();
  expect(actual).toEqual(expected);
  expect(new Set(actual).size).toBe(11);
});
