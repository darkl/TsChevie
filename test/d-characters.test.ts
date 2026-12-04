import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as even from '../src/unipotent/EvenSignedCharacters.js';
import * as signed from '../src/unipotent/SignedCharacters.js';
import { canonicalPolynomial } from './fixtures/canonical.mjs';
import * as springer from '../src/unipotent/SpringerGreen.js';
import {
  verifyDCharacterCase,
  verifyDCharacterInventory,
} from './fixtures/verify-d-characters.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/unipotent-characters-d.json', import.meta.url), 'utf8'),
);

it('pins complete split D character data across isogenies and central tori', () =>
  verifyDCharacterInventory(fixture));
for (const entry of fixture.cases) {
  it(`${entry.family}${entry.parameters} orientation=${entry.orientation}: full exact characters, degenerate labels, series and families`, () =>
    verifyDCharacterCase(api, entry));
}

it('retains both degenerate constituents and the rank-four cuspidal series', () => {
  const record = api.unipotentCharacters(api.rootdatum('pso', 8));
  const degenerate = record.characters.filter(
    (c) => c.parameter.kind === 'symbol' && c.parameter.symbol.degeneracy !== undefined,
  );
  expect(degenerate.map((c) => c.name)).toEqual(['11+', '11-', '2+', '2-']);
  expect(record.harishChandraSeries.map((s) => s.relativeRank)).toEqual([4, 0]);
  expect(record.harishChandraSeries.map((s) => s.characterIndices.length)).toEqual([13, 1]);
  expect(record.characters.at(-1)?.name).toBe('D4');
  expect(record.characters.at(-1)?.fakeDegree.isZero).toBe(true);
});

it('constructs rank-ten D metadata while Green and Weyl table builders are blocked', () => {
  vi.spyOn(even, 'evenSignedCharacterData').mockImplementation(() => {
    throw new Error('D Weyl table blocked');
  });
  vi.spyOn(signed, 'signedCharacterData').mockImplementation(() => {
    throw new Error('B Weyl table blocked');
  });
  vi.spyOn(springer, 'springerGreenBlock').mockImplementation(() => {
    throw new Error('Green solver blocked');
  });
  try {
    const group = api.rootdatum('spin', 20);
    const record = api.unipotentCharacters(group);
    expect(record.group).toBe(group);
    expect(record.harishChandraSeries.map((s) => s.relativeRank)).toEqual([10, 6]);
    expect(record.characters.length).toBeGreaterThan(300);
    let order = 2n ** 9n;
    for (let i = 2; i <= 10; i++) {
      order *= BigInt(i);
    }
    expect(
      record.characters.reduce((sum, c) => {
        const d = c.fakeDegree.evaluate(1).toBigInt();
        return sum + d * d;
      }, 0n),
    ).toBe(order);
  } finally {
    vi.restoreAllMocks();
  }
});

it('keeps degenerate symbols, labels and singleton families distinct', () => {
  const record = api.unipotentCharacters(api.rootdatum('pso', 12));
  const indices = record.characters.flatMap((c, i) => {
    if (c.parameter.kind === 'symbol' && c.parameter.symbol.degeneracy === 0) {
      return [i];
    }
    return [];
  });
  expect(indices.length).toBeGreaterThan(0);

  for (const i of indices) {
    const left = record.characters[i];
    const right = record.characters[i + 1];
    if (left.parameter.kind !== 'symbol' || right.parameter.kind !== 'symbol') {
      throw new Error('Expected type D symbol parameters');
    }
    expect(right.parameter.symbol.degeneracy).toBe(1);
    expect(left.parameter.symbol.toJSON()).toEqual(right.parameter.symbol.toJSON());
    expect(left.parameter.symbol.equals(right.parameter.symbol)).toBe(false);
    expect(left.name.slice(0, -1)).toBe(right.name.slice(0, -1));
    expect(left.name.endsWith('+')).toBe(true);
    expect(right.name.endsWith('-')).toBe(true);
    expect(canonicalPolynomial(left.degree)).toEqual(canonicalPolynomial(right.degree));
    expect(canonicalPolynomial(left.fakeDegree)).toEqual(canonicalPolynomial(right.fakeDegree));
    const a = record.families.find((f) => f.characterIndices.includes(i));
    const b = record.families.find((f) => f.characterIndices.includes(i + 1));
    expect(a?.characterIndices).toEqual([i]);
    expect(b?.characterIndices).toEqual([i + 1]);
    expect(a).not.toBe(b);
    expect(a?.name).toBe(b?.name);
    expect(Reflect.set(left.parameter.symbol, 'degeneracy', 1)).toBe(false);
  }
});

it('preserves character records across central isogenies with the actual input lattices', () => {
  for (const rank of [4, 5, 6]) {
    const expected = api.unipotentCharacters(api.rootdatum('pso', 2 * rank));
    const groups = [
      api.rootdatum('so', 2 * rank),
      api.rootdatum('spin', 2 * rank),
      api.rootdatum('cso', 2 * rank),
      api.rootdatum('gpin', 2 * rank),
      api.rootdatum('cso', 2 * rank).dual(),
      api.rootdatum('spin', 2 * rank).product(api.torus(1)),
    ];
    if (rank % 2 === 0) {
      groups.push(api.rootdatum('halfspin', 2 * rank));
    }
    for (const group of groups) {
      const record = api.unipotentCharacters(group);
      expect(record.group).toBe(group);
      expect(record.characters).toEqual(expected.characters);
      expect(record.families).toEqual(expected.families);
      expect(record.harishChandraSeries).toEqual(expected.harishChandraSeries);
    }
  }
});

it('transports the cuspidal Levi under input-root permutations', () => {
  const original = api.rootdatum('spin', 12);
  const permutation = [5, 4, 3, 2, 1, 0];
  const changed = new api.RootDatum(
    permutation.map((i) => original.simpleroots[i]),
    permutation.map((i) => original.simplecoroots[i]),
  );
  const expected = api.unipotentCharacters(original);
  const actual = api.unipotentCharacters(changed);
  expect(actual.characters).toEqual(expected.characters);
  expect([...actual.harishChandraSeries[1].levi].sort((a, b) => a - b)).toEqual(
    expected.harishChandraSeries[1].levi.map((i) => permutation.indexOf(i)).sort((a, b) => a - b),
  );
});

it('retains paired ambient lattices, central Frobenius and immutable series', () => {
  const original = api.rootdatum('spin', 10);
  const group = original.product(api.torus(1));
  const changed = new api.RootDatum(
    group.simpleroots.map((row) =>
      row.map((x, j) => {
        if (j === 0) {
          return x + 2 * row[1];
        }
        return x;
      }),
    ),
    group.simplecoroots.map((row) =>
      row.map((x, j) => {
        if (j === 1) {
          return x - 2 * row[0];
        }
        return x;
      }),
    ),
  );
  const action = Array.from({ length: group.rank }, (_, i) =>
    Array.from({ length: group.rank }, (_, j) => {
      if (i !== j) {
        return 0;
      }
      if (i === group.rank - 1) {
        return -1;
      }
      return 1;
    }),
  );
  const expected = api.unipotentCharacters(original);
  for (const input of [api.spets(group, action), api.spets(changed, action)]) {
    const record = api.unipotentCharacters(input);
    expect(record.group).toBe(input.W);
    expect(record.coset).toBe(input);
    expect(record).toBe(api.unipotentCharacters(input));
    expect(new api.UnipotentCharacters(input).characters).toEqual(record.characters);
    expect(record.characters).toEqual(expected.characters);
    expect(record.harishChandraSeries).toEqual(expected.harishChandraSeries);
    for (const s of [...record.harishChandraSeries, ...record.almostHarishChandraSeries]) {
      for (const value of [
        s,
        s.relativeCartan,
        s.levi,
        s.characterIndices,
        s.parameterExponents,
        s.frobeniusEigenvalue,
      ]) {
        expect(Object.isFrozen(value)).toBe(true);
      }
    }
  }
});

it('agrees coefficient by coefficient with the checked identity value column', () => {
  const group = api.rootdatum('pso', 8);
  const record = api.unipotentCharacters(group);
  const values = api.unipotentValues(group);
  const identity = values.classes.findIndex(([c]) =>
    values.uc.classes[c].partition.every((x) => x === 1),
  );
  expect(
    record.characters.map((c) => {
      if (c.parameter.kind !== 'symbol') {
        throw new Error('Expected symbol parameters');
      }
      return c.parameter.symbol.toString();
    }),
  ).toEqual(values.rowSymbols?.map((symbol) => symbol.toString()));
  expect(record.characters.map((c) => canonicalPolynomial(c.degree))).toEqual(
    values.scalar.map((row) => canonicalPolynomial(row[identity])),
  );
});

it('keeps split D Coxeter inputs cached and nonsplit diagram actions explicit', () => {
  const W = new api.Coxeter('D', 4);
  expect(api.unipotentCharacters(W)).toBe(api.unipotentCharacters(W.datum));
  for (const input of [api.rootdatum('so-', 10), api.rootdatum('3D4')]) {
    expect(() => api.unipotentCharacters(input)).toThrow(/split diagram action/);
  }
});
