// Partitions and closure conventions use MIT Chevie.jl's classical tables.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import {
  ordinaryOrthogonalAmbient,
  orthogonalRootClassPermutation,
} from '../../type-d/OrthogonalClassActions.js';
import { signedOrdinaryGreenRow, signedRootFrame } from '../characters/SignedWords.js';
import { typeDOrdinaryGreenRow } from '../../type-d/TypeDGreenRows.js';
import type { ICCSeriesData } from '../../green/ICCTypes.js';
import { SpinValues, type SpinValueFamily } from './SpinValues.js';
import { spinBValueFamily, spinDValueFamily } from './SpinData.js';
import { halfSpinValueFamily } from './HalfSpinData.js';
import type { FiniteField } from '../../FiniteField.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { classicalClosureCovers } from '../springer/ClassicalClassParameters.js';
import type {
  UnipotentClass,
  UnipotentClassMetadata,
  UnipotentFamily,
  UnipotentValueProvider,
} from '../../UnipotentFamily.js';

type SpinForm = 'spin' | 'halfspin0' | 'halfspin1';

interface ComponentStructure {
  readonly componentGroupOrder: number;
  readonly componentGroupIsAbelian: boolean;
  readonly componentGroupInvariantFactors?: readonly number[];
  readonly componentGroupCenterInvariantFactors: readonly number[];
}

type SpinClass = UnipotentClass & ComponentStructure;

/**
 * Geometric component order and abelian invariant factors, before Frobenius descent.
 * For an SO partition, odd block multiplicities give factors O(m); even blocks give
 * connected symplectic factors. A repeated odd block puts the covering kernel -1 in
 * the identity component. Otherwise the even Clifford products give a double cover
 * of the SO component group (Lusztig, Character sheaves on disconnected groups, II, §14.1).
 */
function component(c: UnipotentClass, form: SpinForm, rank: number): ComponentStructure {
  const odd = c.partition.filter((x) => x % 2 !== 0),
    sizes = [...new Set(odd)];
  const distinct = sizes.length === odd.length;
  let order = c.componentGroupOrder,
    abelian = true,
    cyclicFour = false;

  if (form === 'spin') {
    if (distinct) {
      order *= 2;
      // Products of two odd block volumes anticommute when they share one block.
      // With two blocks the square is (-1)^rank: even blocks occur in pairs and
      // contribute a multiple of four to the natural representation's dimension.
      abelian = sizes.length <= 2;
      cyclicFour = sizes.length === 2 && rank % 2 !== 0;
    }
  } else if (sizes.length === 0) {
    // The two very-even classes are exchanged by the spin-node graph automorphism.
    // The chosen half-spin weight distinguishes which central kernel survives.
    let survivingClass = '-';

    if (form === 'halfspin0') {
      survivingClass = '+';
    }

    if (c.name.endsWith(survivingClass)) {
      order = 2;
    } else {
      order = 1;
    }
  } else if (distinct) {
    // Quotient by a volume lift of -I. The commutator -1 survives for >=4 blocks.
    abelian = sizes.length <= 2;
  } else if (sizes.some((x) => odd.filter((y) => y === x).length % 2 !== 0)) {
    // In SO, -I has determinant (-1)^m on each odd multiplicity space.
    // Its component is nontrivial exactly when one such m is odd.
    order /= 2;
  }

  if (!Number.isSafeInteger(order)) {
    throw new RangeError('Component group exceeds safe indexing');
  }

  const structure = {
    componentGroupOrder: order,
    componentGroupIsAbelian: abelian,
  };

  if (abelian) {
    let factors: number[];

    if (cyclicFour) {
      factors = [4];
    } else {
      factors = Array.from({ length: Math.log2(order) }, () => 2);
    }

    return {
      ...structure,
      componentGroupInvariantFactors: Object.freeze(factors),
      componentGroupCenterInvariantFactors: Object.freeze(factors),
    };
  }

  // The commutator pairing on even subsets has radical <full volume> for an
  // even number of odd blocks, and zero radical for an odd number. The central
  // extension always contains -1. Half-spin kills a volume lift, leaving <-1>.
  let center = [2];

  if (form === 'spin' && sizes.length % 2 === 0) {
    if (rank % 2 === 0) {
      center = [2, 2];
    } else {
      center = [4];
    }
  }

  return { ...structure, componentGroupCenterInvariantFactors: Object.freeze(center) };
}

/**
 * Rank-general odd-characteristic Spin/half-spin geometric records and closures.
 * Pure Springer series and field-aware rational labels retain full geometric component indices for split and supported graph-twisted forms.
 * Orders and abelian structures refer to full geometric centralizers. In particular
 * odd-rank D has regular C4, independently of q and of Frobenius filtering in the oracle.
 */
export class SpinUnipotentFamily implements UnipotentFamily {
  readonly geometricClasses: readonly SpinClass[];
  readonly classMetadata: UnipotentClassMetadata;
  private readonly form: SpinForm;
  private readonly rank: number;
  private readonly twisted: boolean;
  private readonly valueFamily: SpinValueFamily;

  /**
   * Use SO partitions and the actual central quotient. Verified class capabilities
   * add full component labels independently of tables; a D twist retains stable classes.
   */
  constructor(
    private readonly group: RootDatum,
    form: SpinForm,
    private readonly coset?: RootDatumCoset,
  ) {
    const rank = group.semisimpleRank;
    this.form = form;
    this.rank = rank;
    this.twisted = coset !== undefined;

    if (group.components[0].type === 'B') {
      this.valueFamily = spinBValueFamily(group);
    } else if (form === 'spin') {
      this.valueFamily = spinDValueFamily(group, coset);
    } else {
      this.valueFamily = halfSpinValueFamily(group, form, coset);
    }

    const classData = this.valueFamily.classData?.();

    this.geometricClasses = Object.freeze(
      this.valueFamily.geometricClasses.map((c, i) => {
        const record = {
          partition: c.partition,
          name: c.name,
          dimension: c.dimension,
          dimBu: c.dimBu,
          ...component(c, form, rank),
        };

        if (classData === undefined) {
          return Object.freeze(record);
        }

        return Object.freeze({
          ...record,
          componentClassNames: classData.components[i].classNames,
          componentCharacterNames: classData.components[i].characterNames,
        });
      }),
    );

    if (classData === undefined) {
      this.classMetadata = Object.freeze({
        closureCovers: classicalClosureCovers(this.geometricClasses),
      });
    } else {
      this.classMetadata = classData.metadata;
    }

    Object.freeze(this);
  }

  /**
   * Select verified odd-field class metadata while retaining full geometric indices.
   * Spin B and half-spin components have inner odd-field action. Spin D uses
   * q times the actual diagram action on its integral center; nonfixed faithful
   * characters are removed and rational labels retain full component indices.
   * @throws RangeError for even fields or a form without verified labeled metadata.
   */
  classMetadataAt(field: FiniteField): UnipotentClassMetadata {
    if (this.valueFamily.classData === undefined) {
      throw new RangeError('Field-dependent class metadata is unavailable for this Spin form');
    }

    return this.valueFamily.classData(field).metadata;
  }

  /**
   * Certify an embedded natural-vector action in the actual D lattice. D4 can
   * have a half-spin canonical frame; its weighted diagrams transport the
   * ordinary isometry action while preserving every geometric/component index.
   * Other Spin and higher half-spin forms remain outside this certificate.
   */
  rationalClassPermutation(
    rootPermutation: readonly number[],
    field: FiniteField,
    ambient: RootDatum,
  ): readonly number[] | undefined {
    if (field.characteristic === 2 || !ordinaryOrthogonalAmbient(ambient)) {
      return undefined;
    }
    const columns = this.classMetadataAt(field).rationalClasses;
    if (columns === undefined) {
      return undefined;
    }
    return orthogonalRootClassPermutation(
      this.group,
      rootPermutation,
      this.geometricClasses,
      columns,
    );
  }

  /** Index an ordinary B or D torus word in the exact field-aware table's principal block. */
  ordinaryGreenRow(word: readonly number[], field: FiniteField): number {
    this.classMetadataAt(field);
    return this.symbolicOrdinaryGreenRow(word);
  }

  /** Retain split-class parity and the actual order-two root action without computing Green factors. */
  symbolicOrdinaryGreenRow(word: readonly number[]): number {
    if (this.group.components[0].type === 'B') {
      return signedOrdinaryGreenRow(signedRootFrame(this.group, 'B'), word);
    }
    return typeDOrdinaryGreenRow(this.group, word, this.coset);
  }

  /**
   * Construct a verified standalone ICC series with the geometric Spin component basis.
   * The selected family supplies its local systems and reuses the Green factor cache.
   * @throws RangeError when ICC metadata has not been verified for the form.
   */
  iccSeries(index: number, field?: FiniteField): ICCSeriesData {
    if (this.valueFamily.iccSeries === undefined) {
      throw new RangeError('ICC series are not yet available for this Spin form');
    }

    return this.valueFamily.iccSeries(index, field);
  }

  /**
   * Count F-twisted conjugacy classes in each full geometric component group.
   * Frobenius fixes the odd-block determinant signs. When the Spin kernel
   * survives, its remaining action is a sign character on even Clifford words.
   * Inner sign characters leave the ordinary class count unchanged. The one
   * possible outer character negates the full volume, pairing every class lift.
   * In even natural dimension that volume transforms by q, composed with
   * inversion for the graph twist. Half-spin has a nondegenerate commutator
   * pairing after quotienting the volume, so its remaining action is inner.
   */
  rationalClassCounts(field: FiniteField): readonly number[] {
    if (field.characteristic === 2) {
      throw new RangeError('Spin component descent requires odd characteristic');
    }

    return Object.freeze(
      this.geometricClasses.map((c) => {
        const odd = c.partition.filter((part) => part % 2 !== 0);
        const distinct = new Set(odd).size === odd.length;
        const fieldInvertsVolume = this.rank % 2 !== 0 && field.q % 4n === 3n;
        const outer =
          this.form === 'spin' &&
          distinct &&
          odd.length !== 0 &&
          odd.length % 2 === 0 &&
          fieldInvertsVolume !== this.twisted;

        if (outer) {
          return c.componentGroupOrder / 2;
        }

        if (c.componentGroupIsAbelian) {
          return c.componentGroupOrder;
        }

        // Every noncentral Clifford word has the two conjugates x and -x.
        const centerOrder = c.componentGroupCenterInvariantFactors.reduce((a, b) => a * b, 1);
        return (c.componentGroupOrder + centerOrder) / 2;
      }),
    );
  }

  /**
   * Select rank-general Spin and half-spin values with the field's actual central-character action.
   * Geometric metadata stays independent of this field-selected table capability.
   */
  valueProvider(field?: FiniteField): UnipotentValueProvider {
    return new SpinValues(this.valueFamily, field);
  }
}
