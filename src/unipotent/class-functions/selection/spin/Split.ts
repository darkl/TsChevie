import type { PairedSpinFlag } from '../../irreducible/paired/PairedSpinTypes.js';
import type { Sign, SignedSpinFixed } from '../../irreducible/signed/SignedSpinTypes.js';
import { chainFlagModel } from '../transport/ChainFlags.js';
import { field } from '../transport/Forms.js';
import { splitFlagModel } from '../transport/SplitFlags.js';
import type { SpinColumn } from './Catalog.js';
import { imageColumn } from './Tensor.js';
import type { OrdinarySpinChoices } from './Types.js';

/** Attach one ordered frame to all maximal flags of a primary. On
 * a nonlifting column the two sign spaces return together over q². */
export function splitCompletions(
  column: SpinColumn,
  residue: number,
  { splitFlags, flagFrame }: OrdinarySpinChoices,
  alternateMinus: boolean,
) {
  if (flagFrame !== undefined && flagFrame !== 'chain' && flagFrame !== 'external') {
    throw new RangeError('Use the chain or external flag frame');
  }
  const fixed = new Map<number, SignedSpinFixed>();
  let degree = 1;
  let reverse = -1;
  if ('volume' in column && column.volume === 1) {
    degree = 2;
    if (column.fixed) {
      fixed.set(0, { ...column.fixed, eigenvalue: 1 });
    }
  } else {
    const { projection } = imageColumn(column)!;
    for (const [i, block] of projection.primary.entries()) {
      if ('eigenvalue' in block) {
        // An odd projection reflects the first fixed space. In type
        // B the alternate negative label selects the other proper end.
        if (
          (fixed.size === 0 && projection.orientation === 'odd') ||
          (block.eigenvalue === -1 && alternateMinus)
        ) {
          reverse = i;
        }
        fixed.set(i, block);
      }
    }
  }
  const models = new Map<number, ReturnType<typeof splitFlagModel>>();
  let q: bigint | undefined;
  for (const [name, data] of Object.entries(splitFlags ?? {})) {
    if (name !== 'plusOne' && name !== 'minusOne') {
      throw new RangeError('Use plusOne or minusOne for a maximal flag primary');
    }
    const entry = [...fixed].find(([, b]) => (b.eigenvalue === 1) === (name === 'plusOne'));
    if (!entry) {
      throw new RangeError('Missing fixed primary for the selected split flag');
    }
    const [index, target] = entry;
    const { p, f } = field(data.fieldSize);
    if (f % degree !== 0) {
      throw new RangeError('Use the quadratic return for a nonlifting maximal flag');
    }
    const base = p ** BigInt(f / degree);
    if (base % 8n !== BigInt(residue) || (q !== undefined && q !== base)) {
      throw new RangeError('Use the same selected field for the flag primaries');
    }
    q = base;
    const model = splitFlagModel(data);
    if (
      target.partition.join() !== model.block.partition.join() ||
      target.signs.join() !== model.block.signs.join()
    ) {
      throw new RangeError('The split flag has the wrong rational primary');
    }
    models.set(index, model);
  }
  const used = new Set<number>();
  const chains = new Map<SignedSpinFixed, ReturnType<typeof chainFlagModel>>();
  return {
    q,
    mark(flag: PairedSpinFlag, subgroup?: readonly SignedSpinFixed[], current?: SignedSpinFixed) {
      const model = models.get(flag.primary);
      if (model && subgroup === undefined) {
        if (current && model.block.signs.join() !== current.signs.join()) {
          throw new RangeError('Use a comparison for the scaled primary of this diagonal pullback');
        }
        used.add(flag.primary);
        return model.complete(flag.columns);
      }
      if (flagFrame === 'external') {
        return;
      }
      let target = current ?? fixed.get(flag.primary);
      let qMod8 = residue;
      if (subgroup !== undefined) {
        target = subgroup[flag.primary];
      } else if (degree === 2) {
        qMod8 = 1;
      }
      if (!target) {
        throw new Error('Missing primary for a maximal flag');
      }
      let chain = chains.get(target);
      if (chain === undefined) {
        chain = chainFlagModel({ ...target, qMod8 });
        chains.set(target, chain);
      }
      const mark = chain.complete(flag.columns);
      if (subgroup === undefined && flag.primary === reverse) {
        return { ...mark, family: -mark.family as Sign };
      }
      return mark;
    },
    finish() {
      if (used.size !== models.size) {
        throw new RangeError('Unexpected split flag for this pair');
      }
    },
  };
}
