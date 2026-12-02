// Partition inversion and closure follow MIT Chevie.jl tbl/weylbc.jl and tbl/weyld.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { SymbolRows } from './ClassicalSymbols.js';
import type { UnipotentClass } from './UnipotentFamily.js';

/** Recover Jordan blocks and, in characteristic two, the epsilon-zero marking of even blocks. */
export function classicalClassParameter(
  symbol: SymbolRows,
  type: 'B' | 'C' | 'D',
  characteristic: number,
): Pick<UnipotentClass, 'partition' | 'name' | 'epsilonZeroParts'> {
  const c = symbol.flat().sort((a, b) => a - b),
    parts: number[] = [],
    marked: number[] = [];

  for (let i = 0; i < c.length; ) {
    if (characteristic !== 2) {
      let l = 2 * (c[i] - i);

      if (type === 'C') {
        l--;
      }

      if (i + 1 === c.length || c[i + 1] > c[i]) {
        parts.push(l + 1);
        i++;
      } else {
        parts.push(l, l);
        i += 2;
      }
    } else {
      // In characteristic two B uses the symplectic partition, of size 2r.
      // Adjacent symbol entries at distance zero or one encode paired blocks;
      // equal entries are exactly the blocks with epsilon=0.
      const l = 2 * (c[i] - 2 * i);
      let offset = 0;

      if (type === 'D') {
        offset = 2;
      }

      if (i + 1 === c.length || c[i + 1] > c[i] + 1) {
        parts.push(l + offset);
        i++;
      } else {
        let part = l + offset - 1;

        if (c[i + 1] === c[i]) {
          part = l + offset - 2;
        }

        parts.push(part, part);

        if (c[i + 1] === c[i] && part !== 0) {
          marked.push(part);
        }

        i += 2;
      }
    }
  }

  const partition = Object.freeze(parts.filter((x) => x !== 0).sort((a, b) => b - a));

  if (characteristic !== 2) {
    let name = partition.join('');

    if (partition.some((x) => x >= 10)) {
      name = `(${partition.join(',')})`;
    }

    return { partition, name };
  }

  const epsilonZeroParts = Object.freeze(marked.sort((a, b) => a - b));
  const name = [...new Set(partition)]
    .map((part) => {
      const block = partition.filter((x) => x === part);
      let label = block.join('');

      if (part >= 10) {
        label = `[${block.join(',')}]`;
      }

      if (epsilonZeroParts.includes(part)) {
        return `(${label})`;
      } else {
        return label;
      }
    })
    .join('');

  return { partition, name, epsilonZeroParts };
}

/** Hasse covers for closure containment, with characteristic-two epsilon and type D split classes. */
export function classicalClosureCovers(
  classes: readonly UnipotentClass[],
): readonly (readonly number[])[] {
  const below = classes.map((x, i) =>
    classes.map((y, j) => {
      if (i === j) {
        return false;
      }

      // Distinct very-even classes have the same parameter but are incomparable.
      if (
        JSON.stringify([x.partition, x.epsilonZeroParts]) ===
        JSON.stringify([y.partition, y.epsilonZeroParts])
      ) {
        return false;
      }

      if (x.epsilonZeroParts === undefined) {
        let excess = 0;

        for (let k = 0; k < Math.max(x.partition.length, y.partition.length); k++) {
          excess += (y.partition[k] ?? 0) - (x.partition[k] ?? 0);

          if (excess < 0) {
            return false;
          }
        }

        return true;
      }

      // Spaltenstein's truncated-column sums refine partition dominance: an
      // epsilon-zero block in the larger class imposes an additional parity condition.
      const m = Math.max(x.partition[0], y.partition[0]);

      const f = (p: readonly number[]) =>
        Array.from({ length: m }, (_, k) => p.reduce((v, a) => v + Math.min(a, k + 1), 0));

      const fx = f(x.partition),
        fy = f(y.partition);

      for (let k = 0; k < m; k++) {
        if (fx[k] < fy[k]) {
          return false;
        }

        if (fx[k] === fy[k] && y.epsilonZeroParts!.includes(k + 1)) {
          if (x.partition.includes(k + 1) && !x.epsilonZeroParts.includes(k + 1)) {
            return false;
          }

          if (k + 1 < m && (fx[k + 1] - fy[k + 1]) % 2 !== 0) {
            return false;
          }
        }
      }

      return true;
    }),
  );

  // A comparable pair is a cover precisely when no third class lies between it.
  return Object.freeze(
    below.map((row, i) =>
      Object.freeze(
        row.flatMap((b, j) => (b && !row.some((middle, k) => middle && below[k][j]) ? [j] : [])),
      ),
    ),
  );
}
