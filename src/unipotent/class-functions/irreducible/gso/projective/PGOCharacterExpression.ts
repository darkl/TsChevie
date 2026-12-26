import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { GOInducedCharacterExpression } from '../full/GOInducedExpression.js';
import {
  goCharacterExpression,
  type GOCharacterExpression,
} from '../full/GOCharacterExpression.js';
import type { GSOCharacter, GOCharacter, GOClass, GOInducedClass } from '../GSOTypes.js';
import { projectiveOrthogonalDomain } from './ProjectiveOrthogonalDomain.js';
import { ProjectiveSimilitudeExpression } from './ProjectiveOrthogonalDescent.js';

/** An ordinary character of full rational PGO evaluated on a supplied GO lift. */
export class PGOCharacterExpression extends ProjectiveSimilitudeExpression<GOCharacterExpression> {
  readonly kind = 'adjoint-full' as const;

  /** Pull the character back to GO on the supplied rational lift of the class. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: GOCharacter,
    parameter: GOClass,
    maximumTerms?: number,
  ) {
    const domain = projectiveOrthogonalDomain(input);
    const source = goCharacterExpression(
      domain.specialOrthogonal,
      character,
      parameter,
      maximumTerms,
    );
    super(domain, source);
    Object.freeze(this);
  }
}

/** Evaluate a full rational PGO row in either Witt form at odd q.
 * Supply an adjoint datum and the GO label and class of a lift. Scalar descent uses
 * the original determinant characters and fixed-space and spinor offsets on every branch.
 * @see goCharacterExpression
 * @throws RangeError for incompatible root data, Clifford choices or class marks. */
export function pgoCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GOCharacter,
  parameter: GOClass,
  maximumTerms?: number,
): PGOCharacterExpression {
  return new PGOCharacterExpression(input, character, parameter, maximumTerms);
}

/** Scalar-trivial Clifford-induced rows of full rational PGO in either Witt form at odd q. */
export class ProjectiveOrthogonalInducedCharacterExpression extends ProjectiveSimilitudeExpression<GOInducedCharacterExpression> {
  readonly kind = 'adjoint-induced' as const;

  /** Descend the induced GO row through its full scalar center after checking the adjoint lattice.
   * Scalar descent is required even on a zero outer trace.
   * @throws RangeError for incompatible lattices, labels, classes or central character. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: GSOCharacter,
    parameter: GOInducedClass,
    maximumTerms?: number,
  ) {
    const domain = projectiveOrthogonalDomain(input);
    const source = new GOInducedCharacterExpression(
      domain.specialOrthogonal,
      character,
      parameter,
      maximumTerms,
    );
    super(domain, source);

    Object.freeze(this);
  }
}

/** Evaluate a full PGO Clifford-induced row on a supplied proper or improper rational lift.
 * @throws RangeError outside the certified induced family or for a failed scalar descent. */
export function projectiveOrthogonalInducedCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GSOCharacter,
  parameter: GOInducedClass,
  maximumTerms?: number,
): ProjectiveOrthogonalInducedCharacterExpression {
  return new ProjectiveOrthogonalInducedCharacterExpression(
    input,
    character,
    parameter,
    maximumTerms,
  );
}
