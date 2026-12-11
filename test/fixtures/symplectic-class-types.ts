// Original exact fixtures from primary-polynomial enumeration and signed
// partitions in D. E. Taylor, Conjugacy Classes in Finite Conformal Symplectic
// Groups (2021), https://www.maths.usyd.edu.au/u/don/code/Magma/CSpConjugacy.pdf.
// Counts are per fixed multiplier. No Magma implementation or table is copied.
export const symplecticCatalogCounts = [
  { form: 'csp', rank: 3, q: 3, mu: 1, branch: 'square', count: 93n },
  { form: 'csp', rank: 3, q: 3, mu: 2, branch: 'nonsquare', count: 45n },
  { form: 'csp', rank: 3, q: 5, mu: 1, branch: 'square', count: 257n },
  { form: 'csp', rank: 3, q: 5, mu: 2, branch: 'nonsquare', count: 165n },
  { form: 'sp', rank: 1, q: 3, mu: 1, branch: 'square', count: 7n },
  { form: 'sp', rank: 1, q: 5, mu: 1, branch: 'square', count: 9n },
  { form: 'csp', rank: 1, q: 3, mu: 1, branch: 'square', count: 5n },
  { form: 'csp', rank: 1, q: 3, mu: 2, branch: 'nonsquare', count: 3n },
] as const;

// Exact rational coefficient strings in ascending powers of q, including zeros.
export const traceOrbitPolynomials = [
  { branch: 'square', valuation: 0, degree: 1, sign: 1, coefficients: ['-3/2', '1/2'] },
  { branch: 'square', valuation: 0, degree: 1, sign: -1, coefficients: ['-1/2', '1/2'] },
  { branch: 'nonsquare', valuation: 0, degree: 1, sign: 1, coefficients: ['-1/2', '1/2'] },
  { branch: 'nonsquare', valuation: 0, degree: 1, sign: -1, coefficients: ['1/2', '1/2'] },
  { branch: 'square', valuation: 0, degree: 2, sign: 1, coefficients: ['1/4', '-1/2', '1/4'] },
  { branch: 'nonsquare', valuation: 0, degree: 2, sign: 1, coefficients: ['-3/4', '-1/2', '1/4'] },
  { branch: 'square', valuation: 0, degree: 2, sign: -1, coefficients: ['-1/4', '0', '1/4'] },
  { branch: 'nonsquare', valuation: 0, degree: 2, sign: -1, coefficients: ['-1/4', '0', '1/4'] },
  { branch: 'square', valuation: 1, degree: 3, sign: 1, coefficients: ['-1/6', '0', '1/6'] },
  { branch: 'nonsquare', valuation: 1, degree: 3, sign: -1, coefficients: ['-1/6', '0', '1/6'] },
] as const;
