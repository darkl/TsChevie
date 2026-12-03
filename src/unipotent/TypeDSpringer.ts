// Type D Springer symbols follow MIT Chevie.jl Symbols.jl and tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Twisted preferred extensions: tbl/weyl2d.jl, (C) Frank Luebeck 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import {
  bipartitions,
  evenSignedParameters,
  symbolFromBipartition,
  comparePartitions,
  type Bipartition,
} from './ClassicalSymbols.js';
import {
  springerSymbols,
  componentBasis,
  type ClassicalSpringerData,
  type ClassicalClass,
} from './ClassicalSpringer.js';
import { classicalClassParameter } from './ClassicalClassParameters.js';

interface RelativeCharacterParameter {
  readonly partitions: Bipartition;
  readonly degeneracy?: 0 | 1 | undefined;
}

const cache = new Map<string, ClassicalSpringerData>();

const bits = (n: number, length: number) =>
  Array.from({ length }, (_, i) => Math.floor(n / 2 ** (length - i - 1)) % 2 === 1);

/**
 * Enumerate type D classes and their generalized Springer correspondence. In odd
 * characteristic retain defects divisible by four for a connected center; in characteristic
 * two retain every even defect for every isogeny; odd-characteristic SO also retains all
 * even defects. Order-two twists omit very-even classes and reorder preferred extensions.
 * Quotient component characters and
 * order each series by its relative Weyl characters. Very-even partitions yield two
 * classes; their +/- labels and periodic-symbol indices follow the pinned CHEVIE convention.
 */
export function typeDSpringerData(
  rank: number,
  characteristic: number = 0,
  connectedCenter: boolean = true,
  twisted: boolean = false,
): ClassicalSpringerData {
  // Characteristic-two central kernels do not remove Springer local systems.
  const centralQuotient = connectedCenter || characteristic === 2;
  const key = `${rank}:${characteristic === 2}:${centralQuotient}:${twisted}`,
    prior = cache.get(key);

  if (prior) {
    return prior;
  }

  // Preferred extensions for the order-two coset use the signed-bipartition
  // order with the first defect-zero beta set lexicographically larger.
  // This is not the order obtained by deleting degenerate split characters.
  let parameters: readonly RelativeCharacterParameter[];

  if (twisted) {
    parameters = bipartitions(rank)
      .filter((pair) => {
        const rows = symbolFromBipartition(pair, 0);

        return comparePartitions(rows[0], rows[1]) > 0;
      })
      .map((partitions) => ({ partitions, degeneracy: undefined }));
  } else {
    parameters = evenSignedParameters(rank).characters;
  }

  const series = new Map<
    number,
    { relativeRank: number; defect: number; localSystems: [number, number][] }
  >();
  const classes: ClassicalClass[] = [];

  for (const all of springerSymbols('D', rank, characteristic)) {
    if (twisted && all[0].degeneracy !== undefined) {
      continue;
    }

    // SO retains every even defect. Descent to a connected center retains defects
    // divisible by four; the center is characteristic-primary in characteristic two.
    const retained = all.filter(
      (ls) =>
        characteristic === 2 ||
        !connectedCenter ||
        (ls.symbol[0].length - ls.symbol[1].length) % 4 === 0,
    );
    const basis = componentBasis(retained.map((ls) => ls.Au)),
      a = basis.length,
      order = 2 ** a;

    if (!Number.isSafeInteger(order)) {
      throw new RangeError('Component group exceeds safe indexing');
    }

    const flags = Array.from({ length: order }, (_, i) => bits(order - 1 - i, a));
    const componentCharacters = Object.freeze(
      flags.map((flag) =>
        Object.freeze(
          Array.from({ length: order }, (_, j) =>
            bits(j, a).reduce((sgn, x, k) => (x && flag[k] ? -sgn : sgn), 1n),
          ),
        ),
      ),
    );
    const parameter = classicalClassParameter(all[0].symbol, 'D', characteristic),
      { partition, name } = parameter,
      dimBu = all[0].dimBu;
    const componentClassNames = Object.freeze(
      Array.from({ length: order }, (_, i) => {
        if (a === 0) {
          return '';
        } else {
          return bits(i, a)
            .map((x) => (x ? '2' : '11'))
            .join(',');
        }
      }),
    );
    const degenerate = all[0].degeneracy !== undefined;
    const copies = [0];

    if (degenerate) {
      copies.push(1);
    }

    for (const copy of copies) {
      const c = classes.length;
      let className = name;

      if (degenerate) {
        if (copy === 0) {
          className += '+';
        } else {
          className += '-';
        }
      }

      let componentCharacterNames = componentClassNames;

      if (a === 0) {
        componentCharacterNames = Object.freeze(['Id']);
      }

      classes.push(
        Object.freeze({
          ...parameter,
          name: className,
          dimBu,
          dimension: 2 * rank * (rank - 1) - 2 * dimBu,
          componentGroupOrder: order,
          componentGroupInvariantFactors: Object.freeze(Array<number>(a).fill(2)),
          componentCharacters,
          componentClassNames,
          componentCharacterNames,
        }),
      );

      for (const ls of retained) {
        const d = ls.symbol[0].length - ls.symbol[1].length,
          m = ls.sp.flat().reduce((s, x) => s + x, 0);
        let params = parameters;

        if (d !== 0) {
          params = bipartitions(m).map((partitions) => ({ partitions, degeneracy: undefined }));
        }

        if (!series.has(d)) {
          series.set(d, {
            relativeRank: m,
            defect: d,
            localSystems: Array<[number, number]>(params.length),
          });
        }

        let index: number | undefined;

        if (degenerate) {
          index = (1 - (Math.floor(rank / 2) % 2)) ^ copy;
        }

        const pos = params.findIndex(
          (p) =>
            (JSON.stringify(p.partitions) === JSON.stringify(ls.sp) ||
              (twisted &&
                d === 0 &&
                JSON.stringify([...p.partitions].reverse()) === JSON.stringify(ls.sp))) &&
            p.degeneracy === index,
        );
        let flag = basis.map((i) => ls.Au[i]);
        // CHEVIE relabels four distinct odd Jordan blocks through the Spin
        // component A1 x B2, then takes the central quotient (weyld.trspringer
        // and Ucl.QuotientAu). This component-character permutation depends
        // on the component group, not the ambient rank. The XSP labels do not
        // themselves prescribe a multiplicative basis for all these systems.
        const spinQuotient =
          characteristic !== 2 &&
          (a === 2 || a === 3) &&
          partition.every(
            (part, i) =>
              part % 2 === 0 ||
              (partition.indexOf(part) === i && partition.lastIndexOf(part) === i),
          );

        if (spinQuotient && a === 2) {
          flag = [flag[0] !== flag[1], flag[0]];
        }

        let character = flags.findIndex((f) => f.every((v, i) => v === flag[i]));

        if (spinQuotient && a === 3 && character >= 0) {
          character = [2, 6, 4, 1, 5, 0, 3, 7][character];
        }

        if (pos < 0 || character < 0) {
          throw new Error('Missing type D Springer parameter');
        }

        series.get(d)!.localSystems[pos] = [c, character];
      }
    }
  }

  const sorted = [...series.values()].sort((a, b) => a.defect - b.defect);

  for (const ss of sorted) {
    if (Object.keys(ss.localSystems).length !== ss.localSystems.length) {
      throw new Error('Incomplete type D Springer series');
    }
  }

  const result = Object.freeze({
    classes: Object.freeze(classes),
    series: Object.freeze(
      sorted.map((ss) =>
        Object.freeze({
          ...ss,
          localSystems: Object.freeze(ss.localSystems.map((p) => Object.freeze(p))),
        }),
      ),
    ),
  });
  cache.set(key, result);

  return result;
}
