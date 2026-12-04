// Labels and Harish–Chandra/Fourier conventions follow MIT Chevie.jl Uch.jl,
// Families.jl and weyla.jl. Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Generic degrees are computed independently from the type A hook formula.
import { partitionName } from './PartitionNames.js';
import { typeAOrderProduct } from './TypeAProducts.js';
import { ONE, q } from '../algebra/LaurentPolynomial.js';
import { freezeMatrix } from '../algebra/Matrix.js';
import { Rational } from '../algebra/Rational.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { integerPartitions, partitionStatistic } from './SymmetricCharacters.js';
import type {
  RootOfUnity,
  UnipotentCharacter,
  UnipotentCharacterFamily,
  UnipotentCharacterProvider,
  UnipotentHarishChandraSeries,
} from './UnipotentCharacterTypes.js';

const eigenvalue: RootOfUnity = Object.freeze({ order: 1, exponent: 0 });
const singletonFourier = Object.freeze([Object.freeze([new Rational(1)])]);
const cache = new Map<number, UnipotentCharacterProvider>();

/**
 * The hook formula q^n(lambda) prod_{i=1}^n(q^i-1)/prod_cells(q^hook-1)
 * gives both generic and fake degrees in split type A. Cancel by exact polynomial
 * division before shifting by n(lambda), so q=1 introduces no numerical limit.
 * The same immutable records serve every isogeny and central-torus extension.
 */
function characterData(n: number): UnipotentCharacterProvider {
  const cached = cache.get(n);

  if (cached) {
    return cached;
  }

  const numerator = typeAOrderProduct(n);

  const characters = Object.freeze(
    integerPartitions(n).map((parts): UnipotentCharacter => {
      let denominator = ONE;

      for (let i = 0; i < parts.length; i++) {
        for (let j = 0; j < parts[i]; j++) {
          let hook = parts[i] - j;

          for (let row = i + 1; row < parts.length; row++) {
            if (parts[row] > j) {
              hook++;
            }
          }

          denominator = denominator.mul(q.pow(hook).sub(1));
        }
      }

      const a = partitionStatistic(parts);
      const degree = numerator.divExact(denominator).mul(q.pow(a));
      const A = (n * (n - 1)) / 2 - parts.reduce((sum, part) => sum + (part * (part - 1)) / 2, 0);
      let name = partitionName(parts);

      if (n === 1) {
        name = 'Id';
      }

      return Object.freeze({
        name,
        parameter: Object.freeze({ kind: 'partition' as const, parts }),
        degree,
        fakeDegree: degree,
        a,
        A,
        frobeniusEigenvalue: eigenvalue,
      });
    }),
  );
  const indices = Object.freeze(characters.map((_, i) => i));
  const harishChandraSeries: readonly UnipotentHarishChandraSeries[] = Object.freeze([
    Object.freeze({
      relativeRank: n - 1,
      relativeCartan: freezeMatrix(cartanmat('A', n - 1)),
      levi: Object.freeze([]),
      characterIndices: indices,
      parameterExponents: Object.freeze(Array<number>(n - 1).fill(1)),
      cuspidalName: 'Id',
      frobeniusEigenvalue: eigenvalue,
    }),
  ]);
  const families: readonly UnipotentCharacterFamily[] = Object.freeze(
    indices.map((i) =>
      Object.freeze({
        name: 'C_1',
        characterIndices: Object.freeze([i]),
        labels: Object.freeze(['']),
        fourier: singletonFourier,
        specialCharacter: i,
        cospecialCharacter: i,
      }),
    ),
  );
  const almostHarishChandraSeries = Object.freeze(
    harishChandraSeries.map((series) =>
      Object.freeze({ ...series, parameterExponents: Object.freeze([] as number[]) }),
    ),
  );
  const data = Object.freeze({
    characters,
    harishChandraSeries,
    almostHarishChandraSeries,
    families,
  });
  cache.set(n, data);

  return data;
}

/** Rank-general split type A character provider, including the trivial-character torus boundary. */
export class TypeACharacterProvider implements UnipotentCharacterProvider {
  readonly characters: readonly UnipotentCharacter[];
  readonly harishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly families: readonly UnipotentCharacterFamily[];
  readonly almostHarishChandraSeries: readonly UnipotentHarishChandraSeries[];

  /** Read the semisimple rank; isogenies and central directions preserve these character data. */
  constructor(group: RootDatum) {
    const data = characterData(group.semisimpleRank + 1);
    this.characters = data.characters;
    this.harishChandraSeries = data.harishChandraSeries;
    this.families = data.families;
    this.almostHarishChandraSeries = data.almostHarishChandraSeries;
    Object.freeze(this);
  }
}
