import type { EvenOrthogonalCharacteristicTwoCatalog } from '../orthogonal/CharacteristicTwoCatalog.js';
import type {
  EvenOrthogonalCharacteristicTwoInfo,
  EvenOrthogonalCharacteristicTwoProfile,
} from '../orthogonal/CharacteristicTwoTypes.js';
import type { EvenOrthogonalFusion } from './FullClassTypes.js';

/** An unmarked reciprocal frame selects the first connected sheet of an O class.
 * With a fixed primary its native SO label already determines the orientation. */
export function selectConnected(
  connected: EvenOrthogonalCharacteristicTwoCatalog,
  profile: EvenOrthogonalCharacteristicTwoProfile,
): EvenOrthogonalCharacteristicTwoInfo {
  if (profile.plusOne === undefined && profile.orientation === undefined) {
    return connected.classInfo({ ...profile, orientation: 'even' });
  }
  return connected.classInfo(profile);
}

/** The outer conjugate of an SO class is determined by the native orbit,
 * including its epsilon and rational component. Equal partitions alone
 * need not be conjugate, even when the two orders agree. */
export function connectedFibre(
  connected: EvenOrthogonalCharacteristicTwoCatalog,
  selected: EvenOrthogonalCharacteristicTwoInfo,
): EvenOrthogonalFusion['connectedClasses'] {
  const { primary, orientation } = selected.profile;
  if (orientation === 'unique') {
    return Object.freeze([selected] as const);
  }
  let other: EvenOrthogonalCharacteristicTwoInfo;
  const fixed = selected.plusOne;
  if (fixed === undefined) {
    let reversed: 'even' | 'odd' = 'odd';
    if (orientation === 'odd') {
      reversed = 'even';
    }
    other = connected.classInfo({ primary, orientation: reversed });
  } else {
    const { rank, form, orthogonalLabels, unipotentLabel } = fixed;
    const mate = orthogonalLabels.find((label) => label !== unipotentLabel);
    if (mate === undefined) {
      throw new Error('Missing connected mate of a split isometry orbit');
    }
    other = connected.classInfo({ primary, plusOne: { rank, form, unipotentLabel: mate } });
  }
  if (orientation === 'odd') {
    return Object.freeze([other, selected] as const);
  }
  return Object.freeze([selected, other] as const);
}
