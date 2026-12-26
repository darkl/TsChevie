import { ONE, q } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { Bipartition, SymbolRows } from '../../../classical/characters/ClassicalSymbols.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import type { EvenOrthogonalCharacteristicTwoCharacter } from '../../catalogs/orthogonal/CharacteristicTwoTypes.js';
import { signedTerms, symbolFourier, type SignedTerm } from '../ClassicalSymbolExpansion.js';
import { evenCharacterExpansions } from '../even-symplectic/EvenCharacterExpansion.js';
import { orthogonalCharacterArguments } from '../orthogonal/OrthogonalCharacterArguments.js';
import {
  normalizedOrthogonalCharacter,
  orthogonalCharacterDomain,
  orthogonalCoreGroup,
  type OrthogonalCharacterDomain,
} from '../orthogonal/OrthogonalCharacterDomain.js';
import { OrthogonalCharacterTerms } from '../orthogonal/OrthogonalCharacterTerms.js';
import { orthogonalInductionSign } from '../orthogonal/OrthogonalCharacterTori.js';
import type {
  OrthogonalCharacterTerm,
  OrthogonalJordanCharacter,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { markedSymbol } from '../orthogonal/OrthogonalPairedExpansion.js';
import { outerClassData } from './OuterClasses.js';
import type { EvenFieldData, EvenFieldOrthogonalOuterClass } from './OuterTypes.js';
import { lineRow, outerLineTerms } from './SingularLines.js';
import { ordinaryFixedBlock } from './tori/OuterGreenAverages.js';
import { outerTorusMatches } from './tori/OuterTorusWeights.js';

/** One nonzero coefficient of the ordinary extension matrix in characteristic two. */
export interface EvenOrthogonalOuterColumn {
  /** Positive odd height of the step-one symbol, also the geometric Springer defect. */
  readonly defect: number;
  /** Relative bipartition of b−d², longer beta row first, for a dual one-space of rank b. */
  readonly parameter: Bipartition;
  /** Signed Fourier coefficient D before adding the linear and unitary factors. */
  readonly coefficient: Rational;
}

/** Ordered residual symbol and induction data of one invariant ordinary row. */
export interface EvenOrthogonalOuterExtensionData {
  /** Longer row first, with the largest single on top at equal lengths. */
  readonly symbol: SymbolRows;
  /** Nonzero entries of the row of Theorem 7.1, one per positive odd column. */
  readonly columns: readonly EvenOrthogonalOuterColumn[];
  /** Connected rank sign s_L of Theorem 8.1, including the actual two Witt forms. */
  readonly inductionSign: 1 | -1;
  /** Pass this sign to `evenOrthogonalOuterCharacterExpression` for the ordered induced trace. */
  readonly extension: 1 | -1;
  /**
   * Project the ordered induced trace to a single Springer series.
   * Includes all determinant arguments, induction signs and class-side placements.
   * The sum over defects is the ordinary trace at `extension`.
   * @param defect Positive odd d with d² at most the residual dual rank.
   * @param parameter A supplied rational class in the ambient outer component.
   * @throws RangeError for an incompatible defect, class or calculation budget.
   */
  termsAtDefect(
    defect: number,
    parameter: EvenFieldOrthogonalOuterClass,
  ): readonly OrthogonalCharacterTerm[];
}

/** Check the characteristic and exclude the second fixed space specific to odd fields. */
export function checkEvenOuterRow(character: EvenOrthogonalCharacteristicTwoCharacter): void {
  if (
    character.characteristic !== 2 ||
    ['negative', 'negativePlane', 'constituent', 'spinorTwist'].some((k) => k in character)
  ) {
    throw new RangeError('Select a characteristic-two outer character');
  }
}

function delta(defect: number): 1 | -1 {
  if (defect % 4 === 3) {
    return -1;
  }
  return 1;
}

type ExtensionRow = Omit<EvenOrthogonalOuterExtensionData, 'termsAtDefect'>;

function extensionRow(
  domain: OrthogonalCharacterDomain,
  character: OrthogonalJordanCharacter,
  rows: SymbolRows,
  budget: number,
): ExtensionRow {
  const { residual, factors } = character;
  if (!residual) {
    throw new Error('An invariant even-field row requires a fixed dual space');
  }
  const twisted = residual.form === 'nonsplit';
  const columns: EvenOrthogonalOuterColumn[] = [];
  // The ordered transform visits all assignments, four times the number
  // with positive odd height. Its parity term |J(A)| |J(C)| is the Witt
  // bit of the residual symbol. The two opposite orders supply the 2.
  for (const { h, pair, weight } of symbolFourier(rows, true, 4 * budget)) {
    if (h <= 0 || h % 2 !== 1) {
      continue;
    }
    let coefficient = weight.mul(2);
    if (twisted) {
      coefficient = coefficient.mul(delta(h));
    }
    const parameter = Object.freeze([Object.freeze(pair[0]), Object.freeze(pair[1])] as const);
    columns.push(Object.freeze({ defect: h, parameter, coefficient }));
  }

  // The public ± signs use the folded rank difference. Connected
  // induction changes it by the parity of the added unitary multiplicity.
  let extension: 1 | -1 = 1;
  if (twisted !== (domain.form === 'nonsplit')) {
    extension = -1;
  }
  return {
    symbol: Object.freeze([Object.freeze([...rows[0]]), Object.freeze([...rows[1]])] as const),
    columns: Object.freeze(columns),
    inductionSign: orthogonalInductionSign(domain, factors, residual),
    extension,
  };
}

/** Contract the Fourier row before placing cycles. The same signed type
 * can occur in several columns and its total weight can vanish. */
function torusWeights(
  columns: readonly EvenOrthogonalOuterColumn[],
  budget: number,
): readonly SignedTerm[] {
  const sums = new Map<string, SignedTerm>();
  for (const column of columns) {
    for (const { cycles, weight } of signedTerms(column.parameter, 0, -2)) {
      const key = cycles.map((c) => c.length * c.sign).join(',');
      const value = column.coefficient.mul(weight);
      const prior = sums.get(key);
      sums.set(key, { cycles, weight: prior?.weight.add(value) ?? value });
      if (sums.size > budget) {
        throw new RangeError('Folded torus expansion exceeds maximumTerms');
      }
    }
  }
  return [...sums.values()].filter((t) => !t.weight.equals(0));
}

function orderedTerms(
  domain: OrthogonalCharacterDomain,
  character: OrthogonalJordanCharacter,
  data: EvenFieldData,
  row: ExtensionRow,
  sign: number,
  budget: number,
  selected?: number,
): readonly OrthogonalCharacterTerm[] {
  const { factors } = character;
  const free = evenCharacterExpansions(factors, budget);
  const sums = new OrthogonalCharacterTerms();
  let types = 0;
  let terms = 0;
  const series = new Map<number, EvenOrthogonalOuterColumn[]>();
  for (const column of row.columns) {
    if (selected === undefined || selected === column.defect) {
      const group = series.get(column.defect) ?? [];
      group.push(column);
      series.set(column.defect, group);
    }
  }

  for (const [defect, columns] of series) {
    const local = ordinaryFixedBlock(data, budget, defect);
    if (local === undefined) {
      continue;
    }
    const { block, averages } = local;
    const blocks = [...data.linear, block];
    // The induction sign counts negative cycles added on the dual side.
    // The placement sign counts cycles from either list leaving the
    // one-space. Each parity is the change of the corresponding Witt bit.
    let scale = sign * row.inductionSign;
    if (row.extension === -1) {
      scale *= delta(defect);
    }
    if (domain.form !== data.fixedForm) {
      scale *= delta(defect);
    }
    for (const core of torusWeights(columns, budget)) {
      types += free.length;
      if (types > budget) {
        throw new RangeError('Folded torus expansion exceeds maximumTerms');
      }
      for (const extra of free) {
        const cycles = [...core.cycles, ...extra.cycles];
        const weight = core.weight.mul(extra.coefficient).mul(scale);
        for (const { point, coefficient } of outerTorusMatches(blocks, cycles, budget)) {
          if (++terms > budget) {
            throw new RangeError('Outer orthogonal expression exceeds maximumTerms');
          }
          const argument = orthogonalCharacterArguments(factors, cycles, point, data.elements);
          if (averages !== undefined) {
            const fixed = cycles.filter((_, i) => point[i].expression.kind === 'constant');
            averages.add(argument, fixed, coefficient, weight);
          } else {
            sums.add(argument, coefficient, weight);
          }
        }
      }
    }
    averages?.collect(sums);
  }
  return sums.finish();
}

/**
 * Read one row of the characteristic-two extension matrix without constructing
 * its entire family. The returned sign selects the connected-induction order
 * for the actual GL/U primaries. Opposite symbol order negates the trace.
 * @param input Split or nonsplit SO vector datum.
 * @param character Graph-invariant connected row with a nondegenerate residual symbol.
 * @param maximumTerms Bound on Fourier columns, torus types, points and required matrix entries.
 * @throws RangeError for incompatible data, an induced pair or an exceeded budget.
 * @example
 * const G = rootdatum('so-', 4);
 * const row = { characteristic: 2, residual: { rank: 1, characterIndex: 0 },
 *   factors: [{ degree: 1, sign: -1, partition: [1], character: 'xi' }] } as const;
 * evenOrthogonalOuterExtensionData(G, row).extension; // -1
 */
export function evenOrthogonalOuterExtensionData(
  input: RootDatum | RootDatumCoset,
  character: EvenOrthogonalCharacteristicTwoCharacter,
  maximumTerms: number = 100_000,
): EvenOrthogonalOuterExtensionData {
  const domain = orthogonalCharacterDomain(input, { kind: 'even-orthogonal' });
  const budget = enumerationBudget(maximumTerms, 'maximumTerms');
  checkEvenOuterRow(character);
  const label = normalizedOrthogonalCharacter(character, domain);
  const { rows, degenerate } = markedSymbol(label.residual);
  if (degenerate || label.residual === undefined) {
    throw new RangeError('The SO row is not invariant. Select induced');
  }
  const { rank } = label.residual;
  const row = extensionRow(domain, label, rows, budget);
  return Object.freeze({
    ...row,
    termsAtDefect(
      defect: number,
      parameter: EvenFieldOrthogonalOuterClass,
    ): readonly OrthogonalCharacterTerm[] {
      if (!Number.isSafeInteger(defect) || defect % 2 !== 1 || defect * defect > rank) {
        throw new RangeError(
          'Select a positive odd defect d with d² at most the dual one-space rank',
        );
      }
      const data = outerClassData(domain, parameter);
      if (!('fixedRank' in data)) {
        throw new RangeError('Select a characteristic-two outer class');
      }
      return orderedTerms(domain, label, data, row, 1, budget, defect);
    },
  });
}

/** Ordinary outer trace, with closed geometric evaluations for the small flag modules. */
export function evenOuterTerms(
  domain: OrthogonalCharacterDomain,
  character: OrthogonalJordanCharacter,
  rows: SymbolRows,
  data: EvenFieldData,
  extension: 1 | -1,
  budget: number,
): readonly OrthogonalCharacterTerm[] {
  const { residual, factors } = character;
  if (!residual) {
    throw new Error('An invariant even-field row requires a fixed dual space');
  }
  const { rank, characterIndex } = residual;
  const degree = unipotentCharacters(orthogonalCoreGroup(true, residual)).characters[characterIndex]
    .degree;
  const trivial = degree.equals(1);
  if (data.shape === 'regular' && data.parameter.cycles.length === 0 && !trivial) {
    return Object.freeze([]);
  }
  if (factors.length === 0) {
    const line = lineRow(residual);
    if (line !== undefined) {
      return outerLineTerms(data, extension, budget, line);
    }
    if (data.shape === 'other' && (trivial || degree.equals(q.pow(rank * (rank - 1))))) {
      const terms = new OrthogonalCharacterTerms();
      if (trivial) {
        terms.add([], ONE, new Rational(extension));
      }
      return terms.finish();
    }
  }
  if (
    data.shape === 'other' &&
    trivial &&
    factors.length === 1 &&
    factors[0].degree === 1 &&
    factors[0].partition[0] === 1 &&
    factors[0].partition.length === 1
  ) {
    return outerLineTerms(data, extension, budget, factors[0].sign);
  }
  const row = extensionRow(domain, character, rows, budget);
  return orderedTerms(domain, character, data, row, extension * row.extension, budget);
}
