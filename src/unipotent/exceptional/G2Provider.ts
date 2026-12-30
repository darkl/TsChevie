// G2 character-sheaf data and Springer correspondence follow Chevie.jl src/Ucl.jl
// and src/tbl/weylg2.jl, credited there to Meinolf Geck and Jean Michel.
// The S3 Fourier matrix follows src/Families.jl.
// Copyright (c) 2025 Jean Michel and contributors (MIT); see LICENSES/Chevie.jl.txt.
import { g2WeylCharacterNames } from './PrincipalLabels.js';
import { LaurentPolynomial, ONE, ZERO, q } from '../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import type { Matrix } from '../../algebra/Matrix.js';
import type { FiniteField } from '../FiniteField.js';
import {
  RationalValueProvider,
  type UnipotentClass,
  type UnipotentFamily,
} from '../UnipotentFamily.js';

// The first six rows are the principal Springer series; the seventh is cuspidal.
// Columns expand the subregular S3 local systems using its character table.
export const characterSheaves: readonly (readonly LaurentPolynomial[])[] = [
  [ONE, ONE, ONE, ONE, ONE, ONE, ONE],
  [q.pow(6), ZERO, ZERO, ZERO, ZERO, ZERO, ZERO],
  [q.pow(3), ZERO, q, q.mul(2), ZERO, q.neg(), ZERO],
  [q.pow(3), q.pow(3), ZERO, ZERO, ZERO, ZERO, ZERO],
  [q.pow(5).add(q), q, q, q, q, q, ZERO],
  [q.pow(4).add(q.pow(2)), q.pow(2), q.pow(2), ZERO, ZERO, ZERO, ZERO],
  [ZERO, ZERO, ZERO, q.pow(2), q.pow(2).neg(), q.pow(2), ZERO],
];
export const weylCharacters = [
  [1, 1, 1, 1, 1, 1],
  [1, -1, -1, 1, 1, 1],
  [1, 1, -1, -1, 1, -1],
  [1, -1, 1, -1, 1, -1],
  [2, 0, 0, 1, -1, -2],
  [2, 0, 0, -1, -1, 2],
];
// Numerators over six, in the Lusztig Drinfeld-double ordering.
const s3Fourier = [
  [1, 3, 2, 2, 1, 3, 2, 2],
  [3, 3, 0, 0, -3, -3, 0, 0],
  [2, 0, 4, -2, 2, 0, -2, -2],
  [2, 0, -2, 4, 2, 0, -2, -2],
  [1, -3, 2, 2, 1, -3, 2, 2],
  [3, -3, 0, 0, -3, 3, 0, 0],
  [2, 0, -2, -2, 2, 0, 4, -2],
  [2, 0, -2, -2, 2, 0, -2, 4],
];
const familyIndices = [4, 5, 3, 2, 7, 6, 8, 9];
export const fourier = Array.from({ length: 10 }, () => Array<number>(10).fill(0));
fourier[0][0] = fourier[1][1] = 6;
for (let i = 0; i < 8; i++) {
  for (let j = 0; j < 8; j++) {
    fourier[familyIndices[i]][familyIndices[j]] = s3Fourier[i][j];
  }
}

function combination(weights: readonly number[], column: number): LaurentPolynomial {
  return weights.reduce((sum, weight, i) => sum.add(characterSheaves[i][column].mul(weight)), ZERO);
}

const principalGreen = Object.freeze(
  Array.from({ length: 6 }, (_, j) =>
    Object.freeze(
      Array.from({ length: 7 }, (_, c) =>
        combination(
          weylCharacters.map((row) => row[j]),
          c,
        ),
      ),
    ),
  ),
);

function valueData(cuspidalSign: 1 | -1) {
  const green = Object.freeze([
    ...principalGreen,
    Object.freeze(characterSheaves[6].map((p) => p.mul(cuspidalSign))),
  ]);
  // Ucl.jl documents the negative cuspidal Frobenius trace for q == -1 mod 3.
  // Apply it to the character-sheaf row before the same Fourier transform.
  // The cuspidal Springer series corresponds to the Fourier row of G2[1].
  const unipotent = Object.freeze(
    Array.from({ length: 10 }, (_, i) => {
      const weights = [...fourier.slice(0, 6).map((row) => row[i]), cuspidalSign * fourier[7][i]];

      return Object.freeze(
        Array.from(
          { length: 7 },
          (_, c) => new RationalLaurentPolynomial(combination(weights, c), 6),
        ),
      );
    }),
  );

  return Object.freeze({ green, unipotent });
}

const tables = new Map<1 | 2, ReturnType<typeof valueData>>([
  [1, valueData(1)],
  [2, valueData(-1)],
]);
const orderWithoutUnipotentPart = q.pow(6).sub(1).mul(q.pow(2).sub(1));
const subregularSize = q.pow(2).mul(orderWithoutUnipotentPart);
const classSizes = Object.freeze([
  ONE,
  q.pow(6).sub(1),
  q.pow(2).mul(q.pow(6).sub(1)),
  new RationalLaurentPolynomial(subregularSize, 6),
  new RationalLaurentPolynomial(subregularSize, 2),
  new RationalLaurentPolynomial(subregularSize, 3),
  q.pow(4).mul(orderWithoutUnipotentPart),
]);
const names = ['1', 'A1', '~A1', 'G2(a1)', 'G2'];
const dimBu = [6, 3, 2, 1, 0];
const geometricClasses = Object.freeze(
  names.map((name, i) => {
    let componentGroupOrder = 1;

    if (i === 3) {
      componentGroupOrder = 6;
    }

    return Object.freeze({
      name,
      partition: Object.freeze([]),
      dimension: 12 - 2 * dimBu[i],
      dimBu: dimBu[i],
      componentGroupOrder,
    });
  }),
);

export const CYCLOTOMIC_G2_MESSAGE =
  'G2 characteristic 3 has non-rational values; use cyclotomicGreenTable or cyclotomicUnipotentValues';

function requireSupportedCharacteristic(p: number): void {
  if (p === 3) {
    throw new RangeError(CYCLOTOMIC_G2_MESSAGE);
  }

  if (p === 2) {
    throw new RangeError(
      'G2 characteristic 2 requires characteristic-specific classes; use unipotentClasses(group, 2)',
    );
  }
}

/**
 * Split G2 in good characteristic, from the attributed character-sheaf and S3 Fourier data.
 * Seven rational classes and both q-mod-3 branches share the same labels; the branch
 * changes the subregular cuspidal trace before the Fourier transform.
 */
export class G2UnipotentFamily extends RationalValueProvider implements UnipotentFamily {
  readonly greenSeriesRowCounts = Object.freeze([6, 1]);
  readonly geometricClasses: readonly UnipotentClass[] = geometricClasses;
  readonly rationalClasses = Object.freeze(
    [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [3, 1],
      [3, 2],
      [4, 0],
    ].map((pair) => Object.freeze(pair as [number, number])),
  );
  readonly columnNames = Object.freeze([
    '1',
    'A1',
    '~A1',
    'G2(a1)',
    'G2(a1)_(21)',
    'G2(a1)_(3)',
    'G2',
  ]);
  readonly greenRowNames = Object.freeze(['A0', '~A1', 'A1', 'G2', 'A2', 'A1+~A1', 'cuspidal']);
  readonly unipotentRowNames = unipotentRowNames;
  readonly classPartitions: Matrix = Object.freeze([]);
  readonly characterPartitions: Matrix = Object.freeze([]);
  readonly torusPartitions: Matrix = Object.freeze([]);
  readonly classSizes = classSizes;

  constructor(characteristic: number) {
    super();
    requireSupportedCharacteristic(characteristic);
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

  specializationCharacteristic(field: FiniteField): number | undefined {
    if (field.characteristic === 2) {
      return 2;
    } else {
      return undefined;
    }
  }

  validateField(field: FiniteField, qMod3?: 1 | 2): void {
    requireSupportedCharacteristic(field.characteristic);

    if (qMod3 !== undefined && this.residue(field) !== qMod3) {
      throw new RangeError('Field size conflicts with the selected G2 residue branch');
    }
  }
}

export const unipotentRowNames = Object.freeze([
  ...g2WeylCharacterNames,
  'G2[-1]',
  'G2[1]',
  'G2[zeta3]',
  'G2[zeta3^2]',
]);
