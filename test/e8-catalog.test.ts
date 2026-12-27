import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import {
  evenE8Catalog,
  evenE8FromInverse,
  type EvenE8Character,
  type EvenE8Class,
  q,
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber as Cyc,
  Rational,
  type RationalLaurentPolynomial as Fraction,
} from '../src/index.js';

import { cubic } from '../src/unipotent/class-functions/irreducible/e8/Cubic.js';
import { fourier } from '../src/unipotent/class-functions/irreducible/e8/Fourier.js';
import {
  cubicPositions,
  planes,
  planeType,
} from '../src/unipotent/class-functions/irreducible/e8/Planes.js';

const width = 696729600;
function scaled(p: Fraction, d: number = width) {
  return p.numerator.mul(d).divExact(p.denominator);
}
function hash(data: string[]) {
  return createHash('sha256').update(data.sort().join('|')).digest('hex');
}

// Number of rational types for each embedded base in Lübeck's SemisimpleClassInfo_E8.
const geometry = {
  '1': 1,
  '3': 1,
  '5': 1,
  '8': 1,
  '10': 2,
  '11': 2,
  '12': 2,
  '14': 2,
  '15': 2,
  '17': 3,
  '18': 2,
  '21': 2,
  '22': 2,
  '23': 2,
  '27': 6,
  '28': 4,
  '29': 4,
  '30': 4,
  '31': 4,
  '32': 5,
  '34': 4,
  '36': 4,
  '37': 5,
  '38': 9,
  '39': 5,
  '40': 6,
  '44': 10,
  '45': 6,
  '46': 12,
  '47': 12,
  '48': 10,
  '50': 12,
  '51': 10,
  '52': 10,
  '54': 14,
  '55': 20,
  '56': 20,
  '57': 20,
  '58': 27,
  '59': 25,
  '61': 22,
  '62': 50,
  '63': 36,
  '64': 65,
  '65': 50,
  '66': 60,
  '67': 112,
};
it('counts open orbits, component fibres and all ordinary labels over each field branch', () => {
  for (const qMod15 of [2, 4, 1, 8] as const) {
    const a = evenE8Catalog({ qMod15 });
    const records = new Map<number, number>();
    let ss = q.mul(0),
      k = q.mul(0),
      count = k;
    for (const d of a.semisimple) {
      records.set(d.record, (records.get(d.record) ?? 0) + 1);
      ss = ss.add(scaled(d.multiplicity));
    }
    expect(Object.fromEntries(records)).toEqual(geometry);
    expect(ss).toEqual(q.pow(8).mul(width));
    for (const c of a.classes) {
      const m = scaled(c.domain.multiplicity);
      k = k.add(m);
      if (
        !c.classSize.numerator.mul(c.centralizerOrder).equals(a.order.mul(c.classSize.denominator))
      ) {
        throw new Error(c.domain.id + ' ' + c.label);
      }
    }
    for (const r of a.characters) {
      count = count.add(scaled(r.domain.multiplicity));
    }
    expect(count).toEqual(k);
    expect(k).toEqual(
      q
        .pow(8)
        .add(q.pow(7))
        .add(q.pow(6).mul(2))
        .add(q.pow(5).mul(3))
        .add(q.pow(4).mul(9))
        .add(q.pow(3).mul(14))
        .add(q.pow(2).mul(32))
        .add(q.mul(47))
        .add(70)
        .mul(width),
    );
    expect(a.characters.filter((r) => r.domain.record === 3)).toHaveLength(90);
  }
}, 300000);

// Lübeck, PhiDegreesAndMultiplicitiesE8_{2or8or32,4,16}mod60.
// Expand each cyclotomic polynomial over Z and aggregate equal degrees.
// Hash sorted pairs of ascending coefficients of 120*degree and |W|*count.
const branches = {
  2: 'c8c9f564f931c9826ab5d4e74d6fd350a44d640d7f17566ff3f318c47af54970',
  8: 'c8c9f564f931c9826ab5d4e74d6fd350a44d640d7f17566ff3f318c47af54970',
  4: 'c72a508f8566d6bf7951fb0a604aa13e522ba3b7d8dc638ff7ef670b1b3c42b9',
  1: '5267aba095a524bdb33a7b7e7bb31dca7b36f1d709b10ae147ce4211290a92e5',
};
function key(p: typeof q) {
  return Array.from({ length: p.degree + 1 }, (_, i) => p.coefficient(i)).join();
}
it('matches every published degree and multiplicity, including E82deg.g', () => {
  for (const qMod15 of [2, 4, 1, 8] as const) {
    const a = evenE8Catalog({ qMod15 }),
      pairs = new Map<string, typeof q>(),
      degrees: string[] = [];
    for (const r of a.characters) {
      const name = key(scaled(r.degree, 120));
      const m = scaled(r.domain.multiplicity);
      pairs.set(name, (pairs.get(name) ?? q.mul(0)).add(m));
      if (qMod15 === 2) {
        const n = Number(r.domain.multiplicity.evaluate(2).toBigInt());
        for (let j = 0; j < n; j++) {
          degrees.push(String(r.degree.evaluate(2).toBigInt()));
        }
      }
    }
    if (qMod15 === 2) {
      expect(degrees).toHaveLength(1156);
      expect(hash(degrees)).toBe(
        'bcb9e4d21c10c5fd816247cca04c9e1bce2388e695df3a21b4be0f023a0210d2',
      );
    }
    expect(hash([...pairs].map(([k, v]) => k + ';' + key(v)))).toBe(branches[qMod15]);
  }
}, 300000);

// Lübeck E82cl.g positions 147–1156. Retain pairs so equal orders
// cannot hide a move between two different centralizer weights.
it('recovers the remaining 1010 minimal-row entries with their centralizers', () => {
  const a = evenE8Catalog({ qMod15: 2 }),
    row = a.characters[67];
  const pairs: string[] = [];
  const groups = new Map<number, string[]>();
  // Positions 147–152 have unique centralizer orders in the whole file.
  const labelled = new Map([
    ['u0,111', [49593046835086105352601600n, 1936n]],
    ['u0,21', [5510338537231789483622400n, 1940n]],
    ['u0,3', [918389756205298247270400n, 1938n]],
    ['u1,111', [12498074455894917120n, -112n]],
    ['u1,21', [1388674939543879680n, -108n]],
    ['u1,3', [231445823257313280n, -110n]],
  ]);
  const anchors: string[] = [];
  for (const c of a.classes) {
    if (c.domain.record === 1) {
      continue;
    }
    const n = Number(c.domain.multiplicity.evaluate(2).toBigInt());
    if (n === 0) {
      continue;
    }
    const value = [...row.expression(c).terms].reduce(
      (v, t) => v.add(t.coefficient),
      new Value([]),
    );
    const label = c.centralizerOrder.evaluate(2).toBigInt() + ';' + value.evaluate(2).toBigInt();
    if (c.domain.record === 3 && labelled.has(c.label)) {
      expect(label.split(';').map(BigInt)).toEqual(labelled.get(c.label));
      anchors.push(c.label);
    }
    const group = groups.get(c.domain.record) ?? [];
    groups.set(c.domain.record, group);
    for (let j = 0; j < n; j++) {
      group.push(label);
      pairs.push(label);
    }
  }
  expect(anchors).toHaveLength(6);
  // Compare the isolated supports separately in positions 147–246,
  // 247–257 and 258–293. No ordering is inferred within a common weight.
  expect(hash(groups.get(3)!)).toBe(
    '956666deab154103dc85b007476ca4c3039dc9f0cfe592b6e3a9b7c5d01ba73f',
  );
  expect(hash(groups.get(5)!)).toBe(
    'c940e06cb4dc725763604bffdef5ae63920ac0e4630d48bc411ceb400948fb5f',
  );
  expect(hash(groups.get(8)!)).toBe(
    'b9ecb301bbee1961d15f18b238406aa2eba00af46f2d987e457ceba16c5df1d6',
  );
  expect(pairs).toHaveLength(1010);
  expect(hash(pairs)).toBe('e10e2809160499cfaf5cfbec9337b503c4d96960ec5a46d89977c64f64677985');
}, 300000);

it('orders the cubic pairs and the independent involution signs on E₆A₂', () => {
  for (const qMod15 of [2, 4] as const) {
    const a = evenE8Catalog({ qMod15 });
    const delta = (-1) ** ((qMod15 % 3) + 1);
    const targets = a.classes.filter((c) => c.domain.record === 3 && c.cubic !== undefined);
    expect(targets).toHaveLength(24);
    for (const c of targets) {
      const u = c.columns[0];
      if (![21, 22, 26, 27].includes(u)) {
        continue;
      }
      const b = Number(u === 22 || u === 27),
        d = delta * (-1) ** b;
      const w = Cyc.rootOfUnity(3, c.cubic!),
        pair = w.mul(2).sub(w.conjugate());
      const trace = (slot: number) =>
        [...a.characters[slot - 1].expression(c).terms].reduce(
          (s, t) => s.add(t.coefficient),
          new Value([]),
        );
      if (u < 26) {
        expect(trace(68)).toEqual(Value.of(q.add(q.pow(2).mul(d))));
        expect(trace(159)).toEqual(
          Value.of(q.pow(3).mul(-2 * (1 - b) * delta))
            .add(Value.of(q.pow(6).add(q.pow(7).mul(d))).scale(pair))
            .scale(new Rational(1, 6)),
        );
      } else {
        expect(trace(68)).toEqual(new Value([]));
        expect(trace(159)).toEqual(
          Value.of(q.pow(2))
            .add(Value.of(q.pow(4)).scale(pair.neg()))
            .scale(new Rational(d, 6)),
        );
      }
    }
  }
});

function difference(row: EvenE8Character, c: EvenE8Class) {
  const v = [...row.expression(c).terms].reduce((s, t) => s.add(t.coefficient), new Value([]));
  return [...row.expression(c, { projection: 'uniform' }).terms].reduce(
    (s, t) => s.add(t.coefficient.scale(-1)),
    v,
  );
}

it('transfers the regular systems with the signed F₄ column and the two fourth-root systems', () => {
  const a = evenE8Catalog({ qMod15: 2 });
  const d4 = a.classes.filter(
    (c) => c.domain.record === 59 && ['62(11)', '62(2)'].includes(c.label),
  );
  expect(d4).toHaveLength(50);
  for (const c of d4) {
    const sign = (-1) ** (Number(c.domain.armOrder === 2) + Number(c.label === '62(2)'));
    expect(difference(a.characters[116], c)).toEqual(
      Value.of(q.pow(2)).scale(new Rational(sign, 2)),
    );
  }
  const e7 = a.classes.filter((c) => c.domain.record === 10 && c.columns[0] === 69);
  expect(e7).toHaveLength(2);
  for (const c of e7) {
    const h = c.domain.centralizer.F[7][7];
    expect(difference(a.characters[114], c)).toEqual(new Value([Cyc.rootOfUnity(4, -h)], 3.5));
  }
}, 300000);

it('evaluates the 90 isolated labels and resolves the ordered E₆ difference in both returns', () => {
  for (const qMod15 of [2, 4] as const) {
    const a = evenE8Catalog({ qMod15 }),
      delta = 3 - 2 * (qMod15 % 3);
    const isolated = a.characters.filter((r) => r.domain.record === 3);
    for (const r of isolated) {
      const v = [...r.expression(a.classes[0]).terms];
      expect(v).toHaveLength(1);
      expect(v[0].coefficient).toEqual(Value.of(r.degree));
    }
    const sample = a.classes.find((c) => c.domain.record === 3 && c.label === 'u26,3@0')!;
    const c = evenE8FromInverse(sample, 1);
    expect(c.cubic).toBe(1);
    const w = Cyc.rootOfUnity(3, 1);
    for (const b of ['3', '21', '111']) {
      const at = (j: number) =>
        isolated
          .find((r) => r.label === 'χ' + j + ',' + b)!
          .expression(c)
          .polynomialValue(qMod15);
      const v = at(29).add(at(30).scale(-1));
      let expected = new Value([]);
      if (b === '3') {
        expected = Value.of(q.pow(3)).scale(w.sub(w.conjugate()).mul(delta));
      }
      expect(v).toEqual(expected);
    }
    expect(() => a.characters[0].expression(c).specialize(8)).toThrow(/residue/);
  }
}, 300000);

it('orders all quintic phases by the displacement to the returned inverse', () => {
  for (const qMod15 of [1, 2, 4, 8] as const) {
    const a = evenE8Catalog({ qMod15 });
    const origin = a.classes.find((c) => c.quintic === 0)!;
    const z = Cyc.rootOfUnity(5, 1),
      sqrt = z.add(z.conjugate()).mul(2).add(1);
    // Last four entries of column 36 of Chevie.jl's S₅ matrix times 120.
    const weights = [
      sqrt.mul(12).add(36),
      sqrt.mul(24).sub(24),
      sqrt.mul(-24).sub(24),
      sqrt.mul(-12).add(36),
    ];
    for (let j = 0; j < 5; j++) {
      const c = evenE8FromInverse(origin, -2 * j);
      expect(c.quintic).toBe(j);
      const phase = weights.reduce(
        (s, x, i) => s.add(x.mul(Cyc.rootOfUnity(5, j * (i + 1)))),
        Cyc.of(0),
      );
      expect(difference(a.characters[162], c)).toEqual(Value.of(q.pow(4)).scale(phase.div(120)));
    }
  }
});

// §7, mixed norms. Every placement contributes the open count of its
// target, including the single isolated term. Separate the two reflections.
it('accounts for every returned cubic placement with its exact Weyl weight', () => {
  const orders = [
    q.sub(1).pow(2),
    q.pow(2).sub(1),
    q.pow(2).sub(1),
    q.pow(2).sub(q).add(1),
    q.pow(2).add(q).add(1),
    q.add(1).pow(2),
  ];
  for (const qMod15 of [2, 4] as const) {
    const a = evenE8Catalog({ qMod15 });
    for (const p of planes()) {
      let count = q.mul(0);
      for (const d of a.semisimple) {
        if (![3, 8, 17, 22, 38].includes(d.record)) {
          continue;
        }
        const hits = cubicPositions(d, p);
        count = count.add(scaled(d.multiplicity).mul(hits.length));
        if (d.record === 17 || d.record === 22) {
          for (const hit of hits) {
            expect(Math.abs(hit.internal)).toBe(1);
          }
        }
      }
      expect(count).toEqual(orders[planeType(p)].mul(width));
    }
  }
});

it('retains the entire Coxeter pairing as thirty integral matrix polynomials', () => {
  const a = evenE8Catalog({ qMod15: 2 });
  const phi = q.pow(8).add(q.pow(7)).sub(q.pow(5)).sub(q.pow(4)).sub(q.pow(3)).add(q).add(1);
  const c = a.classes.find((d) => d.domain.type === 'T' && d.centralizerOrder.equals(phi))!;
  const r = a.characters.find((d) => d.domain.id === c.domain.id)!;
  const terms = [...r.expression(c).terms],
    positions = new Set<string>();
  expect(terms).toHaveLength(30);
  const F = c.domain.centralizer.F;
  for (const { coefficient, theta } of terms) {
    expect(coefficient).toEqual(Value.of(q.pow(0)));
    expect(theta.denominator).toEqual(q.pow(30).sub(1));
    const n = theta.numerator.slice(1).map((row) => row.slice(1));
    positions.add(n.map((row) => row.map((p) => p.coefficient(0))).join());
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const left = n.reduce((s, row, k) => s.add(row[j].mul(F[k][i])), q.mul(0));
        const right = n[i].reduce((s, v, k) => s.add(v.mul(F[k][j])), q.mul(0));
        if (
          !left.equals(right) ||
          !left
            .mul(q)
            .sub(n[i][j])
            .equals(theta.denominator.mul(n[i][j].coefficient(0)))
        ) {
          throw new Error('Coxeter phase mismatch at ' + [i, j].join());
        }
      }
    }
  }
  expect(positions.size).toBe(30);
  expect(() => c.domain.point(2, Array<number>(8).fill(0))).toThrow(/larger/);
});

// The six-column comparison in §7 of the characteristic-two paper.
// Recover both ordered almost axes through the ordinary coefficients.
it('recovers all twelve cubic rows on the isolated E₆A₂ supports', () => {
  const a = evenE8Catalog({ qMod15: 2 }),
    S = fourier();
  const p = (i: number) => Value.of(q.pow(i));
  const O = new Value([]);
  const expected = [
    [p(9), p(9), p(5), p(5), O, p(3)],
    [p(12), O, p(6), O, p(4), O],
    [p(12), p(12), O, O, O, O],
    [p(15), O, O, O, O, O],
    [p(14).add(p(10)), p(10), p(6), p(6), O, O],
    [p(13).add(p(11)), p(11), p(7), O, O, O],
  ];
  const slots = [142, 143, 144, 145, 152, 153, 148, 149, 150, 151, 146, 147];
  const supports = [7, 10, 19, 21, 25, 26];
  for (const [k, u] of supports.entries()) {
    const c = a.classes.find((c) => c.domain.record === 3 && c.cubic === 1 && c.columns[0] === u)!;
    const values = a.characters
      .slice(0, 166)
      .map((r) => [...cubic(r, c, 1)].reduce((s, x) => s.add(x.coefficient), O));
    for (const [j, i] of slots.entries()) {
      const v = values.reduce((s, x, l) => s.add(x.scale(S[i - 1][l])), O);
      expect(v).toEqual(expected[j % 6][k].scale(Cyc.rootOfUnity(3, (-1) ** Math.floor(j / 6))));
    }
  }
});
