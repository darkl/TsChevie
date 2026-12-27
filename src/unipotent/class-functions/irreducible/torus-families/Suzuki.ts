import type { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { fieldParameter } from '../../../../rootdata/ReeFrobenius.js';
import { reeF4FieldPolynomial as inField } from '../../../exceptional/ReeF4Green.js';
import { valueQuotient } from '../../../green/factorization/GreenPolynomials.js';
import {
  familyByLabel,
  one,
  orbitDomain,
  orbitExpression,
  orbitTerm,
  zero,
  type TorusOrbitDomain,
  type TorusOrbitExpression,
  type TorusOrbitTerm,
} from './Orbits.js';
import {
  minus,
  plus,
  split,
  suzukiCorrection,
  suzukiDirection,
  suzukiGreen,
  suzukiLocal,
  suzukiPowers,
  suzukiWeights,
} from './SuzukiLocal.js';

/** Q=2t² with t=2^m. Omit the parity to use the formulas for every m≥0. */
export interface SuzukiField {
  readonly mParity?: 0 | 1;
}

type TorusLabel = 'split' | 'plus' | 'minus';

/** Maximal Suzuki torus, with the same cyclic generator pairing for points and characters. */
export interface SuzukiTorus {
  /** Orders Q−1, Q+2t+1 and Q−2t+1 respectively. */
  readonly label: TorusLabel;
  readonly order: Value;
  readonly inductionSign: 1 | -1;
  /** Nonzero residues up to the rational normalizer. */
  readonly domain: TorusOrbitDomain;
}

/** Unipotent class or regular semisimple orbit in ²B₂(Q). */
export interface SuzukiClassFamily {
  /** The inverse order-four classes + and − are the published u₂ and u₃ respectively. */
  readonly label: '1' | 'involution' | '+' | '-' | TorusLabel;
  readonly domain: TorusOrbitDomain;
  readonly centralizerOrder: Value;
  readonly classSize: Value;
}

/** Ordinary Suzuki family, including the two individual cuspidal unipotent rows. */
export interface SuzukiCharacterFamily {
  /** On the regular class + the rows + and − take the values it and −it respectively. */
  readonly label: '1' | '+' | '-' | 'St' | TorusLabel;
  readonly domain: TorusOrbitDomain;
  readonly degree: Value;
  /** Exact ordinary value, with cyclic pairing in turns. */
  expression(column: SuzukiClassFamily): TorusOrbitExpression;
  /** Projection onto the three torus inductions and the regular semisimple series. */
  uniformExpression(column: SuzukiClassFamily): TorusOrbitExpression;
}

/** Symbolic rows, marked columns and Green coefficients of the full Suzuki fixed group. */
export interface SuzukiCatalog {
  /** Undefined when both parities of the field exponent m are admissible. */
  readonly mParity: 0 | 1 | undefined;
  readonly order: Value;
  readonly classes: readonly SuzukiClassFamily[];
  readonly characters: readonly SuzukiCharacterFamily[];
  readonly tori: readonly SuzukiTorus[];
  /** Rows in tori order, columns in the order 1, involution, +, −. */
  readonly green: readonly (readonly Value[])[];
  /** Select a class, including its orbit conditions. */
  classFamily(label: SuzukiClassFamily['label']): SuzukiClassFamily;
  /** Select an ordinary row, including its dual orbit conditions. */
  characterFamily(label: SuzukiCharacterFamily['label']): SuzukiCharacterFamily;
}

// GenericCharacterTables orders the two nonsplit tori oppositely to the relative ²F₄ rows.
const localIndex = { split: 0, plus: 2, minus: 1 };
const orders = { split, plus, minus };
const torusLabels = ['split', 'plus', 'minus'] as const;
const pureClasses = ['1', 'involution', '+', '-'] as const;
const pureRows = ['1', '+', '-', 'St'] as const;

function constant(value: Value): TorusOrbitTerm[] {
  if (value.isZero) {
    return [];
  }
  return [orbitTerm(value, [[zero]], one)];
}

function unipotentTerms(
  label: (typeof pureRows)[number],
  column: SuzukiClassFamily,
  ordered: boolean,
) {
  const weights = suzukiWeights(label);
  const target = column.label;
  if (target === 'split' || target === 'plus' || target === 'minus') {
    const norm = column.domain.actions.length;
    return constant(one.scale(new Rational(norm * weights[localIndex[target]], 4)));
  }
  const projection = suzukiGreen(target).reduce(
    (s, g, i) => s.add(g.scale(new Rational(weights[i], 4))),
    zero,
  );
  if (!ordered) {
    return constant(projection);
  }
  const sigma = suzukiDirection(label) * suzukiDirection(target);
  return constant(projection.add(suzukiCorrection(sigma)));
}

function torusTerms(torus: SuzukiTorus, column: SuzukiClassFamily) {
  const { label, inductionSign, domain } = torus;
  if (column.domain.moduli.length === 0) {
    return constant(suzukiGreen(column.label)[localIndex[label]].scale(inductionSign));
  }
  if (column.label !== label) {
    return [];
  }
  return domain.actions.map((A) => orbitTerm(one.scale(inductionSign), A, torus.order));
}

/**
 * Construct ²B₂(Q) before choosing Q. Nonzero torus residues are taken modulo inversion
 * and, for either nonsplit torus, the Q-power action. At Q=2 the split and minus
 * families have multiplicity zero. The five remaining rows belong to the full group.
 * @example
 * const G = suzukiCatalog();
 * G.characterFamily('+').degree.evaluate(8).toBigInt(); // 14n
 */
export function suzukiCatalog({ mParity }: SuzukiField = {}): SuzukiCatalog {
  if (mParity !== undefined && mParity !== 0 && mParity !== 1) {
    throw new RangeError('Expected parity 0 or 1 for the Suzuki exponent m');
  }
  function validate(size: number | bigint) {
    const { m } = fieldParameter(size, 2);
    if (mParity !== undefined && m % 2 !== mParity) {
      throw new RangeError('Field size lies outside the selected Suzuki parity');
    }
  }

  const local = suzukiLocal();
  const order = local.columns['1'];
  const fixed = orbitDomain(validate, [], [[]], one);
  const tori = torusLabels.map((label): SuzukiTorus => {
    const d = inField(orders[label]);
    const powers = suzukiPowers(label === 'split');
    const count = d.add(one.scale(-1)).scale(new Rational(1, powers.length));
    const domain = orbitDomain(
      validate,
      [d],
      powers.map((x) => [[x]]),
      count,
      [one],
    );
    let inductionSign: 1 | -1 = -1;
    if (label === 'split') {
      inductionSign = 1;
    }
    return Object.freeze({ label, order: d, domain, inductionSign });
  });
  const classes: SuzukiClassFamily[] = [];
  const characters: SuzukiCharacterFamily[] = [];

  function addRow(
    label: SuzukiCharacterFamily['label'],
    domain: TorusOrbitDomain,
    degree: Value,
    values: (c: SuzukiClassFamily, ordered: boolean) => readonly TorusOrbitTerm[],
  ) {
    function expression(c: SuzukiClassFamily, kind: TorusOrbitExpression['kind']) {
      if (!classes.includes(c)) {
        throw new RangeError('Select a class from the same Suzuki catalog');
      }
      return orbitExpression(domain, c.domain, values(c, kind === 'irreducible'), kind);
    }
    characters.push(
      Object.freeze({
        label,
        degree,
        domain,
        expression: (c: SuzukiClassFamily) => expression(c, 'irreducible'),
        uniformExpression: (c: SuzukiClassFamily) => expression(c, 'uniform-projection'),
      }),
    );
  }

  for (const label of pureClasses) {
    const z = local.columns[label];
    classes.push(
      Object.freeze({
        label,
        domain: fixed,
        centralizerOrder: inField(z),
        classSize: inField(valueQuotient([order], z)),
      }),
    );
  }
  for (const label of pureRows) {
    addRow(label, fixed, inField(local.rows[label]), (c, ordered) =>
      unipotentTerms(label, c, ordered),
    );
  }
  const columns = pureClasses.map(suzukiGreen);
  const green = tori.map((torus) => Object.freeze(columns.map((c) => c[localIndex[torus.label]])));
  for (const torus of tori) {
    const { label, domain } = torus;
    const z = orders[label];
    classes.push(
      Object.freeze({
        label,
        domain,
        centralizerOrder: torus.order,
        classSize: inField(order.divExact(z)),
      }),
    );
    addRow(label, domain, inField(local.odd.divExact(z)), (c) => torusTerms(torus, c));
  }
  return Object.freeze({
    mParity,
    order: inField(order),
    tori: Object.freeze(tori),
    green: Object.freeze(green),
    classes: Object.freeze(classes),
    characters: Object.freeze(characters),
    classFamily: (label: SuzukiClassFamily['label']) => familyByLabel(classes, label),
    characterFamily: (label: SuzukiCharacterFamily['label']) => familyByLabel(characters, label),
  });
}
