import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber as C,
  LaurentPolynomial as P,
  q as t,
  reeF4Catalog,
  type ReeF4Domain,
} from '../src/index.js';

const root2 = C.rootOfUnity(8).add(C.rootOfUnity(8, -1));
function integral(value: Value) {
  const v = value.valuation * 2;
  return new P(
    value.coefficients.map((c, j) => c.mul(root2.pow(v + j)).toBigInt()),
    v,
  );
}

it('certifies every transported lift in the actual primal and dual lattices', () => {
  for (const mParity of [0, 1] as const) {
    const G = reeF4Catalog({ mParity });
    for (const domain of [...G.semisimple, ...G.series]) {
      for (const { torus, numerator, denominator } of domain.charts) {
        const A = torus.returnMatrix;
        for (const [j, row] of numerator.entries()) {
          for (const [k, p] of row.entries()) {
            const difference = numerator.reduce((sum, r, l) => {
              let a = A[j][l];
              if (domain.side === 'character') {
                a = A[l][j];
              }
              return sum.add(t.mul(r[k]).mul(a));
            }, p.neg());
            if (domain.type === 5) {
              expect(difference.evaluate(1 - 2 * mParity).toBigInt() % 3n).toBe(0n);
            } else {
              expect(difference.divExact(denominator).mul(denominator).equals(difference)).toBe(
                true,
              );
            }
          }
        }
      }
    }
  }
});

function countOrbits(d: ReeF4Domain) {
  const bound = Number(d.moduli[0]?.evaluate(8).toBigInt() ?? 1n);
  const points = new Set<string>();
  const orbits = new Set<string>();
  for (let k = 0; k < bound ** d.moduli.length; k++) {
    const digits = d.moduli.map((_, j) => Math.floor(k / bound ** j) % bound);
    try {
      const point = d.coordinates(8, digits).join();
      points.add(point);
      if (!orbits.has(point)) {
        for (const p of d.orbit(8, digits)) {
          expect(orbits.has(p.join())).toBe(false);
          orbits.add(p.join());
        }
      }
    } catch (error) {
      if (
        !(error instanceof RangeError && error.message.includes('larger connected centralizer'))
      ) {
        throw error;
      }
    }
  }
  expect(points).toEqual(orbits);
  let size = 1;
  if (d.factor === 'torus') {
    size = d.charts[0].torus.actions.length;
  } else if (d.type === 8 || d.type === 10) {
    size = 4;
  } else if (d.moduli.length !== 0) {
    size = 2;
  }
  expect(BigInt(points.size)).toBe(BigInt(size) * d.multiplicity.evaluate(8).toBigInt());
}

it('partitions each open torus or centre without overlap in both lattices at Q=8', () => {
  const G = reeF4Catalog({ mParity: 1 });
  for (const d of [...G.semisimple, ...G.series]) {
    countOrbits(d);
  }
});

// Compare the exponents as polynomial congruences in t, independent
// of the arbitrary individual generators on the two sides of a pairing.
it('transports all three Suzuki orbit sums to the published product coordinates', () => {
  const G = reeF4Catalog({ mParity: 0 });
  const productUnits = [t.sub(1).pow(2).mul(-2), t.pow(2).neg(), t.pow(2)];
  for (const [i, type] of ([2, 8, 10] as const).entries()) {
    const x = G.characterFamily(type, '+').expression(G.classFamily(type, '+'));
    const terms = x.terms.filter((term) =>
      term.coefficient.coefficients.some((c) => !c.isRational),
    );
    // GenericCharacterTables.jl type 2, then Himstedt–Huang B.11 (up to fusion sign).
    const expected = [t.sub(1).mul(2), t, t][i];
    const powers = [expected, expected.neg()];
    if (i !== 0) {
      const other = [t, t.sub(1), t.add(1)][i];
      powers.push(other, other.neg());
    }
    expect(terms).toHaveLength(powers.length);
    for (const [j, { theta }] of terms.entries()) {
      const diff = integral(theta.numerator[0][0]).mul(productUnits[i]).sub(powers[j]);
      const d = integral(theta.denominator);
      expect(diff.divExact(d).mul(d).equals(diff)).toBe(true);
    }
  }
});

it('compares the uniform type-2 value with both nonconstant GenericCharacterTables orbits', () => {
  const G = reeF4Catalog({ mParity: 1 });
  const x = G.characterFamily(2, '1').expression(G.classFamily(2));
  const factor = t.sub(1).pow(2).mul(-2);
  const modulus = t.pow(2).mul(2).sub(1);
  const first = t.mul(2).sub(1);
  const second = t.mul(2).sub(2);
  const powers = [P.of(0), first, first.neg(), second, second.neg()];
  const sums = powers.map(() => new Value([]));
  for (const { coefficient, theta } of x.terms) {
    expect(integral(theta.denominator).equals(modulus)).toBe(true);
    const v = integral(theta.numerator[0][0]).mul(factor);
    // 2t²=1 mod d₀. Reduce the cubic without dividing a possible odd coefficient.
    const reduced = new P([
      v.coefficient(0) + v.coefficient(2) / 2n,
      v.coefficient(1) + v.coefficient(3) / 2n,
    ]);
    const j = powers.findIndex((p) => p.equals(reduced));
    expect(j).toBeGreaterThanOrEqual(0);
    expect(v.sub(reduced).divExact(modulus).mul(modulus).equals(v.sub(reduced))).toBe(true);
    sums[j] = sums[j].add(coefficient);
  }
  const big = new Value([1, 0, 0, 0, 1]);
  const one = new Value([1]);
  expect(sums.map((v) => v.toCanonical(24))).toEqual(
    [big, big, big, one, one].map((v) => v.toCanonical(24)),
  );
});
