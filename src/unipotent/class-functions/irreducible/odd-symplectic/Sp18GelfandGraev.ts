import type { SymbolRows } from '../../../classical/characters/ClassicalSymbols.js';
import { gelfandGraevField } from './GelfandGraevConventions.js';
import type { SymplecticInvolutionSeriesCharacter } from './InvolutionSeries.js';

/** Rational marks for the opposition-free Sp18 GGGR at (6,4,4,2,2). */
export interface Sp18GelfandGraevDatum {
  /** eta(b6) for b_d(x,y)=B(c(u)^(d-1)x,y), with c(u)=(u-1)/(u+1). */
  readonly lengthSixSquareClass: 1 | -1;
  /** eta(det b4). Its Witt sign is eta(-1) times this mark. */
  readonly lengthFourDeterminantSquareClass: 1 | -1;
  /** eta(det b2). Its Witt sign is eta(-1) times this mark. */
  readonly lengthTwoDeterminantSquareClass: 1 | -1;
  /** eta(a) for psi(x)=exp(2*pi*i*Tr(a*x)/p), using the positive complex embedding. */
  readonly additiveSquareClass: 1 | -1;
}

/** Ordered multiplicities and ordinary character labels for the specified Sp18 datum. */
export interface Sp18GelfandGraevSelection {
  readonly fieldSize: bigint;
  readonly characteristic: number;
  readonly exponent: number;
  /** The four supplied signs, copied and frozen. */
  readonly datum: Sp18GelfandGraevDatum;
  /** G(psi_1)/G0, before additive rescaling, with G0 the positive real or imaginary sqrt(eta(-1)*q). */
  readonly gaussRootRatio: 1 | -1;
  /** The value chi(-I)/chi(1)=-eta(-1) for both rows. PSp descent requires +1. */
  readonly centralSign: 1 | -1;
  /** Minus one means that the length-four binary multiplicity form is anisotropic. */
  readonly lengthFourWittSign: 1 | -1;
  /** Minus one means that the length-two binary multiplicity form is anisotropic. */
  readonly lengthTwoWittSign: 1 | -1;
  /** Existing Waldspurger labels in order A=((0,1,2,3,4,5),empty), A^t. */
  readonly characters: readonly [
    SymplecticInvolutionSeriesCharacter,
    SymplecticInvolutionSeriesCharacter,
  ];
  /** Multiplicities in character order. Both binary forms must be anisotropic for support. */
  readonly multiplicities: readonly [0 | 1, 0 | 1];
  /** The unique multiplicity-one character, absent off the supporting fibre. */
  readonly selectedCharacter?: SymplecticInvolutionSeriesCharacter;
}

const empty = Object.freeze([]);
const upper = Object.freeze([0, 1, 2, 3, 4, 5]);
const first: SymbolRows = Object.freeze([upper, empty]);
const second: SymbolRows = Object.freeze([empty, upper]);
const characters: Sp18GelfandGraevSelection['characters'] = Object.freeze([
  Object.freeze({ negative: first, factors: empty }),
  Object.freeze({ negative: second, factors: empty }),
]);

/**
 * Select the Sp18 pure negative D9 cuspidal pair using its marked GGGR at (6,4,4,2,2).
 * Fixes c(v)=(v-1)/(v+1), matrix trace and induction from U(lambda,-2)
 * with character psi(tr(c(u)*c(v))). All four square-class signs are required.
 * Uses the ordered-symbol continuation at every odd q, with the base-change
 * hypotheses stated in docs/sp18-gelfand-graev-ordering.md.
 * The selected label can be passed to symplecticInvolutionSeriesExpression;
 * ordinary values retain that evaluator's fixed root G0.
 * @throws RangeError for invalid square-class signs or a field outside the existing
 * safe-integer odd prime-power domain.
 * @example sp18GelfandGraevSelector(9, { lengthSixSquareClass: 1, lengthFourDeterminantSquareClass: -1, lengthTwoDeterminantSquareClass: -1, additiveSquareClass: 1 }).multiplicities; // [0, 1]
 */
export function sp18GelfandGraevSelector(
  fieldSize: number | bigint,
  datum: Sp18GelfandGraevDatum,
): Sp18GelfandGraevSelection {
  const field = gelfandGraevField(fieldSize, 'Sp18');
  const {
    lengthSixSquareClass,
    lengthFourDeterminantSquareClass,
    lengthTwoDeterminantSquareClass,
    additiveSquareClass,
  } = datum;
  if (
    [
      lengthSixSquareClass,
      lengthFourDeterminantSquareClass,
      lengthTwoDeterminantSquareClass,
      additiveSquareClass,
    ].some((s) => s !== 1 && s !== -1)
  ) {
    throw new RangeError('Supply all four GGGR square-class signs as +1 or -1');
  }
  let lengthFourWittSign: 1 | -1 = 1;
  if (field.etaMinusOne !== lengthFourDeterminantSquareClass) {
    lengthFourWittSign = -1;
  }
  let lengthTwoWittSign: 1 | -1 = 1;
  if (field.etaMinusOne !== lengthTwoDeterminantSquareClass) {
    lengthTwoWittSign = -1;
  }
  let centralSign: 1 | -1 = 1;
  if (field.etaMinusOne === 1) {
    centralSign = -1;
  }
  const data = {
    fieldSize: field.fieldSize,
    characteristic: field.characteristic,
    exponent: field.exponent,
    datum: Object.freeze({
      lengthSixSquareClass,
      lengthFourDeterminantSquareClass,
      lengthTwoDeterminantSquareClass,
      additiveSquareClass,
    }),
    gaussRootRatio: field.gaussRootRatio,
    centralSign,
    lengthFourWittSign,
    lengthTwoWittSign,
    characters,
  } as const;
  if (lengthFourWittSign === 1 || lengthTwoWittSign === 1) {
    return Object.freeze({ ...data, multiplicities: Object.freeze([0, 0] as const) });
  }
  // On the supporting fibre the difference is -alpha*eta(a)*eta(2)*G/G0.
  const difference =
    -lengthSixSquareClass * additiveSquareClass * field.etaTwo * field.gaussRootRatio;
  let index = 0;
  let multiplicities: Sp18GelfandGraevSelection['multiplicities'] = [1, 0];
  if (difference === -1) {
    index = 1;
    multiplicities = [0, 1];
  }
  return Object.freeze({
    ...data,
    multiplicities: Object.freeze(multiplicities),
    selectedCharacter: characters[index],
  });
}
