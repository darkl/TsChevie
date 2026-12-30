import { expect, it } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { models } from '../src/ordinary/representatives/Exceptional.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { identity, type Matrix } from '../src/ordinary/representatives/Matrix.js';
import { reeRoots } from '../src/ordinary/representatives/ree-f4/Roots.js';
import { group } from '../src/unipotent/class-functions/irreducible/ree-f4/Tori.js';
import { coordinate as rootEntry, rootSystem } from '../src/ordinary/representatives/f4/Roots.js';
import { fixedOracle } from './fixtures/ReeF4AtTwo.js';
import { reeF4Boundary } from '../src/unipotent/class-functions/irreducible/ree-f4/Boundary.js';

// Binary column arithmetic for the whole group of order 35,942,400.
type Binary = readonly number[];
function bits(g: Matrix) {
  return g.map((_, i) => g.reduce((s, row, j) => s + row[i] * 2 ** j, 0));
}
function image(g: Binary, x: number) {
  let y = 0;
  while (x !== 0) {
    y ^= g[31 - Math.clz32(x & -x)];
    x &= x - 1;
  }
  return y;
}
function times(a: Binary, b: Binary) {
  return b.map((x) => image(a, x));
}
const one = bits(identity(26));
function inverse(g: Binary) {
  const a = g.slice(),
    b = one.slice();
  for (let i = 0; i < 26; i++) {
    const j = a.findIndex((x, k) => k >= i && (x & (1 << i)) !== 0);
    if (j === -1) {
      throw new Error('Singular group element');
    }
    [a[i], a[j]] = [a[j], a[i]];
    [b[i], b[j]] = [b[j], b[i]];
    for (let k = 0; k < 26; k++) {
      if (k !== i && (a[k] & (1 << i)) !== 0) {
        a[k] ^= a[i];
        b[k] ^= b[i];
      }
    }
  }
  return b;
}
function flag(g: Binary) {
  const u = g[8],
    v = g[7];
  return u * 2 ** 26 + Math.min(v, v ^ u);
}

// A flag is the highest weight line and its plane with the next weight.
// Enumerate B itself and just one transporter per flag. The Suzuki Levi
// projection of B records the powers of α₁(1), with α₂(1)=α₁(1)².
function geometry() {
  const b = fields(2, false).base,
    R = rootSystem(models.f4, b),
    { alpha, line, suzuki } = reeRoots(b);
  const U = Array.from({ length: 12 }, (_, i) => bits(R.evaluate(alpha(i + 1))));
  // All four order-four root groups are Weyl conjugate, and their
  // squares and the other four involutions lie in the derived group.
  const odd = (i: number) => Number([0, 3, 4, 5].includes(i));
  const borel = [{ x: one, power: 0, parity: 0 }];
  for (const [i, g] of U.entries()) {
    const weight = i < 2 ? i + 1 : 0;
    borel.push(
      ...borel.map(({ x, power, parity }) => ({
        x: times(x, g),
        power: (power + weight) % 4,
        parity: parity ^ odd(i),
      })),
    );
  }
  const coordinate = new Map(borel.map(({ x, power }) => [x.join(), power]));
  expect(coordinate.size).toBe(4096);
  expect(borel.every((b) => flag(b.x) === flag(one))).toBe(true);
  const seen = new Set([flag(one)]);
  const flags = [{ h: one, parity: 0 }];
  const generators = [...U, bits(R.evaluate(line)), bits(R.evaluate(suzuki))];
  for (const { h: x, parity } of flags) {
    for (const [i, g] of generators.entries()) {
      const y = times(g, x),
        k = flag(y);
      if (!seen.has(k)) {
        seen.add(k);
        flags.push({ h: y, parity: parity ^ odd(i) });
      }
    }
  }
  expect(flags.length).toBe(8775);
  return { borel, coordinate, flags };
}

// Positive Lang displacement at Q=2. Clear the short and long
// coordinate of each pair simultaneously, independently of the
// rational representative list. Here F^16 fixes every coefficient.
function lang(origin: Matrix) {
  const E = fields(256, false).base,
    R = rootSystem(models.f4, E),
    { a, root } = R;
  const height = (i: number) =>
    group.W.roots[i].reduce((s, x, j) => s + x * (j < 2 ? Math.SQRT2 : 1), 0);
  const short = group.rootMultipliers
    .slice(0, 24)
    .flatMap((m, i) => (m === 1 ? [i] : []))
    .sort((i, j) => height(i) - height(j));
  let c = origin,
    u = origin;
  for (const i of short) {
    const j = group.phi[i],
      s = rootEntry(R, i, c),
      l = rootEntry(R, j, c);
    if (s === 0 && l === 0) {
      continue;
    }
    const x = Array.from({ length: 256 }, (_, v) => v).find(
      (v) => E.add(E.mul(v, v), v) === E.add(s, l),
    );
    if (x === undefined) {
      throw new Error('Lang equation has no solution');
    }
    const y = E.add(x, s),
      h = a.times(root(i, x), root(j, y));
    const F = a.times(root(j, E.mul(x, x)), root(i, y));
    c = a.times(a.times(h, c), a.solve(F).inverse);
    u = a.conjugate(h, u);
  }
  expect(c).toEqual(identity(26));
  expect(u.flat().every((x) => x < 2)).toBe(true);
  return bits(u);
}

// For each fixed flag hB, count exactly the b in B with (hb)^-1 u(hb)=v.
// Only v in B is needed here, so this sees every possible conjugator.
it('counts conjugators and checks the signed Suzuki induction at every unipotent in ²F4(2)', async () => {
  const { borel, coordinate, flags } = geometry();
  const s = await open({ kind: 'ree-f4', mParity: 0 });
  const inputs = s.classes({ limit: 19 }).items.map((f) => matrix(s, f.id, 2).matrix);
  const elements = inputs.map(bits);
  const membership = new Map(borel.map((b) => [b.x.join(), b.parity]));
  const regular = new Map<string, number>();
  const atlas = [1, 2, 3, 6, 21, 5, 7, 20, 22, 10, 11, 12, 23, 26, 27, 17, 16, 18, 19];
  const { full } = reeF4Boundary();
  const fullOrbit = new Map<string, number>();
  for (const [i, x] of elements.entries()) {
    const orbit = new Map<string, number>();
    const even = new Map<string, number>();
    for (const b of borel) {
      const key = times(inverse(b.x), times(x, b.x)).join();
      orbit.set(key, (orbit.get(key) ?? 0) + 1);
      if (b.parity === 0) {
        even.set(key, (even.get(key) ?? 0) + 1);
      }
      if (i >= 13 && i <= 16) {
        regular.set(key, i);
      }
    }
    let size = 0,
      imaginary = 0;

    let inside = 0;
    for (const { h, parity } of flags) {
      const y = times(x, h);
      if (flag(h) !== flag(y)) {
        continue;
      }
      const k = times(inverse(h), y).join();
      size += orbit.get(k) ?? 0;
      inside += parity === 0 ? (even.get(k) ?? 0) : (orbit.get(k) ?? 0) - (even.get(k) ?? 0);
      const power = coordinate.get(k);
      if (power === undefined) {
        throw new Error('Missing flag stabilizer');
      }
      imaginary += [0, -1, 0, 1][power];
      if (fullOrbit.has(k) && fullOrbit.get(k) !== i) {
        throw new Error('Repeated full class');
      }
      fullOrbit.set(k, i);
    }
    const c = full.classes[i];
    const value = full.characters[11].value(c).add(full.characters[12].value(c));
    expect(membership.get(x.join())).toBe(Number(atlas[i] > 17));
    expect(inside, c.family.label).toBe([12, 16, 17].includes(atlas[i]) ? size : size / 2);
    expect(BigInt(size), c.family.label).toBe(fixedOracle.centralizers[atlas[i] - 1]);
    for (const k of orbit.keys()) {
      if (fullOrbit.has(k)) {
        expect(fullOrbit.get(k)).toBe(i);
      }
      fullOrbit.set(k, i);
    }
    expect(value.toCanonical(8)[2], c.family.label).toBe(String(imaginary));
  }
  for (let i = 13; i <= 16; i++) {
    expect(regular.get(lang(inputs[i]).join())).toBe(i === 16 ? 13 : i + 1);
  }
  for (const f of s.classes({ limit: 60 }).items.slice(19)) {
    if (s.multiplicity(f.id, 2) === '0') {
      continue;
    }
    const u = matrix(s, f.id, 2).unipotent;
    const outside = ['+', '-', 'regular:1', 'regular:2'].includes(f.label);
    expect(membership.get(bits(u).join()), f.label).toBe(Number(outside));
  }
}, 60000);

it('separates the two lifts of each split Tits class, with paired inverses at order sixteen', async () => {
  const s = await open({ kind: 'tits' });
  const names = new Map<string, Binary>();
  const outside = bits(
    rootSystem(models.f4, fields(2, false).base).evaluate(reeRoots(fields(2, false).base).alpha(5)),
  );
  for (const f of s.classes().items) {
    const x = matrix(s, f.id, 2);
    const sign = f.marks.flatMap((m) => (m.kind === 'tits-lift' ? [m.sign] : []))[0] ?? 0;
    const g = bits(x.matrix);
    names.set(f.label + sign, g);
    if (sign === -1) {
      const other = names.get(f.label + '1')!;
      expect(g).toEqual(times(outside, times(other, inverse(outside))));
      expect(g).not.toEqual(other);
    }
  }
  expect(names.size).toBe(22);
  for (const sign of [1, -1]) {
    expect(names.get('1.F4_(E4^3)' + sign)).toEqual(inverse(names.get('1.F4_(-1)' + sign)!));
  }
}, 60000);
