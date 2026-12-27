import { rowTimes } from '../../../../algebra/Matrix.js';
import {
  RationalLaurentPolynomial as Fraction,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import { rationalValue, valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import { rationalLeviPolynomialPower } from '../../../levi/shared/LeviCharacters.js';
import { productIndices } from '../../../products/ProductCombinatorics.js';
import {
  adjointE6Catalog,
  type AdjointE6Catalog,
  type E6CharacterSeries,
  type E6ClassFamily,
} from './Catalog.js';
import { e6Factors, type E6Factor } from './Factors.js';
import {
  adjointE6Character,
  type E6CharacterExpression,
  type E6CharacterOptions,
} from './Values.js';
import type { AdjointE6Field } from './Parameters.js';

/** Sign on a mixed involution fibre in its Levi closure. */
export interface E6InvolutionMark {
  /** Partition on the longest chain. All other factors must be regular. */
  readonly partition: '2' | '4' | '22' | '6' | '42' | '222';
  /** Sign of the first local almost character. */
  readonly sign: 1 | -1;
  /** In D₄ or D₅, the pure unipotent label in the Levi closure. */
  readonly pureLabel?: string;
  /** In E₆, the parity of the pure value of ordinary slot 26. */
  readonly parity?: 0 | 1;
}

/** A marked unipotent orbit in a rational semisimple class family. */
export interface E6JordanClass {
  readonly domain: E6ClassFamily;
  /** Names in order of first return, with @j for an isolated determinant comparison. */
  readonly label: string;
  /** Connected unipotent columns on the Frobenius cycles. */
  readonly columns: readonly number[];
  /** Size of the orbit of the unipotent part under the fixed component. */
  readonly orbitSize: number;
  /** Intrinsic cubic exponent at the isolated regular support, independent of the rational torus mark. */
  readonly determinant: 0 | 1 | 2 | undefined;
  /** At p = 3, Lang exponent of the regular class from the unique real origin. */
  readonly regular?: 0 | 1 | 2;
  /** Quadratic comparison, independent of any cubic translation. */
  readonly involution?: E6InvolutionMark;
  readonly classSize: Fraction;
  readonly centralizerOrder: ValuePolynomial;
}

/** One ordinary row per marked parameter in the indicated dual series. */
export interface E6Character {
  readonly domain: E6CharacterSeries;
  /** One-based χ for the common E6 order, native D labels or type A partitions elsewhere. */
  readonly label: string;
  readonly indices: readonly number[];
  readonly degree: Fraction;
  /** Evaluate on a Jordan class in this field branch. Choose each chart independently. */
  expression(column: E6JordanClass, options?: E6CharacterOptions): E6CharacterExpression;
}

/** Character and Jordan families with the multiplicity of each carried by its domain. */
export interface AdjointE6JordanCatalog extends Omit<AdjointE6Catalog, 'classes'> {
  readonly classes: readonly E6JordanClass[];
  readonly characters: readonly E6Character[];
}

/** A Jordan label in the dual frame before restriction to a central kernel. */
export interface E6Weight {
  readonly domain: E6ClassFamily | E6CharacterSeries;
  readonly indices: readonly number[];
}
const factors = new WeakMap<E6Weight | E6JordanClass, readonly E6Factor[]>();
/** Attach the connected unipotent factors before taking a quotient by twists. */
export function connectedWeight(
  domain: E6ClassFamily,
  indices: readonly number[],
  frame: readonly E6Factor[],
): E6Weight {
  const label = Object.freeze({ domain, indices: Object.freeze(indices) });
  factors.set(label, frame);
  return label;
}
/** Resolve the embedded local factors belonging to a public row or class. */
export function e6Frame(label: E6Weight | E6JordanClass): readonly E6Factor[] {
  const result = factors.get(label);
  if (result === undefined) {
    throw new RangeError('Expected an E6 label from adjointE6JordanCatalog');
  }
  return result;
}

/** Tensor local polynomials after substitution at the true component cycle lengths. */
export function tensor(
  frame: readonly E6Factor[],
  entry: (factor: E6Factor, i: number) => ValuePolynomial,
): ValuePolynomial {
  return valueProduct(
    frame.map((f, i) => rationalLeviPolynomialPower(entry(f, i), f.cycle.length)),
  );
}

// On split D4 the principal Green columns distinguish every rational
// class except the regular pair. A cubic stabilizer fixes both of those.
/** Transport split D₄ labels by the induced permutation of rational tori. */
export function triality(f: E6Factor, image: readonly number[], dual: boolean): number[] {
  const { model } = f;
  const { green } = model;
  const permutation = model.tori().map((t) => model.greenIndex(t.word.map((i) => image[i])));
  if (dual) {
    return model.rowLabels.map((_, i) => {
      const target = model.rowLabels.findIndex((_, k) =>
        permutation.every((r, h) => model.traces[r][k] === model.traces[h][i]),
      );
      if (target < 0) {
        throw new Error('Triality did not preserve the D4 torus multiplicities');
      }
      return target;
    });
  }
  return model.classLabels.map((label, i) => {
    if (label.startsWith('62(')) {
      return i;
    }
    const j = model.classLabels.findIndex((_, k) =>
      permutation.every((r, h) => rationalValue(green[r][k]).equals(green[h][i])),
    );
    if (j < 0) {
      throw new Error('Triality did not preserve the D4 Green columns');
    }
    return j;
  });
}

/** Component action on connected unipotent classes or partition labels. */
export function rotation(domain: E6ClassFamily, frame: readonly E6Factor[], dual: boolean = false) {
  const { component, centralizer } = domain;
  if (component === undefined || domain.armOrder === 3) {
    return (indices: readonly number[]) => indices;
  }
  const roots = centralizer.W.simpleroots;
  const image = roots.map((r) => {
    const v = rowTimes(r, component);
    return roots.findIndex((t) => t.every((a, j) => v[j] === a));
  });
  if (domain.type === 'D4') {
    const permutation = triality(frame[0], image, dual);
    return (indices: readonly number[]) => [permutation[indices[0]]];
  }
  const targets = frame.map((f) =>
    frame.findIndex((t) => t.cycle.some((c) => c.includes(image[f.cycle[0][0]]))),
  );
  return (indices: readonly number[]) => targets.map((j) => indices[j]);
}

type Mark = Pick<E6JordanClass, 'determinant' | 'regular' | 'involution'>;
function comparisons(
  domain: E6ClassFamily,
  names: readonly string[],
  columns: readonly number[],
): Mark[] {
  const unique: Mark[] = [{ determinant: undefined }];
  const thirds = [0, 1, 2] as const;
  if (domain.type === 'A2+A2+A2' && names.every((n) => n === '3')) {
    return thirds.map((determinant) => ({ determinant }));
  }
  if (domain.type === 'E6' && domain.field.qMod3 === 0 && columns[0] >= 24) {
    return [{ determinant: undefined, regular: thirds[columns[0] - 24] }];
  }
  const others = names.filter((n) => n !== '2');
  const signs = [1, -1] as const;
  function pair(partition: E6InvolutionMark['partition'], pure?: string): Mark[] {
    return signs.map((sign) => {
      if (pure !== undefined) {
        const pureLabel = pure + ['(11)', '(2)'][Number(sign < 0)];
        return {
          determinant: undefined,
          involution: Object.freeze({ partition, sign, pureLabel }),
        };
      }
      const reverse = partition === '6' && domain.field.form === 'twisted';
      let parity: 0 | 1 = 0;
      const negative = sign < 0;
      if (negative !== reverse) {
        parity = 1;
      }
      return { determinant: undefined, involution: Object.freeze({ partition, sign, parity }) };
    });
  }
  if (domain.type === 'A1+A1+A1+A1' && others.length === 0) {
    return pair('2', '3311');
  }
  if (others.length === 1) {
    const [p] = others;
    if (domain.type === 'A1+A1+A3' && (p === '4' || p === '22')) {
      if (p === '4') {
        return pair(p, '5311');
      }
      return pair(p, '331111');
    }
    if (domain.type === 'A1+A5' && (p === '6' || p === '42' || p === '222')) {
      return pair(p);
    }
  }
  return unique;
}

/** Choose connected columns with their component orbit, optionally retaining every transported label. */
export function jordan(domain: E6ClassFamily, unfold: boolean = false) {
  const frame = e6Factors(domain);
  const rotate = rotation(domain, frame);
  const classes: E6JordanClass[] = [];
  const seen = new Set<string>();
  for (const columns of productIndices(frame.map((f) => f.model.classLabels.length))) {
    if (!unfold && seen.has(columns.join())) {
      continue;
    }
    const image = rotate(columns);
    const orbit = new Set([columns.join(), image.join(), rotate(image).join()]);
    for (const k of orbit) {
      seen.add(k);
    }
    const names = frame.map((f, i) => f.model.classLabels[columns[i]]);
    const marks = comparisons(domain, names, columns);
    const size = rationalValue(tensor(frame, (f, i) => f.model.sizes[columns[i]]));
    const classSize = new Fraction(
      domain.classSize.numerator.mul(size.numerator).mul(orbit.size),
      domain.classSize.denominator * size.denominator * BigInt(marks.length),
    );
    const centralizerOrder = domain.centralizerOrder
      .mul(size.denominator)
      .mul(marks.length)
      .divExact(size.numerator.mul(orbit.size));
    for (const mark of marks) {
      let label = names.join(',') || '1';
      if (mark.determinant !== undefined) {
        label += '@' + mark.determinant;
      } else if (mark.involution !== undefined) {
        label += ['+', '-'][Number(mark.involution.sign < 0)];
      }
      const item: E6JordanClass = Object.freeze({
        domain,
        label,
        columns: Object.freeze(columns),
        classSize,
        centralizerOrder,
        orbitSize: orbit.size,
        ...mark,
      });
      factors.set(item, frame);
      classes.push(item);
    }
  }
  return classes;
}

/** The same ordered local labels and degrees occur before every central restriction. */
export function connectedRows(
  frame: readonly E6Factor[],
  index: E6CharacterSeries['semisimpleDegree'],
) {
  return productIndices(frame.map((f) => f.model.rowLabels.length)).map((indices) => {
    const label = frame.map((f, i) => f.model.rowLabels[indices[i]]).join(',') || '1';
    const local = rationalValue(tensor(frame, (f, i) => f.model.values[indices[i]][0]));
    return { indices, label, degree: new Fraction(index.mul(local.numerator), local.denominator) };
  });
}

function ordinary(domain: E6CharacterSeries) {
  const frame = e6Factors(domain);
  return connectedRows(frame, domain.semisimpleDegree).map(({ indices, label, degree }) => {
    const item: E6Character = Object.freeze({
      domain,
      label,
      indices: Object.freeze(indices),
      degree,
      expression(column: E6JordanClass, options: E6CharacterOptions = {}): E6CharacterExpression {
        return adjointE6Character(item, column, options);
      },
    });
    factors.set(item, frame);
    return item;
  });
}

const catalogs = new WeakMap<AdjointE6Catalog, AdjointE6JordanCatalog>();
/**
 * Attach ordinary and rational unipotent labels to the paired semisimple catalog.
 * For each entry sum domain.multiplicity once, including on a cubic fibre.
 * @example const g = adjointE6JordanCatalog({ form: 'split', qMod3: 2 });
 * g.classes.filter((c) => c.determinant === 1).length; // 1
 */
export function adjointE6JordanCatalog(field: AdjointE6Field): AdjointE6JordanCatalog {
  const catalog = adjointE6Catalog(field);
  let result = catalogs.get(catalog);
  if (result === undefined) {
    result = Object.freeze({
      ...catalog,
      classes: Object.freeze(catalog.classes.flatMap((c) => jordan(c))),
      characters: Object.freeze(catalog.series.flatMap(ordinary)),
    });
    catalogs.set(catalog, result);
  }
  return result;
}
