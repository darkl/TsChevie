import type { OrdinarySymplecticSlot } from './Types.js';
import { interchangeable } from '../Parameters.js';

export function mod(x: bigint, n: bigint) {
  return ((x % n) + n) % n;
}
function compare(a: bigint, b: bigint) {
  return Number(a > b) - Number(a < b);
}

export function peers(slots: readonly OrdinarySymplecticSlot[]) {
  return interchangeable(
    slots.map((s) => JSON.stringify([s.degree, s.sign, s.partition, s.quadratic])),
  );
}

/** For t=q−1, M=q^d−s the orbit of j represents the turn
 * (j+[s=-1]c/t)/M with multiplier c/t. Dual orbits use c=0. */
export function reciprocalDigits(
  slots: readonly OrdinarySymplecticSlot[],
  q: bigint,
  c: bigint,
  weights?: readonly number[],
) {
  const groups = peers(slots),
    t = q - 1n;
  const sizes = slots.map((s) => q ** BigInt(s.degree) - BigInt(s.sign));
  const offset = slots.map((s) => BigInt(Number(s.sign === -1)) * c);
  const inverse = slots.map((s) => c * ((q ** BigInt(s.degree) - 1n) / t));
  function minimum(i: number, k: bigint) {
    const { degree, quadratic, multiplierPower } = slots[i],
      m = sizes[i];
    const start = mod(k, m);
    if (quadratic !== undefined && (start % 2n === 0n) !== (quadratic === 1)) {
      return undefined;
    }
    const opposite = mod(inverse[i] - start, m);
    if (start === opposite) {
      return undefined;
    }
    let best = m,
      change = 0n,
      power = k;
    for (let r = 0; r < degree; r++) {
      const j = mod(power, m);
      if (r > 0 && (j === start || j === opposite)) {
        return undefined;
      }
      for (const reverse of [false, true]) {
        let value = power;
        if (reverse) {
          value = inverse[i] - power;
        }
        const digit = mod(value, m);
        if (digit < best) {
          best = digit;
          change = ((value - digit) / m) * BigInt(multiplierPower ?? 0);
          if (reverse) {
            change += BigInt(weights?.[i] ?? 0) * power;
          }
        }
      }
      power = q * power + offset[i];
    }
    return { digit: best, change };
  }
  function collision(v: readonly bigint[], i: number, k: bigint) {
    return v.some(
      (x, j) =>
        j < i && x === k && slots[j].sign === slots[i].sign && slots[j].degree === slots[i].degree,
    );
  }
  function reduce(input: readonly bigint[]) {
    if (input.length !== slots.length) {
      throw new RangeError('Expected one digit per signed orbit');
    }
    let change = 0n;
    const digits: bigint[] = [];
    for (const [i, k] of input.entries()) {
      const x = minimum(i, k);
      if (x === undefined || collision(digits, i, x.digit)) {
        throw new RangeError('Expected disjoint full reciprocal orbits with the selected parities');
      }
      change += x.change;
      digits.push(x.digit);
    }
    for (const g of groups) {
      const ordered = g.map((i) => digits[i]).sort(compare);
      for (const [j, i] of g.entries()) {
        digits[i] = ordered[j];
      }
    }
    return { digits, change };
  }
  function* visit(v: bigint[]): Generator<bigint[], void, undefined> {
    const i = v.length;
    if (i === slots.length) {
      yield v.slice();
      return;
    }
    const last = groups
      .find((g) => g.includes(i))
      ?.filter((j) => j < i)
      .at(-1);
    let min = 0n;
    if (last !== undefined) {
      min = v[last] + 1n;
    }
    for (let k = min; k < sizes[i]; k++) {
      if (minimum(i, k)?.digit !== k || collision(v, i, k)) {
        continue;
      }
      v.push(k);
      yield* visit(v);
      v.pop();
    }
  }
  return { reduce, sizes, offset, points: () => visit([]) };
}
