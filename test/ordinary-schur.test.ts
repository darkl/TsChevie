import { expect, it } from 'vitest';
import { lcm } from '../src/algebra/Rational.js';
import {
  CyclotomicNumber as C,
  Rational,
  ordinaryCharacterTable as table,
  ordinaryExteriorPower as exterior,
  ordinarySchurEntry as entry,
  ordinarySchurFunctor as schur,
  ordinarySymmetricPower as symmetric,
  possibleOrdinaryPowerMaps,
  type OrdinaryCharacterTable,
  type OrdinaryClassFunction,
} from '../src/characters/index.js';
import {
  integerPartitions,
  partitionCentralizer,
  symmetricCharacter,
} from '../src/unipotent/classical/characters/SymmetricCharacters.js';
import { atlas, cyclicThree, dihedralProduct, semidirect } from './fixtures/OrdinaryTables.js';

/** Direct Frobenius sum as in pinned Chevie.jl src/Chars.jl:1351–1368.
 * The symmetric group values here come from Murnaghan–Nakayama. */
function frobenius(T: OrdinaryCharacterTable, row: string, shape: readonly number[], j: bigint): C {
  let total = C.of(0);
  for (const cycles of integerPartitions(shape.reduce((a, b) => a + b, 0))) {
    const weight = new Rational(symmetricCharacter(shape, cycles), partitionCentralizer(cycles));
    const product = cycles.reduce((x, k) => x.mul(T.value(row, T.power(j, k))), C.of(1));
    total = total.add(product.mul(weight));
  }
  return total;
}

/** Compare values in their exact common fields while retaining the input axes. */
function expectSame(x: OrdinaryClassFunction, y: OrdinaryClassFunction): void {
  expect(x.table).toBe(y.table);
  expect(x.values.every((v, i) => v.equals(y.value(i)))).toBe(true);
}

it('agrees with the independent Frobenius sum including centralizers for all shapes through weight six', () => {
  const T = table(atlas);
  for (let n = 0; n <= 6; n++) {
    for (const shape of integerPartitions(n)) {
      const result = schur(T, '4', shape);
      for (const c of T.columns()) {
        expect(result.value(c.label).equals(frobenius(T, '4', shape, c.index))).toBe(true);
      }
    }
  }
});

it('recovers the ordered symmetric and exterior constituents of the ATLAS A5 rotations', () => {
  const T = table(atlas);
  for (const name of ['3a', '3b']) {
    const V = T.character(name);
    expectSame(exterior(T, name, 2n), V);
    expectSame(exterior(T, V, 3), T.constant(1));
    expectSame(symmetric(T, name, 2), T.constant(1).add(T.character('5')));
    expectSame(schur(T, name, [2n, 1]), V.add(T.character('5')));
    expectSame(schur(T, name, [2, 2]), symmetric(T, name, 2));
    expectSame(schur(T, V, [2, 1, 1]), V);
    expectSame(exterior(T, name, 4), T.constant(0));
    expectSame(schur(T, name, [3, 1, 1, 1]), T.constant(0));
  }
});

it('retains complex orientation and the rotated identity using an explicit diagonal action', () => {
  const T = table(cyclicThree());
  const V = T.character('lambda').add(T.constant(1));
  expectSame(exterior(T, V, 2), T.character('lambda'));
  const result = schur(T, V, [5, 2]);
  expect(T.identity).toBe(1n);
  expect(result.degree.toBigInt()).toBe(4n);
  expect(result.decompose().map((c) => [c.label, c.multiplicity])).toEqual([
    ['lambda', 1n],
    ['one', 1n],
    ['dual', 2n],
  ]);
  for (const [i, j] of [2, 0, 1].entries()) {
    // det^2 tensor Sym^3 on diag(1,z^j).
    const value = [2, 3, 4, 5].reduce((x, k) => x.add(C.rootOfUnity(3, k * j)), C.of(0));
    expect(result.value(i).equals(value)).toBe(true);
  }
  expectSame(schur(T, V, [2, 1]), V.tensor(T.character('lambda')));
});

it('follows composed powers of the partial C12 semidirect product row on both orientations', () => {
  const T = semidirect();
  expect(T.isComplete).toBe(false);
  expect(T.knownPower('g1', 6)).toBeUndefined();
  const result = schur(T, 'ind', [6, 2]);
  for (const i of [1, 7]) {
    const expected = [0, 1, 2, 3, 4].reduce(
      (a, k) => a.add(C.rootOfUnity(12, i * (16 + 4 * k))),
      C.of(0),
    );
    expect(result.value('g' + i).equals(expected)).toBe(true);
    expect(entry(T, 'ind', [6, 2], 'g' + i).value?.equals(expected)).toBe(true);
  }
  expect(result.degree.toBigInt()).toBe(5n);
  expect(T.knownPower('g1', 6)).toBeUndefined();
});

it('keeps missing powers formal until cancellations, with distinct global and entrywise results', () => {
  const T = table(dihedralProduct());
  const V = T.character('rho');
  const W = V.add(T.constant(1));
  const square = entry(T, 'rho', [2], 'a2');
  expect(square.column).toBe(T.column('a2'));
  expect(square.value).toBeUndefined();
  expect(square.unresolvedPowers).toEqual([2n]);
  expect(Object.isFrozen(square) && Object.isFrozen(square.unresolvedPowers)).toBe(true);
  expect(entry(T, 'rho', [6], 'a2').unresolvedPowers).toEqual([2n]);
  expect(entry(T, V, [2], 'a0').value?.toBigInt()).toBe(3n);
  expect(() => symmetric(T, V, 2)).toThrow(/a2.*2/);
  expect(() => exterior(T, V, 2)).toThrow(/a2.*2/);
  // p2 cancels from s_(2,1) = (p1^3 - p3)/3 even where p1 = 1.
  expect(entry(T, W, [2, 1], 'a2').value?.isZero).toBe(true);
  expectSame(schur(T, W, [2, 1]), W.tensor(W).tensor(W).sub(W).scale(new Rational(1, 3)));
  expectSame(schur(T, 'rho', [2, 1]), V);
  // The only term of h3 involving p2 contains p1, zero on both ambiguous classes.
  expectSame(symmetric(T, V, 3), V.scale(2));
  expectSame(exterior(T, V, 3), T.constant(0));
});

it('distinguishes unresolved residues after the Jacobi–Trudi cancellations on C6 squared', () => {
  const orders = [1, 6, 3, 2, 3, 6];
  const T = table({
    order: 36,
    columns: orders.flatMap((a, i) =>
      orders.map((b, j) => ({
        label: i + ',' + j,
        classSize: 1,
        order: lcm(BigInt(a), BigInt(b)),
      })),
    ),
    rows: [],
  });
  // A faithful C6 character plus its inverse, inflated through the first projection.
  const V = T.classFunction([2, 1, -1, -2, -1, 1].flatMap((x) => orders.map(() => x)));
  const c = '1,0';
  expect(entry(T, V, [3], c).unresolvedPowers).toEqual([2n, 3n]);
  expect(entry(T, V, [2, 1], c).unresolvedPowers).toEqual([3n]);
  expect(entry(T, V, [4], c).unresolvedPowers).toEqual([2n, 3n, 4n]);
  expect(entry(T, V, [2, 2], c).unresolvedPowers).toEqual([2n, 3n]);
});

/** Restore the square map given by actual dihedral rotations and reflections. */
function tableWithSquares(): OrdinaryCharacterTable {
  return table({
    ...dihedralProduct(),
    powerMaps: [{ exponent: 2, images: [0, 0, 1, 0, 0, 0, 0, 1, 0, 0] }],
  });
}

it('replays checked square images only when explicitly included in a new table', () => {
  const T = table(dihedralProduct());
  const old = T.character('rho');
  const images = [0n, 0n, 1n, 0n, 0n, 0n, 0n, 1n, 0n, 0n];
  expect(possibleOrdinaryPowerMaps(T, 2).maps).toContainEqual(images);
  const replay = tableWithSquares();
  expect(symmetric(replay, 'rho', 2).values.map((x) => x.toBigInt())).toEqual([
    3n,
    3n,
    -1n,
    1n,
    1n,
    3n,
    3n,
    -1n,
    1n,
    1n,
  ]);
  expect(exterior(replay, 'rho', 2).values.map((x) => x.toBigInt())).toEqual([
    1n,
    1n,
    1n,
    -1n,
    -1n,
    1n,
    1n,
    1n,
    -1n,
    -1n,
  ]);
  expect(() => schur(replay, old, [2])).toThrow(RangeError);
  expect(T.knownPower('a2', 2)).toBeUndefined();
  expect(entry(T, old, [2], 'a2').value).toBeUndefined();
});

it('rejects a supplied square whose exterior square has fractional trivial multiplicity', () => {
  const T = table({
    ...dihedralProduct(),
    powerMaps: [{ exponent: 2, images: [0, 0, 5, 0, 0, 0, 0, 5, 0, 0] }],
  });
  expect(() => exterior(T, 'rho', 2)).toThrow(/multiplicit/i);
});

it('handles unit, zero and high multiplicities without enumerating eigenvectors or symmetric group classes', () => {
  const T = table(cyclicThree());
  const zero = T.constant(0);
  expectSame(schur(T, zero, []), T.constant(1));
  expectSame(exterior(T, zero, 0n), T.constant(1));
  expectSame(symmetric(T, zero, 0), T.constant(1));
  expectSame(symmetric(T, zero, 5), zero);
  expectSame(exterior(T, 2, 1), T.character(2));
  const d = 1n << 70n;
  const V = T.constant(d);
  expectSame(exterior(T, V, 3), T.constant((d * (d - 1n) * (d - 2n)) / 6n));
  expectSame(symmetric(T, V, 3), T.constant((d * (d + 1n) * (d + 2n)) / 6n));
  expectSame(symmetric(T, T.constant(2), 72), T.constant(73));
  expectSame(schur(T, T.constant(3), [30, 20, 10]), T.constant(1331));
});

it('checks labels, partitions, integral powers, aggregate work and polynomial growth', () => {
  const T = table(dihedralProduct());
  const V = T.character('rho').add(T.constant(1));
  for (const shape of [
    [0],
    [1, 2],
    [-1],
    [1.5],
    [Number.MAX_SAFE_INTEGER + 1],
    new Array<number>(2),
  ]) {
    expect(() => schur(T, 'rho', shape)).toThrow(RangeError);
  }
  for (const n of [-1, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
    expect(() => exterior(T, V, n)).toThrow(RangeError);
    expect(() => symmetric(T, V, n)).toThrow(RangeError);
  }
  expect(() => schur(T, T.constant(-1), [])).toThrow(RangeError);
  expect(() => entry(T, 'bad', [1], 0)).toThrow(RangeError);
  expect(() => entry(T, V, [1], 'bad')).toThrow(RangeError);
  expect(() => schur(T, 'rho', [1n << 80n])).toThrow(/maxWeight/);
  expect(() => exterior(T, 'rho', 1n << 80n)).toThrow(/maxWeight/);
  expect(() => entry(T, V, [2], 'a2', { maxOrder: 3 })).toThrow(/maxOrder/);
  expect(() => schur(T, V, [2, 1], { maxWork: 1 })).toThrow(/maxWork/);
  for (const c of T.columns()) {
    expect(entry(T, V, [2, 1], c.index, { maxWork: 300 }).value).toBeDefined();
  }
  expect(() => schur(T, V, [2, 1], { maxWork: 300 })).toThrow(/maxWork/);
  expect(() => entry(T, 'rho', [1000], 'a0', { maxWeight: 1000, maxWork: 2000 })).toThrow(
    /maxWork/,
  );
  expect(() => entry(T, V, [2, 1], 'a2', { maxTerms: 1 })).toThrow(/maxTerms/);
  expect(() => entry(T, V, [2], 'a2', { maxTerms: -1n })).toThrow(RangeError);
  expect(() => entry(T, V, [2], 'a2', { maxOrder: 0.1 })).toThrow(RangeError);
});
