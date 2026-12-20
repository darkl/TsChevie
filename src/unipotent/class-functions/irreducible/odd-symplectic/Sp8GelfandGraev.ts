import { symplecticGelfandGraevSelector } from './SymplecticGelfandGraev.js';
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
  const selection = symplecticGelfandGraevSelector(2, fieldSize, {
    longSquareClass: datum.lengthFourSquareClass,
    binaryDeterminantSquareClasses: [datum.lengthTwoDeterminantSquareClass],
    additiveSquareClass: datum.additiveSquareClass,
  });
  const data = {
    fieldSize: selection.fieldSize,
    characteristic: selection.characteristic,
    exponent: selection.exponent,
    datum: Object.freeze({
      lengthFourSquareClass: datum.lengthFourSquareClass,
      lengthTwoDeterminantSquareClass: datum.lengthTwoDeterminantSquareClass,
      additiveSquareClass: datum.additiveSquareClass,
    }),
    gaussRootRatio: selection.gaussRootRatio,
    lengthTwoWittSign: selection.binaryWittSigns[0],
    characters: selection.characters,
    multiplicities: selection.multiplicities,
  };
  if (selection.selectedCharacter) {
    return Object.freeze({ ...data, selectedCharacter: selection.selectedCharacter });
  }
  return Object.freeze(data);
}
