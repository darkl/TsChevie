import { CyclotomicHalfPolynomial } from '../../../algebra/CyclotomicHalfPolynomial.js';
import { ONE, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { freezeMatrix } from '../../../algebra/Matrix.js';
import { directFactors } from '../../../rootdata/DirectFactors.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { productIndices, productName, productPhase } from '../../products/ProductCombinatorics.js';
import type {
  ProductCharacterParameter,
  UnipotentCharacter,
} from '../../UnipotentCharacterTypes.js';
import type {
  HarishChandraData,
  HarishChandraCharacter,
  HarishChandraMatrix,
} from '../harish-chandra/HarishChandraTypes.js';
import type { RationalLeviFactor } from '../lusztig/LusztigTypes.js';
import { inducedCharacterDegrees } from './LeviCharacters.js';
import { rationalLeviCoset, standardLeviDatum } from './LeviInput.js';

/** The common character-only part of a single-factor Levi map. */
type FactorLeviData = Pick<
  HarishChandraData,
  | 'chain'
  | 'blockSizes'
  | 'blockRoots'
  | 'factors'
  | 'leviCharacters'
  | 'groupCharacters'
  | 'scalar'
>;

/** Tensor data in the original ambient lattices; family-specific scalar indices are multiplied. */
export interface ProductLeviData extends FactorLeviData {
  readonly group: RootDatum;
  readonly coset?: RootDatumCoset;
  readonly levi: RootDatum;
  readonly leviCoset: RootDatumCoset;
  readonly leviSimpleRoots: readonly number[];
  readonly twistWord: readonly number[];
  readonly degreeIndex: LaurentPolynomial;
  readonly inducedDegrees: HarishChandraData['inducedDegrees'];
  readonly factors: readonly RationalLeviFactor[];
}

/** Tensor exact ordinary character records without constructing Green or ICC data. */
function tensorCharacters(
  catalogs: readonly (readonly HarishChandraCharacter[])[],
): readonly UnipotentCharacter<ProductCharacterParameter>[] {
  return Object.freeze(
    productIndices(catalogs.map((c) => c.length)).map((tuple) => {
      const records = tuple.map((v, i) => catalogs[i][v]);
      let degree = CyclotomicHalfPolynomial.of(ONE);
      let fakeDegree = CyclotomicHalfPolynomial.of(ONE);

      for (const r of records) {
        degree = degree.mul(r.degree);
        fakeDegree = fakeDegree.mul(r.fakeDegree);
      }

      return Object.freeze({
        name: productName(records.map((r) => r.name)),
        parameter: Object.freeze({
          kind: 'product' as const,
          factors: Object.freeze(records.map((r) => r.parameter)),
        }),
        degree: degree.toRationalPolynomial(),
        fakeDegree: fakeDegree.toRationalPolynomial(),
        a: records.reduce((sum, r) => sum + r.a, 0),
        A: records.reduce((sum, r) => sum + r.A, 0),
        frobeniusEigenvalue: productPhase(records.map((r) => r.frobeniusEigenvalue)),
      });
    }),
  );
}

/** Kronecker product in the same Cartesian source/target order as the character catalogs. */
function tensorMaps(matrices: readonly HarishChandraMatrix[]): HarishChandraMatrix {
  const rows = productIndices(matrices.map((m) => m.length));
  const columns = productIndices(matrices.map((m) => m[0].length));

  return Object.freeze(
    rows.map((a) =>
      Object.freeze(
        columns.map((b) => matrices.reduce((value, m, i) => value * m[a[i]][b[i]], 1n)),
      ),
    ),
  );
}

/**
 * Compose supported factor maps after certifying an integral direct product and
 * factor-preserving Frobenius. Each reflection word projects by deleting the
 * other components' commuting generators, preserving its written factor order.
 * The models index characters; the returned Levi is cut from the caller's paired
 * lattice, and its full normalized wF is constructed there independently.
 * @throws RangeError for a coupled/unverified lattice splitting, a factor-permuting
 * Frobenius, or an unsupported factor map. No map is inferred from its diagram alone.
 */
export function productLeviData<T extends FactorLeviData>(
  group: RootDatum,
  roots: readonly number[],
  word: readonly number[],
  coset: RootDatumCoset | undefined,
  create: (
    input: RootDatum | RootDatumCoset,
    roots: readonly number[],
    word: readonly number[],
  ) => T,
  index: (data: T) => LaurentPolynomial,
): ProductLeviData {
  const decomposition = directFactors(group, coset);
  const data = decomposition.map((f) =>
    create(
      f.input,
      roots.filter((r) => f.rootIndices.includes(r)).map((r) => f.rootIndices.indexOf(r)),
      word.filter((r) => f.rootIndices.includes(r)).map((r) => f.rootIndices.indexOf(r)),
    ),
  );
  const levi = standardLeviDatum(group, roots);
  const leviCharacters = tensorCharacters(data.map((d) => d.leviCharacters));
  const groupCharacters = tensorCharacters(data.map((d) => d.groupCharacters));
  const degreeIndex = data.reduce((p, d) => p.mul(index(d)), ONE);
  const factors: RationalLeviFactor[] = [];
  let offset = 0;

  for (const d of data) {
    let rationalFactors = d.factors;

    if (rationalFactors === undefined) {
      rationalFactors = d.blockSizes.map((size, i) => ({ blocks: [i], size, extensionDegree: 1 }));
    }

    for (const f of rationalFactors) {
      factors.push(Object.freeze({ ...f, blocks: Object.freeze(f.blocks.map((i) => i + offset)) }));
    }

    offset += d.blockSizes.length;
  }

  let result: ProductLeviData = {
    group,
    levi,
    leviCoset: rationalLeviCoset(group, levi, word, coset),
    leviSimpleRoots: roots,
    twistWord: word,
    chain: Object.freeze(
      data.flatMap((d, i) => d.chain.map((r) => decomposition[i].rootIndices[r])),
    ),
    blockSizes: Object.freeze(data.flatMap((d) => [...d.blockSizes])),
    blockRoots: freezeMatrix(
      data.flatMap((d, i) =>
        d.blockRoots.map((block) => block.map((r) => decomposition[i].rootIndices[r])),
      ),
    ),
    factors: Object.freeze(factors),
    leviCharacters,
    groupCharacters,
    scalar: tensorMaps(data.map((d) => d.scalar)),
    degreeIndex,
    inducedDegrees: inducedCharacterDegrees(leviCharacters, degreeIndex),
  };

  if (coset !== undefined) {
    result = { ...result, coset };
  }

  return Object.freeze(result);
}
