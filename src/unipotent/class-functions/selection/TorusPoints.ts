import type { NativePoint } from './Exact.js';
import type { OrdinaryParameterValues } from './Parameters.js';
import { bigInverse, transpose, type Matrix } from '../../../algebra/Matrix.js';
import {
  fixedTorusLattice,
  torusDigits,
} from '../../../rootdata/semisimple/tori/RationalTorusPoints.js';
import { integer } from './Exact.js';
import type { OrdinaryFamily } from './Types.js';
import type { ParameterModel } from './Parameters.js';

type Vector = readonly bigint[];

function times(matrix: readonly Vector[], x: Vector) {
  return matrix.map((row) => row.reduce((s, a, i) => s + a * x[i], 0n));
}

/** Parameter values are Smith digits. Native points are columns in the supplied basis. */
export function torusModel(action: Matrix, f: OrdinaryFamily): ParameterModel {
  const row = f.side === 'character';
  function setup(q: bigint) {
    let F = action;
    if (row) {
      F = transpose(F);
    }
    const { left, diagonal } = fixedTorusLattice(F, q);
    const inverse = bigInverse(left);
    function encode(digits: Vector) {
      if (digits.length !== diagonal.length || digits.some((d, i) => d < 0n || d >= diagonal[i])) {
        throw new RangeError('Use torus digits in the Smith ranges');
      }
      const parameters = { values: digits.map(String) };
      const coordinates = times(inverse, digits).map(String);
      const fieldSize = String(q);
      if (row) {
        return { point: { fieldSize, character: coordinates }, parameters };
      }
      return { point: { fieldSize, classCoordinates: coordinates }, parameters };
    }
    function* points() {
      for (const digits of torusDigits(diagonal)) {
        yield encode(digits);
      }
    }
    return { left, diagonal, encode, points };
  }
  return {
    describe: () => ({ kind: 'smith-digits', domain: f.domain }),
    points: (q) => setup(q).points(),
    fromParameters(q: bigint, { values, central, root }: OrdinaryParameterValues) {
      if (central !== undefined || root !== undefined) {
        throw new RangeError('Unexpected torus choice');
      }
      return setup(q).encode(values.map(integer));
    },
    fromPoint({ fieldSize, character, coordinates }: NativePoint) {
      const { left, diagonal, encode } = setup(fieldSize);
      let values = coordinates;
      if (row) {
        values = character;
      }
      return encode(
        times(left, values).map((x, i) => ((x % diagonal[i]) + diagonal[i]) % diagonal[i]),
      );
    },
  };
}
