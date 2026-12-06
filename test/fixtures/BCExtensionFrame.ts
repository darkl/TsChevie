import assert from 'node:assert/strict';
import type { Matrix } from '../../src/index.js';
import { isJsonObject, parseJson } from './JsonValues.ts';
import type { JsonObject, JsonValue } from './JsonValues.ts';

/** A relative B/C root frame, including its literal source and path to the preferred chain. */
export interface BCExtensionRelativeFrame {
  readonly relativeCartan: number[][];
  readonly sourceRelativeCartan: number[][];
  readonly sourceRelativeFrame: number[];
}

/**
 * Certify a B/C chain in C or B convention (including faithful Spin and nonprincipal D).
 * Root-length duality preserves the signed Weyl group. Source generator order and
 * lengths are retained separately; character rows, local systems and coefficients
 * are untouched. Rank zero and A1 keep their unique Cartan matrices.
 */
export function bcExtensionRelativeFrame(
  source: Matrix,
  preferB: boolean,
): BCExtensionRelativeFrame {
  const rank = source.length;
  assert(
    source.every((row) => row.length === rank),
    'Relative Cartan must be square',
  );
  assert(
    source.every((row, i) =>
      row.every((x, j) => {
        if (i === j) {
          return x === 2;
        }

        return x === 0 || x === -1 || x === -2;
      }),
    ),
    'Expected an integral B/C Cartan matrix',
  );
  const cartan: number[][] = Array.from({ length: rank }, (_, i) =>
    Array.from({ length: rank }, (_, j) => {
      if (i === j) {
        return 2;
      }

      if (Math.abs(i - j) === 1) {
        return -1;
      }

      return 0;
    }),
  );
  let permutation = Array.from({ length: rank }, (_, i) => i);

  if (rank > 1) {
    if (preferB) {
      cartan[0][1] = -2;
    } else {
      cartan[1][0] = -2;
    }

    const neighbors = source.map((row, i) =>
      row.flatMap((x, j) => {
        if (i !== j && x !== 0) {
          return [j];
        }

        return [];
      }),
    );
    const start = neighbors.findIndex(
      (row, i) => row.length === 1 && source[i][row[0]] * source[row[0]][i] === 2,
    );
    assert(start >= 0, 'Relative B/C chain requires its double-edge endpoint');
    permutation = [start];
    const visited = new Set(permutation);

    while (permutation.length < rank) {
      const end = permutation[permutation.length - 1];
      const next = neighbors[end].filter((i) => !visited.has(i));
      assert.equal(next.length, 1, 'Relative B/C diagram must be a chain');
      permutation.push(next[0]);
      visited.add(next[0]);
    }
  }

  const reordered = permutation.map((i) => permutation.map((j) => source[i][j]));
  const dual = cartan.map((_, i) => cartan.map((row) => row[i]));
  assert(
    JSON.stringify(reordered) === JSON.stringify(cartan) ||
      JSON.stringify(reordered) === JSON.stringify(dual),
    'Relative Cartan differs from the preferred B/C frame and its dual',
  );
  return {
    relativeCartan: cartan,
    sourceRelativeCartan: source.map((row) => [...row]),
    sourceRelativeFrame: permutation,
  };
}

function integerMatrix(input: JsonValue): number[][] {
  assert(Array.isArray(input), 'Expected a relative Cartan matrix');
  return input.map((row: JsonValue) => {
    assert(Array.isArray(row), 'Expected a relative Cartan row');
    return row.map((value: JsonValue) => {
      assert(
        typeof value === 'number' && Number.isSafeInteger(value),
        'Expected integral Cartan entries',
      );
      return value;
    });
  });
}

/** Normalize only relative-root metadata in a saved literal Julia record before full schema checking. */
export function normalizeBCExtensionRecord(text: string): JsonObject {
  const record = parseJson(text);
  assert(isJsonObject(record) && Array.isArray(record.series), 'Expected a B/C extension record');
  record.series = record.series.map((series: JsonValue) => {
    assert(
      isJsonObject(series) && Array.isArray(series.centralCharacter),
      'Expected a Springer series',
    );
    const faithful =
      record.family === 'spin' &&
      series.centralCharacter.some(
        (phase: JsonValue) => isJsonObject(phase) && phase.order === 2 && phase.exponent === 1,
      );
    const source = integerMatrix(series.sourceRelativeCartan ?? series.relativeCartan);
    return { ...series, ...bcExtensionRelativeFrame(source, faithful) };
  });
  return record;
}
