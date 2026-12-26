import { Coxeter, rootdatum, Rational, type Matrix } from 'tschevie';
import { cartanmat } from 'tschevie/coxeter';
import { RootDatum, type RootDatumCoset } from 'tschevie/rootdata';
import {
  faithfulSpinCharacter,
  dominoSpinCharacter,
  staircaseSpinCharacter,
  halfSpinCharacter,
  halfSpinForkCharacter,
  graphSpinCharacter,
  mixedSpinCharacter,
  orthogonalSpinReturn,
  generalSpinCharacter,
  evenOrthogonalOuterTorusExpression,
  evenOrthogonalOuterSpringerData,
  intermediateTypeACharacter,
  trialityCentralTransport,
  trialityPowerChoices,
  trialityJordanUnipotentValue,
  generalLinearCharacterExpression,
  symbolicConstant,
  regularSpinValue,
  spinPacket,
  halfSpinOrbitValue,
  halfSpinObstruction,
  graphSpinCalibration,
  cuspidalSpinCharacter,
  quadraticSpinInduction,
  quadraticSpinSeries,
  quadraticSpinCharacter,
  quadraticSpinSum,
  pairedSpinCharacter,
  signedSpinInduction,
  signedSpinStartingPair,
  spinGreenTerm,
  spinLocalGreen,
  ProjectiveUnitaryClassCatalog,
  ProjectiveUnitaryJordanCatalog,
  type ProjectiveUnitaryJordanInfo,
  type ProjectiveUnitaryJordanRepresentative,
  type NumericProjectiveUnitaryJordanInfo,
  projectiveUnitaryClassTypes,
  type ProjectiveUnitaryExpression,
  type ProjectiveUnitaryDeligneLusztigExpression,
  type ProjectiveUnitaryClassInfo,
  type ProjectiveUnitaryParameter,
  type ProjectiveUnitaryRepresentative,
  ProjectiveLinearClassCatalog,
  type ProjectiveDeligneLusztigExpression,
  type ProjectiveLinearExpression,
  type SpecializedProjectiveExpression,
  deligneLusztigExpression,
  ProjectiveLinearJordanCatalog,
  type ProjectiveLinearJordanInfo,
  type ProjectiveLinearJordanRepresentative,
  projectiveLinearClassTypes,
  type ProjectiveLinearClassInfo,
  type ProjectiveLinearParameter,
  type ProjectiveScalarStabilizer,
  type ProjectiveLinearRepresentative,
  greenTable,
  unipotentValues,
  type SpringerSeries,
  type CentralCharacterValue,
  type ValuePolynomial,
  type ValueTableOptions,
  type SymbolicValueTable,
  Cyclotomic3,
  CyclotomicLaurentPolynomial,
  zeta3,
  unipotentClasses,
  cyclotomicGreenTable,
  cyclotomicUnipotentValues,
  type CyclotomicNumericValueTable,
  type CyclotomicSymbolicValueTable,
} from 'tschevie/unipotent';

const projectiveUnitary: ProjectiveUnitaryClassCatalog = projectiveUnitaryClassTypes(
  rootdatum('psu', 3),
);
const pguInfo: ProjectiveUnitaryClassInfo = projectiveUnitary.classInfo({
  primary: [{ degree: 3, partition: [1] }],
  scalarOrder: 3,
});
const pguParameter: ProjectiveUnitaryParameter = pguInfo.parameter;
const pguPoint: ProjectiveUnitaryRepresentative = pguInfo.rationalRepresentative({
  fieldSize: 2,
  eigenvalues: { x1: new Rational(1, 9) },
});
const pguOrder: bigint = pguPoint.centralizerOrder;
const pguKey: string = pguPoint.rationalKey;
const pguFormula: ProjectiveUnitaryExpression<ProjectiveUnitaryClassInfo> =
  projectiveUnitary.expression([0], pguInfo.profile);
const pguDirect: ProjectiveUnitaryDeligneLusztigExpression = deligneLusztigExpression(
  projectiveUnitary.coset,
  [0],
  pguParameter,
);
const pguFormulaKey: string = pguFormula.specialize({
  fieldSize: 2,
  eigenvalues: { x1: new Rational(1, 9) },
}).rationalKey;
// @ts-expect-error Unitary primary marks remain immutable.
pguParameter.primary[0].partition.push(2);
// @ts-expect-error A unitary projective parameter has a distinct family identity.
const wrongProjectiveKind: ProjectiveLinearParameter = pguParameter;

const mixedUnitary: ProjectiveUnitaryJordanCatalog = projectiveUnitaryClassTypes(
  rootdatum('psu', 4),
  { scope: 'all' },
);
const pguMixedInfo: ProjectiveUnitaryJordanInfo = mixedUnitary.classInfo({
  primary: [{ degree: 2, partition: [2] }],
  scalarOrder: 2,
});
const pguMixedPoint: ProjectiveUnitaryJordanRepresentative = pguMixedInfo.rationalRepresentative({
  fieldSize: 3,
  eigenvalues: { x1: new Rational(1, 8) },
});
const pguMixedPartition: readonly number[] = pguMixedPoint.unipotentPartitions[0];
const pguSemisimpleGroup: ProjectiveScalarStabilizer = pguMixedInfo.semisimpleScalarStabilizer({
  fieldSize: 3,
  eigenvalues: { x1: new Rational(1, 8) },
});
const pguMixedNumeric: Iterable<NumericProjectiveUnitaryJordanInfo> = mixedUnitary.specialize(3);
const pguAllScope: 'all' = new ProjectiveUnitaryJordanCatalog(rootdatum('psu', 4)).scope;
// @ts-expect-error Mixed unipotent partitions retain their immutable shape.
pguMixedPartition.push(3);
// @ts-expect-error Mixed families expose their semisimple part explicitly.
pguMixedInfo.representative({});
const pguMixedFormula: ProjectiveUnitaryExpression<ProjectiveUnitaryJordanInfo> =
  mixedUnitary.expression([], pguMixedInfo.profile);
const pguRetainedFamily: ProjectiveUnitaryJordanInfo = pguMixedFormula.classInfo;
// @ts-expect-error Scopes are exact discriminants.
projectiveUnitaryClassTypes(rootdatum('psu', 3), { scope: 'mixed' });

const projectiveCatalog: ProjectiveLinearClassCatalog = projectiveLinearClassTypes(
  rootdatum('pgl', 3),
);
const projectiveInfo: ProjectiveLinearClassInfo = projectiveCatalog.classInfo({
  primary: [{ degree: 3, partition: [1] }],
  scalarOrder: 3,
});
const projectiveParameter: ProjectiveLinearParameter = projectiveInfo.parameter;
const projectivePoint: ProjectiveLinearRepresentative = projectiveInfo.rationalRepresentative({
  fieldSize: 4,
  eigenvalues: { x1: new Rational(1, 9) },
});
const projectiveComponents: ProjectiveScalarStabilizer = projectivePoint.scalarStabilizer;
const projectiveCount: bigint = projectiveCatalog.classCount(4);
// @ts-expect-error Projective counts preserve exact bigint precision.
const projectiveApproximation: number = projectiveCount;
// @ts-expect-error Marked primary partitions retain their immutable structure.
projectiveParameter.primary[0].partition.push(2);

const projectiveMixed: ProjectiveLinearJordanCatalog = projectiveLinearClassTypes(
  rootdatum('pgl', 4),
  { scope: 'all' },
);
const projectiveMixedInfo: ProjectiveLinearJordanInfo = projectiveMixed.classInfo({
  primary: [
    { degree: 1, partition: [2] },
    { degree: 1, partition: [1, 1] },
  ],
  scalarOrder: 1,
});
const projectiveMixedPoint: ProjectiveLinearJordanRepresentative =
  projectiveMixedInfo.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { x1: 0, x2: new Rational(1, 2) },
  });
const mixedScalarGroup: ProjectiveScalarStabilizer = projectiveMixedPoint.scalarStabilizer;
const semisimpleScalarGroup: ProjectiveScalarStabilizer =
  projectiveMixedPoint.semisimpleScalarStabilizer;
const mixedSemisimple: boolean = projectiveMixedInfo.isSemisimple;
// @ts-expect-error The mixed representative retains immutable Jordan partitions.
projectiveMixedPoint.unipotentPartitions[0].push(3);

const projectiveFormula: ProjectiveLinearExpression<ProjectiveLinearJordanInfo> =
  projectiveMixed.expression([0], projectiveMixedInfo.profile);
const projectiveDirect: ProjectiveDeligneLusztigExpression = deligneLusztigExpression(
  projectiveMixed.group,
  [0],
  projectiveMixedInfo.parameter,
);
const projectiveValue: SpecializedProjectiveExpression = projectiveFormula.specialize({
  fieldSize: 3,
  eigenvalues: { x1: 0, x2: new Rational(1, 2) },
  character: [0, 1, 0],
});
const projectiveKey: string = projectiveValue.rationalKey;
const preciseRegularProjective: ProjectiveLinearExpression<ProjectiveLinearClassInfo> =
  projectiveCatalog.expression([0, 1], projectiveInfo.profile);
// @ts-expect-error Exact projective values retain their scalar type.
const projectiveApproximateValue: number = projectiveValue.value;
// @ts-expect-error Projective chart equations are immutable.
projectiveDirect.torusConditions.push(projectiveDirect.torusConditions[0]);

const ree: import('tschevie/rootdata').ReeFrobenius = rootdatum('2F4');
const reePullback: import('tschevie').ReePullbackMatrix = ree.pullback(2n ** 201n);
const reeInteger: bigint = reePullback[0][3];
const reeCatalog: import('tschevie').ExactUnipotentCharacters = (
  await import('tschevie/unipotent')
).unipotentCharacters(ree);
const reeCharacter: import('tschevie').ExactUnipotentCharacter = reeCatalog.characters[0];
const reeDegree: import('tschevie/unipotent').CyclotomicHalfPolynomial = reeCharacter.degree;
const reeFamily: import('tschevie').ExactUnipotentCharacterFamily = reeCatalog.families[0];
const reeFourier: import('tschevie').CyclotomicNumber = reeFamily.fourier[0][0];
const reeSeries: import('tschevie').ExactUnipotentHarishChandraSeries =
  reeCatalog.harishChandraSeries[0];
const reeCartan: import('tschevie').CyclotomicNumber = reeSeries.relativeCartan[0][0];
const reeIsogeny: import('tschevie').ReeFrobenius = reeCatalog.frobeniusIsogeny;
const reeCatalogConstructor: import('tschevie').ExactUnipotentCharacters = new (
  await import('tschevie')
).ExactUnipotentCharacters(ree);
// @ts-expect-error Exact catalog polynomials retain cyclotomic coefficients and half-integral powers.
const reeRationalDegree: ValuePolynomial = reeDegree;
// @ts-expect-error Fourier coordinates are exact scalars rather than number approximations.
const reeApproximateFourier: number = reeFourier;
// @ts-expect-error Exact relative Cartan rows are immutable.
reeSeries.relativeCartan[0].push(reeFourier);
// @ts-expect-error The rational catalog constructor accepts ordinary data; Ree uses the exact constructor or factory.
new (await import('tschevie')).UnipotentCharacters(ree);
const reeClasses: import('tschevie/unipotent').UnipotentClasses = unipotentClasses(ree);
const reeComponent: import('tschevie').ComponentFrobenius | undefined =
  reeClasses.classes[6].componentFrobenius;
const reeExact: import('tschevie').ExactSymbolicValueTable = greenTable(reeClasses, {
  exact: true,
});
const reeActual: import('tschevie/unipotent').ExactSymbolicValueTable = unipotentValues(ree, {
  exact: true,
});
const reeActualPolynomial: import('tschevie').CyclotomicHalfPolynomial = reeActual.scalar[0][0];
const reeActualNumeric: import('tschevie').ExactNumericValueTable = unipotentValues(ree, 2, {
  exact: true,
});
const reeActualValue: import('tschevie').CyclotomicRadicalValue = reeActualNumeric.scalar[9][17];
// @ts-expect-error Actual Ree values retain their exact cyclotomic scalar type.
const reeActualInteger: bigint = reeActualValue;

const reeWords: readonly (readonly number[])[] | undefined = reeExact.rowWords;
const reeRowSeries: readonly number[] | undefined = reeExact.rowSeries;
// @ts-expect-error Springer block indices are immutable.
reeRowSeries?.push(0);
const reeRelativePullback: readonly (readonly number[])[] | undefined =
  reeClasses.springerSeries[2].relativeFrobeniusPullback;
const reeGreenSigns: readonly (1 | -1)[] | undefined = reeClasses.springerSeries[0].greenSigns;
const reeScalars: readonly import('tschevie').CentralCharacterValue[] | undefined =
  reeClasses.springerSeries[2].frobeniusScalars;
// @ts-expect-error Coset words are immutable at the public table boundary.
reeWords?.push([]);
const retainedRee: import('tschevie/rootdata').ReeFrobenius | undefined =
  reeClasses.frobeniusIsogeny;
const ordinaryReeCoset: RootDatumCoset | undefined = reeClasses.coset;
// @ts-expect-error A Ree isogeny has an integral pullback and a separate type from an ordinary automorphism coset.
const wrongReeCoset: RootDatumCoset = ree;
// @ts-expect-error Pullback entries retain bigint precision.
const wrongReeNumber: number = reeInteger;
// @ts-expect-error Exact pullback rows are immutable.
reePullback[0].push(1n);
const f4Options: import('tschevie').ExactValueTableOptions = { exact: true };
const f4Actual: import('tschevie/unipotent').ExactSymbolicValueTable = unipotentValues(
  unipotentClasses(rootdatum('F4'), 2),
  f4Options,
);
const f4Polynomial: import('tschevie').CyclotomicHalfPolynomial = f4Actual.scalar[0][0];
const f4Numeric: import('tschevie/unipotent').ExactNumericValueTable = unipotentValues(
  rootdatum('F4'),
  2,
  { exact: true },
);
const f4Scalar: import('tschevie').CyclotomicRadicalValue = f4Numeric.scalar[0][0];
const f4Legacy: import('tschevie').CyclotomicSymbolicValueTable = cyclotomicUnipotentValues(
  unipotentClasses(rootdatum('F4'), 3),
);
const f4Rational: SymbolicValueTable = unipotentValues(rootdatum('F4'));
// @ts-expect-error The explicit exact mode retains its cyclotomic polynomial type.
const wrongF4Scalar: ValuePolynomial = f4Polynomial;
// @ts-expect-error Exact actual-value rows are immutable.
f4Numeric.scalar[0].push(f4Scalar);
// @ts-expect-error Select a supported scalar mode for actual values.
unipotentValues(rootdatum('F4'), { exact: true, squareRoots: true });
const spinPair: import('tschevie').SpinPairParameter = {
  logarithm: [new Rational(-1, 8), new Rational(-1, 4)],
};
const faithful: import('tschevie/unipotent').FaithfulSpinCharacter = faithfulSpinCharacter(
  rootdatum('spin', 5),
  3,
  spinPair,
);
const conditionalKind: 'individual' | 'sum' | 'projection' = faithful.kind;
const faithfulTerms: readonly import('tschevie').SpinTorusTerm[] = faithful.terms;
const faithfulValues: import('tschevie').SpinUniformValues = faithful.unipotent;
const returnBlock: import('tschevie').PairedSpinBlock = {
  degree: 1,
  sign: -1,
  phase: new Rational(1, 8),
  partition: [1],
};
const pairedLabel: import('tschevie/unipotent').PairedSpinParameter = {
  dimension: 5,
  multiplier: new Rational(1, 2),
  blocks: [returnBlock],
};
const paired: import('tschevie').PairedSpinCharacter = pairedSpinCharacter(3n, pairedLabel);
const framedPoint: import('tschevie').PairedSpinClass = {
  primary: [{ eigenvalue: 1, partition: [5], signs: [1] }],
  lift: 1,
  spinor: 1,
  cut: (_tuple: import('tschevie').PairedSpinCut) => 1,
  transport: (
    _source: import('tschevie').PairedSpinSource,
  ): import('tschevie').PairedSpinTransport => ({ sign: 1 }),
  complete: (_flag: import('tschevie').PairedSpinFlag) => ({ spinor: 1 }),
};
const pairedTrace: import('tschevie/unipotent').PairedSpinTrace = paired.trace(framedPoint);
const pairedOrdinary: import('tschevie').FaithfulSpinCharacter = paired.ordinary;
const pairedTerms: readonly import('tschevie').PairedSpinTerm[] = pairedTrace.terms;
const pairedColumn: import('tschevie').CyclotomicHalfPolynomial = pairedTrace.column(pairedTrace);
// @ts-expect-error The sign of the actual spin lift is mandatory.
paired.trace({ ...framedPoint, lift: undefined });
// @ts-expect-error A return has a linear or unitary sign.
const invalidReturn: import('tschevie').PairedSpinBlock = { ...returnBlock, sign: 0 };
const signedProduct: import('tschevie').SignedSpinProduct = {
  group: 'SO',
  linear: { factors: [{ degree: 2, partition: [1], character: 'b' }] },
  character: [5],
  residualDimension: 1,
};
const signedPoint: import('tschevie/unipotent').SignedSpinClass = {
  primary: [{ eigenvalue: 1, partition: [5], signs: [1] }],
  spinor: 1,
  complete: (
    frame: import('tschevie').SignedSpinFrame,
  ): import('tschevie').SignedSpinCompletion => ({ spinor: 1 }),
};
const signedTrace: import('tschevie').SignedSpinTrace = signedSpinInduction(
  9,
  signedProduct,
  signedPoint,
);
const signedColumn: import('tschevie/unipotent').CyclotomicHalfPolynomial =
  signedTrace.column(signedTrace);
const signedPair: readonly [typeof signedColumn, typeof signedColumn] =
  signedTrace.constituents(signedColumn);
// @ts-expect-error A parabolic trace has different marked terms from a paired Levi trace.
pairedTrace.column(signedTrace);
// @ts-expect-error The ordered pair retains its immutable tuple type.
signedPair[0] = signedColumn;
const greenParameter: import('tschevie').SpinGreenParameter = {
  residualDimension: 6,
  form: 'nonsplit',
  primitive: 1,
  cutZeroSign: 1,
  spinor: 1,
  partition: [5, 2, 2, 1],
  signs: [1, 1],
  complete(flag: import('tschevie').SpinGreenFlag): 1 | -1 {
    const residual: import('tschevie/unipotent').SignedSpinFixed = flag.residual;
    return residual.signs[0];
  },
};
const marked: import('tschevie').SpinLocalGreen = spinLocalGreen(3n, greenParameter);
const twist: import('tschevie/unipotent').SpinGreenValue = marked.twist([[], [1]], 3);
const mixedPoint: import('tschevie').SpinGreenPoint = {
  theta: 1,
  transport: twist.regularValue,
  factors: [twist.value],
};
const greenCoefficient: import('tschevie').SpinGreenTerm = spinGreenTerm(twist, {
  gaussProduct: signedColumn,
  centralizerRankSign: -1,
  points: [mixedPoint],
});
const regularTerm: import('tschevie/unipotent').CyclotomicHalfPolynomial = greenCoefficient.regular;
// @ts-expect-error A quartic return requires its primitive and reference cut.
spinLocalGreen(3, {
  residualDimension: 6,
  form: 'nonsplit',
  spinor: 1,
  complete: () => 1,
  partition: [5, 1],
  signs: [1, 1],
});
// @ts-expect-error Two-block returns require a frame completion.
spinLocalGreen(9, { residualDimension: 3, spinor: 1, partition: [3], signs: [1] });
// @ts-expect-error Local twisted values are immutable.
twist.value = marked.untwisted;
const dominoLabel: import('tschevie').DominoSpinParameter = {
  dimension: 7,
  multiplier: new Rational(0),
  exceptional: { phase: new Rational(1, 4), partition: [3] },
  blocks: [],
};
const domino: import('tschevie/unipotent').DominoSpinCharacter = dominoSpinCharacter(
  9n,
  dominoLabel,
);
const dominoPoint: import('tschevie').DominoSpinClass = {
  primary: [{ eigenvalue: 1, partition: [3, 2, 2], signs: [1] }],
  spinor: 1,
  lift: 1,
  complete(flag: import('tschevie/unipotent').DominoSpinFlag): { readonly spinor: 1 | -1 } {
    return { spinor: flag.residual?.signs[0] ?? 1 };
  },
};
const dominoTrace: import('tschevie').DominoSpinTrace = domino.trace(dominoPoint);
const dominoCoefficient: Rational = dominoTrace.terms[0].twist.coefficient;
const dominoPair: readonly [typeof signedColumn, typeof signedColumn] = domino.values(
  dominoPoint,
  '322(1)',
);
// @ts-expect-error The two ordered constituents are an immutable tuple.
dominoPair[0] = signedColumn;
// @ts-expect-error The exceptional pair has an actual similitude phase.
dominoSpinCharacter(5, { ...dominoLabel, exceptional: { partition: [3] } });
// @ts-expect-error Negation in even rank forces the split vector form in this domain.
dominoSpinCharacter(5, { ...dominoLabel, form: 'nonsplit' });
const staircaseLabel: import('tschevie').StaircaseSpinParameter = {
  dimension: 7,
  multiplier: new Rational(1, 2),
  exceptional: { phase: new Rational(1, 2), partition: [2, 1] },
  blocks: [],
};
const staircase: import('tschevie/unipotent').StaircaseSpinCharacter = staircaseSpinCharacter(
  3n,
  staircaseLabel,
);
const halfSpinLabel: import('tschevie').HalfSpinParameter = {
  dimension: 12,
  multiplier: new Rational(1, 2),
  end: 1,
  dualLift: 1,
  exceptional: { phase: new Rational(1, 2), partition: [3, 2, 1] },
  blocks: [],
};
const graphLabel: import('tschevie/unipotent').GraphSpinParameter = { symbol: [[2], [0]] };
const mixedLabel: import('tschevie').MixedSpinParameter = {
  symbol: [[1], []],
  multiplier: new Rational(1, 2),
  exceptional: { phase: new Rational(1, 2), partition: [1] },
};
const mixedSpin: import('tschevie/unipotent').MixedSpinCharacter = mixedSpinCharacter(
  3n,
  mixedLabel,
);
const mixedSpinPoint: import('tschevie/unipotent').MixedSpinPoint = {
  primary: [{ eigenvalue: 1, partition: [7], signs: [1] }],
  lift: 1,
  spinor: 1,
  transportTuple(
    tuple: import('tschevie').MixedSpinPosition,
  ): import('tschevie/unipotent').PairedSpinTransport {
    return { sign: tuple.large };
  },
};
const mixedWords: readonly import('tschevie').MixedSpinWord[] = mixedSpin.weights;
if (mixedSpin.kind === 'spinor') {
  const difference: import('tschevie/unipotent').MixedSpinTrace = mixedSpin.trace(mixedSpinPoint);
  const both: readonly [typeof signedColumn, typeof signedColumn] = mixedSpin.values(
    mixedSpinPoint,
    {
      plusOne: '7',
    },
  );
  // @ts-expect-error The cyclic even-dimensional component does not occur in type B.
  mixedSpin.cyclic;
} else {
  const four: import('tschevie').GraphSpinValues = mixedSpin.values(mixedSpinPoint, {});
  const pairTrace: import('tschevie').MixedSpinGraphTrace = mixedSpin.trace(mixedSpinPoint);
}
// @ts-expect-error The mixed trace requires the covering mark.
mixedSpin.trace({ primary: mixedSpinPoint.primary, spinor: 1 });
const graph: import('tschevie').GraphSpinCharacter = graphSpinCharacter(3, graphLabel);
const graphPoint: import('tschevie').GraphSpinPoint = {
  primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }],
  spinor: 1,
  transportTuple(
    tuple: import('tschevie/unipotent').GraphSpinPosition,
  ): import('tschevie').PairedSpinTransport {
    if (tuple.opposite) {
      return { sign: -1 };
    }
    return { sign: 1, positiveFamily: 1 };
  },
};
const graphTrace: import('tschevie').GraphSpinTrace = graph.trace(graphPoint);
const graphValues: import('tschevie/unipotent').GraphSpinValues = graph.values(graphPoint, {
  plusOne: '71(2)',
});
const graphTest: import('tschevie/unipotent').GraphSpinCalibration = graphSpinCalibration(9n, 4, 1);
if (graph.kind === 'ordered') {
  const sigma: readonly [1, -1] = graph.sigma;
  // @ts-expect-error Only an equal-row symbol has relative forks.
  graph.matchingSign;
}
// @ts-expect-error A vector class alone does not select a proper spinor mark.
graph.trace({ primary: graphPoint.primary });
const halfSpin: import('tschevie/unipotent').HalfSpinCharacter = halfSpinCharacter(
  3n,
  halfSpinLabel,
);
const exchangedPoint: import('tschevie').HalfSpinPoint = {
  fixed: { partition: [5, 1], signs: [1, 1] },
  spinor: 1,
  lift: 1,
  free: [],
  transportTuple(tuple: import('tschevie').HalfSpinPosition): 1 | -1 {
    if (tuple.opposite) {
      return -1;
    }
    return 1;
  },
};
if (halfSpin.kind === 'staircase') {
  const calibration: import('tschevie/unipotent').HalfSpinCalibration = halfSpin.calibration;
  const exchangedTrace: import('tschevie').StaircaseSpinTrace = halfSpin.nonlifting(exchangedPoint);
}
// @ts-expect-error The two dual lifts give different extensions.
halfSpinCharacter(3, { dimension: 12, multiplier: new Rational(1, 2), end: 1, blocks: [] });
// @ts-expect-error Only a surviving pair has an ordered difference.
halfSpin.nonlifting(exchangedPoint);
const forkLabel: import('tschevie/unipotent').HalfSpinForkParameter = {
  partition: [1],
  exceptional: [2],
  dualLift: 1,
  quotient: 1,
};
declare const suppliedSpinTotal: import('tschevie').CyclotomicHalfPolynomial;
const assembled: import('tschevie').SpinPacket = spinPacket(3, {
  kind: 'paired',
  symbol: [[2], [0]],
  multiplier: new Rational(1, 2),
});
const suppliedPoint: import('tschevie/unipotent').SpinPacketPoint = {
  primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }],
  lift: 1,
  spinor: 1,
};
assembled.values(suppliedPoint);
halfSpinOrbitValue(assembled, [0, 2], { volume: 0, point: suppliedPoint });
const general: import('tschevie').GeneralSpinCharacter = generalSpinCharacter(3, {
  kind: 'faithful',
  symbol: [[2], [0]],
  multiplier: new Rational(1, 2),
  factors: [],
});
regularSpinValue({ kind: 'induced', row: general, coset: 'outside' });
// @ts-expect-error A point on CJ also needs its central torus pairing.
regularSpinValue({ kind: 'induced', row: general, coset: 'inside', point: suppliedPoint });
// @ts-expect-error A volume coset is one bit.
halfSpinObstruction(5, 2, []);
const returnLabel: import('tschevie').OrthogonalReturnParameter = { symbol: [[1], [1]] };
const orthogonalReturn: import('tschevie/unipotent').OrthogonalSpinReturn = orthogonalSpinReturn(
  3,
  returnLabel,
);
const returnPoint: import('tschevie').OrthogonalReturnPoint = {
  primary: [{ eigenvalue: 1, partition: [3, 2, 2, 1], signs: [1, 1] }],
  lift: 1,
  spinor: 1,
};
if (orthogonalReturn.kind === 'fork') {
  const extension: import('tschevie').HalfSpinReturnFork = orthogonalReturn.halfSpin({
    dualLift: 1,
  });
  const signed: import('tschevie/unipotent').MixedSpinTrace = orthogonalReturn.trace(returnPoint);
  void extension;
  void signed;
  // @ts-expect-error The quotient extension requires the actual dual lift.
  orthogonalReturn.halfSpin({});
} else {
  const packet: import('tschevie').OrthogonalReturnTrace = orthogonalReturn.trace(returnPoint);
  const induced: import('tschevie').HalfSpinInducedReturn = orthogonalReturn.halfSpin();
  const marks: import('tschevie').ReturnPullback = { spinor: 1, lift: -1 };
  void packet;
  induced.lifting(returnPoint, marks, suppliedSpinTotal);
  induced.lifting(returnPoint, marks);
  // @ts-expect-error The diagonal pullback needs its own lift and spinor marks.
  induced.lifting(returnPoint);
  const components: import('tschevie').OrthogonalReturnComponents =
    orthogonalReturn.ordinary.value(returnPoint);
  const sources: readonly import('tschevie/unipotent').OrthogonalReturnSource[] =
    orthogonalReturn.ordinary.sources;
  const computed: import('tschevie').GraphSpinValues = orthogonalReturn.values(returnPoint);
  void components;
  void sources;
  void computed;
}
// @ts-expect-error The spinor mark alone does not identify the lift.
orthogonalReturn.trace({ primary: returnPoint.primary, spinor: 1 });

const forkRow: import('tschevie').HalfSpinForkCharacter = halfSpinForkCharacter(9, forkLabel);
const forkBranch: import('tschevie').HalfSpinBranching = forkRow.branching;
const forkWeights: readonly import('tschevie').HalfSpinForkWeight[] = forkRow.weights;
const forkTrace: import('tschevie/unipotent').HalfSpinForkTrace = forkRow.nonlifting({
  ...exchangedPoint,
  transportTuple(tuple: import('tschevie').HalfSpinPosition): 1 | -1 {
    const selection: import('tschevie').HalfSpinRefinement | undefined = tuple.refinement;
    return selection?.theta ?? 1;
  },
});
const forkTerms: readonly import('tschevie/unipotent').HalfSpinForkTerm[] = forkTrace.terms;
if (forkRow.kind === 'mixed') {
  const mixedForkPair: import('tschevie').MixedSpinForks = forkRow.lifting;
} else {
  const pureForkPair: import('tschevie').GraphSpinForks = forkRow.lifting;
}
// @ts-expect-error The matching pair must retain the lift inside the selected Levi.
halfSpinForkCharacter(3, { partition: [1] });
// @ts-expect-error A quotient character uses the quotient column on the nonlifting coset.
forkRow.values(exchangedPoint, '71(2)');
const corePoint: import('tschevie').StaircaseSpinPoint = {
  ...staircase.reference,
  transportTuple(tuple: import('tschevie/unipotent').StaircaseSpinTuple): 1 | -1 {
    return tuple.primitive;
  },
};
const coreTrace: import('tschevie').StaircaseSpinTrace = staircase.trace(corePoint);
const coreValues: readonly [typeof signedColumn, typeof signedColumn] = staircase.values(corePoint);
const coreCycles: readonly import('tschevie').QuadraticSpinSeriesTerm[] = coreTrace.terms;
// @ts-expect-error A staircase label requires its self-opposite pair.
staircaseSpinCharacter(3, { dimension: 7, multiplier: new Rational(0), blocks: [] });
// @ts-expect-error The two primitive comparisons are signs.
staircase.trace({ ...corePoint, transportTuple: () => 0 });
const spinSeed: import('tschevie').SignedSpinStart = {
  dimension: 6,
  index: 0,
  cutZeroSign: 1,
  coveringSign: 1,
};
const startingPair: import('tschevie/unipotent').SignedSpinStartingPair = signedSpinStartingPair(
  9n,
  spinSeed,
);
const startingProduct: import('tschevie').SignedSpinProduct = {
  ...signedProduct,
  form: 'split',
  residualDimension: startingPair.dimension,
  residual: startingPair,
};
const startingValue: (
  point: import('tschevie').SignedSpinStartingPoint,
) => import('tschevie/unipotent').SignedSpinStartingValue = startingPair.at;
const startingDifference: typeof signedColumn = startingPair.residual(
  [{ eigenvalue: 1, partition: [5, 1], signs: [1, 1] }],
  'unique',
);
// @ts-expect-error A six-dimensional cut must be calibrated against a primitive sign.
signedSpinStartingPair(5, { dimension: 6, index: 0, coveringSign: 1 });
// @ts-expect-error The two rooted factors in dimension four have distinct labels.
signedSpinStartingPair(5, { dimension: 4, coveringSign: -1 });
// @ts-expect-error Standard general spin must specify the scalar character.
const missingSpinScalar: import('tschevie').SignedSpinProduct = {
  ...signedProduct,
  group: 'GSpin',
};
const spinOptions: import('tschevie/unipotent').ExactValueTableOptions = {
  exact: true,
  fieldSize: 3,
};
const spinTable: import('tschevie/unipotent').ExactSymbolicValueTable = greenTable(
  rootdatum('spin-', 10),
  spinOptions,
);
const spinPolynomial: import('tschevie').CyclotomicHalfPolynomial = spinTable.scalar[0][0];
const spinValues: SymbolicValueTable = unipotentValues(rootdatum('spin-', 10), { fieldSize: 9 });
const spinFinite: bigint = unipotentValues(rootdatum('spin', 14), 3).scalar[0][0];
const unitaryOptions: import('tschevie/unipotent').ExactValueTableOptions = {
  exact: true,
  fieldSize: 5,
};
const unitaryTable: import('tschevie/unipotent').ExactSymbolicValueTable = greenTable(
  rootdatum('su', 6),
  unitaryOptions,
);
const unitaryEntry: import('tschevie').CyclotomicHalfPolynomial = unitaryTable.scalar[0][0];
const unitaryNumeric: import('tschevie/unipotent').ExactNumericValueTable = greenTable(
  rootdatum('su', 6),
  5,
  { exact: true },
);
const unitaryExactValue: import('tschevie').CyclotomicRadicalValue = unitaryNumeric.scalar[0][0];
const coefficient: import('tschevie').CyclotomicNumber = unitaryExactValue.a;
const cyclotomicQuotient: import('tschevie/unipotent').CyclotomicNumber = coefficient.div(
  new Rational(2, 3),
);
const negativePower: import('tschevie').CyclotomicNumber = cyclotomicQuotient.pow(-2);
// @ts-expect-error Divisors must be exact scalars, not strings.
coefficient.div('2/3');
// @ts-expect-error Integer exponents use the safe-number contract.
coefficient.pow(-2n);
const unitaryBranch: bigint | undefined = unitaryTable.fieldBranch;
const characterInput: import('tschevie').UnipotentCharacterInput = rootdatum('su', 10);
const unitaryCharacters: import('tschevie').UnipotentCharacters = (
  await import('tschevie')
).unipotentCharacters(characterInput);
const characterCoset: RootDatumCoset | undefined = unitaryCharacters.coset;
const almostSeries: readonly import('tschevie').UnipotentHarishChandraSeries[] =
  unitaryCharacters.almostHarishChandraSeries;
const relativeAction: readonly number[] | undefined = almostSeries[0].relativeFrobenius;
// @ts-expect-error Relative Frobenius permutations are immutable.
almostSeries[0].relativeFrobenius?.push(0);
const splitAOptions: import('tschevie').ExactValueTableOptions = { exact: true, fieldSize: 7 };
const splitAGreen: import('tschevie/unipotent').ExactSymbolicValueTable = greenTable(
  rootdatum('sl', 3),
  splitAOptions,
);
const splitAValue: import('tschevie').CyclotomicHalfPolynomial = splitAGreen.scalar[0][0];
const quotientA: SymbolicValueTable = unipotentValues(rootdatum('slmod', 4, 2), { fieldSize: 5 });
const unitaryRational: SymbolicValueTable = unipotentValues(rootdatum('su', 6), { fieldSize: 2 });
// @ts-expect-error The exact scalar mode preserves cyclotomic/radical values.
const wrongExact: bigint = unitaryExactValue;
// @ts-expect-error Select one scalar mode.
greenTable(rootdatum('su', 6), { exact: true, squareRoots: true });
const halfOptions: import('tschevie/unipotent').SquareRootValueTableOptions = { squareRoots: true };
const halfTable: import('tschevie/unipotent').SquareRootSymbolicValueTable = greenTable(
  rootdatum('sp', 4),
  halfOptions,
);
const halfEntry: import('tschevie').SquareRootLaurentPolynomial = halfTable.scalar[0][0];
const halfNumeric: import('tschevie/unipotent').SquareRootNumericValueTable = greenTable(
  rootdatum('sp', 4),
  3,
  halfOptions,
);
const radical: import('tschevie').QuadraticNumber = halfNumeric.scalar[0][0];
const rationalTable: SymbolicValueTable = greenTable(rootdatum('psp', 4));
const integral: bigint = unipotentValues(rootdatum('sp', 4), 3).scalar[0][0];
// @ts-expect-error Explicit radical results cannot be assigned to bigint.
const badIntegral: bigint = radical;
// @ts-expect-error Exact table rows are immutable.
halfNumeric.scalar[0].push(radical);
const iccFactory: typeof import('tschevie').iccTable = (await import('tschevie/unipotent'))
  .iccTable;
const iccClass: typeof import('tschevie').ICCTable = (await import('tschevie/unipotent')).ICCTable;
const iccRecord: import('tschevie').ICCTable = new iccClass(rootdatum('gl', 4));
const iccCached: import('tschevie/unipotent').ICCTable = iccFactory(
  unipotentClasses(rootdatum('pgl', 4), 3),
  0,
);
const iccIndexing: import('tschevie').ICCIndexing = iccCached;
const iccMatrix: import('tschevie/unipotent').ICCPolynomialMatrix = iccRecord.scalar;
const iccPolynomial: ValuePolynomial = iccMatrix[0][1];
const iccNumeric: import('tschevie/unipotent').NumericICCTable = iccRecord.specialize(9n);
const iccNumericMatrix: import('tschevie').ICCNumericMatrix = iccNumeric.omega;
const iccInteger: bigint = iccNumericMatrix[0][0];
const iccLocal: readonly [geometricClass: number, componentCharacter: number] =
  iccIndexing.localSystems[0];
const iccCoset: RootDatumCoset | undefined = iccIndexing.coset;
const iccSeriesCount: number = iccIndexing.seriesCount;
const iccCentral: readonly import('tschevie').CentralCharacterValue[] =
  iccIndexing.centralCharacter;
const iccNumericCentral: readonly import('tschevie/unipotent').CentralCharacterValue[] =
  iccNumeric.centralCharacter;
const iccOptions: import('tschevie/unipotent').ICCTableOptions = { fieldSize: 3n };
const reeICCOptions: import('tschevie/unipotent').ExactICCTableOptions = {
  exact: true,
  fieldSize: 8,
};
const reeICC: import('tschevie').ExactSymbolicICCTable = iccFactory(reeClasses, 2, reeICCOptions);
const reeICCMatrix: import('tschevie/unipotent').ExactICCPolynomialMatrix = reeICC.scalar;
const reeICCPolynomial: import('tschevie').CyclotomicHalfPolynomial = reeICCMatrix[2][0];
const reeICCNumeric: import('tschevie/unipotent').ExactNumericICCTable = reeICC.specialize(8);
const reeICCNumericMatrix: import('tschevie').ExactICCNumericMatrix = reeICCNumeric.omega;
const reeICCScalar: import('tschevie').CyclotomicRadicalValue = reeICCNumericMatrix[0][0];
// @ts-expect-error The exact ICC mode retains cyclotomic half-powers.
const wrongRationalICC: ValuePolynomial = reeICCPolynomial;
// @ts-expect-error Exact numeric ICC scalars require a checked integer conversion.
const wrongIntegerICC: bigint = reeICCScalar;
// @ts-expect-error Exact ICC matrix rows are immutable.
reeICCNumeric.scalar[0].push(reeICCScalar);

const unitaryICC: import('tschevie').ICCTable = new iccClass(rootdatum('su', 6), 1, iccOptions);
const unitaryCached = iccFactory(rootdatum('su', 6), 1, iccOptions);
const iccBranch: bigint | undefined = unitaryICC.fieldBranch;
const iccRelativePhi: readonly number[] | undefined = unitaryCached.relativeFrobenius;
const iccNumericPhi: readonly number[] | undefined = unitaryICC.specialize(9).relativeFrobenius;
// @ts-expect-error Constructor field sizes are exact integers.
iccFactory(rootdatum('su', 3), 0, { fieldSize: '2' });
// @ts-expect-error The relative Frobenius permutation is immutable.
iccRelativePhi?.push(0);
// @ts-expect-error Field branches retain the bigint representation.
const iccWrongBranch: number = iccBranch;
// @ts-expect-error Central-character values are immutable.
iccCentral[0].exponent = 1;
// @ts-expect-error The selected central-character list is immutable.
iccNumeric.centralCharacter.push({ order: 1, exponent: 0 });
// @ts-expect-error Polynomial and numeric ICC scalars remain distinct.
const iccBad: bigint = iccPolynomial;
// @ts-expect-error ICC matrix rows are immutable.
iccNumeric.L[0].push(1n);
// @ts-expect-error Local-system pairs are immutable.
iccIndexing.localSystems[0][0] = 1;
// @ts-expect-error ICC series indices are numbers.
iccFactory(rootdatum('gl', 4), 'principal');
const unitaryHcTable: import('tschevie').HarishChandraTable = (
  await import('tschevie')
).harishChandraInduction(rootdatum('u', 3));
const unitaryHcFactors: readonly import('tschevie').RationalLeviFactor[] | undefined =
  unitaryHcTable.factors;
const unitaryFactorMarker: true | undefined = unitaryHcFactors?.[1].unitary;
// @ts-expect-error A unitary marker is a precise optional literal.
const wrongUnitaryFactorMarker: false = unitaryFactorMarker;
// @ts-expect-error Factor metadata stays immutable.
unitaryHcFactors?.[0].blocks.push(0);
const lusztigFactory: typeof import('tschevie/unipotent').lusztigInduction = (
  await import('tschevie')
).lusztigInduction;
const lusztigMap: import('tschevie').LusztigTable = lusztigFactory(rootdatum('gl', 3), [], [0]);
const lusztigMatrix: import('tschevie/unipotent').LusztigMatrix = lusztigMap.scalar;
const lusztigCoefficient: bigint = lusztigMatrix[0][0];
const lusztigImage: readonly bigint[] = lusztigMap.apply([1]);
const lusztigCharacter: import('tschevie').LusztigCharacter = lusztigMap.sourceCharacters[0];
const bcLusztigMap = lusztigFactory(rootdatum('sp', 6), [0, 1], [2, 1, 0, 1, 2]);
const classicalLeviRank: number | undefined = bcLusztigMap.classicalRank;
const classicalLeviRoots: readonly number[] | undefined = bcLusztigMap.classicalRoots;
const bcLusztigCharacter: import('tschevie').LusztigCharacter = bcLusztigMap.targetCharacters[0];
if (bcLusztigCharacter.parameter.kind === 'symbol') {
  const lusztigSymbol: import('tschevie').ClassicalSymbol = bcLusztigCharacter.parameter.symbol;
  // @ts-expect-error Symbol parameters do not carry partition parts.
  bcLusztigCharacter.parameter.parts;
}
// @ts-expect-error Classical root indices are frozen.
classicalLeviRoots?.push(0);
const lusztigInput: import('tschevie').LusztigInput = lusztigMap.sourceGroup;
const lusztigDirection: import('tschevie').LusztigDirection = lusztigMap.kind;
const lusztigFactor: import('tschevie/unipotent').RationalLeviFactor = lusztigMap.factors[0];
const lusztigIndex: ValuePolynomial = lusztigMap.degreeIndex;
const lusztigFrobenius: RootDatumCoset = lusztigMap.leviCoset;
// @ts-expect-error Signed coefficients remain exact and immutable.
lusztigMatrix[0].push(1n);
// @ts-expect-error Cycle indices preserve the frozen factor convention.
lusztigFactor.blocks.push(0);
// @ts-expect-error Reflection words use integer indices.
lusztigFactory(rootdatum('gl', 3), [], ['0']);
// @ts-expect-error Virtual-character coefficients require safe integer scalars.
lusztigMap.apply([new Rational(1, 2)]);
const dHcMap = (await import('tschevie')).harishChandraInduction(
  rootdatum('spin', 10),
  [0, 1, 2, 3],
);
const dForkOrientation: 0 | 1 | undefined = dHcMap.forkOrientation;
// @ts-expect-error Fork orientation is a precise optional literal.
const wrongDFork: 2 = dForkOrientation;
// @ts-expect-error Classifier metadata is immutable.
dHcMap.forkOrientation = 1;
const trialityHCMap = (await import('tschevie')).harishChandraInduction(rootdatum('3D4'), [2]);
const trialityHCCharacter: import('tschevie/unipotent').HarishChandraCharacter =
  trialityHCMap.targetCharacters[3];
if (trialityHCCharacter.parameter.kind === 'harishChandra') {
  const label: string = trialityHCCharacter.parameter.cuspidalName;
  const relative: readonly number[] = trialityHCCharacter.parameter.relativeParameter;
  // @ts-expect-error Actual relative parameters are immutable.
  relative.push(1);
  // @ts-expect-error Exceptional labels are not classical symbol parameters.
  trialityHCCharacter.parameter.symbol;
}
const trialityLusztigMap = (await import('tschevie')).lusztigInduction(rootdatum('3D4'), [], [0]);
const trialityLusztigCharacter: import('tschevie/unipotent').LusztigCharacter =
  trialityLusztigMap.targetCharacters[3];
if (trialityLusztigCharacter.parameter.kind === 'harishChandra') {
  const label: string = trialityLusztigCharacter.parameter.cuspidalName;
  const relative: readonly number[] = trialityLusztigCharacter.parameter.relativeParameter;
  // @ts-expect-error Actual relative parameters are immutable.
  relative.push(1);
  // @ts-expect-error Actual HC labels are not classical symbol parameters.
  trialityLusztigCharacter.parameter.symbol;
}
const twistedDHCMap = (await import('tschevie')).harishChandraInduction(
  rootdatum('spin-', 8),
  [0, 1],
);
const twistedDHCCharacter: import('tschevie/unipotent').HarishChandraCharacter =
  twistedDHCMap.targetCharacters[0];
if (twistedDHCCharacter.parameter.kind === 'symbol') {
  const defect: number = twistedDHCCharacter.parameter.symbol.defect;
  // @ts-expect-error Symbol parameters are not partition parameters.
  twistedDHCCharacter.parameter.parts;
}
const hcFactory: typeof import('tschevie/unipotent').harishChandraInduction = (
  await import('tschevie')
).harishChandraInduction;
const hcTableMap: import('tschevie').HarishChandraTable = hcFactory(rootdatum('gl', 3), [0]);
const hcMatrix: import('tschevie').HarishChandraMatrix = hcTableMap.scalar;
const hcMultiplicity: bigint = hcMatrix[0][0];
const hcImage: readonly bigint[] = hcTableMap.apply([0, 1]);
const hcCharacter: import('tschevie').HarishChandraCharacter = hcTableMap.sourceCharacters[0];
const hcInput: import('tschevie').HarishChandraInput = hcTableMap.sourceGroup;
const hcDirection: import('tschevie').HarishChandraDirection = hcTableMap.kind;
const hcIndex: ValuePolynomial = hcTableMap.parabolicIndex;
const bcHcMap: import('tschevie').HarishChandraTable = hcFactory(rootdatum('sp', 6), [0, 1]);
const bcHcRank: number | undefined = bcHcMap.classicalRank;
const bcHcRoots: readonly number[] | undefined = bcHcMap.classicalRoots;
// @ts-expect-error Classical Levi roots are immutable.
bcHcRoots?.push(0);
const bcHcCharacter: import('tschevie/unipotent').HarishChandraCharacter =
  bcHcMap.targetCharacters[0];
if (bcHcCharacter.parameter.kind === 'symbol') {
  const hcSymbol: import('tschevie').ClassicalSymbol = bcHcCharacter.parameter.symbol;
  // @ts-expect-error A symbol parameter has beta sets rather than partition parts.
  bcHcCharacter.parameter.parts;
}

// @ts-expect-error Exact multiplicity matrices are immutable.
hcMatrix[0][0] = 0n;
// @ts-expect-error Scalar multiplication is exact over integer virtual characters.
hcTableMap.apply([new Rational(1, 2), 0]);
// @ts-expect-error Standard Levi indices are numeric root indices.
hcFactory(rootdatum('gl', 3), ['0']);
const characterData = new (await import('tschevie')).UnipotentCharacters(rootdatum('gl', 3));
const character: import('tschevie/unipotent').UnipotentCharacter = characterData.characters[0];
const characterDegree: ValuePolynomial = character.degree;
const eigenvalue: import('tschevie/unipotent').RootOfUnity = character.frobeniusEigenvalue;
const parameter: import('tschevie/unipotent').UnipotentCharacterParameter = character.parameter;
if (parameter.kind === 'partition') {
  const partition: import('tschevie/unipotent').PartitionCharacterParameter = parameter;
  const parts: readonly number[] = partition.parts;
  // @ts-expect-error Character parameters are immutable.
  partition.parts.push(1);
} else if (parameter.kind === 'symbol') {
  const symbolParameter: import('tschevie/unipotent').SymbolCharacterParameter = parameter;
  const normalizedSymbol: import('tschevie').ClassicalSymbol = symbolParameter.symbol;
  const constituent: 0 | 1 | undefined = normalizedSymbol.degeneracy;
  // @ts-expect-error Constituent indices are immutable.
  normalizedSymbol.degeneracy = 1;
  // @ts-expect-error Symbol parameters have rows rather than partition parts.
  symbolParameter.parts;
} else if (parameter.kind === 'harishChandra') {
  const induction: import('tschevie').HarishChandraCharacterParameter = parameter;
  const exportedInduction: import('tschevie/unipotent').HarishChandraCharacterParameter = induction;
  const relativeParameter: readonly number[] = exportedInduction.relativeParameter;
  const cuspidalName: string = induction.cuspidalName;
  // @ts-expect-error Relative Weyl-character parameters are immutable.
  induction.relativeParameter.push(1);
  // @ts-expect-error Harish-Chandra parameters carry a relative label rather than symbol rows.
  induction.symbol;
  // @ts-expect-error Harish-Chandra parameters carry a relative label rather than partition parts.
  induction.parts;
} else if (parameter.kind === 'harishChandraBipartition') {
  const bipartitionInduction: import('tschevie').HarishChandraBipartitionCharacterParameter =
    parameter;
  const exportedBipartition: import('tschevie/unipotent').HarishChandraBipartitionCharacterParameter =
    bipartitionInduction;
  const relativeBipartition: import('tschevie').Bipartition = exportedBipartition.relativeParameter;
  const positivePartition: readonly number[] = relativeBipartition[0];
  // @ts-expect-error Both relative partition rows are immutable.
  relativeBipartition[0].push(1);
  // @ts-expect-error The relative bipartition is an immutable ordered pair.
  relativeBipartition[1] = [2];
  // @ts-expect-error A relative bipartition preserves its two rows rather than a flat numeric label.
  const flatRelative: readonly number[] = exportedBipartition.relativeParameter;
} else {
  const productParameter: import('tschevie').ProductCharacterParameter = parameter;
  const factors: readonly import('tschevie').UnipotentCharacterParameter[] =
    productParameter.factors;
  // @ts-expect-error Product parameter factors are immutable.
  factors.push(parameter);
  // @ts-expect-error A product parameter retains separate factor parameters.
  productParameter.parts;
}
const productInput: import('tschevie/rootdata').RootDatumProduct = (
  await import('tschevie')
).directProduct(rootdatum('sl', 2), rootdatum('sl', 2));
const productCatalog: import('tschevie').ProductUnipotentCharacters = (
  await import('tschevie')
).unipotentCharacters(productInput);
const exactProductDegree: import('tschevie').CyclotomicHalfPolynomial =
  productCatalog.characters[0].degree;
const productParameter: import('tschevie').ProductCharacterParameter =
  productCatalog.characters[0].parameter;
const productFactors: readonly import('tschevie/rootdata').RootDatumFactor[] = productInput.factors;
// @ts-expect-error Explicit exact catalog degrees require a checked rational projection.
const rationalProductDegree: ValuePolynomial = exactProductDegree;
// @ts-expect-error Explicit factor lists are immutable.
productFactors.push(rootdatum('sl', 2));

const bcCharacter: import('tschevie').UnipotentCharacter<
  import('tschevie').SymbolCharacterParameter
> = {
  ...character,
  parameter: {
    kind: 'symbol',
    symbol: new (await import('tschevie')).ClassicalSymbol([[0, 1], [1]]),
  },
};
const family: import('tschevie/unipotent').UnipotentCharacterFamily = characterData.families[0];
const hc: import('tschevie/unipotent').UnipotentHarishChandraSeries =
  characterData.harishChandraSeries[0];
const fourier: Rational = family.fourier[0][0];
// @ts-expect-error Fourier blocks are immutable.
family.fourier[0][0] = new Rational(0);
const series: readonly SpringerSeries[] = unipotentClasses(rootdatum('sp', 4), 2).springerSeries;
const center: readonly CentralCharacterValue[] = series[0].centralCharacter;
const covers: readonly (readonly number[])[] = unipotentClasses(
  rootdatum('sp', 4),
  2,
).closureCovers;
// @ts-expect-error Springer metadata is immutable.
series[0].levi.push(0);
const twistedClasses = unipotentClasses(rootdatum('so-', 10), 3);
const retainedCoset: RootDatumCoset | undefined = twistedClasses.coset;
const rationalPairs: readonly (readonly [number, number])[] = twistedClasses.rationalClasses;
const rationalNames: readonly string[] = twistedClasses.rationalClassNames;
const componentAbelian: boolean | undefined = unipotentClasses(rootdatum('spin', 14), 3).classes[0]
  .componentGroupIsAbelian;
const componentFactors: readonly number[] | undefined =
  twistedClasses.classes[0].componentGroupInvariantFactors;
const relativeF: readonly number[] | undefined = twistedClasses.springerSeries[0].relativeFrobenius;
// @ts-expect-error Rational class pairs are immutable.
rationalPairs[0][0] = 1;
const classical = unipotentValues(rootdatum('psp', 6));
const symbol: import('tschevie/unipotent').ClassicalSymbol | undefined = classical.rowSymbols?.[0];
const pair: import('tschevie/unipotent').Bipartition | undefined = greenTable(
  rootdatum('psp', 6),
  3,
).rowBipartitions?.[0];
const D = greenTable(rootdatum('pso', 8), 3);
const degenerateIndex: 0 | 1 | null | undefined = D.rowDegeneracies?.[0];
const degenerateSymbol: 0 | 1 | undefined = unipotentValues(rootdatum('pso', 8)).rowSymbols?.[0]
  .degeneracy;
const periodic = new (await import('tschevie')).ClassicalSymbol([[1], [1]], 1);
// @ts-expect-error The split constituent index is either 0 or 1.
new (await import('tschevie')).ClassicalSymbol([[1], [1]], 2);
const W: Coxeter = new Coxeter('A', 3);
const standardGSpin: RootDatum = rootdatum('gspin', 8);
const twistedGSpin: RootDatumCoset = rootdatum('gspin-', 8);
const gspinValues: SymbolicValueTable = unipotentValues(twistedGSpin);
const G: RootDatum = rootdatum('gl', 3);
const WF: RootDatumCoset = rootdatum('3D4');
const R: Matrix = G.simpleroots;
const rank: number = G.rank;
const roots: readonly number[] = WF.phi;
const q: Rational = G.weights[0][0];
const numericValue: bigint = greenTable(rootdatum('gl', 2), 2).scalar[0][0];
const symbolicValue: ValuePolynomial = unipotentValues(rootdatum('gl', 2)).scalar[0][0];
const exceptionalValue: ValuePolynomial = unipotentValues(rootdatum('G2')).scalar[2][0];
const exactValue: bigint = exceptionalValue.evaluate(7).toBigInt();
const className: string = greenTable(rootdatum('G2')).columnNames[3];
const branch: ValueTableOptions = { qMod3: 2 };
const negative: SymbolicValueTable = greenTable(rootdatum('G2'), branch);
const residue: 1 | 2 | undefined = negative.qMod3;
const negativeValue: bigint = negative.specialize(5).scalar[6][3];
const cyclotomic: Cyclotomic3 = zeta3.div(2).add(new Rational(1, 3));
const lifted: CyclotomicLaurentPolynomial = CyclotomicLaurentPolynomial.of(symbolicValue);
const exact: Cyclotomic3 = lifted.evaluate(3).mul(cyclotomic);
const json: { a: string; b: string } = exact.toJSON();
const p2classes = unipotentClasses(rootdatum('G2'), 2);
const p2generic: SymbolicValueTable = greenTable(p2classes, { qMod3: 2 });
const p2polynomial: ValuePolynomial = unipotentValues(p2classes).scalar[4][6];
const p2value: bigint = unipotentValues(rootdatum('G2'), 2).scalar[4][6];
const p2specialized: bigint = p2generic.specialize(8).scalar[7][6];
const p3classes = unipotentClasses(rootdatum('G2'), 3);
const p3generic: CyclotomicSymbolicValueTable = cyclotomicGreenTable(p3classes);
const p3table: CyclotomicNumericValueTable = cyclotomicUnipotentValues(rootdatum('G2'), 3);
const p3value: Cyclotomic3 = p3table.scalar[8][6];
const p3polynomial: CyclotomicLaurentPolynomial = p3generic.scalar[7][6];
const p3size: bigint = p3table.cardClass[6];
const p3specialized: CyclotomicNumericValueTable = p3generic.specialize(9);
// @ts-expect-error Cyclotomic table values require an explicit checked conversion.
const bigintOnly: bigint = p3value;
// @ts-expect-error Cyclotomic symbolic coefficients are not rational polynomials.
const polynomialOnly: ValuePolynomial = p3polynomial;
// @ts-expect-error Cyclotomic values require an explicit checked rational conversion.
const rationalOnly: Rational = cyclotomic;
// @ts-expect-error G2 symbolic branches must be 1 or 2 modulo 3.
greenTable(rootdatum('G2'), { qMod3: 0 });
cartanmat('B', 3);
// @ts-expect-error The public lattice arrays are immutable.
G.simpleroots[0][0] = 1;
// @ts-expect-error Split data do not masquerade as Frobenius cosets.
const coset: RootDatumCoset = G;

const fullGLCharacter: import('tschevie').DeligneLusztigCharacter = (
  await import('tschevie/unipotent')
).deligneLusztigCharacter(rootdatum('gl', 2), [0]);
const primaryType: import('tschevie').GeneralLinearClassType = [{ degree: 2, partition: [1] }];
const fullGLValue: import('tschevie').LaurentPolynomial = fullGLCharacter.value(primaryType);
const fullGLInfo: import('tschevie/unipotent').GeneralLinearClassInfo =
  fullGLCharacter.classInfo(primaryType);
const fullGLMultiplicity: import('tschevie').RationalLaurentPolynomial =
  fullGLInfo.classMultiplicity;
const fullGLNumeric: import('tschevie').NumericDeligneLusztigCharacter =
  fullGLCharacter.specialize(3);
const fullGLNumericValue: bigint = fullGLNumeric.value(primaryType);
const fullGLNumericInfo: import('tschevie/unipotent').NumericGeneralLinearClassInfo =
  fullGLNumeric.classTypes[0];
// @ts-expect-error Primary types retain immutable Jordan partitions.
fullGLInfo.parameter[0].partition.push(2);
// @ts-expect-error Exact numeric values retain bigint precision.
const fullGLApproximation: number = fullGLNumericValue;
// @ts-expect-error Ordinary Frobenius cosets and paired root data are the supported input boundary.
(await import('tschevie')).deligneLusztigCharacter(rootdatum('2F4'));

const heckeParameter: import('tschevie/hecke').MultivariateLaurentPolynomial = (
  await import('tschevie/hecke')
).MultivariateLaurentPolynomial.variable('x');
const heckeAlgebra: import('tschevie').HeckeAlgebra = new (
  await import('tschevie/hecke')
).HeckeAlgebra(new Coxeter('A', 1), [[heckeParameter, -1]]);
const heckeElement: import('tschevie/hecke').HeckeElement = heckeAlgebra.T([0, 0]);
const heckeCoefficient: import('tschevie').MultivariateLaurentPolynomial = heckeElement.coefficient(
  [0],
);
const heckeCanonical: import('tschevie').CanonicalMultivariatePolynomial =
  heckeCoefficient.toCanonical(['x']);
const heckeValue: Rational = heckeCoefficient.evaluate({ x: 3n });
const heckeTerm: import('tschevie/hecke').HeckeTerm = heckeElement.terms[0];
// @ts-expect-error Standard-basis words are immutable.
heckeTerm.word.push(0);
// @ts-expect-error Exact coefficients retain their polynomial type.
const heckeApproximation: number = heckeCoefficient;
// @ts-expect-error Quadratic parameter roots occur in pairs.
new (await import('tschevie')).HeckeAlgebra(new Coxeter('A', 1), [[1]]);

const klVariable = (await import('tschevie/hecke')).MultivariateLaurentPolynomial.variable('v');
const klOptions: import('tschevie/hecke').KazhdanLusztigOptions = {
  normalization: 'standard',
  variable: 'v',
};
const klMode: import('tschevie').HeckeNormalization = 'normalized';
const klParent = new (await import('tschevie')).HeckeAlgebra(
  new Coxeter('A', 1),
  klVariable.pow(2),
);
const klBasis: import('tschevie').KazhdanLusztigBasis = new (
  await import('tschevie/hecke')
).KazhdanLusztigBasis(klParent, [1], klOptions);
const klElement: import('tschevie/hecke').HeckeElement = klBasis.basis([0]);
const klBar: import('tschevie').HeckeElement = klBasis.bar(klElement);
const klCoefficient: import('tschevie/hecke').MultivariateLaurentPolynomial =
  klBasis.barCoefficient(new Rational(1, 3));
const klWeight: number = klBasis.weight([0]);
// @ts-expect-error Positive weights are a readonly public input, retained immutably.
klBasis.weights.push(2);
// @ts-expect-error The coefficient order and normalization are explicit named options.
new (await import('tschevie')).KazhdanLusztigBasis(klParent, [1], { normalization: 'automatic' });
// @ts-expect-error C-prime elements retain their exact algebra type.
const klApproximation: number = klElement;

const cellOptions: import('tschevie').KazhdanLusztigCellsOptions = { maximumElements: 8 };
const cellData: import('tschevie/hecke').KazhdanLusztigCells = new (
  await import('tschevie')
).KazhdanLusztigCells(klBasis, cellOptions);
const cellSide: import('tschevie').KazhdanLusztigCellSide = 'two-sided';
const actionSide: import('tschevie/hecke').KazhdanLusztigActionSide = 'right';
const cellPart: import('tschevie').KazhdanLusztigCell = cellData.cell(cellSide, []);
const cellPartition: import('tschevie/hecke').KazhdanLusztigCellPartition = cellData.leftCells;
const cellOrder: import('tschevie').KazhdanLusztigPreorder = cellData.cellPreorder(cellSide);
const elementOrder: import('tschevie/hecke').KazhdanLusztigPreorder = cellData.preorder('left');
const cellComparison: boolean = cellData.precedes('left', [0], []);
const cellTerms: readonly import('tschevie').KazhdanLusztigCellTerm[] = cellData.action(
  actionSide,
  0,
  [],
);
const cellCoefficient: import('tschevie').MultivariateLaurentPolynomial = cellTerms[0].coefficient;
// @ts-expect-error Cells retain immutable reduced words.
cellPart[0].push(0);
// @ts-expect-error Preorder matrices are immutable.
cellOrder[0][0] = false;
// @ts-expect-error A simple action has one multiplication side.
cellData.action('two-sided', 0, []);
// @ts-expect-error C-prime coefficients retain their exact Laurent type.
const approximateCellCoefficient: number = cellTerms[0].coefficient;

const heckeCharacters: import('tschevie/hecke').HeckeCharacterTable = (
  await import('tschevie')
).heckeCharacterTable(klParent);
const characterParameters: readonly import('tschevie').HeckeCharacterParameter[] =
  heckeCharacters.rowParameters;
const characterParameter = characterParameters[0];
if (characterParameter.family !== 'A') {
  throw new Error('Expected A parameter');
}
const characterPartition: import('tschevie/hecke').HeckePartitionParameter = characterParameter;
const characterValues: import('tschevie').HeckeCharacterValues = heckeCharacters.values;
const heckeTrace: import('tschevie').MultivariateLaurentPolynomial = heckeCharacters.value(0, 0);
const heckeOrder: bigint = heckeCharacters.order;
// @ts-expect-error Partition labels are immutable.
characterPartition.partition.push(1);
// @ts-expect-error Exact trace matrices are immutable.
characterValues[0][0] = heckeTrace;
// @ts-expect-error Hecke traces are exact polynomials.
const approximateHeckeTrace: number = heckeTrace;

const standardSchurs: import('tschevie/hecke').HeckeSchurElements = (
  await import('tschevie')
).schurElements(klParent);
const rowSchur: import('tschevie').MultivariateLaurentPolynomial = heckeCharacters.schurElement(0);
const alignedSchurs: readonly import('tschevie').MultivariateLaurentPolynomial[] =
  heckeCharacters.schurElements;
// @ts-expect-error Schur vectors are immutable.
standardSchurs.push(rowSchur);
// @ts-expect-error Schur elements retain exact Laurent coefficients.
const approximateSchur: number = rowSchur;
// @ts-expect-error A Schur row uses a zero-based numeric character index.
heckeCharacters.schurElement('111');

const signedHeckeCharacters = (await import('tschevie/hecke')).heckeCharacterTable(
  new (await import('tschevie')).HeckeAlgebra(new (await import('tschevie')).Coxeter('B', 2)),
);
const signedHeckeParameter = signedHeckeCharacters.rowParameters[1];
if (signedHeckeParameter.family !== 'B') {
  throw new Error('Expected B parameter');
}
const heckeBipartition: import('tschevie').HeckeBipartitionParameter = signedHeckeParameter;
const twoHeckePartitions: readonly [readonly number[], readonly number[]] =
  heckeBipartition.bipartition;
// @ts-expect-error Bipartition rows retain immutable numeric parts.
heckeBipartition.bipartition[0].push(2);
// @ts-expect-error The family tag distinguishes partition and bipartition parameters.
const wrongHeckeFamily: import('tschevie/hecke').HeckePartitionParameter = heckeBipartition;

const signedSchurVector: import('tschevie/hecke').HeckeSchurElements =
  signedHeckeCharacters.schurElements;
const signedSchurElement: import('tschevie').MultivariateLaurentPolynomial =
  signedHeckeCharacters.schurElement(1);
// @ts-expect-error The B/C Schur vector retains the same immutable exact type.
signedSchurVector[0] = signedSchurElement;

const g2HeckeOptions: import('tschevie/hecke').HeckeCharacterTableOptions = {
  rootProduct: (await import('tschevie')).MultivariateLaurentPolynomial.variable('q'),
};
const g2HeckeTable = (await import('tschevie')).heckeCharacterTable(
  new (await import('tschevie/hecke')).HeckeAlgebra(new (await import('tschevie')).Coxeter('G', 2)),
  g2HeckeOptions,
);
const g2HeckeRow = g2HeckeTable.rowParameters[0];
if (g2HeckeRow.family !== 'G2' || g2HeckeRow.kind !== 'character') {
  throw new Error('Expected G2 character parameter');
}
const g2HeckeCharacter: import('tschevie/hecke').HeckeG2CharacterParameter = g2HeckeRow;
const g2HeckeDegree: 1 | 2 = g2HeckeCharacter.degree;
const g2HeckePrime: 1 | 2 | undefined = g2HeckeCharacter.index;
const g2HeckeColumn = g2HeckeTable.columnParameters[0];
if (g2HeckeColumn.family !== 'G2' || g2HeckeColumn.kind !== 'class') {
  throw new Error('Expected G2 class parameter');
}
const g2HeckeClass: import('tschevie').HeckeG2ClassParameter = g2HeckeColumn;
const g2HeckeClassOrder: 1 | 2 | 3 | 6 = g2HeckeClass.order;
// @ts-expect-error Exceptional characters retain their immutable degree/b-invariant labels.
g2HeckeCharacter.bInvariant = 3;
// @ts-expect-error Exceptional rows use exceptional labels rather than partitions.
g2HeckeCharacter.partition;
const invalidG2Options: import('tschevie').HeckeCharacterTableOptions = {
  // @ts-expect-error A chosen root product has an exact polynomial or rational type.
  rootProduct: 'sqrt(u*v)',
};

const g2SchurVector: import('tschevie/hecke').HeckeSchurElements = (
  await import('tschevie')
).schurElements(g2HeckeTable.algebra, g2HeckeOptions);
const g2SelectedSchur: import('tschevie').MultivariateLaurentPolynomial =
  g2HeckeTable.schurElement(4);
// @ts-expect-error Exact G2 Schur vectors are immutable.
g2SchurVector[4] = g2SelectedSchur;

const f4HeckeTable = (await import('tschevie/hecke')).heckeCharacterTable(
  new (await import('tschevie')).HeckeAlgebra(new (await import('tschevie')).Coxeter('F', 4)),
);
const f4HeckeRow = f4HeckeTable.rowParameters[0];
if (f4HeckeRow.family !== 'F4' || f4HeckeRow.kind !== 'character') {
  throw new Error('Expected F4 character parameter');
}
const f4HeckeCharacter: import('tschevie/hecke').HeckeF4CharacterParameter = f4HeckeRow;
const f4HeckeDegree: 1 | 2 | 4 | 6 | 8 | 9 | 12 | 16 = f4HeckeCharacter.degree;
const f4HeckeColumn = f4HeckeTable.columnParameters[0];
if (f4HeckeColumn.family !== 'F4' || f4HeckeColumn.kind !== 'class') {
  throw new Error('Expected F4 class parameter');
}
const f4HeckeClass: import('tschevie').HeckeF4ClassParameter = f4HeckeColumn;
const f4HeckeOrder: 1 | 2 | 3 | 4 | 6 | 8 | 12 = f4HeckeClass.order;
// @ts-expect-error Native F4 character labels are immutable.
f4HeckeCharacter.bInvariant = 0;
const invalidF4Character: import('tschevie').HeckeF4CharacterParameter = {
  family: 'F4',
  kind: 'character',
  // @ts-expect-error F4 has no native degree-three character label.
  degree: 3,
  bInvariant: 0,
};

const semisimpleOptions: import('tschevie/rootdata').SemisimpleClassesOptions = {
  maximumPoints: 1000,
};
const semisimpleCatalog: import('tschevie/rootdata').SemisimpleClasses = (
  await import('tschevie')
).semisimpleClasses(rootdatum('pgl', 2), 3, semisimpleOptions);
const semisimpleClass: import('tschevie').SemisimpleClass = semisimpleCatalog.classes[0];
const semisimpleTorus: import('tschevie/rootdata').RationalSemisimpleTorus =
  semisimpleCatalog.tori[0];
const semisimpleOrder: bigint = semisimpleClass.rationalClass.centralizerOrder;
const semisimpleCyclicFactors: readonly bigint[] = semisimpleTorus.invariants;
// @ts-expect-error The complete rational class list is immutable.
semisimpleCatalog.classes.push(semisimpleClass);
// @ts-expect-error Torus Smith factors are exact immutable bigints.
semisimpleTorus.invariants.push(2n);
// @ts-expect-error Ordinary cosets and Ree Frobenius isogenies have distinct input types.
(await import('tschevie/rootdata')).semisimpleClasses(ree, 2);

const mixedDatum = rootdatum('pgl', 4);
const mixedSplitting = (await import('tschevie')).rationalSemisimpleClasses(
  mixedDatum,
  (await import('tschevie')).ss(mixedDatum, [0, new Rational(1, 2), 0]),
  3,
);
const mixed: import('tschevie').MixedClasses = (await import('tschevie')).mixedClasses(
  mixedSplitting,
);
const mixedRow: import('tschevie').MixedUnipotentClass = mixed.connectedClasses[0];
const mixedAction: import('tschevie').MixedComponentAction = mixed.componentActions[0];
const mixedClass: import('tschevie').MixedClass = mixed.classes[0];
const mixedStabilizer: bigint = mixedClass.componentStabilizerOrder;
const rootedClasses: import('tschevie/unipotent').RootedTypeAClassParameters | undefined =
  mixed.unipotentClasses.typeAClassParameters;
// @ts-expect-error Mixed-class component orbits are immutable.
mixedClass.members.push(mixedRow);
// @ts-expect-error Rational component permutations are immutable.
mixedAction.permutation[0] = 1;
// @ts-expect-error Select a rational record or numeric index, not its printed label.
(await import('tschevie')).mixedClasses(mixedSplitting, '[]');
if (rootedClasses !== undefined && rootedClasses[0].length !== 0) {
  const rooted: import('tschevie').TypeAClassParameter = rootedClasses[0][0];
  // @ts-expect-error Embedded simple-root indices are immutable.
  rooted.rootIndices.push(0);
}

const torusMatchingOptions: import('tschevie/rootdata').SemisimpleTorusIntersectionOptions = {
  maximumPoints: 100,
  maximumElements: 100,
};
const matchedTorus = (await import('tschevie/rootdata')).subspets(mixedDatum, [], [0]);
const torusIntersection: import('tschevie/rootdata').SemisimpleTorusIntersection = (
  await import('tschevie')
).semisimpleTorusIntersection(mixedSplitting, matchedTorus, 0, torusMatchingOptions);
const matchedPoint: import('tschevie').SemisimpleTorusPoint = torusIntersection.points[0];
const torusTransport: import('tschevie/rootdata').SemisimpleTorusTransport =
  matchedPoint.transports[0];
const torusOrder: bigint = torusIntersection.torusOrder;
const connectedTorus: import('tschevie').RootDatumSubcoset = torusTransport.centralizerTorus;
// @ts-expect-error Matching points are immutable.
torusIntersection.points.push(matchedPoint);
// @ts-expect-error Each actual component transport has immutable words.
torusTransport.relativeWord.push(0);
// @ts-expect-error Transports are individual records, rather than a multiplicity-only result.
matchedPoint.multiplicity;
const plainTorusCoset = new (await import('tschevie')).RootDatumCoset(mixedDatum);
const matchSemisimpleTorus = (await import('tschevie')).semisimpleTorusIntersection;
// @ts-expect-error A torus needs its explicit ambient subcoset embedding.
matchSemisimpleTorus(mixedSplitting, plainTorusCoset);

{
  const mixedAPI = await import('tschevie');
  const mixedG = rootdatum('pgl', 4);
  const mixedSplitting = mixedAPI.rationalSemisimpleClasses(
    mixedG,
    mixedAPI.ss(mixedG, [0, new Rational(1, 2), 0]),
    3,
  );
  const mixedCatalog = mixedAPI.mixedClasses(mixedSplitting);
  const mixedTorus = mixedAPI.subspets(mixedG, [], [0]);
  const mixedOptions: import('tschevie/unipotent').DeligneLusztigMixedOptions = {
    character: [0n, 1n, 0n],
    maximumPoints: 16,
  };
  const mixedValue: import('tschevie').DeligneLusztigMixedValue = mixedAPI.deligneLusztigMixedValue(
    mixedCatalog,
    mixedTorus,
    1,
    mixedOptions,
  );
  const mixedScalar: import('tschevie').CyclotomicNumber = mixedValue.value;
  const mixedTerm: import('tschevie/unipotent').DeligneLusztigMixedTerm = mixedValue.terms[0];
  const mixedGreenPolynomial: import('tschevie').CyclotomicHalfPolynomial = mixedTerm.green;
  const mixedTheta: import('tschevie').CyclotomicNumber = mixedTerm.theta;
  const mixedWeight: Rational = mixedTerm.weight;
  // @ts-expect-error Class values retain exact cyclotomic scalars.
  const mixedApproximation: number = mixedScalar;
  // @ts-expect-error Individual transports and terms are immutable.
  mixedValue.terms.push(mixedTerm);
  // @ts-expect-error Torus characters are integral lattice rows, not callbacks.
  mixedAPI.deligneLusztigMixedValue(mixedCatalog, mixedTorus, 0, { character: () => 1 });
  // @ts-expect-error The torus must retain an explicit ambient embedding.
  mixedAPI.deligneLusztigMixedValue(mixedCatalog, mixedAPI.spets(mixedTorus.W));
}

const symplecticCatalog: import('tschevie').SymplecticClassCatalog = (
  await import('tschevie/unipotent')
).symplecticClassTypes(rootdatum('sp', 4));
const symplecticProfile: import('tschevie').SymplecticClassProfile = {
  primary: [{ degree: 1, sign: -1, partition: [1, 1] }],
  selfDual: [],
};
const symplecticInfo: import('tschevie/unipotent').SymplecticClassInfo =
  symplecticCatalog.classInfo(symplecticProfile);
const symbolicPrimaryParameter: import('tschevie').SymplecticSemisimpleCycleParameter =
  symplecticInfo.parameter;
const primaryMultiplicity: import('tschevie').RationalLaurentPolynomial =
  symplecticInfo.classMultiplicity;
const symplecticCount: bigint = symplecticCatalog.classCount(3);
// @ts-expect-error The class catalog retains immutable Jordan partitions.
symplecticInfo.profile.primary[0].partition.push(2);
// @ts-expect-error Conditional class counts retain bigint precision.
const approximateClassCount: number = symplecticCount;
// @ts-expect-error Splitting signs are exactly +1 or -1.
symplecticCatalog.orbitCount(2, 0);

const evenCatalogAPI = await import('tschevie/unipotent');
const evenSymplecticCatalog = evenCatalogAPI.symplecticClassTypes(rootdatum('csp', 4), {
  characteristic: 2,
});
const evenSymplecticProfile: import('tschevie').SymplecticClassProfile = {
  primary: [],
  selfDual: [{ root: 'unique', rank: 2, unipotentLabel: '4(11)' }],
};
const evenSymplecticParameter: import('tschevie').SymplecticSemisimpleCycleParameter =
  evenSymplecticCatalog.classInfo(evenSymplecticProfile).parameter;
const catalogCharacteristic: 0 | 2 = evenSymplecticCatalog.characteristic;
// @ts-expect-error Catalogs select exactly the odd or characteristic-two branch.
evenCatalogAPI.symplecticClassTypes(rootdatum('sp', 4), { characteristic: 3 });

const torusCharacterFormula = deligneLusztigExpression(
  rootdatum('gl', 6),
  [0, 1, 2, 3, 4],
  [{ eigenvalue: 'a', degree: 2, partition: [2, 1] }],
);
const torusCharacterParameters: readonly import('tschevie/unipotent').CyclicTorusCharacterParameter[] =
  (await import('tschevie/unipotent')).cyclicTorusCharacterParameters(torusCharacterFormula, ['r']);
const rootTorusParameters: readonly import('tschevie').CyclicTorusCharacterParameter[] =
  torusCharacterParameters;
const torusCharacterModulus: import('tschevie').LaurentPolynomial = rootTorusParameters[0].modulus;
const torusCharacterCoordinate: number = rootTorusParameters[0].coordinate;
// @ts-expect-error Select parameters from an expression's certified cycle chart.
(await import('tschevie')).cyclicTorusCharacterParameters(rootdatum('gl', 6), ['r']);

const fullUnitaryCyclic = (await import('tschevie'))
  .unitaryClassTypes(rootdatum('u', 5))
  .expression([1], {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
  });
const unitaryCyclicParameters: readonly import('tschevie').CyclicTorusCharacterParameter[] = (
  await import('tschevie/unipotent')
).cyclicTorusCharacterParameters(fullUnitaryCyclic, ['r', 's']);
const directUnitaryCyclic = deligneLusztigExpression(
  rootdatum('u', 5),
  [1],
  fullUnitaryCyclic.parameter,
);
const directUnitaryParameters: readonly import('tschevie/unipotent').CyclicTorusCharacterParameter[] =
  (await import('tschevie')).cyclicTorusCharacterParameters(directUnitaryCyclic);
const coupledUnitaryCyclic = (await import('tschevie'))
  .specialUnitaryClassTypes(rootdatum('su', 5))
  .expression([1], fullUnitaryCyclic.classInfo.profile);
// @ts-expect-error Determinant-kernel charts have coupled character lattices.
(await import('tschevie')).cyclicTorusCharacterParameters(coupledUnitaryCyclic);

const symplecticCharacterAPI = await import('tschevie');
const splitSymplecticCyclic = deligneLusztigExpression(rootdatum('sp', 6), [2, 1, 0, 1], {
  kind: 'symplectic',
  stratum: 'regular-cycles',
  cycles: [
    {
      length: 1,
      sign: 1,
      element: symplecticCharacterAPI.symbolicElement('a', { fieldDegree: 1 }),
    },
    {
      length: 2,
      sign: -1,
      element: symplecticCharacterAPI.symbolicElement('b', {
        fieldDegree: 4,
        norm: symplecticCharacterAPI.symbolicConstant(1),
        normToDegree: 2,
      }),
    },
  ],
});
const symplecticCyclicParameters: readonly import('tschevie/unipotent').CyclicTorusCharacterParameter[] =
  (await import('tschevie/unipotent')).cyclicTorusCharacterParameters(splitSymplecticCyclic, [
    'r',
    's',
  ]);
const negativeCycleModulus: import('tschevie').LaurentPolynomial =
  symplecticCyclicParameters[1].modulus;

const gspCharacterAPI = await import('tschevie/unipotent');
const gspMultiplier = symplecticCharacterAPI.symbolicElement('mu', { fieldDegree: 1 });
const gspCharacterFormula: import('tschevie').TorusCharacterExpression = deligneLusztigExpression(
  rootdatum('csp', 2),
  [0],
  {
    kind: 'symplectic',
    stratum: 'regular-cycles',
    multiplier: gspMultiplier,
    cycles: [
      {
        length: 1,
        sign: -1,
        element: symplecticCharacterAPI.symbolicElement('a', {
          fieldDegree: 2,
          norm: gspMultiplier,
        }),
      },
    ],
  },
);
const gspPresentation: import('tschevie').TorusCharacterPresentation =
  gspCharacterAPI.torusCharacterPresentation(gspCharacterFormula, ['r', 'm']);
const gspGenerators: readonly import('tschevie/unipotent').TorusCharacterGenerator[] =
  gspPresentation.generators;
const gspRelationCoefficients: readonly (readonly import('tschevie').LaurentPolynomial[])[] =
  gspPresentation.relations;
const gspFiniteCharacters: import('tschevie/unipotent').FiniteTorusCharacterPresentation =
  gspPresentation.specialize(3);
const gspArgumentExponents: readonly bigint[] = gspFiniteCharacters.argumentExponents([1n, 0n]);
const gspAmbientCharacter: readonly bigint[] = gspFiniteCharacters.ambientCharacter([1n, 0n]);
const determinantPresentationInput: import('tschevie').TorusCharacterPresentationInput =
  coupledUnitaryCyclic;
const determinantPresentation: import('tschevie/unipotent').TorusCharacterPresentation =
  gspCharacterAPI.torusCharacterPresentation(determinantPresentationInput);
const determinantCharacterRelation: readonly import('tschevie').LaurentPolynomial[] | undefined =
  determinantPresentation.determinantRelation;

const scalarThreeProfile = {
  primary: Array.from({ length: 3 }, () => ({ degree: 1, partition: [1] })),
  scalarOrder: 3,
};
const symbolicFieldCount: import('tschevie/unipotent').ProjectiveLinearCount =
  projectiveLinearClassTypes(rootdatum('pgl', 3)).classInfo(scalarThreeProfile).classMultiplicity;
const fieldDivisibilitySign: 1 | -1 = symbolicFieldCount.divisibilitySign;
const fieldConditionOrders: readonly number[] = symbolicFieldCount.terms.map((term) => term.order);
// @ts-expect-error The exposed condition sign is exactly +1 or -1.
const unsupportedFieldSign: 2 = symbolicFieldCount.divisibilitySign;

const oddSOCharacterAPI = await import('tschevie');
const oddSOMixedCharacterExpression = oddSOCharacterAPI
  .oddOrthogonalClassTypes(rootdatum('so', 7), { scope: 'all' })
  .expression([1, 0, 1, 2, 1, 0, 1, 2], {
    primary: [{ degree: 1, sign: -1, partition: [2] }],
    plusOne: { rank: 1, unipotentLabel: '11' },
  });
const oddSOCyclicParameters: readonly import('tschevie/unipotent').CyclicTorusCharacterParameter[] =
  (await import('tschevie/unipotent')).cyclicTorusCharacterParameters(
    oddSOMixedCharacterExpression,
  );
const oddSOPresentation: import('tschevie').TorusCharacterPresentation =
  oddSOCharacterAPI.torusCharacterPresentation(oddSOMixedCharacterExpression);

const evenSOCharacterAPI = await import('tschevie');
const evenSOCharacterCatalog = evenSOCharacterAPI.evenOrthogonalClassTypes(rootdatum('so-', 4));
const evenSOCharacterInfo = evenSOCharacterCatalog.classInfo({
  primary: [{ degree: 2, sign: -1 }],
  plusOne: 'absent',
  minusOne: 'absent',
  orientation: 'even',
});
const evenSOCharacterExpression = evenSOCharacterAPI.deligneLusztigExpression(
  rootdatum('so-', 4),
  [0],
  evenSOCharacterInfo.parameter,
);
const evenSOCyclicParameters: readonly import('tschevie/unipotent').CyclicTorusCharacterParameter[] =
  (await import('tschevie/unipotent')).cyclicTorusCharacterParameters(evenSOCharacterExpression);
const evenSOMixedCharacterExpression = evenSOCharacterAPI
  .evenOrthogonalClassTypes(rootdatum('so-', 6), { scope: 'all' })
  .expression([2], {
    primary: [{ degree: 1, sign: -1, partition: [1] }],
    minusOne: { rank: 2, form: 'split', unipotentLabel: '11,2' },
  });
const evenSOCharacterPresentation: import('tschevie').TorusCharacterPresentation =
  evenSOCharacterAPI.torusCharacterPresentation(evenSOMixedCharacterExpression);

const projectiveCharacterAPI = await import('tschevie');
const projectiveCharacterFormulas = [
  projectiveCharacterAPI.projectiveLinearClassTypes(rootdatum('pgl', 5)).expression([0, 2, 3], {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
    scalarOrder: 1,
  }),
  projectiveCharacterAPI.projectiveUnitaryClassTypes(rootdatum('psu', 5)).expression([1], {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
    scalarOrder: 1,
  }),
];
for (const formula of projectiveCharacterFormulas) {
  const input: import('tschevie/unipotent').TorusCharacterPresentationInput = formula;
  const presentation = projectiveCharacterAPI.torusCharacterPresentation(input);
  const scalar: import('tschevie').ScalarTorusCharacterPullback | undefined =
    presentation.scalarPullback;
  if (scalar !== undefined) {
    const sameScalar: import('tschevie/unipotent').ScalarTorusCharacterPullback = scalar;
    const scalarOrder: import('tschevie').LaurentPolynomial = sameScalar.scalarModulus;
    const coveringWeights: Matrix = sameScalar.weights;
    const coveringFrobenius: Matrix = sameScalar.frobenius;
    const pulledCharacter: readonly bigint[] = sameScalar.character([1n, 0n, 0n, 0n]);
    // @ts-expect-error Character exponents are exact integers, not identifiers.
    sameScalar.character(['r']);
  }
  // @ts-expect-error Projective charts retain coupled relations rather than independent cyclic residues.
  projectiveCharacterAPI.cyclicTorusCharacterParameters(formula);
}

const pgspAPI = await import('tschevie/unipotent');
const pgspCatalog: import('tschevie').ProjectiveSymplecticClassCatalog =
  pgspAPI.projectiveSymplecticClassTypes(rootdatum('psp', 6));
const pgspProfile: import('tschevie').ProjectiveSymplecticClassProfile = {
  primary: [
    { degree: 2, sign: 1 },
    { degree: 1, sign: -1 },
  ],
  multiplierSquareClass: 'square',
  scalarOrder: 2,
};
const pgspInfo: import('tschevie/unipotent').ProjectiveSymplecticClassInfo =
  pgspCatalog.classInfo(pgspProfile);
const pgspCount: import('tschevie').ProjectiveSymplecticCount = pgspInfo.classMultiplicity;
const pgspBranches: readonly import('tschevie').ProjectiveSymplecticCountBranch[] =
  pgspCount.branches;
const pgspLift: import('tschevie').SymplecticSemisimpleCycleParameter = pgspInfo.lift.parameter;
const pgspOptions: import('tschevie').ProjectiveSymplecticSpecialization = {
  fieldSize: 3,
  eigenvalues: { mu: new Rational(0), x1: new Rational(1, 4), x2: new Rational(1, 8) },
};
const pgspRepresentative: import('tschevie').ProjectiveSymplecticRepresentative =
  pgspInfo.rationalRepresentative(pgspOptions);
const pgspEmbedding: Matrix = pgspCatalog.coveringWeights;
// @ts-expect-error The scalar stabilizer preserves the multiplier, so its order is 1 or 2.
pgspCatalog.classInfo({ ...pgspProfile, scalarOrder: 4 });
// @ts-expect-error The class-side catalog keeps its covering GSp parameter explicit.
pgspAPI.deligneLusztigExpression(pgspCatalog.group, [], pgspInfo);

const pgspJordanOptions: import('tschevie').ProjectiveSymplecticJordanCatalogOptions = {
  scope: 'all',
};
const pgspJordanCatalog: import('tschevie').ProjectiveSymplecticJordanCatalog =
  pgspAPI.projectiveSymplecticClassTypes(rootdatum('psp', 8), pgspJordanOptions);
const pgspJordanProfile: import('tschevie').ProjectiveSymplecticJordanProfile = {
  primary: [],
  selfDual: [
    { root: 'plus', rank: 2, unipotentLabel: '22(11)' },
    { root: 'minus', rank: 2, unipotentLabel: '22(2)' },
  ],
  multiplierSquareClass: 'square',
  scalarOrder: 1,
};
const pgspJordanInfo: import('tschevie/unipotent').ProjectiveSymplecticJordanInfo =
  pgspJordanCatalog.classInfo(pgspJordanProfile);
const pgspScalarAction: import('tschevie').ProjectiveSymplecticJordanScalarAction =
  pgspJordanInfo.rationalScalarAction;
const pgspJordanParameter: import('tschevie').SymplecticSemisimpleCycleParameter =
  pgspJordanInfo.lift.parameter;
const pgspJordanEntries: Iterable<import('tschevie').NumericProjectiveSymplecticJordanInfo> =
  pgspJordanCatalog.specialize(3);
const pgspAllDefaultOptions = new pgspAPI.ProjectiveSymplecticJordanCatalog(rootdatum('psp', 4));
// @ts-expect-error A full Jordan profile requires its rooted self-dual label tuple.
pgspJordanCatalog.classInfo(pgspProfile);
// @ts-expect-error The mixed catalog is class metadata, not a projective symbolic formula adapter.
pgspAPI.deligneLusztigExpression(pgspJordanCatalog.group, [], pgspJordanInfo);

const pgspFormula: import('tschevie').ProjectiveSymplecticExpression = pgspCatalog.expression(
  [0, 2],
  pgspProfile,
);
const pgspParameter: import('tschevie/unipotent').ProjectiveSymplecticParameter =
  pgspInfo.parameter;
const pgspDirectFormula: import('tschevie').ProjectiveSymplecticExpression =
  pgspAPI.deligneLusztigExpression(pgspCatalog.group, [0, 2], pgspParameter);
const pgspCharacterPresentation: import('tschevie').TorusCharacterPresentation =
  pgspAPI.torusCharacterPresentation(pgspFormula);
const pgspSpecializedFormula: import('tschevie').SpecializedProjectiveExpression =
  pgspFormula.specialize({ ...pgspOptions, character: [1, 0, 0] });
const pgspMixedFormula: import('tschevie').ProjectiveSymplecticJordanExpression =
  pgspJordanCatalog.expression([], pgspJordanProfile);
const pgspMixedParameter: import('tschevie/unipotent').ProjectiveSymplecticJordanParameter =
  pgspJordanInfo.parameter;
const pgspMixedDirect: import('tschevie').ProjectiveSymplecticJordanExpression =
  pgspAPI.deligneLusztigExpression(pgspJordanCatalog.group, [], pgspMixedParameter);
const pgspMarkedMixed: import('tschevie').ProjectiveSymplecticJordanRepresentative =
  pgspJordanInfo.rationalRepresentative({ fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } });
const pgspMarkedImage: import('tschevie/unipotent').ProjectiveSymplecticJordanScalarStabilizer =
  pgspMarkedMixed.scalarStabilizer;
const pgspMarkedValues: Readonly<Record<string, import('tschevie').Rational>> =
  pgspMarkedMixed.eigenvalues;
const pgspMarkedFormula = pgspAPI.deligneLusztigExpression(
  pgspMarkedMixed.group,
  [],
  pgspMarkedMixed.parameter,
);
pgspMarkedFormula.specialize({
  fieldSize: pgspMarkedMixed.fieldSize,
  eigenvalues: pgspMarkedValues,
});
// @ts-expect-error The rational mixed scalar image is separate from the semisimple geometric component group.
pgspMarkedImage.geometricOrder;
const pgspMixedCharacters: import('tschevie').TorusCharacterPresentation =
  pgspAPI.torusCharacterPresentation(pgspMixedFormula);
const pgspMixedGenerators: readonly import('tschevie/unipotent').TorusCharacterGenerator[] =
  pgspMixedCharacters.generators;
const pgspMixedDomain: readonly (readonly import('tschevie').LaurentPolynomial[])[] =
  pgspMixedCharacters.relations;
const pgspMarkedPullback: Matrix = pgspMarkedFormula.coveringWeights;
const pgspMarkedFinite: import('tschevie/unipotent').FiniteTorusCharacterPresentation = pgspAPI
  .torusCharacterPresentation(pgspMarkedFormula)
  .specialize(pgspMarkedMixed.fieldSize);
const pgspMarkedCharacter: readonly bigint[] = pgspMarkedFinite.argumentExponents([0n, 1n, 0n, 0n]);
pgspMarkedFormula.specialize({
  fieldSize: pgspMarkedMixed.fieldSize,
  eigenvalues: pgspMarkedValues,
  character: pgspMarkedCharacter,
});
// @ts-expect-error A mixed class keeps its distinct marked-lift and profile shape.
const mixedAsRegularPGSp: import('tschevie').ProjectiveSymplecticParameter = pgspMixedParameter;
// @ts-expect-error A projective regular parameter retains its multiplier square class.
const missingPGSpBranch: import('tschevie').ProjectiveSymplecticParameter = {
  kind: 'projective-symplectic',
  cycles: [],
  multiplier: pgspParameter.multiplier,
  scalarOrder: 1,
  characteristic: 0,
};
const mixedPGSpCycle: import('tschevie').ProjectiveSymplecticParameter = {
  ...pgspParameter,
  cycles: [
    {
      length: 1,
      sign: 1,
      element: pgspParameter.multiplier,
      // @ts-expect-error Regular projective cycles have no unipotent partition selection.
      unipotentPartition: [2],
    },
  ],
};

const goOuterAPI = await import('tschevie');
const goOuterMu = goOuterAPI.symbolicElement('go_mu', { fieldDegree: 1 });
const goOuterRoot = goOuterAPI.symbolicElement('go_c', { fieldDegree: 2 });
const unipotentGOCharacter: import('tschevie/unipotent').GOUnipotentCharacter = {
  row: 'unipotent',
  characterIndex: 56,
  extension: 1,
  multiplierCharacter: 'omega',
};
const unipotentGOClass: import('tschevie').GONonsquareOuterClass = {
  multiplier: goOuterMu,
  scalarRoot: goOuterRoot,
  cycles: [],
  exchanged: { rank: 4, unipotentLabel: '531(11,11)' },
};
const unipotentGO: import('tschevie').GONonsquareOuterCharacterExpression<
  import('tschevie').GOUnipotentCharacter
> = goOuterAPI.goNonsquareOuterCharacterExpression(
  rootdatum('so', 18),
  unipotentGOCharacter,
  unipotentGOClass,
  100_000,
);
const unipotentGODegree: import('tschevie').ValuePolynomial = unipotentGO.degree;
const unipotentGOIndex: number = unipotentGO.character.characterIndex;
const unipotentPGO: import('tschevie').ProjectiveOrthogonalOuterCharacterExpression<
  import('tschevie').GOUnipotentCharacter
> = new goOuterAPI.ProjectiveOrthogonalOuterCharacterExpression(
  rootdatum('pso', 18),
  unipotentGOCharacter,
  unipotentGOClass,
  100_000,
);
const unipotentPGODegree: import('tschevie').GOOuterCharacterDegree<
  import('tschevie').GOUnipotentCharacter
> = unipotentPGO.degree;
const canonicalGO = goOuterAPI.goNonsquareOuterCharacterExpression(
  rootdatum('so', 18),
  { row: 'trivial', extension: 1, multiplierCharacter: 'omega' },
  unipotentGOClass,
);
const integralCanonicalGODegree: import('tschevie').LaurentPolynomial = canonicalGO.degree;
const canonicalPGO = goOuterAPI.projectiveOrthogonalOuterCharacterExpression(
  rootdatum('pso', 18),
  { row: 'steinberg', extension: 1, multiplierCharacter: 'omega' },
  unipotentGOClass,
);
const integralCanonicalPGODegree: import('tschevie').LaurentPolynomial = canonicalPGO.degree;
const completeGORow: import('tschevie').GOOuterCharacter = unipotentGOCharacter;
goOuterAPI.goNonsquareOuterCharacterExpression(
  rootdatum('so', 18),
  // @ts-expect-error The general unipotent selector requires a native row index.
  {
    row: 'unipotent',
    extension: 1,
    multiplierCharacter: 'omega',
  },
  unipotentGOClass,
);
// @ts-expect-error A general unipotent degree can have rational coefficients.
const unipotentDegreeAsIntegral: import('tschevie').LaurentPolynomial = unipotentGO.degree;

const ordinaryGOCharacter: import('tschevie/unipotent').GOOrdinaryCharacter = {
  row: 'ordinary',
  connected: {
    orthogonal: { factors: [], residual: { rank: 9, characterIndex: 56 } },
    extension: -1,
    multiplierCharacter: 'omega',
  },
  extension: 1,
};
const fullGOClass: import('tschevie').GOClass = { kind: 'nonsquare-outer', ...unipotentGOClass };
const nonsquareInput: import('tschevie/unipotent').GONonsquareClassInput = {
  multiplier: goOuterMu,
  scalarRoot: goOuterRoot,
  cycles: [],
  returnLabel: '531(11,11)',
};
const inferredGOClass: import('tschevie').GONonsquareClass = goOuterAPI.goNonsquareClass(
  rootdatum('so', 18),
  nonsquareInput,
);
const inferredGOParameter: import('tschevie').GOClass = inferredGOClass;
if (inferredGOClass.kind === 'connected') {
  const proper: import('tschevie').GSONonsquareClass = inferredGOClass.class;
} else {
  const improper: import('tschevie').GONonsquareOuterClass = inferredGOClass;
  // @ts-expect-error An improper nonsquare class has no GSO orientation.
  inferredGOClass.orientation;
}
const goVector = rootdatum('so', 18);
const goCatalog: import('tschevie').GOClassCatalog = goOuterAPI.goClassTypes(goVector, {
  determinantSign: -1,
  multiplierSquareClass: 'square',
});
const goProfile: import('tschevie/unipotent').GOClassProfile = {
  kind: 'square-outer',
  scalarOrder: 1,
  primary: [],
  plusOne: { rank: 8 },
  minusOne: { rank: 0 },
};
const goFamily: import('tschevie').GOClassInfo = goCatalog.classInfo(goProfile);
const goMark: import('tschevie').GOClassMark = goFamily.rationalMarks[0];
if (goMark.kind === 'square-outer') {
  const discriminant: 1 | -1 = goMark.minusDiscriminant;
  // @ts-expect-error Odd eigenspaces carry no even Witt form.
  goMark.plusOne.form;
}
const pgoCatalog = goOuterAPI.pgoClassTypes(rootdatum('pso', 18));
const pgoCount: import('tschevie').TraceClassCount = pgoCatalog.classCountFormula;
const pgoParameter: import('tschevie').GOClass = pgoCatalog.classInfo(goProfile).parameter;
const goNumeric: Iterable<import('tschevie').NumericGOClassInfo> = goCatalog.specialize(3);
// @ts-expect-error A nonsquare return takes one quadratic label.
goCatalog.classInfo({ kind: 'nonsquare', scalarOrder: 2, primary: [], minusOne: { rank: 1 } });
// @ts-expect-error The scalar order is required even for a single trace stratum.
goCatalog.classInfo({ kind: 'square', primary: [] });
const goSquareOuter: import('tschevie/unipotent').GOSquareClassInput<
  import('tschevie').OddFieldOrthogonalOuterClass
> = {
  scalarRoot: goOuterMu,
  orthogonal: {
    kind: 'odd-field',
    cycles: [],
    plusOne: { rank: 8 },
    minusOne: { rank: 0 },
    minusDiscriminant: -1,
  },
};
const squareImproper = goOuterAPI.goSquareClass(goVector, goSquareOuter);
const squareImproperMark: 1 | -1 = squareImproper.orthogonal.minusDiscriminant;
// @ts-expect-error An odd-field outer isometry has no connected GSO lift.
squareImproper.class;
const goRegular: import('tschevie').EvenOrthogonalRegularCycleParameter = goOuterAPI
  .evenOrthogonalClassTypes(goVector)
  .classInfo({
    primary: [{ degree: 9, sign: 1 }],
    plusOne: 'absent',
    minusOne: 'absent',
    orientation: 'odd',
  }).parameter;
const squareProper = goOuterAPI.goClass(goVector, { scalarRoot: goOuterMu, orthogonal: goRegular });
const squareRegular: import('tschevie').GOSquareClass = squareProper;
const properSO: import('tschevie').EvenOrthogonalRegularCycleParameter =
  squareProper.class.orthogonal;
const properGSO: import('tschevie').GSOSquareClass = squareProper.class;
const goInputs: readonly import('tschevie').GOClassInput[] = [goSquareOuter, nonsquareInput];
const allGOClasses: readonly import('tschevie/unipotent').GOClass[] = goInputs.map((data) =>
  goOuterAPI.goClass(goVector, data),
);
// @ts-expect-error A square multiplier needs a marked rational scalar root.
goOuterAPI.goSquareClass(goVector, { multiplier: goOuterMu, orthogonal: goRegular });
const fullGOLabel: import('tschevie').GOCharacter = ordinaryGOCharacter;
const fullGO: import('tschevie/unipotent').GOCharacterExpression = goOuterAPI.goCharacterExpression(
  rootdatum('so', 18),
  fullGOLabel,
  fullGOClass,
);
const fullPGO: import('tschevie').PGOCharacterExpression = goOuterAPI.pgoCharacterExpression(
  rootdatum('pso', 18),
  fullGOLabel,
  fullGOClass,
);
const ordinaryOuter: import('tschevie').GONonsquareOuterCharacterExpression<
  import('tschevie').GOOrdinaryCharacter
> = goOuterAPI.goNonsquareOuterCharacterExpression(
  rootdatum('so', 18),
  ordinaryGOCharacter,
  unipotentGOClass,
);
const connectedChoice: import('tschevie').GSOCharacter = ordinaryOuter.character.connected;
const fullPGODegree: import('tschevie').ValuePolynomial = fullPGO.lift.degree;
const ordinaryChoices: import('tschevie/unipotent').GOCharacterParameters =
  goOuterAPI.goCharacterParameters(rootdatum('so', 18), connectedChoice.orthogonal, 'omega');
const graphChoice: import('tschevie').GOGraphAction = ordinaryChoices.graphAction;
const projectedChoices: readonly import('tschevie').PGOCharacterParameter[] =
  ordinaryChoices.projectiveCharacters(3n, []);
for (const choice of projectedChoices) {
  goOuterAPI
    .pgoCharacterExpression(rootdatum('pso', 18), choice.character, fullGOClass)
    .specialize({ fieldSize: 3, eigenvalues: {}, character: choice.exponents });
}
// @ts-expect-error A determinant residue is an integral coordinate.
ordinaryChoices.projectiveCharacters(3, ['k']);

// @ts-expect-error A graph-invariant ordinary extension requires a connected label.
const missingGOConnected: import('tschevie').GOOrdinaryCharacter = {
  row: 'ordinary',
  extension: 1,
};
const inducedGOExtension: import('tschevie').GOOrdinaryCharacter = {
  ...ordinaryGOCharacter,
  // @ts-expect-error An induced graph pair has no ordered extension sign.
  extension: 'induced',
};

const quadraticLabel: import('tschevie').QuadraticSpinParameter = {
  dimension: 9,
  multiplier: new Rational(1, 2),
  symbol: [[0, 2], [1]],
  blocks: [],
};
const quadratic: import('tschevie/unipotent').QuadraticSpinCharacter = quadraticSpinCharacter(
  3n,
  quadraticLabel,
);
const quadraticDifference: import('tschevie').SpinWeylDifference = quadratic;
const quadraticPoint: import('tschevie').DominoSpinClass = {
  primary: [{ eigenvalue: 1, partition: [2, 2, 2, 2, 1], signs: [1] }],
  spinor: 1,
  lift: 1,
  complete: () => ({ spinor: 1 }),
};
const quadraticTrace: import('tschevie/unipotent').DominoSpinTrace =
  quadraticDifference.trace(quadraticPoint);
const quadraticPair: readonly [typeof signedColumn, typeof signedColumn] = quadratic.values(
  quadraticPoint,
  '22221',
);
void quadraticPair;
void quadraticTrace;
void quadratic.bipartition;
// @ts-expect-error Both rows of the beta set are required.
quadraticSpinCharacter(3, { ...quadraticLabel, symbol: [[1]] });
quadraticSpinCharacter(3, {
  ...quadraticLabel,
  // @ts-expect-error Symplectic return and self-opposite slot cannot be combined here.
  exceptional: { phase: new Rational(0), partition: [2] },
});
const cuspidalLabel: import('tschevie/unipotent').CuspidalSpinParameter = {
  height: 2,
  multiplier: new Rational(1, 8),
  referenceLift: -1,
};
const cuspidalPair: import('tschevie').CuspidalSpinCharacter = cuspidalSpinCharacter(
  9n,
  cuspidalLabel,
);
const volume: import('tschevie').QuadraticSpinReference = cuspidalPair.reference;
const cuspidalPoint: import('tschevie').CuspidalSpinPoint = { ...volume, spinor: -1 };
const cuspidalTrace: import('tschevie').CuspidalSpinTrace = cuspidalPair.trace(cuspidalPoint);
const support: readonly import('tschevie/unipotent').CuspidalSpinTerm[] = cuspidalTrace.terms;
void support;
void cuspidalPair.values(volume);
// @ts-expect-error A vector lift alone does not specify a transporter.
cuspidalPair.trace({ primary: volume.primary, lift: 1 });
// @ts-expect-error The cuspidal return has no further slots.
cuspidalSpinCharacter(9, { ...cuspidalLabel, blocks: [] });

const spinCycles: readonly import('tschevie/unipotent').QuadraticSpinCycle[] = [
  { length: 1, sign: -1 },
];
const images: readonly import('tschevie').QuadraticSpinMultiplicity[] = quadraticSpinInduction(
  cuspidalPair.symbol.rows,
  spinCycles,
);
const seriesParameter: import('tschevie').QuadraticSpinSeriesParameter = {
  symbol: images[0].symbol.rows,
  multiplier: new Rational(1, 8),
};
const higherSeries: import('tschevie/unipotent').QuadraticSpinSeries = quadraticSpinSeries(
  9,
  seriesParameter,
);
const cycleWeights: readonly import('tschevie').QuadraticSpinWeight[] = higherSeries.weights;
const higherPoint: import('tschevie').QuadraticSpinSeriesPoint = higherSeries.reference;
const higherTrace: import('tschevie').QuadraticSpinSeriesTrace = higherSeries.trace(higherPoint);
const higherTerms: readonly import('tschevie').QuadraticSpinSeriesTerm[] = higherTrace.terms;
void cycleWeights;
void higherTerms;
const markedCycles: import('tschevie/unipotent').QuadraticSpinSeriesPoint = {
  ...higherPoint,
  complete(flag: import('tschevie').QuadraticSpinFlag): 1 | -1 {
    const columns: readonly import('tschevie').SignedSpinColumn[] = flag.columns;
    void columns;
    return flag.residual.signs[0];
  },
  transportTuple(tuple: import('tschevie/unipotent').QuadraticSpinTuple): 1 | -1 {
    const scalars: readonly import('tschevie').PairedSpinPrimary[] = tuple.primaries;
    void scalars;
    return 1;
  },
};
void higherSeries.trace(markedCycles);
// @ts-expect-error Each transported mark is a sign.
higherSeries.trace({ ...higherPoint, transportTuple: () => 0 });
// @ts-expect-error A signed cycle has a linear or dual return.
quadraticSpinInduction(cuspidalPair.symbol.rows, [{ length: 1, sign: 0 }]);
// @ts-expect-error A normalized local ratio is an exact polynomial.
higherSeries.trace({ ...higherPoint, localRatio: () => 0.5 });
const ordinaryQuadraticLabel: import('tschevie/unipotent').QuadraticSpinSumParameter = {
  ...quadraticLabel,
  symbol: [[0, 1, 2], []],
};
const ordinaryQuadraticRow: import('tschevie').QuadraticSpinSum = quadraticSpinSum(
  3,
  ordinaryQuadraticLabel,
);
const sourceExpansion: readonly import('tschevie').QuadraticSpinSource[] =
  ordinaryQuadraticRow.sources;
const ordinaryPoint: import('tschevie').QuadraticSpinPoint = {
  primary: [{ eigenvalue: 1, partition: [9], signs: [1] }],
  lift: 1,
};
const ordinaryColumn: import('tschevie/unipotent').QuadraticSpinColumn = '9';
void ordinaryQuadraticRow.value(ordinaryPoint, ordinaryColumn);
void sourceExpansion;
// @ts-expect-error The ordinary sum requires the covering lift.
ordinaryQuadraticRow.value({ primary: ordinaryPoint.primary }, ordinaryColumn);
// @ts-expect-error An ordinary sum alone provides no ordered difference.
ordinaryQuadraticRow.trace(ordinaryPoint);

const centralLift = generalLinearCharacterExpression(
  rootdatum('gl', 4),
  { factors: [{ degree: 1, partition: [4], character: 'a' }] },
  [{ degree: 1, element: symbolicConstant(1), partition: [4] }],
);
const centralPacket: import('tschevie').IntermediateTypeACharacter = intermediateTypeACharacter(
  centralLift,
  { kernelOrder: 2 },
);
const centralInput: import('tschevie').IntermediateTypeAPoint = {
  fieldSize: 3,
  character: [0],
  eigenvalues: {},
  originPower: 0,
  scalar: new Rational(0),
};
const centralValues: readonly import('tschevie').CyclotomicHalfPolynomial[] =
  centralPacket.values(centralInput);
const trialityFrame: import('tschevie').TrialityCentralTransport = trialityCentralTransport(
  rootdatum('3gpin8'),
);
const trialitySupport = trialityFrame.exceptional(3, { plane: 'split' });
const trialityValue: import('tschevie').CyclotomicHalfPolynomial = trialityFrame.value(
  trialityJordanUnipotentValue(trialityFrame.derived, 'phi2,2', trialitySupport),
  {
    fieldSize: 3,
    eigenvalues: {},
    central: [new Rational(2, 13), new Rational(1, 13)],
    weight: [1, 0],
  },
);
const rotations: import('tschevie').TrialityPowerChoices = trialityPowerChoices(2, {
  coordinates: [new Rational(1, 13)],
});
const rotation: bigint = rotations.transport(2).dualPower;
void [centralValues, trialityValue, rotation];
// @ts-expect-error The rational determinant origin is part of the ordered class.
centralPacket.values({ fieldSize: 3, eigenvalues: {}, scalar: new Rational(0) });

const outerEvenGroup = rootdatum('so-', 8);
const outerEvenPoint: import('tschevie').EvenFieldOrthogonalOuterClass = {
  kind: 'even-field',
  cycles: [],
  fixed: 'reflection',
};
const outerEvenData: import('tschevie').EvenOrthogonalOuterSpringerData =
  evenOrthogonalOuterSpringerData(outerEvenGroup);
const outerEvenTrace: import('tschevie').EvenOrthogonalOuterTorusExpression =
  evenOrthogonalOuterTorusExpression(outerEvenGroup, [[1], [2]], outerEvenPoint);
const outerEvenValue: import('tschevie').SpecializedDeligneLusztigExpression =
  outerEvenTrace.specialize({ fieldSize: 4, character: [1, 3], eigenvalues: {} });
const localWitt: 'split' | 'nonsplit' = outerEvenTrace.fixedForm;
const outerEvenEntry: import('tschevie').ValuePolynomial = outerEvenData.greenValue(
  outerEvenTrace.torus,
  outerEvenTrace.parameter,
);
void [outerEvenValue, localWitt, outerEvenEntry];
evenOrthogonalOuterTorusExpression(outerEvenGroup, [[1], [2]], {
  // @ts-expect-error The characteristic-two torus requires a marked Dickson-odd class.
  kind: 'odd-field',
  cycles: [],
  fixed: 'reflection',
});
