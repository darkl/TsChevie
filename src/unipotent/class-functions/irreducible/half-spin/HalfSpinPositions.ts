import { freeSources, type HalfSpinAddition } from '../assembly/HalfSpinFree.js';
import type { HalfSpinFreePosition } from './HalfSpinTypes.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { integralLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import type { LocalTwist } from '../elliptic/SpinGreenSeries.js';
import { linearTarget } from '../paired/PairedLinear.js';
import {
  checkedSign,
  fixedDeterminant,
  spinPartition,
  spinWeight,
  supported,
} from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import type {
  HalfSpinPoint,
  HalfSpinPosition,
  HalfSpinScalar,
  HalfSpinRefinement,
} from './HalfSpinTypes.js';

const half = new Rational(1, 2);
const zero = new Rational(0);

interface Orbit {
  readonly degree: number;
  readonly sign: Sign;
  readonly phases: readonly Rational[];
  readonly size: number;
  readonly green: LocalTwist;
}

/** A marked vector lift with one fixed-space return and the disjoint signed reciprocal orbits. */
export interface HalfSpinVector {
  readonly fixed: SignedSpinFixed | undefined;
  readonly dimension: number;
  readonly determinant: number;
  readonly free: readonly Orbit[];
  readonly weight: Sign;
  readonly supported: boolean;
  readonly addition: HalfSpinAddition | undefined;
  readonly cut: HalfSpinPoint['cut'];
}

/** Resolve an actual class for the obstruction F(ŝ)=v ŝ. */
export function halfSpinVector(
  q: bigint,
  rank: number,
  omega: Sign,
  point: HalfSpinPoint,
  addition?: HalfSpinAddition,
): HalfSpinVector {
  const weight = spinWeight(point.spinor, checkedSign(point.lift, 'Kernel translate'), omega);
  let fixed: SignedSpinFixed | undefined;
  let dimension = 0,
    determinant = 1;
  if (point.fixed !== undefined) {
    const { partition, size } = spinPartition(point.fixed.partition);
    if (size % 2 !== 0) {
      throw new RangeError('Each exchanged sign space has even dimension');
    }
    fixed = Object.freeze({
      eigenvalue: 1 as const,
      partition,
      signs: Object.freeze([...point.fixed.signs]),
    });
    dimension = size;
    determinant = fixedDeterminant(fixed);
  }

  const seen = new Set<string>();
  let total = dimension;
  const free: Orbit[] = [];
  let allowed = supported([fixed], omega);
  for (const block of point.free) {
    const { degree } = block;
    const sign = checkedSign(block.sign, 'Return sign');
    const { partition, size } = spinPartition(block.partition);
    if (!Number.isSafeInteger(degree) || degree < 1 || degree * size > rank) {
      throw new RangeError('Use a positive return degree fitting the half-spin rank');
    }
    const start = moduloOne(block.phase);
    const phases: Rational[] = [];
    let x = start;
    for (let i = 0; i < degree; i++) {
      const inverse = moduloOne(x.neg());
      if (x.equals(inverse) || seen.has(String(x))) {
        throw new RangeError(
          'Use disjoint reciprocal pairs of exact period away from the sign spaces',
        );
      }
      phases.push(x, inverse);
      seen.add(String(x));
      seen.add(String(inverse));
      x = moduloOne(x.mul(q).add(half));
    }
    if (!x.equals(moduloOne(start.mul(sign)))) {
      throw new RangeError('The scalar has a different return under negative Frobenius');
    }
    total += degree * size;
    if (partition.some((n) => n % 2 !== 0)) {
      allowed = false;
    }
    free.push({ size, degree, sign, phases, green: linearTarget({ ...block, partition }) });
  }
  if (total !== rank) {
    throw new RangeError('The exchanged spaces and reciprocal pairs must fill the half-spin rank');
  }
  return {
    fixed,
    dimension,
    determinant,
    free,
    weight,
    supported: allowed,
    addition,
    cut: point.cut?.bind(point),
  };
}

interface Cycle {
  readonly degree: number;
  readonly sign: Sign;
}

/** Selected positive cycles preceding the residual cycles in a single induction. */
export interface PositiveRefinement {
  readonly cycles: readonly number[];
  /** Pair the actual quotient character with the selected scalar tuple. */
  at(scalars: readonly HalfSpinScalar[]): HalfSpinRefinement;
}

/** The fixed and free permutations of two-blocks resulting from a single covering point. */
export interface HalfSpinIntersection {
  readonly paired?: HalfSpinFreePosition;
  readonly refinement: HalfSpinRefinement | undefined;
  readonly scalars: readonly HalfSpinScalar[];
  readonly fixed: Bipartition;
  readonly free: Polynomial;
}

/** Distinct scalar tuples in (21.2) and (29.5).
 * A cycle on the exchanged signs has even degree and half that length over q². */
export function* halfSpinPositions(
  vector: HalfSpinVector,
  seed: number,
  residual: readonly Cycle[],
  count: () => void,
  prefix?: PositiveRefinement,
): Generator<HalfSpinIntersection, void, undefined> {
  let cycles = residual;
  if (prefix !== undefined) {
    cycles = [...prefix.cycles.map((degree) => ({ degree, sign: 1 as const })), ...residual];
  }
  const sorted = (parts: readonly number[]): number[] => [...parts].sort((a, b) => b - a);

  for (const slot of scalarPositions(vector, seed, cycles)) {
    const { fixed, remaining, needed, linear } = slot;
    const scalars: HalfSpinScalar[] = slot.scalars.map(({ primary, power, inverse }) => {
      let phase = zero;
      if (primary === null) {
        if (power === 1) {
          phase = half;
        }
      } else {
        phase = vector.free[primary].phases[2 * power + Number(inverse)];
      }
      return Object.freeze({ primary, phase });
    });
    if (vector.addition !== undefined) {
      for (const source of freeSources(
        vector,
        vector.addition,
        vector.cut,
        remaining,
        needed,
        count,
      )) {
        let free = source.coefficient;
        for (const [index, orbit] of vector.free.entries()) {
          free = free.mul(orbit.green([sorted([...linear[index], ...source.linear[index]]), []]));
        }
        yield {
          paired: source.paired,
          refinement: prefix?.at(scalars),
          scalars: Object.freeze([...scalars]),
          fixed: [
            sorted([...fixed[0], ...source.fixed[0]]),
            sorted([...fixed[1], ...source.fixed[1]]),
          ],
          free,
        };
      }
      continue;
    }
    if (needed !== 0 || remaining.some((x) => x !== 0)) {
      continue;
    }
    count();
    let free = new Polynomial([1]);
    for (const [index, orbit] of vector.free.entries()) {
      free = free.mul(orbit.green([sorted(linear[index]), []]));
    }
    yield {
      refinement: prefix?.at(scalars),
      scalars: Object.freeze([...scalars]),
      fixed: [sorted(fixed[0]), sorted(fixed[1])],
      free,
    };
  }
}

interface ScalarSlot {
  readonly primary: number | null;
  readonly power: number;
  readonly inverse: boolean;
}

export interface ScalarAllocation {
  readonly fixed: Bipartition;
  readonly linear: readonly (readonly number[])[];
  readonly remaining: readonly number[];
  readonly needed: number;
  readonly scalars: readonly ScalarSlot[];
}

interface Shape {
  readonly dimension: number;
  readonly free: readonly Pick<Orbit, 'size' | 'degree' | 'sign'>[];
}

/** Assign labelled cycles to the two exchanged signs or negative Frobenius
 * primaries. The arrays belong to the current iteration only. */
export function* scalarPositions(
  vector: Shape,
  seed: number,
  cycles: readonly Cycle[],
): Generator<ScalarAllocation, void, undefined> {
  const remaining = vector.free.map((b) => b.size / 2);
  const linear = vector.free.map((): number[] => []);
  const fixed: [number[], number[]] = [[], []];
  const scalars: ScalarSlot[] = [];
  function* visit(i: number, needed: number): Generator<ScalarAllocation, void, undefined> {
    if (i === cycles.length) {
      yield { fixed, remaining, needed, linear, scalars };
      return;
    }
    const { degree, sign } = cycles[i];
    if (degree % 2 === 0 && needed >= 2 * degree) {
      const parts = fixed[(1 - sign) / 2];
      parts.push(degree / 2);
      for (const power of [0, 1]) {
        scalars.push(Object.freeze({ primary: null, power, inverse: false }));
        yield* visit(i + 1, needed - 2 * degree);
        scalars.pop();
      }
      parts.pop();
    }
    for (const [primary, orbit] of vector.free.entries()) {
      const length = degree / orbit.degree;
      if (
        !Number.isInteger(length) ||
        length > remaining[primary] ||
        orbit.sign ** length !== sign
      ) {
        continue;
      }
      linear[primary].push(length);
      remaining[primary] -= length;
      for (let variant = 0; variant < 2 * orbit.degree; variant++) {
        scalars.push(
          Object.freeze({ primary, power: Math.floor(variant / 2), inverse: variant % 2 !== 0 }),
        );
        yield* visit(i + 1, needed);
        scalars.pop();
      }
      remaining[primary] += length;
      linear[primary].pop();
    }
  }
  yield* visit(0, vector.dimension - seed);
}

/** Compare both families of source cycles in the same covering frame. */
export function halfSpinTuple(
  position: HalfSpinIntersection,
  cycles: Bipartition,
  opposite: boolean,
  twist?: HalfSpinPosition['twist'],
): HalfSpinPosition {
  const { scalars, refinement } = position;
  const tuple: {
    cycles: Bipartition;
    scalars: readonly HalfSpinScalar[];
    opposite: boolean;
    paired?: HalfSpinFreePosition;
  } = { cycles, scalars, opposite };
  if (position.paired !== undefined) {
    tuple.paired = position.paired;
  }
  if (refinement !== undefined) {
    return Object.freeze({ ...tuple, refinement });
  }
  if (twist !== undefined) {
    return Object.freeze({ ...tuple, twist });
  }
  return Object.freeze(tuple);
}

/** Transport of the regular source tuple, before the spinor and kernel factors. */
export function halfSpinTransport(point: HalfSpinPoint, tuple: HalfSpinPosition): Sign {
  if (point.transportTuple !== undefined) {
    return checkedSign(point.transportTuple(Object.freeze(tuple)), 'Transported source tuple');
  }
  return checkedSign(point.transport, 'Transported source');
}

/** Substitute q² once on the single return on the exchanged spaces. */
export function exchangedGreen(value: Polynomial): Polynomial {
  return Polynomial.of(integralLeviPolynomialPower(value.toRationalPolynomial(), 2));
}
