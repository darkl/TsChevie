import type { HalfSpinTorusExpression, HalfSpinTorusMarks } from '../torus/ExpressionTypes.js';
import type { CyclotomicHalfPolynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import type { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { VectorSpinCharacterExpression } from '../../assembly/VectorSpinCharacter.js';
import type { GSOCharacterExpression } from '../../gso/GSOCharacterExpression.js';
import type { HalfSpinPoint } from '../../half-spin/HalfSpinTypes.js';
import type { Sign } from '../../signed/SignedSpinTypes.js';
import type { SemisimpleTorusIntersectionOptions } from '../../../../../rootdata/semisimple/tori/TorusIntersectionTypes.js';
import type { HalfSpinKernel } from '../../spin-central/SpinCentre.js';
import type { SignedSpinPacketPoint } from '../../spin-exchange/ExchangeSpectrum.js';
import type {
  SignedSpinPacketExpression,
  SignedSpinSpecialization,
} from '../../spin-exchange/ExchangedSpinPacket.js';
import type { FaithfulGSpinCharacterExpression } from '../../spin-expressions/FaithfulGSpinCharacter.js';
import type { FaithfulSpinPacketTerm } from '../../spin-packets/PacketTerms.js';
import type { SpinDomain } from '../CatalogDomain.js';
import type { OrbitCoordinate, SpinOrbitCapacity } from '../DualOrbits.js';
import type {
  HalfSpinCatalogClass,
  HalfSpinImageFamily,
  HalfSpinNonliftingFamily,
} from '../half-spin/ClassTypes.js';
import type { SpinCharacterFamily, SpinCharacterRow } from './SpinCharacterCatalog.js';

/** The extension sign is relative to the marked quotient lift. On an unequal
 * four-member packet the first member identifies the induced row on its own. */
export type HalfSpinRowLabel =
  | { readonly kind: 'extension'; readonly member: number; readonly sign: Sign }
  | { readonly kind: 'induced'; readonly member: number; readonly partner?: number };

/** Local choices for an ordered difference. The class catalog supplies all
 * primary, orientation, covering and spinor marks. */
export interface HalfSpinRowMarks extends Pick<SignedSpinSpecialization, 'calibrationPoint'> {
  /** Signed positions on the image, in the symbolic four-set frame. */
  readonly image?: Omit<SignedSpinPacketPoint, 'primary' | 'orientation' | 'spinor' | 'lift'>;
  /** Marked diagonal pullback for an unequal nonsquare four-member packet. */
  readonly diagonalCocycle?: 0 | 1;
  /** Comparisons of nonlifting positions and their selected Levi cuts. */
  readonly nonlifting?: Omit<HalfSpinPoint, 'fixed' | 'free' | 'lift' | 'spinor'>;
  /** Optional resource limits for the actual quotient-torus intersections. */
  readonly intersections?: SemisimpleTorusIntersectionOptions;
}

/** Formula in the compressed determinant coordinates of the source.
 * Ordinary summands use its affine weights. Packet members are added in order. */
export type HalfSpinImageFormula = { readonly source: SpinCharacterFamily } & (
  | { readonly kind: 'constant'; readonly value: CyclotomicHalfPolynomial }
  | {
      readonly kind: 'ordinary';
      readonly summands: readonly (
        | VectorSpinCharacterExpression
        | FaithfulGSpinCharacterExpression
      )[];
    }
  | {
      readonly kind: 'packet';
      readonly expression: SignedSpinPacketExpression;
      readonly members: readonly number[];
    }
  | { readonly kind: 'sum'; readonly terms: readonly FaithfulSpinPacketTerm[] }
);

/** Off-image evaluation. A vector lift uses the specified GSO end and the
 * scalar correction at c². An actual quotient torus uses the chosen dual lift. */
export type HalfSpinNonliftingFormula =
  | { readonly kind: 'zero' }
  | {
      readonly kind: 'vector';
      readonly sign: Sign;
      readonly source: SpinCharacterFamily;
      /** The square root correction divides the scalar exponent by two. */
      readonly scalar: {
        readonly weights: readonly number[];
        readonly offset: RationalLaurentPolynomial;
      };
      readonly branches: readonly {
        readonly orientation: 'even' | 'odd';
        readonly expression: GSOCharacterExpression;
      }[];
    }
  | {
      readonly kind: 'torus';
      readonly dualLift: Sign;
      readonly member: number;
      readonly sources: readonly SpinCharacterFamily[];
      readonly column: HalfSpinNonliftingFamily;
      /** Expand all torus positions and signed comparisons on the supplied field branch. */
      expression(marks?: HalfSpinTorusMarks): HalfSpinTorusExpression;
      /** Resolve the actual lattice pairing from the canonical dual and class starts,
       * leaving the polynomial coefficients formal. */
      polynomialValue(
        fieldSize: number | bigint,
        character?: readonly (number | bigint)[],
        eigenvalues?: readonly (number | bigint)[],
        marks?: HalfSpinRowMarks,
      ): CyclotomicHalfPolynomial;
    };

/** One Clifford row per admissible tuple on the full split rational group.
 * The two extensions occur in positive, negative order for each stable member. */
export interface HalfSpinRowFamily extends SpinDomain, HalfSpinKernel {
  /** Character of the remaining central involution, divided by the degree. */
  readonly coveringSign: Sign;
  /** Orbit member with either its extension sign or its induced partner. */
  readonly label: HalfSpinRowLabel;
  /** One source, or complementary proper orientations with mutually exclusive eligibility tests. */
  readonly sources: readonly SpinCharacterFamily[];
  /** Free four-sets. A quadratic annotation selects the marked vector pool. */
  readonly coordinates: readonly OrbitCoordinate[];
  /** Require available(q) ≥ required in each pool. */
  readonly capacities: readonly SpinOrbitCapacity[];
  /** Polynomial number of rows after imposing the central character. */
  readonly multiplicity: RationalLaurentPolynomial;
  /** Exact degree of one full-group irreducible. */
  readonly degree: RationalLaurentPolynomial;
  /** Return the symbolic formulas on the diagonally fused image.
   * Choose the source whose eligibility holds at the supplied residues. */
  imageExpressions(
    column: HalfSpinImageFamily,
    marks?: HalfSpinRowMarks,
  ): readonly HalfSpinImageFormula[];
  /** Return the zero, connected similitude formula or quotient-torus prescription
   * on the other coset. For a quotient torus, use `expression(marks)` to
   * retain the independent row and class starts. */
  nonliftingFormula(column: HalfSpinNonliftingFamily): HalfSpinNonliftingFormula;
  /** Resolve the canonical cyclic starts and the eligible proper end at one odd prime power.
   * For an unequal nonsquare pair the diagonal cocycle selects the second image member. */
  specialize(
    fieldSize: number | bigint,
    residues?: readonly (number | bigint)[],
    diagonalCocycle?: 0 | 1,
  ): HalfSpinCharacterRow;
}

/** An individual ordinary character of the full rational half-spin group. */
export interface HalfSpinCharacterRow {
  readonly family: HalfSpinRowFamily;
  readonly fieldSize: bigint;
  readonly residues: readonly bigint[];
  readonly degree: bigint;
  /** Stable image member or the first member of an induced pair. */
  readonly image: SpinCharacterRow;
  /** Second member for an induced row when the diagonal matching is specified. */
  readonly partner: SpinCharacterRow | undefined;
  /** Resolve phases while retaining the exact polynomial in √q. Supply any
   * row-specific flag, cocycle or Levi comparisons in the column’s frame.
   * @throws RangeError for a mismatched field, quotient, or missing mark. */
  value(column: HalfSpinCatalogClass, marks?: HalfSpinRowMarks): CyclotomicHalfPolynomial;
}
