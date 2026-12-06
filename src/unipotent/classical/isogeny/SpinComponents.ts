// The cover criterion follows Lusztig, Character sheaves on disconnected groups, II, Section 14.1.
// SO Springer conventions follow MIT Chevie.jl weyld.jl/Ucl.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { CyclotomicNumber } from '../../../algebra/CyclotomicNumber.js';
import { IntegerLattice } from '../../../algebra/IntegerLattice.js';
import { Rational } from '../../../algebra/Rational.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { UnipotentClass } from '../../UnipotentFamily.js';
import type { ClassicalSpringerData } from '../springer/ClassicalSpringer.js';

/** Value of the faithful central character on z (type B) or the volume omega (type D). */
export type SpinPhase = '1' | '-1' | 'i' | '-i';

const phases: ReadonlyMap<SpinPhase, CyclotomicNumber> = new Map<SpinPhase, CyclotomicNumber>([
  ['1', CyclotomicNumber.of(1)],
  ['-1', CyclotomicNumber.of(-1)],
  ['i', CyclotomicNumber.rootOfUnity(4)],
  ['-i', CyclotomicNumber.rootOfUnity(4, 3)],
]);

/** Embed a named central fourth root in the exact Q(i) field. */
export function spinPhaseValue(phase: SpinPhase): CyclotomicNumber {
  return phases.get(phase)!;
}

/** Ordinary Clifford component data together with the selected Frobenius-coset basis. */
export interface SpinComponent {
  readonly covered: boolean;
  readonly order: number;
  readonly baseOrder: number;
  readonly phases: readonly SpinPhase[];
  /** Image in the quotient component of each full geometric Spin conjugacy class. */
  readonly basePoints: readonly number[];
  readonly classNames: readonly string[];
  readonly classSizes: readonly number[];
  /** Indices of Frobenius-class representatives in the full class list. */
  readonly retainedClasses: readonly number[];
  readonly characterNames: readonly string[];
  /** Frobenius-fixed irreducible row indices in characters. */
  readonly activeCharacters: readonly number[];
  /** Ordinary character table: full geometric character rows and conjugacy-class columns. */
  readonly characters: readonly (readonly CyclotomicNumber[])[];
  /** Frobenius-class size divided by component order, parallel to retainedClasses. */
  readonly weights: readonly Rational[];
}

/** One enumeration of stable component representatives and their public labels. */
export interface SpinRationalColumns {
  readonly rationalClasses: readonly (readonly [number, number])[];
  readonly columnNames: readonly string[];
}

/**
 * Label Frobenius-effective Spin columns using full geometric component indices.
 * The same enumeration serves class metadata and value tables. A suffix is
 * present exactly when the full component has more than one ordinary class.
 */
export function spinRationalColumns(
  classes: readonly UnipotentClass[],
  components: readonly SpinComponent[],
): SpinRationalColumns {
  const rationalClasses = Object.freeze(
    components.flatMap((component, c) =>
      component.retainedClasses.map((a) => Object.freeze([c, a] as const)),
    ),
  );
  const columnNames = Object.freeze(
    rationalClasses.map(([c, a]) => {
      let name = classes[c].name;

      if (components[c].classNames.length > 1) {
        name += `(${components[c].classNames[a]})`;
      }

      return name;
    }),
  );

  return Object.freeze({ rationalClasses, columnNames });
}

/** One full Spin component class, recording its image and lift above SO. */
interface SpinComponentPoint {
  readonly point: number;
  readonly lift: 0 | 1;
  readonly name: string;
  readonly size: number;
}

/**
 * Test whether all Spin D central characters are fixed by q times the diagram action.
 * Compute X/(Q+(qF-1)X) in the actual integral ambient basis. Its order is four
 * for a trivial center action and two for the graph/inversion action. This
 * includes the cyclic C4 center in odd rank and survives paired lattice shears.
 */
export function spinFaithfulFixed(
  group: RootDatum,
  coset: RootDatumCoset | undefined,
  q: bigint,
): boolean {
  if (q % 2n === 0n) {
    throw new RangeError('Spin component descent requires odd characteristic');
  }

  const action =
    coset?.F ??
    Array.from({ length: group.rank }, (_, i) =>
      Array.from({ length: group.rank }, (_, j) => Number(i === j)),
    );
  const centerOrder = group.rootLattice.quotient.torsion.reduce((a, b) => a * b, 1n);

  if (group.rootLattice.quotient.freeRank !== 0 || centerOrder !== 4n) {
    throw new RangeError('Spin D values require the full semisimple simply connected datum');
  }

  // Since 4X is contained in Q, replacing each image by its residue modulo
  // four leaves Q+(qF-1)X unchanged. Multiply in bigint before reduction so
  // neither large field sizes nor integral ambient shears lose precision.
  const differences = action.map((row, i) =>
    row.map((x, j) => Number((q * BigInt(x) - BigInt(i === j)) % 4n)),
  );
  const quotient = new IntegerLattice([...group.simpleroots, ...differences], group.rank).quotient;
  const order = quotient.torsion.reduce((a, b) => a * b, 1n);

  if (quotient.freeRank !== 0 || (order !== 2n && order !== 4n)) {
    throw new RangeError(
      'Spin D values require an identity or order-two action on the full center',
    );
  }

  return order === 4n;
}

/**
 * Reconstruct component characters above SO, retaining the Spin covering kernel z=-1.
 * With no repeated odd block, the component is a Clifford central extension.
 * Its linear characters inflate from SO; its faithful characters vanish off the
 * center and have degree 2^((k-2)/2) for k>0 odd blocks. The global volume omega
 * locates the other two central classes, with omega^2=(-1)^rank.
 * A nontrivial center action exchanges faithful characters and identifies the
 * two lifts of every SO point. Returned weights are Frobenius-class size/|A|.
 */
export function spinComponents(
  so: ClassicalSpringerData,
  rank: number,
  faithfulFixed: boolean,
): readonly SpinComponent[] {
  const centralSigns = so.classes.map((c) => Array<bigint>(c.componentGroupOrder).fill(0n));

  for (const series of so.series) {
    let sign = 1n;

    if ((rank - series.relativeRank) % 4 !== 0) {
      sign = -1n;
    }

    for (const [c, chi] of series.localSystems) {
      centralSigns[c][chi] = sign;
    }
  }

  return Object.freeze(
    so.classes.map((c, index) => {
      const odd = c.partition.filter((part) => part % 2 !== 0);
      const covered = new Set(odd).size === odd.length;
      const baseOrder = c.componentGroupOrder;
      const volume = Array.from({ length: baseOrder }, (_, j) => j).find((j) =>
        c.componentCharacters.every((row, chi) => row[j] === centralSigns[index][chi]),
      );

      if (volume === undefined) {
        throw new Error('Missing Spin volume image in the SO component');
      }

      const centralPhases: SpinPhase[] = [];

      if (covered) {
        if (odd.length === 0) {
          let negative = (Math.floor(rank / 2) + 1) % 2 !== 0;

          if (c.name.endsWith('-')) {
            negative = !negative;
          }

          if (negative) {
            centralPhases.push('-1');
          } else {
            centralPhases.push('1');
          }
        } else if (rank % 2 !== 0) {
          centralPhases.push('i', '-i');
        } else {
          centralPhases.push('-1', '1');
        }
      }

      const points: SpinComponentPoint[] = [];

      for (let point = 0; point < baseOrder; point++) {
        const lifts: (0 | 1)[] = [0];

        if (covered && (point === 0 || point === volume)) {
          lifts.push(1);
        }

        for (const lift of lifts) {
          let name = c.componentClassNames[point];
          let size = 1;

          if (baseOrder === 1) {
            name = 'Id';
          }

          if (covered) {
            if (point === 0) {
              name = '1';

              if (lift === 1) {
                name = 'z';
              }
            } else if (point === volume) {
              name = 'omega';

              if (lift === 1) {
                name = 'z*omega';
              }
            } else {
              name = `lift(${name})`;
              size = 2;
            }
          }

          points.push(Object.freeze({ point, lift, name, size }));
        }
      }

      const characters = c.componentCharacters.map((row) =>
        Object.freeze(points.map(({ point }) => CyclotomicNumber.of(row[point]))),
      );
      let dimension = 1n;

      if (odd.length > 0) {
        dimension = 2n ** BigInt((odd.length - 2) / 2);
      }

      for (const phase of centralPhases) {
        characters.push(
          Object.freeze(
            points.map(({ point, lift }) => {
              let sign = dimension;

              if (lift === 1) {
                sign = -sign;
              }

              if (point === 0) {
                return CyclotomicNumber.of(sign);
              }

              if (point === volume) {
                return spinPhaseValue(phase).mul(sign);
              }

              return CyclotomicNumber.of(0);
            }),
          ),
        );
      }

      const retainedClasses = points.flatMap(({ lift }, i) => {
        if (!covered || faithfulFixed || lift === 0) {
          return [i];
        }

        return [];
      });
      const activeCharacters = Array.from({ length: baseOrder }, (_, i) => i);

      if (faithfulFixed) {
        activeCharacters.push(...centralPhases.map((_, i) => baseOrder + i));
      }

      let order = baseOrder;

      if (covered) {
        order *= 2;
      }

      const weights = retainedClasses.map((i) => {
        if (covered && !faithfulFixed) {
          return new Rational(1, baseOrder);
        }

        return new Rational(points[i].size, order);
      });
      let characterNames = c.componentCharacterNames;

      if (covered) {
        characterNames = Object.freeze([
          ...characterNames.map((name) => `so:${name}`),
          ...centralPhases.map((phase) => `omega=${phase}`),
        ]);
      }

      return Object.freeze({
        covered,
        order,
        baseOrder,
        phases: Object.freeze(centralPhases),
        basePoints: Object.freeze(points.map(({ point }) => point)),
        classNames: Object.freeze(points.map(({ name }) => name)),
        classSizes: Object.freeze(points.map(({ size }) => size)),
        retainedClasses: Object.freeze(retainedClasses),
        characterNames,
        activeCharacters: Object.freeze(activeCharacters),
        characters: Object.freeze(characters),
        weights: Object.freeze(weights),
      });
    }),
  );
}
