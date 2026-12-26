import type { ValuePolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { orthogonalFieldSize } from '../../../catalogs/orthogonal/RegularOrthogonalClasses.js';
import {
  characterExponents,
  scalarCharacterExponent,
} from '../../even-symplectic/EvenCharacterSpecialization.js';
import type {
  OrthogonalJordanCharacter,
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterCondition,
} from '../../orthogonal/OrthogonalCharacterTypes.js';
import { goCharacterDegree, gsoCharacterData } from '../GSOCharacterData.js';
import type { GOCharacter, GOGraphAction, GSOCharacter } from '../GSOTypes.js';
import { projectiveOrthogonalDescent } from '../projective/ProjectiveOrthogonalDescent.js';

/** One scalar-trivial GO label over the supplied SO row at a fixed field and free residues. */
export interface PGOCharacterParameter {
  /** Supply this label to pgoCharacterExpression in the corresponding adjoint frame. */
  readonly character: GOCharacter;
  /** Determinant residues as supplied, followed by the solved multiplier exponent. */
  readonly exponents: readonly bigint[];
}

/** Class-independent Clifford choices for one marked SO character in odd characteristic. */
export interface GOCharacterParameters {
  /** SO datum and optional Frobenius in the original vector frame. */
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  /** Graph action on a connected lift after accounting for the spinor twist. */
  readonly graphAction: GOGraphAction;
  /** GSO rows at a fixed multiplier exponent. The marked lift precedes its quadratic twist. */
  readonly connected: readonly GSOCharacter[];
  /** GO rows in connected-lift order, then positive and negative extension order.
   * A graph pair gives a single induced label per orbit. */
  readonly characters: readonly GOCharacter[];
  /** Common degree of the GO rows. */
  readonly degree: ValuePolynomial;
  /** Free determinant coordinates followed by the multiplier. */
  readonly characterCoordinates: readonly OrthogonalCharacterCoordinate[];
  /** Full-orbit and disjointness conditions independent of the class. */
  readonly characterConditions: readonly OrthogonalCharacterCondition[];
  /** Additional scalar congruence for full rational PGO in these same coordinates. */
  readonly projectiveCondition: Extract<OrthogonalCharacterCondition, { kind: 'scalar-trivial' }>;
  /** Select all distinct PGO rows over this SO label using only the free determinant exponents.
   * The multiplier is solved modulo (q−1)/2. The Clifford choices account for its quadratic twist.
   * Returns an empty list for nontrivial action of −I.
   * @throws RangeError for an invalid odd field, wrong number of free exponents or invalid dual orbits. */
  projectiveCharacters(
    fieldSize: number | bigint,
    freeExponents?: readonly (number | bigint)[],
  ): readonly PGOCharacterParameter[];
}

function graphOrbits(
  connected: readonly GSOCharacter[],
  action: GOGraphAction,
): readonly GOCharacter[] {
  const characters: GOCharacter[] = [];
  for (const lift of connected) {
    if (action === 'invariant') {
      for (const extension of [1, -1] as const) {
        characters.push(Object.freeze({ row: 'ordinary' as const, connected: lift, extension }));
      }
    } else {
      characters.push(
        Object.freeze({ row: 'ordinary' as const, connected: lift, extension: 'induced' as const }),
      );
      if (action === 'multiplier') {
        // The two lifts of this SO character form one graph orbit.
        break;
      }
    }
  }
  return Object.freeze(characters);
}

/** Construct the ordered GSO and GO choices over one ordinary even SO row at odd q.
 * Use the SO vector datum in either Witt form and retain the original SO constituent
 * and embedding marks. The result fixes neither a rational class nor a field.
 * Its projectiveCharacters method also supplies the multiplier for a PGO lift.
 * @see goCharacterExpression
 * @see pgoCharacterExpression
 * @throws RangeError for an invalid vector datum, dual label or multiplier identifier. */
export function goCharacterParameters(
  input: RootDatum | RootDatumCoset,
  orthogonal: OrthogonalJordanCharacter,
  multiplierCharacter: string,
): GOCharacterParameters {
  let extension: GSOCharacter['extension'] = 1;
  if (orthogonal.constituent !== undefined) {
    extension = 'induced';
  }
  const source = gsoCharacterData(input, { orthogonal, multiplierCharacter, extension });
  const { domain, character, graphAction, coordinates, conditions } = source;
  const connected = [character];
  if (character.extension !== 'induced') {
    connected.push(Object.freeze({ ...character, extension: -1 as const }));
  }
  const characters = graphOrbits(connected, graphAction);
  const projectiveCondition = projectiveOrthogonalDescent(
    character.orthogonal,
    domain.rank,
    domain.form,
    true,
  );
  const dual = {
    character: character.orthogonal,
    characterCoordinates: coordinates,
    characterConditions: conditions,
  };
  return Object.freeze({
    group: domain.group,
    ...(domain.coset && { coset: domain.coset }),
    graphAction,
    connected: Object.freeze(connected),
    characters,
    degree: goCharacterDegree(source),
    characterCoordinates: coordinates,
    characterConditions: conditions,
    projectiveCondition,
    projectiveCharacters(
      fieldSize: number | bigint,
      freeExponents: readonly (number | bigint)[] = [],
    ): readonly PGOCharacterParameter[] {
      const q = orthogonalFieldSize(fieldSize);
      const original = characterExponents(dual, q, { character: [...freeExponents, 0n] });
      const fixed = scalarCharacterExponent(projectiveCondition, q, original);
      if (fixed % 2n !== 0n) {
        return Object.freeze([]);
      }

      // Equation (8) gives 2l = -fixed mod q-1. The other solution
      // twists by the quadratic multiplier, already present in this list.
      const half = (q - 1n) / 2n;
      const multiplier = (((-fixed / 2n) % half) + half) % half;
      const exponents = Object.freeze([...original.slice(0, -1), multiplier]);
      return Object.freeze(
        characters.map((label) => Object.freeze({ character: label, exponents })),
      );
    },
  });
}
