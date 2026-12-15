import { integerKernel } from '../../../../algebra/IntegerLattice.js';
import { q, ZERO } from '../../../../algebra/LaurentPolynomial.js';
import { signedCharacterData } from '../../../classical/characters/SignedCharacters.js';
import { integerPartitions } from '../../../classical/characters/SymmetricCharacters.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { orthogonalCoreGroup } from '../orthogonal/OrthogonalCharacterDomain.js';
import { orthogonalCoreTorusCoefficient } from '../orthogonal/OrthogonalCharacterTori.js';
import type { OrthogonalCharacterCore } from '../orthogonal/OrthogonalCharacterTypes.js';
import { markedSymbol } from '../orthogonal/OrthogonalPairedExpansion.js';

type Weight = (cycles: readonly RelativeSignedCycle[]) => number;

/**
 * Cuspidality leaves only elliptic columns. Certify a unique integral line
 * from the known moments, then require odd connected parity and unit norm.
 * The symmetry trace fixes its global sign independently of inversion.
 */
export function cuspidalWeight(core: OrthogonalCharacterCore): Weight | undefined {
  const [a, b] = markedSymbol(core).rows;
  if (core.rank < 4 || b.length !== 0 || !a.every((x, i) => x === i)) {
    return undefined;
  }
  const r = core.rank - 1;
  // With two moments a larger kernel requires additional input.
  if (integerPartitions(r).length > 3) {
    return undefined;
  }
  const W = signedCharacterData(r);
  const elliptic = W.partitions.flatMap(([positive, negative], i) => {
    if (positive.length !== 0) {
      return [];
    }
    return [{ parts: negative, size: W.classSizes[i], degree: W.gradedRegular[i] }];
  });
  const { basis } = integerKernel([
    elliptic.map((c) => Number(c.size)),
    elliptic.map((c) => Number(c.size) * c.parts.filter((x) => x === 1).length),
  ]);
  if (basis.length !== 1) {
    return undefined;
  }
  const vector = basis[0];
  const norm = elliptic.reduce((sum, c, i) => sum + c.size * BigInt(vector[i]) ** 2n, 0n);
  if (norm !== W.order) {
    return undefined;
  }
  const twisted = core.form === 'nonsplit';
  const connected = orthogonalCoreTorusCoefficient(
    unipotentCharacters(orthogonalCoreGroup(true, core)),
    core.rank,
    twisted,
    core.characterIndex,
  );
  // The inverted plane has the complementary Witt sign.
  const odd = elliptic.some(({ parts }, i) => {
    if (vector[i] % 2 === 0) {
      return false;
    }
    const negativePlane = (parts.length % 2 === 1) !== twisted;
    if (negativePlane) {
      return connected({ partitions: [[], [...parts, 1]] }) % 2n !== 0n;
    }
    return connected({ partitions: [[1], parts] }) % 2n !== 0n;
  });
  if (!odd) {
    return undefined;
  }
  // Require the degree numerator in the variable q-2 to have a
  // constant sign. This checks the ordering for every even field.
  const degree = elliptic
    .reduce((sum, c, i) => sum.add(c.degree.mul(c.size * BigInt(vector[i]))), ZERO)
    .mul((-1) ** r);
  const shifted = degree.coefficients.reduceRight((s, c) => s.mul(q.add(2)).add(c), ZERO);
  const sign = Number(shifted.coefficient(0) > 0n) * 2 - 1;
  if (shifted.coefficient(0) === 0n || shifted.coefficients.some((c) => c * BigInt(sign) < 0n)) {
    return undefined;
  }
  const traces = new Map(elliptic.map(({ parts }, i) => [parts.join(','), sign * vector[i]]));
  return (cycles) => {
    if (cycles.some((c) => c.sign === 1)) {
      return 0;
    }
    const key = cycles
      .map((c) => c.length)
      .sort((x, y) => y - x)
      .join(',');
    const trace = traces.get(key);
    if (trace === undefined) {
      throw new Error('Missing elliptic twisted torus');
    }
    return trace;
  };
}
