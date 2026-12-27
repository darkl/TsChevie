import type { EigenvalueExpression } from '../symbolic/ExpressionTypes.js';
import type { SymbolicElement } from '../symbolic/SymbolicElementTypes.js';
import type { OrthogonalJordanCharacter } from '../irreducible/orthogonal/OrthogonalCharacterTypes.js';
import type { FaithfulGSpinCharacter } from '../irreducible/spin-expressions/FaithfulGSpinCharacter.js';
import type { OrdinaryPolynomial } from './Types.js';

type Sign = 1 | -1;

/** Rows whose restriction from the regular embedding stays irreducible. Both members of disconnected ordinary series remain selectable. */
export interface SelectionSpinGroup {
  readonly kind: 'spin' | 'omega';
  readonly dimension: number;
  readonly qMod8: 1 | 3 | 5 | 7;
  readonly form: 'split' | 'nonsplit';
  readonly sector: 'unsplit';
}

/** A candidate comparison of an orthogonal Cayley form with a connected Green column.
 * Only the slots with several compatible labels require an explicit comparison. */
export interface ConnectedComparison {
  readonly slot: 'plusOne' | 'minusOne';
  readonly choices: readonly string[];
}

/** A primitive orbit of {y, −y, μ/y, −μ/y}. In turns its start is
 * (k + exchanged/2 + [sign=−1]μ)/(q^degree−sign), with μ=multiplier/(q−1).
 * Choose the least start in its marked orbit, increasing in each repeated pool. */
export interface SpinSelectionDomain {
  readonly kind: 'four-sets';
  readonly multiplier: 0 | 1;
  readonly slots: readonly {
    readonly degree: number;
    readonly sign: Sign;
    readonly exchanged: boolean;
    readonly first: readonly number[];
    readonly second: readonly number[];
    readonly quadratic?: Sign;
    readonly increasing: boolean;
  }[];
  /** Class-only logarithm i=1/4 in the reference projection. */
  readonly orderFour?: boolean;
  /** Primary expressions on the selected side of the central transport. */
  readonly primaries?: readonly {
    readonly element: SymbolicElement;
    readonly degree: number;
    readonly sign: Sign;
    readonly quadratic: Sign;
    readonly partition: readonly number[];
  }[];
}

/** Intrinsic fixed-space signs, central representatives or the actual source label of a single restriction. */
export type SpinSelectionMark =
  | {
      readonly kind: 'cayley';
      readonly eigenvalue: Sign;
      readonly signs: readonly Sign[];
      readonly partition: readonly number[];
    }
  | {
      readonly kind: 'lift';
      readonly lift: Sign;
      readonly spinor: Sign;
      readonly side: 0 | 1;
      readonly orientation: 'even' | 'odd' | 'unique';
    }
  | {
      readonly kind: 'restriction';
      readonly coveringSign: Sign;
      readonly member: number;
      readonly row: OrthogonalJordanCharacter | FaithfulGSpinCharacter;
    };

/** Lower-height sign test in the ordinary return. Add ±leading to the signed lower terms to obtain a multiple of modulus. */
export interface OrdinaryReturnSign {
  readonly height: number;
  readonly form?: Sign;
  readonly modulus: string;
  readonly leading: OrdinaryPolynomial;
  readonly lower: readonly {
    readonly coefficient: OrdinaryPolynomial;
    readonly sourceSign?: OrdinaryReturnSign;
  }[];
}

/** Sum powers in turns before exponentiating. Reduce each argument into [0,1) before taking fractional powers. */
export interface SpinSelectionPhase {
  readonly kind: 'spin';
  readonly powers: readonly {
    readonly coordinate?: number;
    readonly argument: EigenvalueExpression;
    readonly exponent: OrdinaryPolynomial;
  }[];
  readonly sourceSign?: OrdinaryReturnSign;
}
