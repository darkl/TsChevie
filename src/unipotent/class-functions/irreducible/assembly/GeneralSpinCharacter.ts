import { spinCentre, type SpinCentralCharacter } from '../spin-central/SpinCentre.js';
import {
  vectorCentralConditions,
  faithfulCentralConditions,
  resolveCentre,
} from '../spin-central/SpinConditions.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational, integer, safeNumber } from '../../../../algebra/Rational.js';
import {
  enumerationBudget,
  moduloOne,
} from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { finiteField, type FiniteField } from '../../../FiniteField.js';
import {
  ClassicalSymbol,
  type SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import type { EvenOrthogonalConnectedLabels } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import { graphOrdinary } from '../graph/GraphSpinOrdinary.js';
import { ordinaryReturn } from '../ordinary-return/OrthogonalReturnSum.js';
import { leadingRow } from '../ordinary-return/ReturnSources.js';
import {
  normalizedOrthogonalCharacter,
  orthogonalCharacterDomain,
  orthogonalCoreGroup,
} from '../orthogonal/OrthogonalCharacterDomain.js';
import { orthogonalInductionSign } from '../orthogonal/OrthogonalCharacterTori.js';
import type { OrthogonalJordanCharacter } from '../orthogonal/OrthogonalCharacterTypes.js';
import { ordinaryQuadraticReturn } from '../quadratic/QuadraticSpinSum.js';
import { checkedSign, quadraticSigns, signedVectorClass } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinClass } from '../signed/SignedSpinTypes.js';
import type { SpinLift } from '../spin/SpinEvaluation.js';
import { spinConstituents } from '../spin/SpinTrace.js';
import {
  faithfulMultiplier,
  spinSlots,
  vectorNegation,
  type GeneralSpinFactor,
} from './SpinSlots.js';

type Form = 'split' | 'nonsplit';
interface Common {
  /** Additional power of the Clifford norm character. */
  readonly twist?: bigint | number;
  /** Bound on terms and local intersections. */
  readonly maximumTerms?: number;
}

/** A vector label with norm twist, or a nonsquare dual similitude with its actual returns. */
export type GeneralSpinParameter = Common &
  (
    | {
        readonly kind: 'vector';
        readonly dimension: number;
        readonly form?: Form;
        readonly row: OrthogonalJordanCharacter;
        /** Residues in the order of the type A factors of row. */
        readonly character?: readonly (number | bigint)[];
      }
    | {
        readonly kind: 'faithful';
        /** Nonsquare multiplier in turns on the dual lift. */
        readonly multiplier: Rational;
        /** Symbol on the quadratic return. Use [[0],[]] in B or [[],[]] in D when absent. */
        readonly symbol: SymbolRows;
        /** All linear or unitary factors including x, one entry per actual return. */
        readonly factors: readonly GeneralSpinFactor[];
        /** Orientation of the entire orthogonal frame in D. */
        readonly orientation?: Sign;
      }
  );

/** Write j=tg with geometric Spin lift g. The phase of t fixes the Clifford norm t². */
export interface GeneralSpinPoint extends Pick<SignedSpinClass, 'primary' | 'orientation'> {
  /** Phase in turns of the scalar t. Defaults to zero for a rational Spin lift. */
  readonly scalar?: Rational;
  /** Covering sign of g relative to the marked half determinant. */
  readonly lift: Sign;
  /** Native SO labels on occupied sign spaces in B or on a vector row. */
  readonly column?: EvenOrthogonalConnectedLabels;
}

/** Ordinary rows of Proposition 34.1 at one marked dual label. */
export interface GeneralSpinCharacter {
  readonly fieldSize: bigint;
  readonly dimension: number;
  readonly form: Form;
  readonly coveringSign: Sign;
  /** The common central character on restriction to Spin, independent of norm twists. */
  readonly centre: SpinCentralCharacter;
  /** Scalar character exponent, including the norm twist. */
  readonly scalarExponent: bigint;
  /** Two for a nonsquare orthogonal return with unequal rows, one otherwise. */
  readonly rowCount: 1 | 2;
  /** True when each row restricts to a pair on Spin. */
  readonly splits: boolean;
  /** Evaluate an ordinary row or both S+, S− in largest-single order.
   * On Spin each entry is a pair sum if `splits` is true. Use `spinPacket`
   * with the paired spectrum to resolve those sums.
   * @throws RangeError for an incompatible scalar, lift or rational class. */
  values(point: GeneralSpinPoint): readonly Polynomial[];
}

interface Series extends Omit<GeneralSpinCharacter, 'fieldSize' | 'values'> {
  evaluate(v: SpinLift, labels: EvenOrthogonalConnectedLabels): readonly Polynomial[];
}

function vectorSeries(
  field: FiniteField,
  label: GeneralSpinParameter & { kind: 'vector' },
  limit: number,
): Series {
  const { dimension } = label;
  const form = label.form ?? 'split';
  const odd = dimension % 2 !== 0;
  if (!Number.isSafeInteger(dimension) || dimension < 3 || (odd && form !== 'split')) {
    throw new RangeError('Supply the vector dimension and its rational form');
  }
  const g = orthogonalCoreGroup(!odd, { rank: Math.floor(dimension / 2), form, characterIndex: 0 });
  let kind: 'odd-orthogonal' | 'even-orthogonal' = 'even-orthogonal';
  if (odd) {
    kind = 'odd-orthogonal';
  }
  const row = normalizedOrthogonalCharacter(label.row, orthogonalCharacterDomain(g, { kind }));
  const coords = (label.character ?? []).map(integer);
  const splits = vectorNegation(field.q, odd, row, coords) !== undefined;
  return {
    dimension,
    form,
    splits,
    centre: resolveCentre(
      dimension,
      1,
      vectorCentralConditions(dimension, form, row, false),
      field.q,
      coords,
    ),
    coveringSign: 1,
    scalarExponent: 0n,
    rowCount: 1,
    evaluate(v: SpinLift, labels: EvenOrthogonalConnectedLabels) {
      return graphOrdinary(
        field.q,
        v,
        labels,
        [row],
        limit,
        coords,
        determinant(form, dimension, v.minus),
      );
    },
  };
}

function determinant(form: Form, dimension: number, minus: Sign): Sign {
  if (dimension % 2 !== 0) {
    return 1;
  }
  let det = minus ** (dimension / 2);
  if (form === 'nonsplit') {
    det = -det;
  }
  return det as Sign;
}

function faithfulSeries(
  field: FiniteField,
  label: GeneralSpinParameter & { kind: 'faithful' },
  maximumTerms: number,
): Series {
  const { multiplier, exponent } = faithfulMultiplier(field.q, label.multiplier);
  const symbol = new ClassicalSymbol(label.symbol);
  const odd = symbol.defect % 2 !== 0;
  const { freeFactors, rank, sign, a, matched } = spinSlots(field.q, multiplier, label.factors);
  const dimension = 4 * symbol.rank + 2 * rank + Number(odd);
  if (dimension < 3) {
    throw new RangeError('Choose a nonempty marked spectrum');
  }
  const common = { dimension, coveringSign: -1 as const, scalarExponent: exponent };
  const domain = {
    field,
    dimension,
    maximumTerms,
    freeFactors,
    multiplier,
    ordinaryFrame: 1 as const,
  };
  if (odd) {
    if (label.orientation !== undefined) {
      throw new RangeError('Only even dimension has a frame orientation');
    }
    const inductionSign = orthogonalInductionSign(
      { rank: Math.floor(dimension / 2) - symbol.rank, form: 'split' },
      freeFactors,
    );
    const sum = ordinaryQuadraticReturn({ ...domain, inductionSign }, symbol);
    return {
      ...common,
      centre: spinCentre(dimension, -1),
      form: 'split',
      rowCount: 1,
      splits: matched,
      evaluate(v: SpinLift, labels: EvenOrthogonalConnectedLabels) {
        if (labels.plusOne === undefined) {
          throw new RangeError('Give the native positive SO column');
        }
        return [sum.valueAt(v, { ...labels, plusOne: labels.plusOne })];
      },
    };
  }
  const delta = ((-1) ** (symbol.defect / 2)) as Sign;
  const orientation = checkedSign(label.orientation ?? 1, 'Dual frame');
  let form: Form = 'split';
  if (delta * sign === -1) {
    form = 'nonsplit';
  }
  const order = {
    ...quadraticSigns(field.q),
    domain,
    symbol,
    delta,
    form,
    orientation,
    volume: 0 as const,
  };
  const conditions = faithfulCentralConditions(
    dimension,
    form,
    symbol.rank,
    orientation,
    freeFactors,
    false,
  );
  const residues = freeFactors.map(({ degree, sign, phase }) => {
    const k = phase.mul(field.q ** BigInt(degree) - BigInt(sign));
    if (sign === -1) {
      return k.sub(multiplier).toBigInt();
    }
    return k.toBigInt();
  });
  const centre = resolveCentre(dimension, -1, conditions, field.q, [...residues, exponent]);
  const sum = ordinaryReturn(order);
  const equal = leadingRow(symbol.rows) === 0;
  let rowCount: 1 | 2 = 1;
  if (!equal) {
    rowCount = 2;
  }
  return {
    ...common,
    centre,
    form,
    rowCount,
    splits: matched && delta === (-1) ** a,
    evaluate(v: SpinLift) {
      const { total, graph } = sum.valueAt(v);
      if (equal) {
        return [total];
      }
      return spinConstituents(graph, total);
    },
  };
}

/** Convert a finite-order pairing in turns to the corresponding exact root of unity. */
export function centralPhase(turns: Rational): CyclotomicNumber {
  const t = moduloOne(turns);
  return CyclotomicNumber.rootOfUnity(safeNumber(t.denominator), safeNumber(t.numerator));
}

/**
 * Assemble general spin rows at a marked rational spectrum in odd characteristic.
 * Evaluate on Spin by omitting scalar. A splitting restriction gives an ordinary sum.
 * @param fieldSize Odd prime power fixing the rational phases.
 * @param parameter Vector or faithful spectrum, including any norm twist.
 * @returns The ordinary rows with their central character and restriction test.
 * @throws RangeError for incompatible spectra, multiplier or dimension.
 * @example
 * const row = generalSpinCharacter(3, {
 *   kind: 'faithful', symbol: [[1], [0]], multiplier: new Rational(1, 2), factors: [],
 * });
 * row.rowCount; // 2
 */
export function generalSpinCharacter(
  fieldSize: number | bigint,
  parameter: GeneralSpinParameter,
): GeneralSpinCharacter {
  const field = finiteField(fieldSize, 0);
  if (field.characteristic === 2) {
    throw new RangeError('Use odd characteristic');
  }
  const limit = enumerationBudget(parameter.maximumTerms ?? 100000, 'maximumTerms');
  let series: Series;
  if (parameter.kind === 'vector') {
    series = vectorSeries(field, parameter, limit);
  } else {
    series = faithfulSeries(field, parameter, limit);
  }
  const { q } = field;
  const { dimension, form, coveringSign, splits, rowCount } = series;
  const scalarExponent = series.scalarExponent + 2n * integer(parameter.twist ?? 0);
  const det = determinant(form, dimension, quadraticSigns(q).minus);
  return Object.freeze({
    dimension,
    form,
    fieldSize: q,
    centre: series.centre,
    coveringSign,
    splits,
    rowCount,
    scalarExponent,
    values(point: GeneralSpinPoint): readonly Polynomial[] {
      const scalar = point.scalar ?? new Rational(0);
      const norm = scalar.mul(2n * (q - 1n));
      if (norm.denominator !== 1n) {
        throw new RangeError('The Clifford norm t² must be rational');
      }
      let spinor: Sign = 1;
      if (norm.numerator % 2n !== 0n) {
        spinor = -1;
      }
      const vector = signedVectorClass(point.primary, q, point.orientation, dimension, det, spinor);
      const lift = checkedSign(point.lift, 'Kernel translate');
      const weight = centralPhase(scalar.mul(scalarExponent));
      const values = series.evaluate({ ...vector, lift }, point.column ?? {});
      return Object.freeze(values.map((value) => value.scale(weight)));
    },
  });
}
