import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { q } from '../../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../../algebra/Matrix.js';
import { fixedPositions } from '../LeviTransport.js';
import { e6Frame, type E6JordanClass } from '../Jordan.js';
import { e6Sign, type E6Chart, type E6ParameterDomain } from '../Parameters.js';
import { e6Weyl } from '../Weyl.js';
import type { CubicSeed } from './Seeds.js';

interface Embedding {
  readonly A: Matrix;
  readonly unused?: number;
  readonly green?: number;
  /** Actual eigenvalue of the unused A₁ line when it accompanies A₅. */
  readonly line?: number;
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
  const { elements } = e6Weyl();
  const H = d.centralizer;
  const frame = e6Frame(c);
  const result: Embedding[] = [];
  for (const { index, A, word } of fixedPositions(L, H, D)) {
    const p = elements[index].permutation;
    if (d.type === 'A5' || d.type === 'A2+A2') {
      result.push({ A, scalar: 0 });
      continue;
    }
    // The transported 2A₂ need not contain a simple root of the
    // ambient A₅. Use the support of its full root coordinates in H.
    const active = L.moving.map((i) => H.W.rootdec[H.rootInclusion.indexOf(p[i])]);
    const unused = frame.findIndex((f) => f.cycle[0].every((j) => active.every((r) => r[j] === 0)));
    if (unused < 0) {
      throw new Error('Missing unused E6 factor');
    }
    const f = frame[unused],
      base = f.cycle[0];
    const local = word.filter((i) => base.includes(i)).map((i) => base.indexOf(i));
    const green = f.model.greenIndex(local);
    if (d.type === 'A1+A5') {
      result.push({ A, unused, green, scalar: 0, line: (-1) ** local.length });
      continue;
    }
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
  if (!['A5', 'A1+A5', 'A2+A2', 'A1+A2+A2', 'A2+A2+A2'].includes(type)) {
    throw new RangeError('Unsupported mixed cubic E6 support');
  }
  const frame = e6Frame(c);
  return embeddings(seed, c).flatMap(({ A, scalar, unused, green, line }) => {
    let value = Value.of(q.pow(2)),
      offset = 0;
    const long = type === 'A5' || type === 'A1+A5';
    if (long && frame.some((f, i) => f.model.classLabels[c.columns[i]] === '33')) {
      // Remove the A5 central line or the independent A1 torus line.
      const t = [2, -2, 0, 0, -1, 1][seed.relative] - (line ?? c.domain.centralizer.F[1][1]);
      if (Math.abs(t) !== 1) {
        throw new Error('Invalid E6 relative line');
      }
      value = Value.of(q.pow(4).add(q.pow(5).mul(t)));
    }
    if (unused !== undefined && green !== undefined) {
      if (
        !long &&
        frame.some((f, i) => i !== unused && f.model.classLabels[c.columns[i]] !== '3')
      ) {
        return [];
      }
      value = value.mul(frame[unused].model.green[green][c.columns[unused]]);
      if (c.determinant !== undefined) {
        // K⁻¹ e4/3 is minus the third axis. The adjoint mark is in
        // powers of the actual semisimple point, and Δ adds z^δ.
        const axis = -Number(y.numerator[3][0].coefficient(0));
        offset = axis * scalar * e6Sign(c.domain.field.form) * c.determinant;
      }
    }
    return [{ A, value, offset }];
  });
}
