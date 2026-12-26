import { expect, it } from 'vitest';
import { ClassicalSymbol, Rational } from '../src/index.js';
import { signedCycleCentralizer } from '../src/unipotent/classical/characters/SignedCharacters.js';
import { returnSources } from '../src/unipotent/class-functions/irreducible/ordinary-return/ReturnSources.js';
import { readFixture } from './fixtures/FixtureIO.ts';

const split = readFixture(
  'classical-d.json',
  new URL('./fixtures/oracles/classical-d.json', import.meta.url),
).cases[24];
const twisted = readFixture(
  'twisted-d-values.json',
  new URL('./fixtures/oracles/twisted-d-values.json', import.meta.url),
).cases[12];

function symbolInKernel(second: string): ClassicalSymbol {
  const bottom = Array.from(second, Number);
  return new ClassicalSymbol([[0, 1, 2, 3].filter((i) => !bottom.includes(i)), bottom]);
}

// Section 33. Each height-zero source uses an ambient torus with
// doubled lengths, once even when its class splits in the D table.
it('recovers both principal projections on all four stored Julia D8 columns', () => {
  const matrix = [
    [1, 3, -1, 1],
    [3, 1, 1, -1],
    [1, -1, 3, 1],
    [-1, 1, 1, 3],
  ];
  for (const form of [1, -1] as const) {
    let columns = split.columnNames,
      types = split.torusBipartitions,
      values = split.green;
    let labels = ['01', '02', '03', '0123'];
    let power = 6;
    if (form === -1) {
      columns = twisted.columnNames;
      types = twisted.rowBipartitions;
      values = twisted.green;
      labels = ['0', '012', '013', '023'];
      power = 12;
    }
    for (const [i, label] of labels.entries()) {
      const terms = returnSources(symbolInKernel(label), 10000);
      const kernel = terms.filter((x) => x.height === 2);
      expect(kernel).toHaveLength(1);
      expect(kernel[0].coefficient).toEqual(new Rational((-1) ** i, 2));
      const principal = terms.filter((x) => x.height === 0);
      const norm = principal.reduce(
        (s, t) => s.add(t.coefficient.mul(t.coefficient).mul(signedCycleCentralizer(t.cycles))),
        new Rational(0),
      );
      expect(norm).toEqual(new Rational(3, 2));
      for (const [j, p] of ['11,11', '11,2', '2,11', '2,2'].entries()) {
        const column = columns.indexOf('7531(' + p + ')');
        expect(column).toBeGreaterThanOrEqual(0);
        const result = new Map<number, Rational>();
        for (const t of principal) {
          const type = t.cycles.map((row) => row.map((n) => 2 * n));
          const row = types.findIndex((x) => JSON.stringify(x) === JSON.stringify(type));
          expect(row).toBeGreaterThanOrEqual(0);
          for (const [e, c, b] of values[row][column]) {
            if(typeof e!=='number'||typeof c!=='string'){throw new Error('Expected a Laurent coefficient');}
            expect(b).toBe('0');
            const [n, d = '1'] = c.split('/');
            const v = (result.get(e) ?? new Rational(0)).add(
              t.coefficient.mul(new Rational(BigInt(n), BigInt(d))),
            );
            if (v.numerator === 0n) {
              result.delete(e);
            } else {
              result.set(e, v);
            }
          }
        }
        let index = i;
        if (form === -1) {
          index = 3 - i;
        }
        expect([...result]).toEqual([[power, new Rational(matrix[index][j], 2)]]);
      }
    }
  }
});

it('gives the two complete unit resolutions for every compatible parity of the kernel', () => {
  for (const d of [0, 2, 4, 6]) {
    const s = ClassicalSymbol.fromBipartition([[1], []], d);
    const norm = [new Rational(0), new Rational(0)];
    for (const { height, cycles, coefficient } of returnSources(s, 100000)) {
      let factor = 1;
      if (height === 0) {
        factor = 2;
      }
      norm[height % 2] = norm[height % 2].add(
        coefficient.mul(coefficient).mul(signedCycleCentralizer(cycles)).div(factor),
      );
    }
    expect(norm).toEqual([new Rational(1), new Rational(1)]);
  }
});
