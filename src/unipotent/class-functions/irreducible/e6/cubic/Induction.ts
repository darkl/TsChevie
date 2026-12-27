import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { q } from '../../../../../algebra/LaurentPolynomial.js';
import { integerInverse, rowTimes, type Matrix } from '../../../../../algebra/Matrix.js';
import {
  reflectionWord,
  wordPermutation,
} from '../../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { e6Frame, type E6JordanClass } from '../Jordan.js';
import type { E6Chart, E6ParameterDomain } from '../Parameters.js';
import { e6Weyl } from '../Weyl.js';
import { sign } from './Fibres.js';
import type { CubicLevi, CubicSeed } from './Seeds.js';

interface Position {
  readonly index: number;
  readonly corrections: Map<string, readonly number[]>;
}
const geometry = new WeakMap<CubicLevi, Map<string, readonly Position[]>>();

// The six perpendicular roots span the inducing centre plane. Its
// pointwise stabilizer is W_L. Quotient the ordered images by W_H,
// retaining a correcting word for each possible Frobenius return.
function positions(L: CubicLevi, c: E6JordanClass) {
  const H = c.domain.centralizer;
  const key = H.simpleRootIndices.join();
  let cache = geometry.get(L);
  if (cache === undefined) {
    cache = new Map<string, readonly Position[]>();
    geometry.set(L, cache);
  }
  const known = cache.get(key);
  if (known !== undefined) {
    return known;
  }
  const { group, elements } = e6Weyl();
  const positive = new Set(H.rootInclusion.slice(0, H.W.N));
  const generators = H.simpleRootIndices.map((i) =>
    wordPermutation(group, reflectionWord(group, i)),
  );
  const seen = new Set<string>();
  const result: Position[] = [];
  for (let index = 0; index < elements.length; index++) {
    const p = elements[index].permutation;
    if (!L.moving.every((i) => positive.has(p[i]))) {
      continue;
    }
    const start = L.fixed.map((i) => p[i]);
    if (seen.has(start.join())) {
      continue;
    }
    const corrections = new Map<string, readonly number[]>();
    const todo = [{ image: start, word: [] as number[] }];
    seen.add(start.join());
    for (const { image, word } of todo) {
      corrections.set(image.join(), word);
      for (const [i, g] of generators.entries()) {
        const next = image.map((j) => g[j]);
        const stamp = next.join();
        if (!seen.has(stamp)) {
          seen.add(stamp);
          todo.push({ image: next, word: [...word, i] });
        }
      }
    }
    result.push({ index, corrections });
  }
  cache.set(key, result);
  return result;
}

function rootIndex(i: number, D: Matrix) {
  const { roots } = e6Weyl().group;
  const image = rowTimes(roots[i], D);
  const j = roots.findIndex((r) => r.every((a, k) => a === image[k]));
  if (j < 0) {
    throw new Error('Expected an E6 root transporter');
  }
  return j;
}

interface Embedding {
  readonly A: Matrix;
  readonly unused?: number;
  readonly green?: number;
  /** Scalar on the isolated third axis in powers of z after killing the unused axis. */
  readonly scalar: number;
}
const fixed = new WeakMap<CubicSeed, WeakMap<E6ParameterDomain, readonly Embedding[]>>();
function embeddings(seed: CubicSeed, c: E6JordanClass) {
  let cache = fixed.get(seed);
  if (cache === undefined) {
    cache = new WeakMap();
    fixed.set(seed, cache);
  }
  const d = c.domain;
  const known = cache.get(d);
  if (known !== undefined) {
    return known;
  }
  const { levi: L, D } = seed;
  const { elements, matrix } = e6Weyl();
  const H = d.centralizer,
    back = integerInverse(H.F);
  const frame = e6Frame(c);
  const result: Embedding[] = [];
  const target = L.fixed.map((i) => rootIndex(i, D));
  for (const { index, corrections } of positions(L, c)) {
    const p = elements[index].permutation;
    // D A = A u F_H modulo W_L. A rational double coset occurs once.
    const word = corrections.get(target.map((i) => rootIndex(p[i], back)).join());
    if (word === undefined) {
      continue;
    }
    const A = matrix(index);
    if (d.type === 'A5' || d.type === 'A2+A2') {
      result.push({ A, scalar: 0 });
      continue;
    }
    const active = new Set(L.moving.map((i) => p[i]));
    const unused = frame.findIndex((f) =>
      f.cycle[0].every((j) => !active.has(H.simpleRootIndices[j])),
    );
    if (unused < 0) {
      throw new Error('Missing unused E6 factor');
    }
    const f = frame[unused],
      base = f.cycle[0];
    const green = f.model.greenIndex(
      word.filter((i) => base.includes(i)).map((i) => base.indexOf(i)),
    );
    const nodes = base.map((i) => H.simpleRootIndices[i]);
    let scalar = 0;
    if (nodes.includes(0)) {
      scalar = -1;
    }
    if (nodes.includes(5)) {
      scalar = 1;
    }
    result.push({ A, unused, green, scalar });
  }
  cache.set(d, result);
  return result;
}

interface MixedTerm {
  readonly value: Value;
  readonly A: Matrix;
  readonly offset: number;
}

/** Fixed double cosets and the marked relative Green terms of equation (4). */
export function mixed(seed: CubicSeed, c: E6JordanClass, y: E6Chart): MixedTerm[] {
  const type = c.domain.type;
  if (!['A5', 'A2+A2', 'A1+A2+A2', 'A2+A2+A2'].includes(type)) {
    throw new RangeError('Unsupported mixed cubic E6 support');
  }
  const frame = e6Frame(c);
  return embeddings(seed, c).flatMap(({ A, scalar, unused, green }) => {
    let value = Value.of(q.pow(2)),
      offset = 0;
    if (type === 'A5' && c.label === '33') {
      // Remove the action on the A5 central line from the plane trace.
      const t = [2, -2, 0, 0, -1, 1][seed.relative] - c.domain.centralizer.F[1][1];
      if (Math.abs(t) !== 1) {
        throw new Error('Invalid E6 relative line');
      }
      value = Value.of(q.pow(4).add(q.pow(5).mul(t)));
    } else if (unused !== undefined && green !== undefined) {
      if (frame.some((f, i) => i !== unused && f.model.classLabels[c.columns[i]] !== '3')) {
        return [];
      }
      value = value.mul(frame[unused].model.green[green][c.columns[unused]]);
      if (c.determinant !== undefined) {
        // K⁻¹ e4/3 is minus the third axis. The adjoint mark is in
        // powers of the actual semisimple point, and Δ adds z^δ.
        const axis = -Number(y.numerator[3][0].coefficient(0));
        offset = axis * scalar * sign(c.domain.field) * c.determinant;
      }
    }
    return [{ A, value, offset }];
  });
}
