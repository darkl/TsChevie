export {
  SymbolicUnipotentCharacterValues,
  unipotentCharacterValues,
} from './irreducible/UnipotentCharacterValues.js';
export type {
  SymplecticInvolutionBlock,
  SymplecticInvolutionParameter,
  UnipotentCharacterValueCondition,
  UnipotentCharacterValueOptions,
  UnipotentInvolutionOrbit,
  NumericUnipotentCharacterValues,
  UnipotentCharacterValueData,
} from './irreducible/UnipotentCharacterValueTypes.js';

export {
  EvenOrthogonalOuterCharacterExpression,
  evenOrthogonalOuterCharacterExpression,
} from './irreducible/full-orthogonal/OuterExpression.js';
export {
  EvenOrthogonalOuterSpringerData,
  evenOrthogonalOuterSpringerData,
} from './irreducible/full-orthogonal/OuterSpringer.js';
export {
  EvenOrthogonalOuterCuspidalSource,
  evenOrthogonalOuterCuspidalSource,
} from './irreducible/full-orthogonal/OuterCuspidalSource.js';
export type {
  EvenOrthogonalOuterSpringerClass,
  EvenOrthogonalOuterSpringerSeries,
  EvenOrthogonalOuterRationalClass,
} from './irreducible/full-orthogonal/OuterSpringer.js';
export type {
  OddFieldOrthogonalOuterClass,
  EvenFieldOrthogonalOuterClass,
  OrthogonalOuterSummand,
  OrthogonalExtension,
} from './irreducible/full-orthogonal/OuterTypes.js';

export { CharacteristicTwoOrthogonalCharacterExpression } from './irreducible/orthogonal/CharacteristicTwoCharacters.js';
export {
  OrthogonalCharacterExpression,
  orthogonalCharacterExpression,
} from './irreducible/orthogonal/OrthogonalCharacterExpression.js';
export type {
  OrthogonalCharacterFactor,
  OrthogonalCharacterCore,
  OrthogonalJordanCharacter,
  OrthogonalValueParameter,
  OrthogonalCharacterCoordinate,
  OrthogonalCharacterCondition,
  OrthogonalCharacterTerm,
  SpecializedOrthogonalCharacterExpression,
  OrthogonalCharacterExpressionData,
} from './irreducible/orthogonal/OrthogonalCharacterTypes.js';

export { oddOrthogonalPolarClass } from './irreducible/orthogonal-variants/PolarOrthogonalClass.js';
export { OddOrthogonalPolarExpression } from './irreducible/orthogonal-variants/PolarOrthogonalExpression.js';
export type {
  OddOrthogonalPolarCharacter,
  OddOrthogonalPolarParameter,
  OddOrthogonalPolarFixedSpace,
  OddOrthogonalPolarClass,
} from './irreducible/orthogonal-variants/PolarOrthogonalTypes.js';

export {
  SymplecticCharacterExpression,
  symplecticCharacterExpression,
} from './irreducible/even-symplectic/SymplecticCharacterExpression.js';
export type {
  SymplecticCharacterFactor,
  SymplecticJordanCharacter,
  SymplecticOrthogonalCharacter,
  OrthogonalCharacterPower,
  SymplecticCharacterCoordinate,
  SymplecticCharacterCondition,
  SymplecticCharacterTerm,
  SymplecticSquareRestriction,
  SpecializedSymplecticCharacterExpression,
  SymplecticCharacterExpressionData,
} from './irreducible/even-symplectic/EvenCharacterTypes.js';

export {
  symplecticWeilExpression,
  type SymplecticWeilExpression,
  type SymplecticWeilBranch,
  type SymplecticWeilCharacter,
} from './irreducible/odd-symplectic/IndividualWeil.js';
export {
  projectiveSymplecticWeilExpression,
  type ProjectiveSymplecticWeilExpression,
  type ProjectiveWeilBranch,
} from './irreducible/odd-symplectic/ProjectiveWeil.js';
export { SymbolicSymplecticJordanValues } from './irreducible/odd-symplectic/JordanValues.js';
export type {
  SymplecticJordanValueData,
  SymplecticJordanValueParameter,
  SymplecticUnipotentCharacterParameter,
  SymplecticUnipotentCharacterRecord,
  SymplecticUnipotentValueSpecialization,
  SpecializedSymplecticJordanValues,
} from './irreducible/odd-symplectic/OddTypes.js';
export {
  symplecticInvolutionSeriesExpression,
  type SymplecticInvolutionSeriesExpression,
  type SymplecticInvolutionSeriesCharacter,
  type SymplecticInvolutionSeriesBranch,
  type SymplecticInvolutionSeriesTerm,
} from './irreducible/odd-symplectic/InvolutionSeries.js';
export {
  symplecticGelfandGraevSelector,
  type SymplecticGelfandGraevDatum,
  type SymplecticGelfandGraevSelection,
} from './irreducible/odd-symplectic/SymplecticGelfandGraev.js';
export {
  sp8GelfandGraevSelector,
  type Sp8GelfandGraevDatum,
  type Sp8GelfandGraevSelection,
} from './irreducible/odd-symplectic/Sp8GelfandGraev.js';
export {
  sp18GelfandGraevSelector,
  type Sp18GelfandGraevDatum,
  type Sp18GelfandGraevSelection,
} from './irreducible/odd-symplectic/Sp18GelfandGraev.js';

export {
  OrthogonalVariantCharacterExpression,
  orthogonalVariantCharacterExpression,
} from './irreducible/orthogonal-variants/OrthogonalVariantExpression.js';
export type {
  OddOrthogonalScalarExtension,
  OrthogonalVariantInput,
  OrthogonalSourceCharacter,
  OrthogonalSourceParameter,
  OrthogonalVariantCharacter,
  OrthogonalVariantParameter,
  OrthogonalVariantTransport,
} from './irreducible/orthogonal-variants/OrthogonalVariantTypes.js';
export {
  EvenOrthogonalSimilitudeCharacterExpression,
  evenOrthogonalSimilitudeCharacterExpression,
} from './irreducible/orthogonal-variants/OrthogonalSimilitudeExpression.js';
export type {
  EvenOrthogonalSimilitudeInput,
  EvenOrthogonalSimilitudeCharacter,
  EvenOrthogonalSimilitudeIsometryClass,
  EvenOrthogonalSimilitudeParameter,
  EvenOrthogonalSimilitudeSource,
} from './irreducible/orthogonal-variants/OrthogonalSimilitudeTypes.js';

export {
  gsoCharacterExpression,
  GSOCharacterExpression,
} from './irreducible/gso/GSOCharacterExpression.js';
export type {
  GSOCharacter,
  GOCharacter,
  GOGraphAction,
  GOClass,
  GOInducedClass,
  GONonsquareOuterClass,
  GONonsquareOuterCharacter,
  GOWeightedLineCharacter,
  GOUnipotentCharacter,
  GOOrdinaryCharacter,
  GOOuterCharacter,
  GOOuterCharacterDegree,
  GSONonsquareClass,
  GSOSquareClass,
} from './irreducible/gso/GSOTypes.js';
export {
  GOInducedCharacterExpression,
  goInducedCharacterExpression,
} from './irreducible/gso/full/GOInducedExpression.js';
export {
  goClass,
  type GOClassInput,
  goSquareClass,
  type GOSquareClass,
  type GOSquareClassInput,
  goNonsquareClass,
  type GONonsquareClass,
  type GONonsquareClassInput,
} from './irreducible/gso/full/GOClassParameters.js';
export {
  goCharacterParameters,
  type GOCharacterParameters,
  type PGOCharacterParameter,
} from './irreducible/gso/full/GOCharacterParameters.js';
export {
  goCharacterExpression,
  type GOCharacterExpression,
} from './irreducible/gso/full/GOCharacterExpression.js';
export {
  pgoCharacterExpression,
  type PGOCharacterExpression,
  ProjectiveOrthogonalInducedCharacterExpression,
  projectiveOrthogonalInducedCharacterExpression,
} from './irreducible/gso/projective/PGOCharacterExpression.js';
export {
  goNonsquareOuterCharacterExpression,
  GONonsquareOuterCharacterExpression,
} from './irreducible/gso/full/GOOuterCharacterExpression.js';
export {
  ProjectiveOrthogonalCharacterExpression,
  OrthogonalImageCharacterExpression,
  projectiveOrthogonalCharacterExpression,
  orthogonalImageCharacterExpression,
} from './irreducible/gso/projective/ProjectiveOrthogonalExpression.js';
export {
  FullOrthogonalImageCharacterExpression,
  ProjectiveOrthogonalOuterCharacterExpression,
  fullOrthogonalImageCharacterExpression,
  projectiveOrthogonalOuterCharacterExpression,
} from './irreducible/gso/projective/ProjectiveOrthogonalVariants.js';
export type { FullOrthogonalImageClass } from './irreducible/gso/projective/ProjectiveOrthogonalVariants.js';

export {
  GeneralLinearCharacterExpression,
  generalLinearCharacterExpression,
} from './irreducible/type-a/GeneralLinearCharacter.js';
export type {
  GeneralLinearJordanCharacter,
  LinearCharacterFactor,
  LinearJordanPrimary,
  LinearCharacterTerm,
  LinearCharacterCoordinate,
  LinearCharacterCondition,
  SpecializedLinearCharacter,
} from './irreducible/type-a/LinearCharacterTypes.js';
export {
  ProjectiveLinearCharacterExpression,
  SpecialLinearCharacterExpression,
  projectiveLinearCharacterExpression,
  specialLinearCharacterExpression,
} from './irreducible/type-a/LinearCharacterDescent.js';
export type {
  SpecialLinearJordanCharacter,
  SpecializedSpecialLinearCharacter,
  SpecializedProjectiveLinearCharacter,
} from './irreducible/type-a/LinearCharacterDescent.js';
export { OrderedSpecialLinearCharacterExpression } from './irreducible/type-a/OrderedLinearCharacter.js';
export type {
  OrderedLinearConstituent,
  CompressedLinearCoordinate,
  LinearGaussProduct,
  OrderedLinearComponent,
  OrderedLinearTerm,
  SpecializedOrderedLinearCharacter,
} from './irreducible/type-a/OrderedLinearTypes.js';
export {
  UnitaryCharacterExpression,
  unitaryCharacterExpression,
} from './irreducible/type-a/UnitaryCharacter.js';
export {
  ProjectiveUnitaryCharacterExpression,
  SpecialUnitaryCharacterExpression,
  projectiveUnitaryCharacterExpression,
  specialUnitaryCharacterExpression,
} from './irreducible/type-a/UnitaryCharacterDescent.js';
export type {
  SpecialUnitaryJordanCharacter,
  SpecializedProjectiveUnitaryCharacter,
  SpecializedSpecialUnitaryCharacter,
} from './irreducible/type-a/UnitaryCharacterDescent.js';
export { OrderedSpecialUnitaryCharacterExpression } from './irreducible/type-a/OrderedUnitaryCharacter.js';
export type {
  OrderedUnitaryConstituent,
  UnitaryRegularScalar,
  OrderedUnitaryComponent,
  OrderedUnitaryTerm,
  SpecializedOrderedUnitaryCharacter,
} from './irreducible/type-a/OrderedUnitaryTypes.js';

export {
  faithfulSpinCharacter,
  type FaithfulSpinCharacter,
  type SpinUniformValues,
  type SpinPairParameter,
  type MarkedSpinParameter,
} from './irreducible/spin/FaithfulSpinCharacter.js';
export type {
  SpinTorusTerm,
  SpinTorusData,
  SpinUniformity,
} from './irreducible/spin/SpinUniformity.js';

export { signedSpinInduction } from './irreducible/signed/SignedSpinInduction.js';

export { pairedSpinCharacter } from './irreducible/paired/PairedSpinCharacter.js';
export type {
  PairedSpinBlock,
  PairedSpinCharacter,
  PairedSpinClass,
  PairedSpinCut,
  PairedSpinFlag,
  PairedSpinParameter,
  PairedSpinPrimary,
  PairedSpinSource,
  PairedSpinTerm,
  PairedSpinTrace,
  PairedSpinTransport,
} from './irreducible/paired/PairedSpinTypes.js';

export type {
  SignedSpinClass,
  SignedSpinColumn,
  SignedSpinComplement,
  SignedSpinCompletion,
  SignedSpinFixed,
  SignedSpinFrame,
  SignedSpinFree,
  SignedSpinPrimary,
  SignedSpinProduct,
  SignedSpinSelection,
  SignedSpinTerm,
  SignedSpinTrace,
} from './irreducible/signed/SignedSpinTypes.js';
export { signedSpinStartingPair } from './irreducible/signed/SignedSpinStartingPair.js';
export type {
  SignedSpinStart,
  SignedSpinStartingPair,
  SignedSpinStartingPoint,
  SignedSpinStartingValue,
} from './irreducible/signed/StartingPairTypes.js';

export { spinLocalGreen, spinGreenTerm } from './irreducible/elliptic/SpinLocalGreen.js';
export type {
  SpinGreenFlag,
  SpinGreenParameter,
  SpinGreenPoint,
  SpinGreenTerm,
  SpinGreenTermInput,
  SpinGreenValue,
  SpinLocalGreen,
} from './irreducible/elliptic/SpinGreenTypes.js';

export { dominoSpinCharacter } from './irreducible/domino/DominoSpinCharacter.js';
export type {
  DominoSpinCharacter,
  DominoSpinClass,
  DominoSpinColumn,
  DominoSpinCycle,
  DominoSpinFlag,
  DominoSpinParameter,
  DominoSpinPoint,
  DominoSpinTerm,
  DominoSpinTrace,
  DominoSpinTwist,
  SpinWeylDifference,
} from './irreducible/domino/DominoSpinTypes.js';
export { halfSpinForkCharacter } from './irreducible/half-spin-forks/HalfSpinForkCharacter.js';
export type {
  HalfSpinBranching,
  HalfSpinForkWeight,
} from './irreducible/half-spin-forks/HalfSpinBranching.js';
export type {
  HalfSpinForkCharacter,
  HalfSpinForkParameter,
  HalfSpinForkTerm,
  HalfSpinForkTrace,
} from './irreducible/half-spin-forks/HalfSpinForkTypes.js';
export { halfSpinCharacter } from './irreducible/half-spin/HalfSpinCharacter.js';
export type { HalfSpinCalibration } from './irreducible/half-spin/HalfSpinCalibration.js';
export type {
  HalfSpinCharacter,
  HalfSpinColumn,
  HalfSpinDomino,
  HalfSpinIndividual,
  HalfSpinParameter,
  HalfSpinPoint,
  HalfSpinPosition,
  HalfSpinRefinement,
  HalfSpinScalar,
  HalfSpinStaircase,
} from './irreducible/half-spin/HalfSpinTypes.js';
export { staircaseSpinCharacter } from './irreducible/staircase/StaircaseSpinCharacter.js';
export type {
  StaircaseSpinCharacter,
  StaircaseSpinParameter,
  StaircaseSpinPoint,
  StaircaseSpinTrace,
  StaircaseSpinTuple,
} from './irreducible/staircase/StaircaseSpinCharacter.js';
export { quadraticSpinSeries } from './irreducible/quadratic/QuadraticSpinSeries.js';
export type {
  QuadraticSpinFlag,
  QuadraticSpinTuple,
  QuadraticSpinSeries,
  QuadraticSpinSeriesParameter,
  QuadraticSpinSeriesPoint,
  QuadraticSpinSeriesTerm,
  QuadraticSpinSeriesTrace,
  QuadraticSpinWeight,
} from './irreducible/quadratic/QuadraticSpinSeries.js';
export { quadraticSpinInduction } from './irreducible/quadratic/QuadraticHooks.js';
export type {
  QuadraticSpinCycle,
  QuadraticSpinMultiplicity,
} from './irreducible/quadratic/QuadraticHooks.js';
export { cuspidalSpinCharacter } from './irreducible/quadratic/CuspidalSpinCharacter.js';
export type {
  CuspidalSpinCharacter,
  CuspidalSpinParameter,
  CuspidalSpinPoint,
  CuspidalSpinTerm,
  CuspidalSpinTrace,
  QuadraticSpinReference,
} from './irreducible/quadratic/CuspidalSpinCharacter.js';
export { quadraticSpinCharacter } from './irreducible/quadratic/QuadraticSpinCharacter.js';
export { quadraticSpinSum } from './irreducible/quadratic/QuadraticSpinSum.js';
export type {
  QuadraticSpinSum,
  QuadraticSpinSumParameter,
} from './irreducible/quadratic/QuadraticSpinSum.js';
export type { QuadraticSpinSource } from './irreducible/quadratic/QuadraticSources.js';
export type {
  QuadraticSpinPoint,
  QuadraticSpinColumn,
} from './irreducible/quadratic/QuadraticPoint.js';
export type {
  QuadraticSpinCharacter,
  QuadraticSpinParameter,
} from './irreducible/quadratic/QuadraticSpinCharacter.js';

export { graphSpinCharacter } from './irreducible/graph/GraphSpinCharacter.js';
export type {
  GraphSpinParameter,
  GraphSpinCharacter,
  GraphSpinPoint,
  GraphSpinPosition,
  GraphSpinTrace,
  GraphSpinValues,
  GraphSpinOrdered,
  GraphSpinForks,
  GraphSpinEven,
  GraphSpinTerm,
} from './irreducible/graph/GraphSpinTypes.js';
export {
  graphSpinCalibration,
  type GraphSpinCalibration,
} from './irreducible/graph/GraphSpinCalibration.js';
export type { GraphSpinWeight, GraphSpinTransform } from './irreducible/graph/GraphSpinWeights.js';

export { mixedSpinCharacter } from './irreducible/mixed/MixedSpinCharacter.js';
export type {
  MixedSpinCharacter,
  MixedSpinGraphTrace,
  MixedSpinPair,
  MixedSpinOrdered,
  MixedSpinForks,
  MixedSpinTrace,
  MixedSpinWord,
  MixedSpinTerm,
  MixedSpinPoint,
  MixedSpinParameter,
  MixedSpinPosition,
  MixedSpinTest,
  MixedSpinTestMarks,
} from './irreducible/mixed/MixedSpinTypes.js';
