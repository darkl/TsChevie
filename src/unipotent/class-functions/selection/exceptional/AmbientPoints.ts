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

type Domain = G2ParameterDomain | ReeF4Domain | F4ParameterDomain;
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
  if ('returnMatrix' in d) {
    const { diagonal, left } = fixedTorusLattice(d.returnMatrix, q);
    const inverse = bigInverse(left);
    for (let chart = 0; chart < d.charts.length; chart++) {
      for (const digits of torusDigits(diagonal)) {
        const k = inverse.map((row) => row.reduce((s, a, i) => s + a * digits[i], 0n));
        yield { k, chart };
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
    if ('returnMatrix' in d) {
      if (chart === undefined && d.charts.length === 1) {
        chart = 0;
      }
      if (chart === undefined || !Number.isSafeInteger(chart) || d.charts[chart] === undefined) {
        throw new RangeError('Select one Smith chart');
      }
      return { k, chart, turns: d.point(q, k, d.charts[chart].mark).coordinates };
    }
    return { k, turns: d.coordinates(q, k) };
  }
  function* valid(q: bigint) {
    for (const { k, chart } of coordinates(d, q)) {
      try {
        yield candidate(q, k, chart);
      } catch (error) {
        if (!(error instanceof RangeError)) {
          throw error;
        }
      }
    }
  }
  function orbit(q: bigint, { k, turns }: Candidate) {
    if ('orbit' in d) {
      return d.orbit(q, k).map((x) => x.join());
    }
    return d.actions.map((A) => A.map((r) => moduloOne(pairing(r, turns))).join());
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
      if (target.has(item.turns.join())) {
        return encode(q, item);
      }
    }
    throw new Error('No reduced point in the supplied torus orbit');
  }
  return {
    describe() {
      if ('returnMatrix' in d) {
        return { kind: 'torus-orbits', coordinates: 'lattice' };
      }
      return { kind: 'torus-orbits', coordinates: 'residues' };
    },
    *points(q: bigint) {
      const seen = new Set<string>();
      for (const item of valid(q)) {
        if (seen.has(item.turns.join())) {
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
