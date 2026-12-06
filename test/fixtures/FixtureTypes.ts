import type {
  CyclotomicHalfPolynomial,
  ReeFrobenius,
  RootDatum,
  RootDatumCoset,
  SquareRootLaurentPolynomial,
  UnipotentClasses,
  ValuePolynomial,
} from '../../src/index.js';

/** The two public value-table operations compared by the same oracle traversals. */
export type ValueKind = 'green' | 'unipotent';
export type GroupInput = RootDatum | RootDatumCoset | ReeFrobenius | UnipotentClasses;
export type CyclotomicTerm = readonly [number, readonly string[]];
export type CyclotomicTerms = readonly CyclotomicTerm[];
export type HalfPolynomial =
  | ValuePolynomial
  | SquareRootLaurentPolynomial
  | CyclotomicHalfPolynomial;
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
type MemberValue<T, K> = T extends T ? (K extends keyof T ? T[K] : never) : never;
export type MergedOracleRecord<T> = Pick<T, keyof T> & {
  [K in Exclude<UnionKeys<T>, keyof T>]?: MemberValue<T, K>;
};

export interface ComparisonCounts {
  readonly polynomials: number;
  readonly coefficients: number;
}

/** Character parameters serialized by the oracle, retaining periodic-symbol indices. */
export type CanonicalCharacterParameter =
  | Exclude<
      import('../../src/index.js').UnipotentCharacterParameter,
      { kind: 'symbol' | 'product' }
    >
  | {
      readonly kind: 'symbol';
      readonly symbol: readonly (readonly number[])[];
      readonly degeneracy?: 0 | 1;
    }
  | { readonly kind: 'product'; readonly factors: readonly CanonicalCharacterParameter[] };

/** Component-coset data used by the independent Clifford orthogonality checks. */
export interface ComponentCharacterControl {
  readonly characters: readonly (readonly (readonly string[])[])[];
  readonly classSizes: readonly number[];
  readonly order: number;
  readonly weights: readonly string[];
  readonly active?: readonly number[];
  readonly activeCharacters?: readonly number[];
  readonly retained?: readonly number[];
  readonly retainedClasses?: readonly number[];
}

/** Full geometric indices and exact Phi4 characters for component-column inversion. */
export interface SpinColumns extends CyclotomicBasis {
  readonly localSystems: readonly (readonly [number, number])[];
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly geometricClasses: readonly {
    readonly componentCharacters: readonly (readonly (readonly string[])[])[];
    readonly retainedClasses: readonly number[];
    readonly weights: readonly string[];
  }[];
}

export interface RegularSpinColumns extends SpinColumns {
  readonly regularClass: number;
  readonly springerSeries: readonly {
    readonly localSystems: readonly (readonly [number, number])[];
    readonly rowNames: readonly string[];
    readonly levi: readonly number[];
  }[];
}

/** The exact local-system column key for each public value-table operation. */
export function localValueKey(kind: ValueKind): 'localGreen' | 'localUnipotent' {
  if (kind === 'green') {
    return 'localGreen';
  }
  return 'localUnipotent';
}

export interface RootFrame {
  readonly group: RootDatum;
  readonly input: RootDatum | RootDatumCoset;
  readonly coset: RootDatumCoset | undefined;
}

/** Normalize integral and radical specializations to the exact radical JSON representation. */
export function radicalJSON(
  api: import('./FixtureAPI.ts').FixtureAPI,
  value: bigint | import('../../src/index.js').CyclotomicRadicalValue,
): ReturnType<import('../../src/index.js').CyclotomicRadicalValue['toJSON']> {
  if (typeof value === 'bigint') {
    return new api.CyclotomicRadicalValue(value).toJSON();
  }
  return value.toJSON();
}

/** Require an integral polynomial before a test uses the integer arithmetic operations. */
export function integralPolynomial(
  api: import('./FixtureAPI.ts').FixtureAPI,
  value: ValuePolynomial,
): import('../../src/index.js').LaurentPolynomial {
  if (value instanceof api.LaurentPolynomial) {
    return value;
  }
  if (value.denominator !== 1n) {
    throw new TypeError('Expected an integral fixture polynomial');
  }
  return value.numerator;
}
