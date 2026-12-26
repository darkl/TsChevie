import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { bipartitions, type Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { signedCycleCentralizer } from '../../../classical/characters/SignedCharacters.js';
import { symbolBipartition } from '../../../levi/shared/ClassicalLeviCharacters.js';
import { expansion, regularComparison } from '../elliptic/SpinCycleExpansion.js';
import { exteriorEntry } from '../graph/GraphSpinWeights.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { initialRank, mixedSeed, type MixedSeries } from './MixedSpinOrder.js';
import type { MixedSpinWord } from './MixedSpinTypes.js';

interface AxisEntry {
  readonly cycles: Bipartition;
  readonly coefficient: CyclotomicNumber;
  readonly seedSign: Sign;
}

// Use the all-positive singletons as w*. On the D axis from zero
// and negative final sign, change one singleton to negative. The
// parity of the negative returns is then fixed on the entire coset.
function axis(order: MixedSeries, quadratic: boolean): (cycles: Bipartition, size: number) => Sign {
  const { big } = mixedSeed(order, order.firstIndex);
  let exponent = big.index;
  if (quadratic) {
    if (big.space.eigenvalue === -1) {
      exponent++;
    }
    if (order.firstIndex === 0) {
      exponent = 0;
    }
  }
  return (cycles, size) =>
    (regularComparison(order.minus, cycles, size) * (-1) ** (exponent * cycles[1].length)) as Sign;
}

function* fixedFactor(order: MixedSeries, d: number): Generator<AxisEntry, void, undefined> {
  const { symbol, delta, odd, domain } = order;
  const size = symbol.rank - initialRank(d);
  const scale = axis(order, true);
  if (order.fixedDefect) {
    for (const { cycles, coefficient } of expansion(
      order.sector?.ordered ?? symbolBipartition(symbol),
      size,
      domain.maximumTerms,
    )) {
      yield {
        cycles,
        seedSign: delta,
        coefficient: CyclotomicNumber.of(coefficient).mul(scale(cycles, size)),
      };
    }
    return;
  }
  for (const cycles of bipartitions(size)) {
    let seedSign: Sign = 1;
    if (!odd) {
      seedSign = (delta * (-1) ** cycles[1].length) as Sign;
      if (d === 0 && seedSign === -1) {
        continue;
      }
    }
    const entry = exteriorEntry(symbol, d, cycles, !odd && order.oddSlot);
    if (!entry.isZero) {
      const coefficient = entry.mul(scale(cycles, size)).div(signedCycleCentralizer(cycles));
      yield { cycles, seedSign, coefficient };
    }
  }
}

/** Enumerate the starting lines at fixed quotient, respecting the component action. */
export function* mixedIndices(order: MixedSeries): Generator<number, void, undefined> {
  let step = 4;
  if (order.odd) {
    step = 2;
  }
  for (let d = order.firstIndex; initialRank(d) <= order.symbol.rank; d += step) {
    yield d;
    if (order.fixedDefect) {
      return;
    }
  }
}

/** Tensor the two calibrated axes before assigning either colour to a primary. */
export function mixedExpansion(order: MixedSeries): (index: number) => readonly MixedSpinWord[] {
  const {
    quotient,
    relativeRank,
    domain: { maximumTerms },
  } = order;
  const scale = axis(order, false);
  const x = expansion(quotient, relativeRank, maximumTerms);
  const cache = new Map<number, readonly MixedSpinWord[]>();
  return (index) => {
    const prior = cache.get(index);
    if (prior !== undefined) {
      return prior;
    }
    const terms: MixedSpinWord[] = [];
    for (const first of fixedFactor(order, index)) {
      for (const second of x) {
        if (terms.length >= maximumTerms) {
          throw new RangeError('Mixed signed expansion exceeds maximumTerms');
        }
        const coefficient = first.coefficient
          .mul(second.coefficient)
          .mul(scale(second.cycles, relativeRank));
        terms.push(
          Object.freeze({
            index,
            seedSign: first.seedSign,
            c: first.cycles,
            x: second.cycles,
            coefficient,
          }),
        );
      }
    }
    const result = Object.freeze(terms);
    cache.set(index, result);
    return result;
  };
}
