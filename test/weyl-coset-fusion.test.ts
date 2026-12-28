import { expect, it } from 'vitest';
import {
  rootdatum,
  spets,
  subspets,
  torus,
  RootDatum,
  rationalTwistings,
} from '../src/rootdata/index.js';
import * as weyl from '../src/hecke/weyl/index.js';
import { identity, multiply, type Matrix } from '../src/algebra/Matrix.js';
import type { RootDatumCoset } from '../src/rootdata/index.js';
import { cosetConjugacyClasses } from './fixtures/CosetConjugacy.js';
import type { Word } from '../src/coxeter/Coxeter.js';

function action(coset: RootDatumCoset, word: Word): Matrix {
  let m = identity(coset.W.rank);
  for (const s of word) {
    m = multiply(m, coset.W.reflectionMatrices[s]);
  }
  return multiply(m, coset.F);
}
const swap = [1, 0, 2, 1];

it('fuses the exchanged A1 pair into S4 and retains signed preferred coefficients', async () => {
  // The exchange (13)(24) and its product with (12) have types 22 and 4.
  // Prefix a connected descent so that the written and normalized twists differ.
  const L = subspets(rootdatum('gl', 4), [0, 2], [0, ...swap]),
    map = await weyl.weylSubcosetFusion(L);
  expect(L.inputF).not.toEqual(L.F);
  expect(map.twistWord).toEqual(swap);
  expect(map.source.characters.coset).toBe(L);
  expect(map.target.characters.coset).toBe(L.parent);
  expect(map.embedding.subgroupIndex).toBe(6n);
  expect(map.images.map((i) => map.target.column(i).label)).toEqual(['22', '4']);
  expect([...map.source.rows()].map((r) => r.label)).toEqual(['11', '2']);
  expect([...map.target.rows()].map((r) => r.label)).toEqual(['1111', '211', '22', '31', '4']);
  expect(
    [...map.target.rows()].map((t) =>
      [...map.source.rows()].map((s) => map.inductionCoefficient(s.index, t.index)),
    ),
  ).toEqual([
    [1n, 0n],
    [-1n, 0n],
    [1n, 1n],
    [0n, -1n],
    [0n, 1n],
  ]);
  for (const c of map.source.columns()) {
    expect(action(L, c.word)).toEqual(action(L.parent, map.imageWord(c.word)));
    expect(map.preimages(map.image(c.index))).toEqual([c.index]);
    expect(map.restrictionValue(3, c.index)).toBe(-1n);
  }
  const trivial = 1;
  expect(
    [...map.target.columns()].map((c) => [c.label, map.inductionValue(trivial, c.index)]),
  ).toEqual([
    ['1111', 0n],
    ['211', 0n],
    ['22', 4n],
    ['31', 0n],
    ['4', 2n],
  ]);
});

it('matches the pinned split A1 x A1 to A3 induction table in native order', async () => {
  const map = await weyl.weylSubcosetFusion(subspets(rootdatum('sl', 4), [0, 2]));
  // Chevie.jl Chars.jl, induction_table example, rows of the target first.
  expect(
    [...map.target.rows()].map((t) =>
      [...map.source.rows()].map((s) => map.inductionCoefficient(s.index, t.index)),
    ),
  ).toEqual([
    [1n, 0n, 0n, 0n],
    [1n, 1n, 1n, 0n],
    [1n, 0n, 0n, 1n],
    [0n, 1n, 1n, 1n],
    [0n, 0n, 0n, 1n],
  ]);
  expect(map.images).toEqual(map.embedding.images);
});

it('certifies the full common lattice and rejects incompatible central twists and pairs', async () => {
  const G = rootdatum('gl', 3),
    target = await weyl.weylCosetTable(spets(G));
  const incompatible = await weyl.weylCosetTable(
    spets(
      torus(3),
      identity(3).map((r) => r.map((x) => -x)),
    ),
  );
  await expect(weyl.weylCosetFusion(incompatible, target)).rejects.toThrow(/Weyl|Frobenius/);
  const small = await weyl.weylCosetTable(spets(torus(2)));
  await expect(weyl.weylCosetFusion(small, target)).rejects.toThrow(/rank/);
  const parent = await weyl.weylCosetTable(spets(new RootDatum([[1, 0]], [[2, 0]]))),
    wrong = await weyl.weylCosetTable(spets(new RootDatum([[1, 0]], [[2, 1]])));
  await expect(weyl.weylCosetFusion(wrong, parent)).rejects.toThrow(/paired/);
  const inversion = await weyl.weylCosetTable(
    spets(torus(2), [
      [1, 0],
      [0, -1],
    ]),
  );
  await expect(weyl.weylCosetFusion(inversion, parent)).rejects.toThrow(/central|lattice/);
});

it('commutes with all actual power targets of a moved unitary Levi', async () => {
  const parent = rootdatum('u', 5),
    T = await rationalTwistings(parent, [0, 1]),
    L = T.entry(1).subcoset,
    map = await weyl.weylSubcosetFusion(L);
  for (const k of [-1n, 0n, 2n, 3n, 2n ** 65n + 1n]) {
    const power = await map.power(k);
    for (const c of map.source.columns()) {
      const a = await map.source.power(c.index, k),
        b = await map.target.power(map.image(c.index), k);
      expect(power.source).toBe(a.table);
      expect(power.target).toBe(b.table);
      expect(power.image(a.index)).toBe(b.index);
    }
  }
});

it('compares every image to small independent semidirect conjugacy orbits', async () => {
  const triality = rootdatum('3D4'),
    f4 = spets(rootdatum('F4'));
  for (const [parent, roots] of [
    [triality, [2]],
    [f4, [0, 1, 8, 15]],
    [rootdatum('u', 4), [0]],
    [rootdatum('2D', 4), [0, 1, 2]],
  ] as const) {
    const catalog = await rationalTwistings(parent, roots),
      target = await weyl.weylCosetTable(parent),
      classes = cosetConjugacyClasses(target),
      positions = new Map(parent.W.roots.map((r, i) => [r.join(','), i]));
    expect(catalog.size).toBeGreaterThan(0n);
    for (const L of catalog.forms()) {
      const source = await weyl.weylCosetTable(L),
        map = await weyl.weylCosetFusion(source, target);
      expect(map.embedding.rootImages).toEqual(L.rootInclusion);
      const mass = new Map<bigint, bigint>();
      for (const c of source.columns()) {
        const p = multiply(parent.W.roots, action(L, c.word)).map((r) =>
            positions.get(r.join(',')),
          ),
          image = map.image(c.index);
        expect(image).toBe(classes.get(p.join(',')));
        mass.set(image, (mass.get(image) ?? 0n) + c.classSize);
        expect(target.column(image).order).toBe(c.order);
        expect(target.column(image).centralizer % c.centralizer).toBe(0n);
      }
      for (const [index, n] of mass) {
        expect(n <= target.column(index).classSize).toBe(true);
      }
    }
  }
});
it('composes nested inclusions and rejects incompatible siblings with the same diagram', async () => {
  const G = spets(rootdatum('gl', 5)),
    H = subspets(G, [0, 2], swap),
    T = subspets(H, [], [0]),
    [A, B, C] = await Promise.all([G, H, T].map(weyl.weylCosetTable)),
    outer = await weyl.weylCosetFusion(B, A),
    inner = await weyl.weylCosetFusion(C, B),
    direct = await weyl.weylCosetFusion(C, A);
  expect(direct.image(0)).toBe(outer.image(inner.image(0)));
  expect(A.column(direct.image(0)).label).toBe('41');
  const forms = await rationalTwistings(G, [0]),
    first = await weyl.weylCosetTable(forms.entry(0).subcoset),
    next = await weyl.weylCosetTable(forms.entry(1).subcoset);
  expect(first.characters.diagram).toEqual(next.characters.diagram);
  await expect(weyl.weylCosetFusion(first, next)).rejects.toThrow(/lattice|Weyl/);
  expect((await weyl.weylCosetFusion(first, A)).image(0)).not.toBe(
    (await weyl.weylCosetFusion(next, A)).image(0),
  );
});
it('uses inverse words after a nonempty shift for a rebased full chamber', async () => {
  const G = rootdatum('u', 4),
    W = G.W,
    s = W.generators[0],
    base = [2, 0, 1].map((i) => s[i]),
    Y = new RootDatum(
      base.map((i) => W.roots[i]),
      base.map((i) => W.coroots[i]),
    ),
    source = await weyl.weylCosetTable(spets(Y, G.F)),
    target = await weyl.weylCosetTable(G),
    fusion = await weyl.weylCosetFusion(source, target);
  expect(fusion.twistWord.length).toBeGreaterThan(0);
  for (const c of source.columns()) {
    expect(action(source.characters.coset, c.word)).toEqual(action(G, fusion.imageWord(c.word)));
    expect(fusion.preimages(fusion.image(c.index), { maxSourceClasses: 0 })).toEqual([c.index]);
  }
});
it('bounds class sums separately, and treats a rank-zero coset as an axis of size one', async () => {
  const T = await weyl.weylSubcosetFusion(subspets(torus(0), []));
  expect(T.image([])).toBe(0n);
  expect(T.inductionValue([], [])).toBe(1n);
  const map = await weyl.weylSubcosetFusion(subspets(rootdatum('gl', 5), [0, 2], swap));
  expect(() => map.preimages(0, { maxSourceClasses: 1 })).toThrow(/maxSourceClasses/);
  expect(() => map.inductionCoefficient(0, 0, { maxSourceClasses: 1 })).toThrow(/maxClasses/);
  expect(() => map.imageWord(Array<number>(1))).toThrow(RangeError);
  expect(map.image([0])).toBe(map.image(0));
});
