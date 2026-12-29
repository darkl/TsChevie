// Revised Lusztig, math/0208154v2, Theorem 18.9 (n_d, dagger normalization).
// Geck, 0711.2522v4, Theorem 2.9 and Remark 2.10; source conventions are
// reconciled in docs/hecke-lusztig-map.md. No character tables are imported.
import type { Word } from '../../coxeter/Coxeter.js';
import { HeckeElement } from '../HeckeElement.js';
import { resourceBound } from '../characters/products/TableIndex.js';
import type {
  KazhdanLusztigCellConvention,
  KazhdanLusztigCellRepresentation,
} from '../cells/CellTypes.js';
import type { AsymptoticHeckeAlgebra } from './Algebra.js';
import { AsymptoticLaurentElement, asymptoticCoefficient } from './LaurentElement.js';
import type {
  LusztigHomomorphism,
  LusztigHomomorphismOptions,
  LusztigSourceBasis,
  AsymptoticLaurentTermInput,
  AsymptoticTerm,
} from './Types.js';

interface DistinguishedColumn {
  readonly model: KazhdanLusztigCellRepresentation;
  readonly source: number;
  readonly sign: bigint;
}
/** The same ordered quotient and signed cyclic vector serve phi and its specialization. */
export function distinguishedColumn(
  target: AsymptoticHeckeAlgebra,
  d: AsymptoticTerm,
): DistinguishedColumn {
  const model = target.cells.leftCellRepresentation(d.word, 'sign-dual');
  const source = model.cell.indexOf(d.word);
  if (source < 0) {
    throw new Error('Distinguished involution absent from its left cell');
  }
  return { model, source, sign: d.coefficient };
}
/** Construct the unital H→Q[v,v^-1]⊗J map of revised Lusztig 18.9.
 * Images use signed distinguished columns of sign-dual left-cell quotients.
 * P4/P9 identify those projections with the defining a-filtered h-coefficients.
 * Full parent cell data is required; no proper-parabolic unit is substituted.
 * For F4 pass { maximumElements: 1152 }. Source images require no J products.
 * @throws RangeError before cell construction when maximumElements (default 100)
 * is exceeded, or for an invalid option record. This limit may be raised explicitly. */
export function lusztigHomomorphism(
  target: AsymptoticHeckeAlgebra,
  options: LusztigHomomorphismOptions = {},
): LusztigHomomorphism {
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new RangeError('Supply a Lusztig homomorphism option record');
  }
  if (BigInt(target.words.length) > resourceBound(options.maximumElements, 100n)) {
    throw new RangeError('Full-parent Lusztig map exceeds maximumElements');
  }
  const cells = target.cells,
    basis = cells.basis,
    source = basis.algebra;
  const zero = new AsymptoticLaurentElement(target, []),
    images = new Map<string, AsymptoticLaurentElement>();
  let unit: AsymptoticLaurentElement | undefined,
    columns: readonly DistinguishedColumn[] | undefined;
  function one(): AsymptoticLaurentElement {
    return (unit ??= new AsymptoticLaurentElement(target, target.one.terms));
  }
  function models(): readonly DistinguishedColumn[] {
    if (columns === undefined) {
      columns = target.one.terms.map((d) => distinguishedColumn(target, d));
    }
    return columns;
  }
  function apply(input: Word | HeckeElement): AsymptoticLaurentElement {
    if (input instanceof HeckeElement) {
      if (input.algebra !== source) {
        throw new RangeError('Lusztig images require the same parent Hecke algebra');
      }
      for (const term of input.terms) {
        asymptoticCoefficient(target, term.coefficient);
      }
      if (input.isZero) {
        return zero;
      }
      if (input.terms.length === 1 && input.terms[0].word.length === 0) {
        return one().scale(input.terms[0].coefficient);
      }
    } else {
      for (const s of Array.from(input)) {
        source.generator(s);
      }
      if (input.length === 0) {
        return one();
      }
    }
    const terms: AsymptoticLaurentTermInput[] = [];
    for (const entry of models()) {
      for (const term of entry.model.column(input, entry.source)) {
        terms.push({
          word: entry.model.cell[term.row],
          coefficient: term.coefficient.mul(entry.sign),
        });
      }
    }
    return new AsymptoticLaurentElement(target, terms);
  }
  function basisImage(
    word: Word,
    convention: LusztigSourceBasis = 'standard',
  ): AsymptoticLaurentElement {
    const index = target.wordIndex(word),
      w = target.words[index],
      key = convention + ':' + index;
    const previous = images.get(key);
    if (previous !== undefined) {
      return previous;
    }
    let result: AsymptoticLaurentElement;
    if (convention === 'standard') {
      result = apply(source.basis(w));
    } else if (convention === 'normalized') {
      result = apply(basis.normalizedBasis(w));
    } else if (convention === 'c') {
      result = basisImage(w, 'cprime-dagger');
      if (w.length % 2 !== 0) {
        result = result.neg();
      }
    } else if (convention === 'cprime' || convention === 'cprime-dagger') {
      // Dagger on the input cancels dagger in the map. Plain C-prime
      // still requires the twisted action.
      const terms: AsymptoticLaurentTermInput[] = [];
      let action: KazhdanLusztigCellConvention = 'cprime';
      if (convention === 'cprime') {
        action = 'sign-dual';
      }
      for (const d of target.one.terms) {
        const column = cells.leftCellPrimeAction(w, d.word, action);
        for (const t of column) {
          terms.push({ word: t.word, coefficient: t.coefficient.mul(d.coefficient) });
        }
      }
      result = new AsymptoticLaurentElement(target, terms);
    } else {
      result = apply(basis.basis(w, convention));
    }
    images.set(key, result);
    return result;
  }
  function generatorImage(s: number): AsymptoticLaurentElement {
    source.generator(s);
    return basisImage([s]);
  }
  return Object.freeze({
    source,
    basis,
    target,
    zero,
    get one(): AsymptoticLaurentElement {
      return one();
    },
    apply,
    basisImage,
    generatorImage,
  });
}
