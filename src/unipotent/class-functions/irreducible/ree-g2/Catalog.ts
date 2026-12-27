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
import type { G2ClassMark } from '../g2/Marks.js';
import type { G2RootArithmetic } from '../g2/RootCoordinates.js';
import {
  almostValue,
  descent,
  fourier,
  gaussSum,
  type ReeG2AlmostLabel,
  type ReeG2Extension,
  type ReeG2Fourier,
} from './Fourier.js';
import {
  inverseMark,
  markedLabel,
  orientation,
  rootLabel,
  shintaniMark,
  splitMark,
  tableLabel,
  type ReeG2ClassMark,
  type ReeG2RootCoordinates,
  type ReeG2ShintaniMark,
} from './Marks.js';
import { expression, familyValues, type ReeG2CharacterExpression } from './Values.js';
import { half, one, zero, reeTori, sqrt3Q, type ReeG2Torus, type ReeG2TorusName } from './Tori.js';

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
  /** Select a fixed label or a regular torus type. T and JT use the table
   * orientation on the unrestricted catalog and B(1) on a marked branch.
   */
  classFamily(label: ReeG2ClassLabel): ReeG2ClassFamily;
  /** Select an ordinary label before choosing a field or cyclic coordinates. */
  characterFamily(label: ReeG2CharacterLabel): ReeG2CharacterFamily;
  /** Signed Deligne–Lusztig Green value on a unipotent class, including empty regular series. */
  greenValue(name: ReeG2TorusName, label: ReeG2UnipotentLabel): Poly;
}

/** Select the parity of m before choosing Q=3^(2m+1), optionally in a transported root frame. */
export interface ReeG2Field {
  readonly mParity: 0 | 1;
  readonly group?: ReeG2Frobenius;
}

/** Ree classes in pinned root coordinates. T=B(1), JT=JB(1) and YT denotes Y₁. */
export interface ReeG2MarkedCatalog extends ReeG2Catalog {
  readonly mParity: 0 | 1;
  /** The exact quadratic Gauss sum (−1)^m i√Q. */
  readonly gauss: Poly;
  /** Six-row twisted dihedral Fourier transform with F² eigenvalues. */
  readonly fourier: ReeG2Fourier;
  /** Transport a generic table label to root coordinates, including both inverse pairs. */
  tableClass(label: ReeG2ClassLabel): ReeG2ClassFamily;
  /** Select T or JT by square sign, or Y by its Lang exponent. */
  markedClass(mark: ReeG2ClassMark): ReeG2ClassFamily;
  /** Recognize the class of A(t)B(u)Z(v) or JB(u) in a supplied finite field. */
  classFromRoots<T>(
    size: number | bigint,
    arithmetic: G2RootArithmetic<T>,
    coordinates: ReeG2RootCoordinates<T>,
  ): ReeG2ClassFamily;
  /** Fuse into split G₂(Q), returning the input to splitG2Catalog(...).markedClass. */
  splitMark(mark: ReeG2ClassMark): G2ClassMark;
  /** Compute the outer class of zσ for the Shintani correspondence N. */
  shintaniMark(mark: ReeG2ClassMark): ReeG2ShintaniMark;
  /** Invert the ordered correspondence on the two signed pairs and the regular triple. */
  classFromShintani(mark: ReeG2ShintaniMark): ReeG2ClassFamily;
  /** Value of one of the two principal or four nonuniform almost characters. */
  almostValue(label: ReeG2AlmostLabel, column: ReeG2ClassFamily): Poly;
  /** Value of the chosen split extension at N(column). For θ₁₀, normalize to
   * i·3^m·√Q at Tσ by default, or at the table representative T^ε σ with 'table-T'.
   * All other extensions use the same normalization in both cases.
   */
  shintaniValue(
    extension: ReeG2Extension,
    column: ReeG2ClassFamily,
    theta10At?: 'T' | 'table-T',
  ): Poly;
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
 * Use intrinsic root labels and the ordered Shintani correspondence for the chosen parity.
 * @example
 * const g=reeG2Catalog({mParity:0});
 * const c=g.markedClass({kind:'JT',sign:1});
 * g.almostValue('D',c); // i√Q
 */
export function reeG2Catalog(field: ReeG2Field): ReeG2MarkedCatalog;
/**
 * Construct all ordinary irreducibles and rational class families of ²G₂(Q).
 * With no parity supplied, T and JT have the generic table orientation for every Q.
 * The coefficient variable is the actual field size Q. For Q=3 this describes
 * the full fixed group of order 1512. Filter zero multiplicities at specialization.
 * @example
 * const g=reeG2Catalog();
 * const value=g.characterFamily('etaS').expression(g.classFamily('J'));
 * value.specialize(27,[1,0]).toBigInt(); // -26n
 */
export function reeG2Catalog(group?: ReeG2Frobenius): ReeG2Catalog;
export function reeG2Catalog(input: ReeG2Field | ReeG2Frobenius = rootdatum('2G2')): ReeG2Catalog {
  let group: ReeG2Frobenius;
  let mParity: 0 | 1 | undefined;
  if (input instanceof ReeG2Frobenius) {
    group = input;
  } else {
    if (input.mParity !== 0 && input.mParity !== 1) {
      throw new RangeError('Expected parity 0 or 1 for m in Q=3^(2m+1)');
    }
    mParity = input.mParity;
    group = input.group ?? rootdatum('2G2');
  }
  if (!(group instanceof ReeG2Frobenius)) {
    throw new TypeError('Expected the characteristic-three Ree isogeny of G₂');
  }
  const eps = orientation(mParity);
  const gauss = gaussSum(eps);
  const tori = reeTori(group, mParity);
  const series = torusSeries(tori);
  const primeToThree = Object.values(tori).reduce((p, x) => p.mul(x.order), one);
  const classes = classFamilies(Object.values(series), primeToThree);
  const values = new Map(classes.map((c) => [c, familyValues(series, c, gauss)]));

  function family(column: ReeG2ClassFamily) {
    const value = values.get(column);
    if (value === undefined) {
      throw new RangeError('Choose a class from the same ²G₂ catalog');
    }
    return value;
  }

  const characters = expansions(series).map((row): ReeG2CharacterFamily => {
    function evaluate(column: ReeG2ClassFamily, project: boolean) {
      return expression(mParity, family(column), row, column, project);
    }
    return Object.freeze({
      label: row.label,
      domain: row.domain,
      uniform: row.character !== 'family',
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

  const catalog: ReeG2Catalog = Object.freeze({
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
  if (mParity === undefined) {
    return catalog;
  }

  const parity = mParity;
  const marked: ReeG2MarkedCatalog = {
    ...catalog,
    mParity,
    gauss,
    fourier,
    splitMark,
    tableClass(label: ReeG2ClassLabel): ReeG2ClassFamily {
      return catalog.classFamily(tableLabel(label, eps));
    },
    markedClass(mark: ReeG2ClassMark): ReeG2ClassFamily {
      return catalog.classFamily(markedLabel(mark));
    },
    classFromRoots<T>(
      size: number | bigint,
      arithmetic: G2RootArithmetic<T>,
      coordinates: ReeG2RootCoordinates<T>,
    ): ReeG2ClassFamily {
      return catalog.classFamily(rootLabel(size, parity, arithmetic, coordinates));
    },
    shintaniMark(mark: ReeG2ClassMark): ReeG2ShintaniMark {
      return shintaniMark(mark, eps);
    },
    classFromShintani(mark: ReeG2ShintaniMark): ReeG2ClassFamily {
      return marked.markedClass(inverseMark(mark, eps));
    },
    almostValue(label: ReeG2AlmostLabel, column: ReeG2ClassFamily): Poly {
      return almostValue(family(column), label);
    },
    shintaniValue(
      extension: ReeG2Extension,
      column: ReeG2ClassFamily,
      theta10At: 'T' | 'table-T' = 'T',
    ): Poly {
      const data = family(column);
      if (extension === '1') {
        return one;
      }
      if (extension === 'St') {
        return catalog.characterFamily('xi3').expression(column).terms[0]?.coefficient ?? zero;
      }
      // The published sign is anchored at T^ε σ. At the pinned Tσ the
      // multiplier of ΛU₀ is −ε, since the two values are opposite.
      let sign: 1 | -1 = -1;
      if (theta10At === 'T' && eps === -1) {
        sign = 1;
      }
      return descent(data, extension, sign);
    },
  };
  return Object.freeze(marked);
}
