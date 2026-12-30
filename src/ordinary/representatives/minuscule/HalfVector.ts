import type { Field } from '../Field.js';
import { identity, matrices, reversal, table } from '../Matrix.js';

/** The successive two-plane restrictions of Lübeck–Shoji
 * (arXiv:2408.16960, §§3.8–3.13). The second coordinate of the
 * new two-plane connects to the listed columns, numbered from
 * zero in the enlarged space. Empty lists give an orthogonal sum. */
const cuts = new Map<string, readonly [string, ...number[]]>([
  ['71', ['31', 2]],
  ['53', ['22', 2, 5]],
  ['3221', ['31']],
  ['44', ['22', 2]],
  ['2222', ['22']],
  ['(11,1)', ['71', 2]],
  ['93', ['53', 2]],
  ['75', ['71', 5]],
  ['7221', ['3221', 4]],
  ['5322', ['53']],
  ['4431', ['3221', 2]],
  ['322221', ['3221']],
  ['66', ['44', 2]],
  ['4422', ['44']],
  ['222222', ['2222']],
]);

/** Construct a skew nilpotent in the hyperbolic flag. All active
 * two-planes have coefficient one. The sum fork is obtained from
 * the difference fork by reflecting the last hyperbolic plane. */
export function halfVector(E: Field, label: string, fork: 0 | 1) {
  const name = label.replace(/[+-]$/, '');
  let partition = name.split('').map(Number);
  if (name === '(11,1)') {
    partition = [11, 1];
  }
  const n = partition.reduce((s, x) => s + x, 0),
    r = n / 2;
  if (!cuts.has(name) || !(r === 4 || r === 6)) {
    throw new RangeError('Unknown half-spin column ' + label);
  }
  const N = table(n, () => 0),
    a = matrices(E);
  function place(i: number) {
    if (fork === 0 && (i === r || i === r - 1)) {
      return n - 1 - i;
    }
    return i;
  }
  function entry(i: number, j: number) {
    N[place(i)][place(j)] = 1;
    N[place(n - 1 - j)][place(n - 1 - i)] = E.neg(1);
  }
  let current = name;
  for (let i = 0; i < r; i += 2) {
    entry(i, i + 1);
    if (i === r - 2) {
      if (current === '31') {
        entry(i, i + 2);
      } else if (current !== '22') {
        throw new Error('Invalid terminal D2');
      }
    } else {
      const [next, ...columns] = cuts.get(current)!;
      for (const j of columns) {
        entry(i + 1, i + j);
      }
      current = next;
    }
  }
  const I = identity(n),
    h = E.inverse(2);
  const P = table(n, (i, j) => E.add(I[i][j], E.mul(h, N[i][j])));
  const M = table(n, (i, j) => E.add(I[i][j], E.neg(E.mul(h, N[i][j]))));
  const vector = a.times(P, a.solve(M).inverse);
  a.checkForm(vector, reversal(n));
  return { vector, partition };
}

/** Read the vector (both forks) or half-spin (alternating nodes)
 * character in the local frame. See e7-odd/two-triples.tex. */
export function halfComparison(
  E: Field,
  q: number,
  nodes: number[],
  label: string,
  sets: number[][],
) {
  function support(set: readonly number[]) {
    const local = nodes.map((_, i) => i).filter((i) => set.includes(nodes[i]));
    if (local.join() === '0,1') {
      return 'vector';
    }
    const i = local[0];
    if (
      (i !== 0 && i !== 1) ||
      nodes.length !== 2 * local.length ||
      local.slice(1).some((v, j) => v !== 3 + 2 * j)
    ) {
      throw new Error('Unknown active orthogonal nodes');
    }
    return i;
  }
  const fork = sets.map(support).find((x) => x !== 'vector');
  let half;
  if (fork !== undefined) {
    half = halfVector(E, label, fork);
    if (
      half.partition.every((v) => v % 2 === 0) &&
      label.endsWith('-') !== ((nodes.length / 2 + 1 - fork) % 2 === 1)
    ) {
      throw new Error('Wrong half-spin orientation');
    }
  }
  const e = Math.min(...(half?.partition ?? []).filter((v) => v % 2 === 1));
  function comparison(set: number[]) {
    const k = support(set);
    if (k === 'vector') {
      // At the pinned regular element the 1-chain has norm -2.
      // The graph changes both reference norms by a nonsquare.
      if (fork === undefined && E.pow(E.neg(2), (q - 1) / 2) !== 1) {
        return -1;
      }
      return 1;
    }
    if (k === fork) {
      return 1;
    }
    // The second half-spin ratio differs by the determinant
    // ratio on the shorter odd chain.
    if (!Number.isFinite(e)) {
      throw new Error('Missing odd primitive chain');
    }
    return (-1) ** (((q - 1) / 2) * ((e - 1) / 2));
  }
  return { half, comparison };
}
