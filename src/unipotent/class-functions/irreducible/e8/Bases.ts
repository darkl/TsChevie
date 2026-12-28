import { residues } from './Fields.js';
export { residues };
import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { ONE, type LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import { spets } from '../../../../rootdata/RootDatumCoset.js';
import { reducedWord } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { centreAction, centreMarks, smithCentre, type E6Centre } from '../e6/Centres.js';
import { embed } from '../e7/Domains.js';
import {
  ambient as smaller,
  ambientIndex as smallerIndex,
  ambientTori as smallerTori,
} from '../e7/Reflection.js';
import type { Action } from '../e7/Weyl.js';
import { recordReturn, type Embedded } from './Frames.js';
import { ambient, ambientIndex, ambientTori, permutation } from './Reflection.js';
import { oddResidues } from './odd/Fields.js';
import { action, closure, conjugacy } from './Weyl.js';

export const group = spets(ambient);
export const width = ambient.orderBigInt;

/** Denominator for all finite centre marks and the associated field branches. */
export function centreBranches(odd: boolean) {
  if (odd) {
    return { modulus: 60, fields: oddResidues, characteristic: 'odd' } as const;
  }
  return { modulus: 15, fields: residues, characteristic: 'even' } as const;
}

// Affine simple systems labelled by the
// geometric records of Lübeck, SemisimpleClassInfo_E8. The last line
// uses the highest root instead of the conjugate first node for A₁.
const bases: readonly [number, readonly number[]][] = [
  [1, [0, 1, 2, 3, 4, 5, 6, 7]],
  [2, [0, 1, 2, 3, 4, 5, 6, 119]],
  [3, [0, 1, 2, 3, 4, 5, 7, 119]],
  [4, [0, 1, 2, 3, 4, 6, 7, 119]],
  [5, [0, 1, 2, 3, 5, 6, 7, 119]],
  [6, [0, 1, 2, 4, 5, 6, 7, 119]],
  [7, [0, 1, 3, 4, 5, 6, 7, 119]],
  [8, [0, 2, 3, 4, 5, 6, 7, 119]],
  [9, [1, 2, 3, 4, 5, 6, 7, 119]],
  [10, [0, 1, 2, 3, 4, 5, 6]],
  [11, [0, 1, 2, 3, 4, 5, 7]],
  [12, [0, 1, 2, 3, 4, 6, 7]],
  [13, [0, 1, 2, 3, 4, 6, 119]],
  [14, [0, 1, 2, 3, 5, 6, 7]],
  [15, [0, 1, 2, 4, 5, 6, 7]],
  [16, [0, 1, 2, 4, 5, 6, 119]],
  [17, [0, 1, 2, 4, 5, 7, 119]],
  [18, [0, 1, 3, 4, 5, 6, 7]],
  [19, [0, 1, 3, 4, 5, 6, 119]],
  [20, [0, 1, 3, 4, 6, 7, 119]],
  [21, [0, 2, 3, 4, 5, 6, 7]],
  [22, [0, 2, 3, 4, 5, 7, 119]],
  [23, [1, 2, 3, 4, 5, 6, 7]],
  [24, [1, 2, 3, 4, 5, 6, 119]],
  [25, [1, 2, 3, 4, 6, 7, 119]],
  [26, [1, 3, 4, 5, 6, 7, 119]],
  [27, [0, 1, 2, 3, 4, 5]],
  [28, [0, 1, 2, 3, 4, 6]],
  [29, [0, 1, 2, 3, 5, 6]],
  [30, [0, 1, 2, 3, 5, 7]],
  [31, [0, 1, 2, 4, 5, 6]],
  [32, [0, 1, 2, 4, 5, 7]],
  [33, [0, 1, 2, 4, 6, 119]],
  [34, [0, 1, 3, 4, 5, 6]],
  [35, [0, 1, 3, 4, 6, 119]],
  [36, [0, 2, 3, 4, 5, 6]],
  [37, [0, 2, 3, 5, 6, 7]],
  [38, [0, 2, 4, 5, 7, 119]],
  [39, [1, 2, 3, 4, 5, 6]],
  [40, [1, 2, 3, 4, 6, 7]],
  [41, [1, 2, 3, 4, 6, 119]],
  [42, [1, 3, 4, 5, 6, 119]],
  [43, [1, 3, 4, 6, 7, 119]],
  [44, [0, 1, 2, 3, 4]],
  [45, [0, 1, 2, 3, 5]],
  [46, [0, 1, 2, 4, 5]],
  [47, [0, 1, 2, 4, 6]],
  [48, [0, 1, 3, 4, 6]],
  [49, [0, 1, 4, 6, 119]],
  [50, [0, 2, 3, 4, 5]],
  [51, [0, 2, 3, 5, 6]],
  [52, [1, 2, 3, 4, 6]],
  [53, [1, 3, 4, 6, 119]],
  [54, [0, 1, 2, 3]],
  [55, [0, 1, 2, 4]],
  [56, [0, 1, 3, 4]],
  [57, [0, 1, 4, 6]],
  [58, [0, 2, 4, 5]],
  [59, [1, 2, 3, 4]],
  [60, [1, 4, 6, 119]],
  [61, [0, 1, 2]],
  [62, [0, 1, 4]],
  [63, [0, 2, 3]],
  [64, [0, 1]],
  [65, [0, 2]],
  [66, [119]],
  [67, []],
];

function normalizer(base: readonly number[]) {
  if (base.length === 0) {
    return { reps: ambientTori, index: ambientIndex };
  }
  if (base.length === 1) {
    const indices = new Map(ambient.roots.map((r, i) => [r.join(), i]));
    const inclusion = smaller.roots.map((r) => indices.get([...r, 0].join())!);
    const restrict = new Map(inclusion.map((j, i) => [j, i]));
    const reps = smallerTori.map((t) => ({ p: permutation(t.word), denominator: t.denominator }));
    return { reps, index: (p: Action) => smallerIndex(inclusion.map((i) => restrict.get(p[i])!)) };
  }
  return conjugacy(base);
}
/** Chamber family before choosing a field branch. Counts have common denominator |W|. */
export interface Stratum extends Embedded {
  readonly counts: Poly[];
  readonly smith: E6Centre;
  readonly denominator: number;
}
/** Geometric system with its conjugacy classes in the chamber normalizer. */
export interface System {
  readonly record: number;
  readonly base: readonly number[];
  readonly lines: readonly number[];
  readonly strata: readonly Stratum[];
  readonly index: (p: Action) => number;
}

/** Fixed centres in Smith coordinates. Remove the ambient identity once. */
export function systems(odd: boolean, ambientOnly: boolean = false): System[] {
  const { modulus, fields } = centreBranches(odd);
  return bases
    .filter(([record]) => !ambientOnly || record === 1)
    .filter(([, roots]) => odd || !roots.includes(119) || [1, 4, 6].some((i) => !roots.includes(i)))
    .map(([record, roots]) => {
      const { base, lines } = closure(roots);
      const smith = smithCentre(
        base.map((i) => ambient.roots[i]),
        8,
      );
      const { reps, index } = normalizer(base);
      const strata = reps.map(({ p, denominator }, j) => {
        const id = record + ':' + j;
        const H = embed(group, id, base, reducedWord(ambient, Array.from(p)));
        recordReturn(H, p);
        const A = centreAction(smith, action(p));
        const free = A.slice(base.length).map((r) => r.slice(base.length));
        const order = characteristicPolynomial(free);
        const counts = fields.map((residue) => {
          if (record === 1) {
            return ONE.mul(width);
          }
          const marks = centreMarks(smith, A, residue, modulus);
          // In an affine face the torsion is cyclic of order the gcd of
          // the omitted coefficients. Only generators leave exactly this
          // subsystem in its saturated span, also at indices four and six.
          if (smith.torsion.length > 0) {
            const { index, divisor } = smith.torsion[0];
            const m = marks.filter((v) => {
              const x = (v[index] * divisor) / modulus;
              return (
                x !== 0 && (divisor % 2 !== 0 || x % 2 !== 0) && (divisor % 3 !== 0 || x % 3 !== 0)
              );
            }).length;
            return order.mul(m).mul(width / BigInt(denominator));
          }
          return order.sub(1).mul(width / BigInt(denominator));
        });
        return { record, id, centralizer: H, denominator, smith, counts };
      });
      return { record, base, lines, strata, index };
    })
    .sort((a, b) => b.lines.length - a.lines.length);
}
