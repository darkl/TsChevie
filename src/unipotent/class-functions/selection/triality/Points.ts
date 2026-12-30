import { bigInverse, transpose, type Matrix } from '../../../../algebra/Matrix.js';
import { pairing } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import {
  fixedTorusLattice,
  torusDigits,
} from '../../../../rootdata/semisimple/tori/RationalTorusPoints.js';
import { centralTorusExpression } from '../../symbolic/CentralExpression.js';
import { integer, turn, type NativePoint } from '../Exact.js';
import type { ParameterModel, OrdinaryParameterValues } from '../Parameters.js';
import type { Frame } from './Frame.js';
import type { Stratum } from './Strata.js';

type Vector = readonly bigint[];
type Parameter = Stratum['parameter'];

function columns(a: Matrix, dual: boolean) {
  if (dual) {
    return transpose(a);
  }
  return a;
}
function act(a: readonly (readonly (number | bigint)[])[], x: Vector) {
  return a.map((row) => row.reduce<bigint>((t, c, i) => t + BigInt(c) * x[i], 0n));
}
function quotient(F: Matrix, q: bigint) {
  const { left, diagonal } = fixedTorusLattice(F, q);
  const inverse = bigInverse(left);
  function reduce(k: Vector) {
    if (k.length !== diagonal.length) {
      throw new RangeError('Wrong number of triality lattice digits');
    }
    return act(left, k).map((v, i) => ((v % diagonal[i]) + diagonal[i]) % diagonal[i]);
  }
  function lift(v: Vector) {
    return act(inverse, v);
  }
  function* points() {
    for (const v of torusDigits(diagonal)) {
      yield lift(v);
    }
  }
  return { reduce, lift, points };
}

/** Centralizer root tests take place in turns. The normalizer commutes
 * with F, so its orbits can be reduced directly on integral digits. */
function regular(
  frame: Frame,
  p: Extract<Parameter, { kind: 'regular' }>,
  dual: boolean,
  q: bigint,
) {
  const F = columns(p.torus.F, dual);
  const lattice = quotient(F, q);
  const torus = centralTorusExpression(F);
  const { W } = frame.derived;
  let tests = W.roots;
  if (dual) {
    tests = W.coroots;
  }
  const positive = tests.slice(0, W.N);
  const actions = p.domain.normalizer.map((a) => columns(a, dual));
  function canonical(k: Vector) {
    const x = torus.point(q, k);
    if (positive.some((a) => pairing(a, x).denominator === 1n)) {
      return undefined;
    }
    const orbit = new Set<string>();
    let least: bigint[] | undefined;
    for (const a of actions) {
      const v = lattice.reduce(act(a, k)),
        key = v.join();
      if (orbit.has(key)) {
        return undefined;
      }
      orbit.add(key);
      if (least === undefined) {
        least = v;
        continue;
      }
      const prior = least;
      const i = v.findIndex((d, j) => d !== prior[j]);
      if (i >= 0 && v[i] < prior[i]) {
        least = v;
      }
    }
    return lattice.lift(least!);
  }
  return { canonical, candidates: lattice.points };
}

function chart(frame: Frame, p: Parameter, dual: boolean, q: bigint) {
  if (p.kind === 'regular') {
    return regular(frame, p, dual, q);
  }
  if (p.kind === 'fixed') {
    return { canonical: (v: Vector) => (v.length === 0 ? [] : undefined), candidates: () => [[]] };
  }
  const m = p.modulus.evaluate(q).toBigInt(),
    step = p.excludedStep?.evaluate(q).toBigInt();
  function canonical(k: Vector) {
    if (k.length !== 1) {
      return undefined;
    }
    const v = ((k[0] % m) + m) % m;
    if ((2n * v) % m === 0n || (step !== undefined && v % step === 0n)) {
      return undefined;
    }
    if (v * 2n > m) {
      return [m - v];
    }
    return [v];
  }
  function* candidates() {
    for (let j = 1n; 2n * j < m; j++) {
      yield [j];
    }
  }
  return { canonical, candidates };
}

/** The derived stratum and saturated centre vary independently. Use
 * native lattice digits on the stratum and exact central weights or turns. */
export function trialityModel(frame: Frame, p: Parameter, dual: boolean): ParameterModel {
  const { central } = frame;
  const F = columns(central.frobenius, dual);
  function setup(q: bigint) {
    const { canonical, candidates } = chart(frame, p, dual, q);
    const Z = quotient(F, q);
    function encode(k: Vector, z: Vector) {
      const fieldSize = String(q),
        values = k.map(String);
      if (dual) {
        const parameters = {
          values,
          ...(z.length !== 0 && { central: { weight: z.map(String) } }),
        };
        return {
          parameters,
          point: {
            fieldSize,
            character: values,
            ...(parameters.central !== undefined && { central: parameters.central }),
          },
        };
      }
      const parameters = {
        values,
        ...(z.length !== 0 && { central: { torus: central.point(q, z).map(String) } }),
      };
      return {
        parameters,
        point: {
          fieldSize,
          classCoordinates: values,
          ...(parameters.central !== undefined && { central: parameters.central }),
        },
      };
    }
    function read(v: Vector, input: NativePoint['central']) {
      const k = canonical(v);
      if (k === undefined) {
        throw new RangeError('Expected a regular triality parameter in this stratum');
      }
      if (input === undefined && F.length === 0) {
        return encode(k, []);
      }
      if (input === undefined || F.length === 0 || input.extension !== undefined) {
        throw new RangeError('Check triality central coordinates');
      }
      let z: Vector | undefined;
      if (dual && input.digits === undefined && input.torus === undefined) {
        z = input.weight;
      }
      if (!dual && input.weight === undefined) {
        if (input.torus === undefined) {
          z = input.digits;
        } else if (input.digits === undefined) {
          z = central.digits(q, input.torus);
        }
      }
      if (z === undefined) {
        throw new RangeError(
          'Supply a central weight on rows and central turns or digits on classes',
        );
      }
      return encode(k, Z.lift(Z.reduce(z)));
    }
    function* points() {
      for (const v of candidates()) {
        const k = canonical(v);
        if (k !== undefined && k.every((a, i) => a === v[i])) {
          for (const z of Z.points()) {
            yield encode(k, z);
          }
        }
      }
    }
    return { read, points };
  }
  return {
    describe() {
      if (p.kind === 'regular') {
        return { kind: 'torus-orbits', coordinates: 'lattice' };
      }
      return { kind: 'torus-orbits', coordinates: 'residues' };
    },
    points: (q) => setup(q).points(),
    fromPoint({ fieldSize, central, coordinates, character }: NativePoint) {
      if (dual) {
        return setup(fieldSize).read(character, central);
      }
      return setup(fieldSize).read(coordinates, central);
    },
    fromParameters(q: bigint, { values, root, central: c }: OrdinaryParameterValues) {
      if (root !== undefined) {
        throw new RangeError('Unexpected triality root');
      }
      const k = values.map(integer);
      if (c === undefined) {
        return setup(q).read(k, undefined);
      }
      return setup(q).read(k, {
        weight: c.weight?.map(integer),
        digits: c.digits?.map(integer),
        torus: c.torus?.map(turn),
        extension: c.extension,
      });
    },
  };
}
