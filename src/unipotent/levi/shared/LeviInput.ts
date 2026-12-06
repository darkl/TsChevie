// Levi Frobenius conventions follow MIT Chevie.jl Lusztig.jl and Cosets.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { hasTwistedD2Action } from '../../type-d/so4/TwistedD2Datum.js';
import { isCoupledSO4 } from '../../type-d/so4/SO4Datum.js';
import { explicitFactors, type DirectFactor } from '../../../rootdata/DirectFactors.js';
import { safeNumber } from '../../../algebra/Rational.js';
import { identity, multiply } from '../../../algebra/Matrix.js';
import { Coxeter } from '../../../coxeter/Coxeter.js';
import { RootDatum } from '../../../rootdata/RootDatum.js';
import { RootDatumProduct } from '../../../rootdata/RootDatumProduct.js';
import { ReeFrobenius } from '../../../rootdata/ReeFrobenius.js';
import { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';

/** Ordinary family inputs or an explicit product whose supplied rational factors remain intact. */
export type NormalizedLeviInput = RootDatum | RootDatumCoset | RootDatumProduct;

/** Ordered ordinary rational factors and their simple-root embeddings in the caller's frame. */
export type LeviFactors = readonly DirectFactor<RootDatum | RootDatumCoset>[];

/** The original ambient datum, complete Frobenius and any explicitly supplied rational factors. */
export interface LeviAmbient {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly factors?: LeviFactors;
}

const productInputs = new WeakMap<RootDatumProduct, LeviAmbient>();

/** Retain supplied rational factors and assemble their full pullback on the actual product lattice. */
function ordinaryProductAmbient(input: RootDatumProduct): LeviAmbient {
  const cached = productInputs.get(input);

  if (cached !== undefined) {
    return cached;
  }

  const factors: LeviFactors = Object.freeze(
    explicitFactors(input).map((factor) => {
      if (factor.input instanceof ReeFrobenius) {
        throw new RangeError('Levi maps require ordinary root-data Frobenius factors');
      }
      return Object.freeze({ input: factor.input, rootIndices: factor.rootIndices });
    }),
  );
  let result: LeviAmbient = { group: input.W, factors };

  if (input.factors.some((f) => f instanceof RootDatumCoset)) {
    result = {
      ...result,
      coset: new RootDatumCoset(
        input.W,
        input.pullback(1).map((row) => row.map(safeNumber)),
      ),
    };
  }

  const frozen = Object.freeze(result);
  productInputs.set(input, frozen);
  return frozen;
}

/** Resolve Coxeter and explicit-product facades while retaining immutable datum/coset cache keys. */
export function normalizedLeviInput(
  input: RootDatum | RootDatumCoset | RootDatumProduct | Coxeter,
  name: string,
): NormalizedLeviInput {
  if (input instanceof RootDatumProduct) {
    return input;
  }

  if (input instanceof Coxeter) {
    return input.datum;
  }

  if (!(input instanceof RootDatum || input instanceof RootDatumCoset)) {
    throw new RangeError(`${name} tables require a supported root datum or Frobenius coset`);
  }

  return input;
}

/** Read an ordinary Levi ambient input, preserving its paired lattices and complete central action. */
export function leviAmbient(input: NormalizedLeviInput): LeviAmbient {
  if (input instanceof RootDatumProduct) {
    return ordinaryProductAmbient(input);
  }

  if (input instanceof RootDatumCoset) {
    return { group: input.W, coset: input };
  }

  return { group: input };
}

/** Select paired simple rows without changing the ambient character or cocharacter lattice. */
export function standardLeviDatum(group: RootDatum, indices: readonly number[]): RootDatum {
  return new RootDatum(
    indices.map((i) => group.simpleroots[i]),
    indices.map((i) => group.simplecoroots[i]),
    { rank: group.rank },
  );
}

/**
 * Form wF on the actual integral Levi. Multiply the written ambient simple
 * reflections on character rows, then the full ambient Frobenius, including
 * its central action. Ordinary coset construction normalizes the chamber and
 * validates the caller's paired lattices and retains every central direction.
 * @throws RangeError if wF fails the paired-root, integral-lattice or finite-order conditions.
 */
export function rationalLeviCoset(
  group: RootDatum,
  levi: RootDatum,
  word: readonly number[],
  coset?: RootDatumCoset,
): RootDatumCoset {
  let action = identity(group.rank);

  for (const root of word) {
    action = multiply(action, group.reflectionMatrices[root]);
  }

  if (coset !== undefined) {
    action = multiply(action, coset.F);
  }

  return new RootDatumCoset(levi, action);
}

/** Select one family provider or certified product composition; detect root interchange before split SO4. */
export function leviProviderKey(group: RootDatum, coset?: RootDatumCoset): string {
  if (hasTwistedD2Action(group, coset)) {
    return 'twistedD2';
  }

  if (isCoupledSO4(group)) {
    return 'so4';
  }

  if (group.components.length > 1) {
    return 'product';
  }

  return group.components[0]?.type ?? 'torus';
}
