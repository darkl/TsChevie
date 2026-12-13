import type { ExactIntegerPolynomialData } from './canonical.ts';

/**
 * Mathematical entries of Simpson-Frame, Can. J. Math. 25 (1973), 486-494,
 * DOI 10.4153/CJM-1973-049-7: Table 1a (p.487), Table 1b (p.488),
 * and generator definitions in section 7 (p.493), specialized to delta=-1.
 * Hoyer-Nebe, equations (3)-(4) and Proposition 4.6(b), identify the
 * rational Borel-torus family. Character parameters remain formal.
 */
export const simpsonFrameSU3Reference = Object.freeze({
  source: 'https://doi.org/10.4153/CJM-1973-049-7',
  sourcePDF:
    'https://www.cambridge.org/core/services/aop-cambridge-core/content/view/S0008414X00050513',
  sourcePDFSHA256: 'cc542e0cf9a4bb497905dad9a9d38315c892ed9ebcb939c500eaa97707cbdad1',
  classTable: 'Table 1a, p.487',
  characterTable: 'Table 1b, p.488, chi_rt^(u) column; u is renamed v here',
  generatorDefinitions: 'section 7, p.493',
  inductionSource: 'https://www.math.rwth-aachen.de/~Gabriele.Nebe/papers/ODSL3SU3.pdf#page=7',
  inductionProposition: '4.6(a)-(b), with equations (3)-(4)',
  inductionPDFSHA256: '7295d42c6a66d7744a769243ffcd50ebb5137173f7add4e47f3fc5666d22b762',
  originalGroupNotation: 'SU(3,q^2), with fixed-field size q',
  group: 'SU3(q)',
  delta: -1,
  hoyerNebeTorusGenerator: 'tau',
  simpsonFrameTorusGenerator: 'sigma',
  simpsonFrameCharacterRoot: 'eta',
  normOneElementGenerator: 'rho=sigma^(q-1)',
  normOneCharacterRoot: 'epsilon=eta^(q-1)',
  characterAdmissibility: 'q-1 does not divide v; v is modulo q^2-1 and v~-q*v',
  realSubfamily: 'v=(q+1)*u, with Simpson-Frame admissibility retained',
});

/** Canonical exact integer polynomial in q, used separately for coefficients and theta powers. */
export type SU3QPolynomial = ExactIntegerPolynomialData;

/** Two extending U3 coordinates, restricted by (1-q)*lambda1+lambda2=0. */
export type SU3TorusPowers = readonly [SU3QPolynomial, SU3QPolynomial];

/** Literal published Green coefficient and the full formal rational torus point. */
export interface SU3PublishedTerm {
  readonly coefficient: SU3QPolynomial;
  readonly arguments: SU3TorusPowers;
}

/** A Simpson-Frame class and its chi_rt^(v) value in the Hoyer-Nebe torus coordinate. */
export interface SU3PublishedRow {
  readonly row: 'C4' | 'C5' | 'C7';
  readonly eigenvalueOrder: 'q+1' | 'q^2-1';
  readonly centralizer: SU3QPolynomial;
  readonly isSemisimple: boolean;
  readonly terms: readonly SU3PublishedTerm[];
}

const one = { valuation: 0, coefficients: ['1'] };
const minusTwo = { valuation: 0, coefficients: ['-2'] };
const qMinusOne = { valuation: 0, coefficients: ['-1', '1'] };

// C4/C5 have eigenvalues a,a,a^-2, a=rho^k and a^3!=1.
// R_T(theta_v)=(q+1)*theta_v(a) at identity in U2, theta_v(a) at regular u.
// C7 has eigenvalues a,a^(q-1),a^-q, a=sigma^k and a^(q+1)!=1.
export const simpsonFrameSU3Rows: readonly SU3PublishedRow[] = [
  {
    row: 'C4',
    eigenvalueOrder: 'q+1',
    isSemisimple: true,
    centralizer: { valuation: 1, coefficients: ['-1', '-1', '1', '1'] },
    terms: [
      { coefficient: { valuation: 0, coefficients: ['1', '1'] }, arguments: [one, minusTwo] },
    ],
  },
  {
    row: 'C5',
    eigenvalueOrder: 'q+1',
    isSemisimple: false,
    centralizer: { valuation: 1, coefficients: ['1', '1'] },
    terms: [{ coefficient: one, arguments: [one, minusTwo] }],
  },
  {
    row: 'C7',
    eigenvalueOrder: 'q^2-1',
    isSemisimple: true,
    centralizer: { valuation: 0, coefficients: ['-1', '0', '1'] },
    terms: [
      { coefficient: one, arguments: [one, qMinusOne] },
      { coefficient: one, arguments: [{ valuation: 1, coefficients: ['-1'] }, qMinusOne] },
    ],
  },
];
