import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import { integerPartitions } from '../../unipotent/classical/characters/SymmetricCharacters.js';

/** Edge and component counts for a possibly disconnected border strip. */
export interface BrokenStripStatistics {
  readonly horizontal: number;
  readonly vertical: number;
  readonly components: number;
}

interface BrokenStrip extends BrokenStripStatistics {
  readonly inner: readonly number[];
}

const cache = new Map<string, readonly BrokenStrip[]>();

/** A skew Young diagram without a 2-by-2 square is a disjoint union of border strips. */
function statistics(
  outer: readonly number[],
  inner: readonly number[],
): BrokenStripStatistics | undefined {
  if (inner.length > outer.length || inner.some((part, i) => part > outer[i])) {
    return undefined;
  }

  const cells = new Set<string>();
  for (let i = 0; i < outer.length; i++) {
    for (let j = inner[i] ?? 0; j < outer[i]; j++) {
      cells.add(`${i},${j}`);
    }
  }

  let horizontal = 0;
  let vertical = 0;
  for (const cell of cells) {
    const [i, j] = cell.split(',').map(Number);
    const right = cells.has(`${i},${j + 1}`);
    const below = cells.has(`${i + 1},${j}`);
    if (right && below && cells.has(`${i + 1},${j + 1}`)) {
      return undefined;
    }
    if (right) {
      horizontal++;
    }
    if (below) {
      vertical++;
    }
  }

  // Each component is a path: vertices minus horizontal/vertical edges counts components.
  return { horizontal, vertical, components: cells.size - horizontal - vertical };
}

/** Enumerate removable broken strips by their remaining partition, with no group enumeration. */
export function brokenStrips(outer: readonly number[], area: number): readonly BrokenStrip[] {
  const key = `${outer.join(',')}:${area}`;
  const previous = cache.get(key);
  if (previous !== undefined) {
    return previous;
  }

  const remaining = outer.reduce((sum, part) => sum + part, 0) - area;
  const strips: BrokenStrip[] = [];
  if (remaining >= 0) {
    for (const inner of integerPartitions(remaining)) {
      const shape = statistics(outer, inner);
      if (shape !== undefined) {
        strips.push(Object.freeze({ inner, ...shape }));
      }
    }
  }

  const result = Object.freeze(strips);
  cache.set(key, result);
  return result;
}

/**
 * Cache the homogeneous Murnaghan--Nakayama weight a^h b^v (a+b)^(c-1).
 * Callers remove a positive-area strip, so c >= 1 even when one bipartition
 * component is empty. All parameter denominators have canceled: zero and
 * repeated quadratic roots therefore specialize directly as polynomials.
 */
export function brokenStripWeights(
  a: Polynomial,
  b: Polynomial,
): (strip: BrokenStripStatistics) => Polynomial {
  const factors = new Map<string, Polynomial>();
  const sum = a.add(b);

  return (strip: BrokenStripStatistics): Polynomial => {
    const key = `${strip.horizontal},${strip.vertical},${strip.components}`;
    const previous = factors.get(key);
    if (previous !== undefined) {
      return previous;
    }

    const result = a
      .pow(strip.horizontal)
      .mul(b.pow(strip.vertical))
      .mul(sum.pow(strip.components - 1));
    factors.set(key, result);
    return result;
  };
}
