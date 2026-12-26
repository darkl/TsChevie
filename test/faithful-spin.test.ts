import { expect, it } from 'vitest';
import * as api from '../src/index.js';

const r = (x: number, n: number): api.Rational => new api.Rational(x, n);
const negPair = [r(-1, 8), r(-1, 4)];
const twoTriples = [-1, -1, -1, 3, 3, 3].map((x) => r(x, 8));

it('retains the B2 lattice character, its kernel sign and each rational Green column', () => {
  const G = api.rootdatum('spin', 5);
  const row = api.faithfulSpinCharacter(G, 3, { logarithm: negPair });
  expect(row.kind).toBe('individual');
  expect(row.constituentCount).toBe(1);
  expect(row.terms).toHaveLength(1);
  const [term] = row.terms;
  expect(term.character).toEqual([-1n, 1n]);
  expect(term.torus.twistWord).toEqual([0]);
  expect(term.coefficient.toString()).toBe('-1');
  expect(row.kernel.evaluate(term.character)).toEqual(r(1, 2));
  expect(row.unipotent.values.map((p) => p.toRationalPolynomial().toString())).toEqual([
    'q^4 - 1',
    '-q - 1',
    'q - 1',
    'q^2 - 1',
    'q^2 - 1',
    '-1',
    '-1',
  ]);
  for (const element of [api.ss(G, [0, 0]), row.kernel]) {
    const mixed = api.mixedClasses(api.rationalSemisimpleClasses(G, element, 3));
    let sign = 1;
    if (element.equals(row.kernel)) {
      sign = -1;
    }
    for (const cl of mixed.classes) {
      const i = row.unipotent.columnNames.indexOf(cl.representative.name);
      expect(row.mixedValue(mixed, cl)).toEqual(row.unipotent.values[i].scale(sign));
    }
  }
});

it('cancels the faithful degree-80 row on the mixed Spin5(3) lifts and on a nonempty torus intersection', () => {
  const G = api.rootdatum('spin', 5);
  const row = api.faithfulSpinCharacter(G, 3, { logarithm: negPair });
  // The connected centralizer is Spin4 = SL2 x SL2. Both factors are regular.
  const mixed = api.mixedClasses(api.rationalSemisimpleClasses(G, api.ss(G, [0, r(1, 2)]), 3));
  const regular = mixed.classes.filter(
    (c) => c.representative.name.startsWith('2(') && c.representative.name.includes(',2('),
  );
  expect(regular).toHaveLength(4);
  const sizes = api.greenTable(mixed.unipotentClasses, { exact: true, fieldSize: 3 }).cardClass;
  for (const c of regular) {
    expect(24n ** 2n / sizes[c.index].evaluate(3).toBigInt()).toBe(36n);
    expect(row.mixedValue(mixed, c).isZero).toBe(true);
  }
  // The order-four semisimple part does meet the torus. Its two phases cancel.
  const power = api.mixedClasses(
    api.rationalSemisimpleClasses(G, api.ss(G, [r(1, 4), r(1, 2)]), 3),
  );
  const [term] = row.terms;
  const value = api.deligneLusztigMixedValue(power, term.torus, 1, { character: term.character });
  expect(value.terms.map((t) => t.theta.mul(t.theta).toBigInt())).toEqual([-1n, -1n]);
  expect(row.mixedValue(power, 1).isZero).toBe(true);
});

it('uses the actual half-spin lattice for rationality and the negating component', () => {
  const h0 = api.rootdatum('halfspin', 12);
  const flip = [1, 0, 2, 3, 4, 5];
  const h1 = new api.RootDatum(
    flip.map((i) => h0.simpleroots[i]),
    flip.map((i) => h0.simplecoroots[i]),
  );
  const flipped = [twoTriples[0].neg(), ...twoTriples.slice(1)];
  for (const [group, logarithm, bad] of [
    [h0, twoTriples, flipped],
    [h1, flipped, twoTriples],
  ] as const) {
    expect(() => api.faithfulSpinCharacter(group, 5, { logarithm: bad })).toThrow(/lattice/);
    const row = api.faithfulSpinCharacter(group, 5, { logarithm });
    expect([row.kind, row.componentOrder, row.constituentCount]).toEqual(['individual', 1, 1]);
    expect(row.terms.every((t) => row.kernel.evaluate(t.character).equals(r(1, 2)))).toBe(true);
    expect(row.terms).toHaveLength(9);
  }
  const spin = api.rootdatum('spin', 12);
  const projection = api.faithfulSpinCharacter(spin, 5, { logarithm: twoTriples });
  expect([projection.kind, projection.componentOrder, projection.constituentCount]).toEqual([
    'sum',
    2,
    2,
  ]);
  const moving = api.faithfulSpinCharacter(spin, 5, {
    logarithm: twoTriples,
    partitions: [[3], [2, 1]],
  });
  expect([moving.kind, moving.componentOrder, moving.constituentCount]).toEqual([
    'individual',
    2,
    1,
  ]);
});

it('keeps the full multiplier and second central direction on GSpin extensions', () => {
  const odd = api.faithfulSpinCharacter(api.rootdatum('gpin', 5), 3, {
    logarithm: [r(1, 2), r(1, 8), 0],
  });
  expect(odd.terms[0].character).toEqual([1n, 1n, 0n]);
  expect(odd.unipotent.values[0].toRationalPolynomial().toString()).toBe('q^4 - 1');
  const single = api.faithfulSpinCharacter(api.rootdatum('gspin', 8), 3, {
    logarithm: [r(1, 2), 0, 0, 0, 0],
  });
  const double = api.faithfulSpinCharacter(api.rootdatum('gpin', 8), 3, {
    logarithm: [r(1, 2), r(1, 2), 0, 0, 0, 0],
  });
  expect(single.kind).toBe('individual');
  expect(double.terms[0].character).toEqual([1n, 1n, 0n, 0n, 0n, 0n]);
  expect(single.unipotent.values[0]).toEqual(double.unipotent.values[0]);
  const spin = api.faithfulSpinCharacter(api.rootdatum('spin', 8), 3, {
    logarithm: Array<api.Rational>(4).fill(r(-1, 4)),
  });
  expect(spin.kind).toBe('sum');
  expect(spin.unipotent.values[0]).toEqual(single.unipotent.values[0]);
});

it('rejects the wrong Witt form, wrong isogeny, nonfaithful sign, exceptional pairs and malformed labels', () => {
  const G = api.rootdatum('spin', 5);
  expect(() =>
    api.faithfulSpinCharacter(api.rootdatum('spin', 8), 3, {
      logarithm: [...negPair, r(-1, 4), r(-1, 4)],
    }),
  ).toThrow(/Witt/);
  expect(() =>
    api.faithfulSpinCharacter(api.rootdatum('so', 5), 3, { logarithm: negPair }),
  ).toThrow(/Spin/);
  expect(() => api.faithfulSpinCharacter(G, 4, { logarithm: negPair })).toThrow(/odd/);
  expect(() => api.faithfulSpinCharacter(G, 3, { logarithm: [0, r(1, 2)] })).toThrow(
    /exceptional/i,
  );
  expect(() =>
    api.faithfulSpinCharacter(api.rootdatum('gpin', 5), 3, { logarithm: [0, r(1, 8), 0] }),
  ).toThrow(/nonsquare/);
  expect(() =>
    api.faithfulSpinCharacter(G, 3, { logarithm: negPair, partitions: [[2], [1]] }),
  ).toThrow(/partition/);
});

it('uses the connected Weyl normalizers and distinguishes a proper projection on exceptional spaces', () => {
  // Spin9: two exchanged C2 factors at c,-c. Each word places the
  // chosen rational C2 cycle class on the return arrow.
  const G = api.rootdatum('spin', 9);
  const logarithm = [0, 0, r(1, 2), r(1, 2)];
  const swap = [2, 1, 3, 2];
  const words = [[], [0], [0, 1, 0, 1], [1], [0, 1]];
  const z = [8n, 4n, 8n, 4n, 4n];
  const tori = (values: readonly bigint[]): readonly api.SpinTorusData[] =>
    words.map((word, i) => ({
      word: [...word, ...swap],
      normalizerOrder: z[i],
      multiplicities: [values[i]],
    }));
  const trivial = tori([1n, 1n, 1n, 1n, 1n]);
  const sum = api.faithfulSpinCharacter(G, 3, { logarithm, tori: trivial });
  expect([sum.kind, sum.rankSign, sum.componentOrder, sum.constituentCount]).toEqual([
    'sum',
    1,
    2,
    2,
  ]);
  expect(sum.orbitNorm.toString()).toBe('1');
  expect(sum.degree.toJSON()).toEqual(sum.unipotent.values[0].toRationalPolynomial().toJSON());
  expect(sum.constituentDegree.evaluate(3).toBigInt()).toBe(2912n);
  expect(sum.terms.map((t) => String(t.coefficient))).toEqual(['1/8', '1/4', '1/8', '1/4', '1/4']);
  expect(sum.unipotent.values[0].toRationalPolynomial().toJSON()).toEqual(
    api.q.pow(2).sub(1).mul(api.q.pow(6).sub(1)).toJSON(),
  );
  // Cuspidal C2 has principal norm 3/4, even before ordering the two constituents.
  const cusp = tori([0n, 0n, -2n, 0n, 1n]);
  const projected = api.faithfulSpinCharacter(G, 3, { logarithm, tori: cusp });
  expect([projected.kind, projected.constituentCount, String(projected.orbitNorm)]).toEqual([
    'projection',
    2,
    '3/4',
  ]);
  expect(projected.degree.toJSON()).toEqual(
    projected.unipotent.values[0].toRationalPolynomial().toJSON(),
  );
  expect(projected.terms.map((t) => String(t.coefficient))).toEqual(['-1/4', '1/4']);
  expect(() => api.faithfulSpinCharacter(G, 3, { logarithm, tori: cusp.slice(1) })).toThrow(/mass/);
});

it('keeps the unitary sign and negation on a genuine extension-field return', () => {
  const G = api.rootdatum('spin', 5);
  const logarithm = [r(-1, 8), r(-1, 8)];
  const trivial = api.faithfulSpinCharacter(G, 3, { logarithm });
  const steinberg = api.faithfulSpinCharacter(G, 3, { logarithm, partitions: [[1, 1]] });
  expect(trivial.terms.map((t) => String(t.coefficient))).toEqual(['-1/2', '-1/2']);
  expect(steinberg.terms.map((t) => String(t.coefficient))).toEqual(['1/2', '-1/2']);
  expect(steinberg.unipotent.values[0]).toEqual(trivial.unipotent.values[0].shift(1));
  const extension = api.faithfulSpinCharacter(G, 3, { logarithm: [r(1, 10), r(1, 5)] });
  expect(extension.terms).toHaveLength(1);
  expect(extension.terms[0].character).toEqual([-1n, 1n]);
  expect(extension.unipotent.values[0].toRationalPolynomial().toJSON()).toEqual(
    api.q.pow(2).sub(1).pow(2).toJSON(),
  );
});

it('supports the nonsplit central action and detects the half-spin stabilizer when it survives', () => {
  const extra = api.faithfulSpinCharacter(api.rootdatum('gpin-', 8), 3, {
    logarithm: [r(1, 2), r(1, 8), r(1, 8), 0, 0, 0],
  });
  expect(extra.terms[0].character).toEqual([1n, -2n, 1n, 0n, 0n, 0n]);
  const standard = api.faithfulSpinCharacter(api.rootdatum('gspin-', 8), 3, {
    logarithm: [r(1, 2), r(1, 8), 0, 0, 0],
  });
  expect(standard.unipotent.values[0]).toEqual(extra.unipotent.values[0]);
  const h = api.faithfulSpinCharacter(api.rootdatum('halfspin', 8), 3, {
    logarithm: Array<api.Rational>(4).fill(r(-1, 4)),
  });
  expect([h.kind, h.constituentCount]).toEqual(['sum', 2]);
});

it('constructs a high-rank regular label without enumerating the ambient Weyl group', () => {
  const G = api.rootdatum('spin', 41);
  const logarithm = Array.from({ length: 20 }, (_, i) => r(2 * i + 1, 104));
  const row = api.faithfulSpinCharacter(G, 53, { logarithm });
  expect(row.kind).toBe('individual');
  expect(row.terms).toHaveLength(1);
  expect(row.terms[0].torus.twistWord).toEqual([]);
  expect(row.terms[0].character).toEqual(Array<bigint>(20).fill(-1n));
  let degree = api.LaurentPolynomial.of(1);
  for (let k = 1; k <= 20; k++) {
    degree = degree.mul(
      api.q
        .pow(2 * k)
        .sub(1)
        .divExact(api.q.sub(1)),
    );
  }
  expect(row.degree.toJSON()).toEqual(degree.toJSON());
});

it('reproduces all twenty zeros outside the fourteen central translates of Spin5(3)', () => {
  const G = api.rootdatum('spin', 5);
  const row = api.faithfulSpinCharacter(G, 3, { logarithm: negPair });
  const catalog = api.semisimpleClasses(G, 3);
  const values: api.CyclotomicHalfPolynomial[] = [];
  for (const entry of catalog.classes) {
    if (entry.element.order === 1n || entry.element.equals(row.kernel)) {
      continue;
    }
    const mixed = api.mixedClasses(
      catalog.geometricClasses[entry.geometricIndex],
      entry.rationalClass,
    );
    for (const c of mixed.classes) {
      values.push(row.mixedValue(mixed, c));
    }
  }
  expect(values).toHaveLength(20);
  expect(values.every((p) => p.isZero)).toBe(true);
});

it('retains both component transports on half-spin mixed classes without rational Spin lifts', () => {
  const H = api.rootdatum('halfspin', 8);
  const row = api.faithfulSpinCharacter(H, 3, { logarithm: Array<api.Rational>(4).fill(r(-1, 4)) });
  // (q-1)y is outside the coroot lattice for both split-torus points.
  // On regular A3 the two transports both give 1. The point-phase
  // sums for 1111,211,22,31,4 are (-2,0,0,1,1) and their negatives.
  for (const [i, sign] of [
    [0, 1],
    [1, -1],
  ] as const) {
    const e = Array.from({ length: 4 }, (_, j) => Number(i === j));
    expect(H.corootLattice.contains(e)).toBe(false);
    const point = api.ss(
      H,
      e.map((x) => r(x, 2)),
    );
    const splitting = api.rationalSemisimpleClasses(H, point, 3);
    expect(splitting.centralizer.componentGroupOrder).toBe(2n);
    for (const name of ['4(11)', '4(2)']) {
      expect(row.connectedValue(splitting, 0, name).toRationalPolynomial().toString()).toBe(
        String(sign),
      );
    }
    expect(() => row.connectedValue(splitting, 0, '4')).toThrow(/exact connected/);
  }
});

it('includes the rank-one and D2/D3 boundary root data with their native Green dispatch', () => {
  const rankOne = api.faithfulSpinCharacter(api.rootdatum('spin', 3), 3, { logarithm: [r(-1, 8)] });
  expect(rankOne.unipotent.values.map((x) => x.toRationalPolynomial().toString())).toEqual([
    'q - 1',
    '-1',
    '-1',
  ]);
  for (const n of [2, 3]) {
    const row = api.faithfulSpinCharacter(api.rootdatum('spin', 2 * n), 3, {
      logarithm: Array<api.Rational>(n).fill(r(-1, 4)),
    });
    expect(row.constituentCount).toBe(1 + Number(n === 2));
    const degree = Array.from({ length: n - 1 }, (_, i) => i + 1).reduce(
      (p, k) => p.mul(api.q.pow(k).add(1)),
      api.LaurentPolynomial.of(1),
    );
    expect(row.unipotent.values[0].toRationalPolynomial().toJSON()).toEqual(degree.toJSON());
  }
});

it('keeps distinct half-spin lifts of the same adjoint dual point on a nonlifting class', () => {
  const H = api.rootdatum('halfspin', 8);
  const point = api.ss(H, [0, r(1, 4), 0, 0]);
  const mixed = api.mixedClasses(api.rationalSemisimpleClasses(H, point, 5));
  expect(H.corootLattice.contains([0, 1, 0, 0])).toBe(false);
  const rows = [0, 1].map((k) =>
    api.faithfulSpinCharacter(H, 5, { logarithm: [8 * k - 1, -1, -1, -1].map((x) => r(x, 8)) }),
  );
  expect(rows.map((c) => c.kind)).toEqual(['individual', 'individual']);
  expect(rows[0].unipotent.values).toEqual(rows[1].unipotent.values);
  // This A3 semisimple value counts 2-spaces in dimension 4.
  const planes = api.q
    .pow(4)
    .sub(1)
    .mul(api.q.pow(3).sub(1))
    .divExact(api.q.pow(2).sub(1).mul(api.q.sub(1)));
  expect(rows[0].mixedValue(mixed).toRationalPolynomial().toJSON()).toEqual(planes.toJSON());
  for (const c of mixed.classes) {
    // Translating v by e_1 pairs with (qE−1)y outside the coroot lattice.
    expect(rows[1].mixedValue(mixed, c)).toEqual(rows[0].mixedValue(mixed, c).scale(-1));
  }
});

it('averages only the selected member of a two-label orbit and checks the supplied principal data', () => {
  const G = api.rootdatum('spin', 9);
  const logarithm = [-1, -1, 3, 3].map((x) => r(x, 8));
  const automatic = api.faithfulSpinCharacter(G, 5, { logarithm, partitions: [[2], [1, 1]] });
  const tori = [[], [1], [3], [1, 3]].map((word) => ({
    word,
    normalizerOrder: 4n,
    multiplicities: [
      (-1n) ** BigInt(Number(word.includes(3))),
      (-1n) ** BigInt(Number(word.includes(1))),
    ],
  }));
  const marked = api.faithfulSpinCharacter(G, 5, { logarithm, tori });
  expect([marked.kind, marked.componentOrder, marked.orbitSize, String(marked.orbitNorm)]).toEqual([
    'individual',
    2,
    2,
    '2',
  ]);
  expect(marked.terms.map((t) => String(t.coefficient))).toEqual(['1/4', '1/4', '-1/4', '-1/4']);
  expect(marked.unipotent.values).toEqual(automatic.unipotent.values);
  // Both errors leave the mass and orbit-sum norm unchanged.
  const repeated = tori.with(1, { ...tori[1], word: [1, 1] });
  expect(() => api.faithfulSpinCharacter(G, 5, { logarithm, tori: repeated })).toThrow(/repeated/i);
  const invalid = tori.with(1, { ...tori[1], multiplicities: [2n, -2n] });
  expect(() => api.faithfulSpinCharacter(G, 5, { logarithm, tori: invalid })).toThrow(
    /member norm/,
  );
});
