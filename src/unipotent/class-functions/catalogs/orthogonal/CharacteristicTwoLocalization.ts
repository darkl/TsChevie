import { Rational } from '../../../../algebra/Rational.js';
import { ZERO, ONE } from '../../../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import {
  integerPartitions,
  partitionCentralizer,
} from '../../../classical/characters/SymmetricCharacters.js';
import {
  mixedTorusPositions,
  type EvenTorusCycle,
  type EvenMixedPosition,
} from '../../irreducible/even-symplectic/EvenMixedPositions.js';
import type { CharacteristicTwoClassData } from './CharacteristicTwoExpressions.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import { valueProduct } from '../../irreducible/even-symplectic/EvenPolynomials.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { unipotentClasses } from '../../../green/UnipotentClasses.js';
import { unipotentValues } from '../../../green/ValueTables.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { orthogonalCoreGroup } from '../../irreducible/orthogonal/OrthogonalCharacterDomain.js';
import type { OrthogonalCharacterCore } from '../../irreducible/orthogonal/OrthogonalCharacterTypes.js';
import type { CharacteristicTwoBlock } from './CharacteristicTwoBlocks.js';

interface Removal {
  readonly symbol: ClassicalSymbol;
  readonly sign: number;
}

// Lübeck–Malle, Theorem 3.2. Use actual characters throughout. A negative
// cycle changes the Witt form and carries the extra type-D minus sign.
function removals(symbol: ClassicalSymbol, cycle: RelativeSignedCycle): Removal[] {
  const result: Removal[] = [];
  const { rows } = symbol;
  for (const [i, source] of rows.entries()) {
    let j = i;
    if (cycle.sign < 0) {
      j = 1 - i;
    }
    for (const [at, x] of source.entries()) {
      const y = x - cycle.length;
      if (y < 0 || rows[j].includes(y)) {
        continue;
      }
      let parity = source.filter((v) => y < v && v < x).length;
      if (i !== j) {
        parity = 1 + at + rows[j].filter((v) => v < y).length;
      }
      const next: [number[], number[]] = [[...rows[0]], [...rows[1]]];
      next[i].splice(at, 1);
      next[j].push(y);
      next[j].sort((a, b) => a - b);
      result.push({ symbol: new ClassicalSymbol(next), sign: (-1) ** parity });
    }
  }
  return result;
}

interface Component {
  readonly symbol: ClassicalSymbol;
  readonly weight: ValuePolynomial;
}
type Expansion = ReadonlyMap<string, Component>;

function add(
  terms: Map<string, Component>,
  symbol: ClassicalSymbol,
  value: ValuePolynomial,
  coefficient: Rational | number,
): void {
  // The invariant basis uses the SUM of a degenerate pair, with no fork index.
  const key = symbol.toString();
  const weight = polynomialCombination([
    [terms.get(key)?.weight ?? ZERO, 1],
    [value, coefficient],
  ]);
  if (weight.isZero) {
    terms.delete(key);
  } else {
    terms.set(key, { symbol, weight });
  }
}

/** Orthogonal complement to the torus projection, in the actual character basis.
 * S has almost rows and actual columns, including for a nonsymmetric twisted family. */
export function nonuniformPart(core: OrthogonalCharacterCore): Expansion {
  const terms = new Map<string, Component>();
  if (core.rank < 4) {
    return terms;
  }
  const catalog = unipotentCharacters(orthogonalCoreGroup(true, core));
  const family = catalog.families.find((f) => f.characterIndices.includes(core.characterIndex));
  if (!family) {
    throw new Error('Missing unipotent D family');
  }
  const j = family.characterIndices.indexOf(core.characterIndex);
  const principal = new Set(catalog.almostHarishChandraSeries[0].characterIndices);
  for (const [i, index] of family.characterIndices.entries()) {
    if (principal.has(index)) {
      continue;
    }
    const row = family.fourier[i];
    for (const [k, actual] of family.characterIndices.entries()) {
      const { parameter } = catalog.characters[actual];
      if (parameter.kind !== 'symbol' || parameter.symbol.degeneracy !== undefined) {
        throw new Error('A nonprincipal D family requires nondegenerate symbols');
      }
      add(terms, parameter.symbol, ONE, row[j].mul(row[k]));
    }
  }
  return terms;
}

/** Restrict along the indicated rational torus slots, retaining the full residual D symbol. */
function restrictCycles(vector: Expansion, cycles: readonly RelativeSignedCycle[]): Expansion {
  let result = vector;
  for (const cycle of cycles) {
    const next = new Map<string, Component>();
    for (const { symbol, weight } of result.values()) {
      for (const term of removals(symbol, cycle)) {
        add(next, term.symbol, weight, term.sign);
      }
    }
    result = next;
  }
  return result;
}

const columns = new WeakMap<CharacteristicTwoBlock, Expansion>();

// The adjoint uses the projection of the evaluation functional onto invariant
// symbols: average the two actual values, then pair with norm squared two.
function fixedColumn(block: CharacteristicTwoBlock): Expansion {
  const cached = columns.get(block);
  if (cached) {
    return cached;
  }
  const group = orthogonalCoreGroup(true, { ...block.info, characterIndex: 0 });
  const catalog = unipotentCharacters(group);
  const table = unipotentValues(unipotentClasses(group, 2));
  const j = table.columnNames.indexOf(block.info.unipotentLabel);
  if (j < 0) {
    throw new Error('Missing rational fixed SO label');
  }
  const values = new Map<string, Component>();
  for (const [i, c] of catalog.characters.entries()) {
    if (c.parameter.kind !== 'symbol') {
      throw new Error('Expected a D symbol on the fixed space');
    }
    const { symbol } = c.parameter;
    const value = table.scalar[i][j];
    if (symbol.degeneracy === undefined) {
      add(values, symbol, value, 1);
    } else {
      add(values, new ClassicalSymbol(symbol.rows), value, new Rational(1, 2));
    }
  }
  columns.set(block, values);
  return values;
}

/** Restrict the fixed-space evaluation functional by adjunction. */
function inducedColumn(
  block: CharacteristicTwoBlock,
  cycles: readonly RelativeSignedCycle[],
): Expansion {
  return restrictCycles(fixedColumn(block), cycles);
}

/** Scalar product in the graph-invariant basis, including the orbit sizes. */
function pairColumn(vector: Expansion, column: Expansion): ValuePolynomial {
  const terms: (readonly [ValuePolynomial, number])[] = [];
  for (const [key, { symbol, weight }] of vector) {
    const value = column.get(key);
    if (value !== undefined) {
      const [x, y] = symbol.rows;
      const pair = x.length === y.length && x.every((v, i) => v === y[i]);
      terms.push([valueProduct([value.weight, weight]), 1 + Number(pair)]);
    }
  }
  return polynomialCombination(terms);
}

/**
 * Resolve the leftover GL/U factors in the torus basis. The two changes of
 * basis cancel, leaving 1/z_lambda and the Green row for the union of the
 * allocated and leftover cycles. Only the leftover cycles act on the core.
 */
function localTrace(
  data: CharacteristicTwoClassData,
  block: CharacteristicTwoBlock,
  vector: Expansion,
  remaining: readonly number[],
  allocated: readonly (readonly RelativeSignedCycle[])[],
  budget: number,
): ValuePolynomial {
  const fixed = data.parameter.cycles.length;
  // With no nonuniform D factor in the intersection Levi the restriction
  // is zero, including when this position has two possible orientations.
  if (remaining[fixed] < 4) {
    return ZERO;
  }
  const local = inducedColumn(block, allocated[fixed]);
  let count = 0;
  function visit(i: number, current: Expansion): ValuePolynomial {
    if (i === fixed) {
      if (++count > budget) {
        throw new RangeError('SO Levi contraction exceeds maximumTerms');
      }
      return pairColumn(current, local);
    }
    const primary = data.parameter.cycles[i];
    const terms: (readonly [ValuePolynomial, Rational])[] = [];
    for (const parts of integerPartitions(remaining[i])) {
      const relative = parts.map((length) => ({
        length,
        sign: (primary.sign ** length) as 1 | -1,
      }));
      const next = restrictCycles(
        current,
        relative.map((c) => ({ ...c, length: c.length * primary.length })),
      );
      if (next.size === 0) {
        continue;
      }
      const value = data.matching[i].greenValue([...allocated[i], ...relative]);
      if ('direct' in value) {
        throw new Error('A GL/U primary has one Green value');
      }
      const contribution = valueProduct([value, visit(i + 1, next)]);
      terms.push([contribution, new Rational(1n, partitionCentralizer(parts))]);
    }
    return polynomialCombination(terms);
  }
  return visit(0, vector);
}

/**
 * Localize the graph-invariant nonuniform part of the residual D row.
 * One signed position suffices when a residual fixed space can absorb
 * the Dickson parity. Smaller fixed spaces have zero correction.
 */
export function nonuniformPositions(
  data: CharacteristicTwoClassData,
  rank: number,
  vector: Expansion,
  cycles: readonly EvenTorusCycle[],
  budget: number,
): readonly EvenMixedPosition[] {
  const block = data.block;
  if (!block || block.info.rank < 4 || block.identity || vector.size === 0) {
    return [];
  }
  const blocks = data.matching.map((matching, i) => ({
    matching,
    size: matching.capacity,
    degree: data.parameter.cycles[i]?.length ?? 1,
  }));
  return mixedTorusPositions(blocks, cycles, rank, budget, (remaining, allocated) =>
    localTrace(data, block, vector, remaining, allocated, budget),
  );
}
