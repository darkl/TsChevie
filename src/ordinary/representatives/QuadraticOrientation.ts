import type { Field, Fields } from './Field.js';
import { unitaryEvaluation } from './Frame.js';
import { matrices, table, type Matrix } from './Matrix.js';
import type { QuadraticBlock } from './OrthogonalChains.js';
import { quadraticFrames, quadraticGenerator, wittChange, type Plane } from './Quadratic.js';

/** Gaussian rank works in every extension used to compare singular spaces. */
export function fieldRank(b: Field, rows: Matrix) {
  const r = rows.map((x) => [...x]);
  let k = 0;
  for (let j = 0; j < rows.length; j++) {
    const i = r.findIndex((x, h) => h >= k && x[j] !== 0);
    if (i === -1) {
      continue;
    }
    [r[i], r[k]] = [r[k], r[i]];
    const scale = b.inverse(r[k][j]);
    for (let l = k + 1; l < rows.length; l++) {
      const f = b.mul(r[l][j], scale);
      if (f === 0) {
        continue;
      }
      for (let h = j; h < rows.length; h++) {
        r[l][h] = b.add(r[l][h], b.mul(f, r[k][h]));
      }
    }
    k++;
  }
  return k;
}

/** Parity of codimension of intersection with the first coordinate
 * ruling. In an anisotropic middle plane use the line (eta,1). */
function parity(tower: Fields, pairs: readonly Plane[], forward: QuadraticBlock['forward']) {
  const b = tower.base,
    r = pairs.length;
  const p = wittChange(b, pairs);
  let E = b,
    U: Matrix;
  if (typeof forward === 'string') {
    if (forward === 'fixed' && r % 2 !== 0) {
      throw new Error('Expected paired epsilon-zero chains');
    }
    U = table(2 * r, (i, j) => {
      if (forward === 'fixed' && j >= r / 2) {
        return Number(i === j + r / 2);
      }
      return Number(i === j);
    });
  } else {
    const d = forward.unitary;
    E = tower.over(2 * d);
    U = matrices(E).solve(unitaryEvaluation(E, b.size, d, r)).inverse;
  }
  const image = matrices(E).times(p, U);
  const projection = table(r, (i, j) => image[i + r][j]);
  if (pairs[r - 1].anisotropic) {
    const eta = quadraticGenerator(E, b.size);
    projection[0] = projection[0].map((x, j) => E.add(image[r - 1][j], E.mul(eta, x)));
  }
  return fieldRank(E, projection) % 2;
}

/** Compare local flags one extension at a time. Gluing two anisotropic
 * planes replaces the two conjugate forward lines by the diagonal plane.
 * Their intersection has dimension one, hence a single ruling reversal. */
export function quadraticTransport(
  tower: Fields,
  blocks: readonly QuadraticBlock[],
  rank: number,
  minus: boolean,
  odd?: boolean,
) {
  const frame = quadraticFrames(tower);
  const planes: Plane[] = [];
  let offset = 0,
    changes = 0,
    twists = 0;
  for (const block of blocks) {
    const pairs = frame.local(block);
    if (odd !== undefined) {
      changes += parity(tower, pairs, block.forward);
      twists += Number(pairs[pairs.length - 1].anisotropic);
    }
    function embed(v: readonly number[]) {
      const w = Array<number>(2 * rank).fill(0);
      for (const [i, x] of v.entries()) {
        w[offset + i] = x;
      }
      return w;
    }
    for (const { x, y, anisotropic } of pairs) {
      planes.push({ x: embed(x), y: embed(y), anisotropic });
    }
    offset += block.h.length;
  }
  const pairs = frame.join(planes);
  if (offset !== 2 * rank || pairs[rank - 1].anisotropic !== minus) {
    throw new Error('Wrong dimension or Witt type on the orthogonal plane sum');
  }
  const p = wittChange(tower.base, pairs);
  changes += Math.floor(twists / 2);
  if (odd !== undefined && (changes % 2 === 1) !== odd) {
    [p[0], p[2 * rank - 1]] = [p[2 * rank - 1], p[0]];
  }
  return { p, Q: frame.target(rank, minus) };
}
