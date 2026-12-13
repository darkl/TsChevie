import type { ExactIntegerPolynomialData } from './canonical.ts';
import type { EigenvalueExpression } from '../../src/index.js';

/** Literal mathematical data from Simpson–Frame Tables 1a–1b, with delta=+1. */
export const simpsonFrameSL3Reference = Object.freeze({
  source: 'https://doi.org/10.4153/CJM-1973-049-7',
  sourcePDF:
    'https://www.cambridge.org/core/services/aop-cambridge-core/content/view/S0008414X00050513',
  sourcePDFSHA256: 'cc542e0cf9a4bb497905dad9a9d38315c892ed9ebcb939c500eaa97707cbdad1',
  classTable: 'Table 1a, p.487',
  characterTable: 'Table 1b, p.488, chi_rt^(u) column',
  generatorDefinitions: 'section 7, p.493',
  normalizationSource: 'https://masaooi.github.io/DL.pdf#page=63',
  normalizationTheorems: 'Corollary 8.5 and Theorem 9.13',
  group: 'SL3(q)',
  delta: 1,
  torusWord: [0],
  characterIndex: 'u=(q-1)*v, modulo q^2-1, with u~q*u',
  characterAdmissibility: 'q+1 does not divide (q-1)*v',
  classGenerators: 'rho=sigma^(q+1); C7 has b=sigma^(-k)',
  characterGenerators: 'epsilon=eta^(q+1); beta(sigma)=eta^((q-1)*v)',
  normalization: 'R_T(theta_v)=-chi_rt^((q-1)*v)',
  characterDegree: { valuation: 0, coefficients: ['-1', '0', '0', '1'] },
});

/** Exact ascending integer coefficients in q, independent of all character phases. */
export type SL3QPolynomial = ExactIntegerPolynomialData;

/** Full determinant-kernel torus point before restricting the character subfamily. */
export interface SL3PublishedTerm {
  readonly coefficient: SL3QPolynomial;
  readonly argument: readonly [EigenvalueExpression, EigenvalueExpression];
}

/** A printed chi_rt entry, with the power multiplying the formal character index v. */
export interface SL3CharacterTerm {
  readonly coefficient: SL3QPolynomial;
  readonly phase: SL3QPolynomial;
}

/** Source class geometry, full theta arguments and the literal restricted character entry. */
export interface SL3PublishedRow {
  readonly row: 'C4' | 'C5' | 'C7';
  readonly isSemisimple: boolean;
  readonly centralizer: SL3QPolynomial;
  readonly terms: readonly SL3PublishedTerm[];
  readonly characterTerms: readonly SL3CharacterTerm[];
}

const zero = { valuation: 0, coefficients: ['0'] };
const one = { valuation: 0, coefficients: ['1'] };
const minusOne = { valuation: 0, coefficients: ['-1'] };
const q = { valuation: 1, coefficients: ['1'] };
const a: EigenvalueExpression = { kind: 'eigenvalue', name: 'a', degree: 1 };
const b: EigenvalueExpression = { kind: 'eigenvalue', name: 'b', degree: 2 };
const aMinusTwo: EigenvalueExpression = { kind: 'power', value: a, exponent: -2 };
const normB: EigenvalueExpression = { kind: 'norm', value: b, fromDegree: 2, toDegree: 1 };
const inverseNormB: EigenvalueExpression = { kind: 'power', value: normB, exponent: -1 };

// t(b)=diag(b,b^q,N(b)^-1). C4/C5 set b=a=rho^k with a^3!=1.
// beta|Fq*=1 in the declared subfamily, so epsilon^(u*k)=1 on C4/C5.
// On C7 b=sigma^(-k), beta(b) and beta(b^q) have powers -1,-q.
// Modulo q+1 these are q,1: exactly the unordered printed powers 1,q.
export const simpsonFrameSL3Rows: readonly SL3PublishedRow[] = [
  {
    row: 'C4',
    isSemisimple: true,
    centralizer: { valuation: 1, coefficients: ['1', '-1', '-1', '1'] },
    terms: [{ coefficient: { valuation: 0, coefficients: ['1', '-1'] }, argument: [a, aMinusTwo] }],
    characterTerms: [{ coefficient: { valuation: 0, coefficients: ['-1', '1'] }, phase: zero }],
  },
  {
    row: 'C5',
    isSemisimple: false,
    centralizer: { valuation: 1, coefficients: ['-1', '1'] },
    terms: [{ coefficient: one, argument: [a, aMinusTwo] }],
    characterTerms: [{ coefficient: minusOne, phase: zero }],
  },
  {
    row: 'C7',
    isSemisimple: true,
    centralizer: { valuation: 0, coefficients: ['-1', '0', '1'] },
    terms: [
      { coefficient: one, argument: [b, inverseNormB] },
      { coefficient: one, argument: [{ kind: 'frobenius', value: b, power: 1 }, inverseNormB] },
    ],
    characterTerms: [
      { coefficient: minusOne, phase: one },
      { coefficient: minusOne, phase: q },
    ],
  },
];

/** Fixed nontrivial elliptic character; the C8 entry is independent of constituent index u. */
export const simpsonFrameSL3Elliptic = Object.freeze({
  source: simpsonFrameSL3Reference.source,
  sourcePDFSHA256: simpsonFrameSL3Reference.sourcePDFSHA256,
  class: 'C8^k, Table 1a p.487: (tau^k,tau^(q*k),tau^(q^2*k))',
  characterColumn: "Table 1b p.488, unprimed chi_(r^2*s')^(u), u=0,1,2",
  generatorDefinitions: 'section 7 p.493: t=N, r=q-1, gamma=gamma1^r',
  torusGenerator: 'h=tau, of order N=q^2+q+1',
  characterCalibration: 'theta(h)=omega=gamma^(N/3)',
  characterCondition: { modulus: 3, residue: 1 },
  exponent: { numerator: { valuation: 0, coefficients: ['1', '1', '1'] }, denominator: 3 },
  constituents: [
    { index: 0, coefficient: { valuation: 0, coefficients: ['1'] }, phasePower: 1 },
    { index: 1, coefficient: { valuation: 0, coefficients: ['1'] }, phasePower: 1 },
    { index: 2, coefficient: { valuation: 0, coefficients: ['1'] }, phasePower: 1 },
  ],
  // The coefficient multiplies the unevaluated theta(h^k), not a chosen root of unity.
  expectedCoefficient: { valuation: 0, coefficients: ['3'] },
});
