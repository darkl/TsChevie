import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { goOuterDatum as vector } from './fixtures/OrthogonalSimilitudes.ts';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';

const forms = ['split', 'nonsplit'] as const;
const rows = ['polar-r-dual', 'polar-s-dual'] as const;
const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const z = a.symbolicElement('z', { fieldDegree: 2, norm: mu });
const zero = a.q.mul(0);

function factorial(n: number): bigint {
  let result = 1n;
  for (let i = 2; i <= n; i++) {
    result *= BigInt(i);
  }
  return result;
}
function permutationClassSize(n: number, partition: readonly number[]): bigint {
  let centralizer = 1n;
  for (const d of new Set(partition)) {
    const multiplicity = partition.filter((p) => p === d).length;
    centralizer *= BigInt(d) ** BigInt(multiplicity) * factorial(multiplicity);
  }
  return factorial(n) / centralizer;
}

const unitaryFixture = readFixture(
  'unitary-values.json',
  new URL('./fixtures/oracles/unitary-values.json', import.meta.url),
);

it.each([
  [2, 2],
  [3, 3],
  [4, 5],
  [5, 7],
  [6, 11],
  [8, 22],
  [10, 42],
] as const)(
  'matches the exact local dual coefficients to all U%i Julia Green columns',
  (m, expectedColumns) => {
    const entry = requiredFixture(
      unitaryFixture.cases.find(
        (e) => e.family === 'u' && e.dimension === m && e.fieldBranch % 2 === 1,
      ),
    );
    const datums = forms.map((form) => vector(m + 1, form));
    let columns = 0;
    for (const [i, geometric] of entry.geometricClasses.entries()) {
      const column = entry.rationalClasses.findIndex(([g]) => g === i);
      expect(column).toBeGreaterThanOrEqual(0);
      let numerator = zero;
      for (const [j, listed] of entry.greenPartitions.entries()) {
        let partition = listed;
        if (m === 2) {
          // The accidental A1 table lists split first, with unitary cycle type (2).
          partition = entry.greenPartitions[1 - j];
        }
        const singles = partition.filter((p) => p === 1).length;
        const parity = (-1) ** (Math.floor(m / 2) + partition.filter((p) => p % 2 === 0).length);
        const weight = permutationClassSize(m, partition) * BigInt(singles * parity);
        for (const [exponent, coordinates] of entry.green[j][column]) {
          expect(exponent % 2).toBe(0);
          expect(coordinates.slice(1).every((x) => x === '0')).toBe(true);
          numerator = numerator.add(a.q.pow(exponent / 2).mul(BigInt(coordinates[0]) * weight));
        }
      }
      const localDual = numerator.divExact(factorial(m));
      const sign = (-1) ** (m - Math.floor(m / 2));
      let steinberg = zero;
      if (geometric.partition.length === m) {
        steinberg = a.q.pow((m * (m - 1)) / 2).mul(sign);
      }
      const expected = [localDual.mul(-sign), localDual.mul(sign).sub(steinberg)];
      for (const datum of datums) {
        for (const [j, row] of rows.entries()) {
          const expression = a.goNonsquareOuterCharacterExpression(
            datum,
            {
              row,
              extension: 1,
              multiplierCharacter: 'omega',
            },
            {
              multiplier: mu,
              scalarRoot: c,
              exchanged: { rank: 0 },
              cycles: [
                {
                  length: 1,
                  sign: -1,
                  element: z,
                  multiplicity: m,
                  unipotentPartition: geometric.partition,
                },
              ],
            },
          );
          expect(expression.terms.length).toBeLessThanOrEqual(1);
          const actual = expression.terms[0]?.coefficient ?? zero;
          expect(canonicalPolynomial(actual)).toEqual(canonicalPolynomial(expected[j]));
        }
      }
      columns++;
    }
    expect(columns).toBe(expectedColumns);
  },
);

it('pins both dual symbols and connected degrees to the stored split and twisted D fixtures', () => {
  const fixtures = [
    readFixture(
      'unipotent-characters-d.json',
      new URL('./fixtures/oracles/unipotent-characters-d.json', import.meta.url),
    ),
    readFixture(
      'unipotent-characters-twisted-d.json',
      new URL('./fixtures/oracles/unipotent-characters-twisted-d.json', import.meta.url),
    ),
  ];
  for (const [fi, form] of forms.entries()) {
    let family = 'so';
    if (form === 'nonsplit') {
      family = 'so-';
    }
    for (let n = 4; n <= 9; n++) {
      const datum = vector(n, form);
      const entry = requiredFixture(
        fixtures[fi].cases.find((e) => e.family === family && e.rank === n),
      );
      let sources: readonly a.SymbolRows[] = [
        [
          [1, n],
          [0, 1],
        ],
        [[n - 1], [1]],
      ];
      if (form === 'nonsplit') {
        sources = [
          [[0, 1, n], [1]],
          [[1, n - 1], []],
        ];
      }
      for (const [i, row] of rows.entries()) {
        const [top, bottom] = sources[i];
        const largest = Math.max(...top, ...bottom);
        const complement = (part: readonly number[]) =>
          Array.from({ length: largest + 1 }, (_, j) => j).filter(
            (j) => !part.includes(largest - j),
          );
        const symbol = new a.ClassicalSymbol([complement(bottom), complement(top)]);
        const index = entry.characters.findIndex(
          (e) =>
            e.parameter.kind === 'symbol' &&
            symbol.equals(new a.ClassicalSymbol([e.parameter.symbol[0], e.parameter.symbol[1]])),
        );
        expect(index).toBeGreaterThanOrEqual(0);
        const expected = entry.characters[index].degree;
        const record = a.unipotentCharacters(datum).characters[index];
        expect(record.parameter.kind).toBe('symbol');
        if (record.parameter.kind === 'symbol') {
          expect(record.parameter.symbol.equals(symbol)).toBe(true);
        }
        const expression = a.goNonsquareOuterCharacterExpression(
          datum,
          {
            row,
            extension: 1,
            multiplierCharacter: 'omega',
          },
          {
            multiplier: mu,
            scalarRoot: c,
            exchanged: { rank: 0 },
            cycles: [{ length: 1, sign: -1, element: z, multiplicity: n - 1 }],
          },
        );
        expect(canonicalPolynomial(expression.degree)).toEqual(expected);
        expect(record.degree.equals(expression.degree)).toBe(true);
      }
    }
  }
});
