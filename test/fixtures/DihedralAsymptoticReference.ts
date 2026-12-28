// Independent chamber certificate: Lusztig, math/0208154v2, 7.3-7.6.
// C-prime expansions are closed formulas, not the production KL recursion.
// Standard T products are the existing pinned two-variable Julia literals.
import assert from 'node:assert/strict';
import { MultivariateLaurentPolynomial as P } from '../../src/algebra/MultivariateLaurentPolynomial.js';
import { Rational } from '../../src/algebra/Rational.js';
import type { Word } from '../../src/coxeter/Coxeter.js';
import { readFixture } from './FixtureIO.ts';
type Vector = Map<number, P>;
export type ChamberDegree = readonly [base: number, difference: number];
const fixture = readFixture(
  'hecke-standard-basis.json',
  new URL('./oracles/hecke-standard-basis.json', import.meta.url),
);
function add(target: Vector, i: number, value: P): void {
  const result = (target.get(i) ?? P.of(0)).add(value);
  if (result.isZero) {
    target.delete(i);
  } else {
    target.set(i, result);
  }
}
function coefficient(p: P, degree: ChamberDegree): bigint {
  return p
    .coefficient([
      ['u', degree[0]],
      ['d', degree[1]],
    ])
    .toBigInt();
}
/** A single support vertex dominates componentwise, so it is the unique top
 * degree for EVERY substitution u=v^a,d=v^difference with a,difference>0. */
function top(values: readonly P[]): ChamberDegree {
  let base = -Infinity,
    difference = -Infinity;
  for (const p of values) {
    for (const term of p.terms) {
      base = Math.max(base, term.powers.find(([s]) => s === 'u')?.[1] ?? 0);
      difference = Math.max(difference, term.powers.find(([s]) => s === 'd')?.[1] ?? 0);
    }
  }
  assert(Number.isFinite(base) && Number.isFinite(difference));
  const result = [base, difference] as const;
  assert(
    values.some((p) => coefficient(p, result) !== 0n),
    'No chamber-wide dominant vertex',
  );
  return result;
}
/** For either strict chamber of I2(4) or I2(6). u=v^min(L), d=v^abs(L0-L1).
 * Weight ratios are never sampled to decide a leading coefficient. */
export function dihedralChamberReference(family: 'B' | 'G', large: 0 | 1) {
  const source = fixture.cases.find((c) => c.name === family + '2-unequal');
  assert(source !== undefined && source.completeProducts);
  const words = source.basisWords,
    n = words.length,
    m = n / 2;
  const u = P.variable('u'),
    d = P.variable('d');
  const monomial = (word: Word): P =>
    u.pow(word.length).mul(d.pow(word.filter((s) => s === large).length));
  const index = (start: number, length: number): number => {
    if (length === 0) {
      return 0;
    }
    if (length === m) {
      return n - 1;
    }
    const i = words.findIndex((w) => w.length === length && w[0] === start);
    assert(i !== -1);
    return i;
  };
  function gamma(i: number): Vector {
    const w = words[i],
      result: Vector = new Map();
    for (let y = 0; y < n; y++) {
      if (words[y].length < w.length || i === y) {
        result.set(y, monomial(words[y]).mul(monomial(w).pow(-1)));
      }
    }
    return result;
  }
  const cp = words.map((w, i) => {
    if (w.length % 2 === 0 || w.length === 1 || w.length === m) {
      return gamma(i);
    }
    const result: Vector = new Map();
    if (w[0] === large) {
      // Lusztig 7.5(e): alternating sum of Gamma of descending odd lengths.
      for (let j = 0; 2 * j < w.length; j++) {
        for (const [y, p] of gamma(index(large, w.length - 2 * j))) {
          add(result, y, p.mul(d.pow(-j)).mul(j % 2 === 0 ? 1 : -1));
        }
      }
    } else {
      // Lusztig 7.5(f): Gamma_w + v^(small-large) Gamma_(shorter word).
      for (const [y, p] of gamma(i)) {
        add(result, y, p);
      }
      for (const [y, p] of gamma(index(1 - large, w.length - 2))) {
        add(result, y, p.mul(d.pow(-1)));
      }
    }
    return result;
  });
  assert.equal(source.products.length, n * n);
  assert(source.products.every((p, i) => p.left * n + p.right === i));
  const standard = source.products.map((product) => {
    const scale = monomial(words[product.left]).mul(monomial(words[product.right])).pow(-1);
    return new Map(
      product.terms.map(([z, terms]) => {
        const value = new P(
          terms.map(([powers, c]) => {
            const [num, den = '1'] = c.split('/');
            return {
              coefficient: new Rational(BigInt(num), BigInt(den)),
              powers: [
                ['u', 2 * (powers[0] + powers[1])],
                ['d', 2 * powers[large]],
              ],
            };
          }),
        );
        return [z, value.mul(scale).mul(monomial(words[z]))] as const;
      }),
    );
  });
  const products: Vector[] = [];
  for (let x = 0; x < n; x++) {
    for (let y = 0; y < n; y++) {
      const residual: Vector = new Map(),
        result: Vector = new Map();
      for (const [i, p] of cp[x]) {
        for (const [j, q] of cp[y]) {
          for (const [z, c] of standard[i * n + j]) {
            add(residual, z, p.mul(q).mul(c));
          }
        }
      }
      for (let z = n - 1; z >= 0; z--) {
        const c = residual.get(z);
        if (c !== undefined) {
          result.set(z, c);
          for (const [i, p] of cp[z]) {
            add(residual, i, c.mul(p).neg());
          }
        }
      }
      assert.equal(residual.size, 0, 'Closed dihedral basis must be unitriangular');
      products.push(result);
    }
  }
  const a = words.map((_, z) =>
    top(
      products.flatMap((p) => {
        const value = p.get(z);
        return value === undefined ? [] : [value];
      }),
    ),
  );
  function leading(x: number, y: number): readonly (readonly [number, bigint])[] {
    return [...products[x * n + y]]
      .map(([z, p]) => [z, coefficient(p, a[z])] as const)
      .filter(([, c]) => c !== 0n)
      .sort(([i], [j]) => i - j);
  }
  const distinguished = cp.flatMap((p, i) => {
    const identity = p.get(0);
    assert(identity !== undefined);
    const degree = top([identity]);
    if (a[i][0] !== -degree[0] || a[i][1] !== -degree[1]) {
      return [];
    }
    const c = coefficient(identity, degree);
    assert(c === 1n || c === -1n);
    return [[i, c] as const];
  });
  /** Formal monomial homomorphism; not a numeric q evaluation. */
  function evaluate(p: P, base: number, difference: number): P {
    return new P(
      p.terms.map((t) => ({
        coefficient: t.coefficient,
        powers: [['v', t.powers.reduce((e, [s, n]) => e + n * (s === 'u' ? base : difference), 0)]],
      })),
    );
  }
  return {
    words,
    a,
    cp,
    products,
    leading,
    distinguished,
    evaluate,
    sourceRevision: fixture.source.revision,
  };
}
