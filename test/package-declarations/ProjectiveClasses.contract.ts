import { rootdatum, Rational } from 'tschevie';
import {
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
