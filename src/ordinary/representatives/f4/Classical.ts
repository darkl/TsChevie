import type { OrdinaryFamily } from '../../index.js';
import type { Fields } from '../Field.js';
import type { NaturalModel } from '../NaturalStrings.js';
import { classical, reflection } from './Factor.js';
import { chain, triangular } from './Flag.js';
import { descent } from './Descent.js';
import { planeScale, spinUnipotent } from './Spin.js';
import { parameter } from './Roots.js';

/** Classical subsystems in their based embeddings, terminal node
 * first. In even characteristic B3 maps to C3 on the polar quotient:
 * the long C root parameter is the square of the short B parameter. */
export function classicalChart(model: NaturalModel, tower: Fields, f: OrdinaryFamily) {
  const d = f.domain,
    b = tower.base;
  if (d.kind !== 'smith' || d.embedding === undefined) {
    return undefined;
  }
  const t = d.centralizerType;
  if (!['B2', 'B3', 'B4', 'C3', 'B2+A1', 'C3+A1'].includes(t)) {
    return undefined;
  }
  const { R, scale, finish } = descent(model, tower, d.embedding.twist);
  if (t === 'B4') {
    const u = spinUnipotent(b, f.label);
    const steps = classical(b, 4, false).factor(u);
    return finish(R.lift(steps, [2, 1, 0, 15], [1, 1, 1, planeScale(R)]), u);
  }
  const nodes = [1, 2];
  if (t.startsWith('C3')) {
    nodes.push(3);
  }
  if (t === 'B3') {
    nodes.splice(0, 2, 2, 1, 0);
  }
  const r = nodes.length,
    iso = t === 'B3' && b.data.characteristic === 2,
    sp = t !== 'B3' || iso;
  let label = f.label;
  if (t.includes('+')) {
    label = label.slice(0, label.lastIndexOf(','));
  }
  const u = triangular(b, chain(label, r), sp),
    steps = classical(b, r, sp).factor(u);
  const word = R.lift(
    steps,
    nodes,
    nodes.map((i) => scale(i)),
    iso,
  );
  if (f.label.endsWith(',2')) {
    // Transport the final positive transvection to the external
    // plane through the short root (theta-alpha_1)/2.
    const n = R.evaluate(R.lift(reflection(R.E, 0), [14]));
    const c = parameter(R, 23, R.a.conjugate(n, R.root(1)));
    word.push({ root: 23, sign: 1, parameter: c });
  }
  return finish(word, u);
}
