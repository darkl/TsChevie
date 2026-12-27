import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { type LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import { type Matrix } from '../../../../algebra/Matrix.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { centreAction, centreMarks, smithCentre } from '../e6/Centres.js';
import { strata, type Flat, type Action, type Return } from './Weyl.js';

const roots = rootdatum('E7').roots;
const bits = roots.map((_, i) => 1n << BigInt(i % 63));
const axes = [0, 1, 2, 3, 4, 5, 6];
type Counts = readonly [Poly, Poly];

function centres(base: readonly number[]) {
  const free = axes.filter((i) => !base.includes(i));
  const cubic = base.some((i) => i >= 7);
  const smith = smithCentre(
    base.map((i) => roots[i]),
    7,
  );
  const seen = new Map<string, Counts>();
  return function restriction(f: Flat, p: Action) {
    // Pull back to the face before restricting. A parabolic centre just
    // deletes the vanishing coordinates. On either cubic centre retain the
    // torsion action and the possible translation of the free coordinate.
    const image = (i: number) => roots[f.from[p[f.to[i]]]];
    let action: Matrix;
    let plus = 1,
      minus = 1;
    if (cubic) {
      const a = centreAction(smith, axes.map(image));
      action = a.slice(smith.rank).map((r) => r.slice(smith.rank));
      plus = centreMarks(smith, a, 4).length;
      minus = centreMarks(smith, a, 2).length;
    } else {
      action = free.map((i) => {
        const row = image(i);
        return free.map((j) => row[j]);
      });
    }
    // All points with this exact centralizer lie in the same centre.
    // Hence its induced action, including the translation, suffices as a
    // cache key, independently of the extension to the ambient Weyl group.
    let stamp = action.join();
    if (cubic) {
      stamp = axes.map((i) => f.from[p[f.to[i]]]).join();
    }
    return { action, plus, minus, stamp, seen };
  };
}

type Restriction = ReturnType<typeof centres>;
const orders = new Map<string, Poly>();
function order(a: Matrix) {
  const k = a.join();
  let v = orders.get(k);
  if (v === undefined) {
    v = characteristicPolynomial(a);
    orders.set(k, v);
  }
  return v;
}

// Subtract fixed points in strictly larger root systems, in decreasing
// order of the number of roots. Supersets must contain any chosen line.
function open(
  above: readonly Flat[],
  p: Action,
  frames: Map<readonly number[], Restriction>,
): Counts {
  const all: { mask: bigint; counts: Counts }[] = [];
  const byRoot = Array.from({ length: 63 }, () => [] as typeof all);
  for (const f of above) {
    if (!f.base.every((i) => (bits[p[f.to[i]]] & f.mask) !== 0n)) {
      continue;
    }
    const { action, plus, minus, stamp, seen } = frames.get(f.base)!(f, p);
    let counts = seen.get(stamp);
    if (counts === undefined) {
      const torus = order(action);
      let a = torus.mul(plus),
        b = torus.mul(minus);
      const candidates = byRoot[f.lines[0]] ?? all;
      for (const higher of candidates) {
        if ((higher.mask & f.mask) === f.mask) {
          a = a.sub(higher.counts[0]);
          b = b.sub(higher.counts[1]);
        }
      }
      counts = [a, b];
      seen.set(stamp, counts);
    }
    const entry = { mask: f.mask, counts };
    all.push(entry);
    for (const i of f.lines) {
      byRoot[i].push(entry);
    }
  }
  return all[all.length - 1].counts;
}
interface Stratum extends Return {
  readonly counts: Counts;
}
let cached: readonly Stratum[] | undefined;

/** Counts on the open centre before dividing by the rational chamber stabilizer. */
export function fixedCentres(): readonly Stratum[] {
  if (cached === undefined) {
    const orbits = strata();
    const frames = new Map(orbits.map((s) => [s.frame.base, centres(s.frame.base)]));
    cached = orbits.flatMap(({ returns, above }) =>
      returns.map((r) => ({ ...r, counts: open(above, r.p, frames) })),
    );
  }
  return cached;
}
