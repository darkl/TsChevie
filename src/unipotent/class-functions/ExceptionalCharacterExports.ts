export {
  suzukiCatalog,
  type SuzukiCatalog,
  type SuzukiField,
  type SuzukiTorus,
  type SuzukiClassFamily,
  type SuzukiCharacterFamily,
} from './irreducible/torus-families/Suzuki.js';

export {
  splitF4OrdinaryCatalog,
  type SplitF4OrdinaryCatalog,
  type F4CharacterFamily,
} from './irreducible/f4/Ordinary.js';
export type { F4JordanClass, F4JordanMark } from './irreducible/f4/Jordan.js';
export type { F4ClassComparison } from './irreducible/f4/Mixed.js';
export type {
  F4ValueMarks,
  F4CharacterExpression,
  F4CharacterTerm,
} from './irreducible/f4/Values.js';
export { splitF4Catalog } from './irreducible/f4/Catalog.js';
export type {
  F4CharacterSeries,
  F4ClassFamily,
  F4PhaseOptions,
  F4TorusPhase,
  SplitF4Catalog,
} from './irreducible/f4/Catalog.js';
export type {
  F4CoordinateChart,
  F4ParameterDomain,
  F4PolynomialMatrix,
  SplitF4Field,
} from './irreducible/f4/Parameters.js';

export {
  reeF4Boundary,
  type ReeF4Boundary,
  type ReeF4BoundaryClass,
  type ReeF4BoundaryCharacter,
  type TitsClass,
  type TitsCharacter,
} from './irreducible/ree-f4/Boundary.js';
export {
  reeF4Catalog,
  type ReeF4Catalog,
  type ReeF4Field,
  type ReeF4ClassFamily,
  type ReeF4CharacterFamily,
} from './irreducible/ree-f4/Catalog.js';
export type {
  ReeF4CharacterExpression,
  ReeF4CharacterTerm,
  ReeF4Theta,
} from './irreducible/ree-f4/Values.js';
export type { ReeF4Domain } from './irreducible/ree-f4/Parameters.js';
export type { ReeF4Type, ReeF4Factor } from './irreducible/ree-f4/Strata.js';
export type { ReeF4Chart, ReeF4Torus } from './irreducible/ree-f4/Tori.js';

export { reeG2Catalog } from './irreducible/ree-g2/Catalog.js';
export type {
  ReeG2Catalog,
  ReeG2MarkedCatalog,
  ReeG2Field,
  ReeG2CharacterFamily,
  ReeG2ClassFamily,
  ReeG2ClassLabel,
} from './irreducible/ree-g2/Catalog.js';
export type {
  ReeG2AlmostLabel,
  ReeG2Extension,
  ReeG2Fourier,
} from './irreducible/ree-g2/Fourier.js';
export type {
  ReeG2ClassMark,
  ReeG2RootCoordinates,
  ReeG2ShintaniMark,
} from './irreducible/ree-g2/Marks.js';
export type { ReeG2CharacterLabel, ReeG2UnipotentLabel } from './irreducible/ree-g2/Green.js';
export type {
  ReeG2Action,
  ReeG2Matrix,
  ReeG2Torus,
  ReeG2TorusName,
} from './irreducible/ree-g2/Tori.js';
export type {
  ReeG2CharacterExpression,
  ReeG2CharacterTerm,
  ReeG2Theta,
} from './irreducible/ree-g2/Values.js';

export { splitG2Catalog } from './irreducible/g2/Catalog.js';
export type { G2CharacterFamily, SplitG2Catalog } from './irreducible/g2/Catalog.js';
export type { G2ClassFamily } from './irreducible/g2/Jordan.js';
export type { G2ClassMark, G2CubicLabels, G2MarkInput } from './irreducible/g2/Marks.js';
export type { G2RootArithmetic, G2RootCoordinates } from './irreducible/g2/RootCoordinates.js';
export type {
  G2ParameterDomain,
  G2PolynomialMatrix,
  G2Series,
  G2TorusSeries,
  SplitG2Field,
} from './irreducible/g2/Parameters.js';
export type { G2CharacterExpression, G2CharacterTerm, G2Theta } from './irreducible/g2/Theta.js';

export {
  adjointE6Catalog,
  type AdjointE6Catalog,
  type E6ClassFamily,
  type E6CharacterSeries,
} from './irreducible/e6/Catalog.js';
export type {
  AdjointE6Field,
  E6ParameterDomain,
  E6PhaseOptions,
  E6Phase,
  E6Chart,
} from './irreducible/e6/Parameters.js';
export { adjointE6Green, type AdjointE6Green, type OddE6Green } from './irreducible/e6/Green.js';
export {
  adjointE6JordanCatalog,
  type AdjointE6JordanCatalog,
  type E6Character,
  type E6JordanClass,
  type E6InvolutionMark,
} from './irreducible/e6/Jordan.js';
export {
  adjointE6Character,
  type E6CharacterOptions,
  type E6CharacterTerm,
  type E6CharacterExpression,
} from './irreducible/e6/Values.js';
export {
  cubicE6Catalog,
  translateE6Class,
  type CubicE6Catalog,
  type CubicE6Class,
  type CubicE6Character,
  type CubicE6Options,
} from './irreducible/e6/cubic/Catalog.js';
export type { CubicE6Group, CubicE6Parameter, E6Third } from './irreducible/e6/cubic/Fibres.js';
export type {
  IntermediateTypeAForm,
  IntermediateTypeAPrimary,
  IntermediateTypeAProfile,
  IntermediateTypeACoordinate,
  IntermediateTypeADomain,
  IntermediateTypeARowStarts,
  IntermediateTypeAClassStarts,
  IntermediateTypeARowLift,
  IntermediateTypeAClassLift,
  IntermediateTypeAMarks,
  IntermediateTypeAClassFamily,
  IntermediateTypeARowFamily,
  IntermediateTypeAValue,
  IntermediateTypeARow,
  IntermediateTypeAClass,
  IntermediateTypeABranch,
  IntermediateTypeAField,
  IntermediateTypeACatalog,
} from './irreducible/type-a/intermediate/CatalogTypes.js';
export { evenE7Green, type EvenE7Green } from './irreducible/e7/Green.js';
export {
  evenE7Catalog,
  type EvenE7Catalog,
  type EvenE7Character,
  type EvenE7Class,
} from './irreducible/e7/Catalog.js';
export type {
  EvenE7Field,
  EvenE7Chart,
  EvenE7Domain,
  EvenE7Series,
  EvenE7ClassFamily,
} from './irreducible/e7/Domains.js';
export {
  evenE7Character,
  type EvenE7Options,
  type EvenE7Expression,
  type EvenE7Term,
} from './irreducible/e7/Values.js';

export {
  oddE7Green,
  type OddE7Green,
  type OddE7Field,
  type OddE7Mark,
} from './irreducible/e7/odd/Green.js';
export {
  oddE7Comparison,
  type OddE7ComparisonLabel,
  type OddE7ComparisonMark,
  type OddE7Pair,
} from './irreducible/e7/odd/restriction/Comparison.js';
export {
  oddE7Catalog,
  type OddE7Form,
  type OddE7Character,
  type OddE7Catalog,
} from './irreducible/e7/odd/Catalog.js';
export type { OddE7Domain } from './irreducible/e7/odd/Domains.js';
export type { OddE7ClassFamily } from './irreducible/e7/odd/Fusion.js';
export {
  oddE7PrimitiveClass,
  type OddE7HalfSpinMarks,
  type OddE7PrimitiveInput,
} from './irreducible/e7/odd/restriction/PrimitiveMarks.js';
export type { OddE7Column } from './irreducible/e7/odd/Columns.js';
export {
  oddE7Character,
  type OddE7Options,
  type OddE7Expression,
  type OddE7Term,
} from './irreducible/e7/odd/Values.js';

export {
  oddE8Catalog,
  oddE8FromInverse,
  type OddE8Character,
  type OddE8Class,
  type OddE8Catalog,
  type OddE8Domain,
  type OddE8Series,
  type OddE8ClassFamily,
} from './irreducible/e8/odd/Catalog.js';
export { oddE8QuarticClass } from './irreducible/e8/odd/Cuspidal.js';
export {
  oddE8Character,
  type OddE8Options,
  type OddE8Expression,
  type OddE8Term,
} from './irreducible/e8/odd/Values.js';
export { oddE8Green, type OddE8Field, type OddE8Green } from './irreducible/e8/odd/Green.js';
export { evenE8Green, type EvenE8Green, type EvenE8Field } from './irreducible/e8/Green.js';
export type { E8Mark } from './irreducible/e8/Marks.js';
export {
  evenE8Catalog,
  evenE8FromInverse,
  type EvenE8Catalog,
  type EvenE8Class,
  type EvenE8Character,
} from './irreducible/e8/Catalog.js';
export type {
  EvenE8Branch,
  EvenE8Domain,
  EvenE8ClassFamily,
  EvenE8Series,
} from './irreducible/e8/Domains.js';
export {
  evenE8Character,
  type EvenE8Expression,
  type EvenE8Term,
  type EvenE8Options,
} from './irreducible/e8/Values.js';
