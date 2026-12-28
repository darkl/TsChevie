import { productIndices } from '../../../../products/ProductCombinatorics.js';
import { tripleSystems, halfSpinSupport, relativeTripleSign } from './restriction/TripleMarks.js';
import { frame } from '../Factors.js';
import type { OddE7Domain } from './Domains.js';
import { blockSign, quadraticSystem, quartet } from './QuadraticGreen.js';
import { oddE7Green } from './Green.js';

/** Coordinates on the connected return. A column can admit more than one scalar lift. */
export interface OddE7Column {
  readonly domain: OddE7Domain;
  readonly columns: readonly number[];
  readonly label: string;
  /** The order-six fibre of §9, including regular unipotents in characteristic three. */
  readonly regularSix: boolean;
  /** On the lifting locus, diagonal conjugation gives two distinct simply connected classes. */
  readonly split: boolean;
  /** Active rational triples in lexicographic order in the local simple frame. */
  readonly triples: readonly (readonly number[])[];
  /** Half-spin transports needed by the five primitive labels, on the lifting locus. */
  readonly halfSpin: 'lifting' | 'nonlifting' | 'both' | undefined;
  /** Central character on the active primitive difference, on the lifting locus. */
  readonly primitiveSector?: 1 | -1;
  /** Positive powers of the order-three component, starting at the inverse-stable mark. */
  readonly cubic?: 0 | 1 | 2;
  /** Power of the semisimple component from the Coxeter-cell origin in this coset. */
  readonly coxeter?: 0 | 1 | 2 | 3;
  /** Transported D₄ sign times the normalized local-system mark on the active support. */
  readonly quadratic?: 1 | -1;
  /** Product of the two open signs on the same lift, before relative Weyl signs. */
  readonly tripleComparison?: 1 | -1;
}

function marked(item: OddE7Column, quadratic: 1 | -1): OddE7Column {
  // The length-three primitive plane of the inducing D₄ has Witt
  // sign k. Shortening both five-chains preserves its determinant.
  const tau = ([1, -1] as const)[Number(item.domain.field.qMod12 % 4 === 3)];
  return Object.freeze({
    ...item,
    quadratic,
    ...(item.halfSpin !== undefined && { primitiveSector: (tau * quadratic) as 1 | -1 }),
    ...(item.triples.length === 2 && { tripleComparison: relativeTripleSign(item, quadratic) }),
  });
}

const cache = new WeakMap<OddE7Domain, readonly OddE7Column[]>();
/** Connected local coordinates, expanded on the exceptional and cubic supports. */
export function columnsOf(domain: OddE7Domain): readonly OddE7Column[] {
  const existing = cache.get(domain);
  if (existing !== undefined) {
    return existing;
  }
  const parts = frame(domain);
  const result: OddE7Column[] = [];
  const { type, field } = domain;
  const three = field.qMod12 % 3 === 0;
  const roots = quartet(domain);
  for (const indices of productIndices(parts.map((f) => f.model.classLabels.length))) {
    const columns = Object.freeze(indices);
    const names = parts.map((f, i) => f.model.classLabels[indices[i]]);
    const label = names.join(',') || '1';
    const base = { domain, columns };
    const triples = Object.freeze(tripleSystems(base).map((s) => s.nodes));
    const halfSpin = halfSpinSupport(base);
    let split = triples.length !== 0 || halfSpin !== undefined;
    if (type === 'E7') {
      split = oddE7Green(field).marks[columns[0]].split;
    }
    const item = { domain, columns, label, regularSix: false, split, triples, halfSpin };
    if (three && type === 'E7') {
      const mark = oddE7Green(field).marks[indices[0]];
      if (mark.name === 'E7' || mark.name === 'E6') {
        result.push(
          Object.freeze({
            ...item,
            regularSix: mark.name === 'E7',
            cubic: mark.offset as 0 | 1 | 2,
          }),
        );
        continue;
      }
    }
    if (three && type === 'E6' && indices[0] >= 24) {
      result.push(Object.freeze({ ...item, cubic: (indices[0] - 24) as 0 | 1 | 2 }));
      continue;
    }
    if (
      (type === 'A2+A2+A2' && names.every((x) => x === '3')) ||
      (type === 'A2+A5' && names.includes('3') && (names.includes('6') || names.includes('33')))
    ) {
      for (const cubic of [0, 1, 2] as const) {
        result.push(
          Object.freeze({
            ...item,
            label: label + '@' + cubic,
            regularSix: names.includes('6'),
            cubic,
          }),
        );
      }
      continue;
    }
    if (type === 'A1+A3+A3' && names.every((x) => x === '4' || x === '2')) {
      for (const coxeter of [0, 1, 2, 3] as const) {
        const quadratic = (blockSign(domain, roots!) * (-1) ** coxeter) as 1 | -1;
        result.push(marked({ ...item, label: label + '@' + coxeter, coxeter }, quadratic));
      }
      continue;
    }
    if (quadraticSystem(domain, columns) !== undefined) {
      for (const quadratic of [1, -1] as const) {
        result.push(
          marked({ ...item, label: label + ['+', '-'][Number(quadratic < 0)] }, quadratic),
        );
      }
      continue;
    }
    if (triples.length === 2 || halfSpin !== undefined) {
      throw new Error('Missing quadratic system on a split E₇ support');
    }
    result.push(Object.freeze(item));
  }
  cache.set(domain, Object.freeze(result));
  return result;
}
