import type { EigenvalueExpression, SymbolicClassCondition } from '../../src/index.js';
import type { ExactIntegerPolynomialData } from './canonical.ts';

/** Selected published entries, with the corrected table pinned for a row-level cross-check. */
export const enomotoSp4Reference = Object.freeze({
  source: 'https://doi.org/10.18910/8596',
  pdf: 'https://ir.library.osaka-u.ac.jp/repo/ouka/all/8596/ojm09_01_07.pdf',
  pdfSHA256: 'e55cec0936d42e1e19d1d28f06d0a03d2862238929f7def7a54d9e838453780d',
  entries: 'Table IV-2, p.94, chi5(k) on B5(i), A1 and A2',
  generators: 'Section 1, pp.75-77; rho(k) on the quartic torus, p.85',
  correctedTable:
    'https://github.com/oscar-system/GenericCharacterTables.jl/blob/21f3c10e11ceca94b56d21a6aecfa2891a9abae8/data/Tables/C2/Sp4.0.jl',
  correctedTableSHA256: 'e0e69859d8c6adc7ffb57e7806267999ffca4a9778d59b74bf708e47fedce078',
  domain: 'q even, q >= 4; i,k nonzero modulo q^2+1, each modulo multiplication by +/-1,+/-q',
  normalization: 'R_T(theta_k) = chi5(k); theta_k(h(tau,tau^q)) = tau_tilde^k',
  parameterCorrection: 'The R2 printed at p.85 is R3 in Table IV-2 and the corrected table',
});

/** Literal tau^(ik), tau^(qik), tau^(-ik), tau^(-qik) arguments from the B5 entry. */
export const enomotoQuarticArguments: readonly (readonly EigenvalueExpression[])[] = [
  [{ kind: 'eigenvalue', name: 'a', degree: 4 }],
  [{ kind: 'frobenius', value: { kind: 'eigenvalue', name: 'a', degree: 4 }, power: 1 }],
  [{ kind: 'power', value: { kind: 'eigenvalue', name: 'a', degree: 4 }, exponent: -1 }],
  [
    {
      kind: 'power',
      value: { kind: 'frobenius', value: { kind: 'eigenvalue', name: 'a', degree: 4 }, power: 1 },
      exponent: -1,
    },
  ],
];

// In characteristic two, a != 1 in the norm-one group of order q^2+1
// has four distinct conjugates. Keep every regularity guard in the public formula.
export const enomotoQuarticConditions: readonly SymbolicClassCondition[] = [
  { kind: 'not-equal', left: enomotoQuarticArguments[0][0], right: enomotoQuarticArguments[1][0] },
  { kind: 'not-equal', left: enomotoQuarticArguments[0][0], right: enomotoQuarticArguments[2][0] },
  { kind: 'not-equal', left: enomotoQuarticArguments[0][0], right: enomotoQuarticArguments[3][0] },
  { kind: 'not-equal', left: enomotoQuarticArguments[1][0], right: enomotoQuarticArguments[2][0] },
  { kind: 'not-equal', left: enomotoQuarticArguments[1][0], right: enomotoQuarticArguments[3][0] },
  { kind: 'not-equal', left: enomotoQuarticArguments[2][0], right: enomotoQuarticArguments[3][0] },
];

/** Published unipotent entry and its independently identified natural-vector Jordan label. */
export interface EnomotoUnipotentRow {
  readonly sourceClass: 'A1' | 'A2';
  readonly label: '1111' | '211';
  readonly coefficient: ExactIntegerPolynomialData;
}

export const enomotoUnipotentRows: readonly EnomotoUnipotentRow[] = [
  {
    sourceClass: 'A1',
    label: '1111',
    coefficient: { valuation: 0, coefficients: ['1', '0', '-2', '0', '1'] },
  },
  {
    sourceClass: 'A2',
    label: '211',
    coefficient: { valuation: 0, coefficients: ['1', '0', '-1'] },
  },
];
