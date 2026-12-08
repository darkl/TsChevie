import type { Word } from '../../../coxeter/Coxeter.js';
import type { RootDatum } from '../../RootDatum.js';
import type { SemisimpleElement } from './SemisimpleElement.js';
import type { SemisimpleOrbitOptions } from './SemisimpleTypes.js';
import { enumerationBudget, requireDatum } from './TorsionCoordinates.js';

export interface OrbitEntry {
  readonly point: SemisimpleElement;
  readonly word: Word;
}

function pointKey(point: SemisimpleElement): string {
  return point.toJSON().join(',');
}

/** Shared point-orbit traversal retaining exact words for geometric transport. */
export function* orbitEntries(
  W: RootDatum,
  source: SemisimpleElement,
  maximum: number,
): Generator<OrbitEntry, void, undefined> {
  const queue: OrbitEntry[] = [{ point: source, word: Object.freeze([]) }];
  const seen = new Set([pointKey(source)]);
  yield queue[0];

  // Enumerate distinct torus points, not Weyl elements. Central points cost one
  // vertex even in a Weyl group too large to enumerate. Prepending the new
  // reflection records the pullback convention used by SemisimpleElement.act.
  for (const entry of queue) {
    for (let i = 0; i < W.semisimpleRank; i++) {
      const point = entry.point.act([i]);
      const key = pointKey(point);

      if (!seen.has(key)) {
        if (seen.size >= maximum) {
          throw new RangeError('Semisimple orbit exceeds the enumeration limit');
        }

        seen.add(key);
        const next = { point, word: Object.freeze([i, ...entry.word]) };
        queue.push(next);

        // Yield on discovery: a found transporter needs no budget for other
        // branches that happen to share the same breadth-first level.
        yield next;
      }
    }
  }
}

/**
 * Return the geometric Weyl orbit, in breadth-first order with ascending simple generators.
 * All points retain W's integral lattice. This orbit describes geometric conjugacy;
 * finite-field rational splitting requires additional centralizer/Frobenius data.
 * @throws RangeError for a different root-datum owner, invalid budget, or an orbit beyond it.
 */
export function orbit(
  W: RootDatum,
  source: SemisimpleElement,
  options: SemisimpleOrbitOptions = {},
): readonly SemisimpleElement[] {
  requireDatum(W, source.W);
  const maximum = enumerationBudget(options.maximumElements ?? 100_000, 'maximumElements');
  return Object.freeze([...orbitEntries(W, source, maximum)].map((entry) => entry.point));
}

/**
 * Find a Weyl word whose pullback sends source to target, or return undefined if none exists.
 * Search stops when target is reached. The word is shortest with the deterministic
 * ascending-generator breadth-first search; it is expressed in the caller's root frame.
 * @throws RangeError for a different root-datum owner, invalid budget, or an exhausted orbit budget.
 */
export function weylTransporter(
  W: RootDatum,
  source: SemisimpleElement,
  target: SemisimpleElement,
  options: SemisimpleOrbitOptions = {},
): Word | undefined {
  requireDatum(W, source.W);
  requireDatum(W, target.W);
  const maximum = enumerationBudget(options.maximumElements ?? 100_000, 'maximumElements');

  for (const entry of orbitEntries(W, source, maximum)) {
    if (entry.point.equals(target)) {
      return entry.word;
    }
  }

  return undefined;
}
