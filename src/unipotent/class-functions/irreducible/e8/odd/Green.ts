import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber as Cyc } from '../../../../../algebra/CyclotomicNumber.js';
import { cubicIC } from '../../e6/cubic/Green.js';
import { buildGreen, type EvenE8Green } from '../Green.js';
import { symmetricFive, type Point } from '../Marks.js';

/** All positive powers of three or five, classified by their residue modulo sixty. */
export interface OddE8Field {
  readonly qMod60: 3 | 9 | 27 | 21 | 5 | 25;
}
/** Green and ordinary values with intrinsic marks at the odd bad primes. */
export type OddE8Green = EvenE8Green;
export const cubicSupports = ['E6', 'E6+A1', 'E7', 'E7+A1', 'E8(a1)', 'E8'];
export const cubicSlots = [
  [142, 143, 144, 145, 152, 153],
  [148, 149, 150, 151, 146, 147],
];

function extra(almost: Value[][], points: readonly Point[], p: 3 | 5) {
  for (const [k, m] of points.entries()) {
    const j = m.offset;
    if (m.name === '2A4') {
      almost[164][k] = new Value([Cyc.of(symmetricFive(j)[1])], 20);
    }
    if (p === 5) {
      if (m.name === 'E8') {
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
const cache = new Map<number, OddE8Green>();
/**
 * Compute the E₈ Green functions, almost characters and ordinary unipotent
 * characters in characteristic three or five. On E₇+A₁ at three the
 * offset is measured in powers of the order-six generator.
 * @example oddE8Green({qMod60:9}).marks.length // 127
 */
export function oddE8Green({ qMod60 }: OddE8Field): OddE8Green {
  if (![3, 9, 27, 21, 5, 25].includes(qMod60)) {
    throw new RangeError('Expected a power of three or five modulo sixty');
  }
  const j = qMod60 % 3;
  let g = cache.get(j);
  if (g === undefined) {
    const p = ([3, 5, 5] as const)[j];
    g = buildGreen((-1) ** Number(j === 2), p, (a, m) => extra(a, m, p));
    cache.set(j, g);
  }
  return g;
}
