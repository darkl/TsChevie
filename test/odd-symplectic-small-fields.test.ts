import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import oracle from './fixtures/oracles/odd-symplectic-small-fields.json' with { type: 'json' };

function point(left: string, right: string): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
    selfDualBlocks: [
      {
        rank: 1,
        element: a.symbolicConstant(1),
        unipotentClass: { characteristic: 0, label: left },
      },
      {
        rank: 2,
        element: a.symbolicConstant(-1),
        unipotentClass: { characteristic: 0, label: right },
      },
    ],
  };
}

function witness(coefficients: readonly number[]): a.CyclotomicNumber {
  return coefficients.reduce(
    (sum, coefficient, i) => sum.add(a.CyclotomicNumber.rootOfUnity(3, i).mul(coefficient)),
    a.CyclotomicNumber.of(0),
  );
}

function rowOrder(value: a.SymbolicSymplecticJordanValues): readonly number[] {
  return value.characters.map((character) => {
    const index = oracle.degrees.indexOf(Number(character.degree.evaluate(3).toBigInt()));
    expect(index).toBeGreaterThanOrEqual(0);
    return index;
  });
}

function candidate(value: a.SymbolicSymplecticJordanValues, order: readonly number[]): string {
  const vector = Array<string>(order.length);
  for (const [i, row] of order.entries()) {
    vector[row] = String(value.scalar[i].evaluate(3));
  }
  return vector.join('|');
}

function expected(column: number): string {
  return oracle.values.map((row) => String(row[column])).join('|');
}

function centralizer(rank: number, label: string): bigint {
  const table = a.unipotentValues(a.unipotentClasses(a.rootdatum('sp', 2 * rank), 0));
  const column = table.columnNames.indexOf(label);
  expect(column).toBeGreaterThanOrEqual(0);
  let order = 3n ** BigInt(rank * rank);
  for (let i = 1; i <= rank; i++) {
    order *= 3n ** BigInt(2 * i) - 1n;
  }
  return order / table.cardClass[column].evaluate(3).toBigInt();
}

it('calibrates all twelve Sp6(3) rows on known unipotent inputs before inspecting mixed values', () => {
  expect(oracle.source.commit).toBe('64365f30757f5374c86511b377d7d98eb15c1e02');
  expect(oracle.rows).toHaveLength(12);
  expect(new Set(oracle.degrees).size).toBe(12);
  expect(oracle.columns).toHaveLength(42);
  expect(oracle.transvectionColumns).toEqual([6, 8]);
  const unipotent = a.unipotentValues(a.unipotentClasses(a.rootdatum('sp', 6), 0));
  const index = a
    .unipotentCharacters(a.rootdatum('sp', 6))
    .characters.findIndex((c) => c.degree.evaluate(3).toBigInt() === 2457n);
  for (const label of ['21111(11)', '21111(2)']) {
    const column = unipotent.columnNames.indexOf(label);
    expect(unipotent.scalar[index][column].evaluate(3).toBigInt()).toBe(270n);
  }
  const candidates = oracle.transvectionWitness.flatMap((values, i) =>
    values.every((value) => witness(value).equals(270)) ? [oracle.degree2457Candidates[i]] : [],
  );
  expect(candidates).toEqual([33]);
  expect(oracle.rows[oracle.degrees.indexOf(2457)]).toBe(candidates[0]);
});

// These tests evaluate the formal candidate polynomials for comparison only.
// The public specialization guard is retained until the all-q comparison is proved.
it('checks every rational two-sign Sp6(3) section under one shared twelve-row column alignment', () => {
  const group = a.rootdatum('sp', 6);
  const left = a.unipotentClasses(a.rootdatum('sp', 2), 0).rationalClassNames;
  const right = a.unipotentClasses(a.rootdatum('sp', 4), 0).rationalClassNames;
  const actual = left
    .flatMap((x) =>
      right.map((y) => {
        const value = a.unipotentCharacterValues(group, point(x, y));
        expect(value.conditions).toContainEqual({ kind: 'field-size-greater-than', bound: 6 });
        expect(() => value.specialize({ fieldSize: 3, eigenvalues: {} })).toThrow(/bound|greater/);
        return (
          candidate(value, rowOrder(value)) + ':' + String(centralizer(1, x) * centralizer(2, y))
        );
      }),
    )
    .sort();
  expect(actual).toHaveLength(21);
  for (const section of [3, 4]) {
    const columns = oracle.columns.flatMap((_, i) => (oracle.ninth[i] === section ? [i] : []));
    expect(columns).toHaveLength(21);
    const reference = columns
      .map((column) => expected(column) + ':' + String(oracle.centralizers[column]))
      .sort();
    expect(actual).toEqual(reference);
  }
});

it('checks the relative rational sign against the square-map Witt-form discriminator', () => {
  // In F3, two equal one-dimensional primitive forms sum to the nonsplit
  // two-dimensional form. Opposite signs give the split form. Their ambient
  // (2,2,1,1) unipotent centralizers have orders 419904 and 209952.
  const group = a.rootdatum('sp', 6);
  for (const [leftSign, left] of ['2(11)', '2(2)'].entries()) {
    for (const [rightSign, right] of ['211(11)', '211(2)'].entries()) {
      let squareCentralizer = 209952;
      if (leftSign === rightSign) {
        squareCentralizer = 419904;
      }
      const columns = oracle.columns.flatMap((_, i) =>
        oracle.ninth[i] === 3 &&
        oracle.centralizers[i] === 7776 &&
        oracle.squareCentralizers[i] === squareCentralizer
          ? [i]
          : [],
      );
      expect(columns).toHaveLength(2);
      const value = a.unipotentCharacterValues(group, point(left, right));
      const vector = candidate(value, rowOrder(value));
      expect(columns.map(expected)).toEqual([vector, vector]);
    }
  }
});
