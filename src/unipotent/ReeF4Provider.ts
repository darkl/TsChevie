// Ree F4 metadata follows MIT Chevie.jl src/Ucl.jl and tbl/weyl2f4.jl.
// Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { ReeFrobenius } from '../rootdata/ReeFrobenius.js';
import { F4UnipotentFamily } from './F4Provider.js';
import type { FiniteField } from './FiniteField.js';
import type {
  ComponentFrobenius,
  UnipotentClass,
  UnipotentClassMetadata,
  UnipotentFamily,
} from './UnipotentFamily.js';

// The outer automorphism exchanges the two D8 reflections. Its twisted
// conjugacy classes consist of the four rotations and two reflection pairs.
// Stable characters use full geometric character indices in CHEVIE's
// preferred-extension row order.
const d8Frobenius: ComponentFrobenius = Object.freeze({
  classPermutation: Object.freeze([0, 3, 2, 1, 4]),
  characterPermutation: Object.freeze([4, 1, 2, 3, 0]),
  stableCharacterIndices: Object.freeze([3, 2, 1]),
  twistedClassNames: Object.freeze(['', '1', '121']),
  twistedClassSizes: Object.freeze([4, 2, 2]),
});

const stableNames = Object.freeze([
  '1',
  '~A1',
  'A1+~A1',
  '~A2+A1',
  'C3(a1)',
  'F4(a3)',
  'F4(a2)',
  'F4(a1)',
  'F4',
  '(B2)2',
]);

function inducedCovers(
  covers: readonly (readonly number[])[],
  keep: readonly number[],
): readonly (readonly number[])[] {
  // Take reachability before restricting: an immediate stable closure may
  // pass through a class that the exceptional Frobenius does not fix.
  function above(start: number): Set<number> {
    const seen = new Set<number>();
    const queue = [...covers[start]];

    for (const c of queue) {
      if (!seen.has(c)) {
        seen.add(c);
        queue.push(...covers[c]);
      }
    }

    return seen;
  }

  const reachable = covers.map((_, i) => above(i));

  return Object.freeze(
    keep.map((c) =>
      Object.freeze(
        keep.flatMap((d, j) => {
          if (
            !reachable[c].has(d) ||
            keep.some((e) => e !== d && reachable[c].has(e) && reachable[e].has(d))
          ) {
            return [];
          }

          return [j];
        }),
      ),
    ),
  );
}

/** Ree F4 class and component descent, independent of Green and ICC matrix construction. */
export class ReeF4UnipotentFamily implements UnipotentFamily {
  /** Frobenius-stable geometric classes in native order, retaining their full geometric components. */
  readonly geometricClasses: readonly UnipotentClass[];
  /** Induced geometric closures and F-twisted rational-class labels. */
  readonly classMetadata: UnipotentClassMetadata;
  readonly #counts: readonly number[];

  /**
   * Reuse characteristic-two F4 geometry and retain its ten Ree-stable classes.
   * F4(a2) keeps geometric D8 and records its three twisted component classes separately.
   * @throws RangeError if the paired split geometry is inconsistent with the Ree correspondence.
   */
  constructor(frobenius: ReeFrobenius) {
    const split = new F4UnipotentFamily(frobenius.W, 2);
    const keep = stableNames.map((name) =>
      split.geometricClasses.findIndex((c) => c.name === name),
    );

    if (keep.some((i) => i < 0)) {
      throw new RangeError('Ree F4 stable class is missing from characteristic-two geometry');
    }

    this.geometricClasses = Object.freeze(
      keep.map((i) => {
        const c = split.geometricClasses[i];

        if (c.name === 'F4(a2)') {
          return Object.freeze({ ...c, componentFrobenius: d8Frobenius });
        }

        return c;
      }),
    );

    const rationalClasses: (readonly [number, number])[] = [];
    const rationalClassNames: string[] = [];
    const counts: number[] = [];

    for (const [i, c] of this.geometricClasses.entries()) {
      const names = c.componentFrobenius?.twistedClassNames ?? c.componentClassNames!;
      counts.push(names.length);

      for (const [a, label] of names.entries()) {
        rationalClasses.push(Object.freeze([i, a] as const));
        let name = c.name;

        if (a !== 0) {
          name += `_(${label})`;
        }

        rationalClassNames.push(name);
      }
    }

    this.#counts = Object.freeze(counts);
    this.classMetadata = Object.freeze({
      closureCovers: inducedCovers(split.classMetadata.closureCovers, keep),
      rationalClasses: Object.freeze(rationalClasses),
      rationalClassNames: Object.freeze(rationalClassNames),
    });
    Object.freeze(this);
  }

  /**
   * Return the Ree component descent over Q=2^(2m+1), including the full group at Q=2.
   * Rational component indices enumerate F-twisted classes; full geometric character
   * indices remain on each class's componentFrobenius record.
   * @throws RangeError for another characteristic or an even Frobenius exponent.
   */
  classMetadataAt(field: FiniteField): UnipotentClassMetadata {
    if (field.characteristic !== 2 || field.exponent % 2 === 0) {
      throw new RangeError('Ree F4 fields require Q=2^(2m+1) with m nonnegative');
    }

    return this.classMetadata;
  }

  /**
   * Count rational classes parallel to the ten stable geometric classes over a valid Ree field.
   * The total is 19, with three twisted classes on geometric D8 and four on regular C4.
   * @throws RangeError for an invalid Ree field branch.
   */
  rationalClassCounts(field: FiniteField): readonly number[] {
    this.classMetadataAt(field);

    return this.#counts;
  }

  /**
   * Report the value-table capability separately from the implemented Ree class metadata.
   * @throws RangeError because Ree F4 Green and actual-value matrices are not implemented.
   */
  valueProvider(): never {
    throw new RangeError(
      'Ree F4 value tables are not yet available; class metadata is implemented',
    );
  }
}
