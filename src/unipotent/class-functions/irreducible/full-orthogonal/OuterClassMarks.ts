import type { OrthogonalOuterSummand, EvenFieldOrthogonalOuterClass } from './OuterTypes.js';

type WittForm = OrthogonalOuterSummand['form'];

/** Geometric partition with the even sizes carrying epsilon zero. */
export interface OuterGeometricParameter {
  readonly partition: readonly number[];
  readonly epsilonZeroParts: readonly number[];
}

/** Intrinsic support key; epsilon is a function of part size. */
export function outerGeometricKey(p: OuterGeometricParameter): string {
  return JSON.stringify([p.partition, [...new Set(p.epsilonZeroParts)]]);
}

/** Full-centralizer generators modulo the relations in Lusztig II, 13.4. */
export function outerComponentBlocks(p: OuterGeometricParameter): readonly (readonly number[])[] {
  const sizes = [...new Set(p.partition)]
    .filter((size) => size % 2 === 1 || !p.epsilonZeroParts.includes(size))
    .sort((a, b) => a - b);
  const blocks: number[][] = [];
  for (const size of sizes) {
    const prior = blocks.at(-1)?.at(-1);
    if (
      prior !== undefined &&
      (size === prior + 1 || (size === prior + 2 && size % 2 === 0 && prior % 2 === 0))
    ) {
      blocks.at(-1)!.push(size);
    } else {
      blocks.push([size]);
    }
  }
  return Object.freeze(blocks.map((b) => Object.freeze(b)));
}

/** Lexicographic binary coordinates, first generator in the most significant position. */
export function outerComponentBits(code: number | bigint, length: number): readonly boolean[] {
  const index = BigInt(code);
  return Object.freeze(
    Array.from({ length }, (_, i) => ((index >> BigInt(length - i - 1)) & 1n) === 1n),
  );
}

/** Expand the two existing unipotent shorthands without choosing a field. */
export function outerFixedSummands(
  fixed: EvenFieldOrthogonalOuterClass['fixed'],
  rank: number,
  form: WittForm,
): readonly OrthogonalOuterSummand[] {
  if (fixed === 'regular') {
    return [{ kind: 'cyclic', length: 2 * rank, form }];
  }
  if (fixed === 'reflection') {
    return [
      { kind: 'cyclic', length: 2, form },
      ...Array.from(
        { length: rank - 1 },
        (): OrthogonalOuterSummand => ({ kind: 'paired', length: 1, form: 'split' }),
      ),
    ];
  }
  return fixed;
}

/** A V at an even size makes epsilon one, including when paired blocks occur there. */
export function outerFixedParameter(
  fixed: readonly OrthogonalOuterSummand[],
): OuterGeometricParameter {
  const partition = fixed
    .flatMap((b) => Array<number>(b.kind === 'paired' ? 2 : 1).fill(b.length))
    .sort((a, b) => b - a);
  const cyclic = new Set(fixed.filter((b) => b.kind === 'cyclic').map((b) => b.length));
  const epsilonZeroParts = [...new Set(partition)]
    .filter((size) => size % 2 === 0 && !cyclic.has(size))
    .sort((a, b) => a - b);
  return { partition, epsilonZeroParts };
}

// In the full cluster space the change of Frobenius adds ελ. Count every
// cyclic summand, including marked copies. This same involution carries
// the split coordinates back to a representative of the requested form.
function translateMarks(
  marks: boolean[],
  fixed: readonly OrthogonalOuterSummand[],
  blocks: readonly (readonly number[])[],
  form: WittForm,
): void {
  if (form === 'nonsplit') {
    for (const summand of fixed) {
      if (summand.kind === 'cyclic') {
        toggle(marks, blocks, summand.length);
      }
    }
  }
}

function toggle(marks: boolean[], blocks: readonly (readonly number[])[], length: number): void {
  const i = blocks.findIndex((block) => block.includes(length));
  if (i < 0) {
    throw new Error('An active summand lacks a component generator');
  }
  marks[i] = !marks[i];
}

/** In the ordered basis s_i+s_last, drop the final bit only after transporting
 * the full rational mark to the even-sum subgroup (outer paper, §§1–2). */
export function outerFixedComponentCoordinates(
  fixed: readonly OrthogonalOuterSummand[],
  blocks: readonly (readonly number[])[],
  form: WittForm = 'split',
): readonly boolean[] {
  const marks = Array<boolean>(blocks.length).fill(false);
  for (const summand of fixed) {
    if (summand.form === 'nonsplit') {
      toggle(marks, blocks, summand.length);
    }
  }
  translateMarks(marks, fixed, blocks, form);
  if (marks.filter(Boolean).length % 2 !== 0) {
    throw new RangeError('The component marks have the wrong Witt parity');
  }
  return Object.freeze(marks.slice(0, -1));
}

/** Lexicographic component index on supports whose catalog has a safely representable order. */
export function outerFixedComponent(
  fixed: readonly OrthogonalOuterSummand[],
  blocks: readonly (readonly number[])[],
  form: WittForm,
): number {
  return outerFixedComponentCoordinates(fixed, blocks, form).reduce(
    (code, bit) => 2 * code + Number(bit),
    0,
  );
}

/** Actual rational representatives of either form, indexed in common split coordinates. */
export function outerRationalFixed(
  p: OuterGeometricParameter,
  blocks: readonly (readonly number[])[],
  coordinates: readonly boolean[],
  form: WittForm,
): readonly OrthogonalOuterSummand[] {
  const fixed: OrthogonalOuterSummand[] = [];
  for (const size of [...new Set(p.partition)]) {
    const count = p.partition.filter((part) => part === size).length;
    const paired = size % 2 === 1 || p.epsilonZeroParts.includes(size);
    let copies = count;
    let kind: OrthogonalOuterSummand['kind'] = 'cyclic';
    if (paired) {
      copies /= 2;
      kind = 'paired';
    }
    for (let i = 0; i < copies; i++) {
      fixed.push({ kind, length: size, form: 'split' });
    }
  }
  const marks = [...coordinates, coordinates.filter(Boolean).length % 2 === 1];
  translateMarks(marks, fixed, blocks, form);
  for (const [i, mark] of marks.entries()) {
    if (!mark) {
      continue;
    }
    // Prefer the shortest V in a cluster, otherwise its odd W.
    const candidates = fixed.filter((b) => blocks[i].includes(b.length));
    const cyclic = candidates.filter((b) => b.kind === 'cyclic');
    let selected = candidates;
    if (cyclic.length > 0) {
      selected = cyclic;
    }
    const size = Math.min(...selected.map((b) => b.length));
    const position = fixed.findIndex((b) => b.length === size);
    if (position < 0) {
      throw new Error('Missing rational component representative');
    }
    fixed[position] = { ...fixed[position], form: 'nonsplit' };
  }
  return Object.freeze(fixed.map((b) => Object.freeze(b)));
}
