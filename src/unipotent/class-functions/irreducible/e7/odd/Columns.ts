import { productIndices } from '../../../../products/ProductCombinatorics.js';
import { frame } from '../Factors.js';
import type { OddE7Domain } from './Domains.js';
import { oddE7Green } from './Green.js';

/** Coordinates on the connected return. A column can admit more than one scalar lift. */
export interface OddE7Column {
  readonly domain: OddE7Domain;
  readonly columns: readonly number[];
  readonly label: string;
  /** The order-six fibre of §9, including regular unipotents in characteristic three. */
  readonly regularSix: boolean;
  /** Positive powers of the order-three component, starting at the inverse-stable mark. */
  readonly cubic?: 0 | 1 | 2;
  /** Power of the semisimple component from the Coxeter-cell origin in this coset. */
  readonly coxeter?: 0 | 1 | 2 | 3;
  /** Sign at the transported regular product of four A₁ factors in its D₄ closure. */
  readonly quadratic?: 1 | -1;
}

/** The selected orthogonal quartet has half-sum in the ambient root lattice. */
export function quartet(d: OddE7Domain): readonly number[] | undefined {
  const roots = d.centralizer.W.simpleroots;
  for (let mask = 0; mask < 1 << roots.length; mask++) {
    const nodes = roots.flatMap((_, i) => ((mask & (1 << i)) !== 0 ? [i] : []));
    if (nodes.length !== 4) {
      continue;
    }
    if (!nodes.every((i) => nodes.every((j) => i === j || d.centralizer.W.cartan[i][j] === 0))) {
      continue;
    }
    if (roots[0].every((_, k) => nodes.reduce((s, i) => s + roots[i][k], 0) % 2 === 0)) {
      return nodes;
    }
  }
  return undefined;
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
    const item = { domain, columns, label, regularSix: false };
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
        result.push(Object.freeze({ ...item, label: label + '@' + coxeter, coxeter }));
      }
      continue;
    }
    if (
      roots !== undefined &&
      parts.every(
        (f, i) => f.cycle[0].length === 1 && (!roots.includes(f.cycle[0][0]) || names[i] === '2'),
      )
    ) {
      for (const quadratic of [1, -1] as const) {
        result.push(
          Object.freeze({ ...item, label: label + ['+', '-'][Number(quadratic < 0)], quadratic }),
        );
      }
      continue;
    }
    result.push(Object.freeze(item));
  }
  cache.set(domain, Object.freeze(result));
  return result;
}
