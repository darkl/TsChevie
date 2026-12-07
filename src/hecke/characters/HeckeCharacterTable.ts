import type { Word } from '../../coxeter/Coxeter.js';
import type { MultivariateLaurentPolynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type {
  HeckeCharacterParameter,
  HeckeCharacterProvider,
  HeckeCharacterProviderFactory,
  HeckeCharacterValues,
  HeckeSchurElements,
} from './HeckeCharacterTypes.js';
import { typeACharacterProvider } from './TypeACharacterProvider.js';
import { typeBCharacterProvider } from './TypeBCharacterProvider.js';

const providers: readonly HeckeCharacterProviderFactory[] = [
  typeACharacterProvider,
  typeBCharacterProvider,
];

function providerFor(algebra: HeckeAlgebra): HeckeCharacterProvider {
  for (const create of providers) {
    const provider = create(algebra);
    if (provider !== undefined) {
      return provider;
    }
  }
  throw new RangeError(
    'Hecke character tables currently support one type-A or type-B/C component, or the trivial group',
  );
}

/**
 * Generic irreducible-character traces on standard T-lifts of minimal class words.
 * Type A uses partitions of rank + 1; B/C uses ordered bipartitions of rank.
 * Both retain the native CHEVIE row and minimal-class-word ordering.
 * Ordered roots (a,b) retain (T_s-a)(T_s-b)=0: the one-row character sends
 * T_s to a and the one-column character sends it to b in type A. Specialization gives
 * exact generic Specht traces, including at nonsemisimple parameters.
 */
export class HeckeCharacterTable {
  /** Original algebra, exact quadratic roots and caller's Coxeter frame. */
  readonly algebra: HeckeAlgebra;
  /** Family selected once by the provider registry. */
  readonly family: HeckeCharacterParameter['family'];
  /** Family-tagged irreducible labels, parallel to the rows of values. */
  readonly rowParameters: readonly HeckeCharacterParameter[];
  /** Family-tagged conjugacy-class labels, parallel to the columns of values. */
  readonly columnParameters: readonly HeckeCharacterParameter[];
  /** Compact partition names or dotted bipartition names, with multi-digit parts parenthesized. */
  readonly rowLabels: readonly string[];
  /** Compact positive/negative cycle labels in native order, identity first. */
  readonly columnLabels: readonly string[];
  /** Minimal zero-based words in the caller's simple-generator indices. */
  readonly classWords: readonly Word[];
  /** Centralizer orders of conjugacy classes in the underlying Coxeter group. */
  readonly centralizers: readonly bigint[];
  /** Conjugacy-class sizes in the underlying Coxeter group. */
  readonly classSizes: readonly bigint[];
  /** Exact order of the underlying Coxeter group. */
  readonly order: bigint;
  readonly #provider: HeckeCharacterProvider;

  /**
   * Prepare partition or bipartition class metadata without enumerating group elements.
   * The complete exact trace matrix is computed on first access to values/value.
   * @throws RangeError if no character provider supports the Coxeter input.
   * @example new HeckeCharacterTable(new HeckeAlgebra(new Coxeter('A',2))).rowLabels; // ["111","21","3"]
   */
  constructor(algebra: HeckeAlgebra) {
    this.#provider = providerFor(algebra);
    this.algebra = algebra;
    this.family = this.#provider.family;
    this.rowParameters = this.#provider.rowParameters;
    this.columnParameters = this.#provider.columnParameters;
    this.rowLabels = this.#provider.rowLabels;
    this.columnLabels = this.#provider.columnLabels;
    this.classWords = this.#provider.classWords;
    this.centralizers = this.#provider.centralizers;
    this.classSizes = this.#provider.classSizes;
    this.order = algebra.group.orderBigInt;
    Object.freeze(this);
  }

  /**
   * Exact trace matrix, character rows by class-word columns, with immutable
   * rational multivariate Laurent coefficients. Columns refer to the supplied
   * minimal T-word lifts; general Coxeter-conjugate T-words can have other traces.
   */
  get values(): HeckeCharacterValues {
    return this.#provider.values();
  }

  /**
   * Standard-trace Schur elements in rowParameters order: tau(T_w)=delta(w,1).
   * Type A uses the quantum-hook product; B/C uses the generalized-hook product
   * in its bipartition labels and the two ordered-root ratios.
   * Computed lazily, independently of the character trace matrix; entries and
   * the vector are immutable. Nonsemisimple specializations can give zero entries.
   * @throws RangeError for a family without Schur support or nonunit quadratic roots.
   */
  get schurElements(): HeckeSchurElements {
    return this.#provider.schurElements();
  }

  /**
   * Return one standard-trace Schur element by zero-based character row, without
   * constructing the remaining elements or the character trace matrix.
   * @throws RangeError for an invalid row, unsupported Schur family or nonunit roots.
   * @example new HeckeCharacterTable(new HeckeAlgebra(new Coxeter('A',1))).schurElement(0).toCanonical(['q']); // [[[-1],"1"],[[0],"1"]]
   */
  schurElement(row: number): MultivariateLaurentPolynomial {
    this.#checkRow(row);
    return this.#provider.schurElement(row);
  }

  #checkRow(row: number): void {
    if (!Number.isSafeInteger(row) || row < 0 || row >= this.rowLabels.length) {
      throw new RangeError('Hecke character-table indices must be in range');
    }
  }

  /**
   * Select a trace by zero-based character row and minimal-class-word column.
   * @throws RangeError unless both indices are safe integers in range.
   */
  value(row: number, column: number): MultivariateLaurentPolynomial {
    this.#checkRow(row);
    if (!Number.isSafeInteger(column) || column < 0 || column >= this.columnLabels.length) {
      throw new RangeError('Hecke character-table indices must be in range');
    }
    return this.values[row][column];
  }
}

/**
 * Construct the exact generic character table at the algebra's ordered roots.
 * Uses the same family labels, minimal-word convention and provider scope
 * as HeckeCharacterTable; (1,-1) gives the ordinary group character table.
 * @throws RangeError for an unsupported Coxeter input.
 * @example heckeCharacterTable(new HeckeAlgebra(new Coxeter('A',1),1)).values.map(row => row.map(x => x.toString())); // [["1","-1"],["1","1"]]
 * @example heckeCharacterTable(new HeckeAlgebra(new Coxeter('B',2))).rowLabels; // ["11.","1.1",".11","2.",".2"]
 */
export function heckeCharacterTable(algebra: HeckeAlgebra): HeckeCharacterTable {
  return new HeckeCharacterTable(algebra);
}

/**
 * Exact standard-trace Schur vector, ordered like HeckeCharacterTable.rowParameters.
 * Types A and B/C use tau(T_w)=delta(w,1); nonzero Laurent-monomial roots give exact Laurent
 * coefficients. The vector is computed through the family provider without the
 * character trace matrix. Vanishing Schur elements remain exact zeros.
 * @throws RangeError for an unsupported family or nonunit quadratic roots.
 * @example schurElements(new HeckeAlgebra(new Coxeter('A',2),1)).map(x => x.toString()); // ["6","3","6"]
 * @example schurElements(new HeckeAlgebra(new Coxeter('B',2),1)).map(x => x.toString()); // ["8","4","8","8","8"]
 */
export function schurElements(algebra: HeckeAlgebra): HeckeSchurElements {
  return new HeckeCharacterTable(algebra).schurElements;
}
