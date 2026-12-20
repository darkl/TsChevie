import type { SymbolRows } from '../../../classical/characters/ClassicalSymbols.js';
import { gelfandGraevField } from './GelfandGraevConventions.js';
import type { SymplecticInvolutionSeriesCharacter } from './InvolutionSeries.js';

/** Rational marks for the opposition-free Sp8 GGGR at the partition (4,2,2). */
export interface Sp8GelfandGraevDatum {
  /** eta(b4) for b_d(x,y)=B(c(u)^(d-1)x,y), with c(u)=(u-1)/(u+1). */
  readonly lengthFourSquareClass: 1 | -1;
  /** eta(det b2). Its Witt sign is eta(-1) times this mark. */
  readonly lengthTwoDeterminantSquareClass: 1 | -1;
  /** eta(a) for psi(x)=exp(2*pi*i*Tr(a*x)/p), using the positive complex embedding. */
  readonly additiveSquareClass: 1 | -1;
}

/** Ordered multiplicities and ordinary character labels for the specified finite-field datum. */
export interface Sp8GelfandGraevSelection {
  readonly fieldSize: bigint;
  readonly characteristic: number;
  readonly exponent: number;
  /** The three supplied signs, copied and frozen. */
  readonly datum: Sp8GelfandGraevDatum;
  /** G(psi_1)/G0, before rescaling by a, with G0 the positive real or imaginary sqrt(eta(-1)*q). */
  readonly gaussRootRatio: 1 | -1;
  /** Minus one is the supporting anisotropic binary form. */
  readonly lengthTwoWittSign: 1 | -1;
  /** Existing Waldspurger labels in order A=((0,1,2,3),empty), A^t. */
  readonly characters: readonly [
    SymplecticInvolutionSeriesCharacter,
    SymplecticInvolutionSeriesCharacter,
  ];
  /** Multiplicities in the same order as characters. A split binary form gives (0,0). */
  readonly multiplicities: readonly [0 | 1, 0 | 1];
  /** The unique multiplicity-one character, absent when both multiplicities vanish. */
  readonly selectedCharacter?: SymplecticInvolutionSeriesCharacter;
}

const empty = Object.freeze([]);
const upper = Object.freeze([0, 1, 2, 3]);
const first: SymbolRows = Object.freeze([upper, empty]);
const second: SymbolRows = Object.freeze([empty, upper]);
const characters: Sp8GelfandGraevSelection['characters'] = Object.freeze([
  Object.freeze({ negative: first, factors: empty }),
  Object.freeze({ negative: second, factors: empty }),
]);

/**
 * Select the Sp8 pure negative D4 cuspidal pair using its marked GGGR at (4,2,2).
 * Fixes the Cayley map c(v)=(v-1)/(v+1), the trace pairing and induction from
 * U(lambda,-2) with character psi(tr(c(u)*c(v))). The additive sign is required.
 * Uses the existing ordered-symbol continuation for every odd q, with the
 * base-change hypotheses stated in docs/symplectic-gelfand-graev-ordering.md.
 * The selected label can be passed to symplecticInvolutionSeriesExpression;
 * its symbolic value still uses that evaluator's fixed Gauss root G0.
 * @throws RangeError for invalid square-class signs or a field outside the existing
 * safe-integer odd prime-power domain.
 * @example sp8GelfandGraevSelector(25, { lengthFourSquareClass: 1, lengthTwoDeterminantSquareClass: -1, additiveSquareClass: 1 }).multiplicities; // [1, 0]
 */
export function sp8GelfandGraevSelector(
  fieldSize: number | bigint,
  datum: Sp8GelfandGraevDatum,
): Sp8GelfandGraevSelection {
  const field = gelfandGraevField(fieldSize, 'Sp8');
  const { lengthFourSquareClass, lengthTwoDeterminantSquareClass, additiveSquareClass } = datum;
  if (
    [lengthFourSquareClass, lengthTwoDeterminantSquareClass, additiveSquareClass].some(
      (s) => s !== 1 && s !== -1,
    )
  ) {
    throw new RangeError('Supply all three GGGR square-class signs as +1 or -1');
  }
  let lengthTwoWittSign: 1 | -1 = 1;
  if (field.etaMinusOne !== lengthTwoDeterminantSquareClass) {
    lengthTwoWittSign = -1;
  }
  const data = {
    fieldSize: field.fieldSize,
    characteristic: field.characteristic,
    exponent: field.exponent,
    datum: Object.freeze({
      lengthFourSquareClass,
      lengthTwoDeterminantSquareClass,
      additiveSquareClass,
    }),
    gaussRootRatio: field.gaussRootRatio,
    lengthTwoWittSign,
    characters,
  } as const;
  if (lengthTwoWittSign === 1) {
    return Object.freeze({ ...data, multiplicities: Object.freeze([0, 0] as const) });
  }
  const difference =
    -lengthFourSquareClass *
    additiveSquareClass *
    field.etaMinusOne *
    field.etaTwo *
    field.gaussRootRatio;
  let index = 0;
  let multiplicities: Sp8GelfandGraevSelection['multiplicities'] = [1, 0];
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
