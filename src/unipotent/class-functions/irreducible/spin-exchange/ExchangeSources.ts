import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { packetPlacements, type ExchangedSpinStart } from '../spin-packets/PacketAssignments.js';
import { tensorSources } from '../paired/PairedSpinCharacter.js';
import { wordCycles, type PairedWord } from '../paired/PairedWords.js';
import type { PacketVector } from '../spin-packets/PacketShape.js';
import type { FaithfulSpinPacketTerm, SpinPrimitiveSign } from '../spin-packets/PacketTerms.js';
import { determinantPhase, exchangeSources } from './ExchangeDeterminant.js';
import type { SignedSpinPacketPoint, ExchangeSpectrum } from './ExchangeSpectrum.js';

type Phase = FaithfulSpinPacketTerm['theta'];
export type PhaseTerm = {
  readonly primitiveSign?: SpinPrimitiveSign;
  readonly phaseIndex?: number;
  readonly contribution: Polynomial;
};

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
  const placements = packetPlacements(vector, positive, negative, word, count, rows);
  for (const { domain, primaries, scalar: quadratic } of placements) {
    const exchanged = primaries.filter((f) => f.block < rows.length);
    const phaseIndex = phases.push(determinantPhase(spectrum, vector, exchanged)) - 1;
    const weight = scalar * quadratic;
    const factors = rows.map((_, i) =>
      exchangeSources(spectrum, point, i, Object.freeze(exchanged.filter((f) => f.block === i))),
    );
    for (const source of tensorSources(factors, exchanged, new Polynomial([weight]))) {
      count();
      const placement = wordCycles(domain, vector, primaries, rows.length, source.cycles);
      yield { phaseIndex, primaries, ...placement, coefficient: source.coefficient };
    }
  }
}
