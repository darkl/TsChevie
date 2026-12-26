import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { polynomial } from './fixtures/verify-spin-values.ts';

const { Rational, ClassicalSymbol, CyclotomicHalfPolynomial: Polynomial, q } = api;
type Sign = 1 | -1;
type Point = api.QuadraticSpinSeriesPoint;

function row(
  field: number,
  rank: number,
  height: number = 1,
  maximumTerms: number = 10000,
): api.QuadraticSpinSeries {
  return api.quadraticSpinSeries(field, {
    multiplier: new Rational(1, field - 1),
    symbol: ClassicalSymbol.fromBipartition([[rank], []], 2 * height + 1).rows,
    maximumTerms,
  });
}

function fixed(eigenvalue: Sign, partition: readonly number[]): api.SignedSpinFixed {
  const odd = new Set(partition.filter((n) => n % 2 !== 0));
  return { eigenvalue, partition, signs: [...odd].map(() => eigenvalue) };
}

function point(plus: readonly number[], minus: readonly number[]): Point {
  return { primary: [fixed(1, plus), fixed(-1, minus)], spinor: 1, lift: 1, transport: 1 };
}

function cycleName([x, y]: api.Bipartition): string {
  return x.join(',') + '|' + y.join(',');
}

function repeated(seed: readonly number[], rank: number): number[] {
  return [...seed, ...Array<number>(2 * rank).fill(2)].sort((a, b) => b - a);
}

it('recovers every B₂ and B₃ cycle at the odd three-space seed from the Julia Spin₁₁ and Spin₁₅ Green rows', () => {
  const { cases } = readFixture(
    'spin-b-values.json',
    new URL('./fixtures/oracles/spin-b-values.json', import.meta.url),
  );
  for (const m of [2, 3]) {
    const dimension = 3 + 4 * m;
    const c = requiredFixture(
      cases.find((t) => t.dimension === dimension && t.characteristic === 0 && t.fieldBranch === 3),
    );
    const shape = repeated([3], m);
    const label = shape.join('') + '(1)';
    const reference = '(' + dimension + ')(1)';
    const r = row(3, m);
    // T₂ is positive here. Relative to the negative T₃ reference
    // the torus scalar and the twist together leave κ(−1)^m.
    const trace = r.trace(point(shape, [5, 1]));
    expect(trace.terms.length).toBe(r.weights.length);
    for (const { cycles, normalized } of trace.terms) {
      const green = requiredFixture(
        c.green[c.greenRowNames.indexOf('spin[-1]:B' + m + ':' + cycleName(cycles))],
      );
      const a = polynomial(api, requiredFixture(green[c.columnNames.indexOf(reference)]));
      const b = polynomial(api, requiredFixture(green[c.columnNames.indexOf(label)]));
      expect(a.isZero).toBe(false);
      expect(normalized.mul(a).toCanonical(4)).toEqual(
        r.coefficient
          .mul(b)
          .scale((-1) ** m)
          .toCanonical(4),
      );
    }
  }
});

it('retains both faithful component systems over the split and graph returns in Spin₁₄', () => {
  const { cases } = readFixture(
    'spin-values.json',
    new URL('./fixtures/oracles/spin-values.json', import.meta.url),
  );
  for (const field of [3, 9]) {
    const c = requiredFixture(
      cases.find((t) => t.dimension === 14 && t.fieldBranch === field && t.faithfulRetained),
    );
    const r = row(field, 2);
    const trace = r.trace(point([3], [5, 2, 2, 2, 2, 1]));
    expect(trace.terms).toHaveLength(5);
    for (const { cycles, normalized } of trace.terms) {
      for (const system of ['i', '-i']) {
        const name = 'spin[' + system + ']:B2:' + cycleName(cycles);
        const green = requiredFixture(c.green[c.greenRowNames.indexOf(name)]);
        const a = polynomial(api, requiredFixture(green[c.columnNames.indexOf('(13,1)(1)')]));
        const b = polynomial(api, requiredFixture(green[c.columnNames.indexOf('522221(1)')]));
        expect(a.isZero).toBe(false);
        expect(normalized.mul(a).toCanonical(4)).toEqual(r.coefficient.mul(b).toCanonical(4));
      }
    }
  }
});

// The paired two-chains give projective spaces of dimensions 3 and 1.
// Their free graphs contribute i+2 and i coordinates respectively.
it('uses the actual triangular series in both parities, even with large seed dimension', () => {
  for (const h of [2, 3, 6]) {
    const seed = api.cuspidalSpinCharacter(5, { height: h, multiplier: new Rational(1, 4) });
    const r = row(5, 2, h);
    for (const space of seed.reference.primary) {
      const index = (Math.sqrt(1 + 8 * space.partition.reduce((a, b) => a + b, 0)) - 1) / 2;
      const primary = seed.reference.primary.map((s) => {
        if (s === space) {
          return fixed(s.eigenvalue, repeated(s.partition, 2));
        }
        return s;
      });
      const trace = r.trace({ primary, transport: 1, spinor: 1, lift: 1 });
      expect(trace.terms).toHaveLength(5);
      const unit = requiredFixture(trace.terms.find((t) => t.cycles[0].length === 2));
      const projective = q.pow(3).add(q.pow(2)).add(q).add(1).mul(q.add(1));
      expect(unit.normalized.toCanonical(4)).toEqual(
        r.coefficient.mul(projective.shift(2 * index + 2)).toCanonical(4),
      );
      expect(r.trace({ primary, transport: -1, spinor: 1, lift: 1 }).difference).toEqual(
        trace.difference.scale(-1),
      );
    }
  }
});

it('sums distinct placements on both signs with all return signs before Fourier averaging', () => {
  for (const field of [3, 5, 7, 9, 25, 27]) {
    const r = row(field, 2);
    const x = point([3, 2, 2], [5, 2, 2, 1]);
    const trace = r.trace(x);
    const split = q.add(1);
    const dual = q.mul(-1).add(1);
    const theta = (-1) ** ((field - 1) / 2);
    for (const {
      cycles: [positive, negative],
      normalized,
    } of trace.terms) {
      let expected = new Polynomial([]);
      if (positive.length + negative.length === 2) {
        const product = split.pow(positive.length).mul(dual.pow(negative.length));
        expected = r.coefficient.mul(product.shift(5)).scale(2 * theta);
      }
      expect(normalized.toCanonical(4)).toEqual(expected.toCanonical(4));
    }
    expect(trace.difference.toCanonical(4)).toEqual(
      r.coefficient.shift(5).scale(theta).toCanonical(4),
    );
    expect(r.trace({ ...x, lift: -1, spinor: -1 }).difference).toEqual(trace.difference);
  }
});
