// Rational descent follows CHEVIE semisimple-centralizer and Frobenius conventions.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { finiteField } from '../../../algebra/FiniteField.js';
import { freezeMatrix, multiply, type Matrix } from '../../../algebra/Matrix.js';
import { gcd } from '../../../algebra/Rational.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import { RootDatum } from '../../RootDatum.js';
import { RootDatumCoset } from '../../RootDatumCoset.js';
import { alcoveTransporter } from '../geometric/AlcoveTransport.js';
import { descendComponents } from './ComponentDescent.js';
import { connectedOrderPolynomial } from './ReductiveOrder.js';
import { SemisimpleCentralizer } from '../geometric/SemisimpleCentralizer.js';
import type { SemisimpleElement } from '../geometric/SemisimpleElement.js';
import type {
  RationalSemisimpleClass,
  RationalSemisimpleOptions,
} from './RationalSemisimpleTypes.js';
import { wordMatrix } from '../geometric/SemisimpleWeyl.js';
import { enumerationBudget, requireDatum } from '../geometric/TorsionCoordinates.js';

/**
 * Rational conjugacy classes inside one F-stable geometric semisimple Weyl orbit.
 * The input point stays in its actual integral lattice. A transporter makes it
 * fixed by a twisted Frobenius; F-twisted component classes label the rational
 * classes and determine their connected-centralizer forms. Component cocycles
 * label classes without constructing finite-field matrix representatives.
 */
export class RationalSemisimpleClasses {
  /** Supplied ordinary Frobenius coset; split data are given the identity action. */
  readonly ambient: RootDatumCoset;
  /** Original ambient datum, including the central torus and isogeny lattice. */
  readonly W: RootDatum;
  /** Original representative of the common geometric orbit. */
  readonly element: SemisimpleElement;
  /** Prime-power field size retained exactly; inputs use the established safe-integer field range. */
  readonly fieldSize: bigint;
  /** qF(element), before the Weyl transporter is applied. */
  readonly frobeniusImage: SemisimpleElement;
  /** Ambient word w sending the Frobenius image back to element. */
  readonly transporter: Word;
  /** Geometric centralizer, with its full component complement. */
  readonly centralizer: SemisimpleCentralizer;
  /** Raw unscaled wF matrix in the original character basis, before connected chamber normalization. */
  readonly transportedFrobenius: Matrix;
  /** Positive-base representative of wF on the connected centralizer, including its torus action. */
  readonly connectedFrobenius: RootDatumCoset;
  /** F on component indices of centralizer.componentRepresentatives; ambient torus actions are retained. */
  readonly componentAction: readonly number[];
  /** Distinct F-twisted component classes, including separate labels for equal centralizer types. */
  readonly classes: readonly RationalSemisimpleClass[];

  /**
   * Split one geometric orbit at a prime power q using finite alcove and component candidates.
   * @throws RangeError for a different datum owner, invalid field/candidate limit, p-torsion,
   * a nonstable orbit, an invalid explicit transporter, or an unsupported ordinary coset.
   */
  constructor(
    ambient: RootDatum | RootDatumCoset,
    element: SemisimpleElement,
    fieldSize: number | bigint,
    options: RationalSemisimpleOptions = {},
  ) {
    if (ambient instanceof RootDatum) {
      this.ambient = new RootDatumCoset(ambient);
    } else {
      this.ambient = ambient;
    }

    this.W = this.ambient.W;
    requireDatum(this.W, element.W);
    const field = finiteField(fieldSize, 0);
    const maximum = enumerationBudget(options.maximumCandidates ?? 100_000, 'maximumCandidates');

    if (gcd(field.q, element.order) !== 1n) {
      throw new RangeError(
        'A semisimple torus point must have order prime to the defining characteristic',
      );
    }

    this.element = element;
    this.fieldSize = field.q;
    this.frobeniusImage = element.pullback(this.ambient.F).pow(field.q);
    let transporter: Word | undefined;

    if (options.transporter !== undefined) {
      transporter = Object.freeze([...options.transporter]);
      if (!this.frobeniusImage.act(transporter).equals(element)) {
        throw new RangeError('The supplied transporter must send qF(element) to element');
      }
    } else {
      transporter = alcoveTransporter(this.W, this.frobeniusImage, element, maximum);
    }

    if (transporter === undefined) {
      throw new RangeError('The semisimple Weyl orbit is not Frobenius-stable at this field size');
    }

    this.transporter = transporter;
    this.centralizer = new SemisimpleCentralizer(this.W, element, { maximumComponents: maximum });
    this.transportedFrobenius = freezeMatrix(
      multiply(wordMatrix(this.W, transporter), this.ambient.F),
    );
    this.connectedFrobenius = new RootDatumCoset(
      this.centralizer.connected,
      this.transportedFrobenius,
    );
    const descent = descendComponents(this.centralizer, this.connectedFrobenius);
    this.componentAction = descent.action;
    const components = this.centralizer.componentRepresentatives;
    this.classes = Object.freeze(
      descent.classes.map((cl, index) => {
        const representative = components[cl.componentIndex];
        const connectedFrobenius = new RootDatumCoset(
          this.centralizer.connected,
          multiply(representative.matrix, this.connectedFrobenius.F),
        );
        const connectedPolynomial = connectedOrderPolynomial(connectedFrobenius);
        const fullPolynomial = connectedPolynomial.mul(descent.fixedOrder);

        return Object.freeze({
          index,
          label: JSON.stringify(representative.word),
          componentIndex: cl.componentIndex,
          members: cl.members,
          representative,
          connectedFrobenius,
          componentCentralizerOrder: descent.fixedOrder,
          connectedOrderPolynomial: connectedPolynomial,
          centralizerOrderPolynomial: fullPolynomial,
          connectedOrder: connectedPolynomial.evaluate(field.q).toBigInt(),
          centralizerOrder: fullPolynomial.evaluate(field.q).toBigInt(),
        });
      }),
    );
    Object.freeze(this);
  }
}

/**
 * Compute rational splitting of one given torsion torus orbit under an ordinary qF.
 * Supply a split datum or its full Frobenius coset, the same-owner torus point,
 * and a safe prime-power field size. Labels are component cocycles relative to
 * the chosen transporter; Frobenius forms and exact orders retain every class.
 * @throws RangeError for incompatible ownership, invalid field/limit/transporter,
 * characteristic torsion, or a geometric orbit that is not Frobenius-stable.
 * @example
 * const G = rootdatum('gl', 2);
 * rationalSemisimpleClasses(G, ss(G), 3).classes[0].centralizerOrder; // 48n
 */
export function rationalSemisimpleClasses(
  ambient: RootDatum | RootDatumCoset,
  element: SemisimpleElement,
  fieldSize: number | bigint,
  options: RationalSemisimpleOptions = {},
): RationalSemisimpleClasses {
  return new RationalSemisimpleClasses(ambient, element, fieldSize, options);
}

/** Select an index or actual record from an existing immutable rational splitting. */
export function selectRationalSemisimpleClass(
  owner: RationalSemisimpleClasses,
  selected: number | RationalSemisimpleClass,
): RationalSemisimpleClass {
  if (typeof selected === 'number') {
    if (!Number.isSafeInteger(selected) || selected < 0 || selected >= owner.classes.length) {
      throw new RangeError('The rational semisimple class index is out of range');
    }
    return owner.classes[selected];
  }
  if (!owner.classes.includes(selected)) {
    throw new RangeError('The selected rational class must belong to the supplied splitting');
  }
  return selected;
}
