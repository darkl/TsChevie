import type { Word } from '../../coxeter/Coxeter.js';
import type { MultivariateLaurentPolynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type {
  HeckeCharacterParameter,
  HeckeCharacterRow,
  HeckeClassColumn,
  HeckeTableIndex,
  HeckeCharacterProvider,
  HeckeCharacterProviderFactory,
  HeckeCharacterValues,
  HeckeCharacterTableOptions,
  HeckeSchurElements,
} from './HeckeCharacterTypes.js';
import {
  characterProvider,
  factorValue,
  type ProductCharacterProvider,
} from './products/ProductCharacterProvider.js';
import { tableIndex } from './products/TableIndex.js';
import { typeACharacterProvider } from './TypeACharacterProvider.js';
import { typeBCharacterProvider } from './TypeBCharacterProvider.js';
import { typeDCharacterProvider } from './TypeDCharacterProvider.js';
import { g2CharacterProvider } from './G2CharacterProvider.js';
import { f4CharacterProvider } from './f4/F4CharacterProvider.js';
import { e6CharacterProvider } from './e6/E6CharacterProvider.js';
import { e7CharacterProvider } from './e7/E7CharacterProvider.js';
import { e8CharacterProvider } from './e8/E8CharacterProvider.js';

const providers: readonly HeckeCharacterProviderFactory[] = [
  typeACharacterProvider,
  typeBCharacterProvider,
  typeDCharacterProvider,
  g2CharacterProvider,
  f4CharacterProvider,
  e6CharacterProvider,
  e7CharacterProvider,
  e8CharacterProvider,
];

function connectedProvider(
  algebra: HeckeAlgebra,
  options: HeckeCharacterTableOptions,
): HeckeCharacterProvider {
  for (const create of providers) {
    const provider = create(algebra, options);
    if (provider !== undefined) {
      return provider;
    }
  }
  throw new RangeError('Unsupported connected component in a finite crystallographic Hecke table');
}

/**
 * Generic irreducible-character traces on standard T-lifts of minimal class words.
 * Type A uses partitions of rank + 1; B/C uses ordered bipartitions of rank.
 * Type D uses unordered bipartitions with indices on split characters/classes.
 * G2 uses native degree/b-invariant labels and paired-root class names, with
 * an exact root-product choice for its two-dimensional characters. F4 uses
 * native degree/b-invariant/prime labels and polynomial traces in independent
 * long/short ordered root pairs, without a splitting extension.
 * E6 uses its 25 native degree/b-invariant labels and homogeneous traces
 * in one common ordered root pair, without a splitting extension.
 * E7 and E8 retain their 60 and 112 labels with rootParameter satisfying
 * r^2=-ab. Its sign exchanges the E7 degree-512 pair or the two E8 degree-4096 pairs.
 * Disconnected diagrams give tensor products in cartantype order, with
 * the last component varying fastest and independent factor root choices.
 * All retain the native CHEVIE row and minimal-class-word ordering in the
 * caller's generator frame. Ordered roots (a,b) mean (T_s-a)(T_s-b)=0;
 * their default is (q,-1). In type A the one-row character sends T_s to a,
 * and the one-column character sends it to b. The polynomial traces specialize
 * exactly, including at zero or repeated roots and nonsemisimple parameters.
 * Character values and standard-trace Schur elements are independently lazy.
 * G2 traces are computed over a splitting Laurent ring; squared independent
 * parameters or options.rootProduct provide the required exact root choice.
 */
export class HeckeCharacterTable {
  /** Original algebra, exact quadratic roots and caller's Coxeter frame. */
  readonly algebra: HeckeAlgebra;
  /** Family selected once by the provider registry. */
  readonly family: HeckeCharacterParameter['family'];
  /** Exact Weyl-group order, independent of table dimensions. */
  readonly order: bigint;
  /** Exact number of character rows and class columns, including in large products. */
  readonly size: bigint;
  /** Connected table sizes in algebra.group.cartantype order. The unit has no factors. */
  readonly factorSizes: readonly number[];
  readonly #provider: HeckeCharacterProvider | ProductCharacterProvider;

  /** Complete frozen row labels in parameter form. Use row(i) for a single label. */
  get rowParameters(): readonly HeckeCharacterParameter[] {
    return this.#provider.rowParameters;
  }
  /** Complete frozen column parameters. Use column(j) for one class. */
  get columnParameters(): readonly HeckeCharacterParameter[] {
    return this.#provider.columnParameters;
  }
  /** Native character names, joined by commas for a product. */
  get rowLabels(): readonly string[] {
    return this.#provider.rowLabels;
  }
  /** Native class names, with the identity first. */
  get columnLabels(): readonly string[] {
    return this.#provider.columnLabels;
  }
  /** Ordered minimal class words in the caller's zero-based generator indices. */
  get classWords(): readonly Word[] {
    return this.#provider.classWords;
  }
  /** Orders of Weyl centralizers, in column order. */
  get centralizers(): readonly bigint[] {
    return this.#provider.centralizers;
  }
  /** Sizes of Weyl classes, in column order. */
  get classSizes(): readonly bigint[] {
    return this.#provider.classSizes;
  }

  /**
   * Prepare native class metadata and character labels without enumerating group elements.
   * Product metadata is generated on demand. Accessing values computes and
   * caches the complete exact trace matrix. Prefer value for large products.
   * E7 and E8 also evaluate entries over the base ring before a splitting root is supplied.
   * Schur arithmetic starts on first access to schurElement/schurElements.
   * @param algebra Algebra supplying the ordered roots and original generator indices.
   * @param options Common splitting choices and overrides in cartantype order.
   * @throws RangeError for invalid factor options or an unsupported component.
   * @example new HeckeCharacterTable(new HeckeAlgebra(new Coxeter('A',2))).rowLabels; // ["111","21","3"]
   */
  constructor(algebra: HeckeAlgebra, options: HeckeCharacterTableOptions = {}) {
    const provider = characterProvider(algebra, options, connectedProvider);
    this.#provider = provider;
    this.algebra = algebra;
    this.family = provider.family;
    this.order = algebra.group.orderBigInt;
    if (provider.family === 'product') {
      this.size = provider.size;
      this.factorSizes = provider.factorSizes;
    } else {
      this.size = BigInt(provider.rowLabels.length);
      this.factorSizes = Object.freeze(
        algebra.group.cartantype.map(() => provider.rowLabels.length),
      );
    }
    Object.freeze(this);
  }

  /** Select a single character's display and parameter labels by flat or factor index. */
  row(index: HeckeTableIndex): HeckeCharacterRow {
    const i = tableIndex(index, this.factorSizes, this.size);
    if (this.#provider.family === 'product') {
      return this.#provider.row(i);
    }
    return Object.freeze({
      label: this.rowLabels[Number(i)],
      parameter: this.rowParameters[Number(i)],
    });
  }

  /** Select one class, its ambient word, size and centralizer by flat or factor index. */
  column(index: HeckeTableIndex): HeckeClassColumn {
    const j = tableIndex(index, this.factorSizes, this.size);
    if (this.#provider.family === 'product') {
      return this.#provider.column(j);
    }
    const k = Number(j);
    return Object.freeze({
      label: this.columnLabels[k],
      parameter: this.columnParameters[k],
      word: this.classWords[k],
      centralizer: this.centralizers[k],
      classSize: this.classSizes[k],
    });
  }

  /**
   * Exact trace matrix, character rows by class-word columns, with immutable
   * rational multivariate Laurent coefficients. Columns refer to classWords,
   * the supplied minimal T-word lifts; general Coxeter-conjugate T-words can
   * have other traces. The cached matrix and its rows are frozen.
   * @throws RangeError for a G2, E7 or E8 root choice that does not square correctly, or
   * when the required root is outside the rational Laurent coefficient ring.
   * A complete product axis must fit in a JavaScript array.
   */
  get values(): HeckeCharacterValues {
    return this.#provider.values();
  }

  /**
   * Exact standard-trace Schur elements in rowParameters order: tau(T_w)=delta(w,1).
   * Type A uses the quantum-hook product at q=-a/b. B/C uses generalized hooks
   * at Q=-A/B for the special generator's roots (A,B) and q=-a/b for the chain.
   * D uses the B element at Q=1, halved for unsplit rows and unchanged for
   * each split constituent. Both split labels retain their entries. G2 uses
   * the dihedral product with the same root-product choice as its characters.
   * F4 evaluates its native cyclotomic factor models at the ordered long/short
   * root ratios, retaining all degree/b-invariant/prime labels without an extension.
   * Each ordered root must be a nonzero rational Laurent monomial. Scaling
   * either pair together preserves these ratios; transport the G2 root choice
   * as well to retain the native two-dimensional labels.
   * The frozen vector reuses cached single-row results, independently of the
   * character matrix. Nonsemisimple specializations can give exact zero entries.
   * E6 uses the aligned native cyclotomic products in q=-a/b.
   * E7 and E8 use native cyclotomic products independently of the splitting root.
   * Product rows multiply their factor Schur elements for the tensor trace.
   * A complete product axis must fit in a JavaScript array.
   * @throws RangeError for an unsupported Schur family, zero/nonmonomial
   * quadratic root, or an invalid/unavailable G2 splitting-ring root.
   */
  get schurElements(): HeckeSchurElements {
    return this.#provider.schurElements();
  }

  /**
   * Return one standard-trace Schur element by zero-based character row, without
   * constructing the remaining elements or the character trace matrix. The result
   * is cached and reused by schurElements, with the same ordered-root normalization.
   * @param row Zero-based safe integer, bigint or tuple of factor row indices.
   * Linear G2 rows can be computed before a two-dimensional splitting root is needed.
   * @throws RangeError for an invalid row, unsupported Schur family, zero/nonmonomial quadratic root,
   * or an invalid/unavailable two-dimensional G2 root.
   * @example new HeckeCharacterTable(new HeckeAlgebra(new Coxeter('A',1))).schurElement(0).toCanonical(['q']); // [[[-1],"1"],[[0],"1"]]
   */
  schurElement(row: HeckeTableIndex): MultivariateLaurentPolynomial {
    const i = tableIndex(row, this.factorSizes, this.size);
    if (this.#provider.family === 'product') {
      return this.#provider.schurElement(i);
    }
    return this.#provider.schurElement(Number(i));
  }

  /**
   * Select a trace by zero-based character row and minimal-class-word column.
   * @param row Zero-based safe integer, bigint or tuple of factor row indices.
   * @param column Zero-based safe integer, bigint or tuple of factor column indices.
   * @returns Exact cached entry without constructing a Cartesian product matrix.
   * @throws RangeError for invalid indices or
   * when the trace needs a missing or invalid G2/E7/E8 splitting-root choice.
   */
  value(row: HeckeTableIndex, column: HeckeTableIndex): MultivariateLaurentPolynomial {
    const i = tableIndex(row, this.factorSizes, this.size);
    const j = tableIndex(column, this.factorSizes, this.size);
    if (this.#provider.family === 'product') {
      return this.#provider.value(i, j);
    }
    return factorValue(this.#provider, Number(i), Number(j));
  }
}

/**
 * Construct the exact generic character table at the algebra's ordered roots.
 * Type A uses partitions; B/C and D use bipartitions with D split indices.
 * G2, F4, E6, E7 and E8 use native exceptional labels. G2 needs its exact root-product
 * choice, and E7 and E8 retain the common rootParameter where needed. F4 and E6 traces
 * are polynomials in the ordered roots. classWords are minimal
 * T-lifts in the supplied frame. Setting every root pair to (1,-1) gives the
 * ordinary group character table. Construction prepares frozen metadata;
 * traces and Schur elements are computed independently on demand.
 * @param algebra Hecke algebra with exact ordered roots, defaulting to (q,-1).
 * @param options Exact G2, E7 and E8 splitting choices, with per-component overrides.
 * @throws RangeError for invalid factor options or an unsupported Coxeter input.
 * @example heckeCharacterTable(new HeckeAlgebra(new Coxeter('A',1),1)).values.map(row => row.map(x => x.toString())); // [["1","-1"],["1","1"]]
 * @example heckeCharacterTable(new HeckeAlgebra(new Coxeter('B',2))).rowLabels; // ["11.","1.1",".11","2.",".2"]
 * @example heckeCharacterTable(new HeckeAlgebra(new Coxeter('D',4))).rowLabels.slice(0,2); // ["11+","11-"]
 * @example heckeCharacterTable(new HeckeAlgebra(new Coxeter('G',2))).value(4,3).toCanonical(['q']); // [[[1],"1"]]
 * @example heckeCharacterTable(new HeckeAlgebra(new Coxeter('F',4),1)).values[0].length; // 25
 */
export function heckeCharacterTable(
  algebra: HeckeAlgebra,
  options: HeckeCharacterTableOptions = {},
): HeckeCharacterTable {
  return new HeckeCharacterTable(algebra, options);
}

/**
 * Exact standard-trace Schur vector, ordered like HeckeCharacterTable.rowParameters.
 * All providers use tau(T_w)=delta(w,1). With ordered roots (a,b), A, D and E use
 * q=-a/b; B/C also uses Q=-A/B from its special generator. D restricts Q=1,
 * halving unsplit B elements and retaining the full element on each split row.
 * G2 uses its native dihedral product and the character table's splitting root.
 * F4 uses native cyclotomic factor products with the same ordered long/short
 * pairs and exceptional labels as its character table; no splitting root is needed.
 * Nonzero rational Laurent-monomial roots give exact coefficients, including at q=1.
 * Computes the frozen vector independently of character traces. Retain a
 * HeckeCharacterTable to reuse its cached vector or request individual rows.
 * @param algebra A finite crystallographic Hecke algebra, including products and the unit.
 * @param options G2 root products with per-component overrides, as for character traces.
 * @returns One immutable polynomial per row; vanishing elements remain exact zeros.
 * @throws RangeError for an unsupported family, zero/nonmonomial quadratic root,
 * or an invalid/unavailable G2 splitting-ring root.
 * @example schurElements(new HeckeAlgebra(new Coxeter('A',2),1)).map(x => x.toString()); // ["6","3","6"]
 * @example schurElements(new HeckeAlgebra(new Coxeter('B',2),1)).map(x => x.toString()); // ["8","4","8","8","8"]
 * @example heckeCharacterTable(new HeckeAlgebra(new Coxeter('D',4),1)).schurElement(0).toString(); // "64"
 * @example heckeCharacterTable(new HeckeAlgebra(new Coxeter('G',2))).schurElement(4).toCanonical(['q']); // [[[-1],"6"],[[0],"-6"],[[1],"6"]]
 * @example heckeCharacterTable(new HeckeAlgebra(new Coxeter('F',4),1)).schurElement(24).toString(); // "72"
 */
export function schurElements(
  algebra: HeckeAlgebra,
  options: HeckeCharacterTableOptions = {},
): HeckeSchurElements {
  return new HeckeCharacterTable(algebra, options).schurElements;
}
