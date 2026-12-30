import { smithNormalForm } from '../../../../algebra/IntegerLattice.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { E6ParameterDomain } from '../../irreducible/e6/Parameters.js';
import type { Rational } from '../../../../algebra/Rational.js';
import { bigInverse } from '../../../../algebra/Matrix.js';
import {
  fixedTorusLattice,
  torusDigits,
} from '../../../../rootdata/semisimple/tori/RationalTorusPoints.js';
import {
  moduloOne,
  pairing,
} from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { F4ParameterDomain } from '../../irreducible/f4/Parameters.js';
import type { ReeF4Domain } from '../../irreducible/ree-f4/Parameters.js';
import type { G2ParameterDomain } from '../../irreducible/g2/Parameters.js';
import { integer, type NativePoint } from '../Exact.js';
import type { ParameterModel, OrdinaryParameterValues } from '../Parameters.js';

type Centre = Pick<E6ParameterDomain, 'relations' | 'charts' | 'point' | 'dimension'> & {
  readonly side: 'class' | 'character';
  readonly chamber: () => Iterable<Matrix, void, void>;
  readonly validate?: (size: bigint, k: Digits, chart: number) => void;
  readonly period?: (q: bigint) => bigint;
  /** The parity of a leading scalar is determined by the projected point. */
  readonly prefix?: (
    q: bigint,
    k: Digits,
    chart: number,
  ) => { first: bigint; step: bigint; end: bigint };
};
type Domain = G2ParameterDomain | ReeF4Domain | F4ParameterDomain | Centre;
type Digits = readonly bigint[];
interface Candidate {
  readonly k: Digits;
  readonly chart?: number;
  readonly turns: readonly Rational[];
}

function* coordinates(
  d: Domain,
  q: bigint,
): Generator<{ k: Digits; chart?: number }, void, undefined> {
  if ('returnMatrix' in d || 'chamber' in d) {
    let diagonal: Digits, left: readonly Digits[];
    if ('chamber' in d) {
      const r = d.relations.map((row) => row.map((c) => c.evaluate(q).toBigInt()));
      const smith = smithNormalForm(r, d.dimension);
      left = smith.left;
      diagonal = smith.diagonal.map((a, i) => a[i]);
    } else {
      ({ diagonal, left } = fixedTorusLattice(d.returnMatrix, q));
    }
    const inverse = bigInverse(left);
    for (let chart = 0; chart < d.charts.length; chart++) {
      for (const digits of torusDigits(diagonal)) {
        const k = inverse.map((row) => row.reduce((s, a, i) => s + a * digits[i], 0n));
        if ('chamber' in d && d.period !== undefined) {
          const m = d.period(q);
          for (let a = 0n; a < m; a++) {
            yield { k: [...k, a], chart };
          }
        } else {
          yield { k, chart };
        }
      }
    }
    return;
  }
  for (const k of torusDigits(d.moduli.map((m) => m.evaluate(q).toBigInt()))) {
    yield { k };
  }
}

/** Quotient in ambient turns so that normalizer elements can exchange Smith components. */
export function ambientModel(d: Domain): ParameterModel {
  const row = d.side === 'character';
  function candidate(q: bigint, k: Digits, chart?: number): Candidate {
    if ('returnMatrix' in d || 'chamber' in d) {
      if (chart === undefined && d.charts.length === 1) {
        chart = 0;
      }
      if (chart === undefined || !Number.isSafeInteger(chart) || d.charts[chart] === undefined) {
        throw new RangeError('Select one Smith chart');
      }
      if ('chamber' in d) {
        if (d.prefix !== undefined) {
          const [b, ...rest] = k;
          const { first, step, end } = d.prefix(q, rest, chart);
          if (b === undefined || b < first || b >= end || (b - first) % step !== 0n) {
            throw new RangeError('Invalid scalar lift or defect');
          }
          return { k, chart, turns: d.point(q, rest, chart).coordinates };
        }
        const a = k[d.dimension];
        if (
          k.length !== d.dimension + Number(d.period !== undefined) ||
          (d.period !== undefined && (a < 0n || a >= d.period(q)))
        ) {
          throw new RangeError('Invalid central digit');
        }
        d.validate?.(q, k, chart);
        return { k, chart, turns: d.point(q, k.slice(0, d.dimension), chart).coordinates };
      }
      return { k, chart, turns: d.point(q, k, d.charts[chart].mark).coordinates };
    }
    return { k, turns: d.coordinates(q, k) };
  }
  function* valid(q: bigint) {
    for (const { k, chart } of coordinates(d, q)) {
      try {
        if ('chamber' in d && d.prefix !== undefined) {
          const { first, step, end } = d.prefix(q, k, chart!);
          for (let i = first; i < end; i += step) {
            yield candidate(q, [i, ...k], chart);
          }
        } else {
          yield candidate(q, k, chart);
        }
      } catch (error) {
        if (!(error instanceof RangeError)) {
          throw error;
        }
      }
    }
  }
  function key({ k, turns }: Candidate) {
    if ('chamber' in d && (d.period !== undefined || d.prefix !== undefined)) {
      return turns.join() + ';' + k[d.dimension * Number(d.prefix === undefined)];
    }
    return turns.join();
  }
  function* orbit(q: bigint, item: Candidate): Generator<string, void, undefined> {
    const { k, turns } = item;
    if ('chamber' in d) {
      if (d.dimension === 0 && d.charts.length === 1) {
        yield key(item);
        return;
      }
      for (const A of d.chamber()) {
        yield key({ k, turns: A.map((r) => moduloOne(pairing(r, turns))) });
      }
      return;
    }
    if ('orbit' in d) {
      yield* d.orbit(q, k).map((x) => x.join());
      return;
    }
    yield* d.actions.map((A) => A.map((r) => moduloOne(pairing(r, turns))).join());
  }
  function encode(q: bigint, { k, chart, turns }: Candidate) {
    const values = k.map(String),
      fieldSize = String(q);
    const data = {
      parameters: { values, ...(chart !== undefined && { chart }) },
      expanded: { turns: turns.map(String) },
    };
    if (row) {
      return {
        ...data,
        point: {
          fieldSize,
          character: values,
          ...(chart !== undefined && { characterChart: chart }),
        },
      };
    }
    return {
      ...data,
      point: {
        fieldSize,
        classCoordinates: values,
        ...(chart !== undefined && { classChart: chart }),
      },
    };
  }
  function canonical(q: bigint, k: Digits, chart?: number) {
    const target = new Set(orbit(q, candidate(q, k, chart)));
    for (const item of valid(q)) {
      if (target.has(key(item))) {
        if (
          'chamber' in d &&
          (d.validate !== undefined || d.prefix !== undefined) &&
          ((chart !== undefined && chart !== item.chart) || k.some((v, i) => v !== item.k[i]))
        ) {
          throw new RangeError('Use the canonical marked lift on a central fibre');
        }
        return encode(q, item);
      }
    }
    throw new Error('No reduced point in the supplied torus orbit');
  }
  return {
    describe() {
      if ('returnMatrix' in d || 'chamber' in d) {
        return { kind: 'torus-orbits', coordinates: 'lattice' };
      }
      return { kind: 'torus-orbits', coordinates: 'residues' };
    },
    *points(q: bigint) {
      const seen = new Set<string>();
      for (const item of valid(q)) {
        if (seen.has(key(item))) {
          continue;
        }
        for (const image of orbit(q, item)) {
          seen.add(image);
        }
        yield encode(q, item);
      }
    },
    fromPoint({ fieldSize, character, coordinates }: NativePoint, chart?: number) {
      let k = coordinates;
      if (row) {
        k = character;
      }
      return canonical(fieldSize, k, chart);
    },
    fromParameters(q: bigint, { values, chart, root, central }: OrdinaryParameterValues) {
      if (root !== undefined || central !== undefined) {
        throw new RangeError('Unexpected choice on a root torus');
      }
      return canonical(q, values.map(integer), chart);
    },
  };
}
