import type {
  TrialityA1CharacterCoordinate,
  TrialityA1CharacterCondition,
  TrialityA1CharacterDivisibilityCondition,
  TrialitySplitA1Character,
} from './TrialityA1SeriesTypes.js';

/** An ordered [5,0]/[5,1] row, with dual derived group SL2(q) and cubic center. */
export type TrialityCubicCenterA1Character = TrialitySplitA1Character;

/** Exclude parameters whose dual centralizer grows from A1 to A2.
 * The divisor q-1 divides q^3-1, so this condition is invariant under changing the residue representative. */
export type TrialityCubicCenterA1DivisibilityCondition = TrialityA1CharacterDivisibilityCondition;

/** Both exclusions for the cubic-center [5,*] series, independently of class availability. */
export type TrialityCubicCenterA1CharacterCondition = TrialityA1CharacterCondition;

/** One formal character modulo q^3-1, retaining the cubic field degree. */
export type TrialityCubicCenterA1CharacterCoordinate = TrialityA1CharacterCoordinate<3>;
