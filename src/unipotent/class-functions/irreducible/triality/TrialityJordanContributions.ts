import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { trialityClassInput } from './classes/TrialityClassInput.js';
import { trialityClassContributions } from './classes/TrialityClassContributions.js';
import type { TrialityJordanContribution } from './classes/TrialityClassTypes.js';
import type { TrialitySuppliedJordanClass } from './toral/TrialityToralTypes.js';

export type { TrialityJordanContribution } from './classes/TrialityClassTypes.js';

/** Preserve the supplied mixed-class boundary while sharing the general class/torus transport. */
export function trialityJordanContributions(
  torus: RootDatumSubcoset,
  parameter: TrialitySuppliedJordanClass,
): readonly TrialityJordanContribution[] {
  return trialityClassContributions(torus, trialityClassInput(parameter.coset, parameter));
}
