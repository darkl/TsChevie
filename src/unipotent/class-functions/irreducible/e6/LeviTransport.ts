import { integerInverse, multiply, type Matrix } from '../../../../algebra/Matrix.js';
import { wordMatrix } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { e6Weyl } from './Weyl.js';

/** A rank-four Levi, specified by its fixed plane and contributing root intersections. */
export interface E6LeviPlane {
  readonly plane: Matrix;
  /** Test images in an ambient root permutation. A single chamber per H-orbit suffices. */
  accepts(p: readonly number[], positive: ReadonlySet<number>, base: readonly number[]): boolean;
}

interface Position {
  readonly index: number;
  readonly corrections: Map<string, readonly number[]>;
}
const geometry = new WeakMap<E6LeviPlane, Map<string, readonly Position[]>>();

// The pointwise stabilizer of the ordered plane is W_L. Keep a correcting
// word at every point of its W_H orbit, including non-fixed representatives.
function positions(L: E6LeviPlane, H: RootDatumSubcoset) {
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
  const { elements, matrix } = e6Weyl();
  const positive = new Set(H.rootInclusion.slice(0, H.W.N));
  const seen = new Set<string>();
  const result: Position[] = [];
  for (const [index, { permutation }] of elements.entries()) {
    if (!L.accepts(permutation, positive, H.simpleRootIndices)) {
      continue;
    }
    const start = multiply(L.plane, matrix(index));
    if (seen.has(start.join())) {
      continue;
    }
    const corrections = new Map<string, readonly number[]>();
    const todo = [{ image: start, word: [] as number[] }];
    seen.add(start.join());
    for (const { image, word } of todo) {
      corrections.set(image.join(), word);
      for (const [i, g] of H.W.reflectionMatrices.entries()) {
        const next = multiply(image, g);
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

interface Transport {
  readonly index: number;
  readonly A: Matrix;
  readonly word: readonly number[];
}

/** Frobenius-fixed double cosets with DA = A u F_H modulo the inducing Weyl group. */
export function fixedPositions(L: E6LeviPlane, H: RootDatumSubcoset, D: Matrix): Transport[] {
  const { matrix } = e6Weyl();
  const back = integerInverse(H.F),
    target = multiply(L.plane, D);
  const result: Transport[] = [];
  for (const { index, corrections } of positions(L, H)) {
    const A = matrix(index);
    const word = corrections.get(multiply(multiply(target, A), back).join());
    if (word !== undefined) {
      result.push({ index, A, word });
    }
  }
  return result;
}

// The end weights span the plane fixed by roots 2,3,4,5 (one-based).
// A contributing intersection is a Levi of H. Put it in a standard
// chamber of H: four positive roots, all simple, means precisely A1^4.
let four: E6LeviPlane | undefined;
function d4() {
  if (four === undefined) {
    const { group } = e6Weyl();
    const roots = group.roots
      .slice(0, group.N)
      .flatMap((r, i) => (r[0] === 0 && r[5] === 0 ? [i] : []));
    four = {
      plane: [
        [4, 3, 5, 6, 4, 2],
        [2, 3, 4, 6, 5, 4],
      ],
      accepts(
        p: readonly number[],
        positive: ReadonlySet<number>,
        base: readonly number[],
      ): boolean {
        let count = 0;
        for (const i of roots) {
          const j = p[i] % group.N;
          if (positive.has(j)) {
            if (!base.includes(j)) {
              return false;
            }
            count++;
          }
        }
        return count === 4;
      },
    };
  }
  return four;
}

interface InvolutionPosition {
  readonly A: Matrix;
  readonly action: Matrix;
}
const rational = new WeakMap<RootDatumSubcoset, Map<string, readonly InvolutionPosition[]>>();
/** Transport the actual rational torus of the intersection for the linear character in (5). */
export function involutionPositions(
  H: RootDatumSubcoset,
  D: Matrix,
): readonly InvolutionPosition[] {
  let cache = rational.get(H);
  if (cache === undefined) {
    cache = new Map<string, readonly InvolutionPosition[]>();
    rational.set(H, cache);
  }
  const key = D.join();
  let result = cache.get(key);
  if (result === undefined) {
    result = fixedPositions(d4(), H, D).map(({ A, word }) => {
      const F = multiply(wordMatrix(H.W, word), H.F);
      return { A, action: multiply(multiply(A, F), integerInverse(A)) };
    });
    cache.set(key, result);
  }
  return result;
}
