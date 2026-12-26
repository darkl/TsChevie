import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { unipotentClasses } from '../../../green/UnipotentClasses.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { pairedOrdinary } from '../paired/PairedDomain.js';
import type { FaithfulSpinCharacter } from '../spin/FaithfulSpinCharacter.js';
import { spinLift, type SpinLift } from '../spin/SpinEvaluation.js';
import { dominoTrace } from './DominoIntersection.js';
import { dominoDomain, dominoTwists, type DominoDomain } from './DominoWeyl.js';
import type {
  DominoSpinCharacter,
  DominoSpinClass,
  DominoSpinColumn,
  DominoSpinParameter,
  DominoSpinTrace,
  DominoSpinTwist,
  SpinWeylDifference,
} from './DominoSpinTypes.js';

/** Assemble the pinned difference lazily, independently of the ordinary sum. */
export function fixedWeylDifference(domain: DominoDomain): {
  readonly common: Omit<SpinWeylDifference, 'twists'>;
  readonly twists: readonly DominoSpinTwist[];
  traceAt(point: DominoSpinClass, vector: SpinLift): DominoSpinTrace;
} {
  let twists: readonly DominoSpinTwist[] | undefined;
  function expansion(): readonly DominoSpinTwist[] {
    return (twists ??= dominoTwists(domain));
  }

  function traceAt(point: DominoSpinClass, vector: SpinLift): DominoSpinTrace {
    return dominoTrace(domain, expansion(), point, vector);
  }

  const common = {
    dimension: domain.dimension,
    fieldSize: domain.field.q,
    coveringSign: domain.coveringSign,
    rankSign: domain.rankSign,
    gaussProduct: domain.gaussProduct,
    trace(point: DominoSpinClass): DominoSpinTrace {
      return traceAt(point, spinLift(point, domain.field.q, domain.dimension));
    },
  };
  return {
    common,
    traceAt,
    get twists(): readonly DominoSpinTwist[] {
      return expansion();
    },
  };
}

/** The ordinary sum on the same marked Spin column in Sections 19 and 25. */
export function pairedSumValue(
  domain: Pick<DominoDomain, 'dimension' | 'coveringSign'>,
  sum: FaithfulSpinCharacter,
  point: SpinLift,
  column: DominoSpinColumn,
): Polynomial {
  if (typeof column === 'string') {
    const [block] = point.primary;
    if (point.primary.length !== 1 || !('eigenvalue' in block) || block.eigenvalue !== 1) {
      throw new RangeError('A unipotent column requires the positive fixed space alone');
    }
    const table = sum.unipotent;
    const index = table.columnNames.indexOf(column);
    if (index < 0) {
      throw new RangeError('Choose a rational column of the Spin Green table');
    }
    // The canonical type A and product providers may describe
    // a different representation. Check the shape in the vector frame.
    const [geometric] = table.classes[index];
    const orbit = unipotentClasses(sum.group).classes[geometric];
    if (
      primaryBlockSize(orbit) === domain.dimension &&
      orbit.partition.join(',') !== block.partition.join(',')
    ) {
      throw new RangeError('Choose a Green column with the same vector Jordan partition');
    }
    let result = table.values[index];
    if (domain.coveringSign === -1) {
      result = result.scale(point.lift);
    }
    return result;
  }
  return sum.mixedValue(column.mixed, column.selected, column.options);
}

/**
 * Compute the two ordered characters of Theorem 19.1 for every odd field.
 * The slot x² = −μ may have any partition with minimal 2-core. Supply
 * arbitrary matching partitions on all other exchanged pairs. The order
 * uses the pinned regular character and the two runners in (19.1).
 * @throws RangeError for an incompatible orbit, partition, embedding or field.
 * @example
 * const row = dominoSpinCharacter(5, {
 *   dimension: 5, multiplier: new Rational(0), blocks: [],
 *   exceptional: { phase: new Rational(1, 4), partition: [1, 1] },
 * });
 * row.quotient; // [[], [1]]
 */
export function dominoSpinCharacter(
  fieldSize: number | bigint,
  parameter: DominoSpinParameter,
): DominoSpinCharacter {
  return dominoRows(dominoDomain(fieldSize, parameter));
}

/** Assemble the Spin rows from the same marked domain as a half-spin pair. */
export function dominoRows(domain: DominoDomain): DominoSpinCharacter {
  const difference = fixedWeylDifference(domain);
  let ordinary: FaithfulSpinCharacter | undefined;
  function sum(): FaithfulSpinCharacter {
    return (ordinary ??= pairedOrdinary(domain));
  }
  return Object.freeze({
    ...difference.common,
    quotient: domain.quotient,
    get twists(): readonly DominoSpinTwist[] {
      return difference.twists;
    },
    get ordinary(): FaithfulSpinCharacter {
      return sum();
    },
    values(point: DominoSpinClass, column: DominoSpinColumn): readonly [Polynomial, Polynomial] {
      const vector = spinLift(point, domain.field.q, domain.dimension);
      return difference
        .traceAt(point, vector)
        .constituents(pairedSumValue(domain, sum(), vector, column));
    },
  });
}
