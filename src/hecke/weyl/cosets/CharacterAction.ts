import type { Word } from '../../../coxeter/Coxeter.js';
import type { WeylCharacterTable } from '../Types.js';

/** Transport a character by the given target-to-source diagram isomorphism.
 * Inner A/E6 actions fix rows; the ordinary D fork action switches split
 * constituents. The finite D4/B2 cases are checked on all class values. */
export function characterImage(
  source: WeylCharacterTable,
  row: bigint,
  target: WeylCharacterTable,
  action: Word,
): bigint {
  const a = source.group.cartantype[0][1],
    b = target.group.cartantype[0][1];
  const native = b.map((s) => a.indexOf(action[s])),
    parameter = source.row(row).parameter;
  if (native.every((s, i) => s === i) || source.family === 'A' || source.family === 'E6') {
    return target.rowIndex(parameter);
  }
  if (
    source.family === 'D' &&
    a.length > 4 &&
    native[0] === 1 &&
    native[1] === 0 &&
    native.slice(2).every((s, i) => s === i + 2)
  ) {
    if (parameter.family !== 'D') {
      throw new Error('Expected a D character parameter');
    }
    if (parameter.degeneracy === undefined) {
      return target.rowIndex(parameter);
    }
    return target.rowIndex({ ...parameter, degeneracy: (1 - parameter.degeneracy) as 0 | 1 });
  }
  if (!((source.family === 'D' && a.length === 4) || (source.family === 'B' && a.length === 2))) {
    throw new RangeError('Unsupported ordinary diagram character transport');
  }
  const values = [...target.columns()].map((c) =>
    source.value(row, source.classOf(c.word.map((s) => action[s]))),
  );
  let found: bigint | undefined;
  for (const candidate of target.rows()) {
    if (candidate.degree !== source.row(row).degree) {
      continue;
    }
    if (values.every((v, j) => v === target.value(candidate.index, j))) {
      if (found !== undefined) {
        throw new Error('Ambiguous diagram character transport');
      }
      found = candidate.index;
    }
  }
  if (found === undefined) {
    throw new Error('Diagram action has no matching ordinary row');
  }
  return found;
}
