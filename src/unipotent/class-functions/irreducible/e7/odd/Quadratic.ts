import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { reflectionWord } from '../../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { action, frobenius } from '../Domains.js';
import { frame } from '../Factors.js';
import { lines, relativeGroup } from '../Placements.js';
import { ambient as W, permutation } from '../Reflection.js';
import { signedSources } from '../Signed.js';
import type { Contribution, ParentRow } from '../Tori.js';
import { compose, type Action } from '../Weyl.js';
import { quartet, type OddE7Column } from './Columns.js';

// The three root lines perpendicular to a D₄ frame determine its
// saturation. On their oriented roots the kernel in the normalizer is
// precisely W(D₄). Keep a single transporter per unordered triple.
function stamp(p: Action) {
  return lines
    .map((i) => p[i] % 63)
    .sort((a, b) => a - b)
    .join();
}
function closures() {
  const unit = Uint8Array.from(W.roots.map((_, i) => i));
  const orbit = new Map<string, Action>([[stamp(unit), unit]]);
  const generators = W.generators.map((g) => Uint8Array.from(g));
  for (const a of orbit.values()) {
    for (const g of generators) {
      const b = compose(a, g);
      const k = stamp(b);
      if (!orbit.has(k)) {
        orbit.set(k, b);
      }
    }
  }
  return orbit;
}
let maps: ReturnType<typeof closures> | undefined;
function transporter(indices: readonly number[]) {
  const roots = indices.map((i) => W.roots[i]);
  const perpendicular = W.coroots
    .slice(0, 63)
    .flatMap((h, i) =>
      roots.every((r) => h.reduce((s, n, j) => s + n * r[j], 0) === 0) ? [i] : [],
    );
  maps ??= closures();
  const result = maps.get(perpendicular.join());
  if (result === undefined) {
    throw new Error('The orthogonal quartet has no D₄ saturation');
  }
  return result;
}

interface Position {
  readonly A: Action;
  readonly green: Value;
}
/** Return positions when the connected centralizer consists of 4A₁ and at most one perpendicular A₁. */
function positions(c: OddE7Column, D: Action): Position[] {
  const d = c.domain;
  const K = quartet(d)!;
  const roots = d.centralizer.simpleRootIndices;
  const a = transporter(K.map((i) => roots[i]));
  const F = frobenius(d);
  const extra = frame(d).findIndex((f) => !K.includes(f.cycle[0][0]));
  let single: number | undefined;
  let coset = [{ p: F, green: new Value([1]) }];
  if (extra >= 0) {
    const { cycle, model } = frame(d)[extra];
    single = roots[cycle[0][0]];
    const s = Uint8Array.from(permutation(reflectionWord(W, single)));
    coset = [F, compose(s, F)].map((p, i) => {
      const row = model.greenIndex([[], [0]][i]);
      return { p, green: Value.of(model.green[row][c.columns[extra]]) };
    });
  }
  const result: Position[] = [];
  for (const n of relativeGroup()) {
    const A = compose(n, a);
    // Quotient by the target reflection if there is one. Its two
    // rational returns retain their individual torus Green factors.
    if (single !== undefined && lines.some((i) => A[i] === single + 63)) {
      continue;
    }
    for (const { p, green } of coset) {
      if (lines.every((i) => A[D[i]] === p[A[i]])) {
        result.push({ A, green });
      }
    }
  }
  return result;
}

/** Induce the transported regular product, including the character of the full central line. */
export function* quadratic(
  r: ParentRow,
  c: OddE7Column,
  sign: number,
): Generator<Contribution, void, void> {
  if (c.quadratic === undefined) {
    return;
  }
  const b = new Value([c.quadratic], 2);
  for (const { D, weight } of signedSources(r, sign)) {
    const linear = action(D, false);
    for (const { A, green } of positions(c, D)) {
      const coefficient = green.mul(b).scale(weight);
      if (r.domain.type === 'E7') {
        yield { coefficient };
      } else {
        yield { coefficient, D: linear, A: action(A, false) };
      }
    }
  }
}
