// Pinned Chevie.jl weylf4.jl (a0a6890387) and Geck, arXiv:0711.2522v4,
// Lemma 3.7 and Table 1. The generic reference has no KL action dependency.
import assert from 'node:assert/strict';
import { Rational } from '../../src/algebra/Rational.js';
import type { WeylCharacterTable } from '../../src/hecke/weyl/Types.js';
import type { Word } from '../../src/coxeter/Coxeter.js';
import { MultivariateLaurentPolynomial as P } from '../../src/algebra/MultivariateLaurentPolynomial.js';
import {
  AsymptoticHeckeAlgebra,
  AsymptoticLaurentElement,
  lusztigHomomorphism,
  type LusztigHomomorphism,
} from '../../src/hecke/asymptotic/index.js';
import type { KazhdanLusztigCells } from '../../src/hecke/cells/KazhdanLusztigCells.js';
import { f4GeckRows, f4GeckInvariant } from './F4AsymptoticReference.ts';
import { readFixture } from './FixtureIO.ts';

const reference = readFixture(
  'hecke-f4-characters.json',
  new URL('./oracles/hecke-f4-characters.json', import.meta.url),
);
export const classWords = reference.classWords;
const input = reference.cases.find((c) => c.name === 'F4-unequal')!;
interface Leading {
  readonly coefficient: bigint;
  readonly values: readonly bigint[];
}
type CharacterLookup = (w: Word) => Leading;

type Coefficient = (exponent: number) => readonly bigint[];

/** A separate trace calculation on the unweighted group word axis. For
 * sy and ys of the same length, cyclicity gives equal traces. Otherwise,
 * writing x for the longer neighbour and z for the shorter, cyclicity and
 * the quadratic relation give tr(T_x) = (q_s-1) tr(T_y) + q_s tr(T_z).
 * Propagate these equations from all minimal lifts. No production cocenter
 * reduction, generic representation or cell coefficients enter this check. */
function traceEquations(
  C: KazhdanLusztigCells,
  table: WeylCharacterTable,
  minimal: readonly Coefficient[],
): ReadonlyMap<Word, Coefficient> {
  const read = new Map<Word, Coefficient>();
  const links = new Map(C.words.map((w) => [w, new Set<Word>()]));
  for (const y of C.words) {
    const j = Number(table.classOf(y));
    if (classWords[j].length === y.length) {
      read.set(y, minimal[j]);
    }
    for (const s of table.group.rank) {
      const left = C.words[C.wordIndex([s, ...y])],
        right = C.words[C.wordIndex([...y, s])];
      if (left.length === right.length) {
        links.get(left)!.add(right);
        links.get(right)!.add(left);
        continue;
      }
      const [x, z] = left.length > right.length ? [left, right] : [right, left];
      if (read.has(x)) {
        continue;
      }
      const shift = 2 * C.basis.weights[s];
      const cache = new Map<number, readonly bigint[]>();
      read.set(x, (k: number): readonly bigint[] => {
        const previous = cache.get(k);
        if (previous !== undefined) {
          return previous;
        }
        const low = read.get(z)!(k - shift);
        const down = read.get(y)!(k - shift);
        const same = read.get(y)!(k);
        const result = low.map((v, i) => v + down[i] - same[i]);
        cache.set(k, result);
        return result;
      });
    }
  }
  const queue = [...read.keys()];
  for (const x of queue) {
    for (const z of links.get(x)!) {
      if (!read.has(z)) {
        read.set(z, read.get(x)!);
        queue.push(z);
      }
    }
  }
  assert.equal(read.size, C.words.length);
  return read;
}

/** Shift each literal row by Geck's a_E so one power L(w) suffices
 * for all rows. Lemma 3.7 then recovers the signed unit. */
export function leadingCharacters(
  table: WeylCharacterTable,
  C: KazhdanLusztigCells,
  a: number,
  b: number,
): CharacterLookup {
  assert.deepEqual(input.variables, ['u', 'v']);
  assert.deepEqual(
    [...table.columns()].map((c) => c.word),
    classWords,
  );
  const rows = f4GeckRows.map((_, i) => f4GeckInvariant(i, a, b));
  const zero = rows.map(() => 0n);
  const minimal = classWords.map((_, j): Coefficient => {
    const coefficients = new Map<number, bigint[]>();
    for (const [i, row] of input.values.entries()) {
      for (const [[l, r], n] of row[j]) {
        const k = rows[i].a + 2 * (a * l + b * r);
        const value = coefficients.get(k) ?? [...zero];
        value[i] += BigInt(n);
        coefficients.set(k, value);
      }
    }
    return (k: number) => coefficients.get(k) ?? zero;
  });
  const trace = traceEquations(C, table, minimal);
  const cache = new Map<Word, Leading>();
  return (w: Word): Leading => {
    const previous = cache.get(w);
    if (previous !== undefined) {
      return previous;
    }
    const sign = w.length % 2 === 0 ? 1n : -1n;
    const values = trace.get(w)!(C.basis.weight(w)).map((c) => c * sign);
    const sum = rows.reduce((s, { f }, i) => s.add(new Rational(values[i], f)), Rational.of(0));
    const result = { coefficient: sum.toBigInt(), values };
    cache.set(w, result);
    return result;
  };
}

/** Tits deformation identifies the pullback of each J trace. The expected
 * value is the literal generic trace with exponents scaled by 2a and 2b. */
function checkClassTraces(phi: LusztigHomomorphism, leading: CharacterLookup): void {
  const { weights } = phi.basis;
  const C = phi.target.cells;
  // Trace vanishes between distinct orthogonal distinguished projections.
  const diagonal = new Set(
    C.words.filter((w) => C.cellIndex('left', w) === C.cellIndex('left', [...w].reverse())),
  );
  for (const [j, w] of classWords.entries()) {
    const sums = f4GeckRows.map(() => P.of(0));
    for (const { word, coefficient } of phi.basisImage(w).terms) {
      if (!diagonal.has(word)) {
        continue;
      }
      for (const [i, n] of leading(word).values.entries()) {
        if (n !== 0n) {
          sums[i] = sums[i].add(coefficient.mul(n));
        }
      }
    }
    for (const [i, row] of input.values.entries()) {
      const expected = new P(
        row[j].map(([[l, r], n]) => ({
          powers: [['v', 2 * weights[0] * l + 2 * weights[2] * r]],
          coefficient: BigInt(n),
        })),
      );
      assert(sums[i].equals(expected), 'F4 generic trace, row ' + i + ', class ' + j);
    }
  }
}

/** Compare the actual target products with the signed simple action on
 * a non-distinguished vector of each non-singleton left cell (P15).
 * No phi cache or J model enters the expected column. */
function checkColumns(phi: LusztigHomomorphism): void {
  const J = phi.target,
    C = J.cells,
    v = P.variable('v');
  for (const part of C.leftCells) {
    const w = part.find((x) => J.one.coefficient(x) === 0n) ?? part[0];
    for (const s of phi.source.group.rank) {
      const d = phi.basis.weights[s];
      const expected = new AsymptoticLaurentElement(J, [
        { word: w, coefficient: v.pow(2 * d) },
        ...C.action('left', s, w)
          .filter((t) => part.includes(t.word))
          .map((t) => ({
            word: t.word,
            coefficient: v.pow(d).neg().mul(t.coefficient),
          })),
      ]);
      assert(
        phi.generatorImage(s).mul(J.basis(w)).equals(expected),
        'F4 column ' + w.join(',') + ' at ' + s,
      );
    }
  }
}

/** Exercise the public homomorphism, including actual Laurent target
 * multiplication. The ambient cells and leading-trace cache are reused. */
export function checkF4Map(C: KazhdanLusztigCells, leading: CharacterLookup): void {
  const J = new AsymptoticHeckeAlgebra(C, { maximumProducts: 4096 });
  const phi = lusztigHomomorphism(J, { maximumElements: 1152 });
  const W = phi.source.group,
    v = P.variable('v');
  const images = W.rank.map((s) => phi.generatorImage(s));
  function product(w: Word): AsymptoticLaurentElement {
    return w.map((s) => images[s]).reduce((x, y) => x.mul(y));
  }
  assert(phi.apply([]).equals(phi.one));
  for (const s of W.rank) {
    const [a, b] = phi.source.parameters[s];
    assert(images[s].sub(a).mul(images[s].sub(b)).isZero);
    const d = phi.basis.weights[s];
    assert(
      images[s].equals(phi.one.scale(a).sub(phi.basisImage([s], 'cprime-dagger').scale(v.pow(d)))),
    );
    assert(phi.basisImage([s], 'normalized').equals(images[s].scale(v.pow(-d))));
    for (const t of W.rank) {
      if (t <= s) {
        continue;
      }
      const length = 2 + W.cartan[s][t] * W.cartan[t][s];
      const alternate = (x: number, y: number): Word =>
        Array.from({ length }, (_, i) => (i % 2 === 0 ? x : y));
      const left = alternate(s, t),
        right = alternate(t, s);
      const image = product(left);
      assert(image.equals(product(right)));
      assert(image.equals(phi.apply(left)));
    }
  }
  // An odd-length product of full support tests the C/prime-dagger sign.
  const w = [0, 2, 1, 2, 3];
  assert(phi.basisImage(w).equals(product(w)));
  assert(phi.basisImage(w, 'c').equals(phi.basisImage(w, 'cprime-dagger').neg()));
  assert(phi.basisImage(w, 'cprime').equals(phi.apply(phi.basis.basis(w))));
  // The two symmetrizers have opposite one-dimensional supports.
  const longest = classWords[1];
  assert.equal(longest.length, 24);
  const L = phi.basis.weight(longest);
  const factor = new P(
    J.words.map((x) => ({
      powers: [['v', 2 * phi.basis.weight(x) - L]],
      coefficient: 1n,
    })),
  );
  for (const [label, word] of [
    ['cprime', []],
    ['cprime-dagger', longest],
  ] as const) {
    const image = phi.basisImage(longest, label);
    assert.equal(image.terms.length, 1);
    assert(image.coefficient(word).equals(factor));
  }
  checkColumns(phi);
  checkClassTraces(phi, leading);
}
