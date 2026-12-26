import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import { triangularSpace } from '../elliptic/TriangularTargets.js';
import { quadraticSigns } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { staircaseCentralizer } from '../staircase/StaircaseOrder.js';
import { rotationGreen, type RotationBlock } from './RotationGreen.js';

/** One separating multiplicity of (29.2) in the actual half-spin quotient. */
export interface HalfSpinCalibration {
  /** Number of multiplicity planes at the residual staircase. */
  readonly chains: number;
  /** Orthogonal unipotent centralizer dimension D_k on one sign space. */
  readonly centralizerDimension: number;
  /** Order of K/T², including the component lifts. */
  readonly quotientOrder: bigint;
  /** Ordinary pair sum projected on the balanced character of T/T². */
  readonly rotationTrace: bigint;
  /** Sign of (29.1) relative to the all-reflection reference. */
  readonly sign: Sign;
  /** Integral trace of the reference unipotent on the selected multiplicity space. */
  readonly multiplicity: Rational;
  /** The corresponding coefficient for the other candidate. */
  readonly rejectedMultiplicity: Rational;
}

interface Sector {
  readonly field: bigint;
  readonly core: number;
  readonly omega: Sign;
  readonly eta: number;
}

const cache = new Map<string, readonly [bigint, bigint]>();

// The cocharacters of the rotation torus are D_t plus h+ρe₁.
// For each obstruction e, coordinates are (r_i+e/2)/(q−γ)
// with sum r_i congruent to ρe modulo two. Group the free
// reciprocal pairs by r modulo four, with falling multiplicities.
function rotationSums(
  sector: Sector,
  chains: readonly number[],
  rho: number,
): readonly [bigint, bigint] {
  const { field, core, omega, eta } = sector;
  const key = [field, core, omega, eta].join(':');
  const prior = cache.get(key);
  if (prior !== undefined) {
    return prior;
  }
  const gamma = (quadraticSigns(field).minus * omega) as Sign;
  const Q = field - BigInt(gamma);
  const partition = Array.from({ length: core }, (_, i) => core - i);
  const ordinary = rotationGreen(field, partition, gamma, omega);
  const table = new Map<string, CyclotomicNumber>();
  const t = chains.length;
  const balanced = chains.map((_, i) => (i < t / 2 ? 1 : -1));
  if (rho === 1) {
    balanced[0] = -1;
  }
  function sum(e: number): bigint {
    const blocks: RotationBlock[] = [];
    const residues: number[] = [];
    const available = Array<bigint>(4).fill(0n);
    const first = 1 - e;
    for (let r = first; r < first + 4; r++) {
      available[r % 4] = (Q / 2n + 3n - BigInt(r)) / 4n;
    }
    const half = Number((Q / 2n) % 4n);
    let total = CyclotomicNumber.of(0);
    function visit(i: number, exponent: number, reversals: number, weight: bigint): void {
      if (i === t) {
        if (exponent % 2 !== 0) {
          return;
        }
        const parity = (reversals + eta) % 2;
        const tag = JSON.stringify([blocks, parity]);
        let value = table.get(tag);
        if (value === undefined) {
          value = ordinary(blocks, parity);
          table.set(tag, value);
        }
        const mark = (-1) ** (exponent / 2) * omega ** reversals;
        total = total.add(value.mul(weight * BigInt(mark)));
        return;
      }

      function append(j: number, r: number, multiplicity: bigint, fixed?: Sign): void {
        const fresh = j === blocks.length;
        if (fresh) {
          const phase = (gamma * (2 * r + e) + 8) % 8;
          const item: RotationBlock = { exponent: phase, chains: [] };
          if (fixed === undefined) {
            blocks.push(item);
          } else {
            blocks.push({ ...item, fixed });
          }
          residues.push(r);
        }
        blocks[j].chains.push(chains[i]);
        visit(i + 1, exponent + balanced[i] * r, reversals, weight * multiplicity);
        if (fixed === undefined) {
          const inverse = Number(Q % 4n) - e - r;
          visit(i + 1, exponent + balanced[i] * inverse, reversals + 1, weight * multiplicity);
        }
        blocks[j].chains.pop();
        if (fresh) {
          residues.pop();
          blocks.pop();
        }
      }

      for (const [index, block] of blocks.entries()) {
        append(index, residues[index], 1n, block.fixed);
      }
      if (e === 0) {
        if (!blocks.some((b) => b.fixed === 1)) {
          append(blocks.length, 0, 1n, 1);
        }
        if (!blocks.some((b) => b.fixed === -1)) {
          append(blocks.length, half, 1n, -1);
        }
      }
      for (let r = 0; r < 4; r++) {
        const choices = available[r];
        if (choices > 0n) {
          available[r]--;
          append(blocks.length, r, choices);
          available[r]++;
        }
      }
    }
    visit(0, -e * rho * balanced[0], 0, 1n);
    // The two vector lifts contribute equally against this character.
    // Keep the numerator before combining the two obstruction bits.
    return total.toBigInt();
  }
  const result = [sum(0), sum(1)] as const;
  cache.set(key, result);
  return result;
}

/** Test the two candidate signs by a balanced character of the all-reflection subgroup. */
export function calibrate(sector: Sector, dualLift: Sign): HalfSpinCalibration {
  const { core, field, omega, eta } = sector;
  const space = triangularSpace(core, 0);
  const shape = space.partition;
  const n = (core * (core + 1)) / 2;
  const t = shape.length;
  const D = staircaseCentralizer(space);
  const rho = (eta + n / 2) % 2;
  const [a, b] = rotationSums(sector, shape, rho);
  const Q = field - BigInt(quadraticSigns(field).minus * omega);
  const rotationTrace = new Rational(a + BigInt(dualLift) * b, Q ** BigInt(t)).toBigInt();
  const positive = new Rational(rotationTrace + 2n * field ** BigInt(D), 4);
  const negative = new Rational(rotationTrace, 4);
  let sign: Sign = 1,
    multiplicity = positive,
    rejectedMultiplicity = negative;
  if (negative.denominator === 1n) {
    sign = -1;
    multiplicity = negative;
    rejectedMultiplicity = positive;
  }
  if (multiplicity.denominator !== 1n || rejectedMultiplicity.denominator !== 2n) {
    throw new Error('The half-spin test must separate the two multiplicity traces');
  }
  return Object.freeze({
    chains: t,
    centralizerDimension: D,
    quotientOrder: 2n ** BigInt(2 * t - 1),
    rotationTrace,
    sign,
    multiplicity,
    rejectedMultiplicity,
  });
}
