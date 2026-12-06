import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import {
  integerPartitions,
  partitionCentralizer,
  symmetricCharacter,
} from '../src/unipotent/classical/characters/SymmetricCharacters.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as factors from '../src/unipotent/type-a/TypeAFactorization.js';
import { productFactors } from './fixtures/CharacterParameters.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyHarishChandraCase,
  verifyHarishChandraInventory,
} from './fixtures/verify-harish-chandra-a.ts';

const fixture = readFixture(
  'harish-chandra-a.json',
  new URL('./fixtures/oracles/harish-chandra-a.json', import.meta.url),
);
it('pins exact split-A induction, adjunction and the separate reference-helper discrepancies', () =>
  verifyHarishChandraInventory(fixture));
for (const c of fixture.cases) {
  it(`exact HC ${c.family}${c.parameters} Levi ${c.blockSizes}, frame=${c.permutation ?? 'standard'}`, () =>
    verifyHarishChandraCase(api, c));
}
it('induces the stated trivial and Steinberg GL2 rows to GL3', () => {
  const t = api.harishChandraInduction(api.rootdatum('gl', 3), [0]);
  expect(t.columnNames).toEqual(['111', '21', '3']);
  expect(t.rowNames).toEqual(['11\\otimes Id', '2\\otimes Id']);
  expect(t.scalar).toEqual([
    [1n, 1n, 0n],
    [0n, 1n, 1n],
  ]);
  expect(t.apply([0n, 1n])).toEqual([0n, 1n, 1n]);
  expect(t.apply([1n, 0n])).toEqual([1n, 1n, 0n]);
});

function factorParts(character: api.HarishChandraCharacter): readonly (readonly number[])[] {
  if (character.parameter.kind === 'partition') {
    return [character.parameter.parts];
  }
  return productFactors(character.parameter).map((p) => {
    if (p.kind !== 'partition') {
      throw new Error('Expected a type-A partition factor');
    }
    return p.parts;
  });
}

it('retains multiplicity two and exact restriction adjunction in GL6', () => {
  const table = api.harishChandraInduction(api.rootdatum('gl', 6), [0, 1, 3, 4]);
  const source = table.rowNames.indexOf('21\\otimes 21');
  const target = table.columnNames.indexOf('321');
  expect(table.scalar[source][target]).toBe(2n);
  expect(table.scalar.flat().every((n) => typeof n === 'bigint' && n >= 0n)).toBe(true);
});

it('satisfies induction transitivity for GL2 x GL2 x GL2 through GL4 x GL2', () => {
  const inside = api.harishChandraInduction(api.rootdatum('gl', 4), [0, 2]);
  const outside = api.harishChandraInduction(api.rootdatum('gl', 6), [0, 1, 2, 4]);
  const direct = api.harishChandraInduction(outside.group, [0, 2, 4]);
  const innerRows = new Map(
    inside.sourceCharacters.map((c, i) => [JSON.stringify(factorParts(c)), i]),
  );
  const outerRows = new Map(
    outside.sourceCharacters.map((c, i) => [JSON.stringify(factorParts(c)), i]),
  );
  for (const [i, source] of direct.sourceCharacters.entries()) {
    const [a, b, c] = factorParts(source);
    const row = innerRows.get(JSON.stringify([a, b]))!;
    const composed = Array<bigint>(direct.targetCharacters.length).fill(0n);
    for (const [j, m] of inside.scalar[row].entries()) {
      const outer = outerRows.get(JSON.stringify([factorParts(inside.targetCharacters[j])[0], c]))!;
      for (const [k, n] of outside.scalar[outer].entries()) {
        composed[k] += m * n;
      }
    }
    expect(composed).toEqual(direct.scalar[i]);
  }
  expect(direct.parabolicIndex.equals(inside.parabolicIndex.mul(outside.parabolicIndex))).toBe(
    true,
  );
});

it('keeps actual SL4 Levi lattices distinct from their product character parameters', () => {
  const group = api.rootdatum('sl', 4);
  const t = api.harishChandraInduction(group, [2, 0]);
  expect(t.group).toBe(group);
  expect(t.levi.rank).toBe(group.rank);
  expect(t.blockSizes).toEqual([2, 2]);
  expect(t.sourceCharacters.every((c) => c.parameter.kind === 'product')).toBe(true);
  // Its connected-central quotient is SO4, with a surviving regular C2.
  const catalog = api.unipotentCharacters(t.levi);
  expect(catalog.group).toBe(t.levi);
  expect(catalog.characters.map((c) => c.name)).toEqual(t.rowNames);
  expect(catalog.characters.map((c) => c.parameter)).toEqual(
    t.sourceCharacters.map((c) => c.parameter),
  );
  expect(
    catalog.characters.map((c) => api.CyclotomicHalfPolynomial.of(c.degree).toCanonical(24)),
  ).toEqual(
    t.sourceCharacters.map((c) => api.CyclotomicHalfPolynomial.of(c.degree).toCanonical(24)),
  );
  expect(api.unipotentClasses(t.levi, 3).rationalClassCounts(3)).toEqual([1, 1, 1, 2]);
});

it('preserves root-trivial ambient Frobenius and the torus boundary', () => {
  const input = new api.RootDatumCoset(api.rootdatum('gl', 2), [
    [0, -1],
    [-1, 0],
  ]);
  const t = api.harishChandraInduction(input);
  expect(t.coset).toBe(input);
  expect(t.leviCoset!.W).toBe(t.levi);
  expect(t.leviCoset!.F).toEqual(input.F);
  expect(t.scalar).toEqual([[1n, 1n]]);
  expect(t.parabolicIndex.toString()).toBe('q + 1');
  const W = new api.Coxeter('A', 2);
  expect(api.harishChandraInduction(W, [0])).toBe(api.harishChandraInduction(W.datum, [0]));
  expect(new api.HarishChandraTable(W, [0]).scalar).toBe(api.harishChandraInduction(W, [0]).scalar);
  expect(api.harishChandraInduction(api.torus(3)).scalar).toEqual([[1n]]);
  expect(api.harishChandraRestriction(api.torus(0)).scalar).toEqual([[1n]]);
});

it('validates standard Levi roots, scalar inputs and virtual-character vector dimensions', () => {
  const G = api.rootdatum('gl', 4);
  for (const indices of [[-1], [3], [0, 0], [NaN], [0.5], [Number.MAX_SAFE_INTEGER + 1]] as const) {
    expect(() => api.harishChandraInduction(G, indices)).toThrow(/Levi indices/);
  }
  for (const input of [
    api.rootdatum('F4'),
    api.rootdatum('sl', 2).product(api.rootdatum('sl', 2)),
  ]) {
    expect(() => api.harishChandraInduction(input)).toThrow(/type-A/);
  }
  expect(() => {
    const constructed: unknown = Reflect.construct(api.HarishChandraTable, [api.rootdatum('2F4')]);
    return constructed;
  }).toThrow(/supported .*root datum/);
  expect(() => {
    const constructed: unknown = Reflect.construct(api.HarishChandraTable, [G, [], 'bad']);
    return constructed;
  }).toThrow(/direction/);
  const t = api.harishChandraInduction(G, [0, 2]);
  expect(() => t.apply([1])).toThrow(/source character basis/);
  for (const value of [0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    expect(() => t.apply([value, 0, 0, 0])).toThrow(RangeError);
  }
  expect(t.apply([-1, 0n, 2, 0n])).toEqual(t.scalar[0].map((v, j) => -v + 2n * t.scalar[2][j]));
  expect(Object.isFrozen(t.apply([1, 0, 0, 0]))).toBe(true);
  expect(Reflect.set(t, 'scalar', [])).toBe(false);
});

it('matches the independent symmetric-character inner product in degree six', () => {
  const t = api.harishChandraInduction(api.rootdatum('gl', 6), [0, 1, 3, 4]);
  for (const [i, source] of t.sourceCharacters.entries()) {
    const [a, b] = factorParts(source);
    for (const [j, target] of t.targetCharacters.entries()) {
      let expected = new api.Rational(0);
      for (const rho of integerPartitions(3)) {
        for (const sigma of integerPartitions(3)) {
          const cycles = [...rho, ...sigma].sort((x, y) => y - x);
          const numerator =
            symmetricCharacter(a, rho) *
            symmetricCharacter(b, sigma) *
            symmetricCharacter(factorParts(target)[0], cycles);
          expected = expected.add(
            new api.Rational(numerator, partitionCentralizer(rho) * partitionCentralizer(sigma)),
          );
        }
      }
      expect(t.scalar[i][j]).toBe(expected.toBigInt());
    }
  }
});

it('handles a held-out rank by Pieri without constructing Green or ICC factors', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green blocked');
  });
  const factor = vi.spyOn(factors, 'typeAFactorization').mockImplementation(() => {
    throw new Error('ICC blocked');
  });
  try {
    const G = api.rootdatum('gl', 12);
    const t = api.harishChandraInduction(
      G,
      Array.from({ length: 10 }, (_, i) => i),
    );
    const first = t.scalar[0];
    expect(first.reduce((n, v) => n + v, 0n)).toBe(2n);
    expect(first.filter((v) => v !== 0n)).toEqual([1n, 1n]);
    expect(factorParts(t.sourceCharacters[0])[0]).toEqual(Array<number>(11).fill(1));
    expect(solve).not.toHaveBeenCalled();
    expect(factor).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});
