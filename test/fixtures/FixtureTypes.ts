import type {
  RootDatum,
  RootDatumCoset,
  ReeFrobenius,
  UnipotentClasses,
  ValuePolynomial,
  SquareRootLaurentPolynomial,
  CyclotomicHalfPolynomial,
} from '../../src/index.js';

/** The two public value-table operations compared by the same oracle traversals. */
export type ValueKind = 'green' | 'unipotent';
export type GroupInput = RootDatum | RootDatumCoset | ReeFrobenius | UnipotentClasses;
export type CyclotomicTerm = readonly [number, readonly string[]];
export type CyclotomicTerms = readonly CyclotomicTerm[];
export type HalfPolynomial = ValuePolynomial | SquareRootLaurentPolynomial | CyclotomicHalfPolynomial;
export interface CyclotomicBasis {
  readonly cyclotomicOrder: number;
  readonly cyclotomicModulus: readonly string[];
}

/** Recover the caller's integral root datum without constructing any table. */
export function datumOf(input: GroupInput): RootDatum {
  if ('W' in input) {
    return input.W;
  }
  if ('group' in input) {
    return input.group;
  }
  return input;
}

/** Combine shared fixture records while keeping fields unique to one convention optional. */
type UnionKeys<T> = T extends T ? keyof T : never;
type MemberValue<T, K> = T extends T ? K extends keyof T ? T[K] : never : never;
export type MergedOracleRecord<T> = Pick<T, keyof T> & {
  [K in Exclude<UnionKeys<T>, keyof T>]?: MemberValue<T, K>;
};

export interface ComparisonCounts {
  readonly polynomials: number;
  readonly coefficients: number;
}
