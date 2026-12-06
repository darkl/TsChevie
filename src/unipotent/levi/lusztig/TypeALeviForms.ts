// Preferred unitary extensions and Fourier signs follow MIT Chevie.jl tbl/weyl2a.jl and Lusztig.jl.
// Frank Luebeck & Jean Michel (C) 1992--2001; Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import { typeAEnnola, type TypeADegreeBounds } from '../../type-a/TypeADegrees.js';
import { typeAFrobeniusAction } from '../../type-a/TypeAFrobenius.js';
import { typeAOrderProduct } from '../../type-a/TypeAProducts.js';
import type { RationalLeviFactor } from './LusztigTypes.js';

/** Split/unitary operations used by the common rational-Levi Schur calculation. */
export interface TypeALeviForm {
  readonly unitary: boolean;
  factorInput(size: number): RootDatum | RootDatumCoset;
  orderProduct(size: number): LaurentPolynomial;
  splitRank(size: number): number;
  characterSign(bounds: TypeADegreeBounds): bigint;
  naturalPermutation(image: readonly number[]): readonly number[];
  orbitForm(length: number): TypeALeviForm;
}

const unitaryOrders = new Map<number, LaurentPolynomial>();

function unitaryOrderProduct(size: number): LaurentPolynomial {
  let product = unitaryOrders.get(size);

  if (product === undefined) {
    // prod(q^i-(-1)^i) = (-1)^(sum i) prod((-q)^i-1).
    product = typeAEnnola(typeAOrderProduct(size), (size * (size + 1)) / 2);
    unitaryOrders.set(size, product);
  }

  return product;
}

const splitForm: TypeALeviForm = Object.freeze({
  unitary: false,
  factorInput: (size: number): RootDatum => rootdatum('gl', size),
  orderProduct: typeAOrderProduct,
  splitRank: (size: number): number => size,
  characterSign: (_bounds: TypeADegreeBounds): bigint => 1n,
  naturalPermutation: (image: readonly number[]): readonly number[] => image,
  orbitForm: (_length: number): TypeALeviForm => splitForm,
});

const unitaryForm: TypeALeviForm = Object.freeze({
  unitary: true,
  factorInput: (size: number): RootDatum | RootDatumCoset => rootdatum('u', size),
  orderProduct: unitaryOrderProduct,
  splitRank: (size: number): number => Math.floor(size / 2),
  characterSign: (bounds: TypeADegreeBounds): bigint => {
    // Preferred extension contributes (-1)^a, Fourier contributes (-1)^(a+A).
    if (bounds.A % 2 === 0) {
      return 1n;
    }

    return -1n;
  },
  naturalPermutation: (image: readonly number[]): readonly number[] =>
    image.map((i) => image.length - 1 - i),
  orbitForm: (length: number): TypeALeviForm => {
    if (length % 2 === 0) {
      return splitForm;
    }

    return unitaryForm;
  },
});

const forms: ReadonlyMap<string, TypeALeviForm> = new Map([
  ['split', splitForm],
  ['unitary', unitaryForm],
]);

/** Select the normalized ambient root action once; root-trivial central actions stay on the actual datum. */
export function typeALeviForm(group: RootDatum, coset?: RootDatumCoset): TypeALeviForm {
  const form = forms.get(typeAFrobeniusAction(group, coset) ?? '');

  if (form === undefined) {
    throw new RangeError('Levi tables require split or unitary type-A root Frobenius');
  }

  return form;
}

/** Read the form of one rational factor; omission retains the established split-factor representation. */
export function typeALeviFactorForm(factor: RationalLeviFactor): TypeALeviForm {
  if (factor.unitary === true) {
    return unitaryForm;
  }

  return splitForm;
}
