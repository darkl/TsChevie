import type {
  TrialitySplitA1Character,
  TrialitySplitA1CharacterCondition,
  TrialitySplitA1CharacterTerm,
  TrialitySplitA1Combination,
  TrialitySplitA1Contribution,
  SpecializedTrialitySplitA1Character,
  TrialityA1CharacterCoordinate,
} from './TrialityA1SeriesTypes.js';

/** Trivial or Steinberg dual row of SL2(q^3), with a common nonsplit-center character. */
export type TrialityNonsplitA1Character = TrialitySplitA1Character;
/** Exclude 2k=0 modulo q+1, separately from the supplied class domain. */
export type TrialityNonsplitA1CharacterCondition = TrialitySplitA1CharacterCondition;
/** One degree-two norm-one character coordinate with its exact Phi2 modulus. */
export type TrialityNonsplitA1CharacterCoordinate = TrialityA1CharacterCoordinate<2>;
/** Exact polynomial coefficient and unevaluated center character argument. */
export type TrialityNonsplitA1CharacterTerm = TrialitySplitA1CharacterTerm;
/** One normalized raw Deligne–Lusztig summand, retaining its original return torus. */
export type TrialityNonsplitA1Combination = TrialitySplitA1Combination;
/** One distinct rational transport and Green coefficient before equal arguments are collected. */
export type TrialityNonsplitA1Contribution = TrialitySplitA1Contribution;
/** Exact ordinary value after the class and non-self-inverse character have been validated. */
export type SpecializedTrialityNonsplitA1Character = SpecializedTrialitySplitA1Character;
