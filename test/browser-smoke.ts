import { checkSymplecticGelfandGraevSelector } from './browser/SymplecticGelfandGraevSelector.ts';
import { checkSp8GelfandGraevSelector } from './browser/Sp8GelfandGraevSelector.ts';
import { checkSp18GelfandGraevSelector } from './browser/Sp18GelfandGraevSelector.ts';
import { checkTrialityOrdinaryCharacters } from './browser/TrialityOrdinaryCharacters.ts';
import { checkLinearOrdinaryCharacters } from './browser/LinearOrdinaryCharacters.ts';
import { checkOrthogonalSimilitudeInduction } from './browser/OrthogonalSimilitudeInduction.ts';
import { checkEvenOrthogonalClasses } from './browser/EvenOrthogonalClasses.ts';
import { checkOrthogonalPolarCharacters } from './browser/OrthogonalPolarCharacters.ts';
import { checkEvenSymplecticCharacters } from './browser/EvenSymplecticCharacters.ts';
import { checkPGSpCharacterWorkflow } from './browser/ProjectiveSymplecticCharacters.ts';
import {
  checkClassFamilySelection,
  checkMixedClassMetadata,
  checkProjectiveSymplecticSelection,
  checkProjectiveSymplecticJordanSelection,
  checkProjectiveSymplecticFormula,
  checkProjectiveSymplecticMixedFormula,
} from './browser/ClassSelection.ts';
import { checkSymbolicFieldBranches } from './browser/FieldConditions.ts';
import {
  checkCharacterWorkflow,
  checkOddSOCharacterWorkflow,
  checkEvenSOCharacterWorkflow,
  checkDeterminantCharacterWorkflow,
  checkProjectiveCharacterWorkflow,
} from './browser/CharacterWorkflow.ts';
import * as library from 'tschevie';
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
  const mixedIrreducibles = library.unipotentCharacterValues(rootdatum('sp', 6), {
    kind: 'symplectic-involution',
    plus: { rank: 2, unipotentLabel: '211(11)' },
    minus: { rank: 1, unipotentLabel: '2(11)' },
  });
  check(
    mixedIrreducibles.scalar[0].coefficient(2).toString() === '1' &&
      mixedIrreducibles.almost[3].equals(library.q.pow(2)) &&
      mixedIrreducibles.specialize(5).scalar.join(',') === '28,3,-23,2',
    'nonuniform symplectic irreducible values',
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

  const outerGroup = rootdatum('so', 10);
  const outer = library.evenOrthogonalOuterSpringerData(outerGroup);
  const markedOuter = outer.classInfo({
    kind: 'even-field',
    cycles: [],
    fixed: [
      { kind: 'cyclic', length: 4, form: 'nonsplit' },
      { kind: 'paired', length: 1, form: 'nonsplit' },
      { kind: 'paired', length: 1, form: 'split' },
      { kind: 'paired', length: 1, form: 'split' },
    ],
  });
  const outerValue = library.evenOrthogonalOuterCharacterExpression(
    outerGroup,
    {
      characteristic: 2,
      factors: [{ degree: 4, sign: 1, partition: [1], character: 'xi' }],
      residual: { rank: 1, characterIndex: 0 },
    },
    markedOuter.parameter,
    1,
  );
  check(
    outer.rationalClasses.length === 20 &&
      markedOuter.componentClass === 1 &&
      library.evenOrthogonalOuterSpringerData(rootdatum('so', 18)).rationalClasses.length === 186 &&
      outerValue.terms[0].coefficient.equals(
        new library.LaurentPolynomial([-1, 0, 1, -1, 1, 1, -1, 1, 0, -1]),
      ) &&
      outerValue.specialize({ fieldSize: 2, eigenvalues: {}, character: [1] }).value.equals(-405),
    'outer orthogonal Springer labels, rational marks and normalized full-cycle value',
  );

  const rawOuter = outer.greenValue([[], [4]], markedOuter.parameter);
  const negativeOuter = library.evenOrthogonalOuterCharacterExpression(
    outerGroup,
    {
      characteristic: 2,
      factors: [{ degree: 4, sign: -1, partition: [1], character: 'eta' }],
      residual: { rank: 1, form: 'nonsplit', characterIndex: 0 },
    },
    markedOuter.parameter,
    1,
  );
  check(
    rawOuter.equals(new library.LaurentPolynomial([1, 0, -1, 1, -1, -1, 1, -1, 0, 1])) &&
      rawOuter.evaluate(2).equals(405) &&
      negativeOuter.terms[0].coefficient.equals(
        new library.LaurentPolynomial([1, 0, -1, 1, -1, -1, 1, -1, 0, 1]),
      ) &&
      negativeOuter.specialize({ fieldSize: 2, eigenvalues: {}, character: [1] }).value.equals(405),
    'outer principal Green polynomial and ordinary negative four-cycle normalization',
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
  checks.push(...checkMixedClassMetadata());
  checks.push(...checkProjectiveSymplecticSelection());
  checks.push(...checkProjectiveSymplecticJordanSelection());
  checks.push(...checkProjectiveSymplecticFormula());
  checks.push(...checkProjectiveSymplecticMixedFormula());
  checks.push(...checkClassFamilySelection());
  checks.push(...checkSymbolicFieldBranches());
  checks.push(...checkCharacterWorkflow());
  checks.push(...checkOddSOCharacterWorkflow());
  checks.push(...checkEvenSOCharacterWorkflow());
  checks.push(...checkDeterminantCharacterWorkflow());
  checks.push(...checkProjectiveCharacterWorkflow());
  checks.push(...checkPGSpCharacterWorkflow());
  checks.push(...checkLinearOrdinaryCharacters());
  checks.push(...checkEvenSymplecticCharacters());
  checks.push(...checkSp8GelfandGraevSelector());
  checks.push(...checkSp18GelfandGraevSelector());
  checks.push(...checkSymplecticGelfandGraevSelector());
  checks.push(...checkOrthogonalPolarCharacters());
  checks.push(...checkEvenOrthogonalClasses());
  checks.push(...checkOrthogonalSimilitudeInduction());
  checks.push(...checkTrialityOrdinaryCharacters());
  return { checks };
}
