import { ONE, q } from '../../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { unipotentCharacters } from '../../../../UnipotentCharacters.js';
import {
  integerPartitions,
  partitionCentralizer,
  symmetricCharacter,
} from '../../../../classical/characters/SymmetricCharacters.js';
import { symbolBipartition } from '../../../../levi/shared/ClassicalLeviCharacters.js';
import type { EigenvalueExpression } from '../../../symbolic/ExpressionTypes.js';
import { symbolicConstant } from '../../../symbolic/SymbolicElements.js';
import { elementPower, elementProduct } from '../../../symbolic/SymbolicElementArithmetic.js';
import {
  visitSignedBlockAllocations,
  type SignedBlockAllocation,
} from '../../../symbolic/signed-cycles/SignedBlockMatching.js';
import {
  evenCharacterArguments,
  evenCharacterExpansions,
  type EvenCharacterExpansion,
} from '../../even-symplectic/EvenCharacterExpansion.js';
import type { EvenTorusCycle } from '../../even-symplectic/EvenMixedPositions.js';
import type { OrthogonalCharacterPower } from '../../even-symplectic/EvenCharacterTypes.js';
import { orthogonalCoreGroup } from '../../orthogonal/OrthogonalCharacterDomain.js';
import { orthogonalCoreExpansion } from '../../orthogonal/OrthogonalCoreExpansion.js';
import { orthogonalInductionSign } from '../../orthogonal/OrthogonalCharacterTori.js';
import { OrthogonalCharacterTerms } from '../../orthogonal/OrthogonalCharacterTerms.js';
import type {
  OrthogonalCharacterCore,
  OrthogonalCharacterFactor,
  OrthogonalCharacterTerm,
} from '../../orthogonal/OrthogonalCharacterTypes.js';
import type { GSOCharacterData } from '../GSOCharacterData.js';
import type { NonsquareOuterClassData } from '../GSOClass.js';
import { goOuterAverages } from './GOOuterUnipotent.js';

// The two D2 factors are ordered by the native product catalog. Recover
// their sign from the marked torus instead of assigning a generic D index.
function forkSign(data: GSOCharacterData, core: OrthogonalCharacterCore, budget: number): bigint {
  const record = unipotentCharacters(orthogonalCoreGroup(true, core)).characters[
    core.characterIndex
  ];
  if (record.parameter.kind === 'symbol' && record.parameter.symbol.degeneracy !== undefined) {
    return 2n * BigInt(record.parameter.symbol.degeneracy) - 1n;
  }
  if (core.rank === 2) {
    const tori = orthogonalCoreExpansion(
      data.domain,
      { factors: [], residual: core },
      budget,
      true,
    );
    let difference = new Rational(0);
    for (const torus of tori) {
      if (torus.cycles.length === 1 && torus.cycles[0].length === 2 && torus.cycles[0].sign === 1) {
        difference = difference.add(
          torus.coefficient.mul(2 - 4 * Number(torus.reverseOrthogonalFrame === true)),
        );
      }
    }
    if (difference.equals(1) || difference.equals(-1)) {
      return difference.toBigInt();
    }
  }
  throw new Error('Missing split fork of the degenerate symbol');
}

// Formula (1). The fork difference has already removed the 2^ell factor
// from the signed centralizer. Enumerate partitions of half the D rank.
function forkExpansion(data: GSOCharacterData, budget: number): readonly EvenCharacterExpansion[] {
  const row = data.character.orthogonal;
  let core = data.symbols.negative,
    rows = data.symbols.second;
  if (row.spinorTwist) {
    core = row.residual;
    rows = data.symbols.first;
  }
  if (core === undefined) {
    return [{ cycles: [], coefficient: new Rational(1) }];
  }
  const sign = forkSign(data, core, budget);
  const [rho] = symbolBipartition({ rows });
  const result: EvenCharacterExpansion[] = [];
  for (const partition of integerPartitions(core.rank / 2)) {
    const trace = symmetricCharacter(rho, partition);
    if (trace === 0n) {
      continue;
    }
    if (result.length >= budget) {
      throw new RangeError('GO fork expansion exceeds maximumTerms');
    }
    const doubled = partition.map((p) => 2 * p);
    result.push({
      coefficient: new Rational(sign * trace, partitionCentralizer(doubled)),
      cycles: doubled.map((length) => ({ length, relativeLength: length, sign: 1, factor: -1 })),
    });
  }
  return result;
}

interface SpinTransport {
  readonly sign: number;
  readonly multiplier: number;
  readonly shifts: readonly RationalLaurentPolynomial[];
}

// Formula (6) acts on the original determinant arguments. Preserve the
// caller's residues, including their coupled unitary multiplier reduction.
function spinTransport(data: GSOCharacterData): SpinTransport {
  const row = data.character.orthogonal;
  if (!row.spinorTwist) {
    return { sign: 1, multiplier: 0, shifts: [] };
  }
  let parity = Number(row.orientation === 'odd');
  let correction =
    Number(data.domain.form === 'nonsplit') + Number(data.symbols.negative?.form === 'nonsplit');
  const shifts = row.factors.map((factor) => {
    if (factor.sign === -1) {
      const m = factor.partition.reduce((sum, p) => sum + p, 0);
      parity += (factor.degree - 1) * m;
      correction -= m;
    }
    return new RationalLaurentPolynomial(q.pow(factor.degree).sub(factor.sign), 2);
  });
  return { sign: (-1) ** parity, multiplier: correction / 2, shifts };
}

function determinantArguments(
  factors: readonly OrthogonalCharacterFactor[],
  cycles: readonly EvenTorusCycle[],
  marked: SignedBlockAllocation,
  data: NonsquareOuterClassData,
): readonly EigenvalueExpression[] {
  const mu = data.parameter.multiplier;
  const point = [...marked.point];
  // Collapse a norm if the start already returns in one dual step.
  // The two exchanged starts satisfy F(z)=-z and mu/z=z.
  const slots = cycles.map((slot, i) => {
    if (slot.factor < 0 || slot.relativeLength === 1) {
      return slot;
    }
    const index = marked.indices[i];
    const { degree, sign } = factors[slot.factor];
    if (index === 0) {
      if (degree % 2 === 1) {
        point[i] = elementPower(
          elementProduct([symbolicConstant(-1), mu]),
          slot.relativeLength / 2,
        );
      } else {
        point[i] = elementPower(point[i], slot.relativeLength);
      }
    } else {
      const block = data.blocks[index - 1];
      if (degree % block.length !== 0 || block.sign ** (degree / block.length) !== sign) {
        return slot;
      }
      point[i] = elementPower(point[i], slot.relativeLength);
    }
    return { ...slot, relativeLength: 1 };
  });
  return evenCharacterArguments(factors, slots, point, mu, true);
}

interface OuterPhase {
  readonly sign: number;
  readonly quadraticMinusOne: boolean;
  readonly powers: readonly OrthogonalCharacterPower[];
}

function outerPhase(
  fork: readonly EvenTorusCycle[],
  marked: SignedBlockAllocation,
  data: NonsquareOuterClassData,
  spin: SpinTransport,
  args: readonly EigenvalueExpression[],
): OuterPhase {
  let parity = 0,
    delta = 0;
  const odd = new Set<number>();
  for (const [i, { length }] of fork.entries()) {
    const index = marked.indices[i];
    if (index === 0) {
      // kappa_(q²)(c) = -kappa_q(-1).
      parity += length / 2;
      delta += length / 2;
      continue;
    }
    const block = data.blocks[index - 1];
    if (block.sign === -1) {
      // The norm to degree f is mu. Its quadratic character is (-1)^f.
      parity += length / 2;
    } else if ((length / block.length) % 2 === 1) {
      // Here f is even. Frobenius and reciprocal starts have the same
      // quadratic character, and two occurrences cancel.
      if (odd.has(index)) {
        odd.delete(index);
      } else {
        odd.add(index);
      }
    }
  }
  const powers: OrthogonalCharacterPower[] = [];
  for (const index of [...odd].sort((a, b) => a - b)) {
    const block = data.blocks[index - 1];
    powers.push(
      Object.freeze({
        argument: block.element.expression,
        exponent: new RationalLaurentPolynomial(q.pow(block.length).sub(1), 2),
      }),
    );
  }
  for (const [i, exponent] of spin.shifts.entries()) {
    powers.push(Object.freeze({ argument: args[i], exponent }));
  }
  if (spin.multiplier !== 0) {
    powers.push(
      Object.freeze({
        argument: data.parameter.multiplier.expression,
        exponent: ONE.mul(spin.multiplier),
      }),
    );
  }
  return { sign: (-1) ** parity, quadraticMinusOne: delta % 2 === 1, powers };
}

/** Ordered trace on a nonsquare improper similitude, in the original GSO coordinates.
 * The extension sign orders O restrictions independently of the connected multiplier lift.
 * See equations (1) and (6) in docs/orthogonal-outer-ordinary.md. */
export function goOuterOrdinaryTerms(
  source: GSOCharacterData,
  extension: 1 | -1,
  data: NonsquareOuterClassData,
  budget: number,
): readonly OrthogonalCharacterTerm[] {
  if (source.graphAction !== 'invariant') {
    throw new RangeError('A graph pair requires GO Clifford induction');
  }
  const { domain, character, symbols } = source;
  if (character.extension === 'induced') {
    return Object.freeze([]);
  }
  const row = character.orthogonal;
  let rows = symbols.first;
  if (row.spinorTwist) {
    rows = symbols.second;
  }
  const spin = spinTransport(source);
  const sign =
    extension *
    character.extension *
    spin.sign *
    orthogonalInductionSign(domain, row.factors, row.residual, symbols.negative);
  const averages = goOuterAverages(rows, domain.form, data, budget);
  const forks = forkExpansion(source, budget);
  const free = evenCharacterExpansions(row.factors, budget);
  if (forks.length * free.length > budget) {
    throw new RangeError('GO torus expansion exceeds maximumTerms');
  }
  const terms = new OrthogonalCharacterTerms();
  let count = 0;
  for (const average of averages) {
    for (const fork of forks) {
      for (const factor of free) {
        const cycles = [...fork.cycles, ...factor.cycles];
        const target = cycles.map((c) => ({ ...c, indices: [], oddFrame: false }));
        const weight = fork.coefficient.mul(factor.coefficient).mul(sign);
        visitSignedBlockAllocations(
          average.blocks,
          target,
          (marked) => {
            if (++count > budget) {
              throw new RangeError('GO marked allocation exceeds maximumTerms');
            }
            const value = average.trace(marked);
            if (value.isZero) {
              return;
            }
            const args = determinantArguments(row.factors, cycles, marked, data);
            const phase = outerPhase(fork.cycles, marked, data, spin, args);
            const coefficient = weight.mul(marked.multiplicity).mul(phase.sign);
            terms.add(args, value, coefficient, phase.quadraticMinusOne, phase.powers);
          },
          { commonStarts: fork.cycles.length },
        );
      }
    }
  }
  return terms.finish();
}
