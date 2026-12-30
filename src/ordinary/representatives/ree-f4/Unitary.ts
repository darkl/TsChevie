import type { Fields } from '../Field.js';
import type { NaturalModel } from '../NaturalStrings.js';
import { positive } from '../f4/Pair.js';
import { rootSystem } from '../f4/Roots.js';

/** The order-three centralizer has two commuting A₂ factors exchanged
 * by F. Diagonalize α₃(1)n₀n₃ with columns (z,1),(z²,1) and their
 * t-th powers. In this basis the return is n₀F. Its square exchanges
 * the simple coordinates of the short factor and raises them to Q.
 * See Himstedt–Huang §3 and papers/exceptional/ree-f4/mixed.tex. */
export function unitary(model: NaturalModel, tower: Fields, j: number) {
  const q = tower.base.size,
    t = Math.sqrt(q / 2),
    E = tower.over(2);
  const R = rootSystem(model, E),
    { a, root } = R;
  const z = E.pow(E.generator, (E.size - 1) / 3);
  const column = (i: number, x: number) => a.times(root(i, E.mul(x, x)), root(i, 1, -1));
  const conjugator = a.times(column(0, z), column(3, E.pow(z, t)));
  let nodes = [8, 10, 17, 18, 9, 22];
  if (t % 3 === 2) {
    nodes = [12, 6, 17, 16, 11, 22];
  }
  // In this ordering the difference of the two short coroots at z
  // equals s^(-1). Scaling by diag(v,1,v^(-Q)) needs a scalar cube
  // root of v^(Q-1) to give determinant one. Its unitary Lang image
  // is v^(-(Q²-1)/3)=z^(-j). Taking the product with the returning
  // long factor realizes the ambient cocycle s^j.
  const v = E.pow(E.generator, j),
    w = E.pow(v, q);
  const first = [v, w, E.mul(z, E.mul(v, w))];
  const values = [...first, ...first.map((x) => E.pow(x, 2 * t))];
  const word = nodes.map((r, i) => positive(r - 1, values[i]));
  const unipotent = a.conjugate(conjugator, R.evaluate(word));
  if (unipotent.some((r) => r.some((x) => x >= q))) {
    throw new Error('Nonrational Ree unitary word');
  }
  return { unipotent, chart: { field: E.data, word, conjugator } };
}
