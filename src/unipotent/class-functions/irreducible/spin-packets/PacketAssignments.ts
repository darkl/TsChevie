import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { orbits } from '../elliptic/SpinCycleExpansion.js';
import {
  assignSpinOrbits,
  type SpinAssignment,
  type SpinCandidate,
} from '../paired/PairedIntersection.js';
import type { SpinPrimaryShape } from '../signed/SignedSpinDomain.js';
import type { PacketVector, SpinPacketStart } from './PacketShape.js';

/** A primary for the compressed determinant. Over the block field its
 * orbit length is degree and its multiplicity is size. */
export interface ExchangedSpinStart extends SpinPacketStart {
  readonly degree: number;
  readonly size: number;
}

type Start = Pick<SpinPacketStart, 'power' | 'inverse'>;

// Enumerate the ε q^e-orbits on z, z^q, ... and their inverses. Passing
// the end of a unitary primary reverses the side on every odd wrap.
function candidates(
  domain: SpinAssignment,
  primaryBlocks: readonly SpinPrimaryShape[],
  transferred?: number,
): SpinCandidate<Start>[] {
  const choices: SpinCandidate<Start>[] = [];
  for (const [primary, b] of primaryBlocks.entries()) {
    for (const [block, row] of domain.blocks.entries()) {
      if (primary === transferred) {
        // On the exchanged signs inversion acts trivially. Even
        // return degree gives separate starts, odd degree one joint orbit.
        const degree = 1 + (row.degree % 2);
        for (let power = 0; power < 2 / degree; power++) {
          choices.push({
            primary,
            block,
            phase: { power, inverse: false },
            degree,
            consumption: (row.degree * degree) / 2,
          });
        }
        continue;
      }
      if ('eigenvalue' in b) {
        choices.push({
          primary,
          block,
          phase: { power: 0, inverse: false },
          degree: 1,
          consumption: row.degree,
        });
        continue;
      }
      const seen = new Set<number>();
      for (let i = 0; i < 2 * b.degree; i++) {
        if (seen.has(i)) {
          continue;
        }
        const phase = { power: Math.floor(i / 2), inverse: i % 2 !== 0 };
        let current = i,
          degree = 0;
        do {
          seen.add(current);
          const power = Math.floor(current / 2) + row.degree;
          const flip = row.sign * b.sign ** Math.floor(power / b.degree);
          current = 2 * (power % b.degree) + ((current + Number(flip === -1)) % 2);
          degree++;
        } while (current !== i);
        if (degree > row.size) {
          continue;
        }
        choices.push({
          primary,
          block,
          phase,
          degree,
          consumption: (row.degree * degree) / b.degree,
        });
      }
    }
  }
  return choices;
}

/** Place a labelled Levi in the marked class. Even when a cycle has
 * size one, the distinct Frobenius starts may require different transports. */
export function* packetAssignments(
  domain: SpinAssignment,
  vector: PacketVector,
  count: () => void,
): Generator<readonly ExchangedSpinStart[], void, undefined> {
  yield* primaryAssignments(domain, vector.primary, count);
}

/** Scalar orbits in a compressed Levi, including an optional period-two
 * primary whose two reciprocal choices coincide on each sign space. */
export function* primaryAssignments(
  domain: SpinAssignment,
  primaries: readonly SpinPrimaryShape[],
  count: () => void,
  transferred?: number,
): Generator<readonly ExchangedSpinStart[], void, undefined> {
  const choices = candidates(domain, primaries, transferred);
  for (const assigned of assignSpinOrbits(domain, primaries, choices, count)) {
    yield Object.freeze(
      assigned.map(({ phase, ...start }) => Object.freeze({ ...start, ...phase })),
    );
  }
}

interface Word {
  readonly c: Bipartition;
  readonly x: Bipartition;
}

interface Placement {
  readonly domain: SpinAssignment;
  readonly primaries: readonly ExchangedSpinStart[];
  readonly scalar: number;
}

/** Insert both signed words after the free returns. The x cycles have
 * trivial scalar. A c cycle uses the quadratic character over its return
 * field, giving ε κ(−1)^l at −1 and κ(z)^(l/d) at a degree-d primary. */
export function* packetPlacements(
  vector: PacketVector,
  positive: number,
  negative: number,
  word: Word,
  count: () => void,
  free: SpinAssignment['blocks'] = [],
): Generator<Placement, void, undefined> {
  const c = orbits(word.c);
  const cycles = [...c, ...orbits(word.x)].map((b) => ({ ...b, size: 1 }));
  const domain = {
    dimension: vector.dimension,
    residualDimension: positive,
    negativeDimension: negative,
    blocks: [...free, ...cycles],
  };
  for (const primaries of packetAssignments(domain, vector, count)) {
    let scalar = 1;
    for (const f of primaries) {
      const cycle = c[f.block - free.length];
      if (cycle === undefined) {
        continue;
      }
      const b = vector.primary[f.primary];
      if (!('eigenvalue' in b)) {
        scalar *= b.quadratic ** (cycle.degree / b.degree);
      } else if (b.eigenvalue === -1) {
        scalar *= cycle.sign * vector.minus ** cycle.degree;
      }
    }
    yield { domain, primaries, scalar };
  }
}
