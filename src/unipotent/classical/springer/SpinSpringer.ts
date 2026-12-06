// Faithful Spin correspondence follows MIT Chevie.jl weylbc.jl/weyld.jl, LuSpin.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Mathematical formula: Lusztig, Character sheaves on disconnected groups, II, Sections 14.1-14.5.
import type { ClassicalSpringerData } from './ClassicalSpringer.js';
import { bipartitions, type Bipartition } from '../characters/ClassicalSymbols.js';
import type { SpinComponent, SpinPhase } from '../isogeny/SpinComponents.js';

export interface SpinSpringerSeries {
  readonly relativeRank: number;
  readonly phase: SpinPhase;
  /** Attached quotient-symbol defect for a transported series; absent for the faithful Spin partition map. */
  readonly defect?: number;
  readonly levi: readonly number[];
  /** Signed B character order, including B1 rather than the source A1 order. */
  readonly localSystems: readonly (readonly [number, number])[];
  readonly parameters: readonly Bipartition[];
}

/**
 * Lusztig's partition-to-bipartition map for a kernel-faithful Spin local system.
 * Parts are processed in increasing order with the accumulated odd-block charge.
 * Odd blocks occur at most once; even blocks occur in pairs. Zero parts are
 * omitted and the two runners are interchanged when the final charge is nonpositive.
 */
export function spinBipartition(partition: readonly number[]): Bipartition {
  const parts = [...partition].sort((a, b) => a - b);
  const a: number[] = [],
    b: number[] = [];
  let charge = 0;
  let i = 0;

  while (i < parts.length) {
    const part = parts[i];
    const residue = part % 4;

    if (residue === 1) {
      a.push((part - 1) / 4 - charge);
      charge++;
      i++;
    } else if (residue === 3) {
      b.push((part - 3) / 4 + charge);
      charge--;
      i++;
    } else {
      const first = i;

      while (i < parts.length && parts[i] === part) {
        i++;
      }

      const pairs = (i - first) / 2;

      if (!Number.isInteger(pairs)) {
        throw new Error('An even Spin Jordan block must have even multiplicity');
      }

      a.push(...Array<number>(pairs).fill((part + residue) / 4 - charge));
      b.push(...Array<number>(pairs).fill((part - residue) / 4 + charge));
    }
  }

  const upper = Object.freeze(a.filter((x) => x !== 0).reverse());
  const lower = Object.freeze(b.filter((x) => x !== 0).reverse());

  if (charge >= 1) {
    return Object.freeze([upper, lower]);
  }

  return Object.freeze([lower, upper]);
}

/**
 * Enumerate all kernel-faithful Spin D Springer series from signed cuspidal charges.
 * Charge d has relative rank (rank-4d^2+d)/2. Each fixed central character uses
 * the partition bijection above, with the two very-even supports assigned to
 * their distinct central characters by the component model. retainedPhases restricts
 * this enumeration to the characters of a central quotient. No fixed-rank tables enter.
 */
export function spinSpringerSeries(
  so: ClassicalSpringerData,
  rank: number,
  components: readonly SpinComponent[],
  faithfulFixed: boolean,
  retainedPhases?: readonly SpinPhase[],
): readonly SpinSpringerSeries[] {
  if (!faithfulFixed) {
    return Object.freeze([]);
  }

  const pairs = so.classes.map((c, i) => {
    if (components[i].covered) {
      return spinBipartition(c.partition);
    }

    return undefined;
  });
  const result: SpinSpringerSeries[] = [];
  let phases: readonly SpinPhase[] = ['-1', '1'];

  if (rank % 2 !== 0) {
    phases = ['i', '-i'];
  }

  if (retainedPhases !== undefined) {
    phases = retainedPhases;
  }

  for (let d = 0; 4 * d * d - d <= rank; d++) {
    if ((rank - d) % 2 !== 0) {
      continue;
    }

    const charges = [d];

    if (d !== 0) {
      charges.push(-d);
    }

    for (const charge of charges) {
      const cusp = 4 * charge * charge - charge;

      if (cusp > rank) {
        continue;
      }

      const relativeRank = (rank - cusp) / 2;
      const parameters = bipartitions(relativeRank);

      for (const phase of phases) {
        const levi: number[] = Array.from({ length: cusp }, (_, i) => i);

        for (let i = cusp + 1; i < rank; i += 2) {
          levi.push(i);
        }

        if (charge === 0 && phase === '1') {
          levi.splice(0, levi.length, 0);

          for (let i = 3; i < rank; i += 2) {
            levi.push(i);
          }
        }

        const systems = Array<readonly [number, number]>(parameters.length);

        for (const [c, pair] of pairs.entries()) {
          if (pair === undefined) {
            continue;
          }

          const phasePosition = components[c].phases.indexOf(phase);

          if (phasePosition < 0 || pair.flat().reduce((a, b) => a + b, 0) !== relativeRank) {
            continue;
          }

          const index = parameters.findIndex((p) => JSON.stringify(p) === JSON.stringify(pair));

          if (index < 0) {
            throw new Error('Missing faithful Spin bipartition');
          }

          systems[index] = Object.freeze([c, components[c].baseOrder + phasePosition]);
        }

        if (Object.keys(systems).length !== systems.length) {
          throw new Error('Incomplete faithful Spin Springer series');
        }

        result.push(
          Object.freeze({
            relativeRank,
            phase,
            levi: Object.freeze(levi),
            localSystems: Object.freeze(systems),
            parameters,
          }),
        );
      }
    }
  }

  return Object.freeze(result);
}

/**
 * Enumerate the faithful Spin B Springer series by signed cuspidal charge d.
 * The cuspidal rank is 4d^2-3d and the relative Weyl rank is (rank-4d^2+3d)/2.
 * Each surviving Clifford component has one faithful character; z acts as -1.
 * Lusztig's partition bijection supplies its signed relative character parameter.
 * The order is d=0,+1,-1,+2,-2,..., retaining integral nonnegative relative ranks.
 */
export function spinBSpringerSeries(
  so: ClassicalSpringerData,
  rank: number,
  components: readonly SpinComponent[],
): readonly SpinSpringerSeries[] {
  const pairs = so.classes.map((c, i) => {
    if (components[i].covered) {
      return spinBipartition(c.partition);
    }

    return undefined;
  });
  const result: SpinSpringerSeries[] = [];

  for (let d = 0; 4 * d * d - 3 * d <= rank; d++) {
    if ((rank - d) % 2 !== 0) {
      continue;
    }

    const charges = [d];

    if (d !== 0) {
      charges.push(-d);
    }

    for (const charge of charges) {
      const cusp = 4 * charge * charge - 3 * charge;

      if (cusp > rank) {
        continue;
      }

      const relativeRank = (rank - cusp) / 2;
      const parameters = bipartitions(relativeRank);
      const levi = Array.from({ length: cusp }, (_, i) => i);
      const systems = Array<readonly [number, number]>(parameters.length);

      for (let i = cusp + 1; i < rank; i += 2) {
        levi.push(i);
      }

      for (const [c, pair] of pairs.entries()) {
        if (pair === undefined || pair.flat().reduce((a, b) => a + b, 0) !== relativeRank) {
          continue;
        }

        const index = parameters.findIndex((p) => JSON.stringify(p) === JSON.stringify(pair));

        if (index < 0) {
          throw new Error('Missing faithful Spin B bipartition');
        }

        if (systems[index] !== undefined) {
          throw new Error('Duplicate faithful Spin B bipartition');
        }

        systems[index] = Object.freeze([c, components[c].baseOrder]);
      }

      if (Object.keys(systems).length !== systems.length) {
        throw new Error('Incomplete faithful Spin B Springer series');
      }

      result.push(
        Object.freeze({
          relativeRank,
          phase: '-1',
          levi: Object.freeze(levi),
          localSystems: Object.freeze(systems),
          parameters,
        }),
      );
    }
  }

  return Object.freeze(result);
}
