import * as library from 'tschevie';
import type {
  ProjectiveLinearClassCatalog,
  ProjectiveLinearClassProfile,
  ProjectiveUnitaryClassCatalog,
} from 'tschevie/unipotent';
import { Coxeter } from 'tschevie/coxeter';
import { rootdatum } from 'tschevie/rootdata';
import {
  unipotentCharacters,
  deligneLusztigExpression,
  projectiveLinearClassTypes,
  projectiveUnitaryClassTypes,
} from 'tschevie/unipotent';
import {
  HeckeAlgebra,
  heckeCharacterTable,
  MultivariateLaurentPolynomial as P,
} from 'tschevie/hecke';

/** Successful native-browser checks, returned to the disposable local runner. */
export interface BrowserSmokeResult {
  readonly checks: readonly string[];
}

/** Import every packed entry point and compute exact values without Node globals or shims. */
export function runBrowserSmoke(): BrowserSmokeResult {
  const checks: string[] = [];
  const check = (condition: boolean, label: string): void => {
    if (!condition) {
      throw new Error(label);
    }
    checks.push(label);
  };
  check(
    !Reflect.has(globalThis, 'process') && !Reflect.has(globalThis, 'Buffer'),
    'native browser globals',
  );
  check(
    library.Coxeter === Coxeter &&
      library.rootdatum === rootdatum &&
      library.unipotentCharacters === unipotentCharacters &&
      library.projectiveLinearClassTypes === projectiveLinearClassTypes &&
      library.projectiveUnitaryClassTypes === projectiveUnitaryClassTypes &&
      library.HeckeAlgebra === HeckeAlgebra,
    'five public ESM entry points',
  );
  check(new Coxeter('A', 2).order === 6, 'Coxeter order');
  check(
    unipotentCharacters(rootdatum('gl', 3))
      .characters.map((character) => character.degree.toString())
      .join('; ') === 'q^3; q^2 + q; 1',
    'exact unipotent degrees',
  );
  const H = new HeckeAlgebra(new Coxeter('B', 2), [
    [P.variable('Q'), -1],
    [P.variable('q'), -1],
  ]);
  check(H.T([0, 0]).coefficient([]).toString() === 'Q', 'unequal-parameter quadratic relation');
  check(heckeCharacterTable(H).value(1, 2).toString() === '-2*Q*q', 'exact Hecke character');

  const a = library.symbolicElement('a', { fieldDegree: 1 });
  const b = library.symbolicElement('b', {
    fieldDegree: 4,
    norm: library.symbolicConstant(1),
    normToDegree: 2,
  });
  const regular = deligneLusztigExpression(rootdatum('sp', 6), [2, 1, 0, 1], {
    kind: 'symplectic',
    stratum: 'regular-cycles',
    cycles: [
      { length: 1, sign: 1, element: a },
      { length: 2, sign: -1, element: b },
    ],
  });
  check(
    regular.terms.length === 8 &&
      regular.conditions.length === 9 &&
      regular.terms.every((term) => term.coefficient.toString() === '1'),
    'rank-three symbolic signed cycles',
  );
  check(
    regular.coordinates[1].constraints.some(
      (constraint) => constraint.kind === 'norm' && constraint.toDegree === 2,
    ),
    'intermediate norm target',
  );
  const signedParameters = library.cyclicTorusCharacterParameters(regular, ['r', 's']);
  const ordinary = regular.terms[2].theta.argument[1];
  const reciprocal = regular.terms[1].theta.argument[1];
  check(
    signedParameters[0].coordinate === 0 &&
      signedParameters[0].modulus.coefficient(0) === -1n &&
      signedParameters[0].modulus.coefficient(1) === 1n &&
      signedParameters[1].coordinate === 1 &&
      signedParameters[1].modulus.coefficient(0) === 1n &&
      signedParameters[1].modulus.coefficient(2) === 1n &&
      ordinary.kind === 'frobenius' &&
      ordinary.power === 1 &&
      reciprocal.kind === 'power' &&
      reciprocal.exponent === -1 &&
      reciprocal.value.kind === 'eigenvalue',
    'Sp signed character moduli and distinct Frobenius/reciprocal trees',
  );
  const mu = library.symbolicElement('mu', { fieldDegree: 1 });
  const similitude = deligneLusztigExpression(rootdatum('csp', 2), [0], {
    kind: 'symplectic',
    stratum: 'regular-cycles',
    multiplier: mu,
    cycles: [
      {
        length: 1,
        sign: -1,
        element: library.symbolicElement('a', {
          fieldDegree: 2,
          norm: mu,
        }),
      },
    ],
  });
  const coupled = library.torusCharacterPresentation(similitude, ['r', 'm']);
  const finiteCharacters = coupled.specialize(3);
  const zeta8 = library.CyclotomicNumber.rootOfUnity(8);
  check(
    coupled.similitudeCoordinate === 1 &&
      coupled.relations[0][0].coefficient(1) === -1n &&
      coupled.relations[0][1].coefficient(1) === 1n &&
      finiteCharacters.invariantFactors.length === 1 &&
      finiteCharacters.invariantFactors[0] === 8n &&
      similitude
        .specialize({
          fieldSize: 3,
          eigenvalues: { a: new library.Rational(1, 8), mu: new library.Rational(1, 2) },
          character: finiteCharacters.argumentExponents([1n, 0n]),
        })
        .value.equals(zeta8.add(zeta8.pow(3))),
    'coupled GSp character presentation and exact theta specialization',
  );
  const repeated = deligneLusztigExpression(rootdatum('sp', 4), [0, 1, 0], {
    kind: 'symplectic',
    stratum: 'quadratic',
    element: library.symbolicElement('z', {
      fieldDegree: 2,
      norm: library.symbolicConstant(1),
    }),
  });
  check(
    repeated.terms.map((term) => term.coefficient.toString()).join('; ') === 'q + 1; q + 1',
    'rank-one centralizer Green coefficients',
  );
  check(
    repeated
      .specialize({
        fieldSize: 5,
        eigenvalues: { z: new library.Rational(1, 6) },
        character: [1],
      })
      .value.toString() === '6',
    'exact cyclotomic specialization',
  );
  const orthogonal = rootdatum('so', 5);
  const splitting = library.rationalSemisimpleClasses(
    orthogonal,
    library.ss(orthogonal, [new library.Rational(1, 2), new library.Rational(1, 2)]),
    3,
  );
  const nonsplit = library.mixedClasses(splitting, 1);
  const intersection = library.semisimpleTorusIntersection(
    splitting,
    library.subspets(orthogonal, [], [0]),
    1,
  );
  const contribution = library.deligneLusztigContributionExpression(
    intersection,
    nonsplit.unipotentClasses,
    '11,11',
    intersection.points.map((point) => ({
      point,
      argument: [library.symbolicConstant(-1), library.symbolicConstant(-1)],
    })),
  );
  check(
    library.mixedClasses(splitting, 0).classes.length === 4 &&
      nonsplit.classes.length === 3 &&
      contribution.contributions.length === 2 &&
      contribution.terms.length === 1 &&
      contribution.terms[0].coefficient.equals(new library.LaurentPolynomial([2, 0, 2])),
    'orthogonal component contributions',
  );
  const jordan = library.oddOrthogonalClassTypes(orthogonal, { scope: 'all' });
  const mixed = jordan.expression([1], {
    primary: [],
    plusOne: { rank: 0 },
    minusOne: { rank: 2, form: 'split', unipotentLabel: '2,11' },
  });
  check(
    mixed.classInfo.minusOne?.labels.join(' / ') === '11,2 / 2,11' &&
      mixed.terms.length === 1 &&
      mixed.terms[0].coefficient.toString() === '2',
    'odd SO label fusion and Green coefficient',
  );

  const so4 = rootdatum('so', 4);
  const regularSO = library.evenOrthogonalClassTypes(so4);
  const even = regularSO.classInfo({
    primary: [{ degree: 2, sign: 1 }],
    plusOne: 'absent',
    minusOne: 'absent',
    orientation: 'even',
  });
  const odd = regularSO.classInfo({ ...even.profile, orientation: 'odd' });
  check(
    even.name !== odd.name &&
      even.orthogonalName === odd.orthogonalName &&
      deligneLusztigExpression(so4, [0], even.parameter).terms.length === 0 &&
      deligneLusztigExpression(so4, [0], odd.parameter).terms.length === 4,
    'even SO orientation and torus intersection',
  );

  const oriented = library.evenOrthogonalClassTypes(rootdatum('so', 8), { scope: 'all' });
  const pair = oriented.expression([1, 3], {
    primary: [],
    plusOne: { rank: 2, form: 'split', unipotentLabel: '11,2' },
    minusOne: { rank: 2, form: 'split', unipotentLabel: '2,11' },
  });
  check(
    pair.classInfo.profile.orientation === 'odd' &&
      pair.classInfo.connectedLabels.length === 2 &&
      pair.terms.length === 2 &&
      pair.terms.every((term) =>
        term.coefficient.equals(new library.LaurentPolynomial([2, 0, -2])),
      ),
    'joint SO8 labels and torus terms',
  );

  const unitary = library.unitaryClassTypes(rootdatum('u', 8));
  const formula = unitary.expression([0], {
    primary: [
      { degree: 1, partition: [1, 1, 1, 1] },
      { degree: 2, partition: [2] },
    ],
  });
  const atThree = formula.specialize({
    fieldSize: 3,
    eigenvalues: { x1: 0, x2: new library.Rational(1, 8) },
    character: [0, 2, 0],
  });
  check(
    !formula.classExists(2) &&
      formula.terms.length === 6 &&
      atThree.value.toCanonical(4).join(',') === '2240,-3584',
    'mixed U8 torus allocations and character',
  );

  const sl = library.specialLinearClassTypes(rootdatum('sl', 6), { scope: 'all' });
  const slFormula = sl.expression([0, 2, 4], {
    primary: [
      { degree: 1, partition: [2] },
      { degree: 2, partition: [2] },
    ],
  });
  const slValues = slFormula.specializeLabels({
    fieldSize: 7,
    eigenvalues: { x1: new library.Rational(-1, 6), x2: new library.Rational(1, 48) },
    character: [6, 0, 0],
  });
  check(
    slFormula.terms.length === 12 &&
      slFormula.terms.every((term) => term.coefficient.toString() === '1') &&
      slValues.map((row) => row.label.power).join(',') === '0,1' &&
      slValues.every((row) => row.value.toCanonical(8).join(',') === '4,4,0,-4'),
    'SL6 determinant-one torus sum on both labels',
  );

  const su = library.specialUnitaryClassTypes(rootdatum('su', 6), { scope: 'all' });
  const suValues = su
    .expression([], {
      primary: [
        { degree: 1, partition: [2] },
        { degree: 1, partition: [2, 2] },
      ],
    })
    .specializeLabels({
      fieldSize: 3,
      eigenvalues: { x1: 0, x2: new library.Rational(1, 4) },
      character: [1, 0, 0],
    });
  check(
    suValues.map((row) => row.label.power).join(',') === '0,1' &&
      suValues.every(
        (row) => row.terms.length === 3 && row.value.toCanonical(4).join(',') === '22,44',
      ),
    'SU6 determinant-one torus sum on both labels',
  );

  const orthogonalD4 = rootdatum('so', 9);
  const d4Splitting = library.rationalSemisimpleClasses(
    orthogonalD4,
    library.ss(
      orthogonalD4,
      Array.from({ length: 4 }, () => new library.Rational(1, 2)),
    ),
    3,
  );
  const d4Mixed = library.mixedClasses(d4Splitting, 0);
  const d4Match = library.semisimpleTorusIntersection(
    d4Splitting,
    library.subspets(orthogonalD4, [], [1, 2, 3]),
    0,
  );
  const d4Value = library.deligneLusztigContributionExpression(
    d4Match,
    d4Mixed.unipotentClasses,
    '11111111',
    d4Match.points.map((point) => ({ point, argument: [library.symbolicConstant(-1)] })),
  );
  check(
    d4Mixed.classes.length === 16 &&
      d4Value.contributions.length === 2 &&
      d4Value.terms[0].coefficient.equals(
        new library.LaurentPolynomial([2, 0, -2, 0, -2, 0, 0, 0, 2, 0, 2, 0, -2]),
      ),
    'embedded D4 vector frame',
  );
  const catalog = library.symplecticClassTypes(rootdatum('csp', 6), {
    multiplierSquareClass: 'nonsquare',
  });
  const evenCatalog = library.symplecticClassTypes(rootdatum('csp', 6), { characteristic: 2 });
  check(
    catalog.classCount(3) === 45n &&
      catalog.classCount(5) === 165n &&
      evenCatalog.classCount(2) === 30n &&
      evenCatalog.classCount(4) === 120n,
    'q-free symplectic primary catalogs',
  );
  const projective = projectiveLinearClassTypes(rootdatum('pgl', 4), { scope: 'all' });
  const profile = {
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [1, 1] },
    ],
    scalarOrder: 1,
  };
  const selected = projective.classInfo(profile);
  const linearFormula = projective.expression([0], selected.profile);
  const marks = { fieldSize: 3, eigenvalues: { x1: 0, x2: new library.Rational(1, 2) } };
  check(
    selected.classMultiplicity.evaluate(3).toBigInt() === 1n &&
      linearFormula.terms.length === 2 &&
      linearFormula.specialize({ ...marks, character: [0, 1, 0] }).value.toString() === '-2',
    'PGL class selection and exact projective formula',
  );
  const pgu = projectiveUnitaryClassTypes(rootdatum('psu', 4), { scope: 'all' });
  const unitaryClass = pgu.classInfo(profile);
  const unitaryFormula = pgu.expression([1], unitaryClass.profile);
  check(
    unitaryClass.classMultiplicity.evaluate(3).toBigInt() === 3n &&
      unitaryFormula.terms
        .map((term) => term.coefficient.toString())
        .sort()
        .join('; ') === '-q + 1; q + 1' &&
      unitaryFormula.specialize({ ...marks, character: [1, 0, 0] }).value.toString() === '-2',
    'PGU norm-one scalar class and exact unitary formula',
  );
  const linear = library.deligneLusztigExpression(
    rootdatum('gl', 6),
    [0, 1, 2, 3, 4],
    [{ eigenvalue: 'a', degree: 2, partition: [2, 1] }],
  );
  const [residue] = library.cyclicTorusCharacterParameters(linear, ['r']);
  const conjugate = linear.terms[1].theta.argument[0];
  check(
    residue.coordinate === 0 &&
      residue.modulus.coefficient(6) === 1n &&
      residue.modulus.coefficient(0) === -1n &&
      linear.terms[0].coefficient.coefficient(2) === -1n &&
      conjugate.kind === 'frobenius' &&
      conjugate.power === 1,
    'q-free cyclic torus character parameters and typed terms',
  );
  const cyclicUnitary = library.unitaryClassTypes(rootdatum('u', 5)).expression([1], {
    primary: [
      { degree: 2, partition: [1] },
      { degree: 3, partition: [1] },
    ],
  });
  const unitaryResidues = library.cyclicTorusCharacterParameters(cyclicUnitary, ['r', 's']);
  const inverseUnitary = cyclicUnitary.terms[1].theta.argument[1];
  check(
    unitaryResidues[0].coordinate === 0 &&
      unitaryResidues[0].modulus.coefficient(0) === -1n &&
      unitaryResidues[0].modulus.coefficient(2) === 1n &&
      unitaryResidues[1].coordinate === 1 &&
      unitaryResidues[1].modulus.coefficient(0) === 1n &&
      unitaryResidues[1].modulus.coefficient(3) === 1n &&
      inverseUnitary.kind === 'power' &&
      inverseUnitary.exponent === -1 &&
      inverseUnitary.value.kind === 'frobenius' &&
      inverseUnitary.value.power === 1,
    'unitary odd/even cyclic moduli and inverse Frobenius arguments',
  );
  const mixedCatalog = library.symplecticClassTypes(rootdatum('csp', 8));
  const mixedLabels = ['2(11)', '2(2)'].map((label) =>
    mixedCatalog.classInfo({
      primary: [{ degree: 1, sign: -1, partition: [2] }],
      selfDual: [
        { root: 'plus', rank: 1, unipotentLabel: '2(11)' },
        { root: 'minus', rank: 1, unipotentLabel: label },
      ],
    }),
  );
  const primary = mixedLabels[0].parameter.cycles[0];
  const norm = primary.element.constraints[0];
  check(
    mixedLabels.every(
      (entry) =>
        !('fieldSize' in entry) &&
        entry.selfDualClasses.every(
          (block) => block.partition.length === 1 && block.partition[0] === 2,
        ) &&
        entry.selfDualUnipotentOrbit?.representatives.length === 2 &&
        entry.conditions.some(
          (condition) => condition.kind === 'characteristic-not' && condition.prime === 2,
        ),
    ) &&
      primary.element.field.degree === 2 &&
      primary.multiplicity === 2 &&
      primary.unipotentPartition?.[0] === 2 &&
      norm.kind === 'norm' &&
      norm.fromDegree === 2 &&
      norm.toDegree === 1 &&
      mixedLabels[0].selfDualClasses[1].componentRepresentative === 0 &&
      mixedLabels[1].selfDualClasses[1].componentRepresentative === 1 &&
      mixedLabels[0].classMultiplicity.denominator === 2n &&
      mixedLabels[0].classMultiplicity.numerator.equals(new library.LaurentPolynomial([-1, 1])),
    'q-free GSp mixed eigenvalues, Jordan partitions and joint rational labels',
  );
  const glMetadata = library.deligneLusztigCharacter(rootdatum('gl', 6)).classInfo([
    { degree: 1, partition: [2] },
    { degree: 2, partition: [2] },
  ]);
  check(
    !('fieldSize' in glMetadata) &&
      glMetadata.parameter[0].degree === 1 &&
      glMetadata.parameter[1].degree === 2 &&
      glMetadata.parameter.every(
        (block) => block.partition.length === 1 && block.partition[0] === 2,
      ) &&
      glMetadata.classMultiplicity.denominator === 2n &&
      glMetadata.classMultiplicity.numerator.valuation === 1 &&
      glMetadata.classMultiplicity.numerator.coefficient(1) === 1n &&
      glMetadata.classMultiplicity.numerator.coefficient(2) === -2n &&
      glMetadata.classMultiplicity.numerator.coefficient(3) === 1n,
    'q-free GL mixed primary degrees, partitions and availability',
  );

  checks.push(...checkClassFamilySelection());
  checks.push(...checkSymbolicFieldBranches());
  return { checks };
}

interface ProjectiveSelectionCase {
  readonly name: string;
  readonly catalog: ProjectiveLinearClassCatalog | ProjectiveUnitaryClassCatalog;
  readonly profile: ProjectiveLinearClassProfile;
  readonly matchingWord: readonly number[];
  readonly missedWord: readonly number[];
  readonly absentField: number;
  readonly existingField: number;
  readonly orbitConstant: -1 | 1;
  readonly coefficients: readonly string[];
  readonly countTerms: readonly {
    readonly order: number;
    readonly coefficients: readonly number[];
    readonly denominator: bigint;
  }[];
  readonly eigenvalues: Readonly<Record<string, library.Rational | number>>;
}

/** Select q-free PGL and PGU families, retaining availability independently of torus values. */
export function checkClassFamilySelection(): readonly string[] {
  const primary = [
    { degree: 1, partition: [1] },
    { degree: 1, partition: [1] },
  ];
  const cases: readonly ProjectiveSelectionCase[] = [
    {
      name: 'PGL q-free class availability and zero values',
      catalog: projectiveLinearClassTypes(rootdatum('pgl', 2)),
      profile: { primary, scalarOrder: 1 },
      matchingWord: [],
      missedWord: [0],
      absentField: 3,
      existingField: 5,
      orbitConstant: -1,
      countTerms: [
        { order: 1, coefficients: [-2, 1], denominator: 2n },
        { order: 2, coefficients: [-1], denominator: 2n },
      ],
      coefficients: ['1', '1'],
      eigenvalues: { x1: 0, x2: new library.Rational(1, 4) },
    },
    {
      name: 'PGU q-free class availability and zero values',
      catalog: projectiveUnitaryClassTypes(rootdatum('psu', 2)),
      profile: { primary, scalarOrder: 2 },
      matchingWord: [0],
      missedWord: [],
      absentField: 2,
      existingField: 3,
      orbitConstant: 1,
      countTerms: [{ order: 2, coefficients: [1], denominator: 1n }],
      coefficients: ['1', '1'],
      eigenvalues: { x1: 0, x2: new library.Rational(1, 2) },
    },
  ];
  const checks: string[] = [];
  for (const input of cases) {
    const selected = input.catalog.classInfo(input.profile);
    const supply = selected.conditions.find((condition) => condition.kind === 'orbit-capacity');
    const scalar = selected.conditions.find(
      (condition) => condition.kind === 'rational-scalar-order',
    );
    if (
      supply === undefined ||
      supply.degree !== 1 ||
      supply.required !== 2 ||
      supply.available.denominator !== 1n ||
      !supply.available.numerator.equals(new library.LaurentPolynomial([input.orbitConstant, 1])) ||
      scalar?.order !== input.profile.scalarOrder
    ) {
      throw new Error(input.name + ': separate symbolic availability conditions');
    }

    // Reciprocal ratios form inversion orbits; exclude ratio -1 for the trivial scalar stratum.
    const counts = selected.classMultiplicity.terms;
    if (
      counts.length !== input.countTerms.length ||
      counts.some((term, i) => {
        const expected = input.countTerms[i];
        return (
          term.order !== expected.order ||
          term.polynomial.denominator !== expected.denominator ||
          !term.polynomial.numerator.equals(new library.LaurentPolynomial(expected.coefficients))
        );
      })
    ) {
      throw new Error(input.name + ': complete q-free positive-count predicate');
    }

    // Construct both formulas before any finite-field or character specialization.
    const formula = input.catalog.expression(input.matchingWord, selected.profile);
    const missed = input.catalog.expression(input.missedWord, selected.profile);
    if (
      formula.classInfo.name !== selected.name ||
      formula.terms.map((term) => term.coefficient.toString()).join(';') !==
        input.coefficients.join(';') ||
      selected.classExists(input.absentField) ||
      formula.classExists(input.absentField) ||
      !selected.classExists(input.existingField) ||
      !formula.classExists(input.existingField) ||
      !missed.classExists(input.existingField) ||
      missed.terms.length !== 0 ||
      missed
        .specialize({
          fieldSize: input.existingField,
          eigenvalues: input.eigenvalues,
        })
        .value.toString() !== '0'
    ) {
      throw new Error(input.name + ': absent family and valid zero-valued class');
    }
    checks.push(input.name);
  }
  const scalarThree = {
    primary: Array.from({ length: 3 }, () => ({ degree: 1, partition: [1] })),
    scalarOrder: 3,
  };
  const linearCount = projectiveLinearClassTypes(rootdatum('pgl', 3)).classInfo(
    scalarThree,
  ).classMultiplicity;
  const unitaryCount = projectiveUnitaryClassTypes(rootdatum('psu', 3)).classInfo(
    scalarThree,
  ).classMultiplicity;
  if (
    linearCount.divisibilitySign !== 1 ||
    unitaryCount.divisibilitySign !== -1 ||
    linearCount.terms.length !== 1 ||
    unitaryCount.terms.length !== 1 ||
    linearCount.terms[0].order !== 3 ||
    unitaryCount.terms[0].order !== 3 ||
    linearCount.terms[0].polynomial.numerator.coefficient(0) !== 1n ||
    unitaryCount.terms[0].polynomial.numerator.coefficient(0) !== 1n
  ) {
    throw new Error('Typed q-free scalar congruence conditions');
  }
  checks.push('q-free linear/unitary divisibility conditions');
  return Object.freeze(checks);
}

/** Inspect characteristic guards and theta cancellation through the packed public entry point. */
export function checkSymbolicFieldBranches(): readonly string[] {
  const branches = [
    {
      label: '22(11)',
      characteristic: 0,
      kind: 'characteristic-not',
      coefficients: [1, 1],
      fieldSize: 3,
      value: 4,
      excludedFieldSize: 2,
    },
    {
      label: '(22)',
      characteristic: 2,
      kind: 'characteristic-is',
      coefficients: [1, 0, 1],
      fieldSize: 2,
      value: 5,
      excludedFieldSize: 3,
    },
  ] as const;
  for (const branch of branches) {
    const formula = deligneLusztigExpression(rootdatum('sp', 4), [0, 1, 0], {
      kind: 'symplectic',
      stratum: 'quadratic',
      relation: 'scalar',
      element: library.symbolicElement('a', { fieldDegree: 1 }),
      unipotentClass: { label: branch.label, characteristic: branch.characteristic },
    });
    const guards = formula.conditions.filter((condition) => 'prime' in condition);
    const argument = formula.terms[0]?.theta.argument;
    if (
      'fieldSize' in formula ||
      guards.length !== 1 ||
      guards[0].kind !== branch.kind ||
      guards[0].prime !== 2 ||
      formula.terms.length !== 1 ||
      !formula.terms[0].coefficient.equals(new library.LaurentPolynomial(branch.coefficients)) ||
      argument?.length !== 1 ||
      argument[0].kind !== 'eigenvalue' ||
      argument[0].name !== 'a' ||
      argument[0].degree !== 1
    ) {
      throw new Error(branch.label + ': exact symbolic characteristic branch');
    }
    const eigenvalues = { a: 0 };
    if (
      !formula.specialize({ fieldSize: branch.fieldSize, eigenvalues }).value.equals(branch.value)
    ) {
      throw new Error(branch.label + ': valid characteristic specialization');
    }
    let excluded = false;
    try {
      formula.specialize({ fieldSize: branch.excludedFieldSize, eigenvalues });
    } catch (error: unknown) {
      if (!(error instanceof RangeError)) {
        throw error;
      }
      excluded = true;
    }
    if (!excluded) {
      throw new Error(
        branch.label + ': wrong characteristic must reject instead of returning zero',
      );
    }
  }

  const formula = projectiveLinearClassTypes(rootdatum('pgl', 2)).expression([], {
    primary: [
      { degree: 1, partition: [1] },
      { degree: 1, partition: [1] },
    ],
    scalarOrder: 1,
  });
  const options = { fieldSize: 5, eigenvalues: { x1: 0, x2: new library.Rational(1, 4) } };
  if (
    !formula.classExists(5) ||
    formula.terms.length !== 2 ||
    !formula.terms.every((term) => term.coefficient.equals(new library.LaurentPolynomial([1]))) ||
    !formula.specialize(options).value.equals(2) ||
    !formula.specialize({ ...options, character: [1n] }).value.isZero ||
    !formula.classExists(5)
  ) {
    throw new Error('Theta cancellation of a nonempty sum keeps the class available');
  }
  return Object.freeze([
    'typed characteristic guards and exact Green branches',
    'theta cancellation on an existing class with nonempty terms',
  ]);
}
