import type { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { finiteField } from '../../../../algebra/FiniteField.js';
import { Rational } from '../../../../algebra/Rational.js';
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

type Residue = 0 | 1 | 2 | 3;
type Form = 'split' | 'nonsplit';
type Matrix = readonly (readonly Value[])[];

/**
 * Select a quadratic plane and central form. PSO and PGO denote the full
 * rational quotients of GSO and GO by scalars. The suffix -image denotes
 * the finite image of SO or O. Omega is the image of Spin and POmega its
 * projective image. A residue modulo four resolves the orders of the
 * image tori and the inversion-fixed subgroups.
 */
export type OrthogonalPlaneOptions = { readonly form: Form } & (
  | { readonly group: 'SO' | 'PSO' | 'Spin' | 'GSO' | 'GSpin' | 'GO'; readonly qMod4?: Residue }
  | {
      readonly group: 'O' | 'PGO' | 'PSO-image' | 'PO-image' | 'Omega' | 'POmega';
      readonly qMod4: Residue;
    }
);

/** Classes of a connected torus or of its extension by the rational reflection. */
export interface OrthogonalPlaneClassFamily {
  /** The connected catalog has just torus. In a full group, outer digits parameterize coinvariants. */
  readonly label: 'torus' | 'fixed' | 'pair' | 'outer';
  readonly domain: TorusOrbitDomain;
  readonly classSize: Value;
  readonly centralizerOrder: Value;
}

/** A linear torus character, a signed extension or an irreducible induction. */
export interface OrthogonalPlaneCharacterFamily {
  /** The signs give the value on the chosen reflection with outer digit zero. */
  readonly label: 'torus' | '+' | '-' | 'induced';
  readonly domain: TorusOrbitDomain;
  readonly degree: Value;
  /** Pair the character and class digits in the chosen torus coordinates. */
  expression(column: OrthogonalPlaneClassFamily): TorusOrbitExpression;
}

/** Symbolic ordinary rows and columns of one form of the orthogonal plane. */
export interface OrthogonalPlaneCatalog {
  readonly group: OrthogonalPlaneOptions['group'];
  readonly form: Form;
  /** Undefined when the same catalog covers every field. */
  readonly qMod4: Residue | undefined;
  readonly order: Value;
  readonly torusOrder: Value;
  readonly classes: readonly OrthogonalPlaneClassFamily[];
  readonly characters: readonly OrthogonalPlaneCharacterFamily[];
  /** Select a class family in the chosen form. */
  classFamily(label: OrthogonalPlaneClassFamily['label']): OrthogonalPlaneClassFamily;
  /** Select an ordinary family, retaining the extension sign. */
  characterFamily(label: OrthogonalPlaneCharacterFamily['label']): OrthogonalPlaneCharacterFamily;
}

const q = one.shift(1);
const scalar = q.add(one.scale(-1));
const half = new Rational(1, 2);
const axis = [[one]];
const plane = [
  [one, zero],
  [zero, one],
];

// In torus coordinates A the fixed row and fixed class use the same
// embedding I. Outer classes use a section J of A/(1−σ)A instead.
interface Reflection {
  readonly action: Matrix;
  readonly exclude: readonly Value[];
  readonly fixedOrder: Value;
  readonly fixed: Matrix;
  readonly outer: Matrix;
  readonly outerSize: Value;
}

interface Torus {
  readonly modulus: Value;
  readonly order: Value;
  readonly basis: Matrix;
  readonly reflection?: Reflection;
}

function units(split: boolean, full: boolean, rotations: Value): Torus {
  const order = scalar.mul(rotations);
  const torus = { modulus: order, order, basis: axis };
  if (split) {
    const pair = { ...torus, modulus: scalar, basis: plane };
    if (!full) {
      return pair;
    }
    return {
      ...pair,
      reflection: {
        action: [plane[1], plane[0]],
        exclude: [one, one.scale(-1)],
        fixedOrder: scalar,
        fixed: [[one, one]],
        outer: [plane[0]],
        outerSize: rotations,
      },
    };
  }
  if (!full) {
    return torus;
  }
  return {
    ...torus,
    reflection: {
      action: [[q]],
      exclude: [scalar],
      fixedOrder: scalar,
      fixed: [[rotations]],
      outer: axis,
      outerSize: rotations,
    },
  };
}

function planeTorus({ form, group, qMod4 }: OrthogonalPlaneOptions): Torus {
  if (form !== 'split' && form !== 'nonsplit') {
    throw new RangeError('Expected a split or nonsplit orthogonal plane');
  }
  const split = form === 'split';
  let n = q.add(one);
  if (split) {
    n = scalar;
  }
  switch (group) {
    case 'GO':
    case 'GSO':
    case 'GSpin':
      return units(split, group === 'GO', n);
    case 'SO':
    case 'Spin':
    case 'PSO':
      return { modulus: n, order: n, basis: axis };
    case 'O':
    case 'PGO':
    case 'PSO-image':
    case 'PO-image':
    case 'Omega':
    case 'POmega':
      break;
    default:
      throw new RangeError('Unknown orthogonal plane group');
  }

  if (qMod4 === undefined) {
    throw new RangeError('Specify the residue modulo four for this orthogonal plane group');
  }
  // h counts fixed points of inversion after taking the indicated quotient.
  let h = 1;
  if (qMod4 % 2 === 1) {
    h = 2;
  }
  if (group !== 'O' && group !== 'PGO') {
    n = n.scale(new Rational(1, h));
    h = 1;
    if ((split && qMod4 === 1) || (!split && qMod4 === 3)) {
      h = 2;
    }
    if (group === 'POmega') {
      n = n.scale(new Rational(1, h));
    }
    if (group !== 'PO-image') {
      return { modulus: n, order: n, basis: axis };
    }
  }
  const step = n.scale(new Rational(1, h));
  return {
    modulus: n,
    order: n,
    basis: axis,
    reflection: {
      action: [[one.scale(-1)]],
      exclude: [one.scale(2)],
      fixedOrder: one.scale(h),
      fixed: [[step]],
      outer: axis,
      outerSize: step,
    },
  };
}

// Each list contains the torus images of the coordinate basis vectors.
// The phase on two lifted digits is XᵀY divided by the common modulus.
function pairing(X: Matrix, Y: Matrix, n: Value, coefficient: Value = one) {
  const matrix = X.map((x) => Y.map((y) => x.reduce((s, a, j) => s.add(a.mul(y[j])), zero)));
  return orbitTerm(coefficient, matrix, n);
}

/**
 * Evaluate the orthogonal plane over any finite field. Use a paired generator
 * of the rotation torus, or paired unit coordinates for similitudes. In the
 * full group the chosen involution swaps the two split coordinates or acts
 * by quadratic field conjugation. Empty families have multiplicity zero.
 * @example
 * const G = orthogonalPlaneCatalog({ group: 'O', form: 'split', qMod4: 1 });
 * G.characterFamily('-').expression(G.classFamily('outer')).specialize(5, [1], [1]).toBigInt(); // 1n
 */
export function orthogonalPlaneCatalog(options: OrthogonalPlaneOptions): OrthogonalPlaneCatalog {
  const { group, form, qMod4 } = options;
  if (qMod4 !== undefined && ![0, 1, 2, 3].includes(qMod4)) {
    throw new RangeError('Expected a residue modulo four');
  }
  function validate(size: number | bigint) {
    const { q } = finiteField(size, 0);
    if (qMod4 !== undefined && q % 4n !== BigInt(qMod4)) {
      throw new RangeError('Field size lies outside the selected plane residue');
    }
  }

  const { order: A, basis, modulus: n, reflection } = planeTorus(options);
  const moduli = basis.map(() => n);
  const classes: OrthogonalPlaneClassFamily[] = [];
  const characters: OrthogonalPlaneCharacterFamily[] = [];

  function addClass(
    label: OrthogonalPlaneClassFamily['label'],
    domain: TorusOrbitDomain,
    classSize: Value,
    centralizerOrder: Value,
  ) {
    classes.push(Object.freeze({ label, domain, classSize, centralizerOrder }));
  }

  function addRow(
    label: OrthogonalPlaneCharacterFamily['label'],
    domain: TorusOrbitDomain,
    degree: Value,
    terms: (column: OrthogonalPlaneClassFamily['label']) => readonly TorusOrbitTerm[],
  ) {
    function expression(c: OrthogonalPlaneClassFamily): TorusOrbitExpression {
      if (!classes.includes(c)) {
        throw new RangeError('Select a class from the same orthogonal plane catalog');
      }
      return orbitExpression(domain, c.domain, terms(c.label));
    }
    characters.push(Object.freeze({ label, domain, degree, expression }));
  }

  let order = A;
  if (reflection === undefined) {
    const torus = orbitDomain(validate, moduli, [basis], A);
    addClass('torus', torus, one, A);
    addRow('torus', torus, one, () => [pairing(basis, basis, n)]);
  } else {
    order = A.scale(2);
    const { action, exclude, fixedOrder: h, fixed, outer, outerSize } = reflection;
    const single = orbitDomain(validate, [h], [axis], h);
    const pairs = orbitDomain(
      validate,
      moduli,
      [basis, action],
      A.add(h.scale(-1)).scale(half),
      exclude,
    );
    addClass('fixed', single, one, order);
    addClass('pair', pairs, one.scale(2), A);
    addClass('outer', single, outerSize, h.scale(2));

    for (const sign of ['+', '-'] as const) {
      addRow(sign, single, one, (column) => {
        if (column === 'outer') {
          return [pairing(fixed, outer, n, one.scale({ '+': 1, '-': -1 }[sign]))];
        }
        if (column === 'fixed') {
          return [pairing(fixed, fixed, n)];
        }
        return [pairing(fixed, basis, n)];
      });
    }
    addRow('induced', pairs, one.scale(2), (column) => {
      if (column === 'outer') {
        return [];
      }
      if (column === 'fixed') {
        return [pairing(basis, fixed, n, one.scale(2))];
      }
      return [pairing(basis, basis, n), pairing(basis, action, n)];
    });
  }

  return Object.freeze({
    group,
    form,
    qMod4,
    order,
    torusOrder: A,
    classes: Object.freeze(classes),
    characters: Object.freeze(characters),
    classFamily: (label: OrthogonalPlaneClassFamily['label']) => familyByLabel(classes, label),
    characterFamily: (label: OrthogonalPlaneCharacterFamily['label']) =>
      familyByLabel(characters, label),
  });
}
