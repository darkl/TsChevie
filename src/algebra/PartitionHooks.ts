// Type A hooks shared with the ordinary and quantum degree formulas.
// Frank Luebeck & Jean Michel (C) 1992--2001; Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.

/** Column lengths of a partition given by weakly decreasing positive row lengths. */
export function conjugatePartition(rows: readonly number[]): number[] {
  const result: number[] = [];
  let height = rows.length;
  for (let column = 0; column < (rows[0] ?? 0); column++) {
    while (height > 0 && rows[height - 1] <= column) {
      height--;
    }
    result.push(height);
  }
  return result;
}

/** Hook lengths in row order for ordinary and quantum degree formulas. */
export function* typeAHookLengths(
  partition: readonly number[],
): Generator<number, void, undefined> {
  const columns = conjugatePartition(partition);
  for (const [i, row] of partition.entries()) {
    for (let j = 0; j < row; j++) {
      yield row - j + columns[j] - i - 1;
    }
  }
}
