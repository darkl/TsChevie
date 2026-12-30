import type { NativePoint } from './Exact.js';
import type { OrdinaryParameterValues } from './Parameters.js';
import { Rational } from '../../../algebra/Rational.js';
import { integer } from './Exact.js';
import { interchangeable, type ParameterModel } from './Parameters.js';
import type { OrdinaryFamily } from './Types.js';

function residue(x: bigint, m: bigint) {
  return ((x % m) + m) % m;
}

/** Orbit minima for ordinary, inverse and reciprocal Frobenius.
 * Returning to either sign too soon shortens a reciprocal trace orbit. */
export function primaryModel(f: OrdinaryFamily): ParameterModel | undefined {
  if (f.domain.kind !== 'primary' || f.inputs.length !== f.domain.slots.length) {
    return undefined;
  }
  const { action, slots } = f.domain;
  const reciprocal = action === 'reciprocal';
  let step: 1 | -1 = 1;
  if (action === 'unitary') {
    step = -1;
  }
  const labels = slots.map((s) => JSON.stringify([s.sign, s.degree, s.partition]));
  const peers = interchangeable(labels);
  function setup(q: bigint) {
    const F = BigInt(step) * q;
    const sizes = slots.map((s) => q ** BigInt(s.degree) - BigInt(s.sign ?? step ** s.degree));
    function minimum(i: number, x: bigint) {
      const m = sizes[i];
      if (reciprocal && (2n * x) % m === 0n) {
        return -1n;
      }
      let best = x,
        y = x;
      for (let j = 0; j < slots[i].degree; j++) {
        if (j > 0 && (y === x || (reciprocal && y === m - x))) {
          return -1n;
        }
        if (y < best) {
          best = y;
        }
        if (reciprocal && m - y < best) {
          best = m - y;
        }
        y = residue(F * y, m);
      }
      return best;
    }
    function conflicts(digits: readonly bigint[], i: number, x: bigint) {
      return digits.some(
        (y, j) =>
          j < i &&
          slots[j].degree === slots[i].degree &&
          slots[j].sign === slots[i].sign &&
          x === y,
      );
    }
    function encode(digits: readonly bigint[]) {
      const values = digits.map(String);
      const parameters = { values };
      const fieldSize = String(q);
      if (f.side === 'character') {
        return { point: { fieldSize, character: values }, parameters };
      }
      const eigenvalues = Object.fromEntries(
        f.inputs.map(({ name }, i) => [name, new Rational(digits[i], sizes[i]).toString()]),
      );
      return { point: { fieldSize, eigenvalues }, parameters };
    }
    function read(values: readonly bigint[]) {
      if (values.length !== slots.length) {
        throw new RangeError('Supply one parameter per orbit');
      }
      const digits = values.map((x, i) => minimum(i, residue(x, sizes[i])));
      for (const [i, x] of digits.entries()) {
        if (x < 0n || conflicts(digits, i, x)) {
          throw new RangeError('Use disjoint orbits of the indicated degree');
        }
      }
      for (const indices of peers) {
        const ordered = indices.map((i) => digits[i]).sort((x, y) => Number(x > y) - Number(x < y));
        for (const [j, i] of indices.entries()) {
          digits[i] = ordered[j];
        }
      }
      return encode(digits);
    }
    function* visit(digits: bigint[]): Generator<ReturnType<typeof encode>, void, undefined> {
      const i = digits.length;
      if (i === slots.length) {
        yield encode(digits);
        return;
      }
      let start = 0n;
      for (let j = 0; j < i; j++) {
        if (labels[j] === labels[i]) {
          start = digits[j] + 1n;
        }
      }
      for (let x = start; x < sizes[i]; x++) {
        if (minimum(i, x) !== x || conflicts(digits, i, x)) {
          continue;
        }
        digits.push(x);
        yield* visit(digits);
        digits.pop();
      }
    }
    return { read, visit, sizes };
  }
  return {
    describe: () => ({
      kind: 'orbits',
      step,
      reciprocal,
      interchangeable: peers,
      free: slots.map((_, i) => i),
    }),
    points: (q) => setup(q).visit([]),
    fromParameters(q: bigint, { values, central, root }: OrdinaryParameterValues) {
      if (central !== undefined || root !== undefined) {
        throw new RangeError('Unexpected central or root choice');
      }
      return setup(q).read(values.map(integer));
    },
    fromPoint({ fieldSize, character, eigenvalues }: NativePoint) {
      const { read, sizes } = setup(fieldSize);
      if (f.side === 'character') {
        return read(character);
      }
      return read(f.inputs.map(({ name }, i) => eigenvalues[name].mul(sizes[i]).toBigInt()));
    },
  };
}
