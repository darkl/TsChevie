import { Coxeter, allwords, type Word } from '../../coxeter/Coxeter.js';
import { HeckeAlgebra } from '../HeckeAlgebra.js';
import { KazhdanLusztigBasis } from '../KazhdanLusztigBasis.js';
import { primeColumns } from '../KazhdanLusztigPrime.js';
import { standardBasisWord } from '../StandardBasis.js';
import { leftCellRepresentation } from './CellRepresentation.js';
import { CellPreorder } from './CellPreorder.js';
import { PrimeCellColumns } from './PrimeCellColumns.js';
import type {
  KazhdanLusztigActionSide,
  KazhdanLusztigCell,
  KazhdanLusztigCellConvention,
  KazhdanLusztigCellRepresentation,
  KazhdanLusztigCellPartition,
  KazhdanLusztigCellSide,
  KazhdanLusztigCellsOptions,
  KazhdanLusztigCellTerm,
  KazhdanLusztigPreorder,
  KazhdanLusztigParabolic,
} from './CellTypes.js';

/** Runtime container check without weakening a readonly numeric list to any[]. */
function generatorArray(value: unknown): boolean {
  return Array.isArray(value);
}

function checkCellConvention(convention: KazhdanLusztigCellConvention): void {
  if (convention !== 'cprime' && convention !== 'sign-dual') {
    throw new RangeError('Expected the cprime or sign-dual left-cell convention');
  }
}

/**
 * Exact left, right and two-sided cells for a positive weighted C-prime basis.
 * x <=_L y means that C'_x is reachable from C'_y through nonzero coefficients
 * of left multiplication by simple C-prime elements. Right and two-sided
 * preorders use right multiplication and either side respectively. Cells are
 * the mutual-reachability classes. All coefficient tests are symbolic.
 */
export class KazhdanLusztigCells {
  /** Original weighted basis, its parent algebra and caller's Coxeter frame. */
  readonly basis: KazhdanLusztigBasis;
  /** Complete breadth-first group enumeration, with canonical reduced words and identity first. */
  readonly words: readonly Word[];
  readonly #indices = new Map<Word, number>();
  readonly #parabolics = new Map<string, KazhdanLusztigParabolic>();
  readonly #inverses: readonly number[];
  readonly #right = new Map<string, readonly KazhdanLusztigCellTerm[]>();
  readonly #relations = new Map<KazhdanLusztigCellSide, CellPreorder>();
  readonly #representations = new Map<string, KazhdanLusztigCellRepresentation>();
  readonly #partitions = new Map<KazhdanLusztigCellSide, KazhdanLusztigCellPartition>();
  #prime: PrimeCellColumns | undefined;

  /**
   * Enumerate the finite group using the existing allwords budget (default
   * maximumElements=100000). Actions and cell relations are built on first access.
   * @throws RangeError for an invalid budget or a group whose order exceeds it.
   * @example
   * const v = MultivariateLaurentPolynomial.variable('v');
   * const H = new HeckeAlgebra(new Coxeter('A',2), v.pow(2));
   * const cells = new KazhdanLusztigCells(new KazhdanLusztigBasis(H,[1,1]));
   * [cells.leftCells.length, cells.rightCells.length, cells.twoSidedCells.length]; // [4,4,3]
   */
  constructor(basis: KazhdanLusztigBasis, options: KazhdanLusztigCellsOptions = {}) {
    this.basis = basis;
    this.words = Object.freeze(
      allwords(basis.algebra.group, options.maximumElements).map((word) =>
        standardBasisWord(basis.algebra.group, word),
      ),
    );
    for (const [index, word] of this.words.entries()) {
      this.#indices.set(word, index);
    }
    this.#inverses = Object.freeze(this.words.map((word) => this.#position([...word].reverse())));
    Object.freeze(this);
  }

  /**
   * Restrict to a standard parabolic in the supplied generator order. The
   * returned generators map local indices into this group. Positive weights,
   * ordered quadratic roots and normalization are inherited without relabeling.
   * Only the subgroup is enumerated; no parent or subgroup cells are computed.
   * @throws RangeError for repeated or invalid simple-generator indices.
   */
  parabolic(generators: Word): KazhdanLusztigParabolic {
    if (
      !generatorArray(generators) ||
      Array.from(generators).some(
        (s) => !Number.isSafeInteger(s) || s < 0 || s >= this.basis.weights.length,
      )
    ) {
      throw new RangeError('Require valid simple-generator indices');
    }
    if (new Set(generators).size !== generators.length) {
      throw new RangeError('Parabolic generators must be distinct');
    }
    const key = generators.join(','),
      previous = this.#parabolics.get(key);
    if (previous !== undefined) {
      return previous;
    }
    const frame = Object.freeze([...generators]),
      H = this.basis.algebra;
    const W = new Coxeter(frame.map((s) => frame.map((t) => H.group.cartan[s][t])));
    const basis = new KazhdanLusztigBasis(
      new HeckeAlgebra(
        W,
        frame.map((s) => H.parameters[s]),
      ),
      frame.map((s) => this.basis.weights[s]),
      {
        normalization: this.basis.normalization,
        variable: this.basis.variable,
      },
    );
    const result = Object.freeze({
      cells: new KazhdanLusztigCells(basis, { maximumElements: this.words.length }),
      generators: frame,
    });
    this.#parabolics.set(key, result);
    return result;
  }

  /** Canonical position in words after reducing a group word. This lookup does
   * not construct actions or cell partitions. J and parabolic reducers reuse
   * this exact enumeration axis.
   * @throws RangeError for an invalid word or a missing enumerated element. */
  wordIndex(word: Word): number {
    return this.#position(word);
  }

  #position(word: Word): number {
    const index =
      this.#indices.get(word) ??
      this.#indices.get(standardBasisWord(this.basis.algebra.group, word));
    if (index === undefined) {
      throw new RangeError('The group element is absent from the complete cell enumeration');
    }
    return index;
  }

  #sorted(terms: readonly KazhdanLusztigCellTerm[]): readonly KazhdanLusztigCellTerm[] {
    return Object.freeze(
      [...terms].sort((a, b) => this.#position(a.word) - this.#position(b.word)),
    );
  }

  /**
   * C-prime coordinates of C'_s C'_w ('left') or C'_w C'_s ('right').
   * Terms follow words order and omit exact zeros. The supplied word is reduced
   * in W first. Coefficients belong to the same one-variable Laurent ring.
   * @throws RangeError for an invalid generator, word or action side.
   */
  action(
    side: KazhdanLusztigActionSide,
    generator: number,
    word: Word,
  ): readonly KazhdanLusztigCellTerm[] {
    if (
      !Number.isSafeInteger(generator) ||
      generator < 0 ||
      generator >= this.basis.weights.length
    ) {
      throw new RangeError('A cell action requires a valid simple-generator index');
    }
    if (side !== 'left' && side !== 'right') {
      throw new RangeError('A simple cell action must be left or right');
    }
    const index = this.#position(word);
    if (side === 'left') {
      return primeColumns(this.basis).left(generator, this.words[index]);
    }
    // Inversion exchanges left and right, fixing coefficients and C'_s.
    const key = index + ':' + generator;
    let result = this.#right.get(key);
    if (result === undefined) {
      const left = this.action('left', generator, this.words[this.#inverses[index]]);
      result = this.#sorted(
        left.map((term) =>
          Object.freeze({
            word: this.words[this.#inverses[this.#position(term.word)]],
            coefficient: term.coefficient,
          }),
        ),
      );
      this.#right.set(key, result);
    }
    return result;
  }

  /**
   * Column of C'_x on the left-cell quotient at C'_y, indexed by target
   * words in this cell. The sign-dual convention acts by (C'_x)^dagger
   * instead. Both labels are reduced as group words. The default returns
   * precisely the coefficients h_(x,y,z) with z in the left cell of y.
   * @throws RangeError for an invalid word or convention.
   */
  leftCellPrimeAction(
    multiplier: Word,
    source: Word,
    convention: KazhdanLusztigCellConvention = 'cprime',
  ): readonly KazhdanLusztigCellTerm[] {
    checkCellConvention(convention);
    const x = this.words[this.#position(multiplier)],
      y = this.words[this.#position(source)];
    this.#prime ??= new PrimeCellColumns(this);
    return this.#sorted(this.#prime.column(x, y, convention));
  }

  #relation(side: KazhdanLusztigCellSide): CellPreorder {
    const previous = this.#relations.get(side);
    if (previous !== undefined) {
      return previous;
    }
    if (side !== 'left' && side !== 'right' && side !== 'two-sided') {
      throw new RangeError('A cell relation must be left, right or two-sided');
    }
    const graph = this.words.map((word) => {
      const targets = new Set<number>();
      for (const s of this.basis.algebra.group.rank) {
        const sides: readonly KazhdanLusztigActionSide[] = ['left', 'right'];
        for (const actionSide of sides) {
          if (side === 'two-sided' || side === actionSide) {
            for (const term of this.action(actionSide, s, word)) {
              targets.add(this.#position(term.word));
            }
          }
        }
      }
      return Object.freeze([...targets].sort((a, b) => a - b));
    });
    const relation = new CellPreorder(graph);
    this.#relations.set(side, relation);
    return relation;
  }

  #partition(side: KazhdanLusztigCellSide): KazhdanLusztigCellPartition {
    let result = this.#partitions.get(side);
    if (result === undefined) {
      result = Object.freeze(
        this.#relation(side).cells.map((part) =>
          Object.freeze(part.map((index) => this.words[index])),
        ),
      );
      this.#partitions.set(side, result);
    }
    return result;
  }

  /** Left cells, with members in words order and cells sorted by their least member. */
  get leftCells(): KazhdanLusztigCellPartition {
    return this.#partition('left');
  }

  /**
   * Return the left-cell quotient containing the supplied group word. Basis
   * vectors follow cell('left', word). The optional 'sign-dual' convention
   * replaces M_s by (a_s+b_s)I-M_s for each ordered quadratic pair (a_s,b_s).
   * Generator matrices, class traces and character decompositions are lazy.
   * @throws RangeError for an invalid representative or convention.
   * @example
   * const v = MultivariateLaurentPolynomial.variable('v');
   * const H = new HeckeAlgebra(new Coxeter('A',2), v.pow(2));
   * const cells = new KazhdanLusztigCells(new KazhdanLusztigBasis(H,[1,1]));
   * cells.leftCellRepresentation([0]).character().constituents; // [1]
   */
  leftCellRepresentation(
    word: Word,
    convention: KazhdanLusztigCellConvention = 'cprime',
  ): KazhdanLusztigCellRepresentation {
    checkCellConvention(convention);
    const cell = this.cell('left', word);
    const key = convention + ':' + this.wordIndex(cell[0]);
    let result = this.#representations.get(key);
    if (result === undefined) {
      result = leftCellRepresentation(this, cell, convention);
      this.#representations.set(key, result);
    }
    return result;
  }

  /** Right cells in words order; inversion carries each left cell to a right cell. */
  get rightCells(): KazhdanLusztigCellPartition {
    return this.#partition('right');
  }

  /** Two-sided cells, the strongly connected components of both multiplication actions. */
  get twoSidedCells(): KazhdanLusztigCellPartition {
    return this.#partition('two-sided');
  }

  /**
   * Test lower <=_side upper, including equality, reducing both group words first.
   * The query caches reachability without requiring the full dense preorder matrix.
   * @throws RangeError for an invalid word or cell side.
   */
  precedes(side: KazhdanLusztigCellSide, lower: Word, upper: Word): boolean {
    const lowerIndex = this.#position(lower);
    const upperIndex = this.#position(upper);
    return this.#relation(side).precedes(lowerIndex, upperIndex);
  }

  /** Zero-based index in the corresponding cell partition, ordered by least
   * word index. This needs the sparse graph, without a dense preorder matrix.
   * @throws RangeError for an invalid word or cell side. */
  cellIndex(side: KazhdanLusztigCellSide, word: Word): number {
    const index = this.#position(word);
    return this.#relation(side).cellIndices[index];
  }

  /** Return the frozen cell containing the group element represented by word.
   * @throws RangeError for an invalid word or cell side. */
  cell(side: KazhdanLusztigCellSide, word: Word): KazhdanLusztigCell {
    const index = this.cellIndex(side, word);
    return this.#partition(side)[index];
  }

  /**
   * Materialize the reflexive/transitive relation on all words: rows are lower,
   * columns upper. The immutable matrix uses quadratic space in the group order.
   * @throws RangeError for an invalid cell side.
   */
  preorder(side: KazhdanLusztigCellSide): KazhdanLusztigPreorder {
    return this.#relation(side).matrix();
  }

  /**
   * Partial order on the corresponding cell list, with lower cells as rows and
   * upper cells as columns. Any representatives give the same comparison.
   * @throws RangeError for an invalid cell side.
   */
  cellPreorder(side: KazhdanLusztigCellSide): KazhdanLusztigPreorder {
    return this.#relation(side).quotient();
  }
}
