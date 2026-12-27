import type { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { splitF4Catalog, type SplitF4Catalog, type F4CharacterSeries } from './Catalog.js';
import { localFactors, type PrimeBranch } from './Factors.js';
import { frame, jordanRows, withPrincipal, type Column } from './Fourier.js';
import { jordanColumns, type F4JordanClass } from './Jordan.js';
import { almostValue, type F4ClassComparison } from './Mixed.js';
import type { SplitF4Field } from './Parameters.js';
import { expression, type F4CharacterExpression, type F4ValueMarks } from './Values.js';

/** One ordinary Jordan label for each admissible orbit of the dual series. */
export interface F4CharacterFamily {
  readonly domain: F4CharacterSeries;
  /** Partition labels in type A and native CHEVIE labels otherwise, in the dual component order. */
  readonly label: string;
  readonly degree: RationalLaurentPolynomial;
  readonly multiplicity: RationalLaurentPolynomial;
  /** True when the principal Weyl sum gives the entire character. */
  readonly uniform: boolean;
  /** Evaluate the torus projection, also on a nonuniform family. */
  uniformProjection(column: F4JordanClass, marks?: F4ValueMarks): F4CharacterExpression;
  /**
   * Compute an individual symbolic character value on the marked column.
   * @throws RangeError for an incompatible torus chart, column or transposition comparison.
   */
  expression(column: F4JordanClass, marks?: F4ValueMarks): F4CharacterExpression;
}

/** Ordinary characters and rational Jordan classes with the original split F4 lattice domains. */
export interface SplitF4OrdinaryCatalog {
  readonly semisimple: SplitF4Catalog;
  /** Zero denotes characteristic above three. */
  readonly characteristic: PrimeBranch;
  readonly classes: readonly F4JordanClass[];
  readonly characters: readonly F4CharacterFamily[];
  /** Select a rational column within the class-side parameter domain. */
  classFamily(id: string, label: string): F4JordanClass;
  /** Select by a dual domain id and one unipotent label on its centralizer. */
  characterFamily(id: string, label: string): F4CharacterFamily;
  /** Number of principal almost coordinates per orbit in a given series. */
  uniformRank(id: string): number;
  /** Evaluate an ambient unipotent almost character in the zero-based Alvis–Carter order. */
  almostValue(
    index: number,
    column: F4JordanClass,
    comparison?: F4ClassComparison,
  ): CyclotomicHalfPolynomial;
}

/** Bad-prime branch of the split group, with zero denoting p>3. */
export function f4Characteristic(field: SplitF4Field): PrimeBranch {
  if (field.qMod12 % 2 === 0) {
    return 2;
  }
  if (field.qMod12 % 3 === 0) {
    return 3;
  }
  return 0;
}

function find<T extends F4JordanClass | F4CharacterFamily>(
  families: readonly T[],
  id: string,
  label: string,
): T {
  const entry = families.find((f) => f.domain.id === id && f.label === label);
  if (!entry) {
    throw new RangeError('Unknown marked F4 label on this field branch');
  }
  return entry;
}

/**
 * Build the split F4 ordinary families before fixing the field or torus coordinates.
 * Select a family from each side of this catalog. The two domain ids use dual pinnings.
 * @example
 * const g = splitF4OrdinaryCatalog({qMod12:1});
 * const row = g.characterFamily('T:1','1');
 * const x = row.expression(g.classFamily('T:1','1'));
 * x.terms.length; // 1152
 * @example
 * const g = splitF4OrdinaryCatalog({ qMod12: 3 });
 * const c = g.classFamily('0.1.2.15:1', '531(z)');
 * const row = g.characterFamily('1.2.3.13:1', 'B2:1.1');
 * row.expression(c).specialize(3).a.toBigInt(); // -36n, including the signed Spin₉ return
 */
export function splitF4OrdinaryCatalog(field: SplitF4Field): SplitF4OrdinaryCatalog {
  const semisimple = splitF4Catalog(field);
  const characteristic = f4Characteristic(field);
  const factors = localFactors(semisimple.group, characteristic);
  const columns = jordanColumns();
  const ambient = factors(semisimple.classes.find((c) => c.type === 'F4')!)[0].model;
  const marked = new Map<F4JordanClass, Column>();
  const dimensions = new Map<string, number>();

  for (const domain of semisimple.classes) {
    const data = frame(domain, factors(domain));
    for (const column of columns(domain, data.factors)) {
      marked.set(column.family, withPrincipal(data, column));
    }
  }
  function resolve(c: F4JordanClass) {
    const column = marked.get(c);
    if (!column) {
      throw new RangeError('Use a marked class from this split F4 catalog');
    }
    return column;
  }
  const classes = Object.freeze([...marked.keys()]);
  const characters: F4CharacterFamily[] = [];
  for (const domain of semisimple.series) {
    const data = frame(domain, factors(domain));
    dimensions.set(
      domain.id,
      data.factors.reduce((n, f) => n * f.model.principal, 1),
    );
    for (const row of jordanRows(domain, data, ambient)) {
      const { label, degree, uniform } = row;
      characters.push(
        Object.freeze({
          label,
          domain,
          degree,
          uniform,
          multiplicity: domain.multiplicity,
          uniformProjection(
            column: F4JordanClass,
            marks: F4ValueMarks = {},
          ): F4CharacterExpression {
            return expression(row, resolve(column), ambient, marks, true);
          },
          expression(column: F4JordanClass, marks: F4ValueMarks = {}): F4CharacterExpression {
            return expression(row, resolve(column), ambient, marks, false);
          },
        }),
      );
    }
  }
  return Object.freeze({
    semisimple,
    characteristic,
    classes,
    characters: Object.freeze(characters),
    classFamily(id: string, label: string): F4JordanClass {
      return find(classes, id, label);
    },
    characterFamily(id: string, label: string): F4CharacterFamily {
      return find(characters, id, label);
    },
    uniformRank(id: string): number {
      const rank = dimensions.get(id);
      if (rank === undefined) {
        throw new RangeError('Unknown F4 series');
      }
      return rank;
    },
    almostValue(
      index: number,
      column: F4JordanClass,
      comparison: F4ClassComparison = {},
    ): CyclotomicHalfPolynomial {
      return almostValue(ambient, index, resolve(column), comparison);
    },
  });
}
