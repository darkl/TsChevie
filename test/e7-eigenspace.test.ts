import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber as Cyc,
  oddE7Catalog,
  oddE7Green,
  Rational,
  type OddE7Character,
  type OddE7Column,
} from '../src/index.js';
import { inverse } from '../src/algebra/Matrix.js';
import { reflectionWord } from '../src/rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { frame } from '../src/unipotent/class-functions/irreducible/e7/Factors.js';
import {
  ambient as W,
  permutation,
} from '../src/unipotent/class-functions/irreducible/e7/Reflection.js';
import { tori } from '../src/unipotent/class-functions/irreducible/e7/Tori.js';
import {
  compose,
  invert,
  key,
  type Action,
} from '../src/unipotent/class-functions/irreducible/e7/Weyl.js';

// Independently of the ordinary evaluator's torus transporters, enumerate
// W/W_x by the actual order-four dual point, retaining its lift modulo Q.
const weights = inverse(W.cartan.map((r) => r.map((x) => new Rational(x)))).map((r) =>
  r.map((v) => Number(v.mul(2).toBigInt())),
);
function orbit(index: number) {
  const stamp = (x: readonly number[]) => x.map((a) => ((a % 4) + 4) % 4).join();
  const first = { x: weights[index], a: Uint8Array.from(permutation([])) };
  const positions = new Map<string, { x: number[]; a: Action }>([[stamp(first.x), first]]);
  for (const { x, a } of positions.values()) {
    for (const [i, r] of W.cartan.entries()) {
      const next = [...x];
      next[i] -= r.reduce((s, b, j) => s + b * x[j], 0);
      if (!positions.has(stamp(next))) {
        positions.set(stamp(next), { x: next, a: compose(a, Uint8Array.from(W.generators[i])) });
      }
    }
  }
  return Array.from(positions.values());
}

// Restrict the uniform character to the four eigenspace arguments.
// Use the torus classes of H and the point orbit above, with no
// numerical field size. All phases factor through q modulo eight.
function probes(r: OddE7Character, eta: number) {
  const d = r.domain;
  const index = d.type === 'A7' ? 1 : 6;
  const positions = orbit(index);
  expect(positions).toHaveLength(index === 1 ? 72 : 56);
  const reflections = d.centralizer.simpleRootIndices.map((i) =>
    Uint8Array.from(permutation(reflectionWord(W, i))),
  );
  const traces = new Map<number, number>();
  const g = oddE7Green(d.field);
  const u = g.marks.filter((m) => m.name === 'A4+A1').map(() => new Value([]));
  const start = g.marks.findIndex((m) => m.name === 'A4+A1');
  for (const t of tori(d)) {
    const trace = eta * frame(d)[0].model.traces[t.rows[0]][r.indices[0]];
    if (trace === 0) {
      continue;
    }
    for (const [i, v] of u.entries()) {
      u[i] = v.add(
        Value.of(g.green[t.ambient][start + i]).scale(new Rational(trace, t.denominator)),
      );
    }
    const conjugates = new Map([[key(t.p), t.p]]);
    for (const a of conjugates.values()) {
      traces.set(key(a), trace);
      for (const p of reflections) {
        const b = compose(compose(p, a), p);
        if (!conjugates.has(key(b))) {
          conjugates.set(key(b), b);
        }
      }
    }
  }
  // s=ω₄/4 and s² is conjugate to ω₆/2. At odd powers use
  // −I when q = −1 mod 4, acting on the entire rational torus.
  function at(c: OddE7Column, power: 1 | 2 | 3, residue: number) {
    const z = power === 2 ? 5 : 3;
    let v = new Value([]);
    for (const t of tori(c.domain)) {
      let D = t.p;
      if (power !== 2 && residue % 4 === 3) {
        D = Uint8Array.from(D, (i) => (i + 63) % 126);
      }
      let coeff = Cyc.of(0);
      for (const { x, a } of positions) {
        const trace = traces.get(key(compose(compose(a, D), invert(a))));
        if (trace === undefined) {
          continue;
        }
        const h = x.reduce((total, b, i) => total + b * W.roots[D[i]][z], 0);
        const e = (residue * h - x[z]) * power;
        if (e % 4 !== 0) {
          throw new Error('Nonintegral eigenvalue exponent');
        }
        coeff = coeff.add(Cyc.rootOfUnity(4, e / 4).mul(trace));
      }
      if (!coeff.isZero) {
        const green = frame(c.domain).reduce(
          (p, f, i) => p.mul(Value.of(f.model.green[t.rows[i]][c.columns[i]])),
          new Value([1]),
        );
        v = v.add(green.scale(coeff.div(t.denominator)));
      }
    }
    return v;
  }
  return { u, at };
}

it.each([3, 5] as const)(
  'recovers the §8 eigenspace test from ambient and D₆ Green columns, branch %i',
  (qMod12) => {
    const g = oddE7Catalog({ form: 'simply-connected', qMod12 });
    // All the rational tori on the regular 2A₃A₁ argument have Green
    // function one. Use the split Weyl classes as representatives before
    // multiplying the return by the central inversion in the other coset.
    const s = oddE7Catalog({ form: 'simply-connected', qMod12: 5 }).columns.find(
      (c) => c.coxeter === 0,
    )!;
    const rows = g.characters.filter(
      (r) =>
        r.constituent === 1 &&
        ((r.domain.type === 'E6' && r.label === 'χ23') ||
          (r.domain.type === 'A7' && r.label === '32111')),
    );
    expect(rows).toHaveLength(4);
    for (const r of rows) {
      const eta = (-1) ** Number(r.domain.centralizer.phi[0] !== 0);
      const name = eta === 1 ? '5511(11),2' : '5511(2),2';
      const a = g.columns.find((c) => c.domain.type === 'A1+D6' && c.label === name)!;
      const scale = 2 * Number(r.domain.type === 'A7');
      const { u, at } = probes(r, eta);
      expect(u).toHaveLength(2);
      // In the doubled (5,1) Levi the two multiplicity planes have
      // Witt sign η. On the opposite mark the 32111 numerator would
      // be 2 modulo 4 even before choosing the sign of the difference.
      expect(u[Number(eta < 0)]).toEqual(new Value([scale], 11));
      expect(u[Number(eta > 0)]).toEqual(new Value([]));
      for (const residue of [1, 3, 5, 7]) {
        expect(at(a, 2, residue)).toEqual(new Value([eta * scale], 4));
        expect(at(s, 1, residue).isZero).toBe(true);
        expect(at(s, 3, residue).isZero).toBe(true);
      }
    }
  },
  180000,
);
