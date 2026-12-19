import type {
  TrialityA1CharacterCondition,
  TrialityA1CharacterCoordinate,
  TrialityA1CharacterDivisibilityCondition,
  TrialitySplitA1Character,
} from './TrialityA1SeriesTypes.js';

/** An ordered [10,0]/[10,1] row with dual derived group SL2(q) and nonsplit cubic center. */
export type TrialityNonsplitCubicCenterA1Character = TrialitySplitA1Character;

/** Exclude multiples of q+1 modulo q^3+1; the divisor is part of the typed row metadata. */
export type TrialityNonsplitCubicCenterA1DivisibilityCondition =
  TrialityA1CharacterDivisibilityCondition;

/** Both residue exclusions for [10,*], independently of supplied-class availability. */
export type TrialityNonsplitCubicCenterA1CharacterCondition = TrialityA1CharacterCondition;

/** One cyclic character of order q^3+1, on the norm-one subgroup of F_(q^6)^*. */
export type TrialityNonsplitCubicCenterA1CharacterCoordinate = TrialityA1CharacterCoordinate<6>;
