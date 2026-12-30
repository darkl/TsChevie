import { it, expect } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { models } from '../src/ordinary/representatives/Exceptional.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { identity, matrices, type Matrix } from '../src/ordinary/representatives/Matrix.js';
import { coordinate, f4Datum, rootSystem } from '../src/ordinary/representatives/f4/Roots.js';
import { positive } from '../src/ordinary/representatives/f4/Pair.js';
import { fixedFlags } from './ordinary-f4-flags.js';
import { unipotentValues } from '../src/unipotent/green/ValueTables.js';
import { readFixture } from './fixtures/FixtureIO.js';

/** Independently tabulated T_w traces on each simple Hecke module.
 * Their pairing with the principal series counts flags in relative
 * position w with their translates by the actual class. */
function positions(q: number) {
  const table = unipotentValues(f4Datum(), q, { exact: true });
  const fixture = readFixture(
    'hecke-f4-characters.json',
    new URL('./fixtures/oracles/hecke-f4-characters.json', import.meta.url),
  );
  const hecke = fixture.cases.find((x) => x.name === 'F4-equal')!;
  return function flags(label: string, w: string) {
    const k = fixture.classWords.findIndex((v) => v.join('') === w),
      i = table.columnNames.indexOf(label);
    return hecke.values.reduce((s, row, j) => {
      const trace = row[k].reduce((x, [[e], v]) => x + q ** e * Number(v), 0);
      return s + Number(table.scalar[j][i].toBigInt()) * trace;
    }, 0);
  };
}

/** Restrict the operator at each fixed flag to the two middle
 * simple roots. Only regular projections in the split B2 Borel
 * orbit contribute to the T_21 trace, each with multiplicity eight. */
function traces(u: Matrix) {
  const b = fields(2, false).base,
    R = rootSystem(models.f4, b);
  const positions = new Set<number>();
  const group = [identity(26)],
    known = new Set([JSON.stringify(group[0])]);
  for (const v of group) {
    for (const i of [1, 2, 5, 8]) {
      const t = R.a.times(v, R.root(i));
      if (!known.has(JSON.stringify(t))) {
        known.add(JSON.stringify(t));
        group.push(t);
      }
    }
    for (const [i, x] of v.flat().entries()) {
      if (x !== 0) {
        positions.add(i);
      }
    }
  }
  function key(x: ArrayLike<number>) {
    return Array.from(positions, (i) => x[i]).join('');
  }
  const split = R.evaluate([positive(1), positive(2)]);
  const orbit = new Set(group.map((v) => key(R.a.conjugate(v, split).flat())));
  expect(group.length).toBe(16);
  expect(orbit.size).toBe(2);
  let long = 0,
    regular = 0;
  const count = fixedFlags(2, u, (m, j) => {
    long += 2 * m[j[0]];
    if (m[j[1]] !== 0 && m[j[2]] !== 0 && orbit.has(key(m))) {
      regular += 8;
    }
  });
  return [count, long, regular];
}

// A regular element fixes a unique Borel. Matching its four leading
// coefficients forces the torus part to be one. Remove one simple
// coordinate of a transporter by a power of the source itself.
// At height four the invariant annihilating the three brackets is
// c_1120 + c_1111 - c_0121 in the pinned integral basis.
function compareRegular(R: ReturnType<typeof rootSystem>, u: Matrix, v: Matrix) {
  const { a, E } = R,
    inv = a.solve(v).inverse;
  function change(x: Matrix, k: number, t: number) {
    const h = [0, 1, 2].map((i) => positive(i + k, Math.floor(t / 3 ** i) % 3));
    return a.conjugate(R.evaluate(h), x);
  }
  for (let i = 0; i < 27; i++) {
    const h = change(u, 0, i),
      y = a.times(h, inv);
    if ([4, 5, 6].some((k) => coordinate(R, k, y) !== 0)) {
      continue;
    }
    for (let j = 0; j < 27; j++) {
      const z = a.times(change(h, 4, j), inv);
      if ([7, 8, 9].some((k) => coordinate(R, k, z) !== 0)) {
        continue;
      }
      const t = E.add(coordinate(R, 10, z), coordinate(R, 11, z));
      expect(t).not.toBe(coordinate(R, 12, z));
    }
  }
}

const origins = [
  ['(B2)2', '21'],
  ['B3', '210'],
  ['C3', '321'],
  ['F4(a1)', '012312'],
  ['F4(a2)', '01230123'],
  ['F4', '0123'],
] as const;

for (const q of [2, 3, 4, 8, 9, 27] as const) {
  it(
    'transports the F4 bad-prime component generators at ' + q,
    async () => {
      const s = await open({ kind: 'f4', qMod12: (q % 12) as 2 | 3 | 4 | 8 | 9 });
      const b = fields(q, false).base,
        a = matrices(b),
        R = rootSystem(models.f4, b);
      const lookup = positions(q);
      const classes = s
        .classes({ limit: 600 })
        .items.filter((f) => f.domain.kind === 'smith' && f.domain.centralizerType === 'F4');
      for (const [base, w] of origins) {
        if (b.data.characteristic === 3 && base !== 'F4') {
          continue;
        }
        const packet = classes.filter((f) => f.label === base || f.label.startsWith(base + '_('));
        const seen = new Set();
        const regular: Matrix[] = [];
        for (const f of packet) {
          const x = matrix(s, f.id, q);
          expect(x.semisimple).toEqual(identity(26));
          const v = R.evaluate(x.natural!.f4!.word);
          expect(R.a.power(v, BigInt(b.data.characteristic) ** 4n)).toEqual(identity(26));
          expect(R.a.solve(v).determinant).toBe(1);
          expect(R.a.times(x.unipotent, x.semisimple)).toEqual(x.matrix);
          seen.add(JSON.stringify(x.matrix));
          if (q === 3) {
            for (const earlier of regular) {
              compareRegular(R, earlier, v);
            }
            regular.push(v);
          }
          if (q === 2) {
            const t = traces(v);
            expect(t, f.label).toEqual(['', '0', '21'].map((k) => lookup(f.label, k)));
            if (base === 'F4(a1)' || base === 'B3' || base === 'C3') {
              const square = fixedFlags(2, a.times(v, v));
              if (base === 'F4(a1)') {
                expect(square).toBe(f.label === base ? 621 : 365);
              } else {
                expect(square).toBe(f.label === base ? 19677 : 13149);
              }
            }
          }
        }
        expect(seen.size).toBe(packet.length);
        expect(packet.filter((f) => lookup(f.label, w) !== 0).map((f) => f.label)).toEqual([base]);
      }
    },
    120000,
  );
}
