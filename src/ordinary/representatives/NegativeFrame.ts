import { Rational } from '../../algebra/Rational.js';
import { moduloOne } from '../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { turn } from '../../unipotent/class-functions/selection/Exact.js';
import { apply, axes } from './Clifford.js';
import type { Field, Fields } from './Field.js';
import { transport } from './Forms.js';
import { evenForm, orientation } from './Frame.js';
import { direct, matrices } from './Matrix.js';
import { restrict, scalar, signedChains } from './Reciprocal.js';
import type { OrdinaryPrimaryBlock } from './Types.js';

/** Identify the quadratic subfield with its specified generator, also
 * when the primitive polynomial chooses the conjugate embedding. */
function quadratic(E: Field, K: Field, q: number, x: number) {
  if (x < q || K === E) {
    return x;
  }
  const z = E.pow(E.generator, (E.size - 1) / (K.size - 1));
  const d = E.add(z, E.neg(E.pow(z, q)));
  const b = E.mul(E.add(x, E.neg(E.pow(x, q))), E.inverse(d));
  const a = E.add(x, E.neg(E.mul(b, z)));
  if (a >= q || b >= q) {
    throw new Error('Expected a quadratic Spin coefficient');
  }
  return K.add(a, K.mul(b, K.generator));
}

/** Separate one possible square root of the quadratic generator.
 * On a negative cycle the forward logs satisfy y' = qy+1/2.
 * Two Frobenius steps change the spin lift by (-1)^(d(q+1)/2)
 * and additionally by the discriminant sign of this cycle. */
export function negativeScalar(tower: Fields, block: OrdinaryPrimaryBlock) {
  const { degree: d, sign, partition } = block,
    q = tower.base.size,
    K = tower.over(2);
  const m = partition.reduce((s, t) => s + t, 0);
  let e = 2 * d;
  if (sign === 1 && d % 2 === 0) {
    e = d;
  }
  const E = tower.over(e);
  const bit = (d * ((q + 1) / 2) + Number(sign === -1)) % 2;
  const shift = new Rational(bit, 2n * BigInt(K.size - 1));
  let y = turn(block.turn),
    log = turn(0),
    product = 1;
  for (let j = 0; j < d; j++) {
    product = E.mul(product, E.add(1, E.at(y)));
    log = log.add(y);
    y = moduloOne(y.mul(q).add(turn('1/2')));
  }
  const denominator = E.mul(E.pow(2, d), E.at(log.div(2).add(shift)));
  const value = quadratic(E, K, q, E.mul(product, E.inverse(denominator)));
  return { scalar: K.pow(value, m), shift: shift.mul(m) };
}

/** Restrict the +1 Cayley space over the quadratic field. In the
 * splitting basis of the restriction its conjugate is the -1 space.
 * Embed the volume axes into that second summand alone. */
export function exchangedFrame(
  tower: Fields,
  fixed: { readonly partition: readonly number[]; readonly signs: readonly number[] },
  root: number,
) {
  const q = tower.base.size,
    K = tower.over(2);
  const a = matrices(K);
  const { partition, signs } = fixed;
  // Both two and minus one are squares in K.
  const chains = signedChains(K, { partition, sign: 1 }, false, [...signs].reverse());
  const h = direct(chains.map((x) => x.h)),
    n = h.length;
  const minus = signs.reduce((s, v) => s * v, 1) === -1;
  const block = restrict(K, q, { s: scalar(root, n), h, u: direct(chains.map((x) => x.u)) });
  let p = transport(K, h, evenForm(K, n / 2, minus), false);
  if (signs.length === 0) {
    const frame = orientation(K);
    frame.veryEven(n / 2, n === 4);
    for (const x of chains) {
      frame.linear(x.h.length / 2);
    }
    p = frame.adjust(p, false, false);
  }
  const t = a.solve(p).inverse,
    z = K.generator;
  const scale = K.inverse(K.add(K.pow(z, q), K.neg(z)));
  const vectors = axes(K, n, minus).map((v) =>
    apply(K, t, v).flatMap((x) => {
      const c = K.mul(scale, K.pow(x, q));
      return [K.neg(K.mul(z, c)), c];
    }),
  );
  const i = K.at(turn('1/4'));
  let coefficient = K.pow(K.mul(K.neg(i), K.inverse(2)), n / 2 - Number(minus));
  let shift = turn(0);
  if (minus) {
    coefficient = K.mul(coefficient, K.neg(i));
    shift = new Rational(-q, 2n * BigInt(K.size - 1));
  }
  return { vectors, block, h, minus, shift, scalar: coefficient };
}
