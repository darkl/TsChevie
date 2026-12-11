// Exact Artin–Schreier trace counts, in t=sqrt(q), conductor one.
// Coefficients are reduced rational strings; zero terms are omitted.
export const evenTraceOrbitPolynomials = [
  {
    degree: 1,
    sign: 1,
    terms: [
      [0, ['-1']],
      [2, ['1/2']],
    ],
  },
  { degree: 1, sign: -1, terms: [[2, ['1/2']]] },
  {
    degree: 2,
    sign: 1,
    terms: [
      [2, ['-1/2']],
      [4, ['1/4']],
    ],
  },
  { degree: 2, sign: -1, terms: [[4, ['1/4']]] },
  {
    degree: 3,
    sign: 1,
    terms: [
      [2, ['-1/6']],
      [6, ['1/6']],
    ],
  },
  {
    degree: 3,
    sign: -1,
    terms: [
      [2, ['-1/6']],
      [6, ['1/6']],
    ],
  },
  {
    degree: 4,
    sign: 1,
    terms: [
      [4, ['-1/4']],
      [8, ['1/8']],
    ],
  },
  { degree: 4, sign: -1, terms: [[8, ['1/8']]] },
] as const;
