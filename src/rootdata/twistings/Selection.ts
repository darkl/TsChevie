import { snapshotIndices } from '../../coxeter/Inputs.js';
import { RootDatum } from '../RootDatum.js';
import { pairedRootIndices } from '../RootActions.js';

/** Snapshot root indices or identify a paired subsystem on the same full lattices. */
export function embeddedTwistingRoots(
  W: RootDatum,
  input: readonly number[] | RootDatum,
): readonly number[] {
  if (input instanceof RootDatum) {
    return pairedRootIndices(W, input);
  }
  return snapshotIndices(input, 'Subsystem roots');
}
