import { rootdatum } from 'tschevie';
import { type ValuePolynomial } from 'tschevie/unipotent';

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
