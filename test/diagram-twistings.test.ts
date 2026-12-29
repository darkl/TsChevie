import { expect, it } from 'vitest';
import {
  RootDatum,
  RootDatumCoset,
  coxgroup,
  diagramTwistings,
  intermediateGroup,
  rationalTwistings,
  rootdatum,
  spets,
  subspets,
  torus,
  twistings,
} from '../src/rootdata/index.js';
import { identity, integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';

function simple(form: RootDatumCoset): readonly number[] {
  return form.phi.slice(0, form.W.semisimpleRank);
}

// Native examples, Chevie.jl a0a6890 src/Cosets.jl:505–546. Convert the
// displayed diagram frames to zero-based forward images, retaining both 3-cycles.
const d4 = [
  [0, 1, 2, 3],
  [0, 3, 2, 1],
  [1, 0, 2, 3],
  [1, 3, 2, 0],
  [3, 1, 2, 0],
  [3, 0, 2, 1],
] as const;
const a3pair = [
  [0, 1, 2, 3, 4, 5],
  [0, 1, 2, 5, 4, 3],
  [2, 1, 0, 3, 4, 5],
  [2, 1, 0, 5, 4, 3],
  [3, 4, 5, 0, 1, 2],
  [3, 4, 5, 2, 1, 0],
  [5, 4, 3, 0, 1, 2],
  [5, 4, 3, 2, 1, 0],
] as const;

it('retains all six pinned D4 orientations, but only the two integral SO8 actions', () => {
  const W = coxgroup('D', 4),
    forms = twistings(W);
  expect(forms.map(simple)).toEqual(d4);
  expect(forms.map((f) => f.order)).toEqual([1, 2, 2, 3, 2, 3]);
  expect([...diagramTwistings(W).entries()].map((e) => e.label)).toEqual([
    '()',
    '(1,3)',
    '(0,1)',
    '(0,1,3)',
    '(0,3)',
    '(0,3,1)',
  ]);
  expect(forms[3].frobeniusRoot(0)).toBe(3);
  expect(forms[3].power(-1).F).toEqual(forms[5].F);
  expect(forms.map((f) => f.F)).toEqual(d4.map((p) => p.map((i) => identity(4)[i])));
  const S = rootdatum('spin', 8);
  expect(twistings(S).map(simple)).toEqual(d4);
  const O = rootdatum('so', 8),
    so = twistings(O),
    signs = identity(4);
  signs[0][0] = -1;
  expect(so.map(simple)).toEqual([d4[0], d4[2]]);
  expect(so[1].F).toEqual(signs);
  expect(so[1].F).toEqual(rootdatum('so-', 8).F);
  expect(() => diagramTwistings(O).permutationIndex(d4[3])).toThrow(RangeError);
  // The three intermediate quotients stabilize different order-two
  // subgroups of the D4 center, indexed by the three end weights.
  for (const end of [0, 1, 3]) {
    expect(twistings(intermediateGroup(W, end)).map(simple)).toEqual(
      d4.filter((p) => p[end] === end),
    );
  }
});

it('orders all eight pinned A3 pair automorphisms, including distinct return orientations', async () => {
  const A = coxgroup('A', 3),
    W = A.product(A),
    all = twistings(W),
    axis = diagramTwistings(W);
  expect(all.map(simple)).toEqual(a3pair);
  expect(all.map((f) => f.order)).toEqual([1, 2, 2, 2, 2, 4, 4, 2]);
  expect(Object.isFrozen(all)).toBe(true);
  expect(axis.size).toBe(8n);
  expect(new Set([...axis.entries()].map((e) => e.label)).size).toBe(8);
  for (const [i, f] of all.entries()) {
    const e = axis.entry(i);
    expect(e.index).toBe(BigInt(i));
    expect(e.permutation).toEqual(a3pair[i]);
    expect(e.coset.F).toEqual(f.F);
    expect(e.order).toBe(f.orderBigInt);
    expect(axis.indexOf(f.F)).toBe(BigInt(i));
    expect(axis.indexOf(f)).toBe(BigInt(i));
    expect(axis.permutationIndex(e.permutation)).toBe(BigInt(i));
    expect(Object.isFrozen(e.permutation)).toBe(true);
    expect(Object.isFrozen(e)).toBe(true);
  }
  expect(axis.indexOf(all[5].power(2))).toBe(3n);
  // A fixed full subsystem has one form below each of the distinct parents.
  const sub = await rationalTwistings(all[5], W);
  expect(sub.size).toBe(1n);
  expect(sub.entry(0).subcoset.F).toEqual(all[5].F);
});

it('detects simultaneous flips in a coupled A3 pair and rules out exchanging unequal isogenies', () => {
  const A = coxgroup('A', 3),
    glue = intermediateGroup(A.product(A), [0, 3]);
  // Coweight glue is the diagonal subgroup of Z/4 x Z/4. A diagram
  // reversal negates one coordinate, so only simultaneous flips survive.
  const expected = [a3pair[0], a3pair[3], a3pair[4], a3pair[7]];
  expect(twistings(glue).map(simple)).toEqual(expected);
  expect(twistings(glue.dual()).map(simple)).toEqual(expected);
  expect(twistings(A.product(A.dual())).map(simple)).toEqual(a3pair.slice(0, 4));
  // Change the full integral lattice basis, then interleave the generators.
  const b = identity(6),
    frame = [3, 0, 1, 4, 5, 2];
  b[1][4] = 17;
  b[4][5] = -3;
  const inv = integerInverse(b),
    paired = transpose(inv);
  const W = new RootDatum(
    multiply(
      frame.map((i) => glue.simpleroots[i]),
      b,
    ),
    multiply(
      frame.map((i) => glue.simplecoroots[i]),
      paired,
    ),
  );
  const catalog = diagramTwistings(W);
  expect(catalog.size).toBe(4n);
  const transported = expected.map((p) => frame.map((i) => frame.indexOf(p[i])));
  expect(new Set(twistings(W).map(simple))).toEqual(new Set(transported));
  for (const [i, f] of twistings(glue).entries()) {
    const index = catalog.permutationIndex(transported[i]);
    const moved = catalog.entry(index).coset;
    expect(moved.F).toEqual(multiply(multiply(inv, f.F), b));
    expect(moved.W).toBe(W);
    expect(W.simplecoroots.map((y) => moved.actCocharacter(y))).toEqual(
      transported[i].map((j) => W.simplecoroots[j]),
    );
  }
});

it('fixes the central subspace pointwise and recognizes only the full based action', () => {
  for (const n of [0, 3]) {
    const T = torus(n),
      axis = diagramTwistings(T);
    expect(twistings(T).map((f) => f.F)).toEqual([identity(n)]);
    expect(axis.indexOf(identity(n))).toBe(0n);
    expect(axis.permutationIndex([])).toBe(0n);
  }
  // The fixed-center reversal on GL3 would send e1 to (2,2,-1)/3.
  // Unitary pullback is integral because it also negates the center.
  expect(twistings(rootdatum('gl', 3))).toHaveLength(1);
  const W = coxgroup('A', 2).product(torus(1)),
    axis = diagramTwistings(W);
  const m = [
      [0, 1, 0],
      [1, 0, 0],
      [0, 0, -1],
    ],
    other = spets(W, m);
  expect(simple(other)).toEqual(axis.entry(1).permutation);
  expect(() => axis.indexOf(other)).toThrow(RangeError);
  expect(() => axis.indexOf(m)).toThrow(RangeError);
  expect(() => axis.indexOf(W.reflectionMatrices[0])).toThrow(RangeError);
  expect(() => axis.indexOf(rootdatum('u', 3))).toThrow(RangeError);
  expect(
    axis.indexOf([
      [0, 1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ]),
  ).toBe(1n);
});

it('uses the oriented Cartan diagram and covers the exceptional and small-rank coincidences', () => {
  for (const W of [
    rootdatum('E7'),
    rootdatum('E8'),
    rootdatum('F4'),
    rootdatum('G2'),
    coxgroup('B', 2),
    coxgroup('C', 3),
  ]) {
    expect(twistings(W).map((f) => f.order)).toEqual([1]);
  }
  expect(twistings(rootdatum('E6'))[1].F).toEqual(rootdatum('2E6').F);
  expect(twistings(rootdatum('E6sc'))[1].F).toEqual(rootdatum('2E6sc').F);
  expect(twistings(coxgroup('D', 2)).map(simple)).toEqual([
    [0, 1],
    [1, 0],
  ]);
  expect(twistings(coxgroup('D', 3)).map(simple)).toEqual([
    [0, 1, 2],
    [1, 0, 2],
  ]);
  expect(twistings(coxgroup('B', 2).product(coxgroup('C', 2))).map(simple)).toEqual([
    [0, 1, 2, 3],
    [3, 2, 1, 0],
  ]);
});

it('uses indexed access beyond safe counts and rejects out-of-domain and unbounded requests', () => {
  const n = 19,
    W = rootdatum(identity(n).map((r) => r.map((x) => 2 * x))),
    axis = diagramTwistings(W),
    last = axis.size - 1n,
    reverse = Array.from({ length: n }, (_, i) => n - 1 - i);
  expect(axis.size).toBe(121645100408832000n); // 19!
  expect(axis.entry(last).permutation).toEqual(reverse);
  expect(axis.permutationIndex(reverse)).toBe(last);
  expect(axis.indexOf(axis.entry(last).coset.F)).toBe(last);
  expect(() => twistings(W)).toThrow(/maximumForms/);
  expect(() => axis.entry(axis.size)).toThrow(RangeError);
  expect(() => axis.entry(Number(last))).toThrow(RangeError);
  expect(() => diagramTwistings(W, { maximumObjects: 2 })).toThrow(/maximumObjects/);
  expect(() => diagramTwistings(W, { maximumOperations: 0 })).toThrow(/maximumOperations/);
  expect(() => diagramTwistings(W, { maximumObjects: -1 })).toThrow(RangeError);
  const A = coxgroup('A', 2);
  expect(() => twistings(subspets(A, [0]).W)).toThrow(/proper|embedded/);
  expect(() => twistings(spets(A) as unknown as RootDatum)).toThrow(RangeError);
  expect(() => diagramTwistings(A).permutationIndex([0, 0])).toThrow(RangeError);
  expect(() => diagramTwistings(A).permutationIndex(Array<number>(2))).toThrow(RangeError);
  expect(() => diagramTwistings(A).indexOf([[1]])).toThrow(RangeError);
  const missingRows = new Array<number[]>(A.rank);
  expect(() => diagramTwistings(A).indexOf(missingRows)).toThrow(RangeError);
  expect(() => new RootDatumCoset(A, missingRows)).toThrow(RangeError);
  expect(() => spets(A, missingRows)).toThrow(RangeError);
  expect(() => diagramTwistings(A).toArray(1)).toThrow(/maximumForms/);
});

it('retains the native filtered order on diagonally identified D4 centers', () => {
  const D = coxgroup('D', 4),
    pair = D.product(D),
    H = intermediateGroup(pair, [0, 4], [1, 5]);
  // S3 acts faithfully on the three nonzero center classes. Preserving
  // the diagonal in their product forces the same action on both sides.
  const full = diagramTwistings(pair),
    axis = diagramTwistings(H);
  expect(full.size).toBe(72n);
  expect(axis.size).toBe(12n);
  expect(axis.computation.latticeObjects).toBe(6);
  const expected = [...full.entries()].filter((e) => {
    const p = e.permutation;
    return p.slice(0, 4).every((x, i) => x % 4 === p[i + 4] % 4);
  });
  expect([...axis.entries()].map((e) => e.label)).toEqual(expected.map((e) => e.label));
  for (const [i, e] of expected.entries()) {
    expect(axis.permutationIndex(e.permutation)).toBe(BigInt(i));
    expect(axis.indexOf(axis.entry(i).coset)).toBe(BigInt(i));
  }
});

it('recognizes the 168 linear permutations of seven binary coweight columns', () => {
  const A = rootdatum(identity(7).map((row) => row.map((x) => 2 * x))),
    W = intermediateGroup(A, [0, 2, 4, 6], [1, 2, 5, 6], [3, 4, 5, 6]),
    axis = diagramTwistings(W);
  // The binary row code has the seven nonzero vectors of F2^3 as
  // columns. A coordinate permutation preserves it precisely when
  // induced by an invertible change of the three rows.
  const expected = new Set<string>();
  for (let a = 1; a <= 7; a++) {
    for (let b = 1; b <= 7; b++) {
      for (let c = 1; c <= 7; c++) {
        const images = [a, b, a ^ b, c, a ^ c, b ^ c, a ^ b ^ c];
        if (!images.includes(0)) {
          expected.add(images.map((x) => x - 1).join(','));
        }
      }
    }
  }
  expect(expected.size).toBe(168);
  expect(axis.size).toBe(168n);
  expect(axis.computation.latticeObjects).toBe(30);
  expect(new Set([...axis.entries()].map((e) => e.permutation.join(',')))).toEqual(expected);
  expect(() => diagramTwistings(W, { maximumObjects: 29 })).toThrow(/maximumObjects/);
});

it('certifies long component cycles above the standalone order-search bound with a fixed torus', () => {
  const W = rootdatum(identity(28).map((r) => r.map((x) => 2 * x))).product(torus(1)),
    axis = diagramTwistings(W);
  const permutation: number[] = [];
  for (const n of [2, 3, 5, 7, 11]) {
    const start = permutation.length;
    permutation.push(...Array.from({ length: n }, (_, i) => start + ((i + 1) % n)));
  }
  const e = axis.entry(axis.permutationIndex(permutation));
  expect(e.order).toBe(2310n);
  expect(e.coset.orderBigInt).toBe(2310n);
  expect(e.coset.power(2310).F).toEqual(identity(29));
  expect(axis.indexOf(e.coset.F)).toBe(e.index);
});
