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

// Canonical nonzero terms in t=sqrt(q), conductor one, with exact rational coefficients.
export const traceOrbitPolynomials = [
  {
    branch: 'square',
    degree: 1,
    sign: 1,
    terms: [
      [0, ['-3/2']],
      [2, ['1/2']],
    ],
  },
  {
    branch: 'square',
    degree: 1,
    sign: -1,
    terms: [
      [0, ['-1/2']],
      [2, ['1/2']],
    ],
  },
  {
    branch: 'nonsquare',
    degree: 1,
    sign: 1,
    terms: [
      [0, ['-1/2']],
      [2, ['1/2']],
    ],
  },
  {
    branch: 'nonsquare',
    degree: 1,
    sign: -1,
    terms: [
      [0, ['1/2']],
      [2, ['1/2']],
    ],
  },
  {
    branch: 'square',
    degree: 2,
    sign: 1,
    terms: [
      [0, ['1/4']],
      [2, ['-1/2']],
      [4, ['1/4']],
    ],
  },
  {
    branch: 'nonsquare',
    degree: 2,
    sign: 1,
    terms: [
      [0, ['-3/4']],
      [2, ['-1/2']],
      [4, ['1/4']],
    ],
  },
  {
    branch: 'square',
    degree: 2,
    sign: -1,
    terms: [
      [0, ['-1/4']],
      [4, ['1/4']],
    ],
  },
  {
    branch: 'nonsquare',
    degree: 2,
    sign: -1,
    terms: [
      [0, ['-1/4']],
      [4, ['1/4']],
    ],
  },
  {
    branch: 'square',
    degree: 3,
    sign: 1,
    terms: [
      [2, ['-1/6']],
      [6, ['1/6']],
    ],
  },
  {
    branch: 'nonsquare',
    degree: 3,
    sign: -1,
    terms: [
      [2, ['-1/6']],
      [6, ['1/6']],
    ],
  },
] as const;
