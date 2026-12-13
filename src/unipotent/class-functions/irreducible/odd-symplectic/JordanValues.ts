import { Rational } from '../../../../algebra/Rational.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { symplecticJordanPolynomials } from '../SymplecticJordanPolynomials.js';
import {
  prepareSymplecticValueClass,
  specializeSymplecticValueClass,
  type PreparedSymplecticValueClass,
} from '../SymplecticValueForms.js';
import type {
  UnipotentCharacterValueOptions,
  UnipotentCharacterValueCondition,
} from '../UnipotentCharacterValueTypes.js';
import type {
  SymplecticJordanValueData,
  SymplecticJordanValueParameter,
  SymplecticUnipotentValueSpecialization,
  SpecializedSymplecticJordanValues,
} from './OddTypes.js';

/**
 * Actual unipotent values on supplied split Sp, GSp and adjoint-C Jordan classes.
 * The exact spectral Levi and residual-core reconstruction is shared across
 * forms. Odd nonsquare multipliers with Frobenius-exchanged self-dual factors
 * remain explicit unsupported cases; no uniform projection substitutes for them.
 */
export class SymbolicSymplecticJordanValues implements SymplecticJordanValueData {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly parameter: SymplecticJordanValueData['parameter'];
  readonly characteristic: 0 | 2;
  readonly selfDualUnipotentOrbit?: NonNullable<
    SymplecticJordanValueData['selfDualUnipotentOrbit']
  >;
  readonly projectiveParameter?: NonNullable<SymplecticJordanValueData['projectiveParameter']>;
  readonly classInfo?: NonNullable<SymplecticJordanValueData['classInfo']>;
  readonly characters: SymplecticJordanValueData['characters'];
  readonly characterIndices: readonly number[];
  readonly scalar: SymplecticJordanValueData['scalar'];
  readonly uniform: SymplecticJordanValueData['uniform'];
  readonly almost: SymplecticJordanValueData['almost'];
  readonly classConditions: SymplecticJordanValueData['classConditions'];
  readonly conditions: SymplecticJordanValueData['conditions'];
  private readonly prepared: PreparedSymplecticValueClass;

  /** Construct polynomials without selecting a field or evaluating the supplied primary marks. */
  constructor(
    input: RootDatum | RootDatumCoset,
    parameter: SymplecticJordanValueParameter,
    options: UnipotentCharacterValueOptions = {},
  ) {
    const prepared = prepareSymplecticValueClass(input, parameter, options);
    const values = symplecticJordanPolynomials(
      input,
      prepared.data.parameter,
      prepared.characteristic,
      options.scope,
    );
    this.group = prepared.form.group;
    if (prepared.form.coset !== undefined) {
      this.coset = prepared.form.coset;
    }
    this.parameter = prepared.data.parameter;
    this.characteristic = prepared.characteristic;
    if (prepared.data.selfDualUnipotentOrbit !== undefined) {
      this.selfDualUnipotentOrbit = prepared.data.selfDualUnipotentOrbit;
    }
    if (prepared.projective !== undefined) {
      this.projectiveParameter = prepared.projective.parameter;
      this.classInfo = prepared.projective.classInfo;
    }
    this.characters = values.characters;
    this.characterIndices = values.characterIndices;
    this.scalar = values.scalar;
    this.uniform = values.uniform;
    this.almost = values.almost;
    this.classConditions = prepared.data.conditions;
    let kind: 'characteristic-is' | 'characteristic-not' = 'characteristic-not';
    if (this.characteristic === 2) {
      kind = 'characteristic-is';
    }
    const conditions: UnipotentCharacterValueCondition[] = [Object.freeze({ kind, prime: 2 })];
    this.conditions = Object.freeze(conditions);
    this.prepared = prepared;
    Object.freeze(this);
  }

  /** Validate the field, supplied marks and rational family before evaluating every row. */
  specialize(options: SymplecticUnipotentValueSpecialization): SpecializedSymplecticJordanValues {
    const q = specializeSymplecticValueClass(this.prepared, options);
    return Object.freeze({
      fieldSize: q,
      scalar: Object.freeze(this.scalar.map((value) => Rational.of(value.evaluate(q)).toBigInt())),
      uniform: Object.freeze(this.uniform.map((value) => Rational.of(value.evaluate(q)))),
    });
  }
}
