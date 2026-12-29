// Simple C-prime multiplication and the dagger twist follow Lusztig,
// Hecke algebras with unequal parameters, §§3, 6 (arXiv:math/0208154v2).
import type { Word } from '../../coxeter/Coxeter.js';
import type { MultivariateLaurentPolynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import { accumulate, primePolynomial, type Laurent } from '../KazhdanLusztigPrime.js';
import type { KazhdanLusztigCells } from './KazhdanLusztigCells.js';
import type {
  KazhdanLusztigCell,
  KazhdanLusztigCellTerm,
  KazhdanLusztigCellConvention,
} from './CellTypes.js';

const positions = new WeakMap<KazhdanLusztigCell, ReadonlyMap<Word, number>>();

/** Both quotient actions use the same ordered, interned standard-basis words.
 * An absent coordinate belongs to the lower ideal. */
export function cellPositions(cell: KazhdanLusztigCell): ReadonlyMap<Word, number> {
  let result = positions.get(cell);
  if (result === undefined) {
    result = new Map(cell.map((word, i) => [word, i]));
    positions.set(cell, result);
  }
  return result;
}

type Column = ReadonlyMap<Word, Laurent>;
interface Step {
  readonly suffix: Word;
  readonly lower: readonly KazhdanLusztigCellTerm[];
}

/** Sum sparse integral polynomials with the same overflow rules as C-prime columns. */
function addProduct(
  target: Map<Word, Map<number, bigint>>,
  word: Word,
  factor: Laurent,
  coefficient: MultivariateLaurentPolynomial,
  sign: bigint,
): void {
  let entry = target.get(word);
  if (entry === undefined) {
    entry = new Map<number, bigint>();
    target.set(word, entry);
  }
  for (const t of coefficient.terms) {
    accumulate(entry, factor, t.powers[0]?.[1] ?? 0, sign * t.coefficient.toBigInt());
  }
  if (entry.size === 0) {
    target.delete(word);
  }
}

/** Project a C-prime product to the left cell of its right factor. Only
 * simple action data and the shortening steps are retained between queries. */
export class PrimeCellColumns {
  readonly #cells: KazhdanLusztigCells;
  readonly #steps = new Map<Word, Step>();
  constructor(cells: KazhdanLusztigCells) {
    this.#cells = cells;
  }

  #step(x: Word): Step {
    let step = this.#steps.get(x);
    if (step === undefined) {
      const suffix = this.#cells.words[this.#cells.wordIndex(x.slice(1))];
      // C'_s C'_u has leading C'_x with coefficient 1, x=su.
      const lower = this.#cells.action('left', x[0], suffix).filter((t) => t.word !== x);
      step = { suffix, lower };
      this.#steps.set(x, step);
    }
    return step;
  }

  /** Both inputs are canonical group labels. Recursion is strictly length
   * decreasing. The lower left ideal can never return to the source cell. */
  column(
    multiplier: Word,
    source: Word,
    convention: KazhdanLusztigCellConvention,
  ): readonly KazhdanLusztigCellTerm[] {
    const cells = this.#cells,
      coordinates = cellPositions(cells.cell('left', source)),
      memo = new Map<Word, Column>(),
      dual = convention === 'sign-dual';
    memo.set(cells.words[0], new Map([[source, new Map([[0, 1n]])]]));
    const visit = (x: Word): Column => {
      const previous = memo.get(x);
      if (previous !== undefined) {
        return previous;
      }
      const { suffix, lower } = this.#step(x);
      const result = new Map<Word, Map<number, bigint>>();
      const s = x[0];
      for (const [y, p] of visit(suffix)) {
        // Dagger fixes the Laurent coefficients and sends C'_s to
        // (v^d + v^-d) I - C'_s in either ambient normalization.
        let sign = 1n;
        if (dual) {
          sign = -1n;
          const d = cells.basis.weights[s],
            diagonal = result.get(y) ?? new Map<number, bigint>();
          accumulate(diagonal, p, d, 1n);
          accumulate(diagonal, p, -d, 1n);
          result.set(y, diagonal);
        }
        for (const t of cells.action('left', s, y)) {
          if (coordinates.has(t.word)) {
            addProduct(result, t.word, p, t.coefficient, sign);
          }
        }
      }
      for (const t of lower) {
        for (const [y, p] of visit(t.word)) {
          addProduct(result, y, p, t.coefficient, -1n);
        }
      }
      memo.set(x, result);
      return result;
    };
    const column = visit(multiplier);
    return [...column]
      .filter(([, p]) => p.size !== 0)
      .map(([word, p]) =>
        Object.freeze({ word, coefficient: primePolynomial(cells.basis.variable, p) }),
      );
  }
}
