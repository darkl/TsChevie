import type { SplitG2Field } from '../../src/index.js';
import type { ExactIntegerPolynomialData } from './canonical.ts';

/** Public mathematical controls; reference PDFs and generic-table source stay outside Git. */
export const g2LiteratureReference = Object.freeze({
  transport: {
    source: 'https://masaooi.github.io/DL.pdf#page=95',
    sections: '13.3, Table 3 (p.92) and the Coxeter-torus calculation on p.95',
    pdfSHA256: '674f86c96ade70f8e4a0bfd7157756c44e7cdb1417848369a685979048c373b3',
    kind: 'torus transport, not a generic character-table row',
  },
  mixed: {
    geometry: 'https://arxiv.org/pdf/2105.00722v2',
    geometrySections: 'Geck, Example 2.6 and Lemmas 2.5, 3.1-3.2',
    geometryPDFSHA256: '311c7e533dc22da40d5fc705eb94a126a22efa8d004ab1f61e06e7031e4a7d9a',
    green: 'https://www.math.wm.edu/~vinroot/charunitary.pdf',
    greenSections: 'Thiem-Vinroot, (4.3) and Theorem 4.1',
    greenPDFSHA256: 'b991f007706f75edbaeeb8376efb919ab497f79b3ac95d2be9def7183aab0ef0',
    kind: 'literature-derived mixed formula, not a verbatim table row',
    characteristic: 'p>3',
    geometricPoint: ['0', '1/3'],
    connectedRoots: [
      [1, 0],
      [1, 3],
    ],
    unipotentPartition: [2, 1],
    ambientRationalWeylOrder: 6,
    centralizerRationalWeylOrder: 3,
  },
  genericRow: {
    source:
      'https://github.com/oscar-system/GenericCharacterTables.jl/blob/406ba0d0bc69f8738a03e81a145b96335608d47f/data/Tables/G2/G2.111.jl',
    revision: '406ba0d0bc69f8738a03e81a145b96335608d47f',
    fileSHA256: '7db7de8998eb16c3f021fc0f5a85844dbb492e79c5c9672d437cbce77eca3afb',
    bibliography: 'Chang-Ree, The characters of G2(q), Symposia Mathematica XIII (1974), 395-413',
    table: 'G2.111',
    fieldCondition: 'q=1 (mod 12)',
    character: 'X_3',
    class: 'k_{3,1}',
    oneBasedCharacterIndex: 30,
    oneBasedClassIndex: 14,
    parameter: 'k modulo q^2+q+1; exclude multiples of (q^2+q+1)/3',
    scalar: '(1-q)*(exp(2*pi*i*k/3)+exp(-2*pi*i*k/3))',
    mixedCentralizer: 'q^3*(q-1)',
    degree: '(q-1)*(q^2-1)*(q^3+1)',
  },
});

/** Canonical integer polynomial in q, with low-to-high coefficients and exact decimal integers. */
export type G2ExactQPolynomial = ExactIntegerPolynomialData;

/** A branch proved by the long-root A2 torus fusion and the classical/unitary Green identity. */
export interface G2MixedLiteratureRow {
  readonly name: 'split-A2' | 'unitary-A2';
  readonly residueModuloThree: 1 | -1;
  readonly referenceFields: readonly number[];
  readonly torusWord: readonly number[];
  readonly missingWord: readonly number[];
  readonly coefficient: G2ExactQPolynomial;
  readonly torusOrder: G2ExactQPolynomial;
}

export const g2MixedLiteratureRows: readonly G2MixedLiteratureRow[] = [
  {
    name: 'split-A2',
    residueModuloThree: 1,
    referenceFields: [7, 13],
    torusWord: [0, 1, 0, 1],
    missingWord: [0, 1],
    coefficient: { valuation: 0, coefficients: ['1', '-1'] },
    torusOrder: { valuation: 0, coefficients: ['1', '1', '1'] },
  },
  {
    name: 'unitary-A2',
    residueModuloThree: -1,
    referenceFields: [5, 11],
    torusWord: [0, 1],
    missingWord: [0, 1, 0, 1],
    coefficient: { valuation: 0, coefficients: ['1', '1'] },
    torusOrder: { valuation: 0, coefficients: ['1', '-1', '1'] },
  },
];

// Ordered a, a^q, a^(q^2), a^(q^3), a^(q^4), a^(q^5), modulo Phi_6(q).
export const g2CoxeterPowers: readonly G2ExactQPolynomial[] = [
  { valuation: 0, coefficients: ['1'] },
  { valuation: 1, coefficients: ['1'] },
  { valuation: 0, coefficients: ['-1', '1'] },
  { valuation: 0, coefficients: ['-1'] },
  { valuation: 1, coefficients: ['-1'] },
  { valuation: 0, coefficients: ['1', '-1'] },
];

/** Two mathematical entries, not a transplant of the generic table or its implementation. */
export const g2GenericRowEntry = Object.freeze({
  coefficient: { valuation: 0, coefficients: ['1', '-1'] },
  powers: [
    [0, 1],
    [0, -1],
  ],
  centralizerOrder: { valuation: 3, coefficients: ['-1', '1'] },
  degree: { valuation: 0, coefficients: ['1', '-1', '-1', '2', '-1', '-1', '1'] },
});

// GenericCharacterTables.jl, 406ba0d0bc69f8738a03e81a145b96335608d47f,
// data/Tables/G2/G2.*.jl, chardegree, classlength, classsums and charsums.
// Keep unordered degrees for the equal-degree pairs, with no generator choice.
export const g2Branches: readonly [string, SplitG2Field, number, number][] = [
  ['01', { characteristic: 2, qMod3: 1 }, 4, 32],
  ['02', { characteristic: 2, qMod3: 2 }, 8, 88],
  ['101', { characteristic: 3, qMod4: 1 }, 9, 107],
  ['103', { characteristic: 3, qMod4: 3 }, 3, 23],
  ['111', { characteristic: 0, qMod3: 1, qMod4: 1 }, 13, 204],
  ['113', { characteristic: 0, qMod3: 1, qMod4: 3 }, 7, 72],
  ['121', { characteristic: 0, qMod3: 2, qMod4: 1 }, 5, 44],
  ['123', { characteristic: 0, qMod3: 2, qMod4: 3 }, 11, 152],
];
