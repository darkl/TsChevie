import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { inverse, type RationalMatrix } from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import { bipartitions } from '../../../classical/characters/ClassicalSymbols.js';
import { signedCharacter } from '../../../classical/characters/SignedCharacters.js';
import { signedImageCycles } from '../../../classical/characters/SignedWords.js';
import { f4CharacterData } from '../../../exceptional/F4Characters.js';
import { f4ReturnIndex } from '../f4/Weyl.js';
import { inductions } from '../e7/Green.js';
import { compose, invert, type Action } from '../e7/Weyl.js';
import type { OddE8Field } from './odd/Green.js';
import type { EvenE8Domain as Domain } from './Domains.js';
import { frame, frobenius, tori } from './Frames.js';
import { ambient } from './Reflection.js';
import { identity, key, normalized, transporters, reflect, gram } from './Weyl.js';

type Family = Domain | Domain<OddE8Field>;
const base = [1, 2, 3, 4],
  plane = [0, 5, 6, 7];
let group: Action[] | undefined;
/** Chamber normalizer of the ambient D₄ source. */
export function normalizer() {
  group ??= Array.from(transporters(identity, identity, base));
  return group;
}

/** Local D₄ series and its external tensor factors. */
export function mainIndex(d: Family): number {
  return frame(d).findIndex((f) => f.model.complementary.length !== 0);
}
function armTrace(p: Action) {
  const fixed = [1, 2, 4].filter((i) => p[i] === i).length;
  return fixed - 1;
}
/** F₄ class of a normalized action in the full E₈ normalizer. */
export function ambientColumn(p: Action) {
  const matrix = plane.map((i) => plane.map((j) => ambient.roots[p[i]][j]));
  const a = armTrace(p);
  return f4ReturnIndex(characteristicPolynomial(matrix), (-1) ** Number(a === 0), a);
}

function column7(d: Family, p: Action) {
  const H = d.centralizer;
  const lines = H.rootInclusion
    .slice(0, H.W.N)
    .filter((i) => ambient.roots[i][7] === 0 && base.every((j) => reflect(j)[i] === i));
  const fixed = lines.filter((i) => p[i] % 120 === i);
  const n = lines.filter((i) => p[i] >= 120).length;
  if (fixed.length === 3) {
    return n;
  }
  if (fixed.length === 0) {
    return 8 + (n % 2);
  }
  const one = Number(p[fixed[0]] >= 120);
  return 4 + 2 * one + ((n - one) % 2);
}

// In the fork-first coordinates 2e_j is the sum of the two end
// roots plus twice the chain. Restriction to j>4 reads the signed
// cycles directly, independently of any graph twist on the fork.
function orthogonal(nodes: readonly number[], p: Action) {
  const twice = (g: Action) =>
    nodes.slice(4).map((_, i) =>
      identity.slice(0, 8).reduce<number[]>((out, k) => {
        out.push(
          nodes
            .slice(0, i + 5)
            .reduce((s, a, j) => s + ambient.roots[g[a]][k] * (1 + Number(j >= 2)), 0),
        );
        return out;
      }, []),
    );
  const axes = twice(identity);
  const image = twice(p).map((r) => {
    for (const [i, a] of axes.entries()) {
      if (r.every((x, k) => x === a[k])) {
        return i + 1;
      }
      if (r.every((x, k) => x === -a[k])) {
        return -1 - i;
      }
    }
    throw new Error('Invalid D₄ relative action');
  });
  const { partitions } = signedImageCycles(image);
  const sign = (-1) ** partitions[1].length;
  return bipartitions(axes.length).map((pair) => sign * Number(signedCharacter(pair, partitions)));
}
function primary(d: Family, p: Action) {
  switch (d.record) {
    case 1: {
      const j = ambientColumn(p),
        X = f4CharacterData().characters;
      return X.map((row) => Number(row[j] * X[1][j]));
    }
    case 2:
    case 10: {
      const j = column7(d, p);
      return inductions.map((r) => r[j]);
    }
    case 3:
    case 11:
    case 27: {
      const a = armTrace(p);
      return [(-1) ** Number(a === 0), a, 1];
    }
    default: {
      const indices = frame(d)[mainIndex(d)].cycle[0];
      if (indices.length === 4) {
        return [1];
      }
      return orthogonal(
        indices.map((i) => d.centralizer.simpleRootIndices[i]),
        p,
      );
    }
  }
}

function factorColumn(d: Family) {
  if (d.record === 1) {
    return (p: Action) => primary(d, p);
  }
  const factors = frame(d),
    k = mainIndex(d);
  const extra = factors.flatMap((f, j) => {
    if (j === k) {
      return [];
    }
    const simple = f.cycle[0].map((i) => d.centralizer.simpleRootIndices[i]);
    // Traces of the first and second powers distinguish all five
    // S₄ classes. On an orbit use the first return before taking traces.
    const trace = (p: Action) => {
      const power = (root: number) => {
        for (const _ of f.cycle) {
          root = p[root];
        }
        return root;
      };
      const n = simple.length + 1;
      const tr = (at: (i: number) => number) =>
        simple.reduce(
          (s, a, i) =>
            s +
            simple.reduce(
              (v, b, j) => v + gram[at(a)][b] * (1 + Math.min(i, j)) * (n - 1 - Math.max(i, j)),
              0,
            ),
          0,
        );
      return tr(power) * 256 + tr((i) => power(power(i)));
    };
    const table = new Map(tori(d).map((t) => [trace(t.p), f.model.traces[t.rows[j]]]));
    return [(p: Action) => table.get(trace(p))!];
  });
  return (p: Action) => {
    let v = primary(d, p);
    for (const at of extra) {
      const row = at(p);
      v = v.flatMap((a) => row.map((x) => x * a));
    }
    return v;
  };
}
interface Relative {
  readonly representatives: readonly Action[];
  readonly columns: readonly (readonly number[])[];
  readonly inverse: RationalMatrix;
  readonly chamber: ReadonlyMap<string, number>;
  readonly cosets: readonly Action[];
}
const cache = new WeakMap<Family, Relative>();
/** Columns are inductions. Retain the chamber of each column for transport,
 * then use the inverse transpose on ordinary coefficient vectors. */
export function relative(d: Family): Relative {
  const cached = cache.get(d);
  if (cached !== undefined) {
    return cached;
  }
  const H = d.centralizer;
  const subgroup = normalizer().filter(
    (g) =>
      H.simpleRootIndices.every((i) => H.rootInclusion.includes(g[i])) &&
      key(normalized(H.simpleRootIndices, g)) === key(identity),
  );
  const seen = new Set<string>(),
    cosets: Action[] = [];
  for (const a of normalizer()) {
    if (!seen.has(key(a))) {
      cosets.push(a);
      for (const h of subgroup) {
        seen.add(key(compose(a, h)));
      }
    }
  }
  let F = frobenius(d);
  if (d.side === 'character') {
    F = invert(F);
  }
  const at = factorColumn(d);
  const representatives: Action[] = [],
    columns: number[][] = [];
  const indices = new Map<string, number>(),
    chamber = new Map<string, number>();
  for (const h of subgroup) {
    const p = compose(h, F);
    const v = at(p),
      id = v.join();
    if (!indices.has(id)) {
      indices.set(id, representatives.length);
      representatives.push(p);
      columns.push(v);
    }
    chamber.set(key(p), indices.get(id)!);
  }
  if (columns.length !== columns[0].length) {
    throw new Error('Incomplete D₄ returns for ' + d.id);
  }
  const matrix = inverse(columns[0].map((_, j) => columns.map((v) => new Rational(v[j]))));
  const result = { representatives, columns, inverse: matrix, chamber, cosets };
  cache.set(d, result);
  return result;
}
const placed = new WeakMap<Relative, Map<string, readonly { A: Action; t: number }[]>>();
/** Fixed double cosets of Proposition 2.1 with the returned rational type inside H. */
export function placements(d: Family, D: Action): readonly { A: Action; t: number }[] {
  const target = relative(d);
  let cache = placed.get(target);
  if (cache === undefined) {
    cache = new Map<string, readonly { A: Action; t: number }[]>();
    placed.set(target, cache);
  }
  const k = key(D);
  let result = cache.get(k);
  if (result === undefined) {
    result = target.cosets.flatMap((A) => {
      const p = compose(compose(invert(A), D), A);
      const t = target.chamber.get(key(p));
      if (t === undefined) {
        return [];
      }
      return [{ A, t }];
    });
    cache.set(k, result);
  }
  return result;
}
