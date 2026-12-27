import { expect, it } from 'vitest';
import {
  intermediateTypeACatalog,
  LaurentPolynomial as Poly,
  q,
  RationalLaurentPolynomial as Fraction,
  spinCharacterCatalog,
} from '../src/index.js';
import {
  addClassCounts,
  scaleClassCount,
} from '../src/unipotent/class-functions/catalogs/projective/ProjectiveTraceCounts.js';
import { counts, degrees } from './fixtures/IntermediateA5Degrees.ts';

const phi1 = q.sub(1),
  phi2 = q.add(1),
  phi3 = new Poly([1, 1, 1]),
  phi4 = q.pow(2).add(1);
const phi5 = new Poly([1, 1, 1, 1, 1]),
  phi6 = new Poly([1, -1, 1]);
const phi8 = q.pow(4).add(1),
  phi10 = new Poly([1, -1, 1, -1, 1]);
const vectorDegree = phi1.pow(2).mul(phi3).mul(phi5).mul(phi6);
const quarterMultiplicityDegree = q
  .pow(2)
  .mul(vectorDegree)
  .mul(phi2.pow(2))
  .mul(phi4)
  .mul(phi6)
  .mul(phi8)
  .mul(phi10);

// Lines 4 and 219 (resp. 220) of Lübeck's D6HS_1mod4 (resp. _3mod4).
// Each full rational group includes the nonlifting coset. Compare all
// extensions and inductions with exactly the indicated generic degree.
for (const [residue, quotient, numerator] of [
  [1, 0, phi1],
  [3, 1, phi2],
  [5, 1, phi1],
  [7, 0, phi2],
] as const) {
  it(`checks the split D₆ half-spin multiplicities for kernel ${quotient} at q ≡ ${residue} mod 8`, () => {
    const catalog = spinCharacterCatalog(12, residue);
    let first = new Fraction(0),
      second = new Fraction(0);
    for (const { degree, multiplicity } of catalog.halfSpinFamilies(quotient)) {
      if (degree.degree === vectorDegree.degree && degree.equals(vectorDegree)) {
        first = addClassCounts(first, multiplicity);
      }
      if (
        degree.degree === quarterMultiplicityDegree.degree &&
        degree.equals(quarterMultiplicityDegree)
      ) {
        second = addClassCounts(second, multiplicity);
      }
    }
    expect(first).toEqual(new Fraction(phi1, 2));
    expect(second).toEqual(new Fraction(numerator, 4));
  }, 30000);
}

it('distinguishes the two SO₁₂⁺ degrees in D6SO_1mod2, lines 4 and 6', () => {
  let whole = new Fraction(0),
    half = new Fraction(0);
  const smaller = new Fraction(vectorDegree, 2);
  for (const f of spinCharacterCatalog(12, 1).families('omega')) {
    if (f.degree.degree !== vectorDegree.degree) {
      continue;
    }
    // SO/Ω has order two. A self-twist restricts to a pair and
    // every other Ω member extends twice, including disconnected labels.
    const paired = f.source.kind === 'paired';
    let degree = f.degree,
      copies = 2 * f.rowCount;
    if (paired) {
      degree = scaleClassCount(degree, 2);
      copies = f.rowCount / 2;
    }
    if (degree.equals(vectorDegree)) {
      whole = addClassCounts(whole, scaleClassCount(f.multiplicity, copies));
    }
    if (degree.equals(smaller)) {
      half = addClassCounts(half, scaleClassCount(f.multiplicity, copies));
    }
  }
  expect(whole.equals(phi1)).toBe(true);
  expect(half.equals(4)).toBe(true);
}, 30000);

// The JSON key retains the valuation and every reduced rational coefficient.
function publishedTypeADegrees(column: number, factors: readonly Poly[]) {
  const result = new Map<string, Fraction>();
  for (const [valuation, divisor, powers, indices] of degrees) {
    const index = indices[column];
    if (index === 0) {
      continue;
    }
    const numerator = [...powers].reduce(
      (p, x, i) => p.mul(factors[i].pow(Number(x))),
      q.pow(valuation),
    );
    const degree = new Fraction(numerator, divisor);
    result.set(JSON.stringify(degree), new Fraction(new Poly(counts[index]), 720));
  }
  return result;
}

// f2 and f3 denote the coroot-lattice index in the cocharacter lattice.
// gcd(12,q−ε)=6 or 12 covers q ≡ ε mod 6, as in the four published lists.
for (const [side, form] of (['linear', 'unitary'] as const).entries()) {
  const factors = [
    [phi1, phi2, phi3, phi4, phi5, phi6],
    [phi2, phi1, phi6, phi4, phi10, phi3],
  ][side];
  for (const [kernelOrder, expectedSize] of [
    [2, 112],
    [3, 125],
  ] as const) {
    it(`matches the complete ${form} A₅ f${kernelOrder} degree multiset for a rational centre`, () => {
      const expected = publishedTypeADegrees(2 * side + kernelOrder - 2, factors);
      expect(expected.size).toBe(expectedSize);
      const catalog = intermediateTypeACatalog(6, form, { kernelOrder });
      for (const index of [6, 12]) {
        const actual = new Map<string, Fraction>();
        for (const row of catalog.branch(index).rowFamilies()) {
          const d = JSON.stringify(row.degree);
          actual.set(d, addClassCounts(actual.get(d) ?? new Fraction(0), row.multiplicity));
        }
        expect(actual).toEqual(expected);
      }
    });
  }
}
