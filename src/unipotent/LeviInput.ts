import { Coxeter } from '../coxeter/Coxeter.js';
import { RootDatum } from '../rootdata/RootDatum.js';
import { RootDatumCoset } from '../rootdata/RootDatumCoset.js';

/** The original ambient datum and optional full normalized Frobenius, retaining their cache identities. */
export interface LeviAmbient {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
}

/** Resolve the Coxeter facade to its datum; retain each original datum/coset as the cache key. */
export function normalizedLeviInput(
  input: RootDatum | RootDatumCoset | Coxeter,
  name: string,
): RootDatum | RootDatumCoset {
  if (input instanceof Coxeter) {
    return input.datum;
  }

  if (!(input instanceof RootDatum || input instanceof RootDatumCoset)) {
    throw new RangeError(`${name} tables require a supported root datum or Frobenius coset`);
  }

  return input;
}

/** Read an ordinary Levi ambient input, preserving its paired lattices and complete central action. */
export function leviAmbient(input: RootDatum | RootDatumCoset): LeviAmbient {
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
