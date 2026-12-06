import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as values from '../src/unipotent/type-a/TypeAValues.js';
import * as signed from '../src/unipotent/classical/characters/SignedCharacters.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import * as springer from '../src/unipotent/green/SpringerGreen.js';
import {
  verifyBCCharacterCase,
  verifyBCCharacterInventory,
} from './fixtures/verify-bc-characters.ts';
const fixture = readFixture('unipotent-characters-bc.json', new URL('./fixtures/oracles/unipotent-characters-bc.json', import.meta.url));

it('pins complete B/C character and family indices in the canonical exact schema', () =>
  verifyBCCharacterInventory(fixture));
for (const entry of fixture.cases) {
  it(`${entry.family}${entry.parameters}: complete labels, degrees, eigenvalues, series and Fourier families`, () =>
    verifyBCCharacterCase(api, entry));
}

it('retains the rank-six defect-five cuspidal series and zero nonprincipal fake degrees', () => {
  const records = api.unipotentCharacters(api.rootdatum('sp', 12));
  expect(records.harishChandraSeries.map((s) => s.relativeRank)).toEqual([6, 4, 0]);
  const last = records.harishChandraSeries.at(-1)!;
  expect(last.characterIndices).toHaveLength(1);
  const cuspidal = records.characters[last.characterIndices[0]];
  expect(cuspidal.parameter.kind).toBe('symbol');
  expect(cuspidal.fakeDegree.isZero).toBe(true);
  expect(cuspidal.degree.isZero).toBe(false);
  expect(cuspidal.frobeniusEigenvalue).toEqual({ order: 2, exponent: 1 });
});

it('constructs higher-rank B/C records while Green and Weyl-table construction is blocked', () => {
  vi.spyOn(values, 'typeAValueData').mockImplementation(() => {
    throw new Error('Type A value tables blocked');
  });
  vi.spyOn(signed, 'signedCharacterData').mockImplementation(() => {
    throw new Error('Weyl character tables blocked');
  });
  vi.spyOn(springer, 'springerGreenBlock').mockImplementation(() => {
    throw new Error('Green solver blocked');
  });
  try {
    for (const group of [api.rootdatum('spin', 19), api.rootdatum('csp', 18)]) {
      const record = api.unipotentCharacters(group);
      expect(record.group).toBe(group);
      expect(record.characters.length).toBeGreaterThan(255);
      expect(record.harishChandraSeries.map((s) => s.relativeRank)).toEqual([9, 7, 3]);
      expect(record.families.flatMap((f) => f.characterIndices).sort((a, b) => a - b)).toEqual(
        record.characters.map((_, i) => i),
      );
    }
  } finally {
    vi.restoreAllMocks();
  }
});

it('preserves character labels under central isogenies and maps Levi roots to each input', () => {
  for (const rank of [2, 3, 6]) {
    const expected = api.unipotentCharacters(api.rootdatum('pso', 2 * rank + 1));
    for (const [family, dimension] of [
      ['pso', 2 * rank + 1],
      ['so', 2 * rank + 1],
      ['spin', 2 * rank + 1],
      ['sp', 2 * rank],
      ['psp', 2 * rank],
      ['csp', 2 * rank],
    ] as const) {
      const group = api.rootdatum(family, dimension);
      const record = api.unipotentCharacters(group);
      expect(record.group).toBe(group);
      expect(record.characters).toEqual(expected.characters);
      expect(record.families).toEqual(expected.families);
      for (let i = 0; i < record.harishChandraSeries.length; i++) {
        expect(record.harishChandraSeries[i].levi).toEqual(
          expected.harishChandraSeries[i].levi.map((j) => group.components[0].indices[j]),
        );
      }
    }
  }
  expect(api.unipotentCharacters(api.rootdatum('sp', 4)).harishChandraSeries[1].levi).toEqual([
    1, 0,
  ]);
});

it('retains paired lattices, central-torus Frobenius and immutable symbol records', () => {
  const original = api.rootdatum('spin', 7);
  const extended = original.product(api.torus(1));
  const changed = new api.RootDatum(
    extended.simpleroots.map((row) =>
      row.map((x, j) => {
        if (j === 0) {
          return x + 2 * row[1];
        }
        return x;
      }),
    ),
    extended.simplecoroots.map((row) =>
      row.map((x, j) => {
        if (j === 1) {
          return x - 2 * row[0];
        }
        return x;
      }),
    ),
  );
  const action = Array.from({ length: extended.rank }, (_, i) =>
    Array.from({ length: extended.rank }, (_, j) => {
      if (i !== j) {
        return 0;
      }
      if (i === extended.rank - 1) {
        return -1;
      }
      return 1;
    }),
  );
  const expected = api.unipotentCharacters(original);
  for (const input of [api.spets(extended, action), api.spets(changed, action)]) {
    const record = api.unipotentCharacters(input);
    expect(record.group).toBe(input.W);
    expect(record.coset).toBe(input);
    expect(record).toBe(api.unipotentCharacters(input));
    expect(record.characters).toEqual(expected.characters);
    expect(record.harishChandraSeries).toEqual(expected.harishChandraSeries);
    expect(record.almostHarishChandraSeries).toEqual(expected.almostHarishChandraSeries);
    const parameter = record.characters[0].parameter;
    expect(parameter.kind).toBe('symbol');
    if (parameter.kind !== 'symbol') {
      throw new Error('Expected a classical symbol');
    }
    expect(Object.isFrozen(parameter.symbol)).toBe(true);
    expect(Reflect.set(parameter.symbol.rows[0], '0', -1)).toBe(false);
  }
  const W = new api.Coxeter('B', 3);
  expect(api.unipotentCharacters(W)).toBe(api.unipotentCharacters(W.datum));
});

it('matches exact identity-column degrees from the existing value provider', () => {
  for (const group of [api.rootdatum('pso', 7), api.rootdatum('sp', 6)]) {
    const records = api.unipotentCharacters(group);
    const table = api.unipotentValues(group);
    const identity = table.classes.findIndex(([c]) =>
      table.uc.classes[c].partition.every((x) => x === 1),
    );
    expect(
      records.characters.map((c) => {
        if (c.parameter.kind !== 'symbol') {
          throw new Error('Expected a classical symbol');
        }
        return c.parameter.symbol.toJSON();
      }),
    ).toEqual(table.rowSymbols?.map((symbol) => symbol.toJSON()));
    expect(records.characters.map((c) => canonicalPolynomial(c.degree))).toEqual(
      table.scalar.map((row) => canonicalPolynomial(row[identity])),
    );
  }
});

it('satisfies the signed-Weyl-group fake-degree identity without a character table', () => {
  const rank = 9;
  const records = api.unipotentCharacters(api.rootdatum('pso', 2 * rank + 1));
  let order = 2n ** BigInt(rank);
  for (let i = 2; i <= rank; i++) {
    order *= BigInt(i);
  }
  expect(
    records.characters.reduce((sum, c) => {
      const degree = c.fakeDegree.evaluate(1).toBigInt();
      return sum + degree * degree;
    }, 0n),
  ).toBe(order);
});

// Vinroot, arXiv:1708.07176, Theorem 4.1. If W(u) is the infinite product
// there, let b_k = [u^k] u W'(u)/W(u). Geometric sums give the rational
// expressions below; n*w_n = sum b_k*w_(n-k) computes its coefficient exactly.
// This uses neither symbol fake degrees nor the production Fourier transform.
function vinrootDegreeSum(rank: number, fieldSize: bigint): bigint {
  const coefficients = [new api.Rational(1)];

  for (let n = 1; n <= rank; n++) {
    let sum = new api.Rational(0);
    for (let k = 1; k <= n; k++) {
      let logarithmic = new api.Rational(1, fieldSize ** BigInt(k) - 1n);
      if (k % 2 === 0) {
        logarithmic = new api.Rational(1, fieldSize ** BigInt(k) + 1n).add(
          new api.Rational(2n * fieldSize ** BigInt(k / 2), (fieldSize ** BigInt(k) - 1n) ** 2n),
        );
      }
      sum = sum.add(logarithmic.mul(coefficients[n - k]));
    }
    coefficients.push(sum.div(n));
  }
  let primeToCharacteristic = 1n;
  for (let i = 1; i <= rank; i++) {
    primeToCharacteristic *= fieldSize ** BigInt(2 * i) - 1n;
  }

  return coefficients[rank].mul(primeToCharacteristic).toBigInt();
}

it('checks independent B6/C6 degree sums and the 10/5/1 family split', () => {
  const sum = vinrootDegreeSum(6, 3n);
  expect(sum).toBe(333131711710567624n);

  // Vinroot (3.7), the cuspidal symbol ([0,1,2,3,4],[]). Here c(Lambda)=3
  // and the power-of-two denominator is 4; multiply its Vandermonde factors
  // and symbol factorials directly, independently of the hook/Fourier provider.
  let numerator = 1n;
  let denominator = 4n * 3n ** 3n;
  for (let i = 1; i <= 6; i++) {
    numerator *= 3n ** BigInt(2 * i) - 1n;
  }
  for (let i = 0; i <= 4; i++) {
    for (let j = i + 1; j <= 4; j++) {
      numerator *= 3n ** BigInt(j) - 3n ** BigInt(i);
    }
    for (let j = 1; j <= i; j++) {
      denominator *= 3n ** BigInt(2 * j) - 1n;
    }
  }
  expect(numerator % denominator).toBe(0n);
  const cuspidalDegree = numerator / denominator;
  expect(cuspidalDegree).toBe(3186350419824n);

  for (const group of [api.rootdatum('so', 13), api.rootdatum('sp', 12)]) {
    const record = api.unipotentCharacters(group);
    expect(record.harishChandraSeries.map((s) => s.characterIndices.length)).toEqual([65, 20, 1]);
    const family = record.families.find((f) => f.name === '01234');
    expect(family).toBeDefined();
    if (family === undefined) {
      throw new Error('Expected the family with normalized entries 0,1,2,3,4');
    }
    expect(
      record.harishChandraSeries.map(
        (s) => s.characterIndices.filter((i) => family.characterIndices.includes(i)).length,
      ),
    ).toEqual([10, 5, 1]);
    expect(
      record.characters.reduce((total, c) => total + c.degree.evaluate(3).toBigInt(), 0n),
    ).toBe(sum);
    const cuspidalIndex = record.harishChandraSeries[2].characterIndices[0];
    expect(record.characters[cuspidalIndex].degree.evaluate(3).toBigInt()).toBe(cuspidalDegree);
  }
});
