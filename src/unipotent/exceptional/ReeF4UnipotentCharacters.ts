// Ree F4 character data follow MIT Chevie.jl Uch.jl and tbl/weyl2f4.jl.
// Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { CyclotomicNumber } from '../../algebra/CyclotomicNumber.js';
import { CyclotomicHalfPolynomial } from '../../algebra/CyclotomicHalfPolynomial.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { RootOfUnity } from '../UnipotentCharacterTypes.js';
import type {
  ExactUnipotentCharacterProvider,
  ExactUnipotentCharacterFamily,
  ExactUnipotentHarishChandraSeries,
} from '../ExactCharacterTypes.js';

const root2 = CyclotomicNumber.rootOfUnity(8).add(CyclotomicNumber.rootOfUnity(8, -1));
type ExactMatrixInput = readonly (readonly (number | CyclotomicNumber)[])[];

function matrix(input: ExactMatrixInput): readonly (readonly CyclotomicNumber[])[] {
  return Object.freeze(input.map((row) => Object.freeze(row.map(CyclotomicNumber.of))));
}

// The native coset fake degrees use v=sqrt(Q). Their almost-series positions
// differ from actual induction, so retain that injection explicitly.
const fakeSlots = [0, 1, 2, 3, 4, 18, 19, 6, 8, 9, 7];
const sparseFakeDegrees: readonly (readonly number[])[] = [
  [1, 0],
  [1, 24],
  [1, 8, 1, 16],
  [1, 2, -1, 4, 1, 8, -1, 12, 1, 14],
  [-1, 10, 1, 12, -1, 16, 1, 20, -1, 22],
  [1, 6, -1, 8, -1, 16, 1, 18],
  [-1, 6, 1, 8, -2, 12, 1, 16, -1, 18],
  [1, 4, 1, 20],
  [1, 1, -1, 5, 1, 7, -1, 11],
  [1, 13, -1, 17, 1, 19, -1, 23],
  [-1, 5, 2, 9, -1, 11, -1, 13, 2, 15, -1, 19],
];

// Literal nonsymmetric sub-D(tilde S4) Fourier block, with denominator twelve.
// Its rows label almost characters, and its columns label actual characters.
const s = root2.mul(3);
const minusS = s.neg();
const largeNumerator: ExactMatrixInput = [
  [3, 3, 6, -6, -3, -3, -3, -3, -3, -3, 0, 0, 0],
  [0, 0, 0, -4, 4, 4, 0, 0, 0, 0, 4, 4, -8],
  [-6, -6, 0, -4, -2, -2, 0, 0, 0, 0, 4, 4, 4],
  [3, 3, 6, 2, 1, 1, 3, 3, 3, 3, 4, 4, 4],
  [s, minusS, 0, 0, minusS, s, s, s, minusS, minusS, 0, 0, 0],
  [s, minusS, 0, 0, s, minusS, minusS, s, minusS, s, 0, 0, 0],
  [s, minusS, 0, 0, s, minusS, s, minusS, s, minusS, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 6, -6, -6, 6, 0, 0, 0],
  [3, 3, -6, -6, -3, -3, 3, 3, 3, 3, 0, 0, 0],
  [-3, -3, 6, -2, -1, -1, 3, 3, 3, 3, -4, -4, -4],
  [0, 0, 0, -4, 4, 4, 0, 0, 0, 0, 4, -8, 4],
  [0, 0, 0, -4, 4, 4, 0, 0, 0, 0, -8, 4, 4],
  [s, minusS, 0, 0, minusS, s, minusS, minusS, s, s, 0, 0, 0],
];

const names: readonly string[] = [
  'phi1,0',
  'phi1,8',
  'phi2,1',
  "phi1,4''",
  "phi1,4'",
  '^2F4[-E3]',
  '^2F4[-1]',
  '^2F4^2[-1]',
  '^2B2[1,3]:2',
  '^2B2[1,3]:11',
  '^2F4^3[-1]',
  '^2B2[1,5]:2',
  '^2B2[1,5]:11',
  '^2F4[-I]',
  '^2F4[I]',
  '^2F4^2[I]',
  '^2F4^2[-I]',
  '^2F4^2[-E3^2]',
  'phi2,3',
  'phi2,2',
  '^2F4^4[-1]',
];

const parameters: readonly (readonly number[])[] = [
  [1, 0],
  [1, 8],
  [2, 1],
  [1, 4, 2],
  [1, 4, 1],
  [1],
  [1],
  [1],
  [2],
  [1, 1],
  [1],
  [2],
  [1, 1],
  [1],
  [1],
  [1],
  [1],
  [1],
  [2, 3],
  [2, 2],
  [1],
];

const largeLabels: readonly string[] = [
  'z,\\chi_3',
  't_1t_2,1',
  'z,\\chi_2',
  '1,1',
  'zt_1t_2t_3,1',
  't_1t_2t_3,\\zeta_8^6',
  't_1t_2t_3,\\zeta_8^2',
  't_1t_3,\\zeta_8^6',
  "z,\\chi'_3",
  'z,\\varepsilon',
  't_1t_2,\\zeta_6^4',
  't_1t_2,\\zeta_6^2',
  'zt_1t_2t_3,\\zeta_8^4',
];

function phase(order: number = 1, exponent: number = 0): RootOfUnity {
  return Object.freeze({ order, exponent });
}

function family(
  name: string,
  members: readonly number[],
  labels: readonly string[],
  numerator: ExactMatrixInput,
  denominator: number = 1,
  special: number = members[0],
): ExactUnipotentCharacterFamily {
  return Object.freeze({
    name,
    characterIndices: Object.freeze([...members]),
    labels: Object.freeze([...labels]),
    fourier: Object.freeze(
      numerator.map((row) =>
        Object.freeze(row.map((x) => CyclotomicNumber.of(x).div(denominator))),
      ),
    ),
    specialCharacter: special,
    cospecialCharacter: special,
  });
}

function series(
  relativeCartan: ExactMatrixInput,
  levi: readonly number[],
  characterIndices: readonly number[],
  cuspidalName: string = 'Id',
  frobeniusEigenvalue: RootOfUnity = phase(),
  parameterExponents: readonly number[] = [],
  relativeFrobenius?: readonly number[],
): ExactUnipotentHarishChandraSeries {
  const data: ExactUnipotentHarishChandraSeries = {
    relativeRank: relativeCartan.length,
    relativeCartan: matrix(relativeCartan),
    levi: Object.freeze([...levi]),
    characterIndices: Object.freeze([...characterIndices]),
    cuspidalName,
    frobeniusEigenvalue,
    parameterExponents: Object.freeze([...parameterExponents]),
  };

  if (relativeFrobenius !== undefined) {
    return Object.freeze({ ...data, relativeFrobenius: Object.freeze([...relativeFrobenius]) });
  }

  return Object.freeze(data);
}

const cuspidalLevi = [0, 1, 2, 3];
const cuspidals = [
  series([], cuspidalLevi, [5], '{}^2F_4[-\\zeta_3]', phase(6, 5)),
  series([], cuspidalLevi, [6], '{}^2F_4[-1]', phase(2, 1)),
  series([], cuspidalLevi, [7], '{}^2F_4^2[-1]', phase(2, 1)),
  series([], cuspidalLevi, [10], '{}^2F_4^3[-1]', phase(2, 1)),
  series([], cuspidalLevi, [13], '{}^2F_4[-i]', phase(4, 3)),
  series([], cuspidalLevi, [14], '{}^2F_4[i]', phase(4, 1)),
  series([], cuspidalLevi, [15], '{}^2F_4^2[i]', phase(4, 1)),
  series([], cuspidalLevi, [16], '{}^2F_4^2[-i]', phase(4, 3)),
  series([], cuspidalLevi, [17], '{}^2F_4^2[-\\zeta_3^2]', phase(6, 1)),
  series([], cuspidalLevi, [20], '{}^2F_4^4[-1]', phase(2, 1)),
];
const actualSeries = Object.freeze([
  series(
    [
      [2, -1],
      [root2.neg().sub(2), 2],
    ],
    [],
    [0, 4, 3, 1, 2, 19, 18],
    'Id',
    phase(),
    [2, 4],
  ),
  series([[2]], [1, 2], [9, 8], '{}^2B_2[1,3]', phase(8, 3), [12]),
  series([[2]], [1, 2], [12, 11], '{}^2B_2[1,5]', phase(8, 5), [12]),
  ...cuspidals,
]);
const almostSeries = Object.freeze([
  series(
    [
      [2, -1, 0, 0],
      [-1, 2, root2.neg(), 0],
      [0, root2.neg(), 2, -1],
      [0, 0, -1, 2],
    ],
    [],
    [0, 1, 2, 3, 4, 18, 19, 6, 8, 9, 7],
    'Id',
    phase(),
    [],
    [3, 2, 1, 0],
  ),
  series(
    [
      [2, root2.neg()],
      [root2.neg(), 2],
    ],
    [1, 2],
    [11, 12, 14],
    'B_2',
    phase(2, 1),
    [],
    [1, 0],
  ),
  series([], cuspidalLevi, [20], 'F_4[-1]', phase(2, 1)),
  series([], cuspidalLevi, [13], 'F_4[-i]', phase(4, 3)),
  series([], cuspidalLevi, [10], 'F_4[i]', phase(4, 1)),
  series([], cuspidalLevi, [5], 'F_4[\\zeta_3]', phase(3, 1)),
  series([], cuspidalLevi, [17], 'F_4[\\zeta_3^2]', phase(3, 2)),
  series([], cuspidalLevi, [15], 'F_4[1]', phase(1, 0)),
  series([], cuspidalLevi, [16], 'F_4^2[1]', phase(1, 0)),
]);
let cache: ExactUnipotentCharacterProvider | undefined;

function catalog(): ExactUnipotentCharacterProvider {
  if (cache !== undefined) {
    return cache;
  }

  const negativeRoot = root2.neg();
  const families = Object.freeze([
    family('C_1', [0], [''], [[1]]),
    family('C_1', [1], [''], [[1]]),
    family(
      'sub D(\\tilde S_4)',
      [2, 18, 19, 6, 7, 10, 13, 14, 15, 16, 5, 17, 20],
      largeLabels,
      largeNumerator,
      12,
      6,
    ),
    family('C_1', [3], [''], [[1]]),
    family("C''_1", [4], [''], [[-1]]),
    family(
      'X_2',
      [8, 11],
      ['1', '2'],
      [
        [negativeRoot, negativeRoot],
        [negativeRoot, root2],
      ],
      2,
    ),
    family(
      'X_2',
      [9, 12],
      ['1', '2'],
      [
        [negativeRoot, negativeRoot],
        [negativeRoot, root2],
      ],
      2,
    ),
  ]);
  const zero = new CyclotomicHalfPolynomial([]);
  const fake = Array<CyclotomicHalfPolynomial>(21).fill(zero);

  for (const [i, sparse] of sparseFakeDegrees.entries()) {
    let polynomial = zero;

    for (let j = 0; j < sparse.length; j += 2) {
      polynomial = polynomial.add(new CyclotomicHalfPolynomial([sparse[j]], sparse[j + 1] / 2));
    }

    fake[fakeSlots[i]] = polynomial;
  }

  // D=S^T f, with zero fake slots outside the principal almost series.
  const degrees = Array<CyclotomicHalfPolynomial>(21).fill(zero);

  for (const block of families) {
    for (const [j, global] of block.characterIndices.entries()) {
      for (const [i, other] of block.characterIndices.entries()) {
        degrees[global] = degrees[global].add(fake[other].scale(block.fourier[i][j]));
      }
    }
  }

  const induction = new Map(
    actualSeries.flatMap((h) => h.characterIndices.map((i) => [i, h] as const)),
  );
  const characters = Object.freeze(
    names.map((name, i) => {
      const h = induction.get(i);

      if (h === undefined) {
        throw new Error('Ree actual Harish-Chandra series omit a character');
      }

      return Object.freeze({
        name,
        parameter: Object.freeze({
          kind: 'harishChandra' as const,
          cuspidalName: h.cuspidalName,
          relativeParameter: Object.freeze([...parameters[i]]),
        }),
        degree: degrees[i],
        fakeDegree: fake[i],
        a: degrees[i].valuation,
        A: degrees[i].valuation + (degrees[i].coefficients.length - 1) / 2,
        frobeniusEigenvalue: h.frobeniusEigenvalue,
      });
    }),
  );
  cache = Object.freeze({
    characters,
    harishChandraSeries: actualSeries,
    almostHarishChandraSeries: almostSeries,
    families,
  });

  return cache;
}

function transportSeries(
  data: readonly ExactUnipotentHarishChandraSeries[],
  indices: readonly number[],
): readonly ExactUnipotentHarishChandraSeries[] {
  return Object.freeze(
    data.map((h) =>
      Object.freeze({
        ...h,
        levi: Object.freeze(h.levi.map((i) => indices[i]).sort((a, b) => a - b)),
      }),
    ),
  );
}

/**
 * Return all 21 Ree F4 characters with exact cyclotomic Fourier degrees, actual
 * I2(8)/Suzuki/cuspidal induction and distinct almost series. Transport the
 * cuspidal Levi embeddings to the caller's paired root frame. Standalone
 * character and Fourier inputs keep this path independent of value-table factors.
 */
export function reeF4UnipotentCharacterProvider(group: RootDatum): ExactUnipotentCharacterProvider {
  const data = catalog();
  const indices = group.components[0].indices;

  return Object.freeze({
    ...data,
    harishChandraSeries: transportSeries(data.harishChandraSeries, indices),
    almostHarishChandraSeries: transportSeries(data.almostHarishChandraSeries, indices),
  });
}
