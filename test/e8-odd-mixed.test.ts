import { expect, it } from 'vitest';
import {
  oddE8Catalog,
  oddE8QuarticClass,
  oddE8FromInverse,
  oddE8Character,
  type OddE8Class,
  type OddE8Character,
  q,
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber as Cyc,
  Rational,
} from '../src/index.js';
import { fourier } from '../src/unipotent/class-functions/irreducible/e8/Fourier.js';
import {
  planes,
  planeType,
  cubicPositions,
} from '../src/unipotent/class-functions/irreducible/e8/Planes.js';
import { quadratic } from '../src/unipotent/class-functions/irreducible/e8/odd/Quadratic.js';
import { paired } from '../src/unipotent/class-functions/irreducible/e8/Values.js';
import { relative } from '../src/unipotent/class-functions/irreducible/e8/Relative.js';

const zero = new Value([]);
function plain(r: OddE8Character, c: OddE8Class) {
  return [...oddE8Character(r, c).terms].reduce((s, t) => s.add(t.coefficient), zero);
}
function almost(rows: readonly OddE8Character[], slot: number, c: OddE8Class) {
  return fourier()[slot - 1].reduce(
    (s, x, i) => (x.isZero ? s : s.add(plain(rows[i], c).scale(x))),
    zero,
  );
}
const cases = [3, 9, 27, 21, 5, 25, 7, 11, 13, 17] as const;
it.each([11, 19, 7, 13] as const)(
  'uses the inverse fifth exponent on ordinary rows in residue %i',
  (qMod60) => {
    const a = oddE8Catalog({ qMod60 });
    const fibre = a.classes.filter((c) => c.quintic !== undefined);
    expect(fibre).toHaveLength(5);
    const origin = fibre[0];
    expect(origin.domain.record).toBe(5);
    expect(origin.columns).toHaveLength([2, 1, 1, 2][(qMod60 % 5) - 1]);
    const constant = Value.of(q.pow(4).sub(1)).scale(new Rational(1, 5));
    for (const [j, c] of fibre.entries()) {
      expect(oddE8FromInverse(origin, -2 * j)).toBe(c);
      const inverse = [0, 1, 3, 2, 4][j];
      for (let k = 1; k <= 4; k++) {
        let expected = constant;
        if (j !== 0) {
          expected = expected.add(new Value([Cyc.rootOfUnity(5, k * inverse)], 4));
        }
        expect(plain(a.characters[163 - k], c)).toEqual(expected);
        expect(almost(a.characters, 164 - k, c)).toEqual(new Value([Cyc.rootOfUnity(5, k * j)], 4));
      }
    }
  },
  600000,
);

it.each(cases)(
  'separates mixed order-six and cubic marks over residue %i',
  (qMod60) => {
    const a = oddE8Catalog({ qMod60 });
    const classes = a.classes.filter((c) => c.sixth !== undefined);
    expect(classes).toHaveLength(6);
    for (const c of classes) {
      const j = c.sixth!;
      expect(c.domain.record).toBe([2, 6][Number(qMod60 % 3 !== 0)]);
      if (c.domain.record === 6) {
        expect(oddE8FromInverse(c, -2 * j)).toBe(c);
      }
      // The nonprimitive Coxeter frequencies of §5.1 precede the cuspidal pair.
      expect(almost(a.characters, 117, c)).toEqual(new Value([(-1) ** j], 2));
      expect(almost(a.characters, 142, c)).toEqual(new Value([Cyc.rootOfUnity(3, j)], 3));
      for (const [k, sign] of [
        [156, 1],
        [155, -1],
      ]) {
        expect(almost(a.characters, k, c)).toEqual(
          new Value([Cyc.rootOfUnity(3, sign * j).mul((-1) ** j)], 4),
        );
        expect(almost(a.characters, k + 3, c).isZero).toBe(true);
      }
    }
  },
  600000,
);
it.each([5, 25, 7, 11] as const)(
  'retains the E₆ involution and resolves the two signed labels over residue %i',
  (qMod60) => {
    const a = oddE8Catalog({ qMod60 }),
      delta = 3 - 2 * (qMod60 % 3);
    const classes = a.classes.filter((c) => c.domain.record === 3 && c.cubic !== undefined);
    expect(classes).toHaveLength(21);
    for (const c of classes) {
      const u = c.columns[0],
        w = Cyc.rootOfUnity(3, c.cubic!),
        z = w.mul(2).sub(w.conjugate());
      const chi = (k: number) => plain(a.characters[k - 1], c);
      if (u === 20 || u === 21) {
        const d = delta * (-1) ** u;
        const v = Value.of(q.pow(6).add(q.pow(7).mul(d)));
        const x = Value.of(q.pow(3).mul(2 * delta * Number(u === 20)));
        expect(chi(68)).toEqual(Value.of(q.add(q.pow(2).mul(d))));
        expect(chi(159)).toEqual(v.scale(z).add(x.scale(-1)).scale(new Rational(1, 6)));
        expect(chi(53)).toEqual(v.scale(w.add(w.conjugate())).add(x).scale(new Rational(1, 6)));
      }
      if (u === 24) {
        expect(chi(142)).toEqual(
          Value.of(q.pow(3))
            .scale(z)
            .add(new Value([-delta]))
            .scale(new Rational(1, 3)),
        );
      }
    }
  },
  600000,
);

it.each([5, 7] as const)(
  'retains the non-Levi induction columns and twenty D₈ cycles in residue %i',
  (qMod60) => {
    const a = oddE8Catalog({ qMod60 });
    const d = a.series.find((x) => x.record === 9)!;
    const { columns, representatives, chamber } = relative(d);
    expect(columns).toHaveLength(20);
    expect(chamber.size).toBe(384);
    const counts = columns.map(() => 0);
    for (const index of chamber.values()) {
      counts[index]++;
    }
    for (const [i, col] of columns.entries()) {
      const p = representatives[i];
      const changesArms = [1, 2, 4].filter((j) => p[j] === j).length === 1;
      expect(col[18]).toBe((-1) ** Number(changesArms));
      expect(col[19]).toBe(1);
      for (const [j, row] of columns.entries()) {
        const dot = row.reduce((z, x, k) => z + x * col[k], 0);
        expect(dot * counts[i]).toBe(Number(i === j) * 384);
      }
    }
    for (const r of a.series.filter((x) => [2, 3, 4, 9, 13, 24, 25, 41].includes(x.record))) {
      const M = relative(r);
      expect(M.columns.length).toBe(M.columns[0].length);
    }
  },
  600000,
);

it.each(cases)(
  'resolves the three signs of §5 from the actual rational marks over residue %i',
  (qMod60) => {
    const a = oddE8Catalog({ qMod60 });
    const lift = (n: number, name: string) =>
      a.classes.filter((c) => c.domain.record === n && c.label.startsWith(name));
    const d8 = lift(9, '7531(');
    expect(d8).toHaveLength(5);
    for (const c of d8) {
      const reflection = c.label.includes('11,2') || c.label.includes('2,11');
      const sigma = (-1) ** Number(reflection);
      const v = plain(a.characters[163], c);
      const part = [...a.characters[163].expression(c, { projection: 'uniform' }).terms].reduce(
        (s, t) => s.add(t.coefficient),
        zero,
      );
      expect(v.add(part.scale(-1))).toEqual(new Value([new Rational(-sigma, 4)], 10));
      expect(v.toRationalPolynomial().evaluate(qMod60).denominator).toBe(1n);
    }
    const e = lift(2, 'E7(a5):').filter((c) => c.quadratic !== undefined);
    expect(e).toHaveLength(6);
    for (const c of e) {
      const v = plain(a.characters[52], c);
      expect(v.toRationalPolynomial().evaluate(qMod60).denominator).toBe(1n);
      const sigma = c.quadratic! * (-1) ** Number(c.label.includes(':1,'));
      expect(v.toRationalPolynomial().coefficient(11)).toEqual(new Rational(sigma, 12));
    }
    const d5 = lift(4, '73,4@');
    expect(d5).toHaveLength(4);
    const center = d8.filter((c) => c.quadratic !== undefined);
    const rotation = d8.find((c) => c.label === '7531(2,2)')!;
    const squares = [center[0], rotation, center[1], rotation];
    for (const [j, c] of d5.entries()) {
      const B = q.add(q.pow(3).mul((-1) ** j));
      const t = [2, 0, -2, 0][j];
      expect(plain(a.characters[52], c)).toEqual(
        Value.of(B.add(q.pow(5).mul(t))).scale(new Rational(1, 4)),
      );
      expect(almost(a.characters, 164, c)).toEqual(new Value([Cyc.rootOfUnity(4, j)], 5));
      expect(oddE8QuarticClass(c.quadratic!, squares[j], squares[(j + 1) % 4])).toBe(c);
    }
  },
  600000,
);

// The last four pairs cover both lifts modulo 120 at a fixed residue modulo 60.
it.each([
  [3, [3]],
  [5, [5]],
  [7, [7, 67]],
  [11, [11, 71]],
  [13, [13, 73]],
  [17, [17, 197]],
] as const)(
  'preserves the nonsplit E₇ induction labels at q = %i',
  (qMod60, sizes) => {
    const a = oddE8Catalog({ qMod60 });
    const r = a.characters.find((x) => x.domain.record === 2 && x.label === 'χ76,2')!;
    const other = a.characters.find((x) => x.domain.record === 2 && x.label === 'χ75,2')!;
    const classes = a.classes.filter((c) => c.domain.record === 7 && c.label.startsWith('2,8@'));
    expect(classes).toHaveLength(4);
    for (const c of classes) {
      const expected = plain(a.characters[114], c).scale((-1) ** ((qMod60 - 1) / 2));
      for (const residue of sizes) {
        expect(r.expression(c).polynomialValue(residue)).toEqual(expected);
        expect(other.expression(c).polynomialValue(residue)).toEqual(expected.scale(-1));
      }
    }
  },
  600000,
);

it.each(cases)(
  'recovers the three induction support sizes and all plane weights in residue %i',
  (qMod60) => {
    const a = oddE8Catalog({ qMod60 });
    const width = 696729600;
    const scale = (x: OddE8Class['domain']) =>
      x.multiplicity.numerator.mul(width).divExact(x.multiplicity.denominator);
    const orders = [
      q.sub(1).pow(2),
      q.pow(2).sub(1),
      q.pow(2).sub(1),
      q.pow(2).sub(q).add(1),
      q.pow(2).add(q).add(1),
      q.add(1).pow(2),
    ];
    const totals = (test: (c: OddE8Class) => boolean) =>
      new Set(a.classes.filter(test).map((c) => c.domain));
    const quadratic = totals((c) => c.quadratic !== undefined);
    const quartic = totals((c) => c.quartic !== undefined);
    const cubic = totals((c) => c.cubic !== undefined);
    if (qMod60 % 3 === 0) {
      cubic.add(a.semisimple[0]);
    }
    for (const [n, support] of [
      [4, quadratic],
      [1, quartic],
      [2, cubic],
    ] as const) {
      expect([...support].reduce((s, d) => s.add(scale(d)), q.mul(0))).toEqual(q.pow(n).mul(width));
    }
    for (const p of planes()) {
      let count = q.mul(0);
      for (const d of cubic) {
        if (d.record === 1) {
          count = count.add(width);
          continue;
        }
        const hits = cubicPositions(d, p);
        count = count.add(scale(d).mul(hits.length));
        for (const h of hits) {
          expect(Math.abs(h.internal)).toBe(1);
          expect(Math.abs(h.line)).toBe(1);
        }
      }
      expect(count).toEqual(orders[planeType(p)].mul(width));
    }
  },
  600000,
);

it.each([5, 25, 7, 11] as const)(
  'distinguishes the E₆ pair by three-cycle incidence over residue %i',
  (qMod60) => {
    const a = oddE8Catalog({ qMod60 });
    const c = a.classes.find((c) => c.domain.record === 3 && c.label === 'u24,3@1')!;
    const w = Cyc.rootOfUnity(3, 1);
    const delta = 3 - 2 * (qMod60 % 3);
    for (const b of ['3', '21', '111']) {
      const at = (k: number) =>
        a.characters
          .find((r) => r.domain.record === 3 && r.label === 'χ' + k + ',' + b)!
          .expression(c)
          .polynomialValue(qMod60);
      expect(at(29).add(at(30).scale(-1))).toEqual(
        new Value([w.sub(w.conjugate()).mul(delta * Number(b === '3'))], 3),
      );
    }
  },
  600000,
);

it.each([3, 7] as const)(
  'transports the isolated D₈ central twist and both primitive rank-one blocks in residue %i',
  (qMod60) => {
    const a = oddE8Catalog({ qMod60 });
    const at = (n: number, label: string) =>
      a.classes.find((c) => c.domain.record === n && c.label === label)!;
    // Project to the signed part before expanding tori. The two lifts have
    // identical uniform columns. The final twenty symbols have coefficient
    // +1/2 on the respective defect-four coordinates.
    const rows = a.characters.filter((r) => r.domain.record === 9 && r.indices[0] >= 100);
    expect(rows).toHaveLength(20);
    for (const [i, r] of rows.entries()) {
      const difference = (label: string) =>
        paired(r, at(9, label), {}, (row, c) => quadratic(row, c, 1))
          .polynomialValue(qMod60)
          .scale(2);
      const regular = difference('(15,1)+');
      expect(regular).toEqual(new Value([Number(i === 14)], 2));
      const lower = difference('7531(11,11)+');
      expect(lower.add(difference('7531(11,11)−')).isZero).toBe(true);
      if (i === 14) {
        expect(lower).toEqual(Value.of(q.pow(5).add(q.pow(7)).mul(2)));
      }
    }
    // The nonidentity return has opposite signs through D₅ and A₇.
    for (const [n, label, power] of [
      [4, '91,4', 0],
      [4, '5221,4', 3],
      [7, '2,8', 0],
      [7, '2,44', 3],
    ] as const) {
      const c = at(n, label + '@1');
      const w = Cyc.rootOfUnity(4, 1);
      const small = new Value([w], 3.5 + power);
      let large = zero;
      if (power === 3) {
        large = small.shift(1);
      }
      const expected = [small, large];
      if (n === 4) {
        expected.reverse();
      }
      expect([115, 116].map((slot) => almost(a.characters, slot, c))).toEqual(expected);
    }
  },
  600000,
);
