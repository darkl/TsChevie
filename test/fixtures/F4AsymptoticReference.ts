// Geck, arXiv:0711.2522v4, Table 1 (corrected f values) and Table 2.
// a=L(s1)=L(s2), b=L(s3)=L(s4), initially b>=a>0.
// Native labels are explicitly aligned by pinned weylf4.jl:56-72 (:kondo).
type Pair = readonly [number, number];
interface Row {
  readonly kondo: string;
  readonly native: readonly [degree: number, b: number, index?: number];
  readonly high: Pair;
  readonly middle: Pair;
  readonly equal: number;
  readonly f: readonly [high: number, wall: number, middle: number, equal: number];
}
export const f4GeckRows: readonly Row[] = [
  { kondo: '1_1', native: [1, 0], high: [0, 0], middle: [0, 0], equal: 0, f: [1, 1, 1, 1] },
  { kondo: '1_2', native: [1, 12, 2], high: [-9, 12], middle: [-7, 11], equal: 4, f: [1, 2, 1, 8] },
  { kondo: '1_3', native: [1, 12, 1], high: [3, 0], middle: [5, -1], equal: 4, f: [1, 2, 1, 8] },
  { kondo: '1_4', native: [1, 24], high: [12, 12], middle: [12, 12], equal: 24, f: [1, 1, 1, 1] },
  { kondo: '2_1', native: [2, 4, 2], high: [-3, 3], middle: [-1, 2], equal: 1, f: [1, 2, 1, 2] },
  { kondo: '2_2', native: [2, 16, 1], high: [9, 3], middle: [11, 2], equal: 13, f: [1, 2, 1, 2] },
  { kondo: '2_3', native: [2, 4, 1], high: [1, 0], middle: [1, 0], equal: 1, f: [1, 1, 1, 2] },
  { kondo: '2_4', native: [2, 16, 2], high: [1, 12], middle: [1, 12], equal: 13, f: [1, 1, 1, 2] },
  { kondo: '4_1', native: [4, 8], high: [1, 3], middle: [1, 3], equal: 4, f: [2, 2, 2, 8] },
  { kondo: '9_1', native: [9, 2], high: [-1, 2], middle: [1, 1], equal: 2, f: [1, 2, 1, 1] },
  { kondo: '9_2', native: [9, 6, 2], high: [-2, 6], middle: [-2, 6], equal: 4, f: [1, 1, 1, 8] },
  { kondo: '9_3', native: [9, 6, 1], high: [2, 2], middle: [2, 2], equal: 4, f: [1, 1, 1, 8] },
  { kondo: '9_4', native: [9, 10], high: [3, 6], middle: [5, 5], equal: 10, f: [1, 2, 1, 1] },
  { kondo: '6_1', native: [6, 6, 1], high: [1, 3], middle: [1, 3], equal: 4, f: [3, 3, 3, 3] },
  { kondo: '6_2', native: [6, 6, 2], high: [1, 3], middle: [1, 3], equal: 4, f: [3, 3, 3, 12] },
  { kondo: '12_1', native: [12, 4], high: [1, 3], middle: [1, 3], equal: 4, f: [6, 6, 6, 24] },
  { kondo: '4_2', native: [4, 1], high: [0, 1], middle: [0, 1], equal: 1, f: [1, 1, 1, 2] },
  { kondo: '4_3', native: [4, 7, 2], high: [-3, 7], middle: [-3, 7], equal: 4, f: [1, 1, 1, 4] },
  { kondo: '4_4', native: [4, 7, 1], high: [3, 1], middle: [3, 1], equal: 4, f: [1, 1, 1, 4] },
  { kondo: '4_5', native: [4, 13], high: [6, 7], middle: [6, 7], equal: 13, f: [1, 1, 1, 2] },
  { kondo: '8_1', native: [8, 3, 2], high: [0, 3], middle: [0, 3], equal: 3, f: [1, 1, 1, 1] },
  { kondo: '8_2', native: [8, 9, 1], high: [6, 3], middle: [6, 3], equal: 9, f: [1, 1, 1, 1] },
  { kondo: '8_3', native: [8, 3, 1], high: [1, 1], middle: [3, 0], equal: 3, f: [1, 2, 1, 1] },
  { kondo: '8_4', native: [8, 9, 2], high: [1, 7], middle: [3, 6], equal: 9, f: [1, 2, 1, 1] },
  { kondo: '16_1', native: [16, 5], high: [1, 3], middle: [1, 3], equal: 4, f: [2, 2, 2, 4] },
];
/** Exact affine chamber formulas; arguments are weights, never samples of q. */
export function f4GeckInvariant(
  index: number,
  a: number,
  b: number,
): { readonly a: number; readonly f: number } {
  if (a <= 0 || b < a) {
    throw new RangeError('Require b>=a>0');
  }
  const row = f4GeckRows[index];
  const column = b > 2 * a ? 0 : b === 2 * a ? 1 : b > a ? 2 : 3;
  let value = row.equal * a;
  if (column !== 3) {
    const [x, y] = column === 2 ? row.middle : row.high;
    value = x * a + y * b;
  }
  return { a: value, f: row.f[column] };
}
/** Table 2's boxed character families; all unboxed labels are singleton
 * families. These are published character groupings, not computed word cells. */
export function f4GeckFamilies(a: number, b: number): readonly (readonly number[])[] {
  let boxes: readonly (readonly string[])[];
  if (a === b) {
    boxes = [
      ['2_1', '2_3', '4_2'],
      ['2_2', '2_4', '4_5'],
      ['1_2', '1_3', '4_1', '4_3', '4_4', '6_1', '6_2', '9_2', '9_3', '12_1', '16_1'],
    ];
  } else if (b === 2 * a) {
    boxes = [
      ['1_3', '2_1', '8_3', '9_1'],
      ['1_2', '2_2', '8_4', '9_4'],
      ['4_1', '6_1', '6_2', '12_1', '16_1'],
    ];
  } else {
    boxes = [['4_1', '6_1', '6_2', '12_1', '16_1']];
  }
  const indices = boxes.map((g) =>
    g.map((label) => {
      const i = f4GeckRows.findIndex((r) => r.kondo === label);
      if (i < 0) {
        throw new Error('Missing published F4 label');
      }
      return i;
    }),
  );
  const used = new Set(indices.flat());
  return [...indices, ...f4GeckRows.flatMap((_, i) => (used.has(i) ? [] : [[i]]))];
}
export function f4NativeLabel(index: number): string {
  const [degree, b, i] = f4GeckRows[index].native;
  return '\\phi_{' + degree + ',' + b + '}' + (i === undefined ? '' : "'".repeat(i));
}
