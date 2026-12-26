import { rootdatum, Rational, type Matrix } from 'tschevie';
import { type SpecializedProjectiveExpression } from 'tschevie/unipotent';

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
