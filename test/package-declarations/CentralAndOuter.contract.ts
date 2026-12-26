import { rootdatum, Rational } from 'tschevie';
import {
  evenOrthogonalOuterTorusExpression,
  evenOrthogonalOuterExtensionData,
  evenOrthogonalOuterCharacterExpression,
  evenOrthogonalOuterSpringerData,
  intermediateTypeACharacter,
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
// @ts-expect-error A characteristic-two extension needs an explicit characteristic.
evenOrthogonalOuterExtensionData(outerEvenGroup, { factors: [], residual: invariant.residual });
