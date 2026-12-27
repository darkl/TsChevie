import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { finiteField } from '../../../FiniteField.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import type { EvenOrthogonalConnectedLabels } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import { orthogonalBlockChoices } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { seed } from '../elliptic/TriangularTargets.js';
import type { OrthogonalJordanCharacter } from '../orthogonal/OrthogonalCharacterTypes.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import { spinLift } from '../spin/SpinEvaluation.js';
import { evenGraph } from './GraphSpinLocal.js';
import { graphFixed, graphOrdinary, graphRows } from './GraphSpinOrdinary.js';
import { graphTransform } from './GraphSpinWeights.js';

/** The divisibility test fixing one positive-rank starting line in (28.7). */
export interface GraphSpinCalibration {
  /** One distribution of the single levels of the primitive. */
  readonly symbol: ClassicalSymbol;
  /** Mixed reference y, with larger seed positive. Its unipotent part has the positive split-flag mark. */
  readonly reference: {
    readonly primary: readonly [SignedSpinFixed, SignedSpinFixed];
    readonly spinor: 1;
  };
  /** Connected rational columns of y and u in the ordinary SO calculation. */
  readonly mixedColumn: EvenOrthogonalConnectedLabels;
  readonly unipotentColumn: EvenOrthogonalConnectedLabels;
  /** Ordinary SO values χ_{κ(2)}(y) and χ_{κ(2)}(u). */
  readonly mixed: Polynomial;
  readonly unipotent: Polynomial;
  /** The signed unipotent value E_U(u) in the reference order. */
  readonly evenUnipotent: Polynomial;
  /** The sign ζ of the whole unit primitive, before projection onto an individual symbol. */
  readonly sign: Sign;
  /** Residues modulo four of the selected and rejected numerators. */
  readonly residue: bigint;
  readonly rejectedResidue: bigint;
}

/** Single levels in the initial symbol of an exterior line. */
export function primitiveSymbol(index: number, delta: Sign): ClassicalSymbol {
  const levels = Array.from({ length: index }, (_, j) => j);
  let symbol = new ClassicalSymbol([levels, []]);
  if (delta === -1) {
    symbol = new ClassicalSymbol([levels.slice(1), [0]]);
  }
  return symbol;
}

/** The two positive reference classes for (28.7), before choosing the field. */
export function graphReference(index: number, delta: Sign) {
  const symbol = primitiveSymbol(index, delta);
  const primary = Object.freeze([seed(index, 1, 1).space, seed(index - 1, -1, 1).space] as const);
  const u: SignedSpinFixed = {
    eigenvalue: 1,
    partition: Array.from({ length: index }, (_, j) => 2 * (index - j) - 1),
    signs: Array<Sign>(index).fill(1),
  };
  return { symbol, primary, u };
}

/** Compare the two graph numerators modulo four with the same odd reference columns. */
export function graphResidues(
  q: bigint,
  index: number,
  mixed: Polynomial,
  unipotent: Polynomial,
  evenUnipotent: Polynomial,
) {
  const base =
    mixed.evaluate(q).toBigInt() -
    unipotent.evaluate(q).toBigInt() -
    evenUnipotent.evaluate(q).toBigInt();
  const power = q ** BigInt((index ** 3 - index) / 12);
  const residue = (s: number): bigint => (((base + BigInt(s) * power) % 4n) + 4n) % 4n;
  let sign: Sign = 1;
  if (residue(1) !== 0n) {
    sign = -1;
  }
  if (residue(sign) !== 0n || residue(-sign) !== 2n) {
    throw new Error('The reference classes do not separate the graph orientations');
  }
  return { sign, residue: residue(sign), rejectedResidue: residue(-sign) };
}

const saved = new Map<string, GraphSpinCalibration>();

function columns(space: SignedSpinFixed, minus: Sign): string[] {
  const { rank, form } = graphFixed(space, minus);
  return orthogonalBlockChoices(rank, form)
    .filter(({ orbit }) => orbit.partition.join(',') === space.partition.join(','))
    .map(({ orbit }) => orbit.unipotentLabel);
}

// The mixed even difference is an odd integer. The two ordinary
// traces are congruent mod 2 since y=su with s an involution. On
// every other primitive pattern a nonsquare reflection kills the
// even difference, so the corresponding ordinary value is even.
function positiveColumn(
  q: bigint,
  row: OrthogonalJordanCharacter,
  limit: number,
  plus: SignedSpinFixed,
  minus?: SignedSpinFixed,
): { column: EvenOrthogonalConnectedLabels; value: Polynomial } {
  const primary = [plus];
  if (minus !== undefined) {
    primary.push(minus);
  }
  const dimension = primary.flatMap((p) => p.partition).reduce((n, k) => n + k, 0);
  const vector = spinLift({ primary, lift: 1 }, q, dimension);
  let negative: readonly (string | undefined)[] = [undefined];
  if (minus !== undefined) {
    negative = columns(minus, vector.minus);
  }
  for (const plusOne of columns(plus, vector.minus)) {
    for (const minusOne of negative) {
      let column: EvenOrthogonalConnectedLabels = { plusOne };
      if (minusOne !== undefined) {
        column = { plusOne, minusOne };
      }
      const [value] = graphOrdinary(q, vector, column, [row], limit);
      if (value.evaluate(q).toBigInt() % 2n !== 0n) {
        return { column: Object.freeze(column), value };
      }
    }
  }
  throw new Error('No odd ordinary column for the graph reference');
}

/**
 * Resolve ζ_{d,δ} at a positive starting line by the exact mod-four test of Section 28.
 * Use the same reference for all symbols of that line. The ordinary SO columns
 * and both residues are retained for independent comparisons. Results are cached.
 * @param fieldSize Odd prime power.
 * @param index Positive multiple d of four. The initial rank is d²/4.
 * @param delta Common Witt sign of the initial orthogonal factors.
 * @param maximumTerms Bound on each signed or ordinary expansion.
 */
export function graphSpinCalibration(
  fieldSize: number | bigint,
  index: number,
  delta: Sign,
  maximumTerms: number = 100000,
): GraphSpinCalibration {
  const field = finiteField(fieldSize, 0);
  const { q } = field;
  if (field.characteristic === 2 || !Number.isSafeInteger(index) || index <= 0 || index % 4 !== 0) {
    throw new RangeError('Choose an odd field and a positive multiple of four');
  }
  checkedSign(delta, 'Initial Witt sign');
  const limit = enumerationBudget(maximumTerms, 'maximumTerms');
  const key = [q, index, delta, limit].join(':');
  const prior = saved.get(key);
  if (prior !== undefined) {
    return prior;
  }
  const { symbol, primary, u } = graphReference(index, delta);
  const reference = Object.freeze({ primary, spinor: 1 as const });
  const point = { primary: [u], spinor: 1 as const, lift: 1 as const };
  const vector = spinLift(point, q, index ** 2);
  const transform = graphTransform(symbol, delta, vector.minus, limit);
  const evenUnipotent = evenGraph(q, transform, vector, point, limit, () => {
    throw new Error('A unipotent reference has no positive starting line');
  }).difference;
  const [row] = graphRows(q, symbol, delta, 1);
  const mixed = positiveColumn(q, row, limit, ...primary);
  const unipotent = positiveColumn(q, row, limit, u);
  const comparison = graphResidues(q, index, mixed.value, unipotent.value, evenUnipotent);
  const result = Object.freeze({
    symbol,
    reference,
    mixedColumn: mixed.column,
    unipotentColumn: unipotent.column,
    mixed: mixed.value,
    unipotent: unipotent.value,
    evenUnipotent,
    ...comparison,
  });
  saved.set(key, result);
  return result;
}
