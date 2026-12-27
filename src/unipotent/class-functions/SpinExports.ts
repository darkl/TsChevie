export {
  spinExtensionPresentation,
  type SpinExtensionPresentation,
} from './irreducible/spin/SpinExtension.js';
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
export {
  orthogonalSpinReturn,
  type OrthogonalSpinReturn,
  type OrthogonalReturnFork,
  type OrthogonalReturnOrdered,
} from './irreducible/orthogonal-return/OrthogonalReturn.js';
export type {
  OrthogonalReturnParameter,
  OrthogonalReturnPoint,
  OrthogonalReturnTrace,
} from './irreducible/orthogonal-return/OrthogonalReturnTypes.js';
export type {
  HalfSpinInducedReturn,
  HalfSpinReturnFork,
  ReturnPullback,
  ReturnForkParameter,
} from './irreducible/orthogonal-return/ReturnDescent.js';

export { orthogonalReturnSum } from './irreducible/ordinary-return/OrthogonalReturnSum.js';
export type {
  OrthogonalReturnSum,
  OrthogonalReturnComponents,
  OrdinaryReturnPoint,
} from './irreducible/ordinary-return/OrthogonalReturnSum.js';
export type { OrthogonalReturnSource } from './irreducible/ordinary-return/ReturnSources.js';

export {
  spinClassCatalog,
  type SpinClassCatalog,
  type SpinClassFamily,
  type SpinCatalogClass,
} from './irreducible/spin-catalog/classes/SpinClassCatalog.js';
export type {
  HalfSpinClassFamily,
  HalfSpinCatalogClass,
  HalfSpinImageFamily,
  HalfSpinImageClass,
  HalfSpinNonliftingFamily,
  HalfSpinNonliftingClass,
} from './irreducible/spin-catalog/half-spin/ClassTypes.js';
export type { HalfSpinClassCounts } from './irreducible/spin-catalog/classes/HalfSpinCounts.js';
export type {
  HalfSpinRowFamily,
  HalfSpinCharacterRow,
  HalfSpinRowLabel,
  HalfSpinRowMarks,
  HalfSpinImageFormula,
  HalfSpinNonliftingFormula,
} from './irreducible/spin-catalog/rows/HalfSpinRowTypes.js';
export type {
  HalfSpinTorusExpression,
  HalfSpinTorusMarks,
  HalfSpinTorusBranch,
  HalfSpinTorusTerm,
  HalfSpinTorusPairing,
  HalfSpinLogarithm,
  HalfSpinTorusPosition,
  HalfSpinTorusDomain,
  HalfSpinTorusCalibration,
} from './irreducible/spin-catalog/torus/ExpressionTypes.js';
export type { SpinImage } from './irreducible/spin-catalog/CatalogDomain.js';

export {
  spinCharacterCatalog,
  type SpinCharacterCatalog,
  type SpinCharacterFamily,
  type SpinCharacterRow,
  type SpinCharacterSelection,
  type SpinCharacterTarget,
  type HalfSpinRowOrbit,
} from './irreducible/spin-catalog/rows/SpinCharacterCatalog.js';
export type {
  SpinClassCoordinate,
  SpinDualCoordinate,
  SpinOrbitCapacity,
  SpinOrbitType,
} from './irreducible/spin-catalog/DualOrbits.js';
export type {
  SpinCharacterSource,
  SpinCharacterWeight,
} from './irreducible/spin-catalog/rows/Selector.js';

export {
  spinClassFusion,
  type SpinCentralElement,
  type SpinClassFusion,
  type SpinClassFusionBranch,
  type SpinFusionMarks,
  type SpinQuotientFusion,
} from './irreducible/spin-central/SpinClassFusion.js';
export type {
  SpinFusionProjection,
  SpinNegationTest,
  SpinOppositeLift,
  SpinOrbitOptions,
} from './irreducible/spin-central/SpinClassTransport.js';
export {
  spinClassFibre,
  type SpinClassFibre,
  type SpinClassMarks,
  type SpinClassProjection,
} from './irreducible/spin-central/SpinClassFibre.js';
export type {
  SpinCentralCharacter,
  EligibleHalfSpinKernel,
  HalfSpinKernel,
  HalfSpinOrbit,
} from './irreducible/spin-central/SpinCentre.js';
export type {
  SpinCentralCondition,
  SpinVolumeCongruence,
  HalfSpinKernelCondition,
} from './irreducible/spin-central/SpinConditions.js';
export type {
  SpinDiagonalPermutation,
  SpinVolumeActions,
} from './irreducible/spin-central/ReturnAction.js';
export {
  signedSpinDiagonalCocycle,
  type SignedSpinPullback,
} from './irreducible/spin-exchange/DiagonalPullback.js';
export { signedSpinCentre } from './irreducible/spin-central/SpinOrbits.js';

export {
  generalSpinCharacter,
  type GeneralSpinParameter,
  type GeneralSpinCharacter,
  type GeneralSpinPoint,
} from './irreducible/assembly/GeneralSpinCharacter.js';
export {
  vectorSpinCharacterExpression,
  VectorSpinCharacterExpression,
  type VectorSpinTwist,
  type VectorSpinRestriction,
  type VectorSpinOrbitTest,
  type SpecializedVectorSpinCharacter,
} from './irreducible/assembly/VectorSpinCharacter.js';
export type { VectorSpinNormCondition } from './irreducible/spin-expressions/SpinNorm.js';
export {
  faithfulGSpinCharacterExpression,
  FaithfulGSpinCharacterExpression,
  type FaithfulGSpinCharacter,
  type FaithfulGSpinPoint,
  type FaithfulGSpinCondition,
  type SpecializedFaithfulGSpinCharacter,
} from './irreducible/spin-expressions/FaithfulGSpinCharacter.js';
export type {
  FaithfulGSpinPower,
  SpinPacketPower,
} from './irreducible/spin-expressions/SpinPhases.js';
export type { FaithfulGSpinTerm } from './irreducible/spin-expressions/FaithfulGSpinTerms.js';
export {
  faithfulSpinPacketExpression,
  FaithfulSpinPacketExpression,
  type SpecializedFaithfulSpinPacket,
} from './irreducible/spin-packets/FaithfulSpinPacket.js';
export type {
  FaithfulSpinPacketLabel,
  FaithfulSpinPacketPoint,
  SpinFieldResidue,
  SpinPacketOrbit,
  SpinPacketStart,
} from './irreducible/spin-packets/PacketShape.js';
export type {
  FaithfulSpinPacketRow,
  FaithfulSpinPacketTerm,
  SpinPrimitiveSign,
} from './irreducible/spin-packets/PacketTerms.js';
export type {
  SpinPrimitiveMarks,
  SpinChainEntry,
  SpinPrimitiveComparison,
  SpinGraphComparison,
  SpinChainComparison,
} from './irreducible/spin-exchange/PrimitiveComparisons.js';
export {
  signedSpinPacketExpression,
  type SignedSpinPacketExpression,
  type SignedSpinSpecialization,
  exchangedSpinPacketExpression,
  ExchangedSpinPacketExpression,
  type SpecializedExchangedSpinPacket,
} from './irreducible/spin-exchange/ExchangedSpinPacket.js';
export type {
  SignedSpinPacketLabel,
  SignedSpinPacketPoint,
  SpinDominoPosition,
  ExchangedSpinBlock,
  ExchangedSpinCoordinate,
  ExchangedSpinCondition,
  ExchangedSpinPacketLabel,
  ExchangedSpinPacketPoint,
} from './irreducible/spin-exchange/ExchangeSpectrum.js';
export type { ExchangedSpinStart } from './irreducible/spin-packets/PacketAssignments.js';
export type { SpinPairAttachment } from './irreducible/spin-packets/PacketOrdinary.js';
export type { SpinReturnSign } from './irreducible/spin/SpinReturnSigns.js';
export type { GeneralSpinFactor } from './irreducible/assembly/SpinSlots.js';

export {
  halfSpinLeviValues,
  type HalfSpinObstruction,
} from './irreducible/assembly/HalfSpinLevi.js';
export type { HalfSpinFreePosition } from './irreducible/half-spin/HalfSpinTypes.js';

export {
  halfSpinObstruction,
  type HalfSpinDeterminant,
} from './irreducible/assembly/HalfSpinLevi.js';
export type {
  RegularSpinUniformInput,
  RegularSpinUniformExpression,
  RegularSpinUniformSpecialization,
} from './irreducible/assembly/RegularUniform.js';
export {
  regularSpinExpression,
  type RegularSpinVectorInput,
  type RegularSpinInductionInput,
  type RegularSpinVectorExpression,
  type RegularSpinInductionExpression,
  type RegularSpinRestriction,
} from './irreducible/assembly/RegularExpression.js';
export {
  stableHalfSpinExpression,
  type StableHalfSpinExpression,
  type StableHalfSpinChoice,
} from './irreducible/assembly/StableExtensions.js';
export {
  regularSpinValue,
  stableHalfSpinValues,
  type SpinCentralPairing,
  type RegularSpinArgument,
  type StableHalfSpinMark,
} from './irreducible/assembly/RegularSpin.js';

export {
  spinPacket,
  halfSpinOrbitValue,
  type SpinPacket,
  type SpinPacketPoint,
  type SpinPacketParameter,
  type SpinPairedLabel,
  type HalfSpinOrbitPoint,
  type HalfSpinOrbitSelection,
} from './irreducible/assembly/SpinPacket.js';
