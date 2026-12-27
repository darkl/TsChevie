import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber as Cyc } from '../../../../../algebra/CyclotomicNumber.js';
import { cubicIC } from '../../e6/cubic/Green.js';
import { buildGreen, type EvenE8Green } from '../Green.js';
import { symmetricFive, type Point } from '../Marks.js';

import { oddPrime, type OddE8Field, type OddE8Prime } from './Fields.js';
export type { OddE8Field } from './Fields.js';

/** Green and ordinary unipotent values on rational classes in odd characteristic. */
export type OddE8Green = EvenE8Green;
export const cubicSupports = ['E6', 'E6+A1', 'E7', 'E7+A1', 'E8(a1)', 'E8'];
export const cubicSlots = [
  [142, 143, 144, 145, 152, 153],
  [148, 149, 150, 151, 146, 147],
];

function extra(almost: Value[][], points: readonly Point[], p: OddE8Prime) {
  for (const [k, m] of points.entries()) {
    const j = m.offset;
    if (m.name === '2A4') {
      almost[164][k] = new Value([Cyc.of(symmetricFive(j)[1])], 20);
    }
    if (p !== 3) {
      if (p === 5 && m.name === 'E8') {
        for (let a = 1; a <= 4; a++) {
          almost[163 - a][k] = new Value([Cyc.rootOfUnity(5, j * a)], 4);
        }
      }
      continue;
    }
    const h = cubicSupports.indexOf(m.name);
    if (h < 0) {
      continue;
    }
    for (const [axis, slots] of cubicSlots.entries()) {
      const phase = Cyc.rootOfUnity(3, (-1) ** axis * j);
      for (const [i, slot] of slots.entries()) {
        almost[slot - 1][k] = Value.of(cubicIC(i, h)).scale(phase);
      }
      // The order-six generator is z times the unipotent component.
      // Its fourth power gives the twisting eigenvalue of 159,158.
      if (m.name === 'E7+A1') {
        almost[158 - axis][k] = new Value([phase.mul((-1) ** j)], 7);
      }
    }
  }
}
const cache = new Map<string, OddE8Green>();
/**
 * Compute the E₈ Green functions, almost characters and ordinary unipotent
 * characters in odd characteristic. On E₇+A₁ at three the
 * offset is measured in powers of the order-six generator.
 * At good primes there is a single regular column. The sign character
 * of S₅ on 2A₄ contributes through the individual system A₁₆₅.
 * @example oddE8Green({qMod60:7}).marks.length; // 113
 */
export function oddE8Green({ qMod60 }: OddE8Field): OddE8Green {
  const p = oddPrime({ qMod60 });
  const j = qMod60 % 3;
  const key = p + ':' + j;
  let g = cache.get(key);
  if (g === undefined) {
    g = buildGreen((-1) ** Number(j === 2), p, (a, m) => extra(a, m, p));
    cache.set(key, g);
  }
  return g;
}
