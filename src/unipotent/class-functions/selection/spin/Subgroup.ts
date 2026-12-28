import { charge } from '../../irreducible/elliptic/TriangularTargets.js';
import type { MixedSpinTest } from '../../irreducible/mixed/MixedSpinTypes.js';
import { quadraticSigns } from '../../irreducible/signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../../irreducible/signed/SignedSpinTypes.js';

// A residual partition of index i has charge (i+1)/2 for i
// odd and −i/2 for i even. Order the larger seed first.
function index(block: SignedSpinFixed): number {
  const c = charge(block);
  return 2 * Math.abs(c) - Number(c > 0);
}

function pairs(n: number): number {
  return (n * (n - 1)) / 2;
}

// Compare permutations on the original chain indices, retaining
// both copies of every common length between the two seeds.
function inversions(list: readonly number[]): number {
  let value = 0;
  for (const [i, x] of list.entries()) {
    for (let j = 0; j < i; j++) {
      value += Number(list[j] > x);
    }
  }
  return value;
}

/** Spinor from the ordered large and small chains to their frames
 * on the two eigenspaces of the subgroup element. See the Spin paper,
 * §7.13. The central translate in D is accounted for on the row. */
export function subgroupSpinor(test: MixedSpinTest, residue: number): Sign {
  const { lengths, eigenvalues } = test;
  const { two } = quadraticSigns(BigInt(residue));
  if (two === 1) {
    return 1;
  }
  const matchedP: number[] = [];
  const matchedN: number[] = [];
  const tailP: number[] = [];
  const tailN: number[] = [];
  let exponent = 0;
  for (const space of [...test.primary].sort((a, b) => index(b) - index(a))) {
    const order = lengths
      .map((_, i) => i)
      .filter((i) => eigenvalues[i] === space.eigenvalue)
      .sort((i, j) => lengths[j] - lengths[i]);
    const p = order.filter((i) => lengths[i] % 4 === 1);
    const n = order.filter((i) => lengths[i] % 4 === 3);
    const matched = Math.min(p.length, n.length);
    matchedP.push(...p.slice(0, matched));
    matchedN.push(...n.slice(0, matched));
    tailP.push(...p.slice(matched));
    tailN.push(...n.slice(matched));
    // The 2^I normalization of each individual Cayley frame.
    exponent += pairs(n.length) - pairs(n.length - matched);
    for (const i of p) {
      exponent += n.filter((j) => lengths[i] > lengths[j]).length;
    }
  }
  exponent += inversions([...matchedP, ...tailP]) + inversions([...matchedN, ...tailN]);
  return (two ** exponent) as Sign;
}
