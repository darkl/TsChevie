import type { CyclotomicHalfPolynomial as Poly } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { ReeG2Frobenius } from '../../../../rootdata/ReeFrobenius.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import {
  expansions,
  green,
  torusSeries,
  type InvolutionLabel,
  type ReeG2CharacterLabel,
  type ReeG2UnipotentLabel,
  type Series,
} from './Green.js';
import { expression, type ReeG2CharacterExpression } from './Values.js';
import { half, one, reeTori, sqrt3Q, type ReeG2Torus, type ReeG2TorusName } from './Tori.js';

/** Fixed rational marks and regular semisimple torus families of ²G₂. */
export type ReeG2ClassLabel = ReeG2UnipotentLabel | InvolutionLabel | ReeG2TorusName;

/** One rational class for a fixed mark, or one per regular orbit of the indicated torus. */
export type ReeG2ClassFamily = {
  readonly multiplicity: Poly;
  readonly classSize: Poly;
  readonly centralizerOrder: Poly;
} & (
  | { readonly kind: 'unipotent'; readonly label: ReeG2UnipotentLabel; readonly domain: undefined }
  | { readonly kind: 'involution'; readonly label: InvolutionLabel; readonly domain: undefined }
  | { readonly kind: 'regular'; readonly label: ReeG2TorusName; readonly domain: ReeG2Torus }
);

/** Ordinary irreducibles with the indicated label and regular dual orbit, if present. */
export interface ReeG2CharacterFamily {
  readonly label: ReeG2CharacterLabel;
  /** Supply character coordinates only for η families. */
  readonly domain: ReeG2Torus | undefined;
  readonly multiplicity: Poly;
  readonly degree: Poly;
  /** Whether this irreducible lies in the span of ordinary Deligne–Lusztig characters. */
  readonly uniform: boolean;
  /** Full ordinary value including signed rational contrasts. */
  expression(column: ReeG2ClassFamily): ReeG2CharacterExpression;
  /** Projection onto the ordinary Deligne–Lusztig span alone. */
  uniformExpression(column: ReeG2ClassFamily): ReeG2CharacterExpression;
}

/** Symbolic parameters for the full Ree fixed groups at Q=3^(2m+1), m≥0. */
export interface ReeG2Catalog {
  readonly group: ReeG2Frobenius;
  readonly order: Poly;
  /** Positive √(3Q) in the cyclotomic half-power ring. */
  readonly sqrt3Q: Poly;
  readonly classes: readonly ReeG2ClassFamily[];
  readonly characters: readonly ReeG2CharacterFamily[];
  /** Select a rational torus with its regular orbit constraints and dual pairing. */
  torus(name: ReeG2TorusName): ReeG2Torus;
  /** Select a rational class by Ward's mark or by regular torus type. */
  classFamily(label: ReeG2ClassLabel): ReeG2ClassFamily;
  /** Select an ordinary label before choosing a field or cyclic coordinates. */
  characterFamily(label: ReeG2CharacterLabel): ReeG2CharacterFamily;
  /** Signed Deligne–Lusztig Green value on a unipotent class, including empty regular series. */
  greenValue(name: ReeG2TorusName, label: ReeG2UnipotentLabel): Poly;
}

function classFamilies(series: readonly Series[], primeToThree: Poly): readonly ReeG2ClassFamily[] {
  const classes: ReeG2ClassFamily[] = [];
  const unipotent = (label: ReeG2UnipotentLabel, centralizerOrder: Poly, classSize: Poly) => {
    classes.push(
      Object.freeze({
        kind: 'unipotent',
        label,
        domain: undefined,
        multiplicity: one,
        classSize,
        centralizerOrder,
      }),
    );
  };
  const involution = (label: InvolutionLabel, centralizerOrder: Poly, classSize: Poly) => {
    classes.push(
      Object.freeze({
        kind: 'involution',
        label,
        domain: undefined,
        multiplicity: one,
        classSize,
        centralizerOrder,
      }),
    );
  };

  unipotent('1', primeToThree.shift(3), one);
  unipotent('X', one.shift(3), primeToThree);
  for (const label of ['T', 'T^-1'] as const) {
    unipotent(label, one.shift(2).scale(2), primeToThree.shift(1).scale(half));
  }
  for (const label of ['Y', 'YT', 'YT^-1'] as const) {
    unipotent(label, one.shift(1).scale(3), primeToThree.shift(2).scale(new Rational(1, 3)));
  }

  const D = one.shift(2).add(one.shift(1).scale(-1)).add(one);
  involution('J', one.shift(3).add(one.shift(1).scale(-1)), D.shift(2));
  for (const label of ['JT', 'JT^-1'] as const) {
    involution(label, one.shift(1).scale(2), primeToThree.shift(2).scale(half));
  }

  for (const { torus, degree } of series) {
    classes.push(
      Object.freeze({
        kind: 'regular',
        label: torus.name,
        domain: torus,
        multiplicity: torus.multiplicity,
        classSize: degree.shift(3),
        centralizerOrder: torus.order,
      }),
    );
  }
  return Object.freeze(classes);
}

function lookup<T extends { readonly label: string }>(families: readonly T[], label: string) {
  const family = families.find((x) => x.label === label);
  if (family === undefined) {
    throw new RangeError(`Unknown ²G₂ family ${label}`);
  }
  return family;
}

/**
 * Construct all ordinary irreducibles and rational class families of ²G₂(Q).
 * The coefficient variable is the actual field size Q. For Q=3 this describes
 * the full fixed group of order 1512. Filter zero multiplicities at specialization.
 * @example
 * const g=reeG2Catalog();
 * const value=g.characterFamily('etaS').expression(g.classFamily('J'));
 * value.specialize(27,[1,0]).toBigInt(); // -26n
 */
export function reeG2Catalog(group: ReeG2Frobenius = rootdatum('2G2')): ReeG2Catalog {
  if (!(group instanceof ReeG2Frobenius)) {
    throw new TypeError('Expected the characteristic-three Ree isogeny of G₂');
  }
  const tori = reeTori(group);
  const series = torusSeries(tori);
  const primeToThree = Object.values(tori).reduce((p, x) => p.mul(x.order), one);
  const classes = classFamilies(Object.values(series), primeToThree);
  const characters = expansions(series).map((row): ReeG2CharacterFamily => {
    function evaluate(column: ReeG2ClassFamily, project: boolean) {
      if (!classes.includes(column)) {
        throw new RangeError('Choose a class from the same ²G₂ catalog');
      }
      return expression(group, row, column, project);
    }
    return Object.freeze({
      label: row.label,
      domain: row.domain,
      uniform: row.pair === undefined,
      degree: evaluate(classes[0], false).terms[0].coefficient,
      multiplicity: row.domain?.multiplicity ?? one,
      expression: (column: ReeG2ClassFamily) => evaluate(column, false),
      uniformExpression: (column: ReeG2ClassFamily) => evaluate(column, true),
    });
  });
  function findSeries(name: ReeG2TorusName) {
    if (!Object.hasOwn(series, name)) {
      throw new RangeError('Unknown ²G₂ torus');
    }
    return series[name];
  }
  return Object.freeze({
    group,
    order: primeToThree.shift(3),
    sqrt3Q,
    classes,
    characters: Object.freeze(characters),
    classFamily: (label: ReeG2ClassLabel) => lookup(classes, label),
    characterFamily: (label: ReeG2CharacterLabel) => lookup(characters, label),
    torus: (name: ReeG2TorusName) => findSeries(name).torus,
    greenValue: (name: ReeG2TorusName, label: ReeG2UnipotentLabel) =>
      green(findSeries(name), label),
  });
}
