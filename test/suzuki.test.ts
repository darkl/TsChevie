import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber as C,
  Rational,
  suzukiCatalog,
} from '../src/index.js';
import { checkGram, checkMass } from './fixtures/TorusFamilyChecks.ts';

const one = new Value([1]);
const zero = new Value([]);
const Q = one.shift(1);
const split = Q.add(one.scale(-1));
const t = new Value([C.rootOfUnity(8).add(C.rootOfUnity(8, -1)).mul(new Rational(1, 2))], 0.5);
const plus = Q.add(t.scale(2)).add(one);
const minus = Q.add(t.scale(-2)).add(one);
const iterm = t.scale(C.rootOfUnity(4));
const eta = t.mul(split);
const exact = (p: Value) => p.toCanonical(8);

// GenericCharacterTables.jl 7b4e6e01, data/{Tables,Greenfunctions}/2B2/2B2.jl.
// The three diagonal kernels use the orbit exponents tested separately below.
const ordinary = [
  [one, one, one, one, one, one, one],
  [eta, t.scale(-1), iterm, iterm.scale(-1), zero, one, one.scale(-1)],
  [eta, t.scale(-1), iterm.scale(-1), iterm, zero, one, one.scale(-1)],
  [Q.mul(Q), zero, zero, zero, one, one.scale(-1), one.scale(-1)],
  [Q.mul(Q).add(one), one, one, one],
  [split.mul(minus), t.scale(2).add(one.scale(-1)), one.scale(-1), one.scale(-1)],
  [split.mul(plus), t.scale(-2).add(one.scale(-1)), one.scale(-1), one.scale(-1)],
];

it('recovers the published ordinary and Green coefficients, including both ordered regular classes', () => {
  const G = suzukiCatalog();
  expect(G.classes.map((c) => c.label)).toEqual([
    '1',
    'involution',
    '+',
    '-',
    'split',
    'plus',
    'minus',
  ]);
  expect(G.characters.map((r) => r.label)).toEqual(['1', '+', '-', 'St', 'split', 'plus', 'minus']);
  expect(exact(G.order)).toEqual(exact(Q.mul(Q).mul(split).mul(Q.mul(Q).add(one))));
  expect(G.classes.map((c) => exact(c.centralizerOrder))).toEqual(
    [G.order, Q.mul(Q), Q.scale(2), Q.scale(2), split, plus, minus].map(exact),
  );
  expect(G.characters.map((r) => exact(r.degree))).toEqual(ordinary.map((r) => exact(r[0])));
  for (const [i, r] of G.characters.entries()) {
    for (const [j, c] of G.classes.entries()) {
      const terms = r.expression(c).terms;
      if (i >= 4 && j >= 4) {
        if (i !== j) {
          expect(terms).toHaveLength(0);
          continue;
        }
        const powers = [one, one.scale(-1)];
        if (i !== 4) {
          powers.push(Q, Q.scale(-1));
        }
        const d = [split, plus, minus][i - 4];
        const sign = [1, -1, -1][i - 4];
        expect(terms.map((x) => exact(x.theta.numerator[0][0]))).toEqual(powers.map(exact));
        for (const term of terms) {
          expect(exact(term.coefficient)).toEqual(exact(one.scale(sign)));
          expect(exact(term.theta.denominator)).toEqual(exact(d));
        }
        expect(exact(r.domain.multiplicity)).toEqual(
          exact(d.add(one.scale(-1)).scale(new Rational(1, powers.length))),
        );
        continue;
      }
      expect(terms.every((x) => x.theta.numerator.flat().every((y) => y.isZero))).toBe(true);
      expect(exact(terms.reduce((s, x) => s.add(x.coefficient), zero))).toEqual(
        exact(ordinary[i][j]),
      );
    }
  }
  expect(G.green.map((row) => row.map(exact))).toEqual(
    ordinary.slice(4).map((r, j) => r.map((x) => exact(x.scale(j === 0 ? 1 : -1)))),
  );
  for (const label of ['+', '-'] as const) {
    const r = G.characterFamily(label);
    expect(r.uniformExpression(G.classFamily('+')).terms).toHaveLength(0);
    expect(r.uniformExpression(G.classFamily('-')).terms).toHaveLength(0);
  }
  checkMass(G);
  expect(exact(G.classes.reduce((s, c) => s.add(c.domain.multiplicity), zero))).toEqual(
    exact(Q.add(one.scale(3))),
  );
});

it('specializes also to the full group of order 20, with two empty torus domains', () => {
  const G = suzukiCatalog({ mParity: 0 });
  const table = checkGram(G, 2);
  expect(table.map((row) => row[0].toBigInt())).toEqual([1n, 1n, 1n, 4n, 1n]);
  expect(table[1][2].equals(C.rootOfUnity(4))).toBe(true);
  expect(table[4].map((x) => x.toBigInt())).toEqual([1n, 1n, -1n, -1n, 1n]);
  expect([...G.classFamily('minus').domain.representatives(2)]).toEqual([]);
  expect([...G.characterFamily('split').domain.representatives(2)]).toEqual([]);
  expect(() => G.characterFamily('1').expression(G.classFamily('1')).specialize(8)).toThrow();
});

it('expands each orbit once and checks phases, parity and exclusions even on zero entries', () => {
  const G = suzukiCatalog({ mParity: 1 });
  expect(checkGram(G, 8)).toHaveLength(11);
  const r = G.characterFamily('plus');
  const x = r.expression(G.classFamily('plus'));
  expect(r.domain.orbit(8, [1])).toEqual([[1n], [12n], [8n], [5n]]);
  const theta = [1, 12, 8, 5].reduce((a, k) => a.sub(C.rootOfUnity(13, 2 * k)), C.of(0));
  expect(x.specialize(8, [1], [2]).a.equals(theta)).toBe(true);
  expect(x.specialize(8, [5], [11]).a.equals(theta)).toBe(true);
  const z = r.expression(G.classFamily('minus'));
  for (const digits of [[0], [13], [-1], [], [1, 2]]) {
    expect(() => z.specialize(8, digits, [1])).toThrow();
  }
  expect(() => z.specialize(8, [1], [0])).toThrow();
  expect(() => suzukiCatalog().classFamily('1').domain.orbit(4)).toThrow();
  expect(() => suzukiCatalog().characterFamily('St').expression(G.classFamily('1'))).toThrow();
});
