import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { F4UnipotentFamily } from '../src/unipotent/exceptional/F4Provider.js';
import { ReeF4UnipotentFamily } from '../src/unipotent/exceptional/ReeF4Provider.js';
import {
  verifyReeF4Inventory,
  verifyReeF4Frobenius,
  verifyReeF4Classes,
  verifyReeF4Fusion,
} from './fixtures/verify-ree-f4-classes.ts';
const fixture = readFixture('ree-f4-class-metadata.json', new URL('./fixtures/oracles/ree-f4-class-metadata.json', import.meta.url));
it('pins exact Ree F4 metadata and integral pullbacks from the public Julia reference', () =>
  verifyReeF4Inventory(fixture));
for (const entry of fixture.cases) {
  it(`Ree F4 ${entry.frame} roots=${entry.permutation}: exact isogeny, arbitrary m and reflection reversal`, () =>
    verifyReeF4Frobenius(api, entry));
  it(`Ree F4 ${entry.frame} roots=${entry.permutation}: geometric metadata and rational descent`, () =>
    verifyReeF4Classes(api, entry));
}
it('keeps ordinary root-datum coset validation strict', () => {
  expect(() => api.spets(api.rootdatum('F4'), fixture.cases[0].basePullback)).toThrow();
  expect(() => api.spets(api.rootdatum('F4'), [3, 2, 1, 0])).toThrow();
});
it('matches the independent Ree parabolic fusion packets and full-group Q=2 boundary', () =>
  verifyReeF4Fusion(api));
it('reads frozen Ree class metadata without requesting split or twisted value providers', () => {
  const blocked = (): never => {
    throw new Error('Unexpected table construction');
  };
  const boundaries = [
    vi.spyOn(kernel, 'greenFactorization').mockImplementation(blocked),
    vi.spyOn(F4UnipotentFamily.prototype, 'valueProvider').mockImplementation(blocked),
    vi.spyOn(ReeF4UnipotentFamily.prototype, 'valueProvider').mockImplementation(blocked),
  ];

  try {
    const uc = new api.UnipotentClasses(api.rootdatum('2F4'));
    expect(uc.classes).toHaveLength(10);
    expect(uc.rationalClassNamesAt(8)).toHaveLength(19);
    expect(uc.closureCovers).toHaveLength(10);
    expect(Object.isFrozen(uc.rationalClasses)).toBe(true);
    expect(uc.rationalClasses.every(Object.isFrozen)).toBe(true);
    expect(Object.isFrozen(uc.rationalClassNames)).toBe(true);

    for (const boundary of boundaries) {
      expect(boundary).not.toHaveBeenCalled();
    }
  } finally {
    vi.restoreAllMocks();
  }
});

it('rejects incompatible Ree lattices and malformed named constructors', () => {
  expect(() => new api.ReeFrobenius(api.rootdatum('G2'))).toThrow(RangeError);
  const W = api.rootdatum('F4');
  const central = new api.RootDatum(
    W.simpleroots.map((r) => [...r, 0]),
    W.simplecoroots.map((r) => [...r, 0]),
  );
  expect(() => new api.ReeFrobenius(central)).toThrow(RangeError);
  expect(() => api.rootdatum('2F4', 1)).toThrow(/expects 0 parameters/);
  expect(() => api.Frobenius(api.rootdatum('2F4'))(0, 0.5)).toThrow(RangeError);
});

it('derives the three D8 twisted orbits from the outer automorphism', () => {
  type D8 = readonly [rotation: number, reflection: number];
  const elements: D8[] = Array.from({ length: 8 }, (_, i) => [i % 4, Math.floor(i / 4)]);
  const modulo = (n: number): number => ((n % 4) + 4) % 4;
  function product([k, e]: D8, [l, f]: D8): D8 {
    let direction = 1;
    if (e !== 0) {
      direction = -1;
    }
    return [modulo(k + direction * l), (e + f) % 2];
  }
  function inverse([k, e]: D8): D8 {
    if (e === 0) {
      return [modulo(-k), 0];
    }
    return [k, e];
  }
  const action = ([k, e]: D8): D8 => [modulo(-k - e), e];
  const representatives: D8[] = [
    [0, 0],
    [0, 1],
    [1, 1],
  ] as const;
  const orbits = representatives.map(
    (x) => new Set(elements.map((g) => product(product(g, x), inverse(action(g))).join(','))),
  );
  const uc = api.unipotentClasses(api.rootdatum('2F4'));
  const data = uc.classes.find((c) => c.name === 'F4(a2)')!.componentFrobenius!;
  expect(orbits.map((x) => x.size)).toEqual(data.twistedClassSizes);
  expect(new Set(orbits.flatMap((x) => [...x])).size).toBe(8);
});
