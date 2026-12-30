// Springer labels from Chevie.jl tbl/weyle6.jl and tbl/weyle7.jl.
// © 1994–2001 The Chevie Team, © 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt.
import type { OrdinaryGroup } from './index.js';

// Malle column numbers, from the Springer correspondence in
// Chevie.jl tbl/weyle6.jl and the local Green table in e6/Green.ts.
// The paired signs refer to the positive and negative columns of
// the relevant local system. D4(a1) uses cycle types in S3.
const even = [
  'A0',
  'A1',
  '2A1',
  '3A1',
  'A2:+',
  'A2:-',
  'A2+A1',
  '2A2',
  'A2+2A1',
  'A3',
  '2A2+A1',
  'A3+A1',
  'D4(a1):1',
  'D4(a1):(123)',
  'D4(a1):(12)',
  'A4',
  'D4:+',
  'D4:-',
  'A4+A1',
  'A5',
  'D5(a1)',
  'E6(a3):+',
  'E6(a3):-',
  'D5:+',
  'D5:-',
  'E6(a1)',
  'E6:+',
  'E6:-',
];
function odd(three: boolean) {
  const names = even.filter((_, i) => ![17, 24, 27].includes(i));
  [names[13], names[14]] = [names[14], names[13]];
  names[16] = 'D4';
  names[22] = 'D5';
  if (three) {
    names.splice(24, 1, 'E6:z3(0)', 'E6:z3(1)', 'E6:z3(2)');
  } else {
    [names[18], names[19]] = [names[19], names[18]];
    names[24] = 'E6';
  }
  return names;
}
const bad = odd(true),
  good = odd(false);
/** Bala–Carter names in the Malle, Porsch and good-prime column orders,
 * including E₆ factors of larger connected centralizers. */
export function e6Class(g: OrdinaryGroup, i: number): string | undefined {
  if (g.kind === 'e8') {
    if ('qMod15' in g) {
      return even[i];
    }
    if (g.qMod60 % 3 === 0) {
      return bad[i];
    }
    return good[i];
  }
  if (g.kind === 'e6' || g.kind === 'e7') {
    if (g.characteristic === 2) {
      return even[i];
    }
    if ((g.kind === 'e6' && g.qMod3 === 0) || (g.kind === 'e7' && g.qMod12 % 3 === 0)) {
      return bad[i];
    }
    return good[i];
  }
  return undefined;
}
// Odd E7, indexed by geometric support as in e7/odd/Green.ts.
const paired = new Set([
  'A2',
  'A2+A1',
  'D4(a1)+A1',
  'A3+A2',
  'A4',
  'A4+A1',
  'D5(a1)',
  'E6(a3)',
  'E7(a4)',
  'E6(a1)',
  'E7(a3)',
]);
/** Replace a local Green column offset by its component class. */
export function e7Class(name: string, offset: number, three: boolean) {
  if (three && (name === 'E6' || name === 'E7')) {
    return name + ':z3(' + offset + ')';
  }
  if (name === 'D4(a1)' || name === 'E7(a5)') {
    return name + ':[' + ['1', '12', '123'][offset] + ']';
  }
  if (paired.has(name)) {
    return name + [':+', ':-'][offset];
  }
  return name;
}
