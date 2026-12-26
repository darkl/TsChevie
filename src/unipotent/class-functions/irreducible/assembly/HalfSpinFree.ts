import { Rational } from '../../../../algebra/Rational.js';
import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { freeScalarCharacter } from '../half-spin/HalfSpinScalar.js';
import type { HalfSpinVector } from '../half-spin/HalfSpinPositions.js';
import type { HalfSpinFreePosition, HalfSpinPoint } from '../half-spin/HalfSpinTypes.js';
import { pairedDomain, freeVolume, type PairedDomain } from '../paired/PairedDomain.js';
import { pairedDimension, pairedSpectrum } from '../paired/PairedSpectrum.js';
import { semisimpleAssignments } from '../paired/PairedIntersection.js';
import { pairedSources } from '../paired/PairedSpinCharacter.js';
import type { PairedSpinBlock, PairedSpinCut } from '../paired/PairedSpinTypes.js';
import type { SignedSpinFree, Sign } from '../signed/SignedSpinTypes.js';
import { halfSpinObstruction, leviExtension } from './HalfSpinLevi.js';

/** Chosen free scalar d, its extension and the full GL/GU return data. */
export interface HalfSpinAddition {
  readonly domain: PairedDomain;
  readonly shifts: readonly Rational[];
  readonly gamma: CyclotomicNumber;
}

/**
 * Transport a quotient index across the free four-sets. A summand of
 * dimension 4j shifts the end by j mod 2, in either direction.
 */
export function halfSpinFrameIndex(index: 0 | 1, addition: HalfSpinAddition | undefined): 0 | 1 {
  if (addition === undefined || addition.domain.dimension % 8 === 0) {
    return index;
  }
  return (1 - index) as 0 | 1;
}

/**
 * Solve F(d)=v_f d on each connected scalar torus. Put the integral
 * modification of the ambient dual lift on the residual factor, so
 * the free character is read on the original ordered logarithms.
 */
export function halfSpinAddition(
  q: bigint,
  multiplier: Rational,
  blocks: readonly PairedSpinBlock[],
  maximumTerms: number,
): HalfSpinAddition | undefined {
  if (blocks.length === 0) {
    return;
  }
  const dimension = pairedDimension(blocks);
  const input = {
    dimension,
    form: 'split' as const,
    end: 1 as const,
    multiplier,
    blocks,
    maximumTerms,
  };
  return scalarExtension(pairedDomain(q, input), true);
}

/** Retain the normalized free rows, stripping the fixed and self-opposite coordinates. */
export function returnAddition(
  source: PairedDomain,
  quotient: boolean,
): HalfSpinAddition | undefined {
  const { blocks, returns, multiplier, maximumTerms, rankSign, field } = source;
  if (blocks.length === 0) {
    return;
  }
  const dimension = 4 * blocks.reduce((n, b) => n + b.degree * b.size, 0);
  const free = pairedSpectrum(field.q, {
    dimension,
    form: 'split',
    end: 1,
    multiplier,
    maximumTerms,
    blocks: returns,
  });
  return scalarExtension({ ...free, blocks, rankSign }, quotient);
}

function scalarExtension(domain: PairedDomain, quotient: boolean): HalfSpinAddition {
  if (quotient && freeVolume(domain) !== 1) {
    throw new RangeError(
      'The chosen free volume must act trivially for a stable residual extension',
    );
  }
  const shifts = domain.blocks.map(
    ({ degree, field, sign }) => new Rational(degree % 2, 2n * (BigInt(sign) * field.q - 1n)),
  );
  const cycles = domain.blocks.flatMap(({ degree, sign, size }, block) =>
    Array.from({ length: size }, () => ({ block, degree, sign })),
  );
  const gamma = freeScalarCharacter(
    domain,
    cycles,
    1,
  )(cycles.map(({ block }) => ({ primary: null, phase: shifts[block] })));
  return { domain, gamma, shifts };
}

interface FreeSource {
  readonly paired: HalfSpinFreePosition;
  readonly coefficient: Polynomial;
  readonly fixed: readonly [number[], number[]];
  readonly linear: readonly number[][];
}

/**
 * Allocate the unused multiplicities in the actual covering position.
 * The exchanged ±1 spaces are a single period-two orbit, with the two
 * reciprocal choices identified on each sign. Even multiplicities are
 * necessary for a determinant trace. On this support the determinant
 * root from the halved multiplicities is rational, so i=0.
 */
export function* freeSources(
  vector: HalfSpinVector,
  addition: HalfSpinAddition,
  cut: HalfSpinPoint['cut'],
  remaining: readonly number[],
  needed: number,
  count: () => void,
): Generator<FreeSource, void, undefined> {
  const { domain, gamma, shifts } = addition;
  const targets: SignedSpinFree[] = vector.free.map((orbit, i) => ({
    degree: orbit.degree,
    sign: orbit.sign,
    phase: orbit.phases[0],
    partition: [2 * remaining[i]],
  }));
  if (needed !== 0) {
    targets.push({ degree: 2, sign: 1, phase: new Rational(0), partition: [needed / 2] });
  }
  function mark(tuple: PairedSpinCut): Sign {
    if (cut === undefined) {
      throw new RangeError('Supply the GL or GU cut on each free factor after removing d');
    }
    return cut(tuple);
  }
  const assignment = { ...domain, negativeFrobenius: true };
  for (const primaries of semisimpleAssignments(assignment, targets, count)) {
    const rational = Object.freeze(
      primaries.map((p) => Object.freeze({ ...p, phase: moduloOne(p.phase.sub(shifts[p.block])) })),
    );
    const determinants = domain.blocks.map((b, i) => {
      const step = BigInt(b.sign) * b.field.q;
      let determinant = new Rational(0);
      for (const p of rational) {
        if (p.block === i) {
          const norm = (step ** BigInt(p.degree) - 1n) / (step - 1n);
          determinant = determinant.add(p.phase.mul(norm * BigInt(2 * p.size)));
        }
      }
      const dimension = 2 * b.size;
      return {
        degree: b.degree,
        sign: b.sign,
        dimension,
        determinant: determinant.add(shifts[i].mul(dimension)),
      };
    });
    const bits = halfSpinObstruction(domain.field.q, 1, determinants);
    const extension = leviExtension(bits, gamma);
    if (extension.isZero) {
      continue;
    }
    for (const { cycles, coefficient } of pairedSources(domain, mark, rational)) {
      count();
      const { fixed, linear } = freeReturnCycles(domain.blocks, vector.free, primaries, cycles);
      const paired = Object.freeze({ primaries, rational, cycles });
      yield {
        paired,
        linear,
        fixed,
        coefficient: coefficient.scale(extension),
      };
    }
  }
}

/** Read the permutation cycles on the returning scalar factors. The
 * final primary, when present, is the exchanged pair over q². */
export function freeReturnCycles(
  blocks: readonly { readonly degree: number; readonly sign: Sign }[],
  free: readonly { readonly degree: number }[],
  primaries: readonly {
    readonly degree: number;
    readonly block: number;
    readonly primary: number;
  }[],
  cycles: readonly (readonly number[])[],
) {
  const fixed: [number[], number[]] = [[], []];
  const linear = free.map((): number[] => []);
  for (const [i, p] of primaries.entries()) {
    const b = blocks[p.block];
    for (const k of cycles[i]) {
      const length = (b.degree * p.degree * k) / (free[p.primary]?.degree ?? 2);
      if (p.primary === free.length) {
        fixed[(1 - b.sign ** (p.degree * k)) / 2].push(length);
      } else {
        linear[p.primary].push(length);
      }
    }
  }

  return { fixed, linear };
}
