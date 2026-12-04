// MIT Chevie.jl Uch.jl, Families.jl and tbl/weyl2a.jl conventions.
// Frank Luebeck & Jean Michel (C) 1992--2001; Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import { freezeMatrix } from '../algebra/Matrix.js';
import { Rational } from '../algebra/Rational.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import { cartanmat } from '../coxeter/CartanFamilies.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { bipartitions, type Bipartition } from './ClassicalSymbols.js';
import { TypeACharacterProvider } from './TypeACharacters.js';
import { unitaryCharacterName, unitaryPartitionData } from './UnitaryPartitions.js';
import type {
  RootOfUnity,
  UnipotentCharacter,
  UnipotentCharacterFamily,
  UnipotentCharacterProvider,
  UnipotentHarishChandraSeries,
} from './UnipotentCharacterTypes.js';

const cache = new Map<number, UnipotentCharacterProvider>();

// The split hook degrees have integral coefficients. Ennola substitution and
// a preferred-extension sign therefore stay in Z[q], without evaluating q.
function signedEnnola(value: ValuePolynomial, signExponent: number): LaurentPolynomial {
  return new LaurentPolynomial(
    value.coefficients.map((coefficient, i) => {
      const c = Rational.of(coefficient).toBigInt();

      if ((value.valuation + i + signExponent) % 2 === 0) {
        return c;
      }

      return -c;
    }),
    value.valuation,
  );
}

function coreEigenvalue(core: number): RootOfUnity {
  const d = BigInt(core);
  const exponent = ((d - 1n) * d * (d + 1n) * (d + 2n)) / 8n;

  if (exponent % 2n === 0n) {
    return Object.freeze({ order: 1, exponent: 0 });
  }

  return Object.freeze({ order: 2, exponent: 1 });
}

function pairKey(pair: Bipartition): string {
  return pair.map((partition) => partition.join(',')).join('|');
}

function unitaryData(group: RootDatum): UnipotentCharacterProvider {
  const n = group.semisimpleRank + 1;
  const cached = cache.get(n);

  if (cached !== undefined) {
    return cached;
  }

  const split = new TypeACharacterProvider(group);
  const parameters = split.characters.map((c) => unitaryPartitionData(c.parameter.parts));
  const characters: readonly UnipotentCharacter[] = Object.freeze(
    split.characters.map((c, i) =>
      Object.freeze({
        ...c,
        name: unitaryCharacterName(c.parameter.parts),
        degree: signedEnnola(c.degree, c.A),
        fakeDegree: signedEnnola(c.fakeDegree, c.a),
        frobeniusEigenvalue: coreEigenvalue(parameters[i].core),
      }),
    ),
  );

  const cores = [...new Set(parameters.map((p) => p.core))].sort((a, b) => a - b);
  const harishChandraSeries: readonly UnipotentHarishChandraSeries[] = Object.freeze(
    cores.map((core) => {
      const size = (core * (core + 1)) / 2;
      const rank = (n - size) / 2;
      const indices = characters.flatMap((_, i) => {
        if (parameters[i].core === core) {
          return [i];
        }

        return [];
      });

      // The normalized quotient already applies C2 -> B2. B1 -> A1
      // instead orders the sign character first, then the trivial character.
      const order = new Map(bipartitions(rank).map((pair, i) => [pairKey(pair), i]));

      indices.sort((a, b) => {
        if (rank === 1) {
          return parameters[a].quotient[0].length - parameters[b].quotient[0].length;
        }

        return (
          order.get(pairKey(parameters[a].quotient))! - order.get(pairKey(parameters[b].quotient))!
        );
      });

      let relativeType: 'A' | 'B' | 'C' = 'B';

      if (rank <= 1) {
        relativeType = 'A';
      } else if (core === 0 && rank !== 2) {
        relativeType = 'C';
      }

      const exponents = Array<number>(rank).fill(2);

      if (rank > 0) {
        exponents[0] = 2 * core + 1;
      }

      if (core === 0 && rank === 2) {
        exponents.reverse();
      }

      let cuspidalName = 'Id';

      if (size > 1) {
        let subscript = String(size - 1);

        if (size - 1 >= 10) {
          subscript = `{${subscript}}`;
        }

        cuspidalName = `{}^2A_${subscript}`;
      }

      return Object.freeze({
        relativeRank: rank,
        relativeCartan: freezeMatrix(cartanmat(relativeType, rank)),
        levi: Object.freeze(Array.from({ length: Math.max(0, size - 1) }, (_, i) => rank + i)),
        characterIndices: Object.freeze(indices),
        parameterExponents: Object.freeze(exponents),
        cuspidalName,
        frobeniusEigenvalue: coreEigenvalue(core),
      });
    }),
  );

  const almostHarishChandraSeries = Object.freeze([
    Object.freeze({
      ...split.harishChandraSeries[0],
      relativeFrobenius: Object.freeze(Array.from({ length: n - 1 }, (_, i) => n - 2 - i)),
    }),
  ]);

  const families: readonly UnipotentCharacterFamily[] = Object.freeze(
    split.families.map((family, i) => {
      const c = characters[i];
      let name = 'C_1';
      let sign = 1;

      if ((c.a + c.A) % 2 !== 0) {
        name = "C'_1";
        sign = -1;
      }

      return Object.freeze({
        ...family,
        name,
        fourier: Object.freeze([Object.freeze([new Rational(sign)])]),
      });
    }),
  );

  const result = Object.freeze({
    characters,
    harishChandraSeries,
    almostHarishChandraSeries,
    families,
  });
  cache.set(n, result);

  return result;
}

/** Standalone unitary type A characters from hook degrees, 2-cores and 2-quotients. */
export class UnitaryCharacterProvider implements UnipotentCharacterProvider {
  readonly characters: readonly UnipotentCharacter[];
  readonly harishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly almostHarishChandraSeries: readonly UnipotentHarishChandraSeries[];
  readonly families: readonly UnipotentCharacterFamily[];

  /** Retain canonical relative numbering and map cuspidal Levis into the caller's simple roots. */
  constructor(group: RootDatum) {
    const data = unitaryData(group);
    const indices = group.components[0].indices;

    this.characters = data.characters;
    this.harishChandraSeries = Object.freeze(
      data.harishChandraSeries.map((series) =>
        Object.freeze({
          ...series,
          levi: Object.freeze(series.levi.map((i) => indices[i])),
        }),
      ),
    );
    this.almostHarishChandraSeries = data.almostHarishChandraSeries;
    this.families = data.families;
    Object.freeze(this);
  }
}

/** Select split or unitary A once from the normalized simple-root action, including A1's trivial action. */
export function typeACharacterProvider(
  group: RootDatum,
  coset?: RootDatumCoset,
): UnipotentCharacterProvider {
  const indices = group.components[0].indices;

  if (coset === undefined || indices.every((r) => coset.phi[r] === r)) {
    return new TypeACharacterProvider(group);
  }

  if (!indices.every((r, i) => coset.phi[r] === indices[indices.length - 1 - i])) {
    throw new RangeError('Type A characters require a split or unitary diagram action');
  }

  return new UnitaryCharacterProvider(group);
}
