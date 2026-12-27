import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as P,
  CyclotomicNumber as C,
  Rational,
  reeG2Catalog,
  type ReeG2CharacterLabel,
  type ReeG2ClassLabel,
  type ReeG2Torus,
} from '../src/index.js';

// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322,
// data/Tables/2G2/2G2.jl, lines 40–301. Use d=q₀, b=3d, Q=3d².
// SHA-256 c753d36a7670d6e308b417ed2a97342bd5b2d2278d1e4ceb4d61e4cf48ea2815.
// Entries with parameters are compared as exact phase multisets.
const zero = new P([]);
const one = new P([1]);
const minus = one.scale(-1);
const Q = one.shift(1);
const m = Q.add(minus),
  n = Q.add(one);
const half = new Rational(1, 2);
const h = n.scale(half);
const s = C.rootOfUnity(12).add(C.rootOfUnity(12, -1));
const b = new P([s], 0.5);
const d = b.scale(new Rational(1, 3));
const w = C.rootOfUnity(3);
const iz = w.sub(w.conjugate());
const u = n.add(b),
  v = n.add(b.scale(-1));
const sq = m.mul(n),
  D = u.mul(v);
const mixed = one.add(d.scale(iz.neg())).scale(half);
const t = mixed.mul(d).scale(-1);
const tbar = d.scale(-1).add(t.scale(-1));
const mixedBar = one.add(mixed.scale(-1));
const y = d.scale(w),
  ybar = d.scale(w.conjugate());
const two = one.scale(2);
const exact = (x: P) => x.toCanonical(12);
function term(coefficient: P, denominator: P, ...numerator: P[]) {
  return JSON.stringify([exact(coefficient), exact(denominator), numerator.map(exact)]);
}
type Entry = P | readonly string[];
const columns: readonly ReeG2ClassLabel[] = [
  '1',
  'X',
  'T',
  'T^-1',
  'Y',
  'YT',
  'YT^-1',
  'J',
  'JT',
  'JT^-1',
  'R',
  'V',
  'S',
  'W',
];
function genericRows(eps: number): Record<ReeG2CharacterLabel, readonly Entry[]> {
  function signs(c: P) {
    return [term(c, two, one, zero), term(c, two, zero, one), term(c, two, one, one)];
  }
  function orbit(c: P, order: P, ...frequencies: P[]) {
    return frequencies.flatMap((p) => [term(c, order, p), term(c, order, p.scale(-1))]);
  }
  // The source uses d ≡ -1 mod 4. Its last binary sign changes
  // frequency for even m. Only this orbit requires the replacement εb.
  const binary = [1, -1].flatMap((sign) => [
    term(minus, n, two.scale(sign), zero, zero, h),
    term(minus, n, b.scale(eps).add(one).scale(sign), h, h, zero),
    term(minus, n, b.scale(eps).add(minus).scale(sign), h, h, h),
  ]);
  const involution = [term(one, two, one)];
  function pair(label: 5 | 6 | 9, conjugate: boolean): Entry[] {
    let a = t,
      c = tbar,
      j = mixed,
      k = mixedBar,
      l = ybar,
      r = y;
    if (conjugate) {
      a = tbar;
      c = t;
      j = mixedBar;
      k = mixed;
      l = y;
      r = ybar;
    }
    if (label === 5) {
      return [
        d.mul(m).mul(u).scale(half),
        Q.add(d).scale(half.neg()),
        a,
        c,
        d,
        l,
        r,
        m.scale(half.neg()),
        j,
        k,
        zero,
        minus,
        one,
        zero,
      ];
    }
    if (label === 6) {
      return [
        d.mul(m).mul(v).scale(half),
        Q.add(d.scale(-1)).scale(half),
        a,
        c,
        d,
        l,
        r,
        m.scale(half),
        j.scale(-1),
        k.scale(-1),
        zero,
        zero,
        minus,
        one,
      ];
    }
    return [
      d.mul(sq),
      d.scale(-1),
      a.scale(2),
      c.scale(2),
      d.scale(-1),
      l.scale(-1),
      r.scale(-1),
      zero,
      zero,
      zero,
      zero,
      minus,
      zero,
      one,
    ];
  }
  return {
    xi1: columns.map(() => one),
    xi5: pair(5, false),
    xi6: pair(6, false),
    xi7: pair(5, true),
    xi8: pair(6, true),
    xi9: pair(9, false),
    xi10: pair(9, true),
    xi3: [
      one.shift(3),
      zero,
      zero,
      zero,
      zero,
      zero,
      zero,
      Q,
      zero,
      zero,
      one,
      minus,
      minus,
      minus,
    ],
    xi2: [
      D,
      m.scale(-1),
      one,
      one,
      one,
      one,
      one,
      minus,
      minus,
      minus,
      involution,
      zero,
      signs(one),
      zero,
    ],
    xi4: [
      Q.mul(D),
      Q,
      zero,
      zero,
      zero,
      zero,
      zero,
      Q.scale(-1),
      zero,
      zero,
      involution,
      zero,
      signs(minus),
      zero,
    ],
    etaR: [
      n.mul(D),
      one,
      one,
      one,
      one,
      one,
      one,
      [term(n, two, one)],
      involution,
      involution,
      orbit(one, m, one),
      zero,
      zero,
      zero,
    ],
    etaV: [
      sq.mul(u),
      u.scale(-1),
      b.add(one).scale(-1),
      b.add(one).scale(-1),
      minus,
      minus,
      minus,
      zero,
      zero,
      zero,
      zero,
      orbit(minus, v, one, b.add(minus), b.add(two.scale(-1))),
      zero,
      zero,
    ],
    etaS: [
      m.mul(D),
      Q.scale(2).add(minus),
      minus,
      minus,
      minus,
      minus,
      minus,
      signs(m),
      signs(minus),
      signs(minus),
      zero,
      zero,
      binary,
      zero,
    ],
    etaW: [
      sq.mul(v),
      v.scale(-1),
      b.add(minus),
      b.add(minus),
      minus,
      minus,
      minus,
      zero,
      zero,
      zero,
      zero,
      zero,
      zero,
      orbit(minus, u, one, b.add(one), b.add(two)),
    ],
  };
}

// Each entry involving a binary coordinate has form h(α+βb), h=(Q+1)/2.
// Reduce modulo Q+1 using only b≡ε mod 4. Check the polynomial factorization first.
function binaryEntry(p: P, eps: number) {
  const a = p.coefficient(0).mul(2);
  const c = p.coefficient(0.5).mul(2).div(s);
  expect(exact(h.scale(a).add(h.mul(b).scale(c)))).toEqual(exact(p));
  if (a.add(c.mul(eps)).toBigInt() % 2n === 0n) {
    return zero;
  }
  return h;
}

for (const parity of [0, 1] as const) {
  it('matches all 196 generic expressions with m mod 2 = ' + parity, () => {
    const g = reeG2Catalog({ mParity: parity });
    const eps = 2 * parity - 1;
    const fixture = genericRows(eps);
    let count = 0;
    for (const row of g.characters) {
      const expected = fixture[row.label];
      expect(expected).toHaveLength(columns.length);
      for (const [j, label] of columns.entries()) {
        const e = expected[j];
        const terms = row.expression(g.tableClass(label)).terms;
        if (e instanceof P) {
          expect(terms.every((x) => x.theta.numerator.flat().every((p) => p.isZero))).toBe(true);
          expect(
            terms.map((x) => exact(x.coefficient)),
            row.label + ' on ' + label,
          ).toEqual(e.isZero ? [] : [exact(e)]);
        } else {
          const found = terms.map(({ coefficient, theta }) => {
            const entries = theta.numerator.flat().map((p, k) => {
              if (label === 'S' && row.label === 'etaS' && k !== 0) {
                return binaryEntry(p, eps);
              }
              return p;
            });
            return term(coefficient, theta.denominator, ...entries);
          });
          expect(found.sort(), row.label + ' on ' + label).toEqual([...e].sort());
        }
        count++;
      }
    }
    expect(count).toBe(196);
  });
}

function representatives(torus: ReeG2Torus | undefined, size: number) {
  if (torus === undefined) {
    return [[]];
  }
  const [n, j] = torus.moduli.map((m) => Number(m.evaluate(size).toBigInt()));
  const step = Number(torus.excludedStep.evaluate(size).toBigInt());
  const seen = new Set<string>();
  const reps: number[][] = [];
  for (let i = 1; i < n; i++) {
    if (i % step === 0) {
      continue;
    }
    for (let k = 0; k < (j ?? 1); k++) {
      const tuple = [i];
      if (j !== undefined) {
        tuple.push(k);
      }
      if (seen.has(String(tuple))) {
        continue;
      }
      const orbit = torus.orbit(size, tuple);
      expect(new Set(orbit.map(String)).size).toBe(torus.actions.length);
      for (const z of orbit) {
        seen.add(String(z));
      }
      reps.push(tuple);
    }
  }
  expect(BigInt(reps.length)).toBe(torus.multiplicity.evaluate(size).toBigInt());
  return reps;
}

for (const [size, mParity] of [
  [3, 0],
  [27, 1],
] as const) {
  it('gives the complete ordinary Gram matrix on root labels at Q=' + size, () => {
    const g = reeG2Catalog({ mParity });
    const columns = g.classes.flatMap((c) =>
      representatives(c.domain, size).map((j) => ({
        c,
        j,
        weight: c.classSize.evaluate(size).toBigInt(),
      })),
    );
    const rows = g.characters.flatMap((r) =>
      representatives(r.domain, size).map((k) =>
        columns.map(({ c, j }) => {
          const x = r.expression(c).specialize(size, k, j);
          expect(x.b.isZero).toBe(true);
          return x.a;
        }),
      ),
    );
    expect(columns).toHaveLength(size + 8);
    expect(rows).toHaveLength(size + 8);
    const order = g.group.groupOrder(size);
    expect(columns.reduce((sum, c) => sum + c.weight, 0n)).toBe(order);
    const dual = rows.map((row) =>
      row.map((x, l) => {
        if (x.isZero) {
          return x;
        }
        return x.conjugate().mul(columns[l].weight);
      }),
    );
    for (const [j, x] of rows.entries()) {
      for (let k = 0; k <= j; k++) {
        const norm = x.reduce((sum, a, l) => {
          const b = dual[k][l];
          if (a.isZero || b.isZero) {
            return sum;
          }
          return sum.add(a.mul(b));
        }, C.of(0));
        expect(norm.equals(j === k ? order : 0n), j + ' against ' + k).toBe(true);
      }
    }
  });
}
