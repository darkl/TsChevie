import { validateCharacteristic } from '../../../../../algebra/FiniteField.js';
import { IntegerLattice, smithNormalForm } from '../../../../../algebra/IntegerLattice.js';
import {
  bigMultiply,
  equalMatrices,
  freezeMatrix,
  toBig,
  transpose,
  type Matrix,
} from '../../../../../algebra/Matrix.js';
import { integer, modularInverse, Rational, safeNumber } from '../../../../../algebra/Rational.js';
import { RootDatum } from '../../../../../rootdata/RootDatum.js';
import { RootDatumCoset, spets } from '../../../../../rootdata/RootDatumCoset.js';
import { RootDatumProduct } from '../../../../../rootdata/RootDatumProduct.js';
import { SemisimpleElement } from '../../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import {
  enumerationBudget,
  moduloOne,
  pairing,
  requireDatum,
} from '../../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { leviAmbient } from '../../../../levi/shared/LeviInput.js';
import { typeAChain } from '../../../../levi/shared/TypeALevi.js';
import { cyclicTypeACenter } from '../../../../type-a/CyclicTypeAData.js';
import { typeAFrobeniusAction } from '../../../../type-a/TypeAFrobenius.js';
import type { TypeACentralQuotient } from '../IntermediateTypeA.js';
import type { IntermediateTypeACatalog, IntermediateTypeAForm } from './CatalogTypes.js';
import { mod, primeToCharacteristic } from './CentralKernel.js';
import { intermediateTypeACatalog } from './IntermediateCatalog.js';

type Input = RootDatum | RootDatumCoset | RootDatumProduct;
type Integers = readonly (number | bigint)[];

/** Choices of coordinates for the type A central covering. */
export interface IntermediateTypeAPresentationOptions {
  /** First endpoint in the input root numbering. Defaults to the lower numbered endpoint. */
  readonly firstRoot?: number;
  /** Basis rows for the saturated central cocharacters. Defaults to the Hermite basis. */
  readonly centralBasis?: Matrix;
  /** Assert the diagram action. In dimensions one and two either convention works, with linear the default. */
  readonly form?: IntermediateTypeAForm;
  /** Term budget for the ordered character expressions from this catalog. */
  readonly maximumTerms?: number;
}

/** Coordinates on T × SLₙ, or on the paired weight lattice of this product.
 * The derived coordinates are in simple coroot order, dual to the fundamental weights. */
export interface IntermediateTypeAProduct<T> {
  readonly central: readonly T[];
  readonly derived: readonly T[];
}

/** Certified central covering in the original integral root datum.
 * The presentation itself is a valid group argument to intermediateTypeACharacter. */
export interface IntermediateTypeAPresentation extends TypeACentralQuotient {
  /** The ambient group with normalized finite Frobenius. */
  readonly coset: RootDatumCoset;
  /** Natural dimension n, equal to the derived rank plus one. */
  readonly dimension: number;
  /** Action of Frobenius on the based A-chain. */
  readonly form: IntermediateTypeAForm;
  /** Ambient simple-root indices from the chosen end of the A-chain. */
  readonly chain: readonly number[];
  /** Central cocharacter basis, in rows of the ambient lattice. */
  readonly centralBasis: Matrix;
  /** Columns of the map from the product cocharacters to the ambient lattice. */
  readonly coveringMatrix: Matrix;
  /** Central part b of the generator (b,1,…,n−1)/m in product coordinates. */
  readonly kernelCoordinates: readonly bigint[];
  /** Finite part M acting on columns in centralBasis, including for a split derived group. */
  readonly frobenius: Matrix;
  /** Both class and character families in the resulting central presentation. */
  readonly catalog: IntermediateTypeACatalog;
  /** Restrict an ambient integral character to the product. */
  restrictWeight(weight: Integers): IntermediateTypeAProduct<bigint>;
  /** Invert restriction on the integral character lattice.
   * @throws RangeError if the weight does not kill the whole central kernel. */
  liftWeight(weight: IntermediateTypeAProduct<number | bigint>): readonly bigint[];
  /** Multiply a pair of geometric torus points given in turns. */
  combine(point: IntermediateTypeAProduct<Rational>): SemisimpleElement;
  /** Lift an ambient geometric torus point, choosing the least first derived coordinate.
   * For prime characteristic p the lift also has order prime to p. Default zero means Q/Z.
   * @throws RangeError for a foreign datum, a nonprime characteristic or p-torsion. */
  split(point: SemisimpleElement, characteristic?: number): IntermediateTypeAProduct<Rational>;
}

function frame(input: Input, options: IntermediateTypeAPresentationOptions) {
  if (
    !(
      input instanceof RootDatum ||
      input instanceof RootDatumCoset ||
      input instanceof RootDatumProduct
    )
  ) {
    throw new RangeError('Supply an ordinary based root datum or Frobenius coset');
  }
  const { group: W, coset } = leviAmbient(input);
  if (W.semisimpleRank > 0 && (W.components.length !== 1 || W.components[0].type !== 'A')) {
    throw new RangeError('Expected a single type A component with an optional central torus');
  }

  const action = typeAFrobeniusAction(W, coset);
  let form: IntermediateTypeAForm = 'linear';
  if (action === 'unitary' || (W.semisimpleRank <= 1 && options.form === 'unitary')) {
    form = 'unitary';
  }
  if (action === undefined || (options.form !== undefined && options.form !== form)) {
    throw new RangeError('The requested form conflicts with the based Frobenius action');
  }

  let chain = typeAChain(W);
  if (options.firstRoot !== undefined && options.firstRoot !== chain[0]) {
    if (options.firstRoot !== chain.at(-1)) {
      throw new RangeError('The first simple root must be an endpoint of the type A chain');
    }
    chain = Object.freeze([...chain].reverse());
  }

  let centralBasis = W.centralCocharacters.basis;
  if (options.centralBasis !== undefined) {
    const basis = options.centralBasis;
    if (
      basis.length !== centralBasis.length ||
      !equalMatrices(new IntegerLattice(basis, W.rank).basis, centralBasis)
    ) {
      throw new RangeError('Use a basis of the saturated central cocharacter lattice');
    }
    centralBasis = freezeMatrix(basis);
  }
  return { W, coset: coset ?? spets(W), form, chain, centralBasis };
}

// If U B V = diag(1,…,1,m), the final column of V generates the kernel
// in product coordinates modulo m. Projection to SLₙ is injective by
// saturation. Its first simple coroot coefficient therefore generates Z/m.
function covering(W: RootDatum, basis: Matrix, r: number) {
  const { left, right, diagonal } = smithNormalForm(basis);
  const n = BigInt(W.semisimpleRank + 1);
  const m = n / cyclicTypeACenter(W, 0);
  const index = diagonal.reduce((product, row, i) => product * row[i], 1n);
  if (index !== m || (m > 1n && diagonal[W.rank - 1][W.rank - 1] !== m)) {
    throw new Error('Inconsistent type A covering index');
  }

  const generator = Array<bigint>(W.rank).fill(0n);
  if (m > 1n) {
    const unit = modularInverse(right[r][W.rank - 1], m);
    for (let i = 0; i < W.rank; i++) {
      generator[i] = mod(unit * right[i][W.rank - 1], m);
    }
  }
  for (let i = r; i < W.rank; i++) {
    if (generator[i] !== BigInt(i - r + 1) % m) {
      throw new Error('The derived kernel must be scalar in the oriented chain');
    }
  }

  // Compute m B⁻¹ with the same Smith factors, entirely in bigint.
  const scaledInverse = bigMultiply(
    right,
    left.map((row, i) => row.map((x) => x * (m / diagonal[i][i]))),
  );
  const kernelCoordinates = Object.freeze(generator.slice(0, r));
  return { m, scaledInverse, generator, kernelCoordinates };
}

function parts<T>(v: readonly T[], r: number): IntermediateTypeAProduct<T> {
  return Object.freeze({
    central: Object.freeze(v.slice(0, r)),
    derived: Object.freeze(v.slice(r)),
  });
}

/**
 * Recognize (T × SLₙ)/D and its rational form in the supplied integral lattices.
 * The root chain selects the defining weights. The kernel, central action and
 * class and character catalogs are independent of a choice of field size.
 * @throws RangeError for multiple derived components, a different type or incompatible coordinates.
 * @example
 * const frame = intermediateTypeAPresentation(rootdatum('u', 5));
 * frame.kernelCoordinates; // [4n]
 * frame.catalog.branch(5).obstructionCount; // 5
 */
export function intermediateTypeAPresentation(
  input: Input,
  options: IntermediateTypeAPresentationOptions = {},
): IntermediateTypeAPresentation {
  const { W, coset, form, chain, centralBasis } = frame(input, options);
  const dimension = chain.length + 1;
  const r = centralBasis.length;
  const coveringMatrix = freezeMatrix(
    transpose([...centralBasis, ...chain.map((i) => W.simplecoroots[i])]),
  );
  const { m, scaledInverse, generator, kernelCoordinates } = covering(W, coveringMatrix, r);
  const basis = toBig(coveringMatrix);

  // The left inverse on the connected centre is the first r rows of B⁻¹.
  const central = transpose(toBig(centralBasis), W.rank);
  const action = bigMultiply(bigMultiply(scaledInverse.slice(0, r), toBig(coset.F)), central);
  function integralEntry(x: bigint) {
    if (x % m !== 0n) {
      throw new Error('Frobenius must act integrally on the connected centre');
    }
    return safeNumber(x / m);
  }

  const frobenius = freezeMatrix(action.map((row) => row.map(integralEntry)));
  const group = {
    kernelOrder: safeNumber(m),
    kernelCoordinates,
    frobenius,
    maximumTerms: enumerationBudget(options.maximumTerms ?? 100_000, 'maximumTerms'),
  };
  const catalog = intermediateTypeACatalog(dimension, form, group);

  function coordinates<T>(pair: IntermediateTypeAProduct<T>) {
    if (pair.central.length !== r || pair.derived.length !== chain.length) {
      throw new RangeError('Supply one coordinate per central basis vector and simple coroot');
    }
    return [...pair.central, ...pair.derived];
  }

  return Object.freeze({
    ...group,
    coset,
    dimension,
    form,
    chain,
    centralBasis,
    coveringMatrix,
    catalog,

    restrictWeight(weight: Integers): IntermediateTypeAProduct<bigint> {
      if (weight.length !== W.rank) {
        throw new RangeError('The ambient weight must have the full lattice rank');
      }
      return parts(bigMultiply([weight.map(integer)], basis)[0], r);
    },

    liftWeight(weight: IntermediateTypeAProduct<number | bigint>): readonly bigint[] {
      const v = coordinates(weight).map(integer);
      const result = bigMultiply([v], scaledInverse)[0];
      if (result.some((x) => x % m !== 0n)) {
        throw new RangeError('The product weight must kill the central kernel');
      }
      return Object.freeze(result.map((x) => x / m));
    },

    combine(point: IntermediateTypeAProduct<Rational>): SemisimpleElement {
      const v = coordinates(point);
      return new SemisimpleElement(
        W,
        coveringMatrix.map((row) => pairing(row, v)),
      );
    },

    split(
      point: SemisimpleElement,
      characteristic: number = 0,
    ): IntermediateTypeAProduct<Rational> {
      requireDatum(W, point.W);
      validateCharacteristic(characteristic);
      if (characteristic > 0 && point.order % BigInt(characteristic) === 0n) {
        throw new RangeError('The ambient torus point must have order prime to the characteristic');
      }

      const lift = scaledInverse.map((row) =>
        row.reduce((s, a, i) => s.add(point.coordinates[i].mul(a)), new Rational(0)).div(m),
      );

      if (m > 1n) {
        // Solve m y₁ = a/d in turns. The first coordinate in [0,1/u)
        // with p-free denominator fixes the entire lift since D embeds in SLₙ.
        const u = BigInt(primeToCharacteristic(group.kernelOrder, characteristic));
        const { numerator: a, denominator: d } = moduloOne(lift[r].mul(m));
        const target = new Rational(mod(a * modularInverse(m / u, d), d), u * d);
        const shift = target.sub(lift[r]);
        return parts(
          lift.map((x, i) => moduloOne(x.add(shift.mul(generator[i])))),
          r,
        );
      }
      return parts(lift.map(moduloOne), r);
    },
  });
}
