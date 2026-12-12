import * as library from 'tschevie';
import { projectiveLinearClassTypes, projectiveUnitaryClassTypes } from 'tschevie/unipotent';
import { rootdatum } from 'tschevie/rootdata';
import type {
  ProjectiveLinearClassCatalog,
  ProjectiveLinearClassProfile,
  ProjectiveUnitaryClassCatalog,
} from 'tschevie/unipotent';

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

/** Read rooted Jordan partitions and rational component labels without selecting q or parsing names. */
export function checkMixedClassMetadata(): readonly string[] {
  const checks: string[] = [];
  const check = (condition: boolean, label: string): void => {
    if (!condition) {
      throw new Error(label);
    }
    checks.push(label);
  };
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
  return Object.freeze(checks);
}

/** Select an adjoint symplectic family before q, then retain its exact rational Frobenius label. */
export function checkProjectiveSymplecticSelection(): readonly string[] {
  const catalog = library.projectiveSymplecticClassTypes(rootdatum('psp', 6));
  const info = catalog.classInfo({
    primary: [
      { degree: 2, sign: 1 },
      { degree: 1, sign: -1 },
    ],
    multiplierSquareClass: 'square',
    scalarOrder: 2,
  });
  if (
    info.classMultiplicity.branches.length !== 2 ||
    !info.classMultiplicity.branches.every((branch) => branch.modulus === 4) ||
    'fieldSize' in info ||
    !info.classExists(3) ||
    info.classExists(5) ||
    info.lift.parameter.cycles[0].length !== 1 ||
    info.lift.parameter.cycles[0].sign !== -1
  ) {
    throw new Error('Q-free PGSp profile and congruence conditions');
  }
  const value = info.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: {
      mu: new library.Rational(0),
      x1: new library.Rational(1, 4),
      x2: new library.Rational(1, 8),
    },
  });
  const even = library.projectiveSymplecticClassTypes(rootdatum('psp', 4), { characteristic: 2 });
  if (
    value.element.W !== catalog.group ||
    value.scalarStabilizer.rationalOrder !== 2 ||
    value.centralizerOrder !== 64n ||
    !value.element.pow(3).act(value.frobeniusWord).equals(value.element) ||
    even.classCount(2) !== 1n
  ) {
    throw new Error('Original-lattice PGSp rational label and exact component centralizer');
  }
  return Object.freeze([
    'PGSp q-free regular classes, simultaneous scalar strata and rational Frobenius',
  ]);
}

/** Inspect rational Jordan labels and scalar availability in an installed browser package. */
export function checkProjectiveSymplecticJordanSelection(): readonly string[] {
  const catalog = library.projectiveSymplecticClassTypes(rootdatum('psp', 8), { scope: 'all' });
  const input: library.ProjectiveSymplecticJordanProfile = {
    primary: [],
    selfDual: [
      { root: 'plus', rank: 2, unipotentLabel: '22(11)' },
      { root: 'minus', rank: 2, unipotentLabel: '22(2)' },
    ],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  };
  const info = catalog.classInfo(input);
  const blocked = catalog.classInfo({ ...input, scalarOrder: 2 });
  const labels = info.lift.selfDualClasses;
  if (
    catalog.scope !== 'all' ||
    info.isSemisimple ||
    info.rationalScalarAction.selfDualFixed ||
    labels.length !== 2 ||
    labels[0].unipotentLabel === labels[1].unipotentLabel ||
    !labels.every(
      (block) => block.partition.length === 2 && block.partition.every((part) => part === 2),
    ) ||
    !info.classMultiplicity.branches.every((branch) => branch.polynomial.equals(1)) ||
    !blocked.classMultiplicity.branches.every((branch) => branch.polynomial.isZero) ||
    !info.centralizerOrder.equals(library.q.pow(6).mul(library.q.pow(2).sub(1)).mul(4)) ||
    'fieldSize' in info
  ) {
    throw new Error('PGSp rational Jordan decorations and exact common scalar quotient');
  }
  const even = library.projectiveSymplecticClassTypes(rootdatum('psp', 4), {
    scope: 'all',
    characteristic: 2,
  });
  if (!info.classExists(3) || blocked.classExists(3) || even.classCount(2) !== 11n) {
    throw new Error('Mixed PGSp class availability and full characteristic-two inventory');
  }
  return Object.freeze(['PGSp mixed Jordan labels, scalar obstruction and exact centralizers']);
}

/** Request a regular adjoint formula and inspect exact quotient-point coefficients in a browser. */
export function checkProjectiveSymplecticFormula(): readonly string[] {
  const catalog = library.projectiveSymplecticClassTypes(rootdatum('psp', 2));
  const f = catalog.expression([], {
    primary: [{ degree: 1, sign: 1 }],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  const parameter: library.ProjectiveSymplecticParameter = {
    ...f.parameter,
    multiplier: library.symbolicConstant(-1),
    cycles: [{ length: 1, sign: 1, element: library.symbolicConstant(1) }],
  };
  const marked = library.deligneLusztigExpression(catalog.coset, [], parameter);
  const value = marked.specialize({ fieldSize: 3, eigenvalues: {}, character: [1] });
  if (
    f.terms.length !== 2 ||
    marked.terms.length !== 1 ||
    !marked.terms[0].coefficient.equals(2) ||
    marked.terms[0].theta.argument[0].kind !== 'constant' ||
    !value.value.equals(-2) ||
    value.terms.length !== 1 ||
    library.torusCharacterPresentation(marked).specialize(3).order !== 2n ||
    marked.coveringWeights[0][0] !== 2 ||
    marked.coveringWeights[0][1] !== -1 ||
    marked.torus.parent !== catalog.coset ||
    'fieldSize' in marked
  ) {
    throw new Error(
      'Regular PGSp adjoint formula, scalar-trivial character and component coefficient',
    );
  }
  return Object.freeze(['regular PGSp original-lattice formula and exact scalar-lift projection']);
}

/** Select mixed rational PGSp labels and inspect exact original-lattice formula terms. */
export function checkProjectiveSymplecticMixedFormula(): readonly string[] {
  const catalog = library.projectiveSymplecticClassTypes(rootdatum('psp', 8), { scope: 'all' });
  const formula = catalog.expression([], {
    primary: [],
    selfDual: [
      { root: 'plus', rank: 2, unipotentLabel: '22(11)' },
      { root: 'minus', rank: 2, unipotentLabel: '22(2)' },
    ],
    multiplierSquareClass: 'square',
    scalarOrder: 1,
  });
  if (
    formula.parameter.kind !== 'projective-symplectic' ||
    formula.parameter.lift.selfDualBlocks?.length !== 2 ||
    formula.classInfo.rationalScalarAction.selfDualFixed ||
    formula.terms.length !== 3 ||
    formula.terms.some(
      (term) =>
        term.coefficient.valuation !== 0 ||
        term.coefficient.coefficients.map(String).join(',') !== '2,8,6' ||
        term.theta.argument.some((argument) => argument.kind !== 'constant'),
    ) ||
    formula.specialize({ fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } }).value.toString() !== '240'
  ) {
    throw new Error('Mixed PGSp rational labels and exact projective Green terms');
  }
  const marked = formula.classInfo.rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { mu: 0, rho: 0 },
  });
  const value = library.deligneLusztigExpression(marked.group, [], marked.parameter).specialize({
    fieldSize: marked.fieldSize,
    eigenvalues: marked.eigenvalues,
  });
  if (
    marked.scalarStabilizer.rationalOrder !== 1 ||
    marked.semisimpleScalarStabilizer.rationalOrder !== 2 ||
    marked.semisimpleCentralizerOrder !== 5374771200n ||
    marked.centralizerOrder !== 23328n ||
    marked.connectedCentralizer.parent !== catalog.coset ||
    !marked.element.pow(marked.fieldSize).act(marked.frobeniusWord).equals(marked.element) ||
    value.rationalKey !== marked.rationalKey ||
    !value.value.equals(240)
  ) {
    throw new Error('Marked mixed PGSp class, rational scalar image and formula reuse');
  }
  return Object.freeze([
    'mixed PGSp scalar descent and rational-label formula',
    'marked mixed PGSp rational class and formula workflow',
  ]);
}
