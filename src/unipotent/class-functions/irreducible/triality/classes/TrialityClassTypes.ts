import type { Matrix } from '../../../../../algebra/Matrix.js';
import type { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { Word } from '../../../../../coxeter/Coxeter.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import type { RootDatumSubcoset } from '../../../../../rootdata/RootDatumSubcoset.js';
import type { UnipotentClasses } from '../../../../green/UnipotentClasses.js';
import type { DeligneLusztigUnipotentClass } from '../../../DeligneLusztigMixedTypes.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../../symbolic/SymbolicElementTypes.js';
import type { TrialityInvolutionClass } from '../involution/TrialityInvolutionClass.js';
import type { TrialityJordanClass } from '../TrialityJordanClass.js';
import type { TrialityCentralizerIsogeny } from './TrialityCentralizerIsogeny.js';

/** One ambient unipotent class, selected by its native rational label rather than a column position. */
export interface TrialityUnipotentClassParameter {
  readonly kind: 'unipotent';
  /** 0 selects odd characteristic; a prime selects that characteristic exactly. */
  readonly characteristic: number;
  readonly label: string;
}

/** A supplied regular torus point in the caller's original integral character basis. */
export interface TrialityRegularSemisimpleClassParameter {
  readonly kind: 'regular-semisimple';
  /** A direct root-free subspets of the exact ambient owner. */
  readonly torus: RootDatumSubcoset;
  /** One symbolic element per original X-basis character; qF-fixity and regularity stay explicit. */
  readonly coordinates: readonly SymbolicElement[];
}

/** Shared class-side input domain; each ordinary series may retain additional row/field guards. */
export type TrialityOrdinaryClass =
  | TrialityJordanClass
  | TrialityInvolutionClass
  | TrialityUnipotentClassParameter
  | TrialityRegularSemisimpleClassParameter;

/** Normalized class-side data, independent of any ordinary row or torus character. */
export interface TrialityClassData<
  Parameter extends TrialityOrdinaryClass = TrialityOrdinaryClass,
> {
  readonly parameter: Parameter;
  readonly coset: RootDatumCoset;
  /** G for ambient unipotence, the supplied torus for regular semisimple input, or the embedded C(s). */
  readonly centralizer: RootDatumCoset;
  readonly coordinates: readonly SymbolicElement[];
  readonly conditions: readonly SymbolicClassCondition[];
  readonly characteristic?: number;
  readonly unipotentClasses?: UnipotentClasses;
  readonly greenTransport?: TrialityCentralizerIsogeny;
  readonly unipotentClass: DeligneLusztigUnipotentClass;
}

/** One distinct rational torus point and its connected-centralizer Green transport. */
export interface TrialityJordanContribution {
  /** Full original X-basis action taking the class point to the source-torus point. */
  readonly action: Matrix;
  /** Multiplicative coordinates in the original X basis, preserving all field assumptions. */
  readonly point: readonly SymbolicElement[];
  /** A^-1 F_T A=d F_C, expressed in C's actual simple-root frame. */
  readonly relativeWord: Word;
  /** Native Green row, or the certified rank-one return tuple for a coupled involution. */
  readonly greenRow: number;
  /** Original rational Green column; the coupled involution retains its published five-column axis. */
  readonly greenColumn: number;
  readonly coefficient: LaurentPolynomial;
}
