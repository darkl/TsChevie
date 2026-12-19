import type {
  TrialitySplitA2Character,
  TrialitySplitA2CharacterCondition,
  TrialitySplitA2CharacterTerm,
  TrialitySplitA2Combination,
  TrialitySplitA2Contribution,
  SpecializedTrialitySplitA2Character,
  TrialityA2CharacterCoordinate,
} from './TrialityA2SeriesTypes.js';

/** Ordered unitary dual partitions [3], [2,1], [1,1,1], of relative degrees 1, q(q-1), q^3. */
export type TrialityUnitaryA2Character = TrialitySplitA2Character;
/** Nonzero k modulo Phi6(q), identified only under k -> -k. */
export type TrialityUnitaryA2CharacterCondition = TrialitySplitA2CharacterCondition;
/** The Phi6 character in its degree-six return field, with the original pairing retained. */
export type TrialityUnitaryA2CharacterCoordinate = TrialityA2CharacterCoordinate<6>;
/** Exact polynomial coefficient and formal common Phi6 argument. */
export type TrialityUnitaryA2CharacterTerm = TrialitySplitA2CharacterTerm;
/** A raw return torus and its normalized unitary Weyl coefficient. */
export type TrialityUnitaryA2Combination = TrialitySplitA2Combination;
/** One rational Green transport before equal formal arguments are collected. */
export type TrialityUnitaryA2Contribution = TrialitySplitA2Contribution;
/** Exact value and individual terms after validating the class and character. */
export type SpecializedTrialityUnitaryA2Character = SpecializedTrialitySplitA2Character;
