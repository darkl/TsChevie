import { expect, it } from 'vitest';
import { loadOrdinaryCharacterSelector as open } from '../src/ordinary/index.js';
import { ordinaryClassRepresentative as matrix } from '../src/ordinary/representatives/index.js';
import { fields } from '../src/ordinary/representatives/Field.js';
import { identity, matrices, type Matrix } from '../src/ordinary/representatives/Matrix.js';
import { integerInverse } from '../src/algebra/Matrix.js';
import { f4ClassData } from '../src/unipotent/exceptional/F4ClassData.js';
import { eliminate } from './ordinary-matrix-kernel.js';

function ranks(q: number, u: Matrix) {
  const b = fields(q, false).base,
    a = matrices(b);
  const d = u.map((r, i) => r.map((v, j) => b.add(v, b.neg(Number(i === j)))));
  const result: number[] = [];
  let power = identity(26);
  for (let i = 0; i < 26; i++) {
    power = a.times(power, d);
    const rank = eliminate(b, power).rank;
    result.push(rank);
    if (rank === 0) {
      return result;
    }
  }
  throw new Error('nonunipotent Jordan factor');
}

it('matches the independent F4 weighted diagrams for principal Levi classes', async () => {
  const s = await open({ kind: 'f4', qMod12: 1 });
  const classes = s.classes({ limit: 600 }).items;
  const C = [
    [2, -1, 0, 0],
    [-1, 2, -1, 0],
    [0, -2, 2, -1],
    [0, 0, -1, 2],
  ];
  const inverse = integerInverse(C);
  for (const [name, diagram, component] of f4ClassData(0).classes) {
    if (component !== 'trivial' || typeof diagram === 'number' || name === 'F4') {
      continue;
    }
    const f = classes.find(
      (f) => f.domain.kind === 'smith' && f.domain.centralizerType === 'F4' && f.label === name,
    )!;
    const y = matrix(s, f.id, 13);
    // At 13 the largest weight of these proper Levi SL2's is < 13.
    const h = C.map((_, i) => diagram.reduce((a, w, j) => a + w * inverse[j][i], 0));
    const weights = y.natural!.weights.map((w) => w.reduce((a, v, i) => a + v * h[i], 0));
    const multiplicity = (n: number) => weights.filter((t) => t === n).length;
    const sizes: number[] = [];
    for (let n = 0; n <= Math.max(...weights); n++) {
      for (let i = multiplicity(n + 2); i < multiplicity(n); i++) {
        sizes.push(n + 1);
      }
    }
    const expected = Array.from({ length: Math.max(...sizes) }, (_, i) =>
      sizes.reduce((a, v) => a + Math.max(0, v - 1 - i), 0),
    );
    expect(ranks(13, y.matrix), name).toEqual(expected);
  }
  for (const name of ['~A1', 'A2', 'B2', 'F4(a3)']) {
    const f = classes.find(
      (f) => f.domain.kind === 'smith' && f.domain.centralizerType === 'F4' && f.label === name,
    )!;
    expect(() => matrix(s, f.id, 13)).toThrow(/unavailable/);
  }
}, 30000);

it('distinguishes the characteristic-two short root from the larger short orbit', async () => {
  const s = await open({ kind: 'f4', qMod12: 4 });
  const classes = s.classes({ limit: 600 }).items;
  const root = classes.find((f) => f.label === '(~A1)2')!;
  const x = matrix(s, root.id, 4);
  expect(x.natural?.word).toEqual([2]);
  expect(ranks(4, x.matrix)).toEqual([10, 0]);
  expect(() => matrix(s, classes.find((f) => f.label === '~A1')!.id, 4)).toThrow(/unavailable/);
}, 30000);

it('constructs proper unipotent parts inside split classical centralizers', async () => {
  const s = await open({ kind: 'f4', qMod12: 1 });
  const classes = s.classes({ limit: 600 }).items;
  for (const [series, label, geometric] of [
    ['0.1:1', '21', 'A1'],
    ['0.1.2:1', '22111', 'A1'],
    ['0.1.2:1', '322', 'A1+~A1'],
    ['1.2:1', '211', 'A1'],
    ['1.2.3:1', '33', '~A2'],
    ['1.2.3:1', '222', 'A1+~A1'],
    ['0.1.3:1', '21,2', 'A1+~A1'],
    ['0.2.3:1', '2,21', 'A1+~A1'],
    ['0.1.21:1', '31', 'A2'],
    ['0.1.3.21:1', '31,2', 'A2+~A1'],
    ['0.2.3.22:1', '21,3', '~A2+A1'],
  ]) {
    const f = classes.find((f) => f.series === series && f.label === label)!;
    const x = matrix(s, f.id, 13);
    expect(x.semisimple).not.toEqual(identity(26));
    const a = matrices(fields(13, false).base);
    expect(x.matrix).toEqual(a.times(x.unipotent, x.semisimple));
    if (geometric === 'A2') {
      expect(x.natural?.word).toEqual([0, 1]);
      continue;
    }
    const ambient = classes.find(
      (f) =>
        f.domain.kind === 'smith' && f.domain.centralizerType === 'F4' && f.label === geometric,
    )!;
    expect(ranks(13, x.unipotent)).toEqual(ranks(13, matrix(s, ambient.id, 13).matrix));
  }
}, 30000);

for (const q of [4, 3, 5]) {
  it(
    'obtains the unmarked smaller local orbit as a p-power on twisted Levi returns at ' + q,
    async () => {
      const s = await open({ kind: 'f4', qMod12: q as 3 | 4 | 5 });
      const classes = s.classes({ limit: 600 }).items;
      const b = fields(q, false).base,
        a = matrices(b);
      const cases: readonly (readonly string[])[] =
        q === 4
          ? [
              ['A2', '3', '21'],
              ['~A2', '3', '21'],
              ['A2+~A1', '3,2', '21,11'],
              ['A1+~A2', '2,3', '11,21'],
            ]
          : q === 3
            ? [
                ['B2', '4', '211'],
                ['B3', '7', '322'],
                ['C3', '6', '222'],
              ]
            : [
                ['B3', '7', '22111'],
                ['C3', '6', '21111'],
              ];
      let count = 0;
      for (const [type, regular, label] of cases) {
        for (const f of classes) {
          if (
            f.domain.kind !== 'smith' ||
            f.domain.centralizerType !== type ||
            f.domain.embedding?.twist.length === 0 ||
            f.label !== label ||
            s.multiplicity(f.id, q) === '0'
          ) {
            continue;
          }
          const source = classes.find((h) => h.series === f.series && h.label === regular)!;
          const v = matrix(s, source.id, q),
            u = matrix(s, f.id, q);
          let power = identity(26);
          for (let j = 0; j < b.data.characteristic; j++) {
            power = a.times(power, v.unipotent);
          }
          expect(u.semisimple).toEqual(v.semisimple);
          expect(u.unipotent).toEqual(power);
          expect(u.unipotent).not.toEqual(identity(26));
          count++;
        }
      }
      expect(count).toBeGreaterThan(0);
    },
    90000,
  );
}
