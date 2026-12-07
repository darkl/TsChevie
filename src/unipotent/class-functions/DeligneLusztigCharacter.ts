import { LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../algebra/Matrix.js';
import { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import { finiteField } from '../FiniteField.js';
import { lusztigInduction } from '../levi/lusztig/Lusztig.js';
import { integralTypeAPolynomial } from '../type-a/TypeAFactorization.js';
import { generalLinearClassFrame } from './GeneralLinearClassFrame.js';
import {
  generalLinearClassInfo,
  generalLinearClassParameter,
  generalLinearClassTypes,
  generalLinearOrder,
} from './GeneralLinearClasses.js';
import { generalLinearDeligneLusztigValue } from './GeneralLinearDeligneLusztig.js';
import type {
  GeneralLinearClassInfo,
  GeneralLinearClassType,
  NumericDeligneLusztigCharacter,
  NumericGeneralLinearClassInfo,
} from './DeligneLusztigTypes.js';

/**
 * The full class function R_T^GL_n(1), with signed Deligne--Lusztig normalization.
 * A primary type records distinct irreducible polynomials by degree and Jordan
 * partition. The trivial torus character makes values independent of their
 * coefficients, so this finite type catalog groups all actual conjugacy classes.
 * classMultiplicity retains their numbers at each q. Both semisimple and mixed
 * classes are included; a single degree-one primary block recovers Green values.
 * Value queries are lazy and use the existing shared type-A Green factors.
 */
export class DeligneLusztigCharacter {
  /** Original paired GL_n root datum, including its full central lattice. */
  readonly group: RootDatum;
  /** Original identity Frobenius coset, when explicitly supplied. */
  readonly coset?: RootDatumCoset;
  /** Natural weights forming a certified unimodular basis in the input character lattice. */
  readonly naturalWeights: Matrix;
  /** Full-rank rational maximal torus in the original ambient lattices. */
  readonly torus: RootDatum;
  /** Full torus Frobenius, constructed from the caller's written Weyl word. */
  readonly torusCoset: RootDatumCoset;
  /** Zero-based simple reflections in the original input frame. */
  readonly twistWord: readonly number[];
  /** Cycle lengths of the rational torus, in descending order. */
  readonly torusPartition: readonly number[];
  /** Unipotent-character labels parallel to decomposition. */
  readonly characterNames: readonly string[];
  /** Exact signed coefficients in the orthonormal unipotent-character basis. */
  readonly decomposition: readonly bigint[];
  /** Signed degree epsilon_G epsilon_T |G|_(p')/|T|. */
  readonly degree: LaurentPolynomial;
  /** Full finite-group order |GL_n(q)|, including its p-part. */
  readonly groupOrder: LaurentPolynomial;
  private readonly table = new Map<string, readonly LaurentPolynomial[]>();

  /**
   * Construct R_T^GL_n(1) from a split GL datum and a Weyl word; omission selects
   * the split maximal torus. Integral basis changes and reordered paired roots
   * are certified against the natural GL lattice. An explicit identity coset
   * is retained. The library's torus Lusztig induction supplies the decomposition.
   * @throws RangeError for another isogeny form, nonidentity Frobenius, or an invalid word.
   * @example deligneLusztigCharacter(rootdatum('gl',2),[0]).value([{degree:2,partition:[1]}]).toString(); // "2"
   */
  constructor(input: RootDatum | RootDatumCoset, word: readonly number[] = []) {
    let group: RootDatum;
    if (input instanceof RootDatumCoset) {
      group = input.W;
      this.coset = input;
    } else {
      group = input;
    }
    this.group = group;
    this.naturalWeights = generalLinearClassFrame(group, this.coset);
    const induction = lusztigInduction(input, [], word);
    this.torus = induction.levi;
    this.torusCoset = induction.leviCoset;
    this.twistWord = induction.twistWord;
    this.torusPartition = Object.freeze(
      induction.factors.map((f) => f.extensionDegree).sort((a, b) => b - a),
    );
    this.characterNames = induction.columnNames;
    this.decomposition = induction.scalar[0];
    this.degree = integralTypeAPolynomial(induction.inducedDegrees[0]);
    this.groupOrder = generalLinearOrder(group.rank);
    Object.freeze(this);
  }

  /** Complete q-independent catalog of rational Jordan types, constructed on first access. */
  get classTypes(): readonly GeneralLinearClassInfo[] {
    return generalLinearClassTypes(this.group.rank);
  }

  /** Full character values parallel to classTypes; each polynomial applies to every class of that type. */
  get values(): readonly LaurentPolynomial[] {
    let values = this.table.get('values');
    if (values === undefined) {
      values = Object.freeze(this.classTypes.map((c) => this.value(c.parameter)));
      this.table.set('values', values);
    }
    return values;
  }

  /**
   * Evaluate on an arbitrary rational Jordan type, as an exact polynomial in q.
   * Each primary entry represents a distinct nonzero irreducible polynomial;
   * repeated identical entries denote different polynomials of the same degree.
   * For example diag(a,b), a!=b in F_q^*, has two degree-one [1] entries.
   * @throws RangeError for a malformed partition, nonpositive degree or incorrect total dimension.
   */
  value(parameter: GeneralLinearClassType): LaurentPolynomial {
    const normalized = generalLinearClassParameter(this.group.rank, parameter);
    return generalLinearDeligneLusztigValue(this.torusPartition, normalized);
  }

  /**
   * Return centralizer order, individual class size and class multiplicity for one type.
   * The multiplicity is a rational polynomial which vanishes at fields with too
   * few irreducible polynomials; value() keeps the generic polynomial formal.
   * @throws RangeError for a malformed type or incorrect total dimension.
   */
  classInfo(parameter: GeneralLinearClassType): GeneralLinearClassInfo {
    return generalLinearClassInfo(this.group.rank, parameter);
  }

  /**
   * Exact full-group scalar product, using the orthonormal unipotent-character basis.
   * Different torus types are orthogonal; the self-product is the Weyl centralizer order.
   * This operation leaves all class-value and Green matrices lazy.
   * @throws RangeError if the natural GL dimensions differ.
   */
  scalarProduct(other: DeligneLusztigCharacter): bigint {
    if (other.group.rank !== this.group.rank) {
      throw new RangeError('Class-function scalar products require the same GL dimension');
    }
    return this.decomposition.reduce((sum, c, i) => sum + c * other.decomposition[i], 0n);
  }

  /**
   * Specialize at a prime power q and retain every realizable class type, its
   * number of actual classes, individual class size and exact bigint value.
   * @throws RangeError for an invalid field or a value query on an unrealizable type.
   */
  specialize(fieldSize: number | bigint): NumericDeligneLusztigCharacter {
    const field = finiteField(fieldSize, 0);
    const source = this;
    let classes: readonly NumericGeneralLinearClassInfo[] | undefined;
    let values: readonly bigint[] | undefined;
    const extra: { readonly coset?: RootDatumCoset } = {};
    let context = extra;
    if (this.coset !== undefined) {
      context = { coset: this.coset };
    }
    return Object.freeze({
      ...context,
      group: this.group,
      fieldSize: field.q,
      characteristic: field.characteristic,
      frobeniusPower: field.exponent,
      degree: this.degree.evaluate(field.q).toBigInt(),
      torusPartition: this.torusPartition,
      get classTypes(): readonly NumericGeneralLinearClassInfo[] {
        if (classes === undefined) {
          classes = Object.freeze(
            source.classTypes.flatMap((c) => {
              const count = c.classMultiplicity.evaluate(field.q).toBigInt();
              if (count === 0n) {
                return [];
              }
              return [
                Object.freeze({
                  name: c.name,
                  parameter: c.parameter,
                  centralizerOrder: c.centralizerOrder.evaluate(field.q).toBigInt(),
                  classSize: c.classSize.evaluate(field.q).toBigInt(),
                  classMultiplicity: count,
                }),
              ];
            }),
          );
        }
        return classes;
      },
      get values(): readonly bigint[] {
        if (values === undefined) {
          values = Object.freeze(
            this.classTypes.map((c) => source.value(c.parameter).evaluate(field.q).toBigInt()),
          );
        }
        return values;
      },
      value(parameter: GeneralLinearClassType): bigint {
        if (source.classInfo(parameter).classMultiplicity.evaluate(field.q).toBigInt() === 0n) {
          throw new RangeError('The class type is not realizable at this field size');
        }
        return source.value(parameter).evaluate(field.q).toBigInt();
      },
    });
  }
}

/**
 * Construct the full GL_n class function R_T(1) from a torus Weyl word.
 * Values, degrees and class cardinalities are exact polynomials; specialize(q)
 * returns bigint values on every realizable rational Jordan type.
 * @throws RangeError for an uncertified GL lattice, nonidentity Frobenius or invalid word.
 * @example deligneLusztigCharacter(rootdatum('gl',2)).specialize(3).degree; // 4n
 */
export function deligneLusztigCharacter(
  input: RootDatum | RootDatumCoset,
  word: readonly number[] = [],
): DeligneLusztigCharacter {
  return new DeligneLusztigCharacter(input, word);
}
