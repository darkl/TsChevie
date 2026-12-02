// Type D Springer symbols follow MIT Chevie.jl Symbols.jl and tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { bipartitions, evenSignedParameters } from './ClassicalSymbols.js';
import {
  springerSymbols,
  jordanPartition,
  componentBasis,
  type ClassicalSpringerData,
  type ClassicalClass,
} from './ClassicalSpringer.js';
const cache = new Map<number, ClassicalSpringerData>();
const bits = (n: number, length: number) =>
  Array.from({ length }, (_, i) => Math.floor(n / 2 ** (length - i - 1)) % 2 === 1);
/**
 * Enumerate connected-center type D classes and their generalized Springer correspondence.
 * Retain even symbols of defect divisible by four, quotient component characters, and
 * order each series by its relative Weyl characters. Very-even partitions yield two
 * classes; their +/- labels and periodic-symbol indices follow the pinned CHEVIE convention.
 */
export function typeDSpringerData(rank: number): ClassicalSpringerData {
  const prior = cache.get(rank);
  if (prior) return prior;
  const parameters = evenSignedParameters(rank).characters;
  const series = new Map<
    number,
    { relativeRank: number; defect: number; localSystems: [number, number][] }
  >();
  const classes: ClassicalClass[] = [];
  for (const all of springerSymbols('D', rank)) {
    // The connected-center quotient retains exactly defects divisible by four.
    const retained = all.filter((ls) => (ls.symbol[0].length - ls.symbol[1].length) % 4 === 0);
    const basis = componentBasis(retained.map((ls) => ls.Au)),
      a = basis.length,
      order = 2 ** a;
    if (!Number.isSafeInteger(order)) throw new RangeError('Component group exceeds safe indexing');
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
    const partition = jordanPartition(all[0].symbol, 'D'),
      dimBu = all[0].dimBu;
    const name = partition.some((x) => x >= 10) ? `(${partition.join(',')})` : partition.join('');
    const degenerate = all[0].degeneracy !== undefined;
    for (const copy of degenerate ? [0, 1] : [0]) {
      const c = classes.length;
      classes.push(
        Object.freeze({
          partition,
          name: name + (degenerate ? (copy === 0 ? '+' : '-') : ''),
          dimBu,
          dimension: 2 * rank * (rank - 1) - 2 * dimBu,
          componentGroupOrder: order,
          componentCharacters,
          componentClassNames: Object.freeze(
            Array.from({ length: order }, (_, i) =>
              a === 0
                ? '.'
                : bits(i, a)
                    .map((x) => (x ? '2' : '11'))
                    .join(','),
            ),
          ),
        }),
      );
      for (const ls of retained) {
        const d = ls.symbol[0].length - ls.symbol[1].length,
          m = ls.sp.flat().reduce((s, x) => s + x, 0);
        const params =
          d === 0
            ? parameters
            : bipartitions(m).map((partitions) => ({ partitions, degeneracy: undefined }));
        if (!series.has(d))
          series.set(d, {
            relativeRank: m,
            defect: d,
            localSystems: Array<[number, number]>(params.length),
          });
        const index = degenerate ? (1 - (Math.floor(rank / 2) % 2)) ^ copy : undefined;
        const pos = params.findIndex(
          (p) => JSON.stringify(p.partitions) === JSON.stringify(ls.sp) && p.degeneracy === index,
        );
        let flag = basis.map((i) => ls.Au[i]);
        // The Spin A1 x B2 quotient uses product/first generators when
        // the four odd Jordan blocks are distinct and the quotient is C2^2.
        if (
          a === 2 &&
          partition.every(
            (part, i) =>
              part % 2 === 0 ||
              (partition.indexOf(part) === i && partition.lastIndexOf(part) === i),
          )
        )
          flag = [flag[0] !== flag[1], flag[0]];
        const character = flags.findIndex((f) => f.every((v, i) => v === flag[i]));
        if (pos < 0 || character < 0) throw new Error('Missing type D Springer parameter');
        series.get(d)!.localSystems[pos] = [c, character];
      }
    }
  }
  const sorted = [...series.values()].sort((a, b) => a.defect - b.defect);
  for (const ss of sorted)
    if (Object.keys(ss.localSystems).length !== ss.localSystems.length)
      throw new Error('Incomplete type D Springer series');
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
  cache.set(rank, result);
  return result;
}
