import type { KazhdanLusztigPreorder } from './CellTypes.js';

type CellGraph = readonly (readonly number[])[];

/** Iterative Kosaraju decomposition, avoiding recursion and fixed-width bit masks. */
function components(graph: CellGraph): readonly (readonly number[])[] {
  const seen = Array<boolean>(graph.length).fill(false);
  const order: number[] = [];
  const reversed: number[][] = Array.from({ length: graph.length }, () => []);

  for (const [source, targets] of graph.entries()) {
    for (const target of targets) {
      reversed[target].push(source);
    }
  }
  for (let root = 0; root < graph.length; root++) {
    if (seen[root]) {
      continue;
    }
    const pending: (readonly [number, boolean])[] = [[root, false]];
    while (pending.length !== 0) {
      const [node, expanded] = pending.pop()!;
      if (expanded) {
        order.push(node);
      } else if (!seen[node]) {
        seen[node] = true;
        pending.push([node, true]);
        for (let i = graph[node].length - 1; i >= 0; i--) {
          if (!seen[graph[node][i]]) {
            pending.push([graph[node][i], false]);
          }
        }
      }
    }
  }

  seen.fill(false);
  const result: (readonly number[])[] = [];
  for (const root of order.reverse()) {
    if (seen[root]) {
      continue;
    }
    const part: number[] = [];
    const pending = [root];
    seen[root] = true;
    while (pending.length !== 0) {
      const node = pending.pop()!;
      part.push(node);
      for (const next of reversed[node]) {
        if (!seen[next]) {
          seen[next] = true;
          pending.push(next);
        }
      }
    }
    result.push(Object.freeze(part.sort((a, b) => a - b)));
  }
  return Object.freeze(result.sort((a, b) => a[0] - b[0]));
}

/** Edges go from an upper element to a lower one; reachability includes equality. */
export class CellPreorder {
  readonly cells: readonly (readonly number[])[];
  readonly cellIndices: readonly number[];
  readonly #graph: CellGraph;
  readonly #reachable = new Map<number, readonly boolean[]>();
  #matrix: KazhdanLusztigPreorder | undefined;
  #quotient: KazhdanLusztigPreorder | undefined;

  constructor(graph: CellGraph) {
    this.#graph = Object.freeze(graph.map((row) => Object.freeze([...row])));
    this.cells = components(this.#graph);
    const indices = Array<number>(graph.length).fill(0);
    for (const [index, part] of this.cells.entries()) {
      for (const element of part) {
        indices[element] = index;
      }
    }
    this.cellIndices = Object.freeze(indices);
    Object.freeze(this);
  }

  #from(upper: number): readonly boolean[] {
    const cached = this.#reachable.get(upper);
    if (cached !== undefined) {
      return cached;
    }
    const reached = Array<boolean>(this.#graph.length).fill(false);
    const pending = [upper];
    reached[upper] = true;
    while (pending.length !== 0) {
      const node = pending.pop()!;
      for (const lower of this.#graph[node]) {
        if (!reached[lower]) {
          reached[lower] = true;
          pending.push(lower);
        }
      }
    }
    const result = Object.freeze(reached);
    this.#reachable.set(upper, result);
    return result;
  }

  precedes(lower: number, upper: number): boolean {
    if (this.#matrix !== undefined) {
      return this.#matrix[lower][upper];
    }
    return this.#from(upper)[lower];
  }

  matrix(): KazhdanLusztigPreorder {
    if (this.#matrix === undefined) {
      const columns = this.#graph.map((_, upper) => this.#from(upper));
      this.#matrix = Object.freeze(
        this.#graph.map((_, lower) => Object.freeze(columns.map((column) => column[lower]))),
      );
      // Dense output replaces the per-upper cache, rather than retaining both.
      this.#reachable.clear();
    }
    return this.#matrix;
  }

  quotient(): KazhdanLusztigPreorder {
    if (this.#quotient === undefined) {
      this.#quotient = Object.freeze(
        this.cells.map((lower) =>
          Object.freeze(this.cells.map((upper) => this.precedes(lower[0], upper[0]))),
        ),
      );
    }
    return this.#quotient;
  }
}
