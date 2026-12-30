import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';

const groups = [
  'SO',
  'Spin',
  'O',
  'PSO',
  'PGO',
  'GSO',
  'GSpin',
  'GO',
  'Omega',
  'POmega',
  'PO-image',
  'PSO-image',
] as const;

/** Independent enumeration of the plane similitudes by their two columns. */
function plane(q: number, split: boolean, d: number) {
  function add(x: number, y: number) {
    if (q === 4) {
      return x ^ y;
    }
    return (x + y) % q;
  }
  function mul(x: number, y: number) {
    if (q === 4) {
      const z = x >> 1;
      return (x * (y & 1)) ^ ((((x & 1) * 2) ^ (z * 3)) * (y >> 1));
    }
    return (x * y) % q;
  }
  function neg(x: number) {
    if (q === 4) {
      return x;
    }
    return (q - x) % q;
  }
  const elements = Array.from({ length: q }, (_, i) => i);
  function inv(x: number) {
    return elements.find((y) => mul(x, y) === 1)!;
  }
  function scale(v: number[], c: number) {
    return v.map((x) => mul(c, x));
  }
  function Q(x: number, y: number) {
    if (split) {
      return mul(x, y);
    }
    if (q === 4) {
      return add(mul(x, x), add(mul(x, y), mul(d, mul(y, y))));
    }
    return add(mul(x, x), neg(mul(d, mul(y, y))));
  }
  function times([a, b, c, d]: number[], [e, f, g, h]: number[]) {
    return [
      add(mul(a, e), mul(b, g)),
      add(mul(a, f), mul(b, h)),
      add(mul(c, e), mul(d, g)),
      add(mul(c, f), mul(d, h)),
    ];
  }
  function det([a, b, c, d]: number[]) {
    return add(mul(a, d), neg(mul(b, c)));
  }
  function inverse(x: number[]) {
    const [a, b, c, d] = x;
    return scale([d, neg(b), neg(c), a], inv(det(x)));
  }
  const full: number[][] = [],
    proper: number[][] = [];
  for (let k = 0; k < q ** 4; k++) {
    const m = Array.from({ length: 4 }, (_, i) => Math.floor(k / q ** i) % q);
    const [a, b, c, d] = m;
    if (det(m) === 0) {
      continue;
    }
    let factor = Q(a, c);
    if (split) {
      factor = Q(add(a, b), add(c, d));
    }
    if (
      factor === 0 ||
      Q(a, c) !== mul(factor, Q(1, 0)) ||
      Q(b, d) !== mul(factor, Q(0, 1)) ||
      Q(add(a, b), add(c, d)) !== mul(factor, Q(1, 1))
    ) {
      continue;
    }
    full.push(m);
    if (factor === 1) {
      if (q === 4) {
        // In a split plane the rotations preserve both lines. In a
        // nonsplit plane they have odd order dividing q+1.
        let power = [1, 0, 0, 1];
        for (let j = 0; j < (split ? 3 : 5); j++) {
          power = times(power, m);
        }
        if (power.join() === '1,0,0,1') {
          proper.push(m);
        }
      } else if (det(m) === 1) {
        proper.push(m);
      }
    }
  }
  return { full, proper, scale, inv, inverse, times, Q, add };
}

for (const form of ['split', 'nonsplit'] as const) {
  for (const q of [3, 4, 5]) {
    it(
      'matches every plane class orbit over ' + q + ' ' + form,
      async () => {
        for (const group of groups) {
          let s;
          if (
            group === 'SO' ||
            group === 'Spin' ||
            group === 'PSO' ||
            group === 'GO' ||
            group === 'GSO' ||
            group === 'GSpin'
          ) {
            s = await open({ kind: 'plane', form, group });
          } else {
            s = await open({ kind: 'plane', form, group, qMod4: (q % 4) as 0 | 1 | 3 });
          }
          const classes = s.classes().items;
          const first = matrix(s, classes[0].id, q);
          let d = first.field.generator;
          if (q === 4) {
            d = first.quadratic![1][1];
          }
          const { full, proper, scale, inv, inverse, times, Q, add } = plane(
            q,
            form === 'split',
            d,
          );
          const n = q + (form === 'split' ? -1 : 1);
          expect(proper).toHaveLength(n);
          expect(full).toHaveLength(2 * n * (q - 1));
          let elements = proper;
          if (group === 'Omega' || group === 'POmega') {
            elements = proper.map((a) => times(a, a));
          }
          if (group === 'GO' || group === 'PGO') {
            elements = full;
          }
          if (group === 'O' || group === 'PO-image') {
            elements = full.filter(([a, b, c, d]) => {
              if (form === 'split') {
                return Q(add(a, b), add(c, d)) === 1;
              }
              return Q(a, c) === 1;
            });
          }
          if (group === 'GSO' || group === 'PSO' || group === 'GSpin') {
            if (form === 'split') {
              elements = full.filter((x) => x[1] === 0 && x[2] === 0);
            } else {
              elements = full.filter((x) =>
                proper.every((y) => times(x, y).join() === times(y, x).join()),
              );
            }
          }
          function key(x: number[]) {
            if (group.startsWith('P')) {
              return scale(x, inv(x.find((t) => t !== 0)!)).join();
            }
            return x.join();
          }
          const left = new Set(elements.map(key));
          for (const f of classes) {
            for (const p of s.points(f.id, q, { limit: 100 }).items) {
              const rep = matrix(s, f.id, q, { key: p.key });
              const x = rep.matrix.flat();
              expect(
                elements.some((y) => x.join() === y.join()),
                group + ' ' + f.label,
              ).toBe(true);
              const orbit = new Set(elements.map((y) => key(times(times(y, x), inverse(y)))));
              for (const z of orbit) {
                expect(left.delete(z), group + ' ' + f.label).toBe(true);
              }
            }
          }
          expect(left.size, group).toBe(0);
        }
      },
      60000,
    );
  }
}
