import { q as Q } from '../../../../algebra/LaurentPolynomial.js';
import { torusDigits } from '../../../../rootdata/semisimple/tori/RationalTorusPoints.js';
import {
  checkedStarts,
  orbitStarts,
  type OrbitTuple,
} from '../../irreducible/spin-catalog/OrbitStarts.js';
import { satisfies } from '../../irreducible/spin-catalog/rows/Selection.js';
import { integer, type NativePoint } from '../Exact.js';
import { coefficients } from '../Multiplicity.js';
import type { OrdinaryParameterValues, ParameterModel } from '../Parameters.js';
import type { OrdinaryFamily } from '../Types.js';

/** Canonical primitive starts in the chosen Spin frame, with any scalar
 * digits following the four-sets. Restrictions keep a start precisely when
 * one of their source rows has the prescribed central character. */
export function spinModel(f: OrdinaryFamily): ParameterModel | undefined {
  const d = f.domain;
  if (d.kind !== 'four-sets') {
    return undefined;
  }
  const coordinates = d.slots.map((s) => ({ ...s, modulus: Q.pow(s.degree).sub(s.sign) }));
  const n = coordinates.length;
  const periods = f.inputs.slice(n).map((input) => {
    if (input.kind !== 'residue') {
      throw new Error('Expected cyclic Spin scalar coordinates');
    }
    return coefficients(input.modulus);
  });
  const cover = (1 - 2 * d.multiplier) as 1 | -1;
  const row = f.side === 'character';
  const { sources } = d;
  function admissible(t: OrbitTuple): boolean {
    return sources === undefined || sources.some((s) => satisfies(s.eligibility, t.residues));
  }
  function sizes(q: bigint) {
    return periods.map((p) => p.evaluate(q).toBigInt());
  }
  function encode(t: OrbitTuple, tail: readonly bigint[]) {
    const fieldSize = String(t.fieldSize),
      values = [...t.residues, ...tail].map(String);
    const parameters = { values },
      expanded = { turns: t.phases.map(String) };
    if (row) {
      return { point: { fieldSize, character: values }, parameters, expanded };
    }
    return { point: { fieldSize, classCoordinates: values }, parameters, expanded };
  }
  function read(q: bigint, v: readonly bigint[]) {
    const tuple = checkedStarts({ coordinates }, cover, q, v.slice(0, n));
    const tail = v.slice(n);
    if (
      tail.length !== periods.length ||
      sizes(q).some((m, i) => tail[i] < 0n || tail[i] >= m) ||
      !admissible(tuple)
    ) {
      throw new RangeError('Invalid scalar digit or central character in the Spin frame');
    }
    return encode(tuple, tail);
  }
  return {
    describe() {
      return {
        kind: 'four-sets',
        domain: d,
        names: f.inputs.map((i) => i.name),
        free: f.inputs.map((_, i) => i),
        inverse: 'mu/x',
        negation: true,
      };
    },
    *points(q: bigint) {
      const m = sizes(q);
      for (const tuple of orbitStarts({ coordinates }, cover, q)) {
        if (admissible(tuple)) {
          for (const tail of torusDigits(m)) {
            yield encode(tuple, tail);
          }
        }
      }
    },
    fromParameters(q: bigint, { values, central, root }: OrdinaryParameterValues) {
      if (central !== undefined || root !== undefined) {
        throw new RangeError('Unexpected central argument for Spin');
      }
      return read(q, values.map(integer));
    },
    fromPoint(p: NativePoint) {
      if (row) {
        return read(p.fieldSize, p.character);
      }
      return read(p.fieldSize, p.coordinates);
    },
  };
}
