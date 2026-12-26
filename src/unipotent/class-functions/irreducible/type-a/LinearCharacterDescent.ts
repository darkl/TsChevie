import { OrderedSpecialLinearCharacterExpression } from './ordered/OrderedLinearCharacter.js';
import type { OrderedLinearConstituent } from './ordered/OrderedLinearTypes.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { projectiveLinearClassDomain } from '../../GeneralLinearClassFrame.js';
import { projectiveCharacterLattice } from '../../symbolic/signed-cycles/ProjectiveTorusLattice.js';
import { projectiveScalarOrder } from '../../catalogs/projective/ProjectiveCatalogOperations.js';
import {
  projectiveSpectrum,
  projectiveRationalKey,
} from '../../catalogs/projective/ScalarStabilizer.js';
import type {
  ProjectiveLinearParameter,
  ProjectiveScalarCondition,
} from '../../catalogs/projective/ProjectiveLinearTypes.js';
import { DeterminantJordanClass } from '../../catalogs/DeterminantClassLabels.js';
import type { SpecializedDeterminantJordanClass } from '../../catalogs/DeterminantClassLabels.js';
import { splittingIndex } from '../../catalogs/DeterminantJordanCounts.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { finiteField } from '../../../FiniteField.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import {
  GeneralLinearCharacterExpression,
  specializeLinearCharacter,
} from './GeneralLinearCharacter.js';
import { linearCharacterResidues } from './LinearCharacterDomain.js';
import type {
  GeneralLinearJordanCharacter,
  LinearCharacterCondition,
  SpecializedLinearCharacter,
} from './LinearCharacterTypes.js';

/** A PGL value retaining the exact decorated scalar-orbit identity of its supplied lift. */
export interface SpecializedProjectiveLinearCharacter extends SpecializedLinearCharacter {
  readonly rationalKey: string;
}

/** An actual PGL irreducible from a scalar-trivial GL pullback. */
export class ProjectiveLinearCharacterExpression {
  readonly group: RootDatum;
  readonly coset: RootDatumCoset;
  readonly coveringWeights: Matrix;
  readonly lift: GeneralLinearCharacterExpression;
  readonly character: GeneralLinearJordanCharacter;
  readonly parameter: ProjectiveLinearParameter;
  readonly scalarCondition: ProjectiveScalarCondition;
  readonly degree: GeneralLinearCharacterExpression['degree'];
  readonly characterCoordinates: GeneralLinearCharacterExpression['characterCoordinates'];
  readonly characterConditions: readonly LinearCharacterCondition[];
  readonly conditions: GeneralLinearCharacterExpression['conditions'];
  readonly terms: GeneralLinearCharacterExpression['terms'];

  /** Retain the adjoint lattice and marked projective class, with one unchanged GL value.
   * @throws RangeError for invalid adjoint data, scalar stratum or GL source parameters. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: GeneralLinearJordanCharacter,
    parameter: ProjectiveLinearParameter,
    maximumTerms?: number,
  ) {
    const domain = projectiveLinearClassDomain(input);
    this.group = domain.group;
    this.coset = domain.coset;
    const n = domain.weights.length;
    this.coveringWeights = projectiveCharacterLattice(domain.weights, domain.coset.F, 1).weights;
    projectiveScalarOrder(n, parameter.scalarOrder);
    const source = new GeneralLinearCharacterExpression(
      rootdatum('gl', n),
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
        modulus: q.sub(1),
      }),
    ]);
    this.conditions = source.conditions;
    this.terms = source.terms;
    Object.freeze(this);
  }

  /** Validate the decorated scalar stabilizer and central character before exact descent. */
  specialize(
    options: DeligneLusztigExpressionSpecialization,
  ): SpecializedProjectiveLinearCharacter {
    const data = projectiveSpectrum(this.parameter, options);
    const value = specializeLinearCharacter(this, data.fieldSize, data.values, options);
    return Object.freeze({
      ...value,
      rationalKey: projectiveRationalKey(data.eigenvaluePhases, data.fieldSize, data.partitions),
    });
  }
}

/** A GL source for SL rows, with optional descent of central-trivial constituents to PSL. */
export interface SpecialLinearJordanCharacter extends GeneralLinearJordanCharacter {
  /** Require trivial action of the SL center and evaluate its rational image PSL. */
  readonly descent?: 'psl';
}

/** An individual SL or PSL value with the original rational determinant-coset label retained. */
export interface SpecializedSpecialLinearCharacter
  extends SpecializedLinearCharacter,
    SpecializedDeterminantJordanClass {}

/** An SL/PSL source with direct evaluation for an irreducible restriction and ordered split selection. */
export class SpecialLinearCharacterExpression {
  readonly kind: 'sl' | 'psl';
  readonly group: RootDatum;
  readonly coset: RootDatumCoset;
  readonly lift: GeneralLinearCharacterExpression;
  readonly character: SpecialLinearJordanCharacter;
  readonly parameter: DeterminantJordanClass;
  readonly degree: GeneralLinearCharacterExpression['degree'];
  readonly characterCoordinates: GeneralLinearCharacterExpression['characterCoordinates'];
  readonly characterConditions: readonly LinearCharacterCondition[];
  /** Adding an integer multiple of this vector gives the same restricted character. */
  readonly determinantTwist: readonly LaurentPolynomial[];
  readonly conditions: GeneralLinearCharacterExpression['conditions'];
  readonly terms: GeneralLinearCharacterExpression['terms'];

  /** Keep the supplied determinant fibre and expose the irreducibility condition before q is chosen.
   * @throws RangeError for a different family, lattice or source label. */
  constructor(
    input: RootDatum | RootDatumCoset,
    character: SpecialLinearJordanCharacter,
    parameter: DeterminantJordanClass,
    maximumTerms?: number,
  ) {
    if (
      parameter.parameter.kind !== 'special-linear' ||
      (character.descent !== undefined && character.descent !== 'psl')
    ) {
      throw new RangeError('Select a split SL class and optional PSL descent');
    }
    const marked = new DeterminantJordanClass(input, parameter.parameter, parameter.labelPower);
    this.parameter = marked;
    this.group = marked.group;
    this.coset = marked.coset;
    this.kind = 'sl';
    if (character.descent === 'psl') {
      this.kind = 'psl';
    }
    const source = new GeneralLinearCharacterExpression(
      rootdatum('gl', marked.dimension),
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
    if (character.descent === 'psl') {
      conditions.push(
        Object.freeze({
          kind: 'scalar-trivial',
          weights: Object.freeze(
            source.character.factors.map((f) => f.partition.reduce((a, b) => a + b, 0)),
          ),
          modulus: splittingIndex(1, [{ degree: 1, partition: [marked.dimension] }]),
        }),
      );
    }
    this.characterConditions = Object.freeze(conditions);
    this.determinantTwist = Object.freeze(
      source.character.factors.map((f) => q.pow(f.degree).sub(1).divExact(q.sub(1))),
    );
    this.conditions = marked.conditions;
    this.terms = source.terms;
    Object.freeze(this);
  }

  /** Count individual constituents of the GL restriction, using the full decorated dual spectrum.
   * This check is independent of the supplied class and the PSL central condition. */
  restrictionIndex(fieldSize: number | bigint, character?: readonly (number | bigint)[]): number {
    return linearCharacterResidues(
      this.character,
      this.characterCoordinates,
      this.lift.characterConditions,
      finiteField(fieldSize, 0).q,
      character,
    ).stabilizer.rationalOrder;
  }

  /** Select a split constituent with a fixed Whittaker index and the Jordan determinant of the class origin.
   * The supplied permutation is translation by 1/h on dual slots in factor then Frobenius order.
   * @throws RangeError for an invalid certificate or a symbolic term budget overflow. */
  orderedConstituent(
    selection: OrderedLinearConstituent,
    maximumTerms?: number,
  ): OrderedSpecialLinearCharacterExpression {
    return new OrderedSpecialLinearCharacterExpression(this, selection, maximumTerms);
  }

  /** Verify the marked class, the individual-row condition and optional PSL central descent.
   * @throws RangeError when an ordered split-constituent trace would be needed. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedSpecialLinearCharacter {
    const label = this.parameter.specialize(options);
    const data = validatedEigenvalues(
      this.parameter.parameter.primary.map((p) => p.element),
      this.conditions,
      options,
    );
    return Object.freeze({
      ...specializeLinearCharacter(this, data.q, data.values, options),
      ...label,
    });
  }
}

/** Construct an ordinary PGL expression on a supplied decorated scalar-orbit family.
 * Specialization enforces scalar-triviality of its GL pullback. */
export function projectiveLinearCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: GeneralLinearJordanCharacter,
  parameter: ProjectiveLinearParameter,
  maximumTerms?: number,
): ProjectiveLinearCharacterExpression {
  return new ProjectiveLinearCharacterExpression(input, character, parameter, maximumTerms);
}

/** Construct an individual extendible SL character on a rational determinant-coset label.
 * Specialization rejects split GL restrictions and enforces any PSL descent condition. */
export function specialLinearCharacterExpression(
  input: RootDatum | RootDatumCoset,
  character: SpecialLinearJordanCharacter,
  parameter: DeterminantJordanClass,
  maximumTerms?: number,
): SpecialLinearCharacterExpression {
  return new SpecialLinearCharacterExpression(input, character, parameter, maximumTerms);
}
