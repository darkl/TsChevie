import { spinSplitFlagValues } from '../../../unipotent/class-functions/selection/transport/SplitFlags.js';
import type { Field } from '../Field.js';
import { matrices, table, type Matrix } from '../Matrix.js';
import { multiplication } from '../TypeA.js';
import { reflection } from './Factor.js';
import { chain, triangular } from './Flag.js';
import { parameter, type Roots } from './Roots.js';

/** Pin the two inducing planes by the same regular transvection.
 * First send alpha_1 to theta, then change the sign of e_2 to
 * obtain the other end of the ordered two-plane flag. */
export function planeScale(R: Roots) {
  const n = R.evaluate(R.lift([...reflection(R.E, 0), ...reflection(R.E, 1)], [7, 14]));
  return parameter(R, 15, R.a.conjugate(n, R.root(1)));
}

/** The trace form and the multiplier by the chosen field generator
 * put the nine-space into the ordered frame of the split flag sum. */
export function flagInput(b: Field, u: Matrix) {
  const q = b.size,
    p = b.data.characteristic;
  let f = 1;
  while (p ** f < q) {
    f++;
  }
  const trace = table(f, (i, j) => {
    let t = 0,
      y = b.mul(p ** i, p ** j);
    for (let k = 0; k < f; k++) {
      t = b.add(t, y);
      y = b.pow(y, p);
    }
    return t;
  });
  const n = 9 * f;
  function block(i: number) {
    return Math.floor(i / f);
  }
  const gram = table(n, (i, j) => Number(block(i) + block(j) === 8) * trace[i % f][j % f]);
  const c = multiplication(b, p, f, b.generator);
  const generator = table(n, (i, j) => Number(block(i) === block(j)) * c[i % f][j % f]);
  const unipotent = table(
    n,
    (i, j) => multiplication(b, p, f, u[block(i)][block(j)])[i % f][j % f],
  );
  return { fieldSize: q, gram, unipotent, ...(f > 1 && { generator }) };
}

/** D_1 of the split flag matrix (local.tex, Proposition 8.2).
 * The factor two on 531 is the degree of the genuine local system. */
function splitValue(q: bigint, partition: string) {
  const a = q * (q + 1n) ** 2n;
  switch (partition) {
    case '9':
      return 1n;
    case '531':
      return 4n * q * q + 2n * q;
    case '441':
    case '522':
      return a;
    case '22221':
      return q ** 3n * a * (q * q + 1n);
    default:
      throw new Error('Unexpected signed Spin9 partition');
  }
}

export function spinUnipotent(b: Field, label: string) {
  const m = chain(label, 4);
  const bits = label.match(/lift\((11|2),(11|2)\)/);
  let componentIndex = m.componentIndex ?? 0;
  if (bits !== null) {
    componentIndex = 2 * Number(bits[1] === '2') + Number(bits[2] === '2');
  }
  const u = triangular(b, { ...m, componentIndex }, false);
  if (!label.endsWith('(1)') && !label.endsWith('(z)')) {
    return u;
  }
  const q = BigInt(b.size);
  const value = spinSplitFlagValues(flagInput(b, u)).positive.evaluate(q).toBigInt();
  let target = splitValue(q, m.partition.join(''));
  if (label.endsWith('(z)')) {
    target = -target;
  }
  if (value === target) {
    return u;
  }
  if (value !== -target) {
    throw new Error('Inconsistent signed Spin9 column');
  }
  // diag(z,1,...,1,1/z) has nonsquare spinor norm and preserves
  // the upper radical, so the two signs have unique unipotent lifts.
  const T = table(9, (i, j) => Number(i === j));
  T[0][0] = b.generator;
  T[8][8] = b.inverse(b.generator);
  return matrices(b).conjugate(T, u);
}
