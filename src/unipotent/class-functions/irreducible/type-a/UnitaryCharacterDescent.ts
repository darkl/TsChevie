import { q } from '../../../../algebra/LaurentPolynomial.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { finiteField } from '../../../FiniteField.js';
import { projectiveUnitaryClassDomain } from '../../GeneralLinearClassFrame.js';
import { projectiveCharacterLattice } from '../../symbolic/signed-cycles/ProjectiveTorusLattice.js';
import { projectiveScalarOrder } from '../../catalogs/projective/ProjectiveCatalogOperations.js';
import {
  projectiveSpectrum,
  projectiveRationalKey,
} from '../../catalogs/projective/ScalarStabilizer.js';
import type { ProjectiveUnitaryParameter } from '../../catalogs/projective/ProjectiveUnitaryTypes.js';
import type { ProjectiveScalarCondition } from '../../catalogs/projective/ProjectiveLinearTypes.js';
import { DeterminantJordanClass } from '../../catalogs/DeterminantClassLabels.js';
import type { SpecializedDeterminantJordanClass } from '../../catalogs/DeterminantClassLabels.js';
import { splittingIndex } from '../../catalogs/DeterminantJordanCounts.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type {
  GeneralLinearJordanCharacter,
  LinearCharacterCondition,
  SpecializedLinearCharacter,
} from './LinearCharacterTypes.js';
import { linearCharacterResidues } from './LinearCharacterDomain.js';
import { specializeLinearCharacter } from './GeneralLinearCharacter.js';
import { OrderedSpecialUnitaryCharacterExpression } from './ordered/OrderedUnitaryCharacter.js';
import type { OrderedUnitaryConstituent } from './ordered/OrderedUnitaryTypes.js';
import { UnitaryCharacterExpression } from './UnitaryCharacter.js';

/** Exact full PGU value with its decorated norm-one scalar-orbit identity. */
export interface SpecializedProjectiveUnitaryCharacter extends SpecializedLinearCharacter {
  readonly rationalKey: string;
}

/** A full PGU irreducible from a scalar-trivial GU pullback, with one unchanged value. */
export class ProjectiveUnitaryCharacterExpression {
  readonly group: RootDatum;
  readonly coset: RootDatumCoset;
  readonly coveringWeights: Matrix;
  readonly lift: UnitaryCharacterExpression;
  readonly character: GeneralLinearJordanCharacter;
  readonly parameter: ProjectiveUnitaryParameter;
  readonly scalarCondition: ProjectiveScalarCondition;
  readonly degree: UnitaryCharacterExpression['degree'];
  readonly characterCoordinates: UnitaryCharacterExpression['characterCoordinates'];
  readonly characterConditions: readonly LinearCharacterCondition[];
  readonly conditions: UnitaryCharacterExpression['conditions'];
  readonly terms: UnitaryCharacterExpression['terms'];

  /** Preserve the full adjoint unitary lattice, supplied class and its decorated scalar stabilizer.
   * The quotient is by the q+1 norm-one scalars in the isometry group.
   * @throws RangeError for an incompatible lattice, scalar stratum, source domain or term budget. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: GeneralLinearJordanCharacter,
    parameter: ProjectiveUnitaryParameter,
    maximumTerms?: number,
  ) {
    if (parameter.kind !== 'projective-unitary') {
      throw new RangeError('Select a marked projective-unitary Jordan class');
    }
    const domain = projectiveUnitaryClassDomain(input);
    this.group = domain.group;
    this.coset = domain.coset;
    const n = domain.weights.length;
    this.coveringWeights = projectiveCharacterLattice(domain.weights, domain.coset.F, -1).weights;
    projectiveScalarOrder(n, parameter.scalarOrder);
    const source = new UnitaryCharacterExpression(
      rootdatum('u', n),
      character,
      parameter.primary,
      maximumTerms,
    );
    this.lift = source;
    this.character = source.character;
    this.parameter = Object.freeze({
      ...parameter,
      primary: source.parameter,
      conditions: source.conditions,
    });
    this.scalarCondition = Object.freeze({
      kind: 'rational-scalar-order',
      order: parameter.scalarOrder,
    });
    this.degree = source.degree;
    this.characterCoordinates = source.characterCoordinates;
    this.characterConditions = Object.freeze([
      ...source.characterConditions,
      Object.freeze({
        kind: 'scalar-trivial' as const,
        weights: Object.freeze(
          source.character.factors.map((f) => f.partition.reduce((a, b) => a + b, 0)),
        ),
        modulus: q.add(1),
      }),
    ]);
    this.conditions = source.conditions;
    this.terms = source.terms;
    Object.freeze(this);
  }

  /** Check the norm-one scalar stabilizer and scalar-trivial central action before projective descent. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedProjectiveUnitaryCharacter {
    const data = projectiveSpectrum(this.parameter, options, -1);
    const value = specializeLinearCharacter(this, data.fieldSize, data.values, options, -1);
    return Object.freeze({
      ...value,
      rationalKey: projectiveRationalKey(
        data.eigenvaluePhases,
        data.fieldSize,
        data.partitions,
        -1,
      ),
    });
  }
}

/** A GU source for one SU row, optionally descending through the SU center to PSU. */
export interface SpecialUnitaryJordanCharacter extends GeneralLinearJordanCharacter {
  /** Require trivial SU central action and evaluate the rational image PSU. */
  readonly descent?: 'psu';
}

/** An individual SU/PSU value retaining its relative determinant-coset and unipotent labels. */
export interface SpecializedSpecialUnitaryCharacter
  extends SpecializedLinearCharacter,
    SpecializedDeterminantJordanClass {}

/** Individual SU values with direct evaluation of extendible rows and ordered split selection. */
export class SpecialUnitaryCharacterExpression {
  readonly kind: 'su' | 'psu';
  readonly group: RootDatum;
  readonly coset: RootDatumCoset;
  readonly lift: UnitaryCharacterExpression;
  readonly character: SpecialUnitaryJordanCharacter;
  readonly parameter: DeterminantJordanClass;
  readonly degree: UnitaryCharacterExpression['degree'];
  readonly characterCoordinates: UnitaryCharacterExpression['characterCoordinates'];
  readonly characterConditions: readonly LinearCharacterCondition[];
  readonly conditions: UnitaryCharacterExpression['conditions'];
  readonly terms: UnitaryCharacterExpression['terms'];
  /** Signed norm-determinant twist vector; adding a multiple gives the same restricted row. */
  readonly determinantTwist: readonly LaurentPolynomial[];

  /** Retain the actual norm-one determinant fibre and impose irreducible restriction and optional PSU descent.
   * @throws RangeError for another lattice, family, source label or an invalid term budget. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: SpecialUnitaryJordanCharacter,
    parameter: DeterminantJordanClass,
    maximumTerms?: number,
  ) {
    if (
      parameter.parameter.kind !== 'special-unitary' ||
      (character.descent !== undefined && character.descent !== 'psu')
    ) {
      throw new RangeError('Select a unitary SU class and optional PSU descent');
    }
    const marked = new DeterminantJordanClass(input, parameter.parameter, parameter.labelPower);
    this.parameter = marked;
    this.group = marked.group;
    this.coset = marked.coset;
    this.kind = 'su';
    if (character.descent === 'psu') {
      this.kind = 'psu';
    }
    const source = new UnitaryCharacterExpression(
      rootdatum('u', marked.dimension),
      character,
      marked.parameter.primary,
      maximumTerms,
    );
    this.lift = source;
    this.character = Object.freeze({
      ...source.character,
      ...(character.descent && { descent: character.descent }),
    });
    this.degree = source.degree;
    this.characterCoordinates = source.characterCoordinates;
    const conditions: LinearCharacterCondition[] = [
      ...source.characterConditions,
      Object.freeze({ kind: 'determinant-stabilizer-trivial' }),
    ];
    if (character.descent === 'psu') {
      conditions.push(
        Object.freeze({
          kind: 'scalar-trivial',
          weights: Object.freeze(
            source.character.factors.map((f) => f.partition.reduce((a, b) => a + b, 0)),
          ),
          modulus: splittingIndex(-1, [{ degree: 1, partition: [marked.dimension] }]),
        }),
      );
    }
    this.characterConditions = Object.freeze(conditions);
    this.determinantTwist = Object.freeze(
      source.character.factors.map((f) =>
        q
          .pow(f.degree)
          .sub((-1) ** f.degree)
          .divExact(q.add(1))
          .mul((-1) ** (f.degree - 1)),
      ),
    );
    this.conditions = marked.conditions;
    this.terms = source.terms;
    Object.freeze(this);
  }

  /** Count constituents using the decorated dual spectrum and the q+1 determinant group. */
  restrictionIndex(fieldSize: number | bigint, character?: readonly (number | bigint)[]): number {
    return linearCharacterResidues(
      this.character,
      this.characterCoordinates,
      this.lift.characterConditions,
      finiteField(fieldSize, 0).q,
      character,
      -1,
    ).stabilizer.rationalOrder;
  }

  /** Select one constituent using the norm-one determinant action and the Hermitian cut of the class origin.
   * The row index uses the regular-datum convention in the unitary trace guide.
   * @throws RangeError for an invalid self-twist certificate, origin, index or term budget. */
  orderedConstituent(
    selection: OrderedUnitaryConstituent,
    maximumTerms?: number,
  ): OrderedSpecialUnitaryCharacterExpression {
    return new OrderedSpecialUnitaryCharacterExpression(this, selection, maximumTerms);
  }

  /** Evaluate one irreducible restriction and retain its rational SU and PSU labels.
   * @throws RangeError for a splitting GU restriction, invalid class or a failed PSU central condition. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedSpecialUnitaryCharacter {
    const label = this.parameter.specialize(options);
    const data = validatedEigenvalues(
      this.parameter.parameter.primary.map((p) => p.element),
      this.conditions,
      options,
    );
    return Object.freeze({
      ...specializeLinearCharacter(this, data.q, data.values, options, -1),
      ...label,
    });
  }
}

/** Construct an ordinary full-PGU value from a scalar-trivial GU row.
 * @throws RangeError for incompatible adjoint unitary data or invalid class/character domains. */
export function projectiveUnitaryCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GeneralLinearJordanCharacter,
  parameter: ProjectiveUnitaryParameter,
  maximumTerms?: number,
): ProjectiveUnitaryCharacterExpression {
  return new ProjectiveUnitaryCharacterExpression(input, character, parameter, maximumTerms);
}

/** Construct a GU-extendible SU value with optional descent to its rational image PSU.
 * Specialization guards nontrivial restriction splitting.
 * @throws RangeError for incompatible determinant-one data or invalid class/character domains. */
export function specialUnitaryCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: SpecialUnitaryJordanCharacter,
  parameter: DeterminantJordanClass,
  maximumTerms?: number,
): SpecialUnitaryCharacterExpression {
  return new SpecialUnitaryCharacterExpression(input, character, parameter, maximumTerms);
}
