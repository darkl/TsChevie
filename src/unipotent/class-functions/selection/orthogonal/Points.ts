import { Rational } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { integer, type NativePoint } from '../Exact.js';
import { primaryModel } from '../OrbitPoints.js';
import type { OrdinaryParameterValues, ParameterModel } from '../Parameters.js';
import type { OrdinaryFamily } from '../Types.js';
import { dualModel } from '../symplectic/DualPoints.js';
import { mod, peers, reciprocalDigits } from '../symplectic/Digits.js';
import type { Frame } from './Frame.js';

type Value = ReturnType<ParameterModel['fromPoint']>;

/** Odd GO is the direct product of the vector selector and the scalar torus. */
export function oddModel(f: OrdinaryFamily): ParameterModel | undefined {
  const primary = primaryModel(f);
  if (
    primary !== undefined ||
    f.domain.kind !== 'primary' ||
    f.inputs.length !== f.domain.slots.length + 1
  ) {
    return primary;
  }
  const base = primaryModel({ ...f, inputs: f.inputs.slice(0, -1) })!;
  const row = f.side === 'character';
  function extend(a: Value, x: bigint, q: bigint): Value {
    const scalar = String(mod(x, q - 1n));
    const parameters = { values: [...a.parameters.values, scalar] },
      fieldSize = String(q);
    if (row) {
      return { parameters, point: { fieldSize, character: parameters.values } };
    }
    return {
      parameters,
      point: {
        fieldSize,
        eigenvalues: { ...a.point.eigenvalues, c: String(new Rational(x, q - 1n)) },
      },
    };
  }
  return {
    describe() {
      const p = base.describe();
      if (p.kind !== 'orbits') {
        throw new Error('Expected a primary model');
      }
      return { ...p, free: f.inputs.map((_, i) => i), scalar: f.inputs.length - 1 };
    },
    *points(q: bigint) {
      for (const item of base.points(q)) {
        for (let i = 0n; i < q - 1n; i++) {
          yield extend(item, i, q);
        }
      }
    },
    fromPoint(x: NativePoint) {
      const q = x.fieldSize;
      if (row) {
        return extend(
          base.fromPoint({ ...x, character: x.character.slice(0, -1) }),
          x.character.at(-1)!,
          q,
        );
      }
      const { c, ...eigenvalues } = x.eigenvalues;
      return extend(
        base.fromPoint({ ...x, eigenvalues }),
        moduloOne(c)
          .mul(q - 1n)
          .toBigInt(),
        q,
      );
    },
    fromParameters(q: bigint, args: OrdinaryParameterValues) {
      if (args.values.length !== f.inputs.length) {
        throw new RangeError('Expected a scalar after the primary digits');
      }
      return extend(
        base.fromParameters(q, { ...args, values: args.values.slice(0, -1) }),
        mod(integer(args.values.at(-1)!), q - 1n),
        q,
      );
    },
  };
}

/** Keep the chosen proper frame on canonical determinant and trace starts.
 * On GO the scalar lifts of a projective point have period (q−1)/|Stab|. */
export function orthogonalModel(frame: Frame, f: OrdinaryFamily): ParameterModel | undefined {
  const d = f.domain;
  if (d.kind === 'orthogonal-dual') {
    return dualModel(frame.group, d);
  }
  if (d.kind !== 'orthogonal-class') {
    return undefined;
  }
  const { slots, selfDualFixed, fullScalarOrder = 1 } = d;
  const twist = d.multiplierSquareClass === 'nonsquare',
    e = BigInt(Number(twist));
  const start = f.inputs.length - slots.length;
  const free = slots.map((_, i) => i + start);
  const names = f.inputs.slice(start).map((x) => x.name);
  if (frame.scalar) {
    names.unshift('rho');
    free.unshift(start - 1);
  }
  function setup(q: bigint) {
    const t = q - 1n;
    const pool = reciprocalDigits(slots, q, e);
    let period = 1n;
    if (frame.scalar) {
      period = t / BigInt(fullScalarOrder);
    }
    function valid(k: bigint[]) {
      if (selfDualFixed !== true) {
        return true;
      }
      const other = pool.reduce(k.map((x, i) => x + pool.sizes[i] / 2n)).digits;
      const j = k.findIndex((x, i) => x !== other[i]);
      if (j === -1) {
        return fullScalarOrder === 2;
      }
      return fullScalarOrder === 1 && k[j] < other[j];
    }
    function encode(k: bigint[], r: bigint) {
      const values = k.map(String),
        eigenvalues: Record<string, string> = {};
      if (frame.scalar) {
        values.unshift(String(r));
      }
      const shift = new Rational(r, t);
      if (start !== 0) {
        const root = shift.add(new Rational(e, 2n * t));
        eigenvalues.mu = String(moduloOne(root.mul(2)));
        if (start === 2) {
          eigenvalues.c = String(root);
        }
      }
      for (const [i, x] of k.entries()) {
        let turn = new Rational(x * t + pool.offset[i], t * pool.sizes[i]);
        if (twist) {
          turn = moduloOne(turn.add(shift));
        }
        eigenvalues[names[i + Number(frame.scalar)]] = String(turn);
      }
      return { point: { fieldSize: String(q), eigenvalues }, parameters: { values } };
    }
    function read(v: bigint[]) {
      if (v.length !== names.length) {
        throw new RangeError('Wrong number of orthogonal parameters');
      }
      let r = 0n;
      if (frame.scalar) {
        r = v.shift()!;
      }
      const k = pool.reduce(v).digits;
      if (r < 0n || r >= period || !valid(k) || k.some((x, i) => x !== v[i])) {
        throw new RangeError('Use canonical starts and the scalar interval in the marked frame');
      }
      return encode(k, r);
    }
    function native(x: NativePoint) {
      const a = x.eigenvalues;
      let r = 0n;
      if (start > 0) {
        const mu = moduloOne(a.mu);
        r =
          mu
            .mul(q / 2n)
            .mul(t)
            .toBigInt() % t;
        if (start === 2) {
          const c = moduloOne(a.c);
          if (!moduloOne(c.mul(2)).equals(mu)) {
            throw new RangeError('Expected the marked multiplier root');
          }
          r = c.mul(t).sub(new Rational(e, 2)).toBigInt();
        }
        if (!frame.scalar && r !== 0n) {
          throw new RangeError('Choose the normalized scalar representative');
        }
      }
      const v = pool.sizes.map((m, i) => {
        let turn = moduloOne(a[f.inputs[i + start].name]);
        if (twist) {
          turn = moduloOne(turn.sub(new Rational(r, t)));
        }
        return turn.mul(m).sub(new Rational(pool.offset[i], t)).toBigInt();
      });
      if (frame.scalar) {
        v.unshift(r);
      }
      return read(v);
    }
    function* points() {
      for (const k of pool.points()) {
        if (valid(k)) {
          for (let i = 0n; i < period; i++) {
            yield encode(k, i);
          }
        }
      }
    }
    return { points, read, native };
  }
  return {
    describe() {
      let scalar: 'one' | 'root' | 'normalized' = 'one';
      if (frame.scalar) {
        scalar = 'root';
      } else if (start !== 0) {
        scalar = 'normalized';
      }
      let inverse: 'mu/x' | '1/x' = '1/x',
        frobeniusSign: 1 | -1 = 1;
      if (twist) {
        inverse = 'mu/x';
        frobeniusSign = -1;
      }
      return {
        kind: 'orthogonal-orbits',
        domain: d,
        free,
        names,
        scalar,
        periodDivisor: fullScalarOrder,
        interchangeable: peers(slots),
        inverse,
        frobeniusSign,
      };
    },
    points: (q) => setup(q).points(),
    fromPoint(x: NativePoint) {
      return setup(x.fieldSize).native(x);
    },
    fromParameters(q: bigint, { values, root, central }: OrdinaryParameterValues) {
      if (root !== undefined || central !== undefined) {
        throw new RangeError('Unexpected orthogonal choice');
      }
      return setup(q).read(values.map(integer));
    },
  };
}
