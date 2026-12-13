import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import oracle from './fixtures/oracles/odd-symplectic-jordan.json' with { type: 'json' };

function exact(value: readonly number[]): a.CyclotomicNumber {
  return value.reduce(
    (sum, c, i) => sum.add(a.CyclotomicNumber.rootOfUnity(12, i).mul(c)),
    a.CyclotomicNumber.of(0),
  );
}
function mixed(plus: string, minus?: string): a.SymplecticSemisimpleCycleParameter {
  const blocks: NonNullable<a.SymplecticSemisimpleCycleParameter['selfDualBlocks']>[number][] = [
    { rank: 2, element: a.symbolicConstant(1), unipotentClass: { label: plus, characteristic: 0 } },
  ];
  if (minus !== undefined) {
    blocks[0] = { ...blocks[0], rank: 1 };
    blocks.push({
      rank: 1,
      element: a.symbolicConstant(-1),
      unipotentClass: { label: minus, characteristic: 0 },
    });
  }
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [
      {
        length: 1,
        sign: -1,
        multiplicity: 1,
        element: a.symbolicElement('a', { fieldDegree: 2, norm: a.symbolicConstant(1) }),
      },
    ],
    selfDualBlocks: blocks,
  };
}
it('matches eleven uniquely degree-labeled Sp6(3) rows on arbitrary mixed semisimple support', () => {
  const group = a.rootdatum('sp', 6),
    catalog = a.unipotentCharacters(group);
  const rows = catalog.characters
    .map((character, index) => ({
      index,
      candidates: oracle.degrees.flatMap((degree, i) =>
        BigInt(degree) === character.degree.evaluate(3).toBigInt() ? [i] : [],
      ),
    }))
    .filter((row) => row.candidates.length === 1);
  expect(rows).toHaveLength(11);
  const selected = oracle.columns.flatMap((_, i) =>
    oracle.orders[i] === 36 && oracle.centralizers[i] === 72 ? [i] : [],
  );
  expect(selected).toHaveLength(4);
  expect(selected.every((i) => [20, 21].includes(oracle.ninth[i]))).toBe(true);
  const result = a
    .unipotentCharacterValues(group, mixed('4(11)'), { scope: 'all' })
    .specialize({ fieldSize: 3, eigenvalues: { a: new a.Rational(1, 4) } }).scalar;
  for (const row of rows) {
    for (const column of selected) {
      expect(exact(oracle.values[row.candidates[0]][column]).equals(result[row.index])).toBe(true);
    }
  }
});
it('checks the nonuniform two-sign core on four rational Sp6(3) mixed classes under one column identification', () => {
  const group = a.rootdatum('sp', 6),
    catalog = a.unipotentCharacters(group);
  const rows = catalog.characters
    .map((character, index) => ({
      index,
      candidates: oracle.degrees.flatMap((degree, i) =>
        BigInt(degree) === character.degree.evaluate(3).toBigInt() ? [i] : [],
      ),
    }))
    .filter((row) => row.candidates.length === 1);
  const columns = oracle.columns.flatMap((_, i) =>
    oracle.orders[i] === 12 && oracle.centralizers[i] === 144 ? [i] : [],
  );
  expect(columns).toHaveLength(4);
  expect(columns.every((i) => oracle.ninth[i] === 22)).toBe(true);
  const semisimple = oracle.columns.indexOf(22);
  const lineTrace = exact(oracle.values[oracle.degrees.indexOf(168)][semisimple])
    .add(exact(oracle.values[oracle.degrees.indexOf(195)][semisimple]))
    .add(1);
  expect(lineTrace.equals(8)).toBe(true);
  const expected = columns
    .map((column) =>
      rows.map((row) => exact(oracle.values[row.candidates[0]][column]).toString()).join('|'),
    )
    .sort();
  const actual = ['2(11)', '2(2)']
    .flatMap((plus) =>
      ['2(11)', '2(2)'].map((minus) => {
        const result = a
          .unipotentCharacterValues(group, mixed(plus, minus), { scope: 'all' })
          .specialize({ fieldSize: 3, eigenvalues: { a: new a.Rational(1, 4) } }).scalar;
        return rows.map((row) => String(result[row.index])).join('|');
      }),
    )
    .sort();
  expect(actual).toEqual(expected);
  // These are full 11-row column vectors, so every row shares the same column permutation.
  expect(new Set(actual).size).toBe(2);
});
