import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { finiteField } from '../../../../algebra/FiniteField.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import {
  bigMultiply,
  fractions,
  freezeMatrix,
  identity,
  inverse,
  type Matrix,
  rationalMultiply,
  toBig,
  transpose,
} from '../../../../algebra/Matrix.js';
import { integer, Rational, safeNumber } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { RootDatumCoset, spets } from '../../../../rootdata/RootDatumCoset.js';
import { type RootDatumSubcoset, subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import {
  moduloOne,
  pairing,
} from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { hasTrialityRootAction } from '../../../levi/shared/TrialityLevi.js';
import {
  centralPairing,
  rationalTorusPoint,
  torusDiscrepancy,
} from '../../symbolic/CentralTorus.js';
import { rootOfUnity } from '../../symbolic/EigenvalueSpecialization.js';
import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type {
  TrialityOrdinaryClass,
  TrialityUnipotentClassParameter,
} from './classes/TrialityClassTypes.js';
import {
  type TrialityInvolutionClass,
  trialityInvolutionClasses,
} from './involution/TrialityInvolutionClass.js';
import {
  TrialityInvolutionUnipotentValue,
  type TrialityJordanUnipotentValue,
} from './series/TrialityJordanUnipotent.js';
import { ownedTrialityTorus } from './TrialityInput.js';

type Weight = readonly (number | bigint)[];
type Point = readonly Rational[];

/** Coordinates in the saturated connected centre and the simple coroot basis of Spin₈. */
export interface TrialityProduct<T> {
  readonly central: readonly T[];
  readonly derived: readonly T[];
}

/** The rational product isomorphism for one embedded torus, with its actual Weyl twist. */
export interface TrialityTorusTransport {
  /** Torus used by ordinary triality expressions and class constructors. */
  readonly derived: RootDatumSubcoset;
  /** Multiply geometric points into the ambient cocharacter coordinates modulo one. */
  combine(point: TrialityProduct<Rational>): Point;
  /** Take the unique rational lift. Supply coordinates in turns on the ambient cocharacter basis.
   * @throws RangeError if the input point is not fixed by the prescribed Frobenius. */
  split(fieldSize: number | bigint, point: Point): TrialityProduct<Rational>;
  /** Return an integral ambient representative of the character on rational points. */
  liftWeight(
    fieldSize: number | bigint,
    weight: TrialityProduct<number | bigint>,
  ): readonly bigint[];
}

/** Exact toral or Jordan series with one specialized phase per polynomial coefficient. */
interface TrialityExpansion {
  readonly coset: RootDatumCoset;
  readonly terms: readonly { readonly coefficient: ValuePolynomial }[];
  /** Check all row and class conditions and pair the torus coordinates. */
  specialize(options: DeligneLusztigExpressionSpecialization): {
    readonly terms: readonly { readonly theta: CyclotomicNumber }[];
  };
}

/** A derived unipotent value or ordinary series expression on a supplied class. */
export type TrialityDerivedRow =
  | TrialityJordanUnipotentValue<TrialityOrdinaryClass>
  | TrialityInvolutionUnipotentValue
  | TrialityExpansion;

/** Derived row specialization together with the central point and central weight. */
export interface TrialityCentralSpecialization extends DeligneLusztigExpressionSpecialization {
  readonly central: Point;
  readonly weight: Weight;
}

/** On the exceptional pair, use the ambient centralizer order of g² or the plane over F_(q³). */
export type TrialitySquareMark =
  | { readonly squareCentralizer: number | bigint }
  | { readonly plane: 'split' | 'nonsplit' };

/** A product description of rational triality points and characters, including regular embeddings. */
export interface TrialityCentralTransport {
  /** Simply connected triality in the original simple-root order. */
  readonly derived: RootDatumCoset;
  /** Rows of a saturated basis of central cocharacters in ambient coordinates. */
  readonly centralBasis: Matrix;
  /** Finite part of Frobenius on central coordinate columns. */
  readonly centralFrobenius: Matrix;
  /** Order polynomial of the rational central torus. */
  readonly centralOrder: LaurentPolynomial;
  /** Pull back an integral ambient character to the two factors. */
  restrictWeight(weight: Weight): TrialityProduct<bigint>;
  /** Evaluate the central factor alone after checking qF-fixity. */
  centralCharacter(fieldSize: number | bigint, weight: Weight, point: Point): CyclotomicNumber;
  /** Transport an owned root-free subspets with the same Weyl word on the derived factor. */
  torus(ambient: RootDatumSubcoset): TrialityTorusTransport;
  /** Order the exceptional supports by the plane of g² or its full centralizer order.
   * A central torus contributes to this order. Generator choices remain independent. */
  exceptional(
    fieldSize: number | bigint,
    mark: TrialitySquareMark,
  ): TrialityInvolutionClass | TrialityUnipotentClassParameter;
  /** Keep q symbolic in every coefficient and multiply the specialized phases by the central character. */
  value(row: TrialityDerivedRow, options: TrialityCentralSpecialization): Polynomial;
}

function parts<T>(v: readonly T[], r: number): TrialityProduct<T> {
  return Object.freeze({
    central: Object.freeze(v.slice(0, r)),
    derived: Object.freeze(v.slice(r)),
  });
}

function coordinates<T>(point: TrialityProduct<T>, r: number): readonly T[] {
  if (point.central.length !== r || point.derived.length !== 4) {
    throw new RangeError(
      'Supply one coordinate per central basis vector and four derived coordinates',
    );
  }
  return [...point.central, ...point.derived];
}

// On either lattice obstruction, F=q wφ kills the group for even q.
// For odd q it satisfies 1+F+F²=0. Thus (1−F)⁻¹ is 1 or F, respectively.
function correction(q: bigint, action: Matrix, v: Point): Point {
  if (q % 2n === 0n) {
    return v;
  }
  return action.map((row) => pairing(row, v).mul(q));
}

function polynomial(row: TrialityDerivedRow, options: TrialityCentralSpecialization): Polynomial {
  if ('value' in row) {
    if ((options.character?.length ?? 0) !== 0) {
      throw new RangeError('A unipotent triality row has no free torus character coordinates');
    }
    if (row instanceof TrialityInvolutionUnipotentValue) {
      row.specialize(options.fieldSize);
    } else {
      row.specialize(options);
    }
    return Polynomial.of(row.value);
  }

  const { terms } = row.specialize(options);
  let result = new Polynomial([]);
  for (const [i, term] of row.terms.entries()) {
    result = result.add(Polynomial.of(term.coefficient).scale(terms[i].theta));
  }
  return result;
}

/**
 * Split triality with a connected central torus or a central isogeny in the supplied paired lattice.
 * The centralizer order for the square test includes the central factor.
 * @param input Ambient triality coset in its actual integral lattice.
 * @returns Rational transports for points and weights, and the derived triality datum.
 * @throws RangeError unless the derived root system has triality action on D₄.
 * @example
 * const frame = trialityCentralTransport(rootdatum('3D4'));
 * frame.restrictWeight([0, 0, 0, 0]).derived; // [0n, 0n, 0n, 0n]
 */
export function trialityCentralTransport(input: RootDatumCoset): TrialityCentralTransport {
  if (
    !(input instanceof RootDatumCoset) ||
    input.W.components.length !== 1 ||
    input.W.components[0].type !== 'D' ||
    !hasTrialityRootAction(input.W, input)
  ) {
    throw new RangeError('Expected triality on a single D4 component');
  }
  const W = input.W;
  const centralBasis = W.centralCocharacters.basis;
  const r = centralBasis.length;
  const basis = transpose([...centralBasis, ...W.simplecoroots]);
  const back = inverse(fractions(basis));

  function productAction(action: Matrix): Matrix {
    const a = rationalMultiply(rationalMultiply(back, fractions(action)), fractions(basis));
    return freezeMatrix(a.map((row) => row.map((x) => safeNumber(x.toBigInt()))));
  }

  const action = productAction(input.F);
  const centralFrobenius = freezeMatrix(action.slice(0, r).map((row) => row.slice(0, r)));
  const centralOrder = characteristicPolynomial(centralFrobenius);
  const derived = spets(
    rootdatum(W.cartan, identity(4)),
    action.slice(r).map((row) => row.slice(r)),
  );

  function centralCharacter(
    fieldSize: number | bigint,
    weight: Weight,
    point: Point,
  ): CyclotomicNumber {
    return rootOfUnity(
      centralPairing(finiteField(fieldSize, 0).q, centralFrobenius, weight, point),
    );
  }

  function torus(ambient: RootDatumSubcoset): TrialityTorusTransport {
    ownedTrialityTorus(input, ambient);
    const product = productAction(ambient.inputF);
    const dual = transpose(ambient.inputF);
    return Object.freeze({
      derived: subspets(derived, [], ambient.twistWord),
      combine(point: TrialityProduct<Rational>): Point {
        const v = coordinates(point, r);
        return Object.freeze(basis.map((row) => moduloOne(pairing(row, v))));
      },
      split(fieldSize: number | bigint, point: Point): TrialityProduct<Rational> {
        const { q } = finiteField(fieldSize, 0);
        if (!rationalTorusPoint(q, ambient.inputF, point)) {
          throw new RangeError('Expected a rational point of the supplied ambient torus');
        }
        const lift = transpose(rationalMultiply(back, transpose([point])))[0];
        const error = torusDiscrepancy(q, product, lift);
        const delta = correction(q, product, error);
        return parts(
          lift.map((x, i) => moduloOne(x.add(delta[i]))),
          r,
        );
      },
      liftWeight(
        fieldSize: number | bigint,
        weight: TrialityProduct<number | bigint>,
      ): readonly bigint[] {
        const { q } = finiteField(fieldSize, 0);
        const w = coordinates(weight, r).map((x) => new Rational(integer(x)));
        const lift = rationalMultiply([w], back)[0];
        const delta = correction(q, dual, lift);
        const change = torusDiscrepancy(q, dual, delta);
        return Object.freeze(lift.map((x, i) => x.add(change[i]).toBigInt()));
      },
    });
  }

  return Object.freeze({
    derived,
    centralBasis,
    centralFrobenius,
    centralOrder,
    centralCharacter,
    torus,
    restrictWeight(weight: Weight): TrialityProduct<bigint> {
      if (weight.length !== W.rank) {
        throw new RangeError('Supply one weight per ambient character coordinate');
      }
      return parts(bigMultiply([weight.map(integer)], toBig(basis))[0], r);
    },
    exceptional(
      fieldSize: number | bigint,
      mark: TrialitySquareMark,
    ): TrialityInvolutionClass | TrialityUnipotentClassParameter {
      const { q } = finiteField(fieldSize, 0);
      let positive: boolean;
      if ('squareCentralizer' in mark) {
        const common = 2n * q ** 8n * centralOrder.evaluate(q).toBigInt();
        const size = integer(mark.squareCentralizer);
        positive = size === common * (q * q + q + 1n);
        if (!positive && size !== common * (q * q - q + 1n)) {
          throw new RangeError(
            'The square centralizer must distinguish the two exceptional supports',
          );
        }
      } else {
        if (mark.plane !== 'split' && mark.plane !== 'nonsplit') {
          throw new RangeError('Specify the rational plane of the square');
        }
        positive = mark.plane === 'split';
      }

      if (q % 2n === 1n) {
        const classes = trialityInvolutionClasses(derived);
        if (positive) {
          return classes[3];
        }
        return classes[4];
      }
      let label = '62(2)';
      if (positive) {
        label = '62(11)';
      }
      return Object.freeze({ kind: 'unipotent', characteristic: 2, label });
    },
    value(row: TrialityDerivedRow, options: TrialityCentralSpecialization): Polynomial {
      if (row.coset !== derived) {
        throw new RangeError('Build the triality row on the derived factor of this frame');
      }
      return polynomial(row, options).scale(
        centralCharacter(options.fieldSize, options.weight, options.central),
      );
    },
  });
}
