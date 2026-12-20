import type { SymbolRows } from '../../../classical/characters/ClassicalSymbols.js';
import { gelfandGraevField } from './GelfandGraevConventions.js';
import type { SymplecticInvolutionSeriesCharacter } from './InvolutionSeries.js';

/** Cayley primitive-form and additive marks on the symplectic staircase partition. */
export interface SymplecticGelfandGraevDatum {
  /** eta(det b_2k), with b_d(x,y)=B(c(u)^(d-1)x,y) and c(u)=(u-1)/(u+1). */
  readonly longSquareClass: 1 | -1;
  /** eta(det b_2j) for j=1,...,k-1, in increasing block size 2,4,...,2k-2. */
  readonly binaryDeterminantSquareClasses: readonly (1 | -1)[];
  /** eta(a) for psi(t)=exp(2*pi*i*Tr(a*t)/p), with the positive complex embedding. */
  readonly additiveSquareClass: 1 | -1;
}

/** Ordered cuspidal multiplicities and labels for the marked staircase in Sp_(2k^2). */
export interface SymplecticGelfandGraevSelection {
  /** Positive staircase parameter, so the symplectic rank is k^2. */
  readonly k: number;
  /** Symplectic rank k^2, half the natural dimension. */
  readonly rank: number;
  /** The partition (2k,(2k-2)^2,...,2^2), with the long part occurring once. */
  readonly partition: readonly number[];
  /** Supplied odd prime-power field size in the existing safe-integer field domain. */
  readonly fieldSize: bigint;
  /** Underlying odd prime. */
  readonly characteristic: number;
  /** Extension degree f with fieldSize=p^f. */
  readonly exponent: number;
  /** The copied, frozen marks, with no inferred binary or additive signs. */
  readonly datum: SymplecticGelfandGraevDatum;
  /** G(psi_1)/G0, before scaling by a. G0 is the positive real or imaginary sqrt(eta(-1)*q). */
  readonly gaussRootRatio: 1 | -1;
  /** chi(-I)/chi(1)=(-eta(-1))^k for both characters. PSp descent requires +1. */
  readonly centralSign: 1 | -1;
  /** eta(-1)*eta(det b_2j), in the input order. Minus one means anisotropic. */
  readonly binaryWittSigns: readonly (1 | -1)[];
  /** A=((0,...,2k-1),empty), then its transpose, with positive rank zero and no free primaries. */
  readonly characters: readonly [
    SymplecticInvolutionSeriesCharacter,
    SymplecticInvolutionSeriesCharacter,
  ];
  /** Multiplicities in character order. Any split binary form gives (0,0). */
  readonly multiplicities: readonly [0 | 1, 0 | 1];
  /** The unique multiplicity-one row, absent if any binary form is split. */
  readonly selectedCharacter?: SymplecticInvolutionSeriesCharacter;
}

const pairs = new Map<number, SymplecticGelfandGraevSelection['characters']>();

function characters(k: number): SymplecticGelfandGraevSelection['characters'] {
  const cached = pairs.get(k);
  if (cached) {
    return cached;
  }
  const empty = Object.freeze([]);
  const upper = Object.freeze(Array.from({ length: 2 * k }, (_, i) => i));
  const first: SymbolRows = Object.freeze([upper, empty]);
  const second: SymbolRows = Object.freeze([empty, upper]);
  const pair: SymplecticGelfandGraevSelection['characters'] = Object.freeze([
    Object.freeze({ negative: first, factors: empty }),
    Object.freeze({ negative: second, factors: empty }),
  ]);
  pairs.set(k, pair);
  return pair;
}

/**
 * Select the pure negative cuspidal pair of Sp_(2k^2) on (2k,(2k-2)^2,...,2^2).
 * Fixes c(v)=(v-1)/(v+1), matrix trace and the opposition-free GGGR induced
 * from U(lambda,-2) with character psi(tr(a*c(u)*c(v))). The binary marks
 * are determinants at sizes 2,4,...,2k-2 in that order. For k=1 the list is empty.
 * Uses the ordered continuation for every odd q, including small fields, under
 * the base-change hypotheses in docs/symplectic-gggr-staircase.md#field-scope.
 * A selected label is an input to symplecticInvolutionSeriesExpression, whose
 * ordinary values retain the fixed Gauss root G0. No external row number is assigned.
 * @throws RangeError for invalid k, unsafe natural dimension, missing or invalid marks,
 * or a field outside the existing safe-integer odd prime-power domain.
 * @example symplecticGelfandGraevSelector(4, 9, { longSquareClass: 1, binaryDeterminantSquareClasses: [-1, -1, -1], additiveSquareClass: 1 }).multiplicities; // [0, 1]
 */
export function symplecticGelfandGraevSelector(
  k: number,
  fieldSize: number | bigint,
  datum: SymplecticGelfandGraevDatum,
): SymplecticGelfandGraevSelection {
  if (!Number.isSafeInteger(k) || k < 1 || !Number.isSafeInteger(2 * k * k)) {
    throw new RangeError(
      'The staircase parameter must be positive with safe natural dimension 2k^2',
    );
  }
  const rank = k * k;
  const field = gelfandGraevField(fieldSize, 'Sp' + 2 * rank);
  if (
    !datum ||
    !Array.isArray(datum.binaryDeterminantSquareClasses) ||
    datum.binaryDeterminantSquareClasses.length !== k - 1 ||
    (datum.longSquareClass !== 1 && datum.longSquareClass !== -1) ||
    (datum.additiveSquareClass !== 1 && datum.additiveSquareClass !== -1)
  ) {
    throw new RangeError(
      'Supply the long and additive signs and exactly k-1 binary signs as +1 or -1',
    );
  }
  const marks: readonly (1 | -1)[] = datum.binaryDeterminantSquareClasses;
  for (const sign of marks) {
    if (sign !== 1 && sign !== -1) {
      throw new RangeError('Supply every binary determinant sign as +1 or -1');
    }
  }
  const binary = Object.freeze([...marks]);
  const binaryWittSigns = Object.freeze(
    binary.map((sign): 1 | -1 => (sign === field.etaMinusOne ? 1 : -1)),
  );
  let centralSign: 1 | -1 = 1;
  if (field.etaMinusOne === 1 && k % 2 === 1) {
    centralSign = -1;
  }
  const data: Omit<SymplecticGelfandGraevSelection, 'multiplicities' | 'selectedCharacter'> = {
    k,
    rank,
    partition: Object.freeze([
      2 * k,
      ...Array.from({ length: k - 1 }, (_, j) => 2 * (k - j - 1)).flatMap((d) => [d, d]),
    ]),
    fieldSize: field.fieldSize,
    characteristic: field.characteristic,
    exponent: field.exponent,
    datum: Object.freeze({
      longSquareClass: datum.longSquareClass,
      binaryDeterminantSquareClasses: binary,
      additiveSquareClass: datum.additiveSquareClass,
    }),
    gaussRootRatio: field.gaussRootRatio,
    centralSign,
    binaryWittSigns,
    characters: characters(k),
  };
  if (binaryWittSigns.includes(1)) {
    return Object.freeze({ ...data, multiplicities: Object.freeze([0, 0] as const) });
  }
  // The theorem gives P/2^k*(1+sigma,1-sigma). On the anisotropic fibre
  // P=2^(k-1), so only the sign sigma=-epsilon^(1-k)*eta(a)*alpha*beta*G/G0 is needed.
  let sigma =
    -datum.longSquareClass * datum.additiveSquareClass * field.etaTwo * field.gaussRootRatio;
  if (k % 2 === 0) {
    sigma *= field.etaMinusOne;
  }
  let index = 0;
  let multiplicities: SymplecticGelfandGraevSelection['multiplicities'] = [1, 0];
  if (sigma === -1) {
    index = 1;
    multiplicities = [0, 1];
  }
  return Object.freeze({
    ...data,
    multiplicities: Object.freeze(multiplicities),
    selectedCharacter: data.characters[index],
  });
}
