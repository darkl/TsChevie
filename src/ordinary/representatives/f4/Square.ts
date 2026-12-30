import { spinSplitFlagValues } from '../../../unipotent/class-functions/selection/transport/SplitFlags.js';
import type { Field } from '../Field.js';
import { identity, table, matrices, type Matrix } from '../Matrix.js';
import type { NaturalModel } from '../NaturalStrings.js';
import { standardForm } from '../Forms.js';
import type { descent } from './Descent.js';
import { reflection } from './Factor.js';
import { longPair, positive, translate } from './Pair.js';
import { rootSystem } from './Roots.js';
import { flagInput, planeScale } from './Spin.js';

/** Intertwine the actual module with the ordered B4 vector frame.
 * Its eight nonzero weights have multiplicity one. Obtain the
 * middle column from the short string, even at three. */
export function vectorPart(model: NaturalModel, b: Field, g: Matrix, square: boolean) {
  const R = rootSystem(model, b),
    { root, a } = R,
    { add, neg, mul, inverse } = b;
  let u = g;
  if (square) {
    // The s² of A3+A1 goes to the standard B4 involution by s3 s2.
    const n = R.evaluate(R.lift([...reflection(b, 3), ...reflection(b, 2)], [0, 1, 2, 3]));
    u = a.conjugate(n, g);
  }
  const highest = model.weights.findIndex((w) => w.join() === '0,0,0,1');
  function apply(A: Matrix, v: number[]) {
    return A.map((r) => r.reduce((s, x, j) => add(s, mul(x, v[j])), 0));
  }
  function step(v: number[], i: number, c: number) {
    return apply(root(i, c, -1), v).map((x, j) => add(x, neg(v[j])));
  }
  const cols = [identity(26)[highest]];
  const paths = [
    [15, inverse(planeScale(R))],
    [0, 1],
    [1, 1],
  ];
  for (const [i, c] of paths) {
    cols.push(step(cols.at(-1)!, i, c));
  }
  const x = step(cols[3], 2, 1),
    y = step(cols[3], 2, neg(1));
  const k = inverse(mul(2, 2));
  cols.push(
    x.map((z, j) => mul(k, add(z, neg(y[j])))),
    x.map((z, j) => neg(mul(k, add(z, y[j])))),
  );
  for (const [i, c] of paths.reverse()) {
    cols.push(step(cols.at(-1)!, i, neg(c)));
  }
  const basis = cols.map((r) => r.findIndex((t) => t !== 0));
  const result = table(9, () => 0);
  for (const [j, v] of cols.entries()) {
    const image = apply(u, v);
    for (const [i, m] of basis.entries()) {
      result[i][j] = mul(image[m], inverse(cols[i][m]));
    }
    for (const [m, t] of image.entries()) {
      if (cols.reduce((s, r, i) => add(s, mul(r[m], result[i][j])), 0) !== t) {
        throw new Error('Missing Spin9 vector submodule');
      }
    }
  }
  matrices(b).checkForm(result, standardForm(b, 9, false));
  return result;
}

/** The long-pair sign leaves two possible even origins. On squaring
 * the semisimple part, split flag sign eta selects the identity in D8.
 * Translate this reference by the actual order-four component. */
export function fourth(d: ReturnType<typeof descent>, model: NaturalModel, b: Field, j: number) {
  const q = b.size,
    E = d.R.E;
  const half = longPair(d, q, true, 0).map((x) =>
    positive(x.root, E.mul(x.parameter, E.inverse(2))),
  );
  const ends = [...half, positive(1, d.scale(1)), ...half];
  for (const c of [1, b.generator]) {
    const word = [...ends, positive(3, E.mul(d.scale(3), c))];
    const v = vectorPart(model, b, d.finish(word).unipotent, true);
    const flags = spinSplitFlagValues(flagInput(b, v));
    if (flags.partition.join() !== '5,3,1') {
      throw new Error('Expected the Spin9 class 531');
    }
    if (
      flags.positive.evaluate(q).toBigInt() ===
      BigInt((-1) ** ((q - 1) / 2)) * (4n * BigInt(q) ** 2n + 2n * BigInt(q))
    ) {
      return d.finish(translate(d, q, 21, word, j));
    }
  }
  throw new Error('Inconsistent order-four origin');
}
