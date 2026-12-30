import type { Field } from '../Field.js';
import { reeRoots } from './Roots.js';

// Shinoda's classes in the corrected parametrization of
// Himstedt–Huang, arXiv:1003.1337 Table B.8. Register the positive
// Suzuki mark on α₅(1)α₁₂(1). The two nonreal F₄(a₂) words require
// the field-dependent signed induction below.
const words: ReadonlyMap<string, readonly number[]> = new Map([
  ['1', []],
  ['~A1', [12]],
  ['A1+~A1', [10]],
  ['(B2)2', [5, 12]],
  ['(B2)2_(2)', [5]],
  ['~A2+A1', [7, 8]],
  ['C3(a1)', [5, 7]],
  ['F4(a3)', [5, 6]],
  ['F4(a3)_(21)', [5, 6, 8]],
  ['F4(a2)', [2, 4]],
  ['F4(a1)', [2, 3]],
  ['F4(a1)_(2)', [2, 3, 5]],
  ['F4', [1, 2, 3]],
  ['F4_(-1)', [1, 2, 3, 5]],
]);

/** Exclude the image of the singular polynomial in Himstedt–Huang
 * (2009), §3. The prime-field boundary has its own order-four word. */
function cubic(b: Field, t: number) {
  if (b.size === 2) {
    return 1;
  }
  const values = new Set<number>();
  for (let x = 0; x < b.size; x++) {
    values.add(b.add(b.pow(x, 2 * t - 1), b.pow(x, t - 1)));
  }
  for (let i = 1; i < b.size; i++) {
    if (!values.has(i)) {
      return i;
    }
  }
  throw new Error('Missing irreducible Ree parameter');
}

/** Positive rational word in the CGZ integral string lattice. */
export function unipotentWord(b: Field, label: string) {
  const { alpha, t } = reeRoots(b);
  const d = Math.log2(b.size);
  if (label === 'F4(a2)_(1)' || label === 'F4(a2)_(121)') {
    // The q adjacent flags project to α₁(1) α₂(a^(2t+1)+a+δ).
    // At δ=0 the signed trace sum is -2 Re((1+i)^d).
    const plus = d % 8 === 3 || d % 8 === 5;
    const w = [...alpha(2), ...alpha(4), ...alpha(5)];
    if (plus !== (label === 'F4(a2)_(1)')) {
      w.push(...alpha(8));
    }
    return w;
  }
  if (label === 'F4_(E4)' || label === 'F4_(E4^3)') {
    // The Ree isogeny is F₂^d. On the regular component group,
    // extending a rational word multiplies its Lang step by d.
    const w = [...alpha(1), ...alpha(3)];
    if ((label === 'F4_(E4)') !== (d % 4 === 1)) {
      w.push(...alpha(5));
    }
    return w;
  }
  if (label === 'F4(a3)_(3)') {
    return [...alpha(2), ...alpha(6, cubic(b, t)), ...alpha(8)];
  }
  const word = words.get(label);
  if (word === undefined) {
    throw new RangeError('Unknown unipotent Ree class');
  }
  return word.flatMap((i) => alpha(i));
}
