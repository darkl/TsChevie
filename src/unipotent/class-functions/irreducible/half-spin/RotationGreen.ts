import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import {
  integerPartitions,
  partitionCentralizer,
} from '../../../classical/characters/SymmetricCharacters.js';
import { typeAGreenValue } from '../../../type-a/TypeAGreenValues.js';
import {
  orthogonalBlockChoices,
  type OrthogonalBlockChoice,
} from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import {
  orthogonalGreenRow,
  orthogonalUnipotentOrder,
} from '../../symbolic/orthogonal/OrthogonalBlockGreen.js';
import { orthogonalInductionSign } from '../orthogonal/OrthogonalCharacterTori.js';
import { spinReturnMultiplicity } from '../spin/SpinPairCentralizer.js';
import type { Sign } from '../signed/SignedSpinTypes.js';

type Partition = readonly number[];

/** One reciprocal orbit of multiplicity-plane rotations, in the oriented frame. */
export interface RotationBlock {
  /** Exponent of the eighth root on a single coordinate for dual phase 1/4. */
  readonly exponent: number;
  readonly fixed?: Sign;
  readonly chains: number[];
}

const columns = new Map<string, OrthogonalBlockChoice>();

// On a fixed space each chain occurs twice, its plane of type γ.
// The extremal order (q−γ)^a selects a unique rational SO column.
function fixedColumn(chains: Partition, gamma: Sign): OrthogonalBlockChoice {
  const key = gamma + ':' + chains.join(',');
  const cached = columns.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const rank = chains.reduce((s, x) => s + x, 0);
  const a = chains.length;
  let form: 'split' | 'nonsplit' = 'split';
  if (gamma === -1 && a % 2 === 1) {
    form = 'nonsplit';
  }
  const shape = chains.flatMap((n) => [n, n]).join(',');
  const dimension = chains.reduce((s, n, i) => s + (4 * i + 2) * n - 1, 0);
  const order = q
    .sub(gamma)
    .pow(a)
    .shift(dimension - a)
    .mul(2n ** BigInt(a - 1));
  const choices = orthogonalBlockChoices(rank, form).filter(
    (b) => b.orbit.partition.join(',') === shape && orthogonalUnipotentOrder(b).equals(order),
  );
  if (choices.length !== 1) {
    throw new Error('Expected one rational column with the prescribed multiplicity planes');
  }
  columns.set(key, choices[0]);
  return choices[0];
}

function localGreen(block: RotationBlock, cycles: Partition, gamma: Sign): LaurentPolynomial {
  if (block.fixed === undefined) {
    return typeAGreenValue({ partition: block.chains, degree: 1, frobenius: gamma }, cycles);
  }
  const column = fixedColumn(block.chains, gamma);
  if (column.identity) {
    return q.pow(0);
  }
  const row = orthogonalGreenRow(
    column,
    cycles.map((length) => ({ length, sign: gamma })),
    0,
  );
  return row(column.greenColumns[0]);
}

interface Selection {
  readonly block: RotationBlock;
  readonly cycles: Partition;
}

const roots = Array.from({ length: 8 }, (_, i) => CyclotomicNumber.rootOfUnity(8, i));

// Free cycles have two directions. A fixed space absorbs the
// determinant constraint. With both fixed spaces there are two
// covering points, with relative weight ω.
function phases(blocks: readonly Selection[], parity: number, omega: Sign): CyclotomicNumber {
  let even = CyclotomicNumber.of(1),
    odd = CyclotomicNumber.of(0);
  let positive = false,
    negative = false;
  for (const { block, cycles } of blocks) {
    for (const length of cycles) {
      const power = (length * block.exponent) % 8;
      const a = roots[power];
      if (block.fixed !== undefined) {
        positive ||= block.fixed === 1;
        negative ||= block.fixed === -1;
        even = even.mul(a);
        odd = odd.mul(a);
      } else {
        const b = roots[(8 - power) % 8];
        const next = even.mul(a).add(odd.mul(b));
        odd = odd.mul(a).add(even.mul(b));
        even = next;
      }
    }
  }
  if (positive && negative) {
    return even.add(odd).mul(1 + omega);
  }
  if (positive) {
    return even.add(odd);
  }
  if (parity % 2 !== 0) {
    [even, odd] = [odd, even];
  }
  if (negative) {
    return even.add(odd.mul(omega));
  }
  return even;
}

/** Evaluate the ordinary pair sum at a rotation times the doubled staircase unipotent.
 * Only odd cycles remain at a 2-core. Distributing them by primary replaces 1/z
 * by the product of the individual symmetric centralizer reciprocals. */
export function rotationGreen(
  field: bigint | undefined,
  partition: Partition,
  gamma: Sign,
  omega: Sign,
): (blocks: readonly RotationBlock[], parity: number) => Polynomial {
  const cache = new Map<string, LaurentPolynomial>();
  const characters = new Map<string, bigint>();
  const rank = partition.reduce((n, d) => n + d, 0);
  const scalar = BigInt(
    orthogonalInductionSign({ rank, form: 'split' }, [{ sign: gamma, partition }]),
  );

  function value({ block, cycles }: Selection): LaurentPolynomial {
    const key = JSON.stringify([block.fixed !== undefined, block.chains, cycles]);
    let result = cache.get(key);
    if (result === undefined) {
      result = localGreen(block, cycles, gamma);
      if (field !== undefined) {
        result = q.pow(0).mul(result.evaluate(field).toBigInt());
      }
      cache.set(key, result);
    }
    return result;
  }
  return (blocks, parity) => {
    const selections: Selection[] = [];
    let sum = new Polynomial([]);
    function visit(i: number, denominator: bigint): void {
      if (i === blocks.length) {
        const cycle = selections.flatMap((s) => s.cycles).sort((a, b) => b - a);
        const key = cycle.join(',');
        let chi = characters.get(key);
        if (chi === undefined) {
          chi = spinReturnMultiplicity(gamma, cycle, partition);
          characters.set(key, chi);
        }
        if (chi === 0n) {
          return;
        }
        const theta = phases(selections, parity, omega);
        if (theta.isZero) {
          return;
        }
        let product = q.pow(0).mul(chi * scalar);
        for (const selection of selections) {
          product = product.mul(value(selection));
        }
        sum = sum.add(Polynomial.of(product).scale(theta.mul(new Rational(1, denominator))));
        return;
      }
      const block = blocks[i];
      const size = block.chains.reduce((s, x) => s + x, 0);
      for (const cycles of integerPartitions(size)) {
        if (cycles.every((x) => x % 2 === 1)) {
          selections.push({ block, cycles });
          visit(i + 1, denominator * partitionCentralizer(cycles));
          selections.pop();
        }
      }
    }
    visit(0, 1n);
    return sum;
  };
}
