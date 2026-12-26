import { q, ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import {
  bipartitions,
  comparePartitions,
  type Bipartition,
} from '../../../classical/characters/ClassicalSymbols.js';
import { integerPartitions } from '../../../classical/characters/SymmetricCharacters.js';
import { mobius, primaryMultiplicity } from '../../catalogs/PrimaryCounting.js';
import type { SpinFieldResidue } from '../spin-packets/PacketShape.js';
import {
  negationCharacter,
  quadraticSigns,
  spinPartitionSize,
} from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';

/** Return of a Frobenius orbit of {y,−y,μ/y,−μ/y} after degree steps. */
export interface SpinOrbitType {
  readonly degree: number;
  /** +1 returns to y and −1 to μ/y, up to the exchange bit. */
  readonly sign: Sign;
  /** Negate the return, joining the two sides into one primary. */
  readonly exchanged: boolean;
}

/** One cyclic parameter k with partitions on the marked side and its negative.
 * Empty sides are allowed on separate returns. An exchange repeats the first partition. */
export interface SpinDualCoordinate extends SpinOrbitType {
  /** Residues lie in [0, q^degree − sign). */
  readonly modulus: LaurentPolynomial;
  /** Partition on the chosen start, empty if only its negative occurs. */
  readonly first: readonly number[];
  /** Partition on the negative start. Equal to first on an exchanged return. */
  readonly second: readonly number[];
}

/** A primitive four-set with a marked eigenvalue. On exchanged returns
 * quadratic is taken on the single linear primary of degree 2d. */
export interface SpinClassCoordinate extends SpinDualCoordinate {
  /** Key in the eigenvalue assignment for the reference projection. */
  readonly name: string;
  readonly quadratic: Sign;
}

/** Realizability requires available(q) ≥ required in each pool. */
export interface SpinOrbitCapacity extends SpinOrbitType {
  /** Character of the marked eigenvalue when counting vector classes. */
  readonly quadratic?: Sign;
  /** Supply of primitive orbits of this type on the chosen field branch. */
  readonly available: RationalLaurentPolynomial;
  /** Number of distinct orbits to choose from that supply. */
  readonly required: number;
}

const signs = [1, -1] as const;

function* types(rank: number): Generator<SpinOrbitType, void, undefined> {
  for (let degree = 1; degree <= rank; degree++) {
    for (const sign of signs) {
      yield { degree, sign, exchanged: false };
      if (2 * degree <= rank) {
        yield { degree, sign, exchanged: true };
      }
    }
  }
}

/** Sort orbit types, then sort actual starts within each type. The ordered
 * decorations on those starts are free, even when two partitions agree. */
function* coordinateLists(rank: number): Generator<readonly SpinDualCoordinate[], void, undefined> {
  const pools = [...types(rank)];
  function* visit(
    remaining: number,
    start: number,
  ): Generator<readonly SpinDualCoordinate[], void, undefined> {
    if (remaining === 0) {
      yield [];
      return;
    }
    for (let i = start; i < pools.length; i++) {
      const type = pools[i];
      const { degree, sign, exchanged } = type;
      if (degree > remaining) {
        break;
      }
      const step = degree * (1 + Number(exchanged));
      const modulus = q.pow(degree).sub(sign);
      for (let size = 1; step * size <= remaining; size++) {
        let pairs: readonly Bipartition[];
        if (exchanged) {
          pairs = integerPartitions(size).map((p) => [p, p] as const);
        } else {
          pairs = bipartitions(size);
        }
        for (const tail of visit(remaining - step * size, i)) {
          for (const [first, second] of pairs) {
            yield [{ ...type, modulus, first, second }, ...tail];
          }
        }
      }
    }
  }
  yield* visit(rank, 0);
}

/** Compare a decorated free spectrum with its simultaneous negative. */
export function compareSides(coordinates: readonly SpinDualCoordinate[]): number {
  for (const { first, second } of coordinates) {
    const order = comparePartitions(first, second);
    if (order !== 0) {
      return order;
    }
  }
  return 0;
}

/** Reversed planes when negation matches a decorated spectrum.
 * Separate sides exchange directly. A joined inverse return reverses both halves. */
export function negationReversals(
  coordinates: readonly SpinDualCoordinate[],
  oppositeSize: number,
): number {
  let reversals = oppositeSize;
  for (const { degree, sign, exchanged, first } of coordinates) {
    if (exchanged && sign === -1) {
      reversals += 2 * degree * spinPartitionSize(first);
    }
  }
  return reversals;
}

/** Allocate the free rank between x²=−μ and the other four-sets.
 * Compare with the simultaneous negation in coordinate order, before
 * refining any of the starts by their quadratic characters. */
export function* orbitProfiles(rank: number): Generator<
  {
    readonly oppositeSize: number;
    readonly coordinates: readonly SpinDualCoordinate[];
    readonly order: number;
  },
  void,
  undefined
> {
  for (let oppositeSize = rank; oppositeSize >= 0; oppositeSize--) {
    for (const coordinates of coordinateLists(rank - oppositeSize)) {
      yield { oppositeSize, coordinates, order: compareSides(coordinates) };
    }
  }
}

/** For separate returns choose the square side if the two signs differ.
 * Otherwise put all square orbits before all nonsquare orbits of a type. */
export function* markOrbits(
  list: readonly SpinDualCoordinate[],
  minus: Sign,
): Generator<readonly SpinClassCoordinate[], void, undefined> {
  const marked: SpinClassCoordinate[] = [];
  function* visit(i: number): Generator<readonly SpinClassCoordinate[], void, undefined> {
    if (i === list.length) {
      yield marked.slice();
      return;
    }
    const c = list[i];
    const change = negationCharacter(c, minus);
    let choices: readonly Sign[] = signs;
    if (c.exchanged) {
      // y^(Q−s)=−1, so the (Q²−1)/2 power is (−1)^((Q+s)/2).
      choices = [-change as Sign];
    } else if (change === -1) {
      choices = [1];
    } else if (i > 0 && sameReturn(c, marked[i - 1]) && marked[i - 1].quadratic === -1) {
      choices = [-1];
    }
    for (const quadratic of choices) {
      marked.push({ ...c, name: 'x' + (i + 1), quadratic });
      yield* visit(i + 1);
      marked.pop();
    }
  }
  yield* visit(0);
}

// Möbius inversion with return in the Klein four group. An even
// iterate sends every return to the identity. Remove c²=μ and x²=−μ
// before inversion, since their four-sets have only two points.
function available(type: SpinOrbitType, cover: Sign, minus: Sign): RationalLaurentPolynomial {
  const { degree, sign, exchanged } = type;
  let count = ZERO;
  const side = 1 - 2 * Number(exchanged);
  for (let l = 1; l <= degree; l++) {
    if (degree % l !== 0) {
      continue;
    }
    const d = degree / l;
    const Q = q.pow(d);
    if (l % 2 === 1) {
      const fixed = Number(cover ** d === side);
      const opposite = Number((cover * minus) ** d === sign * side);
      count = count.add(Q.sub(sign + 2 * (fixed + opposite)).mul(mobius(l)));
    } else if (sign === 1 && !exchanged) {
      count = count.add(Q.sub(2).mul(4 * mobius(l)));
    }
  }
  return new RationalLaurentPolynomial(count, 4 * degree);
}

type Pool = SpinOrbitType & { readonly quadratic?: Sign };
/** Both sides use the same four-set coordinates. Only vector classes refine by sign. */
export type OrbitCoordinate = SpinDualCoordinate & Pool;

/** Compare the Frobenius return data before refinement by a quadratic character. */
function sameReturn(a: SpinOrbitType, b: SpinOrbitType): boolean {
  return a.degree === b.degree && a.sign === b.sign && a.exchanged === b.exchanged;
}

/** Increasing residues are required only within the same refined pool. */
export function samePool(a: Pool, b: Pool): boolean {
  return sameReturn(a, b) && a.quadratic === b.quadratic;
}

// Bias of the quadratic character on ordinary four-sets when -1 is
// square in the return torus. For odd index remove ±1 and ±i from
// the complete cyclic sum. An even squarefree index contributes the
// four possible shorter returns, weighted by their character.
function refined(
  total: RationalLaurentPolynomial,
  type: Pool,
  residue: SpinFieldResidue,
  minus: Sign,
): RationalLaurentPolynomial {
  const { degree, sign, exchanged, quadratic } = type;
  if (quadratic === undefined || exchanged || negationCharacter(type, minus) === -1) {
    return total;
  }
  let bias = ZERO;
  for (let l = 1; l <= degree; l++) {
    if (degree % l !== 0 || mobius(l) === 0) {
      continue;
    }
    const r = degree / l;
    let Q = 1;
    if (r % 2 !== 0) {
      Q = residue;
    }
    if (l % 2 === 1) {
      bias = bias.sub(2 * mobius(l) * (1 + (-1) ** ((Q - sign) / 4)));
    } else if (sign === 1) {
      const sum = q
        .pow(r)
        .mul(2)
        .sub(6 + 4 * Number(Q % 4 === 3));
      bias = bias.add(sum.mul(mobius(l)));
    }
  }
  const scale = BigInt(4 * degree);
  return new RationalLaurentPolynomial(
    total.numerator.mul(scale).add(bias.mul(total.denominator * BigInt(quadratic))),
    2n * scale * total.denominator,
  );
}

/** Count choices of increasing starts independently for each return type. */
export function orbitCounts(
  coords: readonly OrbitCoordinate[],
  cover: Sign,
  residue: SpinFieldResidue,
): {
  readonly capacities: readonly SpinOrbitCapacity[];
  readonly multiplicity: RationalLaurentPolynomial;
} {
  const { minus } = quadraticSigns(BigInt(residue));
  const capacities: SpinOrbitCapacity[] = [];
  for (let i = 0; i < coords.length; ) {
    const type = coords[i];
    let j = i + 1;
    while (j < coords.length && samePool(type, coords[j])) {
      j++;
    }
    const { degree, sign, exchanged, quadratic } = type;
    const count = available(type, cover, minus);
    const pool = {
      degree,
      sign,
      exchanged,
      required: j - i,
      available: refined(count, type, residue, minus),
    };
    if (quadratic === undefined) {
      capacities.push(pool);
    } else {
      capacities.push({ ...pool, quadratic });
    }
    i = j;
  }
  const multiplicity = primaryMultiplicity(
    capacities.map(({ available, required }) => ({
      count: available,
      decorations: Array<string>(required).fill(''),
    })),
  );
  return { capacities, multiplicity };
}
