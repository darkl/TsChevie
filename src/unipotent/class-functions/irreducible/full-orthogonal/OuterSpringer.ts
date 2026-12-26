import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { outerGreenValue } from './OuterPrincipalGreen.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import {
  bipartitions,
  type Bipartition,
  type SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import { springerSymbols } from '../../../classical/springer/ClassicalSpringer.js';
import { classicalClassParameter } from '../../../classical/springer/ClassicalClassParameters.js';
import { orthogonalCharacterDomain } from '../orthogonal/OrthogonalCharacterDomain.js';
import { outerUnipotentFixed } from './OuterClasses.js';
import type { EvenFieldOrthogonalOuterClass } from './OuterTypes.js';
import {
  outerComponentBits,
  outerComponentBlocks,
  outerFixedComponent,
  outerFixedParameter,
  outerFixedSummands,
  outerGeometricKey,
  outerRationalFixed,
} from './OuterClassMarks.js';

/** One geometric outer unipotent support in the natural orthogonal frame. */
export interface EvenOrthogonalOuterSpringerClass {
  /** Intrinsic partition/epsilon label, without external table numbering. */
  readonly name: string;
  /** Natural Jordan blocks in decreasing order. */
  readonly partition: readonly number[];
  /** Distinct even part sizes whose epsilon is zero. */
  readonly epsilonZeroParts: readonly number[];
  /** Distinguished 4X^0 symbol for the constant local system. */
  readonly symbol: SymbolRows;
  /** Borel-fiber dimension calculated from the distinguished symbol. */
  readonly dimBu: number;
  /** Ordered Jordan-size clusters in the full-centralizer generator presentation. */
  readonly componentBlocks: readonly (readonly number[])[];
  /** Corresponding ordered proper intervals in the distinguished symbol. */
  readonly componentIntervals: readonly (readonly number[])[];
  /** Pairs [i,last] generating the even-sum subgroup of the full component group. */
  readonly componentGenerators: readonly (readonly [number, number])[];
  /** Order of the connected-SO centralizer component group. */
  readonly componentGroupOrder: number;
  /** Binary character table, with characters and elements in lexicographic bit order. */
  readonly componentCharacters: readonly (readonly bigint[])[];
}

/** One odd-defect Springer series for the outer Green functions. */
export interface EvenOrthogonalOuterSpringerSeries {
  /** Positive odd symbol defect d. */
  readonly defect: number;
  /** Cuspidal support partition (4d-2,4d-6,...,2). */
  readonly cuspidalPartition: readonly number[];
  /** Relative Weyl type, including B0 as the trivial group. */
  readonly relativeType: 'B';
  /** Relative Weyl rank n-d^2. */
  readonly relativeRank: number;
  /** Ordered bipartition labels of the relative Weyl characters. */
  readonly parameters: readonly Bipartition[];
  /** Pairs [geometric class, component character], parallel to parameters. */
  readonly localSystems: readonly (readonly [number, number])[];
}

/** A rational outer unipotent label with an actual orthogonal-sum representative. */
export interface EvenOrthogonalOuterRationalClass {
  /** Position in the complete rational-class list. */
  readonly index: number;
  /** Index in geometricClasses. */
  readonly geometricClass: number;
  /** Lexicographic binary component index on this support. */
  readonly componentClass: number;
  /** Coordinates after translation to the ordered even-sum generators in the split frame. */
  readonly componentCoordinates: readonly boolean[];
  /** Representative in the actual Witt form, accepted by the raw torus and ordinary evaluators. */
  readonly parameter: EvenFieldOrthogonalOuterClass;
}

interface SeriesAssembly {
  readonly defect: number;
  readonly relativeRank: number;
  readonly parameters: readonly Bipartition[];
  readonly indices: ReadonlyMap<string, number>;
  readonly localSystems: ([number, number] | undefined)[];
}

function componentTable(length: number): readonly (readonly bigint[])[] {
  const flags = Array.from({ length: 2 ** length }, (_, i) => outerComponentBits(i, length));
  return Object.freeze(
    flags.map((character) =>
      Object.freeze(
        flags.map((element) =>
          element.reduce((sign, bit, i) => (bit && character[i] ? -sign : sign), 1n),
        ),
      ),
    ),
  );
}

/**
 * Classes, rational component marks and Springer labels for the characteristic-two
 * outer component of either form of O(2n). Uses Lusztig II, 12.8–13.11 and the rational
 * orthogonal blocks of Gonshaw–Liebeck–O'Brien, 3.1–3.2. The Green values
 * use the disconnected Frobenius comparison in every odd defect. The
 * ordinary coefficients are available from `evenOrthogonalOuterExtensionData`.
 */
export class EvenOrthogonalOuterSpringerData {
  /** Native SO vector datum of the identity component. */
  readonly group: RootDatum;
  /** Supplied Frobenius coset, including the nonsplit vector form. */
  readonly coset?: RootDatumCoset;
  /** Actual Witt form of every representative in rationalClasses. */
  readonly form: 'split' | 'nonsplit';
  /** The characteristic for every field specialization of these labels. */
  readonly characteristic = 2 as const;
  /** Geometric supports with full binary component-character data. */
  readonly geometricClasses: readonly EvenOrthogonalOuterSpringerClass[];
  /** All positive-odd-defect Springer series, in increasing defect. */
  readonly springerSeries: readonly EvenOrthogonalOuterSpringerSeries[];
  /** Rational classes, with the component index varying fastest. */
  readonly rationalClasses: readonly EvenOrthogonalOuterRationalClass[];
  readonly #rank: number;
  readonly #supports = new Map<string, number>();
  readonly #starts: number[] = [];

  /**
   * Construct structural outer data without choosing q.
   * @param input Split or nonsplit SO vector datum.
   * @throws RangeError for an incompatible lattice or Frobenius.
   */
  constructor(input: RootDatum | RootDatumCoset) {
    const domain = orthogonalCharacterDomain(input, { kind: 'even-orthogonal' });
    this.form = domain.form;
    if (domain.coset !== undefined) {
      this.coset = domain.coset;
    }
    this.group = domain.group;
    this.#rank = domain.rank;
    const n = domain.rank;
    const series = new Map<number, SeriesAssembly>();
    const classes = springerSymbols('outer-D', n - 1, 2).map((all, c) => {
      const p = classicalClassParameter(all[0].symbol, 'D', 2);
      const epsilonZeroParts = Object.freeze([...new Set(p.epsilonZeroParts)]);
      const parameter = { partition: p.partition, epsilonZeroParts };
      const blocks = outerComponentBlocks(parameter);
      const intervals = all[0].componentIntervals;
      const order = 2 ** (blocks.length - 1);
      if (
        !Number.isSafeInteger(order) ||
        intervals.length !== blocks.length ||
        all.length !== order
      ) {
        throw new Error('Incomplete outer component-group correspondence');
      }
      const trivial = all.find((ls) => ls.Au.every((bit) => !bit));
      if (!trivial) {
        throw new Error('Missing constant outer local system');
      }
      this.#supports.set(outerGeometricKey(parameter), c);
      for (const ls of all) {
        const d = ls.symbol[0].length - ls.symbol[1].length;
        const relativeRank = n - d * d;
        let ss = series.get(d);
        if (ss === undefined) {
          const parameters = bipartitions(relativeRank);
          ss = {
            defect: d,
            relativeRank,
            parameters,
            indices: new Map(parameters.map((pair, i) => [JSON.stringify(pair), i])),
            localSystems: Array.from({ length: parameters.length }, () => undefined),
          };
          series.set(d, ss);
        }
        const i = ss.indices.get(JSON.stringify(ls.sp));
        if (i === undefined || ss.localSystems[i] !== undefined) {
          throw new Error('Invalid outer Springer parameter');
        }
        const character = ls.Au.reduce((value, bit) => 2 * value + Number(bit), 0);
        ss.localSystems[i] = [c, character];
      }
      return Object.freeze({
        ...parameter,
        name: p.name,
        symbol: trivial.symbol,
        dimBu: trivial.dimBu,
        componentBlocks: blocks,
        componentIntervals: intervals,
        componentGenerators: Object.freeze(
          Array.from({ length: blocks.length - 1 }, (_, i) =>
            Object.freeze([i, blocks.length - 1] as const),
          ),
        ),
        componentGroupOrder: order,
        componentCharacters: componentTable(blocks.length - 1),
      });
    });
    this.geometricClasses = Object.freeze(classes);
    this.springerSeries = Object.freeze(
      [...series.values()]
        .sort((a, b) => a.defect - b.defect)
        .map((ss) =>
          Object.freeze({
            defect: ss.defect,
            relativeType: 'B' as const,
            relativeRank: ss.relativeRank,
            parameters: ss.parameters,
            cuspidalPartition: Object.freeze(
              Array.from({ length: ss.defect }, (_, i) => 4 * (ss.defect - i) - 2),
            ),
            localSystems: Object.freeze(
              ss.localSystems.map((pair) => {
                if (pair === undefined) {
                  throw new Error('Incomplete outer Springer series');
                }
                return Object.freeze(pair);
              }),
            ),
          }),
        ),
    );
    const rational: EvenOrthogonalOuterRationalClass[] = [];
    for (const [geometricClass, c] of classes.entries()) {
      this.#starts.push(rational.length);
      for (let componentClass = 0; componentClass < c.componentGroupOrder; componentClass++) {
        const coordinates = outerComponentBits(componentClass, c.componentBlocks.length - 1);
        rational.push(
          Object.freeze({
            index: rational.length,
            geometricClass,
            componentClass,
            componentCoordinates: coordinates,
            parameter: Object.freeze({
              kind: 'even-field' as const,
              cycles: Object.freeze([]),
              fixed: outerRationalFixed(c, c.componentBlocks, coordinates, this.form),
            }),
          }),
        );
      }
    }
    this.rationalClasses = Object.freeze(rational);
    Object.freeze(this);
  }

  /**
   * Evaluate a raw twisted torus Green function on a supplied outer unipotent class.
   * Uses the principal series in every rank and at every even field size, with
   * the input torus extension equal to +1 on a symmetry. An ordinary character
   * extension can require a further sign, as applied by the ordinary evaluator.
   * @param torus Positive and negative cycle lengths, with total n-1.
   * @param parameter Rational orthogonal summands or regular/reflection shorthand.
   * @param maximumTerms Bound on the number of entries of the principal matrix, default 100,000.
   * @returns An exact polynomial in q in the catalog's ordered component frame.
   * @throws RangeError for an invalid torus, incompatible class or resource budget.
   * @example evenOrthogonalOuterSpringerData(rootdatum('so', 4)).greenValue([[1], []], { kind: 'even-field', cycles: [], fixed: 'regular' }).toString(); // '1'
   */
  greenValue(
    torus: Bipartition,
    parameter: EvenFieldOrthogonalOuterClass,
    maximumTerms: number = 100_000,
  ): ValuePolynomial {
    return this.generalizedGreenValue(1, torus, parameter, maximumTerms);
  }

  /**
   * Evaluate the unit-normalized relative Green trace Q_(d,w) at a marked unipotent.
   * Both Witt forms use the same split component frame after translation.
   * At d=1 this is `greenValue`. At n=d² the torus is [[], []].
   * @param defect Positive odd d with d² at most n.
   * @param torus Positive and negative cycle lists of total size n−d².
   * @param parameter Rational orthogonal summands or a reflection or regular shorthand.
   * @param maximumTerms Maximum number of entries in the relative Green matrix.
   * @throws RangeError for invalid series, torus, rational class or budget.
   * @example
   * const data = evenOrthogonalOuterSpringerData(rootdatum('so', 20));
   * const point = {kind: 'even-field', cycles: [], fixed: 'regular'} as const;
   * data.generalizedGreenValue(3, [[], [1]], point).isZero; // true
   */
  generalizedGreenValue(
    defect: number,
    torus: Bipartition,
    parameter: EvenFieldOrthogonalOuterClass,
    maximumTerms: number = 100_000,
  ): ValuePolynomial {
    return outerGreenValue(this, defect, torus, this.classInfo(parameter), maximumTerms);
  }

  /**
   * Resolve an existing orthogonal-sum input to its rational Springer label.
   * @param parameter An outer unipotent sum, including regular/reflection shorthands.
   * @returns The catalog representative of the same rational class.
   * @throws RangeError for nonunipotent inputs, another Witt form or even Dickson parity.
   */
  classInfo(parameter: EvenFieldOrthogonalOuterClass): EvenOrthogonalOuterRationalClass {
    const primary = outerUnipotentFixed(parameter, this.#rank, this.form);
    const fixed = outerFixedSummands(primary, this.#rank, this.form);
    const geometricClass = this.#supports.get(outerGeometricKey(outerFixedParameter(fixed)));
    if (geometricClass === undefined) {
      throw new Error('Missing outer geometric class');
    }
    const c = this.geometricClasses[geometricClass];
    const component = outerFixedComponent(fixed, c.componentBlocks, this.form);
    return this.rationalClasses[this.#starts[geometricClass] + component];
  }
}

const cache = new WeakMap<RootDatum | RootDatumCoset, EvenOrthogonalOuterSpringerData>();

/**
 * Inspect characteristic-two outer classes and generalized Springer labels in any rank.
 * @param input Either even SO vector form. For the plane use GL₁ or U₁.
 * @returns Cached immutable class and Springer data with all odd-defect Green series.
 * @example
 * const data = evenOrthogonalOuterSpringerData(rootdatum('so', 10));
 * data.rationalClasses.length; // 20
 */
export function evenOrthogonalOuterSpringerData(
  input: RootDatum | RootDatumCoset,
): EvenOrthogonalOuterSpringerData {
  let result = cache.get(input);
  if (result === undefined) {
    result = new EvenOrthogonalOuterSpringerData(input);
    cache.set(input, result);
  }
  return result;
}
