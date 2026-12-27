import {
  CyclotomicHalfPolynomial as P,
  CyclotomicNumber,
  type SplitG2Field,
} from '../../src/index.js';

// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322,
// data/Tables/G2/G2.{01,02,101,103,111,113,121,123}.jl.
// The first eight family rows in (2) are Julia rows 2,3,5,4,6,7,8,9.
// Expand in Q[q,ω]/(1+ω+ω²) and left-multiply by M from (2).
// Keep equal columns once across residue files. Nonreal columns are
// ordered by the intrinsic mark, independent of external generator choices.
type Columns = Readonly<Record<string, readonly P[]>>;
const o = new P([]);
const one = new P([1]);
const minus = one.scale(-1);
const q = one.shift(1),
  q2 = one.shift(2),
  q3 = one.shift(3),
  q4 = one.shift(4),
  q5 = one.shift(5);
const w = q.scale(CyclotomicNumber.rootOfUnity(3));
const wc = q.scale(CyclotomicNumber.rootOfUnity(3, -1));

export const g2FamilyLabels = [
  'phi2,1',
  'phi2,2',
  "phi1,3''",
  "phi1,3'",
  'G2[1]',
  'G2[-1]',
  'G2[zeta3]',
  'G2[zeta3^2]',
] as const;
export const g2FourierNumerators = [
  [1, 3, 2, 2, 1, 3, 2, 2],
  [3, 3, 0, 0, -3, -3, 0, 0],
  [2, 0, 4, -2, 2, 0, -2, -2],
  [2, 0, -2, 4, 2, 0, -2, -2],
  [1, -3, 2, 2, 1, -3, 2, 2],
  [3, -3, 0, 0, -3, 3, 0, 0],
  [2, 0, -2, -2, 2, 0, 4, -2],
  [2, 0, -2, -2, 2, 0, -2, 4],
] as const;

// Axes are intrinsic. For a nonsplit mirror the transverse twist is
// the perpendicular reflection, of opposite length to the centralizer.
// In characteristic three the extra short-root column has length q⁶−1.
const common: Columns = {
  'G2/1': [q.add(q5), q2.add(q4), q3, q3, o, o, o, o],
  'G2/A1': [q, q2, q3, o, o, o, o, o],
  'long-split/11': [one.add(q), one.add(q), one, q, o, o, o, o],
  'long-split/2': [one, one, one, o, o, o, o, o],
  'short-split/11': [one.add(q), one.add(q), q, one, o, o, o, o],
  'short-split/2': [one, one, o, one, o, o, o, o],
  'T:A0/1': [new P([2]), new P([2]), one, one, o, o, o, o],
  'long-nonsplit/11': [minus.add(q), one.add(q.scale(-1)), minus, q, o, o, o, o],
  'long-nonsplit/2': [minus, one, minus, o, o, o, o, o],
  'short-nonsplit/11': [minus.add(q), one.add(q.scale(-1)), q, minus, o, o, o, o],
  'short-nonsplit/2': [minus, one, o, minus, o, o, o, o],
  'T:A1+~A1/1': [new P([-2]), new P([2]), minus, minus, o, o, o, o],
  'T:~A1/1': [o, o, minus, one, o, o, o, o],
  'T:A1/1': [o, o, one, minus, o, o, o, o],
  'T:A2/1': [minus, minus, one, one, o, o, o, o],
  'T:G2/1': [one, minus, minus, minus, o, o, o, o],
};

const odd: Columns = {
  'involution/11,11': [q.scale(2), one.add(q2), q, q, o, o, o, o],
  'involution/2,11': [q, one, q, o, o, o, o, o],
  'involution/11,2': [q, one, o, q, o, o, o, o],
  'involution/2,2(11)': [o, one, o, o, o, q, o, o],
  'involution/2,2(2)': [o, one, o, o, o, q.scale(-1), o, o],
};

const even: Columns = {
  'G2/G2': [o, o, o, o, o, q, o, o],
  'G2/G2_(2)': [o, o, o, o, o, q.scale(-1), o, o],
};

const three: Columns = {
  'G2/(~A1)_3': [q, q2, o, q3, o, o, o, o],
  'G2/~A1': [q, q2, o, o, o, o, o, o],
  'G2/G2(a1)': [q, o, o, o, q2, o, o, o],
  'G2/G2(a1)_(2)': [q, o, o, o, q2.scale(-1), o, o, o],
  'G2/G2': [o, o, o, o, o, o, q, q],
  'G2/G2_(zeta3^2)': [o, o, o, o, o, o, w, wc],
  'G2/G2_(zeta3)': [o, o, o, o, o, o, wc, w],
};

const split: Columns = {
  'G2/~A1': [q, q2, o, q, o, o, o, o],
  'G2/G2(a1)': [q, o, o, q.scale(2), q2, o, o, o],
  'G2/G2(a1)_(21)': [q, o, o, o, q2.scale(-1), o, o, o],
  'G2/G2(a1)_(3)': [q, o, o, q.scale(-1), q2, o, o, o],
  'order3/111': [q.add(q2), q.add(q2), one, q3, o, o, o, o],
  'order3/21': [q, q, one, o, o, o, o, o],
  'order3/3(1)': [o, o, one, o, o, o, q, q],
  'order3/3(E3)': [o, o, one, o, o, o, w, wc],
  'order3/3(E3^2)': [o, o, one, o, o, o, wc, w],
};

const unitary: Columns = {
  'G2/~A1': [q, q2, o, q, o, o, o, o],
  'G2/G2(a1)': [q, o, o, q.scale(2), q2.scale(-1), o, o, o],
  'G2/G2(a1)_(21)': [q, o, o, o, q2, o, o, o],
  'G2/G2(a1)_(3)': [q, o, o, q.scale(-1), q2.scale(-1), o, o, o],
  'order3/111': [q.add(q2.scale(-1)), q.scale(-1).add(q2), minus, q3, o, o, o, o],
  'order3/21': [q, q.scale(-1), minus, o, o, o, o, o],
  'order3/3(1)': [o, o, minus, o, o, o, q, q],
  'order3/3(E3)': [o, o, minus, o, o, o, w, wc],
  'order3/3(E3^2)': [o, o, minus, o, o, o, wc, w],
};

/** Reference almost-character columns in the intrinsic orientations of the split catalog. */
export function g2FourierColumns(field: SplitG2Field): Columns {
  if (field.characteristic === 3) {
    return { ...common, ...odd, ...three };
  }
  let proper = split;
  if (field.qMod3 === 2) {
    proper = unitary;
  }
  if (field.characteristic === 2) {
    return { ...common, ...proper, ...even };
  }
  return { ...common, ...proper, ...odd, 'G2/G2': [o, o, o, o, o, o, o, o] };
}
