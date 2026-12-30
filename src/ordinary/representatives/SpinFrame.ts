import type { OrdinaryMark } from '../index.js';
import { moduloOne } from '../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { turn } from '../../unipotent/class-functions/selection/Exact.js';
import { apply, volume } from './Clifford.js';
import type { Fields } from './Field.js';
import { transport } from './Forms.js';
import { evenForm, orientation } from './Frame.js';
import { direct, matrices } from './Matrix.js';
import { signedChains } from './Reciprocal.js';
import type { OrdinaryPrimaryBlock } from './Types.js';

type Fixed = Extract<OrdinaryMark, { kind: 'cayley' }>;

/** The scalar part of the marked Spin lift of a free cycle is the
 * product of (1+x)/(2 sqrt(x)). Take the half after reducing each
 * forward logarithm. The product is rational or sqrt(generator)
 * times a rational element. Move only this last bit between fields. */
export function cycleScalar(tower: Fields, block: OrdinaryPrimaryBlock) {
  const { degree: d, sign, partition } = block;
  const q = tower.base.size,
    K = tower.over(2);
  let start = turn(block.turn);
  if (sign === 1) {
    const E = tower.over(d);
    let h = turn(0),
      num = 1;
    for (let j = 0; j < d; j++) {
      num = E.mul(num, E.add(1, E.at(start)));
      h = h.add(start);
      start = moduloOne(start.mul(q));
    }
    if (num >= q) {
      throw new Error('Linear norm did not descend');
    }
    const den = K.mul(K.pow(2, d), K.at(h.div(2)));
    return K.pow(
      K.mul(num, K.inverse(den)),
      partition.reduce((x, y) => x + y, 0),
    );
  }
  const E = tower.over(2 * d);
  let value = 1;
  for (let j = 0; j < d; j++) {
    const half = E.at(start.div(2));
    value = E.mul(value, E.mul(E.add(half, E.inverse(half)), E.inverse(2)));
    start = moduloOne(start.mul(q));
  }
  let factor = 1;
  if (value >= q) {
    const root = E.pow(E.generator, (E.size - 1) / (2 * (q - 1)));
    value = E.mul(value, E.inverse(root));
    factor = K.pow(K.generator, (q + 1) / 2);
  }
  if (value >= q) {
    throw new Error('Unitary scalar did not descend');
  }
  return K.pow(
    K.mul(value, factor),
    partition.reduce((x, y) => x + y, 0),
  );
}

/** Convert the decreasing Cayley determinants to bilinear primitive
 * forms. B has ambient determinant one in the catalog. In D use twice
 * the quadratic pairing. Preserve the first connected D2 label. */
export function spinFixed(tower: Fields, fixed: Fixed, dimension: number) {
  const b = tower.base,
    q = b.size,
    a = matrices(b);
  const parts = fixed.partition;
  const n = parts.reduce((x, y) => x + y, 0),
    r = Math.floor(n / 2);
  const odd = dimension % 2 !== 0;
  let scale = (-1) ** (((q - 1) / 2) * Math.floor(dimension / 2));
  if (!odd) {
    scale = 1 - 2 * Number(q % 8 === 3 || q % 8 === 5);
  }
  const lengths = [...new Set(parts.filter((v) => v % 2 !== 0))];
  const signs = lengths
    .map((k, i) => fixed.signs[i] * scale ** parts.filter((t) => t === k).length)
    .reverse();
  const chains = signedChains(b, { partition: parts, sign: fixed.eigenvalue }, false, signs);
  const h = direct(chains.map((x) => x.h));
  const block = { h, s: direct(chains.map((x) => x.s)), u: direct(chains.map((x) => x.u)) };
  if (n % 2 !== 0) {
    return { block };
  }
  const minus = signs.reduce((s, y) => s * y, 1) !== (-1) ** (((q - 1) / 2) * r);
  const J = evenForm(b, r, minus);
  let p = transport(b, h, J, false);
  if (signs.length === 0) {
    const frame = orientation(b);
    frame.veryEven(r, r === 2);
    for (const x of chains) {
      frame.linear(x.h.length / 2);
    }
    p = frame.adjust(p, false, false);
  }
  const t = a.solve(p).inverse;
  const v = volume(tower, n, minus);
  return {
    block,
    p,
    minus,
    word: { scalar: v.scalar, vectors: v.vectors.map((x) => apply(b, t, x)) },
  };
}
