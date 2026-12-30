// Harish-Chandra lists from Chevie.jl tbl/weyle6.jl, weyle7.jl and weyle8.jl.
// © 1994–2001 The Chevie Team, © 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt and papers/exceptional/e{6-adjoint,7,8}-even.
import {
  f4WeylCharacterNames,
  g2WeylCharacterNames,
} from '../../unipotent/exceptional/PrincipalLabels.js';

const e6 = ['D4[1]', 'D4[eps]', 'D4[r]', 'E6[zeta3]', 'E6[zeta3^2]'];
const e7 = new Map<number, string>();
const e8 = new Map<number, string>();

// B₃ in signed character order on the relative generators 7,6,1.
for (const [i, n] of [67, 66, 64, 61, 69, 65, 68, 62, 70, 63].entries()) {
  const bipartition = ['111|', '11|1', '1|11', '|111', '21|', '1|2', '2|1', '|21', '3|', '|3'][i];
  e7.set(n, 'D4[' + bipartition + ']');
}

function series(
  table: Map<number, string>,
  source: string,
  slots: readonly number[],
  names: readonly string[],
) {
  for (const [i, n] of slots.entries()) {
    table.set(n, source + '.' + names[i]);
  }
}
const line = ['1', 'eps'];
series(e7, 'E6[zeta3]', [71, 72], line);
series(e7, 'E6[zeta3^2]', [73, 74], line);
e7.set(75, 'E7[-i]');
e7.set(76, 'E7[i]');
series(e8, 'E7[-i]', [114, 113], line);
series(e8, 'E7[i]', [116, 115], line);
series(e8, 'E6[zeta3]', [142, 145, 143, 144, 152, 153], g2WeylCharacterNames);
series(e8, 'E6[zeta3^2]', [148, 151, 149, 150, 146, 147], g2WeylCharacterNames);

// F₄ in the long-first Alvis–Carter order (relative nodes 8,7,6,1).
const relative = [
  117, 119, 118, 120, 126, 123, 125, 124, 131, 139, 141, 140, 138, 132, 133, 121, 128, 130, 129,
  127, 135, 136, 134, 137, 122,
];
for (const [i, n] of relative.entries()) {
  e8.set(n, 'D4[' + f4WeylCharacterNames[i] + ']');
}
const roots = [
  '-1',
  '-zeta3^2',
  '-zeta3',
  '-i',
  'zeta3^2',
  'zeta3',
  'zeta5^4',
  'zeta5^3',
  'zeta5^2',
  'zeta5',
  'i',
  '1',
  '1',
];
for (const [i, w] of roots.entries()) {
  e8.set(i + 154, 'E8[' + w + ']');
}
e8.set(165, 'E8^2[1]');

/** Use the common split parameter set also on a twisted local E₆ factor.
 * The supplied slot is one-based in the ordinary (not almost) table. */
export function harishChandra(type: string, slot: number): string | undefined {
  if (type.includes('E6')) {
    return e6[slot - 26];
  }
  if (type.includes('E7')) {
    return e7.get(slot);
  }
  if (type.includes('E8')) {
    return e8.get(slot);
  }
  return undefined;
}
