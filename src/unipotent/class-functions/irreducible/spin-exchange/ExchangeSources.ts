import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { orbits } from '../elliptic/SpinCycleExpansion.js';
import {
  assignSpinOrbits,
  transportedCycles,
  type SpinAssignment,
  type SpinCandidate,
} from '../paired/PairedIntersection.js';
import { tensorSources } from '../paired/PairedSpinCharacter.js';
import type { PairedWord } from '../paired/PairedWords.js';
import type { PacketVector } from '../spin-packets/PacketShape.js';
import type { FaithfulSpinPacketTerm, SpinPrimitiveSign } from '../spin-packets/PacketTerms.js';
import { determinantPhase, exchangeSources } from './ExchangeDeterminant.js';
import type {
  SignedSpinPacketPoint,
  ExchangedSpinStart,
  ExchangeSpectrum,
} from './ExchangeSpectrum.js';

type Phase = FaithfulSpinPacketTerm['theta'];
type Start = Pick<ExchangedSpinStart, 'power' | 'inverse'>;
export type PhaseTerm = {
  readonly primitiveSign?: SpinPrimitiveSign;
  readonly phaseIndex?: number;
  readonly contribution: Polynomial;
};
const singleton = Object.freeze([1]);

// Enumerate the ε q^e-orbits on z, z^q, ... and their inverses. Passing
// the end of a unitary primary reverses the side on every odd wrap.
/** Return distinct signed Frobenius orbits on the target primaries. */
export function candidates(domain: SpinAssignment, vector: PacketVector): SpinCandidate<Start>[] {
  const choices: SpinCandidate<Start>[] = [];
  for (const [primary, b] of vector.primary.entries()) {
    for (const [block, row] of domain.blocks.entries()) {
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

interface Word {
  readonly c: Bipartition;
  readonly x: Bipartition;
}

/** Combine the two scalar axes with all compressed determinant traces. */
export function* sources(
  spectrum: ExchangeSpectrum,
  point: SignedSpinPacketPoint,
  phases: Phase[],
  vector: PacketVector,
  positive: number,
  negative: number,
  word: Word,
  count: () => void,
): Generator<PairedWord<ExchangedSpinStart> & { readonly phaseIndex: number }, void, undefined> {
  const { rows, scalar } = spectrum;
  const c = orbits(word.c);
  const cycles = [...c, ...orbits(word.x)].map((b) => ({ ...b, size: 1 }));
  const domain = {
    dimension: vector.dimension,
    residualDimension: positive,
    negativeDimension: negative,
    blocks: [...rows, ...cycles],
  };
  const choices = candidates(domain, vector);
  for (const assigned of assignSpinOrbits(domain, vector.primary, choices, count)) {
    const primaries = Object.freeze(
      assigned.map(({ phase, ...start }) => Object.freeze({ ...start, ...phase })),
    );
    const exchanged = primaries.filter((f) => f.block < rows.length);
    const phaseIndex = phases.push(determinantPhase(spectrum, vector, exchanged)) - 1;
    let weight = scalar;
    for (const f of primaries) {
      const cycle = c[f.block - rows.length];
      if (cycle === undefined) {
        continue;
      }
      const b = vector.primary[f.primary];
      if (!('eigenvalue' in b)) {
        weight *= b.quadratic ** (cycle.degree / b.degree);
      } else if (b.eigenvalue === -1) {
        weight *= cycle.sign * vector.minus ** cycle.degree;
      }
    }
    const factors = rows.map((_, i) =>
      exchangeSources(spectrum, point, i, Object.freeze(exchanged.filter((f) => f.block === i))),
    );
    for (const source of tensorSources(factors, exchanged, new Polynomial([weight]))) {
      count();
      let next = 0;
      const sourceCycles = Object.freeze(
        primaries.map((f) => {
          if (f.block < rows.length) {
            return source.cycles[next++];
          }
          return singleton;
        }),
      );
      const returns = transportedCycles(domain, vector.primary, primaries, sourceCycles);
      yield { phaseIndex, primaries, sourceCycles, returns, coefficient: source.coefficient };
    }
  }
}
