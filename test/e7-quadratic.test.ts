import { expect, it } from 'vitest';
import {
  oddE7Catalog,
  q,
  CyclotomicHalfPolynomial as Value,
  type OddE7Column,
} from '../src/index.js';
import {
  quadraticSystem,
  quartet,
} from '../src/unipotent/class-functions/irreducible/e7/odd/QuadraticGreen.js';
import { frame } from '../src/unipotent/class-functions/irreducible/e7/Factors.js';

function catalog() {
  return oddE7Catalog({ form: 'regular', qMod12: 5 });
}
function column(type: string, label: string, twist: boolean = false) {
  const c = catalog().columns.find(
    (c) =>
      c.domain.type === type &&
      c.label === label + '+' &&
      (c.domain.centralizer.twistWord.length !== 0) === twist,
  );
  if (c === undefined) {
    throw new Error('Missing ' + type + ' ' + label);
  }
  return c;
}
function local(c: OddE7Column, word: number[] = []) {
  const system = quadraticSystem(c.domain, c.columns);
  expect(system).toBeDefined();
  return system!(word);
}
function almost(c: OddE7Column, index: number) {
  const r = catalog().characters.find((r) => r.domain.type === 'E7' && r.indices[0] === index - 1)!;
  const full = Array.from(r.expression(c).terms);
  const torus = Array.from(r.expression(c, { projection: 'uniform' }).terms);
  return full
    .reduce(
      (s, t) => s.add(t.coefficient),
      torus.reduce((s, t) => s.add(t.coefficient.scale(-1)), new Value([])),
    )
    .scale(2);
}

// The products below use the determinant relation on the four selected
// nodes. The complementary A1 can have either Jordan partition.
it('refines precisely the ten types in §5, with their embedded central quotients', () => {
  const marked = catalog().columns.filter((c) => c.quadratic !== undefined);
  expect([...new Set(marked.map((c) => c.domain.type))].sort()).toEqual(
    [
      'A1+D6',
      'A1+A3+A3',
      'A7',
      'A1+A1+A1+A3',
      'A1+A5',
      'A3+A3',
      'A1+A1+D4',
      'A1+A1+A3',
      'A1+A1+A1+A1+A1',
      'A1+A1+A1+A1',
    ].sort(),
  );
  for (const [type, count] of [
    ['A1+D6', 10],
    ['A1+A1+D4', 5],
    ['A1+A1+A3', 2],
    ['A1+A1+A1+A3', 4],
    ['A1+A5', 3],
    ['A3+A3', 4],
    ['A1+A3+A3', 9],
    ['A7', 5],
  ] as const) {
    const d = catalog().semisimple.find(
      (d) => d.type === type && d.centralizer.twistWord.length === 0 && quartet(d) !== undefined,
    )!;
    for (const sign of [1, -1]) {
      expect(
        marked.filter((c) => c.domain === d && c.quadratic === sign),
        type,
      ).toHaveLength(count);
    }
  }
}, 180000);

// The E6 odd involution theorem gives q^(2+n) times the compressed
// determinant Green functions. The local factor omits the common q².
it('recovers both relative signs on the D5 and E6 Levi sections and the A7 extension', () => {
  const d = column('A1+A1+A3', '22,2,2');
  expect(local(d)).toEqual(Value.of(q.mul(q.add(1))));
  expect(local(d, [1])).toEqual(Value.of(q.mul(q.sub(1))));
  const e = column('A1+A5', '222,2');
  const u = column('A1+A5', '222,2', true);
  for (const [c, x] of [
    [e, q],
    [u, q.mul(-1)],
  ] as const) {
    const flip = Number(c === u);
    const transposition = [[1], []][flip];
    const identity = [[], [1, 3, 1]][flip];
    const reverse = 1 - 2 * flip;
    expect(local(c, identity)).toEqual(
      Value.of(q.pow(3).mul(reverse).mul(x.add(1)).mul(x.pow(2).add(x).add(1))),
    );
    expect(local(c, transposition)).toEqual(
      Value.of(q.pow(3).mul(-reverse).mul(q.pow(3).mul(reverse).mul(-1).add(1))),
    );
  }
  const a = column('A7', '2222');
  const flags = [2, 3, 4].reduce((f, i) => f.mul(q.pow(i).sub(1).divExact(q.sub(1))), q.pow(6));
  expect(local(a)).toEqual(Value.of(flags));
  expect(local(a, [1, 3, 5])).toEqual(
    Value.of(q.pow(6).mul(q.sub(1)).mul(q.pow(2).sub(1)).mul(q.pow(3).sub(1))),
  );
}, 180000);

it('uses the return field on exchanged A₃ and the ordinary torus on a perpendicular A₁', () => {
  const pair = column('A3+A3', '22', true);
  const i = frame(pair.domain)[0].cycle[0][1];
  expect(local(pair)).toEqual(Value.of(q.pow(2).mul(q.pow(2).add(1))));
  expect(local(pair, [i])).toEqual(Value.of(q.pow(2).mul(q.pow(2).sub(1))));
  const extra = column('A1+A1+A1+A3', '22,11,2,2');
  expect(local(extra)).toEqual(Value.of(q.mul(q.add(1).pow(2))));
  expect(local(extra, [1])).toEqual(Value.of(q.mul(q.add(1)).mul(q.mul(-1).add(1))));
}, 180000);

// The two embeddings of B2 have interchanged coordinate and block
// reflections. On D6, 93 carries the coordinate-sign character of B3.
it('follows the actual Spin and vector Springer blocks through the fork', () => {
  const h = column('A1+A1+D4', '53,2,2');
  const v = column('A1+A1+D4', '53,2', true);
  const s = column('A1+D6', '93,2');
  for (const c of [h, v, s]) {
    const d = c.domain;
    const K = quartet(d)!;
    const outside = frame(d)[0].cycle[0].filter((i) => !K.includes(i));
    expect(local(c)).toEqual(Value.of(q));
    for (const node of outside) {
      expect(local(c, [node])).toEqual(Value.of(q.mul(-1)));
    }
  }
  const x = column('A1+D6', '222222+,2');
  expect(local(x)).toEqual(
    Value.of(
      q
        .pow(6)
        .mul(q.add(1))
        .mul(q.pow(4).sub(1).divExact(q.sub(1)))
        .mul(q.pow(6).sub(1).divExact(q.sub(1))),
    ),
  );
}, 180000);

// Geck's Coxeter sum, §3. The D4 part has coefficients
// −q², q³, −q⁴, q⁵ at 61,64,68,70. Only the last survives here.
it('fixes the quadratic origin on both Coxeter fibres by the Hecke sum', () => {
  const marked = catalog().columns.filter((c) => c.coxeter !== undefined);
  expect(marked).toHaveLength(8);
  for (const c of marked) {
    for (const slot of [61, 64, 68]) {
      expect(almost(c, slot).isZero).toBe(true);
    }
    expect(almost(c, 70)).toEqual(new Value([(-1) ** c.coxeter!], 2));
  }
}, 180000);

// Inverting the induction matrix in the ambient E7 gives the trivial
// average on the compressed blocks for row 70 after the two signs cancel.
// An inactive A1 contributes its trivial character on both partitions.
it('pairs the full signed induction with every relative block-permutation return', () => {
  const seen = new Set<string>();
  for (const c of catalog().columns) {
    if (c.quadratic === undefined || c.domain.type.includes('D') || c.coxeter !== undefined) {
      continue;
    }
    const K = quartet(c.domain)!;
    let exponent = 2,
      parity = 0;
    for (const [i, a] of K.entries()) {
      for (const b of K.slice(i + 1)) {
        if (c.domain.centralizer.phi[a] > c.domain.centralizer.phi[b]) {
          parity++;
        }
      }
    }
    for (const [i, f] of frame(c.domain).entries()) {
      if (!K.includes(f.cycle[0][0])) {
        continue;
      }
      const name = f.model.classLabels[c.columns[i]];
      exponent += Array.from(name).reduce((s, t, k) => s + (k * Number(t)) / 2, 0) * f.cycle.length;
    }
    seen.add(c.domain.type);
    expect(almost(c, 70), c.domain.id + ' ' + c.label).toEqual(
      new Value([c.quadratic * (-1) ** parity], exponent),
    );
  }
  expect(seen.size).toBe(8);
}, 180000);

it('transports the normalized 93 sign row from the D₆ block', () => {
  const c = column('A1+D6', '93,2');
  // Coordinate sign times Bonnafé's block sign is the determinant
  // (row 63), not the bare coordinate character (row 61).
  expect(almost(c, 63)).toEqual(Value.of(q.pow(3)));
  expect(almost(c, 61).isZero).toBe(true);
  expect(almost(c, 70).isZero).toBe(true);
}, 180000);
