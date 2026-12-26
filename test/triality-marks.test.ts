import { expect, it } from 'vitest';
import * as api from '../src/index.js';
const { Rational, rootdatum, subspets, trialityPowerChoices } = api;

it('computes the three coherent Φ12 origins at q=2 from the embedded rational normalizer', () => {
  const torus = subspets(rootdatum('3D4sc'), [], [0, 2]);
  const coordinates = [1, 4, 9, 2].map((k) => new Rational(k, 13));
  const mark = { torus, coordinates };
  const free = trialityPowerChoices(2, mark);
  expect(free.modulus).toBe(13n);
  expect([...free.representativePowers()]).toEqual([1n, 2n, 4n]);
  expect(free.transport(2)).toEqual({ pointPower: 2n, dualPower: 7n });
  expect(() => free.transport(13)).toThrow(/unit/);

  const fixed = trialityPowerChoices(2, mark, [mark]);
  expect([...fixed.representativePowers()]).toEqual([1n]);
  expect([1, 5, 8, 12].every((x) => fixed.accepts(x))).toBe(true);
  const literal = trialityPowerChoices(2, mark, [{ coordinates }]);
  expect(literal.accepts(5)).toBe(false);
  expect(() => fixed.transport(2)).toThrow(/anchor/);
  expect(() =>
    trialityPowerChoices(2, { torus, coordinates: coordinates.slice().reverse() }),
  ).toThrow(/rational/);
});

// CTblLib 3D4(3) cubing 55 → 57 → 56 → 55. The two marked reflections
// on Z/28 × Z/4 give a full orbit of length twelve independently.
it('distinguishes an orbit anchor from a chosen point in a product torus', () => {
  const point = (a: number, b: number): readonly api.Rational[] => [
    new Rational(a, 28),
    new Rational(b, 4),
  ];
  const orbit: (readonly api.Rational[])[] = [];
  let a = 16,
    b = 3;
  for (let i = 0; i < 6; i++) {
    orbit.push(point(a, b), point(a, a - b));
    b = (a - b) % 4;
    a = (-a + 7 * b) % 28;
  }
  const target = { coordinates: point(16, 3), orbit };
  const free = trialityPowerChoices(3, target);
  expect([...free.representativePowers()]).toEqual([1n, 3n, 5n]);
  expect(free.transport(3)).toEqual({ pointPower: 3n, dualPower: 19n });
  expect(free.transport(-1)).toEqual({ pointPower: 27n, dualPower: 27n });
  const fixed = trialityPowerChoices(3, target, [target]);
  expect(Array.from({ length: 28 }, (_, i) => i).filter((x) => fixed.accepts(x))).toEqual([
    1, 13, 15, 27,
  ]);
  expect([...fixed.representativePowers()]).toEqual([1n]);
  expect(fixed.accepts(9)).toBe(false);
});

it('intersects overlapping anchors on one prime-to-characteristic group of roots', () => {
  const point = (n: number): api.TrialityPowerMark => ({ coordinates: [new Rational(1, n)] });
  const cases = trialityPowerChoices(5, point(12), [point(8), point(7)]);
  expect(cases.modulus).toBe(168n);
  const powers = [...cases.representativePowers()];
  expect(powers.map((x) => x % 12n)).toEqual([1n, 5n]);
  expect(powers.every((a) => cases.accepts(a))).toBe(true);
  expect(() => trialityPowerChoices(9, point(12))).toThrow(/prime/);
  const large = trialityPowerChoices(3, point(7), [point(2 ** 40)]);
  expect([...large.representativePowers()].map((x) => x % 7n)).toEqual([1n, 2n, 3n, 4n, 5n, 6n]);
});
