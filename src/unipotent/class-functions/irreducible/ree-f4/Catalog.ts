import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { ONE, q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { valueQuotient } from '../../../green/factorization/GreenPolynomials.js';
import { reeColumn, reeProviders, type ReeColumnValues } from './Green.js';
import { reeExpression, type ReeF4CharacterExpression } from './Values.js';
import { parameterDomain, type ReeF4Domain } from './Parameters.js';
import { reeStrata, type ReeF4Type } from './Strata.js';
import { field, inField, reeGeometry, split, t, unitary, type ReeF4Torus } from './Tori.js';

/** Branch for Q=2^(2m+1). Even m includes the full fixed group at Q=2. */
export interface ReeF4Field {
  readonly mParity: 0 | 1;
}

/** Rational Jordan family. A local label specifies one marked unipotent class. */
export interface ReeF4ClassFamily {
  readonly domain: ReeF4Domain;
  /** Native pure label, or the indicated label inside the connected centralizer. */
  readonly label: string;
  readonly centralizerOrder: Value;
  readonly classSize: Value;
}

/** Ordinary character family, with independent cyclic coordinates on the dual side. */
export interface ReeF4CharacterFamily {
  readonly domain: ReeF4Domain;
  /** Unipotent label in the dual centralizer. The two Suzuki cuspidals are ordered by fusion. */
  readonly label: string;
  readonly degree: Value;
  /** Ordinary character with the signed Suzuki and cubic contributions. */
  expression(column: ReeF4ClassFamily): ReeF4CharacterExpression;
  /** Orthogonal projection onto the span of the rational torus inductions. */
  uniformExpression(column: ReeF4ClassFamily): ReeF4CharacterExpression;
}

/** Jordan classes and ordinary series of the full Ree group in a fixed parity branch. */
export interface ReeF4Catalog extends ReeF4Field {
  readonly order: Value;
  readonly tori: readonly ReeF4Torus[];
  /** The eighteen semisimple parameter domains on classes. */
  readonly semisimple: readonly ReeF4Domain[];
  /** The eighteen dual domains with coroot exclusions. */
  readonly series: readonly ReeF4Domain[];
  /** Ambient unipotent almost character in native zero-based slot order. */
  almostValue(index: number, column: ReeF4ClassFamily): Value;
  readonly classes: readonly ReeF4ClassFamily[];
  readonly characters: readonly ReeF4CharacterFamily[];
  /** Select a marked local class, defaulting to the semisimple representative. */
  classFamily(type: ReeF4Type, label?: string): ReeF4ClassFamily;
  /** Select a unipotent row of the dual centralizer, using native labels for type 1. */
  characterFamily(type: ReeF4Type, label: string): ReeF4CharacterFamily;
}

function oddPart(x: LaurentPolynomial) {
  return x.pow(6).add(1).mul(x.pow(4).sub(1)).mul(x.pow(3).add(1)).mul(x.sub(1));
}
const order = oddPart(q).shift(12);
const tOdd = oddPart(field);
const tOrder = tOdd.mul(field.pow(12));

// Local centralizers and unipotent degrees in t. The same central factor
// enters the mixed centralizers and the odd part of the Jordan degree index.
function proper(domain: ReeF4Domain): {
  readonly odd: LaurentPolynomial;
  readonly rows: Readonly<Record<string, LaurentPolynomial>>;
  readonly columns: Readonly<Record<string, LaurentPolynomial>>;
} {
  const d = domain.charts[0].denominator;
  switch (domain.factor) {
    case 'Suzuki': {
      const odd = d.mul(split).mul(field.pow(2).add(1));
      const eta = t.mul(split);
      const regular = field.mul(2).mul(d);
      return {
        odd,
        rows: { '1': ONE, '+': eta, '-': eta, St: field.pow(2) },
        columns: {
          '1': odd.mul(field.pow(2)),
          involution: d.mul(field.pow(2)),
          '+': regular,
          '-': regular,
        },
      };
    }
    case 'SL2': {
      const odd = d.mul(split).mul(unitary);
      return {
        odd,
        rows: { '1': ONE, St: field },
        columns: { '1': odd.mul(field), regular: d.mul(field) },
      };
    }
    case 'SU3': {
      const odd = split.mul(unitary).mul(field.pow(3).add(1));
      const regular = field.pow(2).mul(3);
      return {
        odd,
        rows: { '1': ONE, lambda: field.mul(split), St: field.pow(3) },
        columns: {
          '1': odd.mul(field.pow(3)),
          transvection: field.pow(3).mul(unitary),
          'regular:0': regular,
          'regular:1': regular,
          'regular:2': regular,
        },
      };
    }
    case 'torus': {
      const odd = d.pow(domain.moduli.length);
      return { odd, rows: { '1': ONE }, columns: { '1': odd } };
    }
    case 'ambient':
      throw new Error('Expected a proper Ree centralizer');
  }
}

function select<T extends ReeF4ClassFamily | ReeF4CharacterFamily>(
  families: readonly T[],
  type: ReeF4Type,
  label: string,
) {
  const result = families.find((f) => f.domain.type === type && f.label === label);
  if (result === undefined) {
    throw new RangeError(`Unknown Ree F4 label ${label} in type ${type}`);
  }
  return result;
}

/**
 * Symbolic classes and irreducibles of ²F₄(Q) in the long-first paired basis.
 * The cyclic coordinates belong to the returned domain. A change of external
 * torus generator needs a comparison with that basis.
 * @example
 * const G = reeF4Catalog({ mParity: 1 });
 * G.classFamily(5, 'regular:1').centralizerOrder.evaluate(8).toBigInt(); // 192n
 */
export function reeF4Catalog({ mParity }: ReeF4Field): ReeF4Catalog {
  if (mParity !== 0 && mParity !== 1) {
    throw new RangeError('Expected parity 0 or 1 for the Ree field exponent m');
  }
  const strata = reeStrata(mParity);
  const semisimple = Object.freeze(strata.map((s) => parameterDomain(s, mParity, 'class')));
  const series = Object.freeze(strata.map((s) => parameterDomain(s, mParity, 'character')));
  const { V } = reeProviders();
  const classes: ReeF4ClassFamily[] = [];
  const characters: ReeF4CharacterFamily[] = [];

  const values = new Map<ReeF4ClassFamily, ReeColumnValues>();
  function data(column: ReeF4ClassFamily) {
    const entry = values.get(column);
    if (entry === undefined) {
      throw new RangeError('Choose a class from this Ree F4 catalog');
    }
    return entry;
  }

  function character(domain: ReeF4Domain, label: string, degree: Value) {
    const row = { domain, label, degree };
    characters.push(
      Object.freeze({
        ...row,
        expression: (c: ReeF4ClassFamily) => reeExpression(row, c, data(c), true),
        uniformExpression: (c: ReeF4ClassFamily) => reeExpression(row, c, data(c), false),
      }),
    );
  }

  for (const [i, column] of semisimple.entries()) {
    if (column.type === 1) {
      for (const [j, label] of V.columnNames.entries()) {
        const size = V.cardClass[j];
        classes.push(
          Object.freeze({
            domain: column,
            label,
            classSize: Value.of(size),
            centralizerOrder: Value.of(valueQuotient([order], size)),
          }),
        );
      }
      for (const [j, label] of V.rowNames.entries()) {
        character(series[i], label, V.scalar[j][0]);
      }
      continue;
    }

    const local = proper(column);
    const index = tOdd.divExact(local.odd);
    for (const [label, centralizer] of Object.entries(local.columns)) {
      classes.push(
        Object.freeze({
          domain: column,
          label,
          centralizerOrder: inField(centralizer),
          classSize: inField(valueQuotient([tOrder], centralizer)),
        }),
      );
    }
    for (const [label, degree] of Object.entries(local.rows)) {
      character(series[i], label, inField(index.mul(degree)));
    }
  }

  for (const c of classes) {
    values.set(c, reeColumn(c));
  }
  function almostValue(index: number, column: ReeF4ClassFamily): Value {
    if (!Number.isSafeInteger(index) || index < 0 || index >= V.rowNames.length) {
      throw new RangeError('Expected a Ree F4 almost-character slot in 0 through 20');
    }
    return data(column).ambient().almost[index];
  }
  return Object.freeze({
    almostValue,
    mParity,
    order: Value.of(order),
    tori: reeGeometry().tori,
    semisimple,
    series,
    classes: Object.freeze(classes),
    characters: Object.freeze(characters),
    classFamily: (type: ReeF4Type, label = '1') => select(classes, type, label),
    characterFamily: (type: ReeF4Type, label: string) => select(characters, type, label),
  });
}
