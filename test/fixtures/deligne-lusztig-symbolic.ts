// Original GL2 character-formula regressions, licensed under MIT.
// Split induction counts stable lines. The nonsplit row is the negative of
// the positive-degree cuspidal row: see Etingof et al., Introduction to
// Representation Theory, section 5.25, https://math.mit.edu/~etingof/reprbook.pdf.
// All formulas below are independent of production Green-table computation.
import type { CanonicalCyclotomicTerm } from '../../src/index.js';

interface PrimaryParameter {
  readonly eigenvalue: string;
  readonly degree: number;
  readonly partition: readonly number[];
}

interface EigenvalueNode {
  readonly kind: 'eigenvalue';
  readonly name: string;
  readonly degree: number;
}

interface FrobeniusNode {
  readonly kind: 'frobenius';
  readonly value: EigenvalueNode;
  readonly power: number;
}

export interface SymbolicGL2Case {
  readonly name: string;
  readonly word: readonly number[];
  readonly parameter: readonly PrimaryParameter[];
  readonly terms: readonly {
    readonly coefficient: readonly CanonicalCyclotomicTerm[];
    readonly argument: readonly (EigenvalueNode | FrobeniusNode)[];
  }[];
}

const a: EigenvalueNode = { kind: 'eigenvalue', name: 'a', degree: 1 };
const b: EigenvalueNode = { kind: 'eigenvalue', name: 'b', degree: 1 };
const x: EigenvalueNode = { kind: 'eigenvalue', name: 'x', degree: 2 };
const Fx: FrobeniusNode = { kind: 'frobenius', value: x, power: 1 };
const one: readonly CanonicalCyclotomicTerm[] = [[0, ['1']]];
const scalar = [{ eigenvalue: 'a', degree: 1, partition: [1, 1] }];
const jordan = [{ eigenvalue: 'a', degree: 1, partition: [2] }];
const distinct = [
  { eigenvalue: 'a', degree: 1, partition: [1] },
  { eigenvalue: 'b', degree: 1, partition: [1] },
];
const elliptic = [{ eigenvalue: 'x', degree: 2, partition: [1] }];

/** The four rational Jordan strata, evaluated on each of the two torus types. */
export const symbolicGL2Cases: readonly SymbolicGL2Case[] = [
  {
    name: 'split scalar',
    word: [],
    parameter: scalar,
    terms: [
      {
        coefficient: [
          [0, ['1']],
          [2, ['1']],
        ],
        argument: [a, a],
      },
    ],
  },
  {
    name: 'nonsplit scalar',
    word: [0],
    parameter: scalar,
    terms: [
      {
        coefficient: [
          [0, ['1']],
          [2, ['-1']],
        ],
        argument: [a],
      },
    ],
  },
  {
    name: 'split Jordan',
    word: [],
    parameter: jordan,
    terms: [{ coefficient: one, argument: [a, a] }],
  },
  {
    name: 'nonsplit Jordan',
    word: [0],
    parameter: jordan,
    terms: [{ coefficient: one, argument: [a] }],
  },
  {
    name: 'split distinct',
    word: [],
    parameter: distinct,
    terms: [
      { coefficient: one, argument: [a, b] },
      { coefficient: one, argument: [b, a] },
    ],
  },
  { name: 'nonsplit distinct', word: [0], parameter: distinct, terms: [] },
  { name: 'split elliptic', word: [], parameter: elliptic, terms: [] },
  {
    name: 'nonsplit elliptic',
    word: [0],
    parameter: elliptic,
    terms: [
      { coefficient: one, argument: [x] },
      { coefficient: one, argument: [Fx] },
    ],
  },
];
