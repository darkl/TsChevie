import type { OddE8Prime } from './odd/Fields.js';
import { Rational } from '../../../../algebra/Rational.js';

// Springer pairs in Chevie.jl tbl/weyle8.jl, p=2 branch. Labels are in
// Mizuno order as in Lübeck GreenE8char2, local rows are one-based.
// © 1994–2001 The Chevie Team, © 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt. Columns carry the component, including
// the separate lifts invisible to the ordinary Springer series.
const supports: readonly [string, number, number, ...number[]][] = [
  ['A0', 120, 1, 2],
  ['A1', 91, 1, 69],
  ['2A1', 74, 1, 6],
  ['3A1', 64, 1, 11],
  ['A2', 63, 2, 73, 4],
  ['4A1', 56, 1, 9],
  ['A2+A1', 52, 2, 16, 75],
  ['A2+2A1', 47, 1, 82],
  ['A3', 46, 1, 25],
  ['A2+3A1', 43, 1, 78],
  ['2A2', 42, 2, 30, 19],
  ['2A2+A1', 39, 1, 80],
  ['A3+A1', 38, 1, 41],
  ['D4(a1)', 37, 3, 94, 71, 87],
  ['2A2+2A1', 36, 1, 14],
  ['D4', 36, 2, 23],
  ['A3+2A1', 34, 1, 38],
  ['D4(a1)+A1', 32, 3, 44, 21, 46],
  ['(A3+A2)2', 32, 1, 36],
  ['A3+A2', 31, 1, 101],
  ['A4', 30, 2, 55, 90],
  ['A3+A2+A1', 29, 1, 92],
  ['D4(a1)+A2', 28, 2, 52, 85],
  ['D4+A1', 28, 2, 28],
  ['2A3', 26, 1, 33],
  ['A4+A1', 26, 2, 63, 106],
  ['D5(a1)', 25, 2, 98, 49],
  ['A4+2A1', 24, 2, 65, 103],
  ['(D4+A2)2', 24, 2, 12],
  ['A4+A2', 23, 1, 110],
  ['A4+A2+A1', 22, 1, 58],
  ['D5(a1)+A1', 22, 1, 67],
  ['A5', 22, 1, 61],
  ['D4+A2', 21, 1, 108],
  ["(A5+A1)''", 21, 2, 112, 96],
  ['A4+A3', 20, 1, 17],
  ['D5', 20, 2, 39],
  ['D5(a1)+A2', 19, 1, 83],
  ["(A5+A1)'", 19, 1, 88],
  ['A5+2A1', 18, 2, 47, 26],
  ['D6(a2)', 18, 2, 50, 42],
  ['A5+A2', 17, 3, 104, 76, 99],
  ['D5+A1', 16, 2, 60],
  ['2A4', 16, 7, 53, 7, 59, 31, 56, 34],
  ['D6(a1)', 15, 4, 111, 95],
  ['A6', 15, 2, 107, 27],
  ['A6+A1', 14, 1, 57],
  ['D6(a1)+A1', 14, 1, 66],
  ['(D5+A2)2', 14, 2, 32],
  ['D5+A2', 13, 1, 109],
  ['E6(a1)', 13, 2, 97, 48],
  ['D6', 12, 2, 35],
  ['D7(a2)', 12, 2, 64, 102],
  ['E6', 12, 2, 22],
  ['A7', 11, 1, 91],
  ['E6(a1)+A1', 11, 2, 105, 62],
  ['D6+A1', 10, 2, 54, 89],
  ['D8(a3)', 10, 3, 51, 84, 13],
  ['(D7(a1))2', 10, 2, 37],
  ['D7(a1)', 9, 1, 100],
  ['E6+A1', 9, 2, 79],
  ['E7(a2)', 8, 2, 40],
  ['A8', 8, 3, 43, 20, 45],
  ['E7(a2)+A1', 7, 6, 93, 70, 86],
  ['D7', 7, 2, 77],
  ['D8(a1)', 6, 5, 29, 8, 18],
  ['E7(a1)', 6, 2, 24],
  ['E7(a1)+A1', 5, 2, 81],
  ['D8', 4, 2, 15, 74],
  ['E7', 4, 4, 10],
  ['E7+A1', 3, 4, 72, 3],
  ['E8(a2)', 2, 2, 5],
  ['E8(a1)', 1, 4, 68],
  ['E8', 0, 4, 1],
];

/** Intrinsic component coordinate at a unipotent support. */
export interface E8Mark {
  readonly name: string;
  readonly label: string;
  readonly component: string;
  readonly offset: number;
  readonly dimension: number;
}
const s3 = ['1', '2', '3'];
const s5 = ['1', '2', '22', '3', '32', '4', '5'];
const klein = ['1', 'a', 'ab', 'b'];
function labels(name: string, size: number) {
  if (size === 7) {
    return s5;
  }
  if (size === 6) {
    return s3.flatMap((s) => [s + '+', s + '−']);
  }
  if (size === 5) {
    return ['1', 'a', 'r', 'b', 'r²'];
  }
  if (size === 4) {
    if (name === 'E7+A1' || name === 'D6(a1)') {
      return klein;
    }
    return ['1', 'u', 'u²', 'u³'];
  }
  return s3.slice(0, size);
}
function sizes(n: number, j: number) {
  if (n === 7) {
    return new Rational([1, 10, 15, 20, 20, 30, 24][j], 120);
  }
  if (n === 5) {
    return new Rational([1, 2, 2, 2, 1][j], 8);
  }
  if (n === 6) {
    return new Rational([1, 1, 3, 3, 2, 2][j], 12);
  }
  if (n === 3) {
    return new Rational([1, 3, 2][j], 6);
  }
  return new Rational(1, n);
}

// In odd characteristic the four extra classes at two merge with
// their neighbours. The extra class at three carries Weyl row 13.
function oddSupports(p: OddE8Prime) {
  const result: [string, number, number, ...number[]][] = [];
  for (const [name, d, , ...r] of supports) {
    if (name.endsWith(')2')) {
      continue;
    }
    let slots = r;
    switch (name) {
      case 'A3+A2':
        slots = [101, 36];
        break;
      case 'D4+A2':
        slots = [108, 12];
        break;

      case 'D5+A2':
        slots = [109, 32];
        break;
      case 'D7(a1)':
        slots = [100, 37];
        break;
      case 'A6':
        slots = [107];
        break;
      case 'D6(a1)+A1':
        slots = [66, 27];
        break;

      case 'D8(a1)':
        slots = [29, 18];
        break;
      case 'E7(a1)+A1':
        slots = [81, 8];
        break;
      case 'A7':
        if (p === 3) {
          result.push(['(A7)3', 12, 1, 13]);
        }
        break;
      case 'D8(a3)':
        if (p === 3) {
          slots = [51, 84];
        }
        break;
    }
    let n = slots.length;
    if (name === '2A4') {
      n = 7;
    }
    if (p === 3 && ['E6', 'E6+A1', 'E7', 'E7+A1', 'E8(a1)', 'E8'].includes(name)) {
      n *= 3;
    }
    if (p === 5 && name === 'E8') {
      n = 5;
    }
    result.push([name, d, n, ...slots]);
  }
  return result;
}

/** Principal Springer pairs and all rational lifts in the requested characteristic. */
export function springerMarks(p: 2 | OddE8Prime) {
  const dimensions = Array<number>(112);
  let systems = supports;
  if (p !== 2) {
    systems = oddSupports(p);
  }
  const points = systems.flatMap(([name, dimension, size, ...slots]) => {
    for (const slot of slots) {
      dimensions[slot - 1] = dimension;
    }
    const cyclic =
      (p === 3 && ((slots.length === 1 && size === 3) || size === 6)) || (p === 5 && size === 5);
    let names = labels(name, size);
    if (cyclic) {
      names = Array.from({ length: size }, (_, i) => String(i));
    }
    return names.map((component, offset) => {
      let weight: Rational;
      if (cyclic) {
        weight = new Rational(1, size);
      } else {
        weight = sizes(size, offset);
      }
      return Object.freeze({
        name,
        component,
        offset,
        dimension,
        label: name + ':' + component,
        weight,
        trivial: slots[0] - 1,
        slots,
      });
    });
  });
  return { marks: Object.freeze(points), principalDimensions: Object.freeze(dimensions) };
}
export const { marks } = springerMarks(2);
export type Point = (typeof marks)[number];

// Character values of S5 in the order of the identity block of its
// nonabelian Fourier transform. λ is the deleted permutation character.
/** Component traces in order 1, sign, λ⊗sign, λ, ν, ν⊗sign, ∧²λ. */
export function symmetricFive(j: number): readonly number[] {
  const a = [4, 2, 0, 1, -1, 0, -1][j],
    sign = [1, -1, 1, 1, -1, -1, 1][j];
  const b = [4, 4, 4, 1, 1, 0, -1][j];
  const v = (a * a + b) / 2 - 1 - a;
  return [1, sign, a * sign, a, v, sign * v, (a * a - b) / 2];
}
const five = [53, 165, 7, 59, 56, 31, 34];
/** Leading ordinary Springer trace on a marked component in its own support. */
export function componentTrace(m: Point, i: number, delta: number): number {
  const j = m.offset;
  if (m.name === '2A4') {
    return symmetricFive(j)[five.indexOf(i)];
  }
  if (i === m.trivial + 1) {
    return 1;
  }
  if (m.name === 'D8(a1)' && m.slots.length === 3) {
    if (i === 8) {
      return [1, 1, -1, -1, 1][j];
    }
    return [1, -1, -1, 1, 1][j];
  }
  let a = j;
  if (m.name === 'E7(a2)+A1' && m.component.length > 1) {
    a = Math.floor(j / 2);
  }
  if (m.slots.indexOf(i) === 2) {
    return [2, 0, -1][a];
  }
  if (i === 84) {
    return delta * (-1) ** a;
  }
  return (-1) ** a;
}

/** D₄ local systems in the Kondo order of the relative F₄. */
export const relativeSystems: readonly [string, number][] = [
  ['E8', 3],
  ['(D4+A2)2', 1],
  ['E7+A1', 3],
  ['D4', 1],
  ['D7', 1],
  ['D6(a1)', 3],
  ['E8(a1)', 3],
  ['D4+A1', 1],
  ['(D7(a1))2', 1],
  ['E7', 3],
  ['D6', 1],
  ['E7(a1)', 1],
  ['D6(a1)', 2],
  ['E6+A1', 1],
  ['E7(a2)+A1', 3],
  ['E7(a2)+A1', 5],
  ['E8(a2)', 1],
  ['(D5+A2)2', 1],
  ['E7(a1)+A1', 1],
  ['D5', 1],
  ['D8(a1)', 3],
  ['E6', 1],
  ['E7+A1', 2],
  ['D5+A1', 1],
  ['E7(a2)', 1],
];
/** Traces on the D₄ block. The two elementary abelian axes have
 * product equal to the nontrivial ordinary character. */
export function relativeTrace(name: string, system: number, j: number): number {
  if (name === 'E7(a2)+A1') {
    if (system === 3) {
      return [2, 0, -1][Math.floor(j / 2)] * (-1) ** j;
    }
    return (-1) ** j;
  }
  if (name === 'D8(a1)') {
    return [2, 0, 0, 0, -2][j];
  }
  if (name === 'D6(a1)' || name === 'E7+A1') {
    if (system === 2) {
      return [1, -1, -1, 1][j];
    }
    return [1, 1, -1, -1][j];
  }
  return (-1) ** j;
}
