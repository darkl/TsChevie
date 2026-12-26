import { halfSpinAddition } from '../assembly/HalfSpinFree.js';
import { Rational } from '../../../../algebra/Rational.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import { finiteField } from '../../../FiniteField.js';
import { graphSpinCharacter } from '../graph/GraphSpinCharacter.js';
import { mixedSpinCharacter } from '../mixed/MixedSpinCharacter.js';
import type { MixedSpinParameter } from '../mixed/MixedSpinTypes.js';
import { checkedSign, quadraticSigns, spinPartition } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { matchingSeries } from './HalfSpinMatching.js';
import type { HalfSpinForkCharacter, HalfSpinForkParameter } from './HalfSpinForkTypes.js';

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
  const { minus } = quadraticSigns(q);
  const limit = enumerationBudget(parameter.maximumTerms ?? 100000, 'maximumTerms');
  const blocks = parameter.blocks ?? [];
  const addition = halfSpinAddition(q, new Rational(0), blocks, limit);
  const frameIndex = ((quotient + (addition?.domain.dimension ?? 0) / 4) % 2) as 0 | 1;
  const common = matchingSeries(
    {
      coveringSign: 1,
      addition,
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
    },
    parameter.scalarExtension,
  );

  const symbol = ClassicalSymbol.fromBipartition([partition, partition], 0).rows;
  let matching: Sign = 1;
  if (frameIndex === 1) {
    matching = -1;
  }
  const label = { symbol, matching, maximumTerms: limit };
  if (a === 0 && addition === undefined) {
    const lifting = graphSpinCharacter(q, label);
    if (lifting.kind === 'forks') {
      return Object.freeze(Object.assign(common, { kind: 'graph' as const, lifting }));
    }
  } else {
    const mixed: MixedSpinParameter = {
      ...label,
      blocks,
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
