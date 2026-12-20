// Jean Michel & Goetz Pfeiffer (C) 1994-2012 (upstream weylbc notice).
// Lusztig–Spaltenstein symbols follow MIT Chevie.jl src/Symbols.jl and
// src/tbl/weylbc.jl. Copyright (c) 2025 Jean Michel and contributors; see LICENSES.
import {
  bipartitions,
  comparePartitions,
  symbolFromBipartition,
  type Bipartition,
  type SymbolRows,
} from '../characters/ClassicalSymbols.js';
import { safeNumber } from '../../../algebra/Rational.js';
import { classicalClassParameter } from './ClassicalClassParameters.js';
import type { UnipotentClass } from '../../UnipotentFamily.js';
export interface SpringerLocalSystem {
  readonly symbol: SymbolRows;
  readonly dimBu: number;
  readonly Au: readonly boolean[];
  /** Ordered proper intervals giving the full component-generator presentation. */
  readonly componentIntervals: readonly (readonly number[])[];
  readonly sp: Bipartition;
  readonly degeneracy?: 0;
}

function compareKeys(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number {
  for (let r = 0; r < a.length; r++) {
    for (let i = 0; i < Math.min(a[r].length, b[r].length); i++) {
      if (a[r][i] !== b[r][i]) {
        return a[r][i] - b[r][i];
      }
    }

    if (a[r].length !== b[r].length) {
      return a[r].length - b[r].length;
    }
  }

  return 0;
}

function defect(s: SymbolRows): number {
  return s[0].length - s[1].length;
}

/** Lusztig–Spaltenstein X^(rho-s,s) symbols, grouped by unipotent support. */
export function springerSymbols(
  type: 'B' | 'C' | 'D' | 'outer-D',
  rank: number,
  characteristic: number = 0,
): readonly (readonly SpringerLocalSystem[])[] {
  if (type === 'outer-D' && characteristic !== 2) {
    throw new RangeError('Outer orthogonal Springer symbols here require characteristic two');
  }
  // Validate rank and use the same tuple enumeration for every relative rank.
  bipartitions(rank);
  // XSP(2,0), XSP(2,1) describe odd-characteristic orthogonal/symplectic
  // groups. Characteristic two uses XSP(4,2) for B/C and XSP(4,0) for D.
  // The outer D component uses XSP(4,0) with positive odd defect,
  // at parameter rank n-1 (Lusztig, disconnected character sheaves II, 13.8).
  let rho = 2;

  if (characteristic === 2) {
    rho = 4;
  }

  let s = 0;

  if (characteristic === 2 && type !== 'D' && type !== 'outer-D') {
    s = 2;
  } else if (type === 'C') {
    s = 1;
  }

  const groups = new Map<string, { key: SymbolRows; symbols: SymbolRows[] }>();
  const directions = [1];

  if (s !== 0) {
    directions.push(-1);
  }

  for (const direction of directions) {
    let initialDefect = direction;

    if (type === 'D') {
      initialDefect = 0;
    }

    for (let d = initialDefect; ; d += 2 * direction) {
      const bd = BigInt(d),
        base = BigInt(rho) * ((bd * bd) / 4n) - (BigInt(s) * (bd - 1n)) / 2n;

      if (base > BigInt(rank)) {
        break;
      }

      const batch: SymbolRows[] = [];

      for (const pair of bipartitions(rank - safeNumber(base))) {
        const rows = symbolFromBipartition(pair, d).map((row, i) =>
          row.map((x, j) => safeNumber(BigInt(x) + BigInt(j * (rho - 1) + s * i))),
        );
        let symbol: SymbolRows = [rows[0], rows[1]];

        if (d === 0 && comparePartitions(symbol[0], symbol[1]) > 0) {
          symbol = [symbol[1], symbol[0]];
        }

        if (d !== 0 || !batch.some((x) => JSON.stringify(x) === JSON.stringify(symbol))) {
          batch.push(symbol);
        }
      }

      if (d === 0) {
        batch.sort((a, b) => compareKeys(a, b));
      }

      for (const symbol of batch) {
        const union = [...new Set(symbol.flat())].sort((a, b) => a - b),
          intersection = symbol[0].filter((x) => symbol[1].includes(x));
        const key: SymbolRows = [union, intersection];
        const id = JSON.stringify(key);

        if (!groups.has(id)) {
          groups.set(id, { key, symbols: [] });
        }

        groups.get(id)!.symbols.push(symbol);
      }
    }
  }

  return Object.freeze(
    [...groups.values()]
      .sort((a, b) => compareKeys(a.key, b.key))
      .map(({ symbols: f }) => {
        const singles = f[0]
          .flat()
          .filter((x) => !f[0][0].includes(x) || !f[0][1].includes(x))
          .sort((a, b) => a - b);
        const intervals: number[][] = [];

        for (const x of singles) {
          if (intervals.length === 0 || x - intervals.at(-1)!.at(-1)! >= rho) {
            intervals.push([x]);
          } else {
            intervals.at(-1)!.push(x);
          }
        }

        const active = intervals.filter((i) => i[0] >= s);
        const componentIntervals = Object.freeze(active.map((i) => Object.freeze([...i])));
        const dist = f.find((x) => {
          if (![0, 1].includes(defect(x))) {
            return false;
          }

          const interleaved = x[0].flatMap((v, i) => (i < x[1].length ? [v, x[1][i]] : [v]));

          return interleaved.every((v, i) => i === 0 || v >= interleaved[i - 1]);
        });

        if (!dist) {
          throw new Error('A Springer similarity class has no distinguished symbol');
        }

        const all = dist.flat().sort((a, b) => b - a),
          m = BigInt(Math.trunc(all.length / 2)),
          d = BigInt(defect(dist));
        const dimBu = safeNumber(
          all.reduce((v, x, i) => v + BigInt(x) * BigInt(i), 0n) -
            (BigInt(rho) * m * (m - 1n) * (4n * m - 5n + 6n * d)) / 6n -
            BigInt(s) * m * (m + d - 1n),
        );

        return Object.freeze(
          f.map((symbol) => {
            const rows = symbol.map((row, i) =>
              row
                .map((x, j) => x - rho * j - s * i)
                .filter((x) => x !== 0)
                .reverse(),
            );
            let sp: Bipartition = [rows[0], rows[1]];

            if (
              defect(symbol) < 0 ||
              (defect(symbol) === 0 && comparePartitions(sp[0], sp[1]) > 0)
            ) {
              sp = [sp[1], sp[0]];
            }

            const degenerate = defect(symbol) === 0 && comparePartitions(sp[0], sp[1]) === 0;
            let Au = active.map((interval) =>
              interval.some((x) => symbol[0].includes(x) !== dist[0].includes(x)),
            );

            if (s === 0 && comparePartitions(symbol[0], symbol[1]) !== 0) {
              if (Au.at(-1)) {
                Au = Au.map((x) => !x);
              }

              Au = Au.slice(0, -1);
            }

            let constituent: Pick<SpringerLocalSystem, 'degeneracy'> = {};

            if (degenerate) {
              constituent = { degeneracy: 0 };
            }

            const localSystem: SpringerLocalSystem = {
              symbol: Object.freeze([Object.freeze(symbol[0]), Object.freeze(symbol[1])]),
              dimBu,
              ...constituent,
              Au: Object.freeze(Au),
              componentIntervals,
              sp: Object.freeze([Object.freeze(sp[0]), Object.freeze(sp[1])]),
            };

            return Object.freeze(localSystem);
          }),
        );
      }),
  );
}

export interface ClassicalClass extends UnipotentClass {
  readonly componentCharacters: readonly (readonly bigint[])[];
  readonly componentClassNames: readonly string[];
  readonly componentCharacterNames: readonly string[];
}
export interface ClassicalSpringerSeries {
  readonly relativeRank: number;
  readonly defect: number;
  /** In the signed character-table order of the relative Weyl group. */
  readonly localSystems: readonly (readonly [number, number])[];
}
export interface ClassicalSpringerData {
  readonly classes: readonly ClassicalClass[];
  readonly series: readonly ClassicalSpringerSeries[];
}
const cache = new Map<string, ClassicalSpringerData>();

const bits = (n: number, length: number) =>
  Array.from({ length }, (_, i) => Math.floor(n / 2 ** (length - i - 1)) % 2 === 1);

/** Quotient a binary component group by the common kernel of the retained characters. */
export function componentBasis(characters: readonly (readonly boolean[])[]): number[] {
  const vectors = new Map<number, boolean[]>(),
    basis: number[] = [];

  for (let j = 0; j < (characters[0]?.length ?? 0); j++) {
    const column = characters.map((x) => x[j]);

    for (let i = 0; i < column.length; i++) {
      if (column[i]) {
        const prior = vectors.get(i);

        if (prior) {
          for (let k = i; k < column.length; k++) {
            column[k] = column[k] !== prior[k];
          }
        } else {
          vectors.set(i, column);
          basis.push(j);
          break;
        }
      }
    }
  }

  return basis;
}

/**
 * Enumerate B/C classes and Springer systems using characteristic-specific symbols.
 * With connected center, retain only local systems trivial on the simply connected center.
 * Type C without that quotient keeps all symbols, giving the larger Sp component groups.
 */
export function classicalSpringerData(
  type: 'B' | 'C',
  rank: number,
  connectedCenter: boolean = true,
  characteristic: number = 0,
): ClassicalSpringerData {
  // In characteristic two all central isogenies retain the same local systems.
  const centralQuotient = connectedCenter || characteristic === 2;
  const key = `${type}:${rank}:${centralQuotient}:${characteristic === 2}`,
    cached = cache.get(key);

  if (cached) {
    return cached;
  }

  const series = new Map<
    number,
    { relativeRank: number; defect: number; localSystems: [number, number][] }
  >();
  const classes = springerSymbols(type, rank, characteristic).map((all, c) => {
    const retained = all.filter(
      (ls) =>
        characteristic === 2 ||
        !connectedCenter ||
        type === 'B' ||
        (rank - ls.sp.flat().reduce((s, x) => s + x, 0)) % 2 === 0,
    );
    const parameter = classicalClassParameter(all[0].symbol, type, characteristic),
      basis = componentBasis(retained.map((ls) => ls.Au)),
      a = basis.length,
      order = 2 ** a;

    if (!Number.isSafeInteger(order)) {
      throw new RangeError('Component group exceeds safe indexing');
    }

    const flags = Array.from({ length: order }, (_, i) => bits(order - 1 - i, a));
    const componentCharacters = flags.map((flag) =>
      Object.freeze(
        Array.from({ length: order }, (_, j) =>
          bits(j, a).reduce((sign, x, k) => (x && flag[k] ? -sign : sign), 1n),
        ),
      ),
    );

    for (const ls of retained) {
      const d = defect(ls.symbol),
        m = ls.sp.flat().reduce((s, x) => s + x, 0);

      if (!series.has(d)) {
        series.set(d, {
          relativeRank: m,
          defect: d,
          localSystems: Array<[number, number]>(bipartitions(m).length),
        });
      }

      const ss = series.get(d)!,
        pos = bipartitions(m).findIndex((pair) => JSON.stringify(pair) === JSON.stringify(ls.sp));
      let flag = basis.map((i) => ls.Au[i]);
      // Chevie's quotient of the Spin component group D8 uses generators
      // lifting the product of the two SO generators, then the first one.
      // This applies to three distinct odd Jordan blocks, in every rank.
      const jordan = parameter.partition;

      if (
        characteristic !== 2 &&
        type === 'B' &&
        a === 2 &&
        jordan.every(
          (part, i) =>
            part % 2 === 0 || (jordan.indexOf(part) === i && jordan.lastIndexOf(part) === i),
        )
      ) {
        flag = [flag[0] !== flag[1], flag[0]];
      }

      const character = flags.findIndex((f) => f.every((v, i) => v === flag[i]));

      if (pos < 0 || character < 0) {
        throw new Error('Missing generalized Springer parameter');
      }

      ss.localSystems[pos] = [c, character];
    }

    const dimBu = all[0].dimBu;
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
    let componentCharacterNames = componentClassNames;

    if (a === 0) {
      componentCharacterNames = Object.freeze(['Id']);
    }

    return Object.freeze({
      ...parameter,
      dimBu,
      dimension: 2 * rank * rank - 2 * dimBu,
      componentGroupOrder: order,
      componentGroupInvariantFactors: Object.freeze(Array<number>(a).fill(2)),
      componentCharacters: Object.freeze(componentCharacters),
      componentClassNames,
      componentCharacterNames,
    });
  });
  const sorted = [...series.values()].sort(
    (a, b) => Math.abs(a.defect) - Math.abs(b.defect) || b.defect - a.defect,
  );

  for (const ss of sorted) {
    if (
      ss.localSystems.some((x) => x === undefined) ||
      Object.keys(ss.localSystems).length !== ss.localSystems.length
    ) {
      throw new Error('Incomplete generalized Springer series');
    }
  }

  const result = Object.freeze({
    classes: Object.freeze(classes),
    series: Object.freeze(
      sorted.map((ss) =>
        Object.freeze({
          ...ss,
          localSystems: Object.freeze(ss.localSystems.map((pair) => Object.freeze(pair))),
        }),
      ),
    ),
  });
  cache.set(key, result);

  return result;
}
