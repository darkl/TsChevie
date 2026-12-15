import { Rational } from '../../../../algebra/Rational.js';
import { identity } from '../../../../algebra/Matrix.js';
import { cartanmat } from '../../../../coxeter/CartanFamilies.js';
import { RootDatum } from '../../../../rootdata/RootDatum.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { ClassicalDCharacterProvider } from '../../../type-d/ClassicalDCharacters.js';
import { TwistedDUnipotentCharacterProvider } from '../../../type-d/TwistedDUnipotentCharacters.js';
import { so4CharacterAxis } from '../../../type-d/so4/SO4Data.js';
import { typeDSymbols, type SymbolRows } from '../../../classical/characters/ClassicalSymbols.js';
import { symbolFourier, signedTerms } from '../ClassicalSymbolExpansion.js';
import { rationalValue } from '../even-symplectic/EvenPolynomials.js';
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
function fixedRows(core: OrthogonalCharacterCore): SymbolRows {
  const { rank, characterIndex } = core;
  const record = unipotentCharacters(orthogonalCoreGroup(true, core)).characters[characterIndex];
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

// Mark by positive defect, then by the largest single on top at defect zero.
function markedSymbol(core: OrthogonalCharacterCore) {
  const [top, bottom] = fixedRows(core);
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

/**
 * Restrict Waldspurger's ordered O symbols to SO. The two torus projections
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
  const toral = (space: OrthogonalCharacterCore) =>
    orthogonalCoreExpansion(domain, { factors: [], residual: space }, budget).filter(
      (t) => !t.height,
    );
  const weight = new Rational(1, 1 + Number(paired));
  const positive = toral(residual);
  const minus = toral(negative);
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
  let second = b.rows;
  if (constituent === '-') {
    second = [second[1], second[0]];
  }
  for (const left of symbolFourier(a.rows, true, budget)) {
    for (const right of symbolFourier(second, true, budget)) {
      const h = left.h,
        k = right.h;
      // Odd total height vanishes on SO. The balanced part was handled
      // above. Simultaneous transposition gives the same weighted trace.
      if ((h + k) % 2 !== 0 || h < 0 || (h === 0 && k <= 0)) {
        continue;
      }
      const fourier = left.weight.mul(right.weight).mul(2);
      for (const x of signedTerms(left.pair, 0, -2)) {
        for (const y of signedTerms(right.pair, Number(k < 0), -1)) {
          add({
            defects: [h + k, h - k],
            coefficient: fourier.mul(x.weight).mul(y.weight),
            cycles: [...x.cycles, ...y.cycles],
          });
        }
      }
    }
  }
  return result;
}
