import { Rational } from '../../../../algebra/Rational.js';
import { identity } from '../../../../algebra/Matrix.js';
import { cartanmat } from '../../../../coxeter/CartanFamilies.js';
import { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { UnipotentCharacter } from '../../../UnipotentCharacterTypes.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { ClassicalDCharacterProvider } from '../../../type-d/ClassicalDCharacters.js';
import { TwistedDUnipotentCharacterProvider } from '../../../type-d/TwistedDUnipotentCharacters.js';
import { so4CharacterAxis } from '../../../type-d/so4/SO4Data.js';
import { typeDSymbols, type SymbolRows } from '../../../classical/characters/ClassicalSymbols.js';
import { symbolFourier, signedTerms } from '../ClassicalSymbolExpansion.js';
import { rationalValue } from '../../../green/factorization/GreenPolynomials.js';
import {
  orthogonalCoreGroup,
  type OrthogonalCharacterDomain,
} from './OrthogonalCharacterDomain.js';
import { orthogonalCoreExpansion, type OrthogonalExpansion } from './OrthogonalCoreExpansion.js';
import type {
  OrthogonalJordanCharacter,
  OrthogonalCharacterCore,
} from './OrthogonalCharacterTypes.js';

// The native D2 and D3 catalogs use their accidental type-A descriptions.
// In split D2 the two degrees q have different fork labels. Elsewhere
// in these small ranks the generic degree identifies the symbol uniquely.
function fixedRows(core: OrthogonalCharacterCore, record: UnipotentCharacter): SymbolRows {
  const { rank, characterIndex } = core;
  if (!record) {
    throw new RangeError('Invalid fixed-space SO unipotent character index');
  }
  if (rank === 1) {
    if (core.form === 'nonsplit') {
      return [[0, 1], []];
    }
    return [[1], [0]];
  }
  if (record.parameter.kind === 'symbol') {
    return record.parameter.symbol.rows;
  }
  if (rank === 2 && core.form !== 'nonsplit') {
    return typeDSymbols(rank)[so4CharacterAxis[characterIndex]].rows;
  }
  const model = new RootDatum(identity(rank), cartanmat('D', rank));
  let provider: ClassicalDCharacterProvider | TwistedDUnipotentCharacterProvider;
  if (core.form === 'nonsplit') {
    provider = new TwistedDUnipotentCharacterProvider(
      model,
      Array.from({ length: rank }, (_, i) => i),
    );
  } else {
    provider = new ClassicalDCharacterProvider(model);
  }
  const matches = provider.characters.filter((c) => rationalValue(record.degree).equals(c.degree));
  if (matches.length !== 1) {
    throw new Error('Small-rank vector degree does not identify one orthogonal symbol');
  }
  return matches[0].parameter.symbol.rows;
}

/** Mark a fixed-space label by positive defect, then by the largest single on top.
 * A catalog enumerating the same core can supply the native character directly. */
export function markedSymbol(
  core?: OrthogonalCharacterCore,
  character?: UnipotentCharacter,
): {
  readonly rows: SymbolRows;
  readonly degenerate: boolean;
} {
  if (core === undefined) {
    return { rows: [[], []], degenerate: true };
  }
  const record =
    character ??
    unipotentCharacters(orthogonalCoreGroup(true, core)).characters[core.characterIndex];
  return markedRows(fixedRows(core, record));
}

/** Mark a pair of beta sets by signed defect and then by the largest single. */
export function markedRows(input: SymbolRows): {
  readonly rows: SymbolRows;
  readonly degenerate: boolean;
} {
  const [top, bottom] = input;
  let order = top.length - bottom.length;
  for (let i = top.length - 1; order === 0 && i >= 0; i--) {
    order = top[i] - bottom[i];
  }
  let rows: SymbolRows = [top, bottom];
  if (order < 0) {
    rows = [bottom, top];
  }
  return { rows, degenerate: order === 0 };
}

// W, §§3.7–3.8. The two symplectic centralizer factors have independent
// odd symbols. Start with both full single-symbol averages, including
// their toral terms (this also covers the A1 labels of SO3).
function oddPair(left: OrthogonalExpansion, right: OrthogonalExpansion): OrthogonalExpansion {
  const h = left.height ?? 0;
  const k = right.height ?? 0;
  const sum = h + k + 1;
  const gap = Math.abs(h - k);
  let d = sum,
    e = gap;
  // The seed sign has exponent (d+e-1)/2, congruent to max(h,k).
  // The two Weyl signs have exponents h and k, leaving only the
  // lower-height sign for an odd gap. Free cycles enter at matching.
  let coefficient = left.coefficient.mul(right.coefficient);
  if (gap % 2 === 1) {
    d = gap;
    e = sum;
    let lower = right;
    if (h < k) {
      lower = left;
    }
    coefficient = coefficient.mul(lower.cycles.reduce((v, c) => v * c.sign, 1));
  }
  if (h < k) {
    e = -e;
  }
  const cycles = [...left.cycles.map((c) => ({ ...c, factor: -2 })), ...right.cycles];
  if (h === 0 && k === 0) {
    return { coefficient, cycles };
  }
  return { coefficient, cycles, height: Math.max(h, k), defects: [d, e] };
}

/**
 * In odd SO the connected dual centralizer gives a full tensor product.
 * In even SO restrict Waldspurger's ordered O symbols to SO. The two torus projections
 * descend with the connected-label stabilizer. Nonzero signed defects retain
 * the order lost by that projection. See docs/orthogonal-character-values.md.
 */
export function orthogonalPairedExpansion(
  domain: OrthogonalCharacterDomain,
  character: OrthogonalJordanCharacter,
  budget: number,
): readonly OrthogonalExpansion[] {
  const { residual, negative, constituent } = character;
  if (!residual || !negative) {
    throw new Error('A paired expansion needs both fixed dual spaces');
  }
  const first = orthogonalCoreExpansion(domain, { factors: [], residual }, budget);
  const other = orthogonalCoreExpansion(domain, { factors: [], residual: negative }, budget);
  if (!domain.even) {
    if (first.length * other.length > budget) {
      throw new RangeError('Orthogonal paired expansion exceeds maximumTerms');
    }
    return first.flatMap((left) => other.map((right) => oddPair(left, right)));
  }
  const a = markedSymbol(residual);
  const b = markedSymbol(negative);
  const paired = !a.degenerate && !b.degenerate;
  if (paired !== (constituent !== undefined)) {
    throw new RangeError(
      'The disconnected dual centralizer requires a constituent exactly when both fixed symbols are nondegenerate',
    );
  }
  const result: OrthogonalExpansion[] = [];
  function add(term: OrthogonalExpansion) {
    if (result.length >= budget) {
      throw new RangeError('Orthogonal paired expansion exceeds maximumTerms');
    }
    result.push(term);
  }
  const weight = new Rational(1, 1 + Number(paired));
  const positive = first.filter((t) => !t.height);
  const minus = other.filter((t) => !t.height);
  for (const left of positive) {
    for (const right of minus) {
      add({
        coefficient: weight.mul(left.coefficient).mul(right.coefficient),
        cycles: [...left.cycles.map((c) => ({ ...c, factor: -2 })), ...right.cycles],
        reverseOrthogonalFrame: left.reverseOrthogonalFrame !== right.reverseOrthogonalFrame,
      });
    }
  }

  // Both degenerate labels are uniform. Their relative fork orientation
  // already distinguishes the two restrictions of the full O row.
  if (a.degenerate && b.degenerate) {
    return result;
  }
  for (const term of orderedOrthogonalColumns(a.rows, b.rows, constituent, false, budget)) {
    add(term);
  }
  return result;
}

/** The two parities of the same ordered Fourier transform, before localization. */
export function* orderedOrthogonalColumns(
  first: SymbolRows,
  negative: SymbolRows,
  constituent: '+' | '-' | undefined,
  outer: boolean,
  budget: number,
): Generator<
  OrthogonalExpansion & { readonly defects: readonly [number, number] },
  void,
  undefined
> {
  let second = negative;
  if (constituent === '-') {
    second = [second[1], second[0]];
  }
  for (const left of symbolFourier(first, true, budget)) {
    for (const right of symbolFourier(second, true, budget)) {
      const h = left.h,
        k = right.h;
      // Simultaneous transposition gives the same weighted trace.
      // On the outer component take d>0. On SO omit the balanced part
      // already handled by the ordinary torus projection.
      if (outer) {
        if ((h + k) % 2 === 0 || h + k < 0) {
          continue;
        }
      } else if ((h + k) % 2 !== 0 || h < 0 || (h === 0 && k <= 0)) {
        continue;
      }
      const fourier = left.weight.mul(right.weight).mul(2);
      for (const x of signedTerms(left.pair, Number(h < 0), -2)) {
        for (const y of signedTerms(right.pair, Number(k < 0), -1)) {
          yield {
            defects: [h + k, h - k],
            coefficient: fourier.mul(x.weight).mul(y.weight),
            cycles: [...x.cycles, ...y.cycles],
          };
        }
      }
    }
  }
}
