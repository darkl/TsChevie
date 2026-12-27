import type { OddE8Prime } from './odd/Fields.js';
import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber as Cyc } from '../../../../algebra/CyclotomicNumber.js';
import { q, ZERO, type LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type {
  RationalLaurentPolynomial as Fraction,
  ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import { f4CharacterData } from '../../../exceptional/F4Characters.js';
import { rationalValue } from '../../../green/factorization/GreenPolynomials.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { springerGreenBlock } from '../../../green/SpringerGreen.js';
import { components } from './Fourier.js';
import {
  marks,
  componentTrace,
  springerMarks,
  relativeTrace,
  relativeSystems,
  type E8Mark,
  type Point,
} from './Marks.js';
import { reflectionData } from './Reflection.js';

/** A power of two with the indicated residue. The quintic return is
 * specified independently when choosing semisimple coordinates. */
export interface EvenE8Field {
  readonly qMod3: 1 | 2;
}
/** Green functions and unipotent rows in CHEVIE order, indexed from zero. */
export interface EvenE8Green {
  readonly marks: readonly E8Mark[];
  readonly torusOrders: readonly Poly[];
  readonly green: readonly (readonly ValuePolynomial[])[];
  readonly classSizes: readonly Fraction[];
  /** Multiplicities of ordinary rows in torus induction. */
  readonly traces: readonly (readonly number[])[];
  /** Almost characters on unipotents, with the actual component marks. */
  readonly almost: readonly (readonly Value[])[];
  /** Ordinary unipotent characters, including nonprincipal terms. */
  readonly values: readonly (readonly Value[])[];
}

function principal(delta: number, p: 2 | OddE8Prime) {
  const { marks, principalDimensions } = springerMarks(p);
  const weyl = reflectionData();
  const block = springerGreenBlock({
    rank: 8,
    positiveRoots: 120,
    relativeRank: 8,
    relativePositiveRoots: 120,
    weyl,
    dimensions: principalDimensions,
  });
  function expand(r: readonly ValuePolynomial[], m: Point) {
    if (m.slots.length === 1) {
      return r[m.trivial];
    }
    return polynomialCombination(
      m.slots.map((slot) => [r[slot - 1], componentTrace(m, slot, delta)]),
    );
  }
  const green = Object.freeze(
    block.green.map((r) => Object.freeze(marks.map((m) => expand(r, m)))),
  );
  const classSizes = Object.freeze(
    marks.map((m) =>
      rationalValue(polynomialCombination([[expand(block.Y[m.trivial], m), m.weight]])),
    ),
  );
  const almost = block.X.map((r) => marks.map((m) => Value.of(expand(r, m))));
  return { marks, green, classSizes, almost, torusOrders: weyl.torusOrders };
}

// Slots in Alvis–Carter order. The common arm sign on the induction
// columns cancels in the local IC pairing.
export const d4Slots = [
  117, 119, 118, 120, 126, 123, 125, 124, 131, 139, 141, 140, 138, 132, 133, 121, 128, 130, 129,
  127, 135, 136, 134, 137, 122,
];

function relative() {
  const weyl = f4CharacterData();
  const dimensions = relativeSystems.map(([n]) => marks.find((m) => m.name === n)!.dimension);
  const block = springerGreenBlock({
    rank: 8,
    positiveRoots: 120,
    relativeRank: 4,
    relativePositiveRoots: 24,
    weyl,
    dimensions,
  });
  const result = new Map<number, Value[]>();
  for (const [i, row] of block.X.entries()) {
    const values = marks.map((m) => {
      const terms: [ValuePolynomial, number][] = [];
      for (const [j, [n, system]] of relativeSystems.entries()) {
        if (n === m.name) {
          terms.push([row[j], relativeTrace(n, system, m.offset)]);
        }
      }
      if (terms.length === 0) {
        return new Value([]);
      }
      return Value.of(polynomialCombination(terms)).shift(2);
    });
    result.set(d4Slots[i], values);
  }
  // The two A₁ series share the intersection complex. The regular
  // system has eigenvalue i on 115 and −i on 113.
  const pair = springerGreenBlock({
    rank: 8,
    positiveRoots: 120,
    relativeRank: 1,
    relativePositiveRoots: 1,
    weyl: {
      order: 2n,
      classSizes: [1n, 1n],
      characters: [
        [1n, 1n],
        [1n, -1n],
      ],
      gradedRegular: [q.add(1), q.sub(1)],
    },
    dimensions: [0, 4],
  });
  for (const [j, slot] of [115, 113].entries()) {
    for (const [i, row] of pair.X.entries()) {
      result.set(
        slot + i,
        marks.map((m) => {
          const k = ['E8', 'E7'].indexOf(m.name);
          if (k < 0) {
            return new Value([]);
          }
          return Value.of(row[k])
            .shift(3.5)
            .scale(Cyc.rootOfUnity(4, (-1) ** j * m.offset));
        }),
      );
    }
  }
  return result;
}
const cuspidal: readonly [number, string, (j: number) => Cyc][] = [
  [165, '2A4', (j) => Cyc.of([1, -1, 1, 1, -1, -1, 1][j])],
  [154, 'E7(a2)+A1', (j) => Cyc.of([1, -1, -1, 1, 1, -1][j])],
  [164, 'E8(a1)', (j) => Cyc.rootOfUnity(4, j)],
  [157, 'E8(a1)', (j) => Cyc.rootOfUnity(4, -j)],
  [166, 'D8(a1)', (j) => Cyc.of([1, -1, 1, -1, 1][j])],
];

/** Common ordinary Fourier transform of the principal and extra local systems. */
export function buildGreen(
  delta: number,
  p: 2 | OddE8Prime,
  complete: (almost: Value[][], points: readonly Point[]) => void,
): EvenE8Green {
  const { marks, green, classSizes, almost, torusOrders } = principal(delta, p);
  while (almost.length < 166) {
    almost.push(marks.map(() => Value.of(ZERO)));
  }
  complete(almost, marks);
  const weyl = reflectionData();
  const columns = almost.map((_, j) => components(j));
  const traces = torusOrders.map((_, k) =>
    Object.freeze(
      columns.map((column) => {
        let s = new Rational(0);
        for (const { index, weight } of column) {
          if (index < 112) {
            s = s.add(weight.toRational().mul(weyl.characters[index][k]));
          }
        }
        return Number(s.toBigInt());
      }),
    ),
  );
  const values = columns.map((column) =>
    Object.freeze(
      marks.map((_, k) => {
        let v = new Value([]);
        for (const { index, weight } of column) {
          if (!almost[index][k].isZero) {
            v = v.add(almost[index][k].scale(weight));
          }
        }
        return v;
      }),
    ),
  );
  return Object.freeze({
    green,
    classSizes,
    torusOrders,
    marks,
    almost: Object.freeze(almost.map((r) => Object.freeze(r))),
    traces: Object.freeze(traces),
    values: Object.freeze(values),
  });
}
function evenSystems(almost: Value[][]) {
  for (const [slot, values] of relative()) {
    almost[slot - 1] = values;
  }
  for (const [slot, name, trace] of cuspidal) {
    almost[slot - 1] = marks.map((m) => {
      if (name !== m.name) {
        return new Value([]);
      }
      return new Value([trace(m.offset)], m.dimension + 4);
    });
  }
}
const cache = new Map<number, EvenE8Green>();
/**
 * Compute the marked unipotent values of E₈ over q = 2^f.
 * The sign system on D₈(a₃) depends on q modulo three.
 * @example evenE8Green({qMod3:2}).values[67][0].evaluate(2).toBigInt(); // 545925250n
 */
export function evenE8Green({ qMod3 }: EvenE8Field): EvenE8Green {
  if (qMod3 !== 1 && qMod3 !== 2) {
    throw new RangeError('Expected a nonzero residue modulo three');
  }
  let result = cache.get(qMod3);
  if (result === undefined) {
    result = buildGreen(3 - 2 * qMod3, 2, evenSystems);
    cache.set(qMod3, result);
  }
  return result;
}
