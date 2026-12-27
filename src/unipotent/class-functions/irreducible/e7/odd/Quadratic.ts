import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { action } from '../Domains.js';
import { lines, relativeGroup } from '../Placements.js';
import { signedSources } from '../Signed.js';
import type { Contribution, ParentRow } from '../Tori.js';
import type { Action } from '../Weyl.js';
import type { OddE7Column } from './Columns.js';
import type { OddE7Domain } from './Domains.js';
import { fixedPositions, frameTransport, perpendicularRoots } from './Induction.js';
import { quartet, quadraticSystem } from './QuadraticGreen.js';

// The three root lines perpendicular to a D₄ frame determine its
// saturation. On their oriented roots the kernel in the normalizer is
// precisely W(D₄). Keep a single transporter per unordered triple.
const transporter = frameTransport(lines);

function orientation(A: Action) {
  return lines.reduce((n, i) => 126 * n + A[i], 0);
}

// The kernel of the action on the oriented perpendicular triple in
// W_H is W_K. Thus the relative group acts freely, including on the
// two non-Levi D targets. Keep one representative for each orbit.
function positions(d: OddE7Domain) {
  const K = quartet(d)!;
  const roots = K.map((i) => d.centralizer.simpleRootIndices[i]);
  const a = transporter(perpendicularRoots(roots));
  return fixedPositions(d, K, a, relativeGroup(), orientation);
}

const cache = new WeakMap<OddE7Domain, ReturnType<typeof positions>>();
/** Induce the transported regular product, including the character of the full central line. */
export function* quadratic(
  r: ParentRow,
  c: OddE7Column,
  sign: number,
): Generator<Contribution, void, void> {
  if (c.quadratic === undefined) {
    return;
  }
  const b = new Value([c.quadratic], 2);
  let target = cache.get(c.domain);
  if (target === undefined) {
    target = positions(c.domain);
    cache.set(c.domain, target);
  }
  const system = quadraticSystem(c.domain, c.columns)!;
  for (const { D, weight } of signedSources(r, sign)) {
    const linear = action(D, false);
    for (const { A, word } of target.get(orientation(D)) ?? []) {
      const green = system(word);
      const coefficient = green.mul(b).scale(weight);
      if (r.domain.type === 'E7') {
        yield { coefficient };
      } else {
        yield { coefficient, D: linear, A: action(A, false) };
      }
    }
  }
}
