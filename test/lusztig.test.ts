import { expect, it, vi } from 'vitest';
import { blockDiagonal, identity, multiply } from '../src/algebra/Matrix.js';
import * as api from '../src/index.js';
import {
  integerPartitions,
  partitionCentralizer,
  symmetricCharacter,
} from '../src/unipotent/classical/characters/SymmetricCharacters.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as factors from '../src/unipotent/type-a/TypeAFactorization.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyLusztigCase, verifyLusztigInventory } from './fixtures/verify-lusztig-a.ts';

const fixture = readFixture(
  'lusztig-a.json',
  new URL('./fixtures/oracles/lusztig-a.json', import.meta.url),
);
it('pins exact rational-Levi Lusztig induction and adjoint restriction', () =>
  verifyLusztigInventory(fixture));
for (const c of fixture.cases) {
  it(`exact Lusztig ${c.family}${c.parameters} Levi ${c.blockSizes} word=${c.twistWord}, frame=${c.permutation ?? 'standard'}`, () =>
    verifyLusztigCase(api, c));
}

it('induces the (2,1)-torus to the stated signed GL3 expansion', () => {
  const table = api.lusztigInduction(api.rootdatum('gl', 3), [], [0]);
  expect(table.columnNames).toEqual(['111', '21', '3']);
  expect(table.scalar).toEqual([[-1n, 0n, 1n]]);
  expect(table.apply([1])).toEqual([-1n, 0n, 1n]);
  expect(table.degreeIndex.toString()).toBe('-q^3 + 1');
});

function factorParts(character: api.LusztigCharacter): readonly (readonly number[])[] {
  if (character.parameter.kind === 'partition') {
    return [character.parameter.parts];
  }

  if (character.parameter.kind !== 'product') {
    throw new Error('Expected a type-A tensor parameter');
  }

  return character.parameter.factors.map((parameter) => {
    if (parameter.kind !== 'partition') {
      throw new Error('Expected a type-A partition factor');
    }

    return parameter.parts;
  });
}

function blockSwapWord(size: number): readonly number[] {
  return Array.from({ length: size }, (_, i) =>
    Array.from({ length: size }, (_, j) => size - 1 + i - j),
  ).flat();
}

it('agrees with Harish-Chandra induction and restriction on every split-Levi oracle', () => {
  const hc = readFixture(
    'harish-chandra-a.json',
    new URL('./fixtures/oracles/harish-chandra-a.json', import.meta.url),
  );

  for (const c of hc.cases) {
    const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
    const lusztig = api.lusztigInduction(group, c.leviSimpleRoots);
    const standard = api.harishChandraInduction(group, c.leviSimpleRoots);
    expect(lusztig.scalar).toEqual(standard.scalar);
    expect(lusztig.rowNames).toEqual(standard.rowNames);
    expect(
      lusztig.sourceCharacters.map((character) => canonicalPolynomial(character.degree)),
    ).toEqual(standard.sourceCharacters.map((character) => canonicalPolynomial(character.degree)));
    expect(lusztig.degreeIndex.equals(standard.parabolicIndex)).toBe(true);
    expect(api.lusztigRestriction(group, c.leviSimpleRoots).scalar).toEqual(
      api.harishChandraRestriction(group, c.leviSimpleRoots).scalar,
    );
  }
});

it('checks a mixed nonsplit Levi by a direct power-sum inner product, independently of Schur multiplication', () => {
  const group = api.rootdatum('gl', 8);
  const t = api.lusztigInduction(
    group,
    [0, 2, 4, 6],
    [...blockSwapWord(2), ...blockSwapWord(2).map((i) => i + 4)],
  );

  for (const [i, source] of t.sourceCharacters.entries()) {
    const [a, b] = factorParts(source);

    for (const [j, target] of t.targetCharacters.entries()) {
      let expected = new api.Rational(0);

      for (const rho of integerPartitions(2)) {
        for (const sigma of integerPartitions(2)) {
          const cycles = [...rho, ...sigma].map((part) => 2 * part).sort((x, y) => y - x);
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

it('keeps coupled central quotients, ambient central Frobenius and within-Levi normalization', () => {
  const base = api.rootdatum('slmod', 6, 2);
  const group = base.product(api.torus(2));
  const action = blockDiagonal(identity(base.rank), [
    [0, -1],
    [1, 0],
  ]);
  const input = new api.RootDatumCoset(group, action);
  const roots = [0, 1, 3, 4];
  const word = blockSwapWord(3);
  const t = api.lusztigInduction(input, roots, word);
  expect(t.coset).toBe(input);
  expect(t.group).toBe(group);
  expect(t.levi.rank).toBe(group.rank);
  expect(t.levi.simpleroots).toEqual(roots.map((i) => group.simpleroots[i]));
  expect(t.levi.simplecoroots).toEqual(roots.map((i) => group.simplecoroots[i]));
  const twist = word.reduce(
    (m, i) => multiply(m, group.reflectionMatrices[i]),
    identity(group.rank),
  );
  expect(t.leviCoset.F).toEqual(multiply(twist, action));
  expect(t.scalar).toEqual(api.lusztigInduction(base, roots, word).scalar);
  const internal = api.lusztigInduction(input, roots, [0, ...word]);
  expect(internal.leviCoset.F).toEqual(t.leviCoset.F);
  expect(internal.scalar).toEqual(t.scalar);
  expect(() => api.unipotentCharacters(t.leviCoset)).toThrow(
    /integral lattice|factor-preserving|certified/,
  );
});

it('handles a held-out GL6(q^2) partition basis in degree twelve without constructing Green or ICC factors', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green blocked');
  });
  const factor = vi.spyOn(factors, 'typeAFactorization').mockImplementation(() => {
    throw new Error('ICC blocked');
  });

  try {
    const G = api.rootdatum('slmod', 12, 3);
    const t = api.lusztigInduction(G, [0, 1, 2, 3, 4, 6, 7, 8, 9, 10], blockSwapWord(6));
    expect(t.factors).toEqual([{ blocks: [0, 1], size: 6, extensionDegree: 2 }]);
    expect(t.scalar).toHaveLength(11);
    expect(t.columnNames).toHaveLength(77);
    expect(t.scalar[0][0]).toBe(1n);
    expect(t.scalar.at(-1)?.at(-1)).toBe(1n);
    expect(t.sourceCharacters[0].degree.evaluate(2).toBigInt()).toBe(2n ** 30n);
    expect(solve).not.toHaveBeenCalled();
    expect(factor).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('retains Coxeter, torus, cache and immutable public boundaries', () => {
  const W = new api.Coxeter('A', 2);
  const t = api.lusztigInduction(W, [], [0]);
  expect(t).toBe(api.lusztigInduction(W.datum, [], [0]));
  expect(new api.LusztigTable(W, [], [0]).scalar).toBe(t.scalar);
  expect(new api.LusztigTable(W, [], [0], 'restriction').scalar).toEqual(
    api.lusztigRestriction(W, [], [0]).scalar,
  );
  expect(api.lusztigInduction(api.torus(3)).scalar).toEqual([[1n]]);
  expect(api.lusztigRestriction(api.torus(0)).scalar).toEqual([[1n]]);
  expect(
    api.lusztigInduction(
      new api.RootDatumCoset(api.torus(2), [
        [0, 1],
        [1, 0],
      ]),
    ).leviCoset.F,
  ).toEqual([
    [0, 1],
    [1, 0],
  ]);
  expect(t.apply([-2n])).toEqual([2n, 0n, -2n]);
  expect(Object.isFrozen(t.apply([1]))).toBe(true);
  expect(Reflect.set(t, 'scalar', [])).toBe(false);
  expect(Reflect.set(t.factors[0].blocks, '0', 5)).toBe(false);
});

it('rejects invalid or nonnormalizing twists, unsupported ambient groups and unsafe coefficients', () => {
  const G = api.rootdatum('gl', 4);

  for (const roots of [[-1], [3], [0, 0], [NaN], [0.5], Array<number>(1)]) {
    expect(() => api.lusztigInduction(G, roots)).toThrow(/Levi indices/);
  }

  for (const word of [[-1], [3], [NaN], [0.5], Array<number>(1)]) {
    expect(() => api.lusztigInduction(G, [], word)).toThrow(/twist word/);
  }

  expect(() => api.lusztigInduction(G, [0, 2], [1])).toThrow(/normalize/);

  for (const input of [
    new api.Coxeter('F', 4).datum,
    api.rootdatum('sl', 2).product(api.rootdatum('sl', 2)),
  ]) {
    expect(() => api.lusztigInduction(input)).toThrow(/split A\/B\/C/);
  }

  expect(() => {
    const constructed: unknown = Reflect.construct(api.LusztigTable, [api.rootdatum('2F4')]);
    return constructed;
  }).toThrow(/supported .*root datum/);
  expect(() => {
    const constructed: unknown = Reflect.construct(api.LusztigTable, [G, [], [], 'bad']);
    return constructed;
  }).toThrow(/direction/);
  const t = api.lusztigInduction(G, [0, 2], blockSwapWord(2));
  expect(() => t.apply([1])).toThrow(/source character basis/);

  for (const value of [0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    expect(() => t.apply([value, 0])).toThrow(RangeError);
  }

  expect(() => t.apply(Array<number>(2))).toThrow(RangeError);
});
