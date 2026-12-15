import { Rational } from '../../../../algebra/Rational.js';
import {
  evenSignedParameters,
  bipartitions,
} from '../../../classical/characters/ClassicalSymbols.js';
import type { EvenSignedParameter } from '../../../classical/characters/ClassicalSymbols.js';
import { partitionCentralizer } from '../../../classical/characters/SymmetricCharacters.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { lusztigInduction } from '../../../levi/lusztig/Lusztig.js';
import { orthogonalCharacterDomain, orthogonalCoreGroup } from './OrthogonalCharacterDomain.js';
import type { OrthogonalCharacterDomain } from './OrthogonalCharacterDomain.js';
import {
  orthogonalCoreTorusCoefficient,
  orthogonalCharacterWord,
} from './OrthogonalCharacterTori.js';
import type { OrthogonalJordanCharacter } from './OrthogonalCharacterTypes.js';
import type { EvenCharacterExpansion } from '../even-symplectic/EvenCharacterExpansion.js';
import { symbolFourier, signedTerms } from '../ClassicalSymbolExpansion.js';
/** Height of one Fourier column, or the larger of two heights in odd SO. */
export interface OrthogonalExpansion extends EvenCharacterExpansion {
  readonly height?: number;
  /** Local defects on the +1 and −1 element spaces. In odd SO the first is positive odd and the second signed even. */
  readonly defects?: readonly [number, number];
}
const cache = new Map<string, readonly OrthogonalExpansion[]>();
/**
 * Expand one residual row. The torus projection includes both D orientations.
 * A norm deficit must be filled exactly by the other Fourier columns.
 */
export function orthogonalCoreExpansion(
  domain: OrthogonalCharacterDomain,
  character: OrthogonalJordanCharacter,
  budget: number,
  torusOnly: boolean = false,
): readonly OrthogonalExpansion[] {
  const core = character.residual;
  if (core === undefined) {
    return Object.freeze([{ coefficient: new Rational(1), cycles: [] }]);
  }
  const key = JSON.stringify([domain.even, core, torusOnly]);
  const prior = cache.get(key);
  if (prior !== undefined) {
    if (prior.length > budget) {
      throw new RangeError('Orthogonal core expansion exceeds maximumTerms');
    }
    return prior;
  }
  const G = orthogonalCoreGroup(domain.even, core);
  const catalog = unipotentCharacters(G);
  const record = catalog.characters[core.characterIndex];
  if (record === undefined) {
    throw new RangeError('Invalid residual SO unipotent character index');
  }
  let local: OrthogonalCharacterDomain;
  if (domain.even) {
    local = orthogonalCharacterDomain(G, {
      kind: 'even-orthogonal',
    });
  } else {
    local = orthogonalCharacterDomain(G, {
      kind: 'odd-orthogonal',
    });
  }
  let classes: readonly EvenSignedParameter[] = bipartitions(core.rank).map((partitions) => ({
    partitions,
  }));
  if (domain.even && core.rank > 1) {
    if (core.form === 'nonsplit') {
      classes = classes.filter((c) => c.partitions[1].length % 2 === 1);
    } else {
      classes = evenSignedParameters(core.rank).classes;
    }
  } else if (domain.even) {
    const sign = 1 - 2 * Number(core.form === 'nonsplit');
    classes = classes.filter((c) => c.partitions[Number(sign === -1)].length === 1);
  }
  if (classes.length > budget) {
    throw new RangeError('Orthogonal core expansion exceeds maximumTerms');
  }
  let coefficient;
  if (domain.even && core.rank >= 4) {
    coefficient = orthogonalCoreTorusCoefficient(
      catalog,
      core.rank,
      core.form === 'nonsplit',
      core.characterIndex,
    );
  } else {
    coefficient = undefined;
  }
  const result: OrthogonalExpansion[] = [];
  let norm = new Rational(0);
  for (const c of classes) {
    const cycles = c.partitions.flatMap((parts, i) =>
      parts.map((length) => ({
        length,
        relativeLength: length,
        sign: ([1, -1] as const)[i],
        factor: -1,
      })),
    );
    let orientation: 'even' | 'odd' = 'even';
    if (c.degeneracy === 0) {
      orientation = 'odd';
    }
    let a;
    if (coefficient) {
      a = coefficient(c);
    } else {
      a = lusztigInduction(G, [], orthogonalCharacterWord(local, cycles, orientation)).scalar[0][
        core.characterIndex
      ];
    }
    const [plus, minus] = c.partitions;
    let centralizer =
      partitionCentralizer(plus) *
      partitionCentralizer(minus) *
      2n ** BigInt(plus.length + minus.length);
    const splitClass = minus.length === 0 && plus.every((length) => length % 2 === 0);
    if (domain.even && !splitClass) {
      centralizer /= 2n;
    }
    const weight = new Rational(a, centralizer);
    norm = norm.add(weight.mul(a));
    if (a !== 0n) {
      result.push({ coefficient: weight, cycles, reverseOrthogonalFrame: orientation === 'odd' });
    }
  }
  if (norm.numerator > norm.denominator || norm.numerator < 0n) {
    throw new Error('Orthogonal torus projection has an invalid exact norm');
  }
  if (!torusOnly && !norm.equals(1) && record.parameter.kind === 'symbol') {
    for (const { h, pair, weight: orderedWeight } of symbolFourier(
      record.parameter.symbol.rows,
      domain.even,
      budget,
    )) {
      // On SO the odd heights in type D vanish. Transposition
      // multiplies the trace and its Fourier entry by the same Witt
      // sign, so the two orders give one column with twice the weight.
      if (h <= 0 || (domain.even && h % 2 !== 0)) {
        continue;
      }
      const weight = orderedWeight.mul(1 + Number(domain.even));
      norm = norm.add(weight.mul(weight));
      // The coordinate sign in §3.8 is combined with the local Witt
      // signs in orthogonalTraceMatches, after adding the free cycles.
      for (const term of signedTerms(pair, 0, -1)) {
        if (result.length >= budget) {
          throw new RangeError('Orthogonal core expansion exceeds maximumTerms');
        }
        result.push({ height: h, cycles: term.cycles, coefficient: weight.mul(term.weight) });
      }
    }
  }
  if (!torusOnly && !norm.equals(1)) {
    throw new RangeError(
      'A nonuniform orthogonal core needs normalized mixed traces (torus projection norm ' +
        norm +
        ')',
    );
  }
  const frozen = Object.freeze(
    result.map((r) =>
      Object.freeze({ ...r, cycles: Object.freeze(r.cycles.map((c) => Object.freeze(c))) }),
    ),
  );
  cache.set(key, frozen);
  return frozen;
}
