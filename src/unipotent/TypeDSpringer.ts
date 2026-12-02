// Type D Springer symbols follow MIT Chevie.jl Symbols.jl and tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { bipartitions, evenSignedParameters } from './ClassicalSymbols.js';
import {
  springerSymbols,
  componentBasis,
  type ClassicalSpringerData,
  type ClassicalClass,
} from './ClassicalSpringer.js';
import { classicalClassParameter } from './ClassicalClassParameters.js';
const cache = new Map<string, ClassicalSpringerData>();
const bits = (n: number, length: number) =>
  Array.from({ length }, (_, i) => Math.floor(n / 2 ** (length - i - 1)) % 2 === 1);
/**
 * Enumerate type D classes and their generalized Springer correspondence. In odd
 * characteristic retain defects divisible by four for a connected center; in characteristic
 * two retain every even defect for every isogeny. Quotient component characters and
 * order each series by its relative Weyl characters. Very-even partitions yield two
 * classes; their +/- labels and periodic-symbol indices follow the pinned CHEVIE convention.
 */
export function typeDSpringerData(rank: number, characteristic = 0): ClassicalSpringerData {
  const key = `${rank}:${characteristic === 2}`,
    prior = cache.get(key);
  if (prior) return prior;
  const parameters = evenSignedParameters(rank).characters;
  const series = new Map<
    number,
    { relativeRank: number; defect: number; localSystems: [number, number][] }
  >();
  const classes: ClassicalClass[] = [];
  for (const all of springerSymbols('D', rank, characteristic)) {
    // Odd-characteristic central descent retains exactly defects divisible by four;
    // the center is characteristic-primary in characteristic two.
    const retained = all.filter(
      (ls) => characteristic === 2 || (ls.symbol[0].length - ls.symbol[1].length) % 4 === 0,
    );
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
    const parameter = classicalClassParameter(all[0].symbol, 'D', characteristic),
      { partition, name } = parameter,
      dimBu = all[0].dimBu;
    const componentClassNames = Object.freeze(
      Array.from({ length: order }, (_, i) =>
        a === 0
          ? ''
          : bits(i, a)
              .map((x) => (x ? '2' : '11'))
              .join(','),
      ),
    );
    const degenerate = all[0].degeneracy !== undefined;
    for (const copy of degenerate ? [0, 1] : [0]) {
      const c = classes.length;
      classes.push(
        Object.freeze({
          ...parameter,
          name: name + (degenerate ? (copy === 0 ? '+' : '-') : ''),
          dimBu,
          dimension: 2 * rank * (rank - 1) - 2 * dimBu,
          componentGroupOrder: order,
          componentCharacters,
          componentClassNames,
          componentCharacterNames: a === 0 ? Object.freeze(['Id']) : componentClassNames,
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
          characteristic !== 2 &&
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
  cache.set(key, result);
  return result;
}
