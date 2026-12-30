import type { Field } from '../Field.js';
import { fields } from '../Field.js';
import { identity, matrices, direct, table } from '../Matrix.js';
import { checkQuadratic, quadraticGenerator, quadraticFrames } from '../Quadratic.js';
import { fixedQuadratic } from '../OrthogonalChains.js';
import { quadraticTransport } from '../QuadraticOrientation.js';
import { trialityRoots } from '../TrialityRoots.js';
import { characteristicTwoBlock } from '../../../unipotent/class-functions/symbolic/orthogonal/CharacteristicTwoBlocks.js';

// The rational Green columns are the published classes u0 through u7,
// in the pinning of docs/triality-character-values.md.
const triality = ['11111111', '(22)1111', '2222', '3311(11)', '3311(2)', '44', '62(11)', '62(2)'];
const parts = [
  [1, 1, 1, 1, 1, 1, 1, 1],
  [2, 2, 1, 1, 1, 1],
  [2, 2, 2, 2],
  [3, 3, 1, 1],
  [3, 3, 1, 1],
  [4, 4],
  [6, 2],
  [6, 2],
];

/** Construct the based D factor over its split field. On the
 * nonsplit form the last hyperbolic pair returns by exchange. */
export function vector(E: Field, q: number, phi: number[], order: number, label: string) {
  const tower = fields(q, false),
    b = tower.base;
  const r = phi.length,
    n = 2 * r;
  const a = matrices(E);
  if (order === 3) {
    const index = triality.indexOf(label);
    if (index < 0) {
      throw new RangeError('Unknown triality class');
    }
    const roots = trialityRoots(b, E, phi);
    const word = roots.word(1, index);
    const vector = roots.evaluate(word);
    checkQuadratic(
      E,
      vector,
      table(n, (i, j) => Number(i < r && i + j === n - 1)),
    );
    return { vector, partition: parts[index].slice() };
  }
  const minus = order === 2;
  const form = (['split', 'nonsplit'] as const)[Number(minus)];
  const { info, orientation } = characteristicTwoBlock(r, form, label);
  const { partition, epsilonZeroParts, componentRepresentative } = info;
  const blocks = fixedQuadratic(b, {
    kind: 'orthogonal-class',
    component: 1,
    tracePairs: [],
    slots: [],
    plusOne: {
      rank: r,
      label,
      partition,
      form,
      epsilonZeroParts,
      componentIndex: componentRepresentative,
    },
  });
  let odd: boolean | undefined;
  if (orientation !== 'unique') {
    odd = orientation === 'odd';
  }
  const { p, Q } = quadraticTransport(tower, blocks, r, minus, odd);
  let vector = matrices(b).conjugate(p, direct(blocks.map((x) => x.u)));
  checkQuadratic(b, vector, Q);
  if (minus) {
    // The generator of the ambient splitting field may induce a
    // different primitive polynomial on the quadratic subfield.
    // Translate the trace-one vector to the prescribed norm.
    const z = quadraticGenerator(E, q),
      d = Q[r][r];
    const { partial, root } = quadraticFrames(tower).trace(b.add(d, E.pow(z, q + 1)));
    if (partial !== 0) {
      throw new Error('Incompatible nonsplit planes');
    }
    const v = E.add(z, root);
    if (E.pow(v, q + 1) !== d) {
      throw new Error('Incorrect anisotropic norm');
    }
    const H = identity(n);
    H[r - 1][r] = v;
    H[r][r - 1] = 1;
    H[r][r] = E.pow(v, q);
    vector = a.conjugate(H, vector);
    checkQuadratic(
      E,
      vector,
      table(n, (i, j) => Number(i < r && i + j === n - 1)),
    );
  }
  return { vector, partition: partition.slice() };
}
