import { integer, type NativePoint } from './Exact.js';
import type { ParameterModel, OrdinaryParameterValues } from './Parameters.js';
import type { TorusOrbitDomain } from '../irreducible/torus-families/Orbits.js';
import type { ReeG2Torus } from '../irreducible/ree-g2/Tori.js';
import { torusDigits } from '../../../rootdata/semisimple/tori/RationalTorusPoints.js';

type Digits = readonly bigint[];
function least(a: Digits, b: Digits) {
  const i = a.findIndex((v, j) => v !== b[j]);
  if (i < 0 || a[i] < b[i]) {
    return a;
  }
  return b;
}

/** The specified actions operate directly on residue columns. */
export function cyclicModel(row: boolean, d?: TorusOrbitDomain | ReeG2Torus): ParameterModel {
  function encode(q: bigint, k: Digits) {
    const values = k.map(String),
      parameters = { values },
      fieldSize = String(q);
    if (row) {
      return { point: { fieldSize, character: values }, parameters };
    }
    return { point: { fieldSize, classCoordinates: values }, parameters };
  }
  function canonical(q: bigint, k: Digits) {
    if (d === undefined) {
      if (k.length !== 0) {
        throw new RangeError('A fixed label has no digits');
      }
      return k;
    }
    return d.orbit(q, k).reduce(least);
  }
  return {
    describe: () => ({ kind: 'torus-orbits', coordinates: 'residues' }),
    *points(q: bigint) {
      if (d !== undefined && 'representatives' in d) {
        for (const k of d.representatives(q)) {
          yield encode(q, k);
        }
        return;
      }
      for (const k of torusDigits(d?.moduli.map((m) => m.evaluate(q).toBigInt()) ?? [])) {
        let first: Digits;
        try {
          first = canonical(q, k);
        } catch (error) {
          if (error instanceof RangeError) {
            continue;
          }
          throw error;
        }
        if (first.every((x, i) => k[i] === x)) {
          yield encode(q, k);
        }
      }
    },
    fromPoint({ fieldSize, character, coordinates }: NativePoint) {
      let k = coordinates;
      if (row) {
        k = character;
      }
      return encode(fieldSize, canonical(fieldSize, k));
    },
    fromParameters(q: bigint, { values, root, central }: OrdinaryParameterValues) {
      if (root !== undefined || central !== undefined) {
        throw new RangeError('Unexpected choice on a cyclic torus');
      }
      return encode(q, canonical(q, values.map(integer)));
    },
  };
}
