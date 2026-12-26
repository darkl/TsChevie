import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { orbits } from '../elliptic/SpinCycleExpansion.js';
import {
  assignSpinOrbits,
  pairedLifts,
  transportedCycles,
  type SpinAssignment,
  type SpinCandidate,
} from '../paired/PairedIntersection.js';
import { tensorSources } from '../paired/PairedSpinCharacter.js';
import { pairedTargets, targetProduct, transportSign } from '../paired/PairedSpinGreen.js';
import type { PairedWord } from '../paired/PairedWords.js';
import { spinTermCounter } from '../spin/SpinEvaluation.js';
import { orderedPacketTerms } from '../spin-packets/PacketDifferences.js';
import type { PacketVector } from '../spin-packets/PacketShape.js';
import { collect, packetPhase, type FaithfulSpinPacketTerm } from '../spin-packets/PacketTerms.js';
import { determinantPhase, exchangeSources } from './ExchangeDeterminant.js';
import type {
  ExchangedSpinPacketPoint,
  ExchangedSpinStart,
  ExchangeSpectrum,
} from './ExchangeSpectrum.js';

type Phase = FaithfulSpinPacketTerm['theta'];
type Start = Pick<ExchangedSpinStart, 'power' | 'inverse'>;
type PhaseTerm = { readonly phaseIndex?: number; readonly contribution: Polynomial };
const singleton = Object.freeze([1]);
const empty: Bipartition = [[], []];

// Enumerate the ε q^e-orbits on z, z^q, ... and their inverses. Passing
// the end of a unitary primary reverses the side on every odd wrap.
function candidates(domain: SpinAssignment, vector: PacketVector): SpinCandidate<Start>[] {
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

function* sources(
  spectrum: ExchangeSpectrum,
  point: ExchangedSpinPacketPoint,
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

function pureTerms(
  spectrum: ExchangeSpectrum,
  point: ExchangedSpinPacketPoint,
  vector: PacketVector,
  phases: Phase[],
): PhaseTerm[] {
  const { order, coveringSign } = spectrum;
  const { free } = point;
  if (
    free === undefined ||
    typeof free.transport !== 'function' ||
    typeof free.complete !== 'function'
  ) {
    throw new RangeError(
      'Supply the free transport and rational flag completion for a pure type-A pair',
    );
  }
  const lifts = pairedLifts(vector, point.spinor, coveringSign, order.sector?.end ?? 1);
  if (lifts.length === 0) {
    return [];
  }
  const count = spinTermCounter(order.domain.maximumTerms, 'Paired induction exceeds maximumTerms');
  const targets = pairedTargets(vector, free, count);
  const terms: PhaseTerm[] = [];
  for (const tuple of sources(
    spectrum,
    point,
    phases,
    vector,
    vector.dimension % 2,
    0,
    { c: empty, x: empty },
    count,
  )) {
    const { primaries, sourceCycles: cycles, coefficient, returns, phaseIndex } = tuple;
    for (const { opposite, sign } of lifts) {
      count();
      const mark = free.transport(Object.freeze({ primaries, cycles, opposite }));
      const local = targetProduct(targets, returns, mark).scale(sign * transportSign(mark));
      terms.push({ phaseIndex, contribution: coefficient.mul(local) });
    }
  }
  return terms;
}

/** Expand the same four-set positions with or without additional signed return cycles. */
export function exchangeDifferences(
  spectrum: ExchangeSpectrum,
  point: ExchangedSpinPacketPoint,
  vector: PacketVector,
): readonly (readonly FaithfulSpinPacketTerm[])[] {
  if (typeof point.cut !== 'function') {
    throw new RangeError('Supply the marked determinant cut for each exchanged return');
  }
  const phases: Phase[] = [];
  let components: readonly (readonly PhaseTerm[])[];
  if (spectrum.order.symbol.rank === 0) {
    components = [pureTerms(spectrum, point, vector, phases)];
  } else {
    components = orderedPacketTerms(
      spectrum.order,
      point,
      vector,
      false,
      (v, positive, negative, word, count) =>
        sources(spectrum, point, phases, v, positive, negative, word, count),
    );
  }
  return Object.freeze(
    components.map((terms) => {
      const sum = new Map<string, FaithfulSpinPacketTerm>();
      for (const { phaseIndex, contribution } of terms) {
        if (phaseIndex === undefined) {
          throw new Error('Missing determinant monomial');
        }
        const { theta, coefficient } = packetPhase(
          spectrum.residue,
          phases[phaseIndex],
          contribution,
        );
        collect(sum, theta, coefficient);
      }
      return Object.freeze([...sum.values()]);
    }),
  );
}
