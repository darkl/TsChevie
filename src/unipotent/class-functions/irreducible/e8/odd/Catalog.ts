import { quartet, blockSign, signedProduct } from '../../e7/odd/QuadraticGreen.js';
import { oddE7Green, type OddE7Field } from '../../e7/odd/Green.js';
import {
  fromInverse,
  jordan,
  rows,
  cyclic,
  type EvenE8Class,
  type EvenE8Character,
} from '../Catalog.js';
import {
  domains,
  type EvenE8ClassFamily,
  type EvenE8Series,
  type EvenE8Domain,
} from '../Domains.js';
import { frame } from '../Frames.js';
import { oddE8Green, type OddE8Field } from './Green.js';
import { oddE8Character } from './Values.js';

/** A rational chamber with the field branch and both integral lattices retained. */
export type OddE8Domain = EvenE8Domain<OddE8Field>;
/** Semisimple chamber before attaching the rational unipotent data. */
export type OddE8ClassFamily = EvenE8ClassFamily<OddE8Field>;
/** Dual chamber and its prime-to-p degree multiplier. */
export type OddE8Series = EvenE8Series<OddE8Field>;
/** A Jordan character in the common split E₈ order. */
export type OddE8Character = EvenE8Character<OddE8Field>;
/** A class with its component cocycle in the returned frame of §4. */
export interface OddE8Class extends EvenE8Class<OddE8Field> {
  /** Product of the transported D₄ reference sign and normalized open trace. */
  readonly quadratic?: 1 | -1;
  /** Exponent in the primitive fourth-order local system. */
  readonly quartic?: 0 | 1 | 2 | 3;
  /** Power of the product component from the rational Coxeter origin. */
  readonly sixth?: 0 | 1 | 2 | 3 | 4 | 5;
}
/** Ordinary rows and rational Jordan classes in odd characteristic. */
export interface OddE8Catalog
  extends Omit<ReturnType<typeof domains<OddE8Field>>, 'series' | 'semisimple'> {
  readonly classes: readonly OddE8Class[];
  readonly characters: readonly OddE8Character[];
  readonly semisimple: readonly OddE8ClassFamily[];
  readonly series: readonly OddE8Series[];
}

/** Retain characteristic three and the independent sign at minus one. */
export function seven(d: OddE8Domain) {
  return oddE7Green({ qMod12: (d.field.qMod60 % 12) as OddE7Field['qMod12'] });
}
function quadratic(
  d: OddE8Domain,
  nodes: readonly number[],
  columns: readonly number[],
  names: string[],
) {
  if (d.record === 2) {
    return names[1] === '2' && seven(d).marks[columns[0]].split;
  }
  return signedProduct(d, columns, nodes, frame(d)) !== undefined;
}
function fourth(record: number, names: string[]) {
  if (record === 4) {
    return ['91', '73', '5221'].includes(names[0]) && names[1] === '4';
  }
  if (record === 7) {
    return names.includes('2') && (names.includes('8') || names.includes('44'));
  }
  return record === 20 && names.every((x) => x === '4' || x === '2');
}

/** Component lifts above one fixed projected class. */
export function marks(d: OddE8Domain, names: string[], columns: readonly number[]) {
  const n = d.record,
    three = d.field.qMod60 % 3 === 0;
  const nodes = quartet(d);
  const active = nodes !== undefined && quadratic(d, nodes, columns, names);
  if (fourth(n, names)) {
    if (!active) {
      throw new Error('Missing quadratic projection on ' + names.join());
    }
    return ([0, 1, 2, 3] as const).map((quartic) => ({
      suffix: '@' + quartic,
      quartic,
      quadratic: (blockSign(d, nodes) * (-1) ** quartic) as 1 | -1,
    }));
  }
  let cubic: 0 | 1 | 2 | undefined;
  if (three && (n === 2 || n === 10)) {
    const m = seven(d).marks[columns[0]];
    if (m.name === 'E6' || m.name === 'E7') {
      cubic = m.offset as 0 | 1 | 2;
    }
  } else if (three && (n === 11 || n === 27) && columns[0] >= 24) {
    cubic = (columns[0] - 24) as 0 | 1 | 2;
  }
  let residual = cyclic(n, names, true);
  if (cubic !== undefined) {
    residual = [{ suffix: '', cubic }];
  }
  if (!active) {
    return residual;
  }
  const regular =
    (n === 2 && three && names[0].startsWith('E7:')) ||
    (n === 6 && names.includes('6') && names.includes('3'));
  return residual.flatMap((m) => {
    return ([1, -1] as const).map((quadratic) => {
      if (regular && 'cubic' in m) {
        const z = m.cubic;
        // On the regular orbit the arm character in the D₄ column
        // cancels every internal block exchange. Frobenius still
        // permutes the four blocks (one transposition on the unitary
        // A₅). The Coxeter frequency A₁₁₇/q² must be (−1)^j.
        const parity = quadratic * blockSign(d, nodes);
        const j = ([0, 1, 2, 3, 4, 5] as const).find((a) => a % 3 === z && (-1) ** a === parity)!;
        return { ...m, suffix: '@' + j, sixth: j, quadratic };
      }
      return { ...m, suffix: m.suffix + ['+', '−'][Number(quadratic === -1)], quadratic };
    });
  });
}

const cache = new Map<number, OddE8Catalog>();
/**
 * Enumerate marked ordinary parameters before choosing q. Use residues
 * 3, 9, 27, 21 for powers of three, 5, 25 for powers of five, or any
 * unit modulo 60 for good characteristic. The field fixes the ordered
 * torus returns, including the two distinct returning ²A₄ factors.
 * Each label carries the open multiplicity of its semisimple domain.
 * @example oddE8Catalog({qMod60:7}).series.length; // 850
 */
export function oddE8Catalog({ qMod60 }: OddE8Field): OddE8Catalog {
  let a = cache.get(qMod60);
  if (a === undefined) {
    const data = domains(Object.freeze({ qMod60 }));
    const g = oddE8Green({ qMod60 });
    const classes = data.semisimple.flatMap((d) => jordan(d, g, (names, c) => marks(d, names, c)));
    const characters = data.series.flatMap((d) => rows(d, g, oddE8Character));
    a = Object.freeze({
      ...data,
      classes: Object.freeze(classes),
      characters: Object.freeze(characters),
    });
    cache.set(qMod60, a);
  }
  return a;
}

/**
 * Locate a mixed class by the displacement to its returned inverse.
 * Measure in powers of the semisimple component in the cubic or quintic
 * quotient. The input fixes the projected class and any quadratic mark.
 * In characteristic three, cubic offsets belong to the unipotent column.
 * @example
 * const t=oddE8Catalog({qMod60:7});
 * oddE8FromInverse(t.classes.filter(c => c.quintic === 0)[0], 1).quintic; // 2
 */
export function oddE8FromInverse(column: OddE8Class, displacement: number | bigint): OddE8Class {
  const field = column.domain.field;
  if (column.cubic !== undefined && field.qMod60 % 3 === 0) {
    throw new RangeError(
      'Use the marked unipotent column for a cubic offset in characteristic three',
    );
  }
  return fromInverse(oddE8Catalog(field).classes, column, displacement);
}
