import { Rational } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { integer, type NativePoint } from '../Exact.js';
import type { OrdinaryParameterValues, ParameterModel } from '../Parameters.js';
import type { OrdinarySymplecticClass, OrdinarySymplecticGroup } from './Types.js';
import { mod, peers, reciprocalDigits } from './Digits.js';

/** A section of the squaring map or a translate by a fixed nonsquare.
 * In GSp changing the chosen root exchanges the two rational labels.
 * The adjoint quotient additionally identifies scalar multiples. */
export function classModel(
  group: OrdinarySymplecticGroup,
  d: OrdinarySymplecticClass,
  inputs: readonly { name: string }[],
): ParameterModel {
  const { slots, selfDual, multiplierSquareClass } = d;
  const odd = group.characteristic === 0,
    sim = group.kind !== 'psp',
    freeRoot = group.kind === 'gsp';
  const twist = multiplierSquareClass === 'nonsquare';
  const start = inputs.length - slots.length;
  const free = slots.map((_, i) => i + start);
  const names = inputs.slice(start).map((x) => x.name);
  if (freeRoot) {
    free.unshift(start - 1);
    names.unshift('rho');
  }

  const joint = d.representatives.some((row) =>
    row.every((x, i) => x === selfDual[selfDual.length - i - 1].unipotentLabel),
  );
  const symmetric =
    selfDual.length === 0 ||
    twist ||
    (selfDual.length === 2 && selfDual[0].rank === selfDual[1].rank && joint);
  const e = BigInt(Number(twist));
  function setup(q: bigint) {
    const t = q - 1n,
      count = t / BigInt(1 + Number(odd));
    function chart(r: bigint) {
      if (r < 0n || r >= count) {
        throw new RangeError('Choose the designated multiplier root in range');
      }
      const rho = new Rational(2n * r + e, 2n * t);
      const c = mod(2n * r + e, t),
        mu = new Rational(c, t);
      const pool = reciprocalDigits(slots, q, c);
      function normalize(k: bigint[]) {
        if (d.selfDualFixed === true) {
          const negated = pool.reduce(k.map((x, i) => x + pool.sizes[i] / 2n)).digits;
          const j = k.findIndex((x, i) => x !== negated[i]);
          if (j < 0 !== (d.scalarOrder === 2)) {
            return undefined;
          }
          if (j >= 0 && negated[j] < k[j]) {
            return negated;
          }
        }
        return k;
      }
      function encode(digits: bigint[]) {
        const values = digits.map(String),
          eigenvalues: Record<string, string> = {};
        if (freeRoot) {
          values.unshift(String(r));
        }
        if (sim) {
          eigenvalues.mu = String(mu);
          if (start === 2) {
            eigenvalues.rho = String(rho);
          }
        }
        for (const [i, x] of digits.entries()) {
          eigenvalues[inputs[i + start].name] = String(
            new Rational(x * t + pool.offset[i], t * pool.sizes[i]),
          );
        }
        return { point: { fieldSize: String(q), eigenvalues }, parameters: { values } };
      }
      function read(values: readonly bigint[]) {
        const digits = normalize(pool.reduce(values).digits);
        if (digits === undefined) {
          throw new RangeError('Wrong scalar stabilizer for the marked spectrum');
        }
        return encode(digits);
      }
      function* points() {
        for (const digits of pool.points()) {
          if (normalize(digits) === digits) {
            yield encode(digits);
          }
        }
      }
      function native(x: NativePoint, shift: Rational) {
        const values = pool.sizes.map((m, i) => {
          const v = x.eigenvalues[inputs[i + start].name]
            .sub(shift)
            .mul(m)
            .sub(new Rational(pool.offset[i], t));
          if (v.denominator !== 1n) {
            throw new RangeError('Eigenvalue violates the signed norm');
          }
          return v.numerator;
        });
        return read(values);
      }
      return { read, native, points };
    }
    function fromPoint(x: NativePoint) {
      if (!sim) {
        return chart(0n).native(x, new Rational(0));
      }
      const mu = moduloOne(x.eigenvalues.mu),
        c = mu.mul(t);
      if (c.denominator !== 1n || (odd && c.numerator % 2n !== e)) {
        throw new RangeError('Incompatible multiplier square class');
      }
      let r = (c.numerator - e) / 2n;
      if (!odd) {
        r = mod(c.numerator * (q / 2n), t);
      }
      if (start === 2) {
        const root = moduloOne(x.eigenvalues.rho);
        if (!moduloOne(root.mul(2)).equals(mu)) {
          throw new RangeError('The multiplier must equal rho squared');
        }
        if (!root.equals(new Rational(2n * r + e, 2n * t))) {
          if (freeRoot && !symmetric) {
            throw new RangeError('Opposite root changes the selected fixed block');
          }
          if (!freeRoot) {
            r += count;
          }
        }
      }
      if (freeRoot) {
        return chart(r).native(x, new Rational(0));
      }
      return chart(0n).native(x, new Rational(r, t));
    }
    function* points() {
      let limit = 1n;
      if (freeRoot) {
        limit = count;
      }
      for (let r = 0n; r < limit; r++) {
        yield* chart(r).points();
      }
    }
    function read(k: bigint[]) {
      if (k.length !== free.length) {
        throw new RangeError('Supply one digit per independent parameter');
      }
      if (freeRoot) {
        return chart(k[0]).read(k.slice(1));
      }
      return chart(0n).read(k);
    }
    return { points, read, fromPoint };
  }
  return {
    describe() {
      let choice: 'root' | 'normalized' | 'one' = 'one';
      if (freeRoot) {
        choice = 'root';
      } else if (sim) {
        choice = 'normalized';
      }
      let step: 1 | -1 = 1;
      if (twist) {
        step = -1;
      }
      return {
        kind: 'similitude',
        domain: d,
        names,
        free,
        interchangeable: peers(slots),
        multiplier: { choice, power: 2, step, divisor: 1 + Number(odd) },
        inverse: 'mu/x',
        exclusions: ['short-period', 'intersecting-orbits', 'fixed-root', 'wrong-stabilizer'],
      };
    },
    points: (q) => setup(q).points(),
    fromPoint(x: NativePoint) {
      return setup(x.fieldSize).fromPoint(x);
    },
    fromParameters(q: bigint, { values, root, central }: OrdinaryParameterValues) {
      if (root !== undefined || central !== undefined) {
        throw new RangeError('Unexpected scalar choice');
      }
      return setup(q).read(values.map(integer));
    },
  };
}
