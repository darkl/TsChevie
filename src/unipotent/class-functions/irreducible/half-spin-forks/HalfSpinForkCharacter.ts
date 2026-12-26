import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import { finiteField } from '../../../FiniteField.js';
import { graphSpinCharacter } from '../graph/GraphSpinCharacter.js';
import { halfSpinValues } from '../half-spin/HalfSpinCharacter.js';
import type { HalfSpinColumn, HalfSpinPoint } from '../half-spin/HalfSpinTypes.js';
import { mixedSpinCharacter } from '../mixed/MixedSpinCharacter.js';
import type { MixedSpinParameter } from '../mixed/MixedSpinTypes.js';
import { checkedSign, quadraticSigns, spinPartition } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import {
  forkBranching,
  forkWeights,
  type HalfSpinBranching,
  type HalfSpinForkWeight,
} from './HalfSpinBranching.js';
import { forkFrame, forkSum, type ForkDatum } from './HalfSpinForkTori.js';
import type {
  HalfSpinForkCharacter,
  HalfSpinForkParameter,
  HalfSpinForkTrace,
} from './HalfSpinForkTypes.js';
import { forkDifference } from './HalfSpinRefinement.js';

/**
 * Order the two extensions at a matching relative fork in a split half-spin group.
 * Give the common partition ν, a dual lift, and optionally the even-size label λ at x=i.
 * The first lifting pair is stable. Reversing both forks or changing the dual lift
 * negates the two nonlifting values and leaves the lifting pair unchanged.
 * @throws RangeError for an invalid label, incompatible marks or an exceeded term budget.
 * @example
 * const row = halfSpinForkCharacter(3, {partition: [1], dualLift: 1});
 * const free = [{degree: 1, sign: 1, phase: new Rational(1, 4), partition: [4]}] as const;
 * row.nonlifting({free, spinor: 1, lift: 1, transport: 1}).difference.evaluate(3).toBigInt(); // -3n
 */
export function halfSpinForkCharacter(
  fieldSize: number | bigint,
  parameter: HalfSpinForkParameter,
): HalfSpinForkCharacter {
  const { q, characteristic } = finiteField(fieldSize, 0);
  if (characteristic === 2) {
    throw new RangeError('Matching half-spin forks require an odd field');
  }
  const { partition, size } = spinPartition(parameter.partition);
  const r = 2 * size;
  let lambda: readonly number[] = [],
    a = 0;
  if (parameter.exceptional !== undefined) {
    const slot = spinPartition(parameter.exceptional);
    lambda = slot.partition;
    a = slot.size;
    if (a % 2 !== 0) {
      throw new RangeError('The order-four slot requires even size for matching forks');
    }
  }
  const quotient = parameter.quotient ?? 0;
  const dualLift = checkedSign(parameter.dualLift, 'Half-spin dual lift');
  const fork = checkedSign(parameter.fork ?? 1, 'Simultaneous fork');
  let scalar: Sign = 1;
  if (a === 0) {
    scalar = dualLift;
  }
  const extension = checkedSign(parameter.scalarExtension ?? scalar, 'Scalar extension');
  if (a === 0 && extension !== dualLift) {
    throw new RangeError('Without a residual group the scalar extension is fixed by the dual lift');
  }
  const { minus } = quadraticSigns(q);
  const limit = enumerationBudget(parameter.maximumTerms ?? 100000, 'maximumTerms');
  const data: ForkDatum = {
    field: q,
    r,
    partition,
    lambda,
    a,
    quotient,
    dualLift,
    fork,
    minus,
    limit,
  };
  const { frame, logarithm } = forkFrame(data);
  let sum: FaithfulSpinCharacter | undefined;
  let lower: HalfSpinBranching | undefined;
  let cache: readonly HalfSpinForkWeight[] | undefined;
  function branching(): HalfSpinBranching {
    return (lower ??= forkBranching(size, minus, limit));
  }
  function weights(): readonly HalfSpinForkWeight[] {
    return (cache ??= forkWeights(partition, branching(), minus));
  }
  function nonlifting(point: HalfSpinPoint): HalfSpinForkTrace {
    return forkDifference(data, point, extension, weights);
  }
  const common = {
    rank: frame.rank,
    fieldSize: q,
    coveringSign: 1 as const,
    quotient,
    logarithm,
    fork,
    get ordinary(): FaithfulSpinCharacter {
      return (sum ??= forkSum(data, frame));
    },
    get branching(): HalfSpinBranching {
      return branching();
    },
    get weights(): readonly HalfSpinForkWeight[] {
      return weights();
    },
    nonlifting,
    values(point: HalfSpinPoint, column: HalfSpinColumn): readonly [Polynomial, Polynomial] {
      return halfSpinValues(common.ordinary, nonlifting(point), column);
    },
  };
  const symbol = ClassicalSymbol.fromBipartition([partition, partition], 0).rows;
  let matching: Sign = 1;
  if (quotient === 1) {
    matching = -1;
  }
  const label = { symbol, matching, maximumTerms: limit };
  if (a === 0) {
    const lifting = graphSpinCharacter(q, label);
    if (lifting.kind === 'forks') {
      return Object.freeze(Object.assign(common, { kind: 'graph' as const, lifting }));
    }
  } else {
    const mixed: MixedSpinParameter = {
      ...label,
      multiplier: new Rational(0),
      exceptional: { phase: new Rational(1, 4), partition: lambda },
    };
    if (parameter.calibrationPoint !== undefined) {
      mixed.calibrationPoint = parameter.calibrationPoint;
    }
    const lifting = mixedSpinCharacter(q, mixed);
    if (lifting.kind === 'forks') {
      return Object.freeze(Object.assign(common, { kind: 'mixed' as const, lifting }));
    }
  }
  throw new Error('Equal rows must give the two relative forks');
}
