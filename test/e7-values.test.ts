import { it, expect } from 'vitest';
import {
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber as Cyc,
  Rational,
  evenE7Catalog,
  evenE7Character,
  q,
  type EvenE7Class,
  type EvenE7Character,
} from '../src/index.js';

function constant(r: EvenE7Character, c: EvenE7Class) {
  let p = new Value([]);
  for (const t of r.expression(c).terms) {
    expect(t.theta.numerator.every((row) => row.every((x) => x.isZero))).toBe(true);
    p = p.add(t.coefficient);
  }
  return p;
}
const branches = [
  [2, 'adjoint', -1],
  [1, 'simply-connected', 1],
] as const;
it.each(branches)(
  'orders the cubic classes at q mod 3 = %i on the %s lattice',
  (qMod3, isogeny, alpha) => {
    const a = evenE7Catalog({ qMod3, isogeny });
    const rows = a.characters.filter((r) => r.domain.type === 'E7');
    const targets = a.classes.filter((c) => c.cubic !== undefined && !c.label.includes('33'));
    expect(targets).toHaveLength(12);
    for (const c of targets) {
      const z = Cyc.rootOfUnity(3, c.cubic!);
      const v = Value.of(q.pow(3))
        .scale(z.mul(2).sub(z.conjugate()))
        .add(Value.of(q.pow(0)).scale(-alpha))
        .scale(new Rational(1, 3));
      let delta = 0;
      if (c.domain.type === 'A2+A2+A2') {
        delta = Number(c.centralizerOrder.coefficient(6) / -3n);
      }
      expect(constant(rows[71], c)).toEqual(v);
      expect(constant(rows[70], c)).toEqual(v.scale(delta));
      if (alpha === -1 && c.domain.type === 'A2+A5') {
        expect(evenE7Character(rows[71], c).specialize(2).a).toEqual(v.evaluate(2).a);
      }
    }
  },
  90000,
);
it('uses the positive regular Lang generator and the two negative ordinary columns', () => {
  const a = evenE7Catalog({ qMod3: 2 });
  const rows = a.characters.filter((r) => r.domain.type === 'E7');
  const columns = a.classes.filter((c) => c.domain.type === 'E7').slice(-4);
  expect(columns.map((c) => c.label)).toEqual(['E7:y1@0', 'E7:y1@1', 'E7:y1@2', 'E7:y1@3']);
  // Hetz §5.11 on regular unipotents in characteristic two, ordered by
  // the positive Lang generator. These are full ordinary values.
  for (const [j, c] of columns.entries()) {
    const real = new Value([[1, 0, -1, 0][j]], 3.5);
    const imaginary = new Value([Cyc.rootOfUnity(4).mul([0, -1, 0, 1][j])], 3.5);
    expect([60, 59, 76, 75].map((slot) => constant(rows[slot - 1], c))).toEqual([
      real,
      real.scale(-1),
      imaginary,
      imaginary.scale(-1),
    ]);
  }
}, 90000);
it('keeps the E6 cubic extensions ordered on both isolated supports', () => {
  const a = evenE7Catalog({ qMod3: 2 });
  for (const domain of a.series.filter((d) => d.type === 'E6')) {
    const rows = a.characters.filter((r) => r.domain === domain);
    const split = domain.centralizer.phi[0] === 0;
    const sign = 1 - 2 * Number(!split);
    const z = Cyc.rootOfUnity(3);
    for (const c of a.classes.filter((c) => c.domain.type === 'A2+A5' && c.cubic === 1)) {
      const difference = constant(rows[28], c).add(constant(rows[29], c).scale(-1));
      let p = q.pow(3);
      if (c.label.includes('33')) {
        p = q.pow(5).mul(q.mul(sign).add(1));
      }
      expect(difference).toEqual(Value.of(p).scale(z.sub(z.conjugate()).mul(sign)));
    }
  }
}, 90000);

it.each(branches)(
  'keeps the full Coxeter phase pairing at residue %i in the %s frame',
  (qMod3, isogeny) => {
    const g = evenE7Catalog({ qMod3, isogeny });
    const classes = g.classes.filter((c) => c.domain.type === 'T');
    const rows = g.characters.filter((r) => r.domain.type === 'T');
    for (const [i, j] of [
      [3, 5],
      [10, 13],
      [20, 21],
      [33, 35],
      [40, 43],
      [50, 51],
    ]) {
      expect(rows[i - 1].domain.centralizerOrder).toEqual(classes[j - 1].domain.centralizerOrder);
      expect(Array.from(rows[i - 1].expression(classes[j - 1]).terms)).toEqual([]);
    }
    const c = classes[54],
      r = rows[54];
    const terms = Array.from(r.expression(c).terms);
    expect(terms).toHaveLength(18);
    const F = c.domain.centralizer.F,
      G = r.domain.centralizer.F;
    const positions = new Set<string>();
    for (const { coefficient, theta } of terms) {
      expect(coefficient).toEqual(Value.of(q.pow(0).neg()));
      expect(theta.denominator).toEqual(q.pow(18).sub(1));
      // A has entries the constant coefficients. The other seventeen layers
      // must equal A F^k and (G^t)^k A simultaneously.
      const n = theta.numerator.slice(1).map((row) => row.slice(1));
      positions.add(n.map((row) => row.map((x) => x.coefficient(0))).join());
      for (let i = 0; i < 7; i++) {
        for (let j = 0; j < 7; j++) {
          const left = n.reduce((s, row, k) => s.add(row[j].mul(G[k][i])), q.mul(0));
          const right = n[i].reduce((s, v, k) => s.add(v.mul(F[k][j])), q.mul(0));
          if (
            !left.equals(right) ||
            !left
              .mul(q)
              .sub(n[i][j])
              .equals(theta.denominator.mul(n[i][j].coefficient(0)))
          ) {
            throw new Error('Coxeter transport failed at ' + [i, j].join());
          }
        }
      }
    }
    expect(positions.size).toBe(18);
    expect([...c.domain.actions()]).toHaveLength(c.domain.normalizerOrder);
    expect(() => r.expression(c).specialize(9)).toThrow(/power of two/);
  },
  90000,
);

it('checks the Steinberg semisimple value on every embedded torus frame', () => {
  const g = evenE7Catalog({ qMod3: 2 });
  const st = g.characters.find((r) => r.domain.type === 'E7' && r.label === 'χ2')!;
  const seen = new Set<string>();
  for (const c of g.classes) {
    if (!c.columns.every((i) => i === 0)) {
      continue;
    }
    const { centralizer, id } = c.domain;
    seen.add(id);
    const sign = (-1) ** centralizer.twistWord.length;
    expect(constant(st, c)).toEqual(Value.of(q.pow(centralizer.W.N).mul(sign)));
  }
  expect(seen.size).toBe(356);
}, 90000);

it('includes the full central line sign in the Jordan degree of every D and E form', () => {
  const g = evenE7Catalog({ qMod3: 2 });
  const identity = g.classes.find((c) => c.domain.type === 'E7' && c.columns[0] === 0)!;
  for (const d of g.series.filter((d) => /D|E/.test(d.type))) {
    const row = g.characters.filter((r) => r.domain === d).at(-1)!;
    expect(constant(row, identity)).toEqual(Value.of(row.degree));
  }
}, 90000);
