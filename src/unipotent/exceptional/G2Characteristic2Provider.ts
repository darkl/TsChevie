// Characteristic-2 G2 class and Springer data follow Chevie.jl src/Ucl.jl
// and src/tbl/weylg2.jl (Meinolf Geck and Jean Michel); Fourier: src/Families.jl.
// Copyright (c) 2025 Jean Michel and contributors (MIT); see LICENSES/Chevie.jl.txt.
import { LaurentPolynomial, ZERO, q } from '../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import type { FiniteField } from '../FiniteField.js';
import { RationalValueProvider, type UnipotentFamily } from '../UnipotentFamily.js';
import { characterSheaves, weylCharacters, fourier, G2UnipotentFamily } from './G2Provider.js';

const good = new G2UnipotentFamily(0);
// The regular class now has component group C2. Principal sheaves take the
// same value on both rational classes; the new cuspidal row has values q,-q.
const X = [
  ...characterSheaves.map((row) => [...row, row[6]]),
  [ZERO, ZERO, ZERO, ZERO, ZERO, ZERO, q, q.neg()],
];

function combination(weights: readonly number[], column: number): LaurentPolynomial {
  return weights.reduce((sum, weight, i) => sum.add(X[i][column].mul(weight)), ZERO);
}

function rows<T>(data: readonly (readonly T[])[]): readonly (readonly T[])[] {
  return Object.freeze(data.map((row) => Object.freeze([...row])));
}

const principalGreen = rows(
  Array.from({ length: 6 }, (_, j) =>
    Array.from({ length: 8 }, (_, c) =>
      combination(
        weylCharacters.map((row) => row[j]),
        c,
      ),
    ),
  ),
);

function valueData(subregularSign: 1 | -1) {
  const green = rows([...principalGreen, X[6].map((p) => p.mul(subregularSign)), X[7]]);
  // The source Springer series select Fourier rows G2[1] and G2[-1].
  // Apply the documented q == -1 mod 3 trace only to the subregular row.
  const unipotent = rows(
    Array.from({ length: 10 }, (_, j) =>
      Array.from(
        { length: 8 },
        (_, c) =>
          new RationalLaurentPolynomial(
            combination(
              [
                ...fourier.slice(0, 6).map((row) => row[j]),
                subregularSign * fourier[7][j],
                fourier[6][j],
              ],
              c,
            ),
            6,
          ),
      ),
    ),
  );

  return Object.freeze({ green, unipotent });
}

const tables = new Map<1 | 2, ReturnType<typeof valueData>>([
  [1, valueData(1)],
  [2, valueData(-1)],
]);
const regularSize = new RationalLaurentPolynomial(
  q.pow(4).mul(q.pow(6).sub(1)).mul(q.pow(2).sub(1)),
  2,
);
const classSizes = Object.freeze([...good.classSizes.slice(0, 6), regularSize, regularSize]);
const geometricClasses = Object.freeze(
  good.geometricClasses.map((c, i) =>
    i === 4 ? Object.freeze({ ...c, componentGroupOrder: 2 }) : c,
  ),
);

/**
 * Characteristic-2 G2 data with a regular C2 component group and eight rational columns.
 * Values stay rational; the residue branch changes only the subregular S3 trace.
 * The regular cuspidal row and its two rational-class columns retain the source convention.
 */
export class G2Characteristic2UnipotentFamily
  extends RationalValueProvider
  implements UnipotentFamily
{
  readonly greenSeriesRowCounts = Object.freeze([6, 1, 1]);
  readonly geometricClasses = geometricClasses;
  readonly rationalClasses = Object.freeze([
    ...good.rationalClasses,
    Object.freeze([4, 1] as const),
  ]);
  readonly columnNames = Object.freeze([...good.columnNames, 'G2_(2)']);
  readonly greenRowNames = Object.freeze([...good.greenRowNames, 'cuspidal[G2]']);
  readonly unipotentRowNames = good.unipotentRowNames;
  readonly classPartitions = good.classPartitions;
  readonly characterPartitions = good.characterPartitions;
  readonly torusPartitions = good.torusPartitions;
  readonly classSizes = classSizes;

  constructor() {
    super();
    Object.freeze(this);
  }

  table(kind: 'green' | 'unipotent', qMod3: 1 | 2 = 1) {
    return tables.get(qMod3)![kind];
  }

  residue(field?: FiniteField): 1 | 2 {
    if (field && field.q % 3n === 2n) {
      return 2;
    } else {
      return 1;
    }
  }

  /** Keep the characteristic-two class branch when numeric inputs select this provider. */
  specializationCharacteristic(_field: FiniteField): number {
    return 2;
  }

  validateField(field: FiniteField, qMod3?: 1 | 2): void {
    if (field.characteristic !== 2) {
      throw new RangeError('G2 characteristic-2 tables require a field of characteristic 2');
    }

    if (qMod3 !== undefined && this.residue(field) !== qMod3) {
      throw new RangeError('Field size conflicts with the selected G2 residue branch');
    }
  }
}
