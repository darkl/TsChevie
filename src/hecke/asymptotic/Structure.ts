// Leading C-prime coefficients, with the normalization of MIT Chevie.jl KL.jl.
// Unequal dihedral certification: Geck, arXiv:0711.2522, Proposition 5.1.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import type { KazhdanLusztigCells } from '../cells/KazhdanLusztigCells.js';
import { arrayLength, resourceBound } from '../characters/products/TableIndex.js';
import type { Word } from '../../coxeter/Coxeter.js';
import type { AsymptoticTerm, AsymptoticHeckeOptions } from './Types.js';
import { laurentBounds, requireAsymptoticDomain } from './Coefficients.js';

interface Leading {
  readonly index: number;
  readonly degree: number;
  readonly coefficient: bigint;
}
interface State {
  readonly a: readonly number[];
  readonly products: readonly (readonly AsymptoticTerm[])[];
  readonly distinguished: readonly AsymptoticTerm[];
}
/** Reuse full KL products; retain only candidate leading coefficients, not an
 * additional table of all Laurent coefficients. The maximum scans every x,y. */
export class AsymptoticStructure {
  readonly #cells: KazhdanLusztigCells;
  readonly #position: (word: Word) => number;
  readonly #pairs: number;
  #state: State | undefined;
  constructor(
    cells: KazhdanLusztigCells,
    position: (word: Word) => number,
    options: AsymptoticHeckeOptions,
  ) {
    requireAsymptoticDomain(cells.basis, 'Asymptotic multiplication');
    const count = BigInt(cells.words.length) ** 2n;
    if (count > resourceBound(options.maximumProducts, 10000n)) {
      throw new RangeError('Asymptotic scan exceeds maximumProducts');
    }
    this.#pairs = arrayLength(count);
    this.#cells = cells;
    this.#position = position;
  }
  get state(): State {
    if (this.#state !== undefined) {
      return this.#state;
    }
    const { words, basis } = this.#cells,
      n = words.length;
    const a = Array<number>(n).fill(0),
      pending = Array<readonly Leading[]>(this.#pairs);
    for (let x = 0; x < n; x++) {
      const left = basis.basis(words[x]);
      for (let y = 0; y < n; y++) {
        const terms = basis.coordinates(left.mul(basis.basis(words[y])));
        pending[x * n + y] = terms.map((term) => {
          const index = this.#position(term.word),
            bound = laurentBounds(term.coefficient, basis.variable);
          a[index] = Math.max(a[index], bound.degree);
          return { index, degree: bound.degree, coefficient: bound.leading.toBigInt() };
        });
      }
    }
    const products = pending.map((terms) =>
      Object.freeze(
        terms
          .filter((t) => t.degree === a[t.index])
          .sort((x, y) => x.index - y.index)
          .map((t) => Object.freeze({ word: words[t.index], coefficient: t.coefficient })),
      ),
    );
    const distinguished = words.flatMap((word, i): AsymptoticTerm[] => {
      const bounds = laurentBounds(basis.normalizedCoefficient([], word), basis.variable);
      if (a[i] !== -bounds.degree) {
        return [];
      }
      const coefficient = bounds.leading.toBigInt();
      if (
        this.#position([...word].reverse()) !== i ||
        (coefficient !== 1n && coefficient !== -1n)
      ) {
        throw new Error('Invalid signed distinguished involution in the certified domain');
      }
      return [Object.freeze({ word, coefficient })];
    });
    this.#state = Object.freeze({
      a: Object.freeze(a),
      products: Object.freeze(products),
      distinguished: Object.freeze(distinguished),
    });
    return this.#state;
  }
}
