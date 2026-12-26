import { rootdatum, Rational } from 'tschevie';
import {
  evenOrthogonalOuterTorusExpression,
  evenOrthogonalOuterClassTypes,
  evenOrthogonalFullClassTypes,
  evenOrthogonalOuterExtensionData,
  evenOrthogonalOuterCharacterExpression,
  evenOrthogonalOuterSpringerData,
  intermediateTypeACharacter,
  intermediateTypeACatalog,
  intermediateTypeAPresentation,
  trialityCentralTransport,
  trialityPowerChoices,
  trialityJordanUnipotentValue,
  generalLinearCharacterExpression,
  symbolicConstant,
  type ValuePolynomial,
} from 'tschevie/unipotent';

const centralLift = generalLinearCharacterExpression(
  rootdatum('gl', 4),
  { factors: [{ degree: 1, partition: [4], character: 'a' }] },
  [{ degree: 1, element: symbolicConstant(1), partition: [4] }],
);
const centralPacket: import('tschevie').IntermediateTypeACharacter = intermediateTypeACharacter(
  centralLift,
  { kernelOrder: 2 },
);
const coordinates: import('tschevie').IntermediateTypeAPresentationOptions = { firstRoot: 0 };
const presentation: import('tschevie/unipotent').IntermediateTypeAPresentation =
  intermediateTypeAPresentation(rootdatum('slmod', 4, 2), coordinates);
const paired: import('tschevie').IntermediateTypeAProduct<bigint> = presentation.restrictWeight([
  0, 1, 0,
]);
const weight: readonly bigint[] = presentation.liftWeight(paired);
const inferred: import('tschevie').IntermediateTypeACatalog = presentation.catalog;
void [weight, inferred, intermediateTypeACharacter(centralLift, presentation)];

const centralInput: import('tschevie').IntermediateTypeAPoint = {
  fieldSize: 3,
  character: [0],
  eigenvalues: {},
  originPower: 0,
  scalar: new Rational(0),
};
const centralValues: readonly import('tschevie').CyclotomicHalfPolynomial[] =
  centralPacket.values(centralInput);
const orderedSelection: import('tschevie').IntermediateTypeASelection = {
  order: 1,
  determinantPermutation: [0],
  index: 0,
  originPower: 0,
};
const constituent: import('tschevie/unipotent').IntermediateTypeAExpression =
  centralPacket.orderedConstituent(orderedSelection);
const centralFactor: import('tschevie').TypeACentralFactor = constituent.centralFactor;
const phases: import('tschevie').IntermediateTypeAPhases = centralInput;
const individual: import('tschevie').CyclotomicHalfPolynomial = constituent.polynomialValue(phases);
// @ts-expect-error A supplied order alone does not fix the translation of the dual slots.
centralPacket.orderedConstituent({ order: 1, index: 0, originPower: 0 });
void [centralFactor, individual];
const catalog: import('tschevie').IntermediateTypeACatalog = intermediateTypeACatalog(
  4,
  'unitary',
  { kernelOrder: 2 },
);
const branch: import('tschevie/unipotent').IntermediateTypeABranch = catalog.branch(4);
const pattern: import('tschevie').IntermediateTypeAProfile = {
  order: 4,
  primary: [{ degree: 1, partition: [1], residue: 0 }],
};
for (const row of branch.rowFamilies(pattern)) {
  const domain: import('tschevie').IntermediateTypeADomain = row.domain;
  for (const column of branch.classFamilies()) {
    const formula: import('tschevie').IntermediateTypeAValue = row.expression(column);
    const trace: import('tschevie').IntermediateTypeAExpression = formula.formula;
    void [domain, trace];
  }
}
const active: import('tschevie').IntermediateTypeAField = catalog.at(3);
const quotientLabel: import('tschevie').IntermediateTypeARow = active.reduceRow({
  primary: [{ degree: 1, partition: [4] }],
  exponents: [0],
});
const argument: import('tschevie').IntermediateTypeAClass = active.reduceClass({
  primary: [{ degree: 1, partition: [4] }],
  exponents: [0],
  scalar: new Rational(0),
});
const specialized: import('tschevie').CyclotomicHalfPolynomial = quotientLabel.value(argument);
void specialized;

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

const invariant: import('tschevie').EvenOrthogonalCharacteristicTwoCharacter = {
  characteristic: 2,
  residual: { rank: 4, form: 'nonsplit', characterIndex: 0 },
  factors: [],
};
const outerExpansion: import('tschevie').EvenOrthogonalOuterExtensionData =
  evenOrthogonalOuterExtensionData(outerEvenGroup, invariant);
const outerColumn: import('tschevie').EvenOrthogonalOuterColumn = outerExpansion.columns[0];
const projected: readonly import('tschevie').OrthogonalCharacterTerm[] =
  outerExpansion.termsAtDefect(outerColumn.defect, outerEvenPoint);
const generalized: ValuePolynomial = outerEvenData.generalizedGreenValue(
  1,
  outerEvenTrace.torus,
  outerEvenPoint,
);
const ordered = evenOrthogonalOuterCharacterExpression(
  outerEvenGroup,
  invariant,
  outerEvenPoint,
  outerExpansion.extension,
);
void [projected, generalized, ordered];

const families: import('tschevie').EvenOrthogonalOuterClassCatalog =
  evenOrthogonalOuterClassTypes(outerEvenGroup);
const shape: import('tschevie').EvenOrthogonalOuterShape = {
  primary: [],
  fixed: { partition: [6, 1, 1] },
};
const [first] = families.refinements(shape);
const label: import('tschevie').EvenOrthogonalOuterMark = first.profile.fixed;
const member: import('tschevie').EvenOrthogonalOuterClassInfo = families.recognize(outerEvenPoint);
const scalarClasses: import('tschevie').EvenGOOuterClassCatalog = evenOrthogonalOuterClassTypes(
  outerEvenGroup,
  'GO',
);
const liftedClass: import('tschevie').EvenGOOuterParameter = scalarClasses.classInfo(
  member.profile,
).parameter;
const scalarRow: import('tschevie').EvenGOOuterCharacter = {
  orthogonal: invariant,
  extension: 1,
  scalarCharacter: 'omega',
};
const scalarValue: import('tschevie').EvenOrthogonalSimilitudeCharacterExpression =
  scalarClasses.expression(scalarRow, liftedClass);
void [label, scalarValue];
// @ts-expect-error Only the GO chart takes a multiplier coordinate.
families.recognize(liftedClass);
// @ts-expect-error Extension order is required on a full outer class.
scalarClasses.expression({ orthogonal: invariant, scalarCharacter: 'omega' }, member.profile);
// @ts-expect-error A characteristic-two extension needs an explicit characteristic.
evenOrthogonalOuterExtensionData(outerEvenGroup, { factors: [], residual: invariant.residual });

const full: import('tschevie').EvenOrthogonalFullClassCatalog =
  evenOrthogonalFullClassTypes(outerEvenGroup);
const connected: import('tschevie').EvenOrthogonalFusion = full.classInfo({
  primary: [],
  plusOne: { rank: 4, form: 'nonsplit', unipotentLabel: '62(2)' },
});
const classParameter: import('tschevie').EvenOrthogonalCharacteristicTwoParameter =
  connected.parameter;
const ordinary: import('tschevie').EvenOrthogonalFullCharacterExpression = full.expression(
  invariant,
  classParameter,
  1,
);
const goFull: import('tschevie').EvenGOFullClassCatalog = evenOrthogonalFullClassTypes(
  outerEvenGroup,
  'GO',
);
const goClass: import('tschevie').EvenGOConnectedParameter = goFull.classInfo(
  connected.profile,
).parameter;
const sameFull: import('tschevie').EvenGOFullClassInfo = goFull.recognize(goClass);
const both: Iterable<import('tschevie').NumericEvenOrthogonalFullClassInfo> = full.specialize(4);
void [ordinary, sameFull, both];
// @ts-expect-error The full GO parameter needs a multiplier.
goFull.recognize(classParameter);
// @ts-expect-error The full O expression needs the extension or induced choice.
full.expression(invariant, classParameter);
