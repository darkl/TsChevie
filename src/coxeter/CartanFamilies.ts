// Cartan numbering and degree conventions follow the MIT-licensed Chevie.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { identity, type Matrix } from '../algebra/Matrix.js';
import { Rational } from '../algebra/Rational.js';

/**
 * Supported finite crystallographic families; exceptional ranks are validated separately.
 */
export type CrystallographicType = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
/**
 * Rank-dependent Cartan and degree data for one finite crystallographic family.
 */
export interface CoxeterFamily {
  readonly type: CrystallographicType;
  /**
   * Whether the family supports the supplied rank; the public constructor also requires a safe integer.
   */
  accepts(rank: number): boolean;
  /**
   * Return the integral Cartan matrix for an accepted rank, in the CHEVIE simple-root order.
   */
  cartan(rank: number): number[][];
  /**
   * Return reflection-invariant degrees for an accepted rank; their product is the Weyl-group order.
   */
  degrees(rank: number): number[];
}

function chain(n: number): number[][] {
  const m = identity(n).map((row) => row.map((x) => 2 * x));

  for (let i = 1; i < n; i++) {
    m[i][i - 1] = m[i - 1][i] = -1;
  }

  return m;
}

class TypeA implements CoxeterFamily {
  readonly type = 'A';

  accepts(n: number): boolean {
    return n >= 0;
  }

  cartan(n: number): number[][] {
    return chain(n);
  }

  degrees(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i + 2);
  }
}

class TypeB implements CoxeterFamily {
  readonly type = 'B';

  accepts(n: number): boolean {
    return n >= 1;
  }

  cartan(n: number): number[][] {
    const m = chain(n);

    if (n > 1) {
      m[0][1] = -2;
    }

    return m;
  }

  degrees(n: number): number[] {
    return Array.from({ length: n }, (_, i) => 2 * i + 2);
  }
}

class TypeC implements CoxeterFamily {
  readonly type = 'C';

  accepts(n: number): boolean {
    return n >= 1;
  }

  degrees(n: number): number[] {
    return Array.from({ length: n }, (_, i) => 2 * i + 2);
  }

  cartan(n: number): number[][] {
    const m = chain(n);

    if (n > 1) {
      m[1][0] = -2;
    }

    return m;
  }
}

class TypeD implements CoxeterFamily {
  readonly type = 'D';

  accepts(n: number): boolean {
    return n >= 2;
  }

  cartan(n: number): number[][] {
    const m = chain(n);
    m[0][1] = m[1][0] = 0;

    if (n > 2) {
      m[0][2] = m[2][0] = -1;
    }

    return m;
  }

  degrees(n: number): number[] {
    return [...Array.from({ length: n - 1 }, (_, i) => 2 * i + 2), n];
  }
}

class TypeE implements CoxeterFamily {
  readonly type = 'E';

  accepts(n: number): boolean {
    return n >= 6 && n <= 8;
  }

  cartan(n: number): number[][] {
    const m = chain(n);
    m[0][1] = m[1][0] = 0;
    m[1][2] = m[2][1] = 0;
    m[0][2] = m[2][0] = -1;
    m[1][3] = m[3][1] = -1;

    return m;
  }

  degrees(n: number): number[] {
    return [
      ...(
        {
          6: [2, 5, 6, 8, 9, 12],
          7: [2, 6, 8, 10, 12, 14, 18],
          8: [2, 8, 12, 14, 18, 20, 24, 30],
        } as Record<number, number[]>
      )[n],
    ];
  }
}

class TypeF implements CoxeterFamily {
  readonly type = 'F';

  accepts(n: number): boolean {
    return n === 4;
  }

  cartan(n: number): number[][] {
    const m = chain(n);
    m[2][1] = -2;

    return m;
  }

  degrees(): number[] {
    return [2, 6, 8, 12];
  }
}

class TypeG implements CoxeterFamily {
  readonly type = 'G';

  accepts(n: number): boolean {
    return n === 2;
  }

  cartan(): number[][] {
    return [
      [2, -1],
      [-3, 2],
    ];
  }

  degrees(): number[] {
    return [2, 6];
  }
}

export const families: ReadonlyMap<string, CoxeterFamily> = new Map(
  [new TypeA(), new TypeB(), new TypeC(), new TypeD(), new TypeE(), new TypeF(), new TypeG()].map(
    (f) => [f.type, f],
  ),
);

export function family(type: string, rank: number): CoxeterFamily {
  const result = families.get(type);

  if (!result) {
    throw new RangeError(`Supported Coxeter types are A, B, C, D, E, F, G; received ${type}`);
  }

  if (!Number.isSafeInteger(rank) || !result.accepts(rank)) {
    throw new RangeError(`Invalid rank ${rank} for type ${type}`);
  }

  return result;
}

/**
 * Return a new Cartan matrix for a supported finite crystallographic type and rank.
 * Entry (i,j) pairs coroot i with root j; B and C have transposed conventions.
 * @throws RangeError for an unsupported type or rank.
 */
export function cartanmat(type: string, rank: number): number[][] {
  return family(type, rank).cartan(rank);
}

/**
 * Compatibility alias for cartanmat; it uses the same coroot-by-root Cartan convention.
 */
export const cartan = cartanmat;

/** Validate finite type using an exact symmetrization and Sylvester's criterion. */
export function validateCartan(m: Matrix): void {
  const n = m.length;

  if (!m.every((row) => row.length === n)) {
    throw new RangeError('Cartan matrix must be square');
  }

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (!Number.isSafeInteger(m[i][j])) {
        throw new RangeError('Cartan entries must be safe integers');
      }

      let invalid: boolean;

      if (i === j) {
        invalid = m[i][j] !== 2;
      } else {
        invalid = m[i][j] > 0 || (m[i][j] === 0) !== (m[j][i] === 0);
      }

      if (invalid) {
        throw new RangeError('Invalid crystallographic Cartan matrix');
      }
    }
  }

  const scale = Array<Rational | undefined>(n);

  for (let start = 0; start < n; start++) {
    if (!scale[start]) {
      scale[start] = new Rational(1);
      const queue = [start];

      for (const i of queue) {
        for (let j = 0; j < n; j++) {
          if (i !== j && m[i][j] !== 0) {
            const candidate = scale[i]!.mul(m[i][j]).div(m[j][i]);

            if (scale[j] && !scale[j]!.equals(candidate)) {
              throw new RangeError('Cartan matrix is not symmetrizable');
            }

            if (!scale[j]) {
              scale[j] = candidate;
              queue.push(j);
            }
          }
        }
      }
    }
  }

  const a = m.map((row, i) => row.map((x) => scale[i]!.mul(x)));

  for (let k = 0; k < n; k++) {
    const p = a[k][k];

    if (p.numerator <= 0n) {
      throw new RangeError('Only finite Cartan matrices are supported');
    }

    for (let i = k + 1; i < n; i++) {
      for (let j = k + 1; j < n; j++) {
        a[i][j] = a[i][j].sub(a[i][k].mul(a[k][j]).div(p));
      }
    }
  }
}

/**
 * An irreducible component and its zero-based simple-root indices in the ambient Cartan matrix.
 */
export interface CartanComponent {
  readonly type: CrystallographicType;
  readonly indices: readonly number[];
}

export function identifyComponents(m: Matrix): CartanComponent[] {
  const seen = new Set<number>(),
    result: CartanComponent[] = [];

  for (let start = 0; start < m.length; start++) {
    if (!seen.has(start)) {
      const indices = [start];
      seen.add(start);

      for (const i of indices) {
        for (let j = 0; j < m.length; j++) {
          if (i !== j && m[i][j] !== 0 && !seen.has(j)) {
            seen.add(j);
            indices.push(j);
          }
        }
      }

      const sub = indices.map((i) => indices.map((j) => m[i][j]));
      let found = false;

      for (const f of families.values()) {
        if (f.accepts(indices.length)) {
          const mapping = matrixIsomorphism(f.cartan(indices.length), sub);

          if (mapping) {
            result.push({ type: f.type, indices: mapping.map((i) => indices[i]) });
            found = true;
            break;
          }
        }
      }

      if (!found) {
        throw new RangeError('Unsupported finite crystallographic component');
      }
    }
  }

  return result;
}

function matrixIsomorphism(a: Matrix, b: Matrix): number[] | undefined {
  const n = a.length,
    assigned = Array<number>(n).fill(-1),
    used = new Set<number>();

  const signature = (row: readonly number[]) => [...row].sort((x, y) => x - y).join(',');

  const options = a.map((row) =>
    b.map((r, i) => (signature(row) === signature(r) ? i : -1)).filter((i) => i >= 0),
  );

  const search = (depth: number): boolean => {
    if (depth === n) {
      return true;
    }

    const i = assigned.findIndex((x) => x < 0);

    for (const j of options[i]) {
      if (
        !used.has(j) &&
        assigned.every((p, k) => p < 0 || (a[i][k] === b[j][p] && a[k][i] === b[p][j]))
      ) {
        assigned[i] = j;
        used.add(j);

        if (search(depth + 1)) {
          return true;
        }

        used.delete(j);
        assigned[i] = -1;
      }
    }

    return false;
  };

  if (search(0)) {
    return assigned;
  } else {
    return undefined;
  }
}
