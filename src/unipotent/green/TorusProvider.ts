import { LaurentPolynomial } from '../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../algebra/Matrix.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import type { FiniteField } from '../FiniteField.js';
import {
  RationalValueProvider,
  type UnipotentClassMetadata,
  type RootedTypeAClassParameters,
  type UnipotentFamily,
  type UnipotentValueProvider,
} from '../UnipotentFamily.js';

const empty = Object.freeze([] as number[]);
const identityPair = Object.freeze([Object.freeze([0, 0] as const)]);
const one = new LaurentPolynomial([1]);
const unitMatrix = Object.freeze([Object.freeze([one])]);
const singletonCount = Object.freeze([1]);

/**
 * Every torus has one unipotent element and one unipotent character, independently
 * of its rank and finite-order lattice Frobenius. Its flag variety is a point,
 * so its Green function, character restriction and class size are all one.
 * These immutable rank-zero data also supply the identity factor in product ICC.
 */
class TorusUnipotentFamily
  extends RationalValueProvider
  implements UnipotentFamily, UnipotentValueProvider
{
  readonly typeAClassParameters: RootedTypeAClassParameters = Object.freeze([Object.freeze([])]);
  readonly rationalClasses = identityPair;
  readonly columnNames = Object.freeze(['1']);
  readonly greenRowNames = Object.freeze(['Id']);
  readonly unipotentRowNames = Object.freeze(['Id']);
  readonly classPartitions: Matrix = Object.freeze([empty]);
  readonly characterPartitions: Matrix = Object.freeze([empty]);
  readonly torusPartitions: Matrix = Object.freeze([empty]);
  readonly classSizes = Object.freeze([one]);
  readonly geometricClasses = Object.freeze([
    Object.freeze({
      partition: empty,
      name: '1',
      dimension: 0,
      dimBu: 0,
      componentGroupOrder: 1,
      componentGroupIsAbelian: true,
      componentGroupInvariantFactors: empty,
      componentGroupCenterInvariantFactors: empty,
      componentClassNames: Object.freeze(['']),
      componentCharacterNames: Object.freeze(['Id']),
    }),
  ]);
  readonly classMetadata: UnipotentClassMetadata = Object.freeze({
    closureCovers: Object.freeze([empty]),
    rationalClasses: identityPair,
    rationalClassNames: this.columnNames,
    springerSeries: Object.freeze([
      Object.freeze({
        relativeRank: 0,
        relativeCartan: Object.freeze([] as number[][]),
        characterNames: this.unipotentRowNames,
        levi: empty,
        defect: 0,
        centralCharacter: Object.freeze([]),
        harishChandraSeries: 0,
        localSystems: identityPair,
      }),
    ]),
  });

  /** Freeze the shared point-class data; no Weyl or Green factorization is needed. */
  constructor() {
    super();
    Object.freeze(this);
  }

  /** The empty relative word selects the unique ordinary Green row. */
  ordinaryGreenRow(_word: readonly number[]): number {
    return 0;
  }

  /** Return the unique value one in both the Green and unipotent-character bases. */
  table(_kind: 'green' | 'unipotent'): readonly (readonly ValuePolynomial[])[] {
    return unitMatrix;
  }

  /** A torus has the same geometric and rational correspondence over every finite field. */
  classMetadataAt(_field: FiniteField): UnipotentClassMetadata {
    return this.classMetadata;
  }

  /** The identity is the unique rational unipotent class. */
  rationalClassCounts(_field: FiniteField): readonly number[] {
    return singletonCount;
  }

  /** Torus functions have no field-residue branch. */
  residue(_field?: FiniteField): undefined {
    return undefined;
  }

  /** All defining characteristics support these data; entry points validate prime powers. */
  validateField(_field: FiniteField): void {}
}

const torusFamily = new TorusUnipotentFamily();

/**
 * The rank-zero family for a general torus datum, including GL1 and U1.
 * The caller retains its full lattice and Frobenius; the unique unipotent class,
 * Springer series and constant value tables are shared across all torus forms.
 * Direct torus ICC retains its established type-A normalization.
 */
export function torusProvider(): UnipotentFamily {
  return torusFamily;
}
