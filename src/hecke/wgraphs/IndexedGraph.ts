// W-graph matrix rule from MIT Chevie.jl Chars.jl:1561–1600.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { lcm, Rational } from '../../algebra/Rational.js';
import type { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { Word } from '../../coxeter/Coxeter.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import { homogeneousTraceEvaluator } from '../characters/HomogeneousTraces.js';
import { indexedAction, type IndexedAction } from '../representation/IndexedAction.js';
import type { WGraph } from './Graph.js';

interface Link {
  readonly target: number;
  readonly weight: bigint;
}
interface Generator {
  readonly descents: Uint8Array;
  readonly outgoing: ReadonlyMap<number, readonly Link[]>;
}

/** Each sparse vector entry is a normalized polynomial in ascending powers
 * of v, with the common denominator D^length factored out of the vector. */
type Vector = Map<number, bigint[]>;

function compile(graph: WGraph, s: number, D: bigint): Generator {
  const descents = Uint8Array.from(graph.descents, (set) => Number(set.includes(s)));
  const outgoing = new Map<number, Link[]>();
  function add(source: number, target: number, mu: Rational): void {
    if (mu.numerator !== 0n) {
      const edges = outgoing.get(source) ?? [];
      edges.push({ target, weight: mu.numerator * (D / mu.denominator) });
      outgoing.set(source, edges);
    }
  }
  for (const { x, y, xy, yx } of graph.edges) {
    if (descents[x] === 1 && descents[y] === 0) {
      add(y, x, xy);
    } else if (descents[y] === 1 && descents[x] === 0) {
      add(x, y, yx);
    }
  }
  return { descents, outgoing };
}

/** Accumulate c v^shift p in one coefficient vector. */
function accumulate(out: bigint[], p: readonly bigint[], shift: number, c: bigint): void {
  for (let k = 0; k < p.length; k++) {
    if (p[k] !== 0n) {
      out[k + shift] += c * p[k];
    }
  }
}

function target(vector: Vector, i: number, length: number): bigint[] {
  let p = vector.get(i);
  if (p === undefined) {
    p = Array<bigint>(length).fill(0n);
    vector.set(i, p);
  }
  return p;
}

/** Apply a written product to one basis vector from right to left.
 * Every generator increases the degree bound by two. */
function product(steps: readonly Generator[], source: number, D: bigint): Vector {
  let vector: Vector = new Map([[source, [1n]]]);
  let length = 1;
  for (let i = steps.length - 1; i >= 0; i--) {
    const { descents, outgoing } = steps[i];
    const next = new Map<number, bigint[]>();
    length += 2;
    for (const [j, p] of vector) {
      const diagonal = target(next, j, length);
      if (descents[j] === 1) {
        accumulate(diagonal, p, 0, -D);
      } else {
        accumulate(diagonal, p, 2, D);
        const links = outgoing.get(j);
        if (links !== undefined) {
          for (const link of links) {
            accumulate(target(next, link.target, length), p, 1, link.weight);
          }
        }
      }
    }
    for (const [j, p] of next) {
      if (p.every((c) => c === 0n)) {
        next.delete(j);
      }
    }
    vector = next;
  }
  return vector;
}

function same(left: Vector, right: Vector): boolean {
  if (left.size !== right.size) {
    return false;
  }
  for (const [i, p] of left) {
    const other = right.get(i);
    if (other === undefined || p.some((x, k) => x !== other[k])) {
      return false;
    }
  }
  return true;
}

/** Check all braid columns in the universal one-parameter algebra. Both
 * sides have the same length, hence also the same denominator. Replacing v
 * by −v preserves these identities, including in the cell convention. */
function checkBraids(graph: WGraph, gens: readonly Generator[], D: bigint): void {
  const { rank, cartan } = graph.group;
  for (const s of rank) {
    for (let t = 0; t < s; t++) {
      const m = [2, 3, 4, 6][cartan[s][t] * cartan[t][s]];
      const left = Array.from({ length: m }, (_, i) => gens[i % 2 === 0 ? s : t]);
      const right = Array.from({ length: m }, (_, i) => gens[i % 2 === 0 ? t : s]);
      for (let j = 0; j < graph.descents.length; j++) {
        if (!same(product(left, j, D), product(right, j, D))) {
          throw new RangeError(
            'W-graph violates the braid relation for generators ' + t + ',' + s + ' at column ' + j,
          );
        }
      }
    }
  }
}

/** Compile once, then reuse the same validated integer transitions at both
 * the generic parameter and the actual ordered roots. */
export function compileWGraph(
  graph: WGraph,
): (algebra: HeckeAlgebra, scale: Polynomial) => IndexedAction {
  let D = 1n;
  for (const { xy, yx } of graph.edges) {
    D = lcm(lcm(D, xy.denominator), yx.denominator);
  }
  const gens = graph.group.rank.map((s) => compile(graph, s, D));
  checkBraids(graph, gens, D);
  const dimension = graph.descents.length;
  function steps(word: Word): readonly Generator[] {
    return word.map((s) => {
      if (!Number.isSafeInteger(s) || s < 0 || s >= gens.length) {
        throw new RangeError('A W-graph action requires valid generator indices');
      }
      return gens[s];
    });
  }
  return (algebra, scale) => {
    const evaluate = homogeneousTraceEvaluator(algebra.parameters[0] ?? [scale, scale.neg()]);
    function lift(p: readonly bigint[], length: number): Polynomial {
      const even = p.filter((_, i) => i % 2 === 0);
      const odd = p.filter((_, i) => i % 2 === 1);
      const value = evaluate([0, even, odd], length, scale);
      if (D === 1n) {
        return value;
      }
      return value.mul(new Rational(1n, D ** BigInt(length)));
    }
    function column(word: Word, source: number): ReadonlyMap<number, Polynomial> {
      const out = new Map<number, Polynomial>();
      for (const [row, p] of product(steps(word), source, D)) {
        out.set(row, lift(p, word.length));
      }
      return out;
    }
    function trace(word: Word): Polynomial {
      const action = steps(word);
      const sum = Array<bigint>(2 * word.length + 1).fill(0n);
      for (let j = 0; j < dimension; j++) {
        const p = product(action, j, D).get(j);
        if (p !== undefined) {
          accumulate(sum, p, 0, 1n);
        }
      }
      return lift(sum, word.length);
    }
    return indexedAction(algebra, dimension, column, trace);
  };
}
