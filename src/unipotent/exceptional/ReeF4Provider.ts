// Ree F4 metadata follows MIT Chevie.jl src/Ucl.jl and tbl/weyl2f4.jl.
// Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { freezeMatrix, integerInverse, multiply } from '../../algebra/Matrix.js';
import type { ReeFrobenius } from '../../rootdata/ReeFrobenius.js';
import { f4RationalClassData } from './F4Components.js';
import { F4UnipotentFamily } from './F4Provider.js';
import { reeF4CharacterNames, reeF4Restrictions } from './ReeF4Characters.js';
import { ReeF4GreenProvider } from './ReeF4Green.js';
import type { ExactICCSeriesData, ICCSeriesData } from '../green/ICCTypes.js';
import type { FiniteField } from '../FiniteField.js';
import type {
  ComponentFrobenius,
  UnipotentClass,
  UnipotentClassMetadata,
  UnipotentFamily,
  SpringerSeries,
  CentralCharacterValue,
} from '../UnipotentFamily.js';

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
  readonly #frobenius: ReeFrobenius;
  #values: ReeF4GreenProvider | undefined;

  /**
   * Reuse characteristic-two F4 geometry and retain its ten Ree-stable classes.
   * F4(a2) keeps geometric D8 and records its three twisted component classes separately.
   * @throws RangeError if the paired split geometry is inconsistent with the Ree correspondence.
   */
  constructor(frobenius: ReeFrobenius) {
    this.#frobenius = frobenius;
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

    const rational = f4RationalClassData(this.geometricClasses);

    const basis = frobenius.W.components[0].indices.map((i) => frobenius.W.simpleroots[i]);
    const principalPullback = freezeMatrix(
      multiply(multiply(basis, frobenius.J), integerInverse(basis)),
    );
    const scalars: readonly CentralCharacterValue[] = Object.freeze([
      Object.freeze({ order: 1, exponent: 0 }),
      Object.freeze({ order: 1, exponent: 0 }),
      Object.freeze({ order: 4, exponent: 1 }),
      Object.freeze({ order: 8, exponent: 7 }),
      Object.freeze({ order: 8, exponent: 1 }),
      Object.freeze({ order: 1, exponent: 0 }),
      Object.freeze({ order: 1, exponent: 0 }),
    ]);
    const springerSeries: readonly SpringerSeries[] = Object.freeze(
      split.classMetadata.springerSeries!.map((series, i) => {
        let rows = series.localSystems.map((_, j) => j);
        let characterNames = series.characterNames!;
        let twist: Pick<
          SpringerSeries,
          'relativeFrobenius' | 'relativeFrobeniusPullback' | 'greenSigns' | 'frobeniusScalars'
        >;

        if (i === 0) {
          rows = [...reeF4Restrictions];
          characterNames = reeF4CharacterNames;
          twist = {
            relativeFrobenius: Object.freeze([3, 2, 1, 0]),
            relativeFrobeniusPullback: principalPullback,
            greenSigns: Object.freeze(
              rows.map((j): 1 | -1 => {
                const [c, a] = series.localSystems[j];
                // Preferred extensions are negative on A1+~A1 (3), C3(a1) (9),
                // and the standard S3 character (a=1) on F4(a3) (10).
                if (c === 3 || c === 9 || (c === 10 && a === 1)) {
                  return -1;
                }

                return 1;
              }),
            ),
          };
        } else {
          if (i === 2) {
            rows = [3, 2, 1];
            characterNames = Object.freeze(rows.map((j) => series.characterNames![j]));
            twist = {
              relativeFrobenius: Object.freeze([1, 0]),
              relativeFrobeniusPullback: freezeMatrix([
                [0, 1],
                [2, 0],
              ]),
            };
          } else {
            twist = {};
          }

          twist = { ...twist, frobeniusScalars: Object.freeze(rows.map(() => scalars[i])) };
        }

        return Object.freeze({
          ...series,
          ...twist,
          characterNames,
          localSystems: Object.freeze(
            rows.map((j) => {
              const [c, a] = series.localSystems[j];
              const support = keep.indexOf(c);
              if (support < 0) {
                throw new Error('Ree Springer support is not Frobenius-stable');
              }

              return Object.freeze([support, a] as const);
            }),
          ),
        });
      }),
    );

    this.#counts = rational.counts;
    this.classMetadata = Object.freeze({
      springerSeries,
      closureCovers: inducedCovers(split.classMetadata.closureCovers, keep),
      rationalClasses: rational.rationalClasses,
      rationalClassNames: rational.rationalClassNames,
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
   * Return rational principal/singleton ICC factors, retaining full geometric indices.
   * @throws RangeError for an invalid series/field or a Suzuki block requiring exact:true.
   */
  iccSeries(index: number, field?: FiniteField): ICCSeriesData {
    return this.valueProvider(field).iccSeries(index, field);
  }

  /**
   * Return exact ICC factors for all seven stable blocks, independently of Green row transforms.
   * @throws RangeError for an invalid series or incompatible Ree field.
   */
  exactICCSeries(index: number, field?: FiniteField): ExactICCSeriesData {
    return this.valueProvider(field).exactICCSeries(index, field);
  }

  /**
   * Select generalized Green and ICC operations for the seven stable Springer series.
   * Construction is lazy; Springer metadata never requests a Green factorization.
   * @throws RangeError for a supplied field outside the Ree characteristic-two branch.
   */
  valueProvider(field?: FiniteField): ReeF4GreenProvider {
    if (field !== undefined) {
      this.classMetadataAt(field);
    }

    this.#values ??= new ReeF4GreenProvider(
      this.#frobenius,
      this.geometricClasses,
      this.classMetadata,
      (value) => {
        this.classMetadataAt(value);
      },
    );

    return this.#values;
  }
}
