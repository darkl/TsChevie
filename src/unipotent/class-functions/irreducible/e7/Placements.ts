import { inverse, type RationalMatrix } from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import { frobenius, type EvenE7Domain } from './Domains.js';
import { inductions } from './Green.js';
import { ambient as W } from './Reflection.js';
import { complement, compose, invert, key, type Action } from './Weyl.js';

const base = [1, 2, 3, 4];
const lines = W.coroots.slice(0, 63).flatMap((r, i) => (base.every((j) => r[j] === 0) ? [i] : []));
const internal = lines.filter((i) => W.roots[i][0] === 0);
let group: Action[] | undefined;
function relativeGroup() {
  group ??= complement(base);
  return group;
}

// The three perpendicular root lines carry the faithful B₃ action.
// Distinguish the sign on the fixed line from that on a two-cycle.
function signedType(p: Action) {
  const fixed = lines.filter((i) => p[i] % 63 === i);
  const negative = lines.filter((i) => p[i] >= 63).length;
  if (fixed.length === 3) {
    return negative;
  }
  if (fixed.length === 0) {
    return 8 + (negative % 2);
  }
  const single = Number(p[fixed[0]] >= 63);
  return 4 + 2 * single + ((negative - single) % 2);
}

// Internal lines are e₅+e₆ and e₅−e₆. Diagonal signs in one basis
// become a swap in the other when the signs differ.
function d6Type(p: Action) {
  const [i, j] = internal;
  const oppositeSigns = Number(p[i] >= 63) + Number(p[j] >= 63) === 1;
  if (oppositeSigns) {
    return 3 + Number(p[i] % 63 !== i);
  }
  if (p[i] % 63 !== i) {
    return 1;
  }
  return 2 * Number(p[i] >= 63);
}
function arms(p: Action) {
  const i = base.find((j) => p[j] !== j);
  if (i === undefined) {
    return 0;
  }
  return 1 + Number(p[p[i]] !== i);
}
function classify(type: string, p: Action): number {
  switch (type) {
    case 'E7':
      return signedType(p);
    case 'D6':
      return d6Type(p);
    case 'D4':
      return 0;
    case 'D5':
    case 'E6':
      return arms(p);
    case 'A1+D4':
    case 'A1+D5':
      return 2 * classify(type.slice(3), p) + Number(p[6] >= 63);
    default:
      throw new RangeError('No D4 induction in this centralizer');
  }
}

function matrix(d: EvenE7Domain): number[][] {
  const sign = 3 - 2 * d.armOrder;
  switch (d.type) {
    case 'E7':
      return inductions;
    case 'D6':
      return [
        [1, -1, 1, -1, 1],
        [2, 0, -2, 0, 0],
        [1, 1, 1, -1, -1],
        [1, -1, 1, 1, -1],
        [1, 1, 1, 1, 1],
      ];
    case 'E6':
      return [
        [1, -1, 1],
        [2, 0, -1],
        [1, 1, 1],
      ];
  }
  let V = [[1]];
  if (d.type.includes('D5')) {
    V = [
      [sign, -sign],
      [1, 1],
    ];
  }
  if (d.type.startsWith('A1+')) {
    return V.flatMap((r) => [r.flatMap((a) => [a, a]), r.flatMap((a) => [a, -a])]);
  }
  return V;
}

interface Relative {
  readonly normalizer: readonly Action[];
  readonly chamber: readonly Action[];
  readonly representatives: readonly Action[];
  readonly induction: readonly (readonly number[])[];
  readonly inverse: RationalMatrix;
}
const systems = new WeakMap<EvenE7Domain, Relative>();
/** Actual return coset and induction basis for a Levi containing the pinned D₄. */
export function relative(d: EvenE7Domain): Relative {
  const existing = systems.get(d);
  if (existing !== undefined) {
    return existing;
  }
  const F = frobenius(d);
  const axes = [0, 1, 2, 3, 4, 5, 6].filter((i) => !d.centralizer.simpleRootIndices.includes(i));
  // Pointwise stabilizer of the complementary coweights is W_M.
  const normalizer = relativeGroup().filter((p) => {
    for (let i = 0; i < 7; i++) {
      if (!axes.every((j) => W.roots[p[i]][j] === Number(i === j))) {
        return false;
      }
    }
    return true;
  });
  let twist = F;
  if (d.side === 'character') {
    twist = invert(F);
  }
  const chamber = normalizer.map((g) => compose(g, twist));
  const induction = matrix(d);
  const representatives = induction.map((_, i) => {
    const hit = chamber.find((p) => classify(d.type, p) === i);
    if (hit === undefined) {
      throw new Error('Missing signed D4 return in ' + d.type);
    }
    return hit;
  });
  const result = {
    normalizer,
    chamber,
    representatives,
    induction,
    inverse: inverse(induction.map((r) => r.map((n) => new Rational(n)))),
  };
  systems.set(d, result);
  return result;
}

interface Placement {
  readonly A: Action;
  readonly t: number;
}
const cosets = new WeakMap<EvenE7Domain, Action[]>();
// Row matrix convention: discard A h with h in the target normalizer.
// A fixed coset has A⁻¹ D A in W_H F_H. This also reads off the
// relative target type, without a choice of extension of a torus trace.
/** Rational placements from (11), retaining each torus position separately. */
export function placements(column: EvenE7Domain, D: Action): Placement[] {
  const target = relative(column);
  let reps = cosets.get(column);
  if (reps === undefined) {
    const seen = new Set<number>();
    reps = [];
    for (const A of relativeGroup()) {
      if (!seen.has(key(A))) {
        reps.push(A);
        for (const h of target.normalizer) {
          seen.add(key(compose(A, h)));
        }
      }
    }
    cosets.set(column, reps);
  }
  const result: Placement[] = [];
  for (const A of reps) {
    const p = compose(compose(invert(A), D), A);
    const id = key(p);
    if (target.chamber.some((h) => key(h) === id)) {
      result.push({ A, t: classify(column.type, p) });
    }
  }
  return result;
}
