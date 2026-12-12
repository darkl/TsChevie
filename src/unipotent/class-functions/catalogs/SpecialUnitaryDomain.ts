import { q, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { bigInverse, toBig, type BigMatrix, type Matrix } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import {
  ss,
  type SemisimpleElement,
} from '../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { unitaryOrderProduct } from '../../type-a/TypeAProducts.js';
import { specialUnitaryWeights } from '../GeneralLinearClassFrame.js';
import { linearProfileName } from '../GeneralLinearClasses.js';
import { validatedEigenvalues } from '../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase } from '../symbolic/EigenvalueSpecialization.js';
import type {
  DeligneLusztigExpressionSpecialization,
  EigenvalueExpression,
} from '../symbolic/ExpressionTypes.js';
import type { SymbolicClassCondition } from '../symbolic/SymbolicElementTypes.js';
import { symbolicConstant } from '../symbolic/SymbolicElements.js';
import { unitarySpectrum } from '../symbolic/signed-cycles/UnitaryCycles.js';
import { primaryBlockSize } from './PrimaryProfiles.js';
import { determinantOneMultiplicity, type SpecialUnitaryCount } from './SpecialUnitaryCounts.js';
import {
  markUnitaryPrimary,
  unitaryCentralizerOrder,
  unitaryOrbitCounter,
  unitaryProfileData,
  type UnitaryClassProfile,
  type UnitaryJordanParameter,
  type UnitaryPrimaryType,
} from './UnitaryClassCatalog.js';

/** Marked unitary spectrum with one determinant relation on all its orbits. */
export interface SpecialUnitaryParameter {
  readonly kind: 'special-unitary';
  /** One variable per orbit, in canonical profile order with the U_n field and norm constraints. */
  readonly primary: UnitaryJordanParameter['primary'];
  /** Product of all eigenvalues, including the inverse Frobenius phases. */
  readonly determinant: EigenvalueExpression;
  /** Exact periods, disjointness and the equality determinant = 1. */
  readonly conditions: readonly SymbolicClassCondition[];
}

/** Field size and orbit representatives as exact phases in Q/Z. */
export type SpecialUnitarySpecialization = Pick<
  DeligneLusztigExpressionSpecialization,
  'fieldSize' | 'eigenvalues'
>;

function markSpectrum(profile: UnitaryClassProfile) {
  const { primary } = markUnitaryPrimary(profile);
  const { orbits, conditions, determinant } = unitarySpectrum(primary);
  const equality = Object.freeze({
    kind: 'equal' as const,
    left: determinant,
    right: symbolicConstant(1).expression,
  });
  const parameter: SpecialUnitaryParameter = Object.freeze({
    kind: 'special-unitary',
    primary,
    determinant,
    conditions: Object.freeze([...conditions, equality]),
  });
  return { orbits, parameter };
}

/** Integral lattice and determinant-one projection shared by the two SU scopes. */
export abstract class SpecialUnitaryDomain {
  /** The supplied determinant-one root datum and its full Frobenius action. */
  readonly coset: RootDatumCoset;
  /** Original character and cocharacter lattices. */
  readonly group: RootDatum;
  /** Lattice rank n−1. */
  readonly rank: number;
  /** Natural dimension n. */
  readonly dimension: number;
  /** Ordered natural weights in the original character lattice, with sum zero. */
  readonly weightFrame: Matrix;
  readonly #countOrbits = unitaryOrbitCounter();
  #inverse?: BigMatrix;
  #order?: LaurentPolynomial;
  #total?: SpecialUnitaryCount;
  readonly #totalFormula: (n: number) => SpecialUnitaryCount;

  /** Validate the SU frame and retain the symbolic count for this catalog's scope. */
  protected constructor(input: RootDatumCoset, totalFormula: (n: number) => SpecialUnitaryCount) {
    this.#totalFormula = totalFormula;
    this.weightFrame = specialUnitaryWeights(input);
    this.coset = input;
    this.group = input.W;
    this.rank = input.W.rank;
    this.dimension = this.rank + 1;
  }

  /** Order of SU_n(q) as an integer polynomial in q. */
  get groupOrder(): LaurentPolynomial {
    return (this.#order ??= unitaryOrderProduct(this.dimension)
      .divExact(q.add(1))
      .shift((this.dimension * this.rank) / 2));
  }

  /** Symbolic count of the selected classes, computed without traversing the profiles. */
  get classCountFormula(): SpecialUnitaryCount {
    return (this.#total ??= this.#totalFormula(this.dimension));
  }

  /**
   * Count the selected classes in SU_n(q).
   * @throws RangeError for an invalid finite field size.
   */
  classCount(fieldSize: number | bigint): bigint {
    return this.classCountFormula.evaluate(fieldSize).toBigInt();
  }

  /** Count full unitary classes in the determinant-one fiber before taking SU labels. */
  protected family(primary: readonly UnitaryPrimaryType[]) {
    const { profile, conditions, pools } = unitaryProfileData(primary, this.#countOrbits);
    const catalog = this;
    let marked: ReturnType<typeof markSpectrum> | undefined;
    let filtered: SpecialUnitaryCount | undefined;
    let order: LaurentPolynomial | undefined;
    let size: LaurentPolynomial | undefined;

    function projection(): SpecialUnitaryCount {
      return (filtered ??= determinantOneMultiplicity(catalog.dimension, pools));
    }

    return {
      name: linearProfileName(primary),
      profile,
      conditions,
      get determinantOneMultiplicity(): SpecialUnitaryCount {
        return projection();
      },
      classExists(fieldSize: number | bigint): boolean {
        return projection().evaluate(fieldSize).toBigInt() > 0n;
      },
      get parameter(): SpecialUnitaryParameter {
        return (marked ??= markSpectrum(profile)).parameter;
      },
      get centralizerInU(): LaurentPolynomial {
        return (order ??= unitaryCentralizerOrder(profile));
      },
      get sizeInU(): LaurentPolynomial {
        return (size ??= catalog.groupOrder.divExact(this.centralizerInU.divExact(q.add(1))));
      },
      semisimplePart(options: SpecialUnitarySpecialization): SemisimpleElement {
        const { orbits, parameter } = (marked ??= markSpectrum(profile));
        const elements = parameter.primary.map((block) => block.element);
        const { q: fieldSize, values } = validatedEigenvalues(
          elements,
          parameter.conditions,
          options,
        );
        // Each eigenvalue occurs once per dimension of its Jordan space.
        // The first n−1 weights form a basis. The last value follows
        // from the global determinant equation without choosing a root.
        const phases = orbits.flatMap((orbit, i) => {
          const copies = primaryBlockSize(primary[i]);
          return orbit.flatMap((element) => {
            const phase = eigenvaluePhase(element.expression, fieldSize, values);
            return Array.from({ length: copies }, () => phase);
          });
        });
        const inverse = (catalog.#inverse ??= bigInverse(toBig(catalog.weightFrame.slice(0, -1))));
        return ss(catalog.group, phases.slice(0, -1)).pullback(inverse);
      },
    };
  }
}
