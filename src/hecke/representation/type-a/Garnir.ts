// Specht quotient of Murphy.jl:326–461,525–543 in MIT Chevie.jl.
// Andrew Mathas (C) 1998. Copyright (c) 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as P } from '../../../algebra/MultivariateLaurentPolynomial.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import type { HeckeAlgebra } from '../../HeckeAlgebra.js';
import { indexedAction, type IndexedAction } from '../IndexedAction.js';
import type { RowWord, TableauBasis } from './Tableaux.js';

type Column = ReadonlyMap<number, P>;
interface Belt {
  readonly word: RowWord;
  readonly expansion: Column;
}

/** The unique standard Garnir tableau g just below the nonstandard shuffle
 * of two adjacent rows. In the Specht quotient the sum of all shuffles is
 * zero. In the scaled basis the coefficient of x is -delta^(length(g)+1-
 * length(x)), where the exponent counts upper-before-lower pairs. */
function garnir(basis: TableauBasis, r: number, c: number, delta: P): Belt {
  const start = basis.shape.slice(0, r).reduce((a, b) => a + b, 0) + c;
  const upper = basis.shape[r] - c;
  const lower = c + 1;
  const end = start + upper + lower;
  const word = basis.first.slice();
  word.fill(r + 1, start, start + c);
  word[start + c] = r;
  word[start + c + 1] = r + 1;
  word.fill(r, start + c + 2, end);
  const expansion = new Map<number, P>();
  const shuffle = word.slice();
  const powers = new Map<number, P>();
  function visit(u: number, l: number, k: number): void {
    if (u + l === 0) {
      if (k !== 0) {
        let coefficient = powers.get(k);
        if (coefficient === undefined) {
          coefficient = delta.pow(k).neg();
          powers.set(k, coefficient);
        }
        if (!coefficient.isZero) {
          expansion.set(basis.index(shuffle), coefficient);
        }
      }
      return;
    }
    const i = end - u - l;
    if (u > 0) {
      shuffle[i] = r;
      visit(u - 1, l, k + l);
    }
    if (l > 0) {
      shuffle[i] = r + 1;
      visit(u, l - 1, k);
    }
  }
  visit(upper, lower, 0);
  return { word, expansion };
}

/** Adjacent swaps moving each occurrence to its target, preserving order
 * within each row. This is a reduced word from the belt to the tableau. */
function transport(from: RowWord, to: RowWord): number[] {
  const current = from.slice();
  const steps: number[] = [];
  for (let j = 0; j < to.length; j++) {
    let i = current.indexOf(to[j], j);
    while (i > j) {
      [current[i - 1], current[i]] = [current[i], current[i - 1]];
      steps.push(--i);
    }
  }
  return steps;
}

/** Right Murphy multiplication on basis vectors, transposed for left
 * column actions. Write delta=-b. The scaled vector e_t=delta^length(t)m_t
 * removes all divisions by b, including in the Garnir transport. */
export function spechtAction(
  algebra: HeckeAlgebra,
  frame: Word,
  basis: TableauBasis,
): IndexedAction {
  const [a, b] = algebra.parameters[0] ?? [P.of(1), P.of(-1)];
  const delta = b.neg(),
    ab = a.mul(delta),
    sum = a.add(b),
    one = P.of(1);
  const local = Array<number>(frame.length);
  for (const [i, s] of frame.entries()) {
    local[s] = i;
  }
  const columns = frame.map(() => new Map<number, Column>());
  const belts = new Map<string, Belt>();

  function step(vector: Column, s: number): Column {
    const next = new Map<number, P>();
    for (const [source, factor] of vector) {
      for (const [row, x] of generator(s, source)) {
        const coefficient = x.mul(factor).add(next.get(row) ?? 0);
        if (coefficient.isZero) {
          next.delete(row);
        } else {
          next.set(row, coefficient);
        }
      }
    }
    return next;
  }

  function compute(s: number, index: number): Column {
    const t = basis.word(index),
      r = t[s],
      next = t[s + 1];
    if (r === next) {
      return new Map([[index, a]]);
    }
    if (next === r + 1) {
      let c = 0,
        below = 0;
      for (let j = 0; j < s; j++) {
        if (t[j] === r) {
          c++;
        } else if (t[j] === next) {
          below++;
        }
      }
      if (c === below) {
        if (basis.shape[r] === 1) {
          return new Map([[index, b]]);
        }
        const key = r + ',' + c;
        let belt = belts.get(key);
        if (belt === undefined) {
          belt = garnir(basis, r, c, delta);
          belts.set(key, belt);
        }
        let result = belt.expansion;
        // All input tableaux during this transport have smaller inversion
        // length than t, so any nested straightening terminates.
        for (const j of transport(belt.word, t)) {
          result = step(result, j);
        }
        return result;
      }
    }
    const swapped = t.slice();
    swapped[s] = next;
    swapped[s + 1] = r;
    const target = basis.index(swapped);
    if (r < next) {
      return new Map([[target, one]]);
    }
    return new Map([
      [target, ab],
      [index, sum],
    ]);
  }

  function generator(s: number, index: number): Column {
    const cache = columns[s];
    let image = cache.get(index);
    if (image === undefined) {
      image = compute(s, index);
      cache.set(index, image);
    }
    return image;
  }

  function letters(word: Word): number[] {
    return word.map((s) => {
      if (!Number.isSafeInteger(s) || s < 0 || s >= local.length) {
        throw new RangeError('A Specht action requires valid generator indices');
      }
      return local[s];
    });
  }

  function product(steps: Word, index: number): Column {
    if (steps.length === 0) {
      return new Map([[index, one]]);
    }
    let vector = generator(steps[steps.length - 1], index);
    for (let j = steps.length - 2; j >= 0; j--) {
      vector = step(vector, steps[j]);
    }
    return vector;
  }
  function trace(word: Word): P {
    const steps = letters(word);
    if (steps.length === 0) {
      return P.of(basis.dimension);
    }
    let total = P.of(0);
    for (let i = 0; i < basis.dimension; i++) {
      const value = product(steps, i).get(i);
      if (value !== undefined) {
        total = total.add(value);
      }
    }
    return total;
  }
  return indexedAction(algebra, basis.dimension, (word, i) => product(letters(word), i), trace);
}
