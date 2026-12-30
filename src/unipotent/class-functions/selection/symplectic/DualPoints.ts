import type { OrdinaryOrthogonalDual, OrdinaryOrthogonalGroup } from '../orthogonal/Types.js';
import { integer, type NativePoint } from '../Exact.js';
import type { OrdinaryParameterValues, ParameterModel } from '../Parameters.js';
import { coefficients } from '../Multiplicity.js';
import type { OrdinarySymplecticDual, OrdinarySymplecticGroup } from './Types.js';
import { peers, mod, reciprocalDigits } from './Digits.js';

/** Change the multiplier twist with the orientation of each determinant.
 * In particular a complete negative period contributes omega^m. */
export function dualModel(
  group: OrdinarySymplecticGroup | OrdinaryOrthogonalGroup,
  d: OrdinarySymplecticDual | OrdinaryOrthogonalDual,
): ParameterModel {
  const { slots, weights } = d,
    omega =
      group.kind === 'gsp' ||
      (group.kind === 'orthogonal' && (group.group === 'GSO' || group.group === 'GO'));
  let index = 1,
    scalarName = 'omega';
  if (d.kind === 'symplectic-dual') {
    index = d.twistStabilizer ?? 1;
  } else if (group.characteristic === 0) {
    index = 2;
  } else {
    scalarName = 'scalar';
  }
  const names = slots.map((_, i) => 'k' + (i + 1));
  if (omega) {
    names.push(scalarName);
  }
  function setup(q: bigint) {
    const pool = reciprocalDigits(slots, q, 0n, weights),
      t = q - 1n;
    const period = t / BigInt(index);
    function dependent(k: readonly bigint[]) {
      if (d.multiplier === undefined) {
        return 0n;
      }
      const { constant, weights: coeff } = d.multiplier;
      const x = coefficients(constant).evaluate(q).toBigInt();
      return k.reduce((s, y, i) => s - y * BigInt(coeff[i]), x) / 2n;
    }
    function encode(k: readonly bigint[], b: bigint) {
      const values = k.map(String);
      if (omega) {
        values.push(String(mod(b, period)));
      }
      return { parameters: { values }, point: { fieldSize: String(q), character: values } };
    }
    function read(input: readonly bigint[]) {
      if (input.length !== names.length) {
        throw new RangeError('Wrong number of dual parameters');
      }
      const k = input.slice(0, slots.length),
        { digits, change } = pool.reduce(k);
      if (d.kind === 'orthogonal-dual' && digits.some((x, i) => x !== k[i])) {
        throw new RangeError('Use canonical starts in the marked orthogonal frame');
      }
      if (
        d.multiplier !== undefined &&
        mod(dependent(k) + change - dependent(digits), period) !== 0n
      ) {
        throw new RangeError('The oriented starts select the other multiplier solution');
      }
      return encode(digits, (input[slots.length] ?? 0n) + change);
    }
    function* points() {
      for (const k of pool.points()) {
        if (omega) {
          for (let b = 0n; b < period; b++) {
            yield encode(k, b);
          }
        } else {
          yield encode(k, 0n);
        }
      }
    }
    return { read, points };
  }
  return {
    describe: () => ({
      kind: 'reciprocal-dual',
      domain: d,
      names,
      free: names.map((_, i) => i),
      interchangeable: peers(slots),
      inversion: true,
    }),
    points: (q) => setup(q).points(),
    fromPoint({ fieldSize, character }: NativePoint) {
      return setup(fieldSize).read(character);
    },
    fromParameters(q: bigint, { values, root, central }: OrdinaryParameterValues) {
      if (root !== undefined || central !== undefined) {
        throw new RangeError('Unexpected multiplier choice');
      }
      return setup(q).read(values.map(integer));
    },
  };
}
