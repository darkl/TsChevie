import type { PairedSpinFlag } from '../../irreducible/paired/PairedSpinTypes.js';
import type { SignedSpinFixed } from '../../irreducible/signed/SignedSpinTypes.js';
import { field } from '../transport/Forms.js';
import { splitFlagModel } from '../transport/SplitFlags.js';
import type { SpinColumn } from './Catalog.js';
import type { OrdinarySpinChoices } from './Types.js';

/** Attach a single marked Jordan model to all its maximal flags. On
 * a nonlifting column the two sign spaces return together over q². */
export function splitCompletions(
  column: SpinColumn,
  residue: number,
  input: OrdinarySpinChoices['splitFlags'],
) {
  const models = new Map<number, ReturnType<typeof splitFlagModel>>();
  let q: bigint | undefined;
  for (const [name, data] of Object.entries(input ?? {})) {
    if (name !== 'plusOne' && name !== 'minusOne') {
      throw new RangeError('Use plusOne or minusOne for a maximal flag primary');
    }
    let index = 0;
    let target: Pick<SignedSpinFixed, 'partition' | 'signs'> | undefined;
    let degree = 1;
    if ('volume' in column && column.volume === 1) {
      degree = 2;
      if (name === 'plusOne') {
        target = column.fixed;
      }
    } else {
      let image = column;
      if ('volume' in column) {
        image = column.image;
      }
      if (!('projection' in image)) {
        throw new Error('Expected an image class');
      }
      const { projection } = image;
      let eigenvalue = 1;
      if (name === 'minusOne') {
        eigenvalue = -1;
      }
      index = projection.primary.findIndex((x) => 'eigenvalue' in x && x.eigenvalue === eigenvalue);
      const block = projection.primary[index];
      if (block && 'eigenvalue' in block) {
        target = block;
      }
    }
    if (!target) {
      throw new RangeError('Missing fixed primary for the selected split flag');
    }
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
  return {
    q,
    mark(flag: PairedSpinFlag) {
      const model = models.get(flag.primary);
      if (model) {
        used.add(flag.primary);
        return model.complete(flag.columns);
      }
    },
    finish() {
      if (used.size !== models.size) {
        throw new RangeError('Unexpected split flag for this pair');
      }
    },
  };
}
