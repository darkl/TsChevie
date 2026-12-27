import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { finiteField } from '../../../FiniteField.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import type { EvenOrthogonalConnectedLabels } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import { markedRows } from '../orthogonal/OrthogonalPairedExpansion.js';
import { checkedSign, quadraticSigns, supported } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { spinLift, type SpinLift, type SpinLiftShape } from '../spin/SpinEvaluation.js';
import { spinConstituents, spinTrace } from '../spin/SpinTrace.js';
import { graphSpinCalibration } from './GraphSpinCalibration.js';
import { evenGraph } from './GraphSpinLocal.js';
import { graphOrdinary, graphRows } from './GraphSpinOrdinary.js';
import type {
  GraphSpinCharacter,
  GraphSpinEven,
  GraphSpinParameter,
  GraphSpinPoint,
  GraphSpinTrace,
  GraphSpinValues,
} from './GraphSpinTypes.js';
import { rootTwo } from '../elliptic/SpinCycleExpansion.js';
import { graphTransform, type GraphSpinWeight } from './GraphSpinWeights.js';

type Sums = readonly [Polynomial, Polynomial];

/** Resolve both SO restrictions in the marked order, including a cyclic component of order four. */
export function resolveGraph<T extends { readonly contribution: Polynomial }>(
  even: GraphSpinEven<T>,
  transported: GraphSpinEven<T>,
  matching?: Sign,
  cyclic: boolean = false,
): GraphSpinTrace<T> {
  const left = even.difference,
    right = transported.difference;
  let differences: Sums;
  const constituents = (sums: Sums): GraphSpinValues =>
    Object.freeze([
      spinConstituents(differences[0], sums[0]),
      spinConstituents(differences[1], sums[1]),
    ]);
  if (matching === undefined) {
    differences = Object.freeze([left, right]);
    let second = right;
    if (cyclic) {
      second = right.scale(CyclotomicNumber.rootOfUnity(4));
    }
    return Object.freeze({
      even,
      transported,
      differences,
      constituents,
      fourier: left.add(second),
    });
  }
  const norm = rootTwo.div(2);
  differences = Object.freeze([
    left.add(right.scale(matching)).scale(norm),
    left.add(right.scale(-matching)).scale(norm),
  ]);
  return Object.freeze({ even, transported, differences, constituents });
}

/** Pull back by h₀. Without odd chains the SO class stays fixed but its two Ω classes need a comparison of proper conjugators. */
export function graphPullback<
  P extends Pick<GraphSpinPoint, 'spinor' | 'conjugateSpinor'> & { pullbackSpinor?(): Sign },
  T extends { readonly contribution: Polynomial; readonly induction: Polynomial },
>(
  vector: SpinLift,
  point: P,
  even: GraphSpinEven<T>,
  evaluate: (vector: SpinLift, point: P) => GraphSpinEven<T>,
): GraphSpinEven<T> {
  const terms = graphPullbackTerms(vector, point, even.terms, (v, p) => evaluate(v, p).terms);
  if (terms === even.terms) {
    return even;
  }
  return spinTrace(even.fieldSize, 1, terms);
}

/** Transport each coefficient before combining determinant monomials. */
export function graphPullbackTerms<
  V extends SpinLiftShape,
  P extends Pick<GraphSpinPoint, 'spinor' | 'conjugateSpinor'> & { pullbackSpinor?(): Sign },
  T extends { readonly contribution: Polynomial; readonly induction: Polynomial },
>(
  vector: V,
  point: P,
  terms: readonly T[],
  evaluate: (vector: V, point: P) => readonly T[],
): readonly T[] {
  const { primary } = vector;
  if (!supported(primary, 1)) {
    return terms;
  }
  const odd = primary.find((b) => 'eigenvalue' in b && b.signs.length !== 0);
  if (odd === undefined) {
    if (terms.length === 0) {
      return terms;
    }
    const spinor = checkedSign(
      point.conjugateSpinor ?? point.pullbackSpinor?.(),
      'Spinor mark after nonsquare pullback',
    );
    if (spinor === point.spinor) {
      return terms;
    }
    return terms.map((t) =>
      Object.freeze({
        ...t,
        induction: t.induction.scale(-1),
        contribution: t.contribution.scale(-1),
      }),
    );
  }
  if ('eigenvalue' in odd && odd.signs[0] === 1) {
    return [];
  }
  const positive = primary.map((b) => {
    if ('eigenvalue' in b) {
      return Object.freeze({ ...b, signs: Object.freeze(b.signs.map(() => 1 as const)) });
    }
    return b;
  });
  const spinor = point.conjugateSpinor ?? point.spinor;
  return evaluate({ ...vector, primary: positive }, { ...point, primary: positive, spinor });
}

/**
 * Order the four Ω constituents in the pure square-multiplier graph series of split Spin(4r).
 * Use either dual Witt form, determined by the common symbol. On unequal rows
 * the first ordinary extension has ε=κ(2). On equal rows the first pair uses
 * the matching frames. Each pair is ordered by its signed difference.
 * @param fieldSize Odd prime power used for the transport and the regular Gauss phases.
 * @param parameter Common symbol and optional matching frame and expansion bound.
 * @example
 * const row = graphSpinCharacter(3, { symbol: [[2], [0]] });
 * const point = { primary: [{ eigenvalue: 1, partition: [7, 1], signs: [1, 1] }], spinor: 1 } as const;
 * row.trace(point).differences[0].evaluate(3).toBigInt(); // -3n
 */
export function graphSpinCharacter(
  fieldSize: number | bigint,
  parameter: GraphSpinParameter,
): GraphSpinCharacter {
  const field = finiteField(fieldSize, 0);
  if (field.characteristic === 2) {
    throw new RangeError('Choose an odd field');
  }
  const { q } = field;
  const symbol = new ClassicalSymbol(parameter.symbol);
  const { rank } = symbol;
  if (rank < 1 || symbol.defect % 2 !== 0) {
    throw new RangeError('Choose a positive rank and an even defect');
  }
  const limit = enumerationBudget(parameter.maximumTerms ?? 100000, 'maximumTerms');
  const delta = ((-1) ** (symbol.defect / 2)) as Sign;
  const { minus } = quadraticSigns(q);
  const centralSign = (delta * minus ** rank) as Sign;
  const transform = graphTransform(symbol, delta, minus, limit);
  const { degenerate } = markedRows(symbol.rows);
  if (!degenerate && parameter.matching !== undefined) {
    throw new RangeError('Only equal rows have a relative fork matching');
  }
  const matching = checkedSign(parameter.matching ?? 1, 'Relative matching');
  let rows: GraphSpinCharacter['ordinary'] | undefined;
  function ordinary(): GraphSpinCharacter['ordinary'] {
    return (rows ??= graphRows(q, symbol, delta, matching));
  }
  function vector(point: GraphSpinPoint): SpinLift {
    checkedSign(point.spinor, 'Transporter spinor sign');
    return spinLift({ ...point, lift: point.lift ?? 1 }, q, 4 * rank);
  }
  function evaluate(projection: SpinLift, point: GraphSpinPoint): GraphSpinEven {
    return evenGraph(
      q,
      transform,
      projection,
      point,
      limit,
      (d, sign) => graphSpinCalibration(q, d, sign, limit).sign,
    );
  }
  function trace(projection: SpinLift, point: GraphSpinPoint): GraphSpinTrace {
    const even = evaluate(projection, point);
    const transported = graphPullback(projection, point, even, evaluate);
    if (degenerate) {
      return resolveGraph(even, transported, matching);
    }
    return resolveGraph(even, transported);
  }
  function sums(projection: SpinLift, column: EvenOrthogonalConnectedLabels): Sums {
    const [first, second] = graphOrdinary(q, projection, column, ordinary(), limit);
    return Object.freeze([first, second]);
  }
  const common = {
    fieldSize: q,
    symbol,
    rank,
    delta,
    centralSign,
    weight: transform.weight,
    get weights(): readonly GraphSpinWeight[] {
      return transform.weights;
    },
    get ordinary(): GraphSpinCharacter['ordinary'] {
      return ordinary();
    },
    even(point: GraphSpinPoint): GraphSpinEven {
      return evaluate(vector(point), point);
    },
    trace(point: GraphSpinPoint): GraphSpinTrace {
      return trace(vector(point), point);
    },
    sums(point: GraphSpinPoint, column: EvenOrthogonalConnectedLabels): Sums {
      return sums(vector(point), column);
    },
    values(point: GraphSpinPoint, column: EvenOrthogonalConnectedLabels): GraphSpinValues {
      const projection = vector(point);
      return trace(projection, point).constituents(sums(projection, column));
    },
  };
  // Define the discriminant on the common object without materializing
  // the lazy signed expansion or the two ordinary SO parameters.
  if (degenerate) {
    return Object.freeze(Object.assign(common, { kind: 'forks' as const, matchingSign: matching }));
  }
  return Object.freeze(
    Object.assign(common, { kind: 'ordered' as const, sigma: Object.freeze([1, -1] as const) }),
  );
}
