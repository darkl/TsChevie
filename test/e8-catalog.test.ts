import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import {
  evenE8Catalog,
  q,
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber as Cyc,
  Rational,
  type RationalLaurentPolynomial as Fraction,
} from '../src/index.js';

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
    for (let j = 0; j < n; j++) {
      pairs.push(label);
    }
  }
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
