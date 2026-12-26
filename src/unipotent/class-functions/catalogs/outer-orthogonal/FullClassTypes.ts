import type { EvenFieldOrthogonalOuterClass } from '../../irreducible/full-orthogonal/OuterTypes.js';
import type { EvenOrthogonalSimilitudeParameter } from '../../irreducible/orthogonal-variants/OrthogonalSimilitudeTypes.js';
import type {
  EvenOrthogonalCharacteristicTwoInfo,
  EvenOrthogonalCharacteristicTwoParameter,
  EvenOrthogonalCharacteristicTwoProfile,
} from '../orthogonal/CharacteristicTwoTypes.js';
import type {
  EvenFamilyData,
  NumericEvenFamily,
  EvenGOOuterCharacter,
  EvenGOOuterParameter,
  EvenOrthogonalOuterClassInfo,
  EvenOrthogonalOuterProfile,
} from './OuterClassTypes.js';

/** An SO profile designating a class on the connected component. */
export interface EvenOrthogonalConnectedProfile extends EvenOrthogonalCharacteristicTwoProfile {
  readonly fixed?: never;
}

/** A full-isometry family, specified by an SO profile or a Dickson-odd profile.
 * Without a fixed primary the two SO orientations select the same family.
 */
export type EvenOrthogonalFullProfile = EvenOrthogonalConnectedProfile | EvenOrthogonalOuterProfile;

/** Marked isometry in the SO vector frame on either Dickson component. */
export type EvenOrthogonalFullParameter =
  | EvenOrthogonalCharacteristicTwoParameter
  | EvenFieldOrthogonalOuterClass;

/** One rational GO lift of a connected isometry class. */
export interface EvenGOConnectedParameter extends EvenOrthogonalSimilitudeParameter {
  readonly orthogonal: EvenOrthogonalCharacteristicTwoParameter;
}

/** Marked GO parameter on either component, with h=g/c in orthogonal. */
export type EvenGOFullParameter = EvenGOConnectedParameter | EvenGOOuterParameter;

/** Scalar character and an ordered full O row on both components. */
export type EvenGOFullCharacter = EvenGOOuterCharacter;

/** An O class meeting SO, retaining all the connected classes in the fibre. */
export interface EvenOrthogonalFusion<P = EvenOrthogonalCharacteristicTwoParameter>
  extends EvenFamilyData<P> {
  readonly component: 'connected';
  /** Stable across both orientations of a split orbit. */
  readonly name: string;
  /** The selected SO representative, with the native rational label and orientation. */
  readonly profile: EvenOrthogonalCharacteristicTwoInfo['profile'];
  /** The full fibre in native orientation order. */
  readonly connectedClasses:
    | readonly [EvenOrthogonalCharacteristicTwoInfo]
    | readonly [EvenOrthogonalCharacteristicTwoInfo, EvenOrthogonalCharacteristicTwoInfo];
  /** Index of the SO centralizer in the O centralizer, also the GSO index in GO. */
  readonly centralizerIndex: 1 | 2;
  readonly isSemisimple: boolean;
}

/** A marked O or PGO family, discriminated by Dickson component. */
export type EvenOrthogonalFullClassInfo = EvenOrthogonalFusion | EvenOrthogonalOuterClassInfo;

/** A marked GO family with an independent scalar on either component. */
export type EvenGOFullClassInfo =
  | EvenOrthogonalFusion<EvenGOConnectedParameter>
  | EvenOrthogonalOuterClassInfo<EvenGOOuterParameter>;

/** A nonempty O or PGO family with exact counts and centralizers over one field. */
export type NumericEvenOrthogonalFullClassInfo = NumericEvenFamily<EvenOrthogonalFullClassInfo>;

/** A nonempty GO family with exact counts and centralizers over one field. */
export type NumericEvenGOFullClassInfo = NumericEvenFamily<EvenGOFullClassInfo>;
