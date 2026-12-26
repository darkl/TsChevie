import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { polynomial } from './fixtures/verify-spin-values.ts';
import { inverse } from '../src/algebra/Matrix.js';
import { subspets } from '../src/rootdata/RootDatumSubcoset.js';
import {
  spinFrame,
  spinTorusWeight,
} from '../src/unipotent/class-functions/irreducible/spin/SpinFrame.js';
import { orthogonalImageWord } from '../src/unipotent/class-functions/irreducible/orthogonal/OrthogonalCharacterTori.js';

const { Rational, orthogonalSpinReturn } = api;

// Recover β independently from the full torus character in the simple coroot basis.
it('pairs the marked volume with an actual Spin torus in the split and graph forms', () => {
  for (const q of [3, 5, 9, 27]) {
    for (const [r, a] of [
      [1, 1],
      [2, 1],
      [2, 0],
      [2, 2],
      [3, 2],
    ]) {
      const delta = (-1) ** a;
      const alpha = -((-1) ** ((q - 1) / 2));
      const first = Array.from({ length: r }, (_, i) => i + 1);
      const x = Array.from({ length: a }, (_, i) => alpha * (2 * r + i + 1));
      const u = [
        ...first.map(() => 0),
        ...first.map(() => new Rational(1, 2)),
        ...x.map(() => new Rational(1, 4)),
      ];
      const dimension = 2 * u.length;
      let input: api.RootDatum | api.RootDatumCoset = api.rootdatum('spin', dimension);
      if (delta * alpha ** a === -1) {
        input = api.rootdatum('spin-', dimension);
      }
      const frame = spinFrame(input, q, u);
      const symbol = api.ClassicalSymbol.fromBipartition(
        [[r - (a % 2)].filter((n) => n > 0), []],
        2 * (a % 2),
      ).rows;
      for (const orientation of [1, -1] as const) {
        const image = [...first.map((i) => i + r), ...first, ...x];
        image[0] *= orientation * delta;
        image[r] *= orientation;
        const torus = subspets(
          frame.ambient,
          [],
          orthogonalImageWord(frame, frame.rootOrder, image),
        );
        const weight = spinTorusWeight(frame, torus.F);
        for (const volume of [0, 1] as const) {
          const coordinate = inverse(frame.lattice).map((row) =>
            row
              .reduce((s, v) => s.add(v), new Rational(0))
              .div(2)
              .add(row[0].mul(volume)),
          );
          const v = api.ss(frame.group, coordinate);
          const phase = v.evaluate(weight);
          const row = orthogonalSpinReturn(q, {
            symbol,
            orientation,
            volume,
            exceptional: Array<number>(a).fill(1),
          });
          const measured = api.CyclotomicNumber.rootOfUnity(4, Number(phase.mul(4).toBigInt()));
          expect(row.beta).toEqual(measured);
        }
      }
    }
  }
});

it('recovers the Julia faithful Green columns with both cycle parities in one orientation', () => {
  const { cases } = readFixture(
    'spin-values.json',
    new URL('./fixtures/oracles/spin-values.json', import.meta.url),
  );
  for (const [rank, partition, name, regular] of [
    [2, [3, 2, 2, 1], '3221(1)', '71(1)'],
    [3, [3, 2, 2, 2, 2, 1], '322221(1)', '(11,1)(1)'],
    [4, [7, 5, 3, 1], '7531(1)', '(15,1)(1)'],
  ] as const) {
    const fixture = requiredFixture(
      cases.find((t) => t.family === 'spin' && t.dimension === 4 * rank && t.fieldBranch === 3),
    );
    const row = orthogonalSpinReturn(3, { symbol: [[rank], [0]] });
    if (row.kind !== 'ordered') {
      throw new Error('Expected an unequal return');
    }
    function point(parts: readonly number[]): api.OrthogonalReturnPoint {
      const signs = parts.filter((n) => n % 2 !== 0).map(() => 1 as const);
      return { primary: [{ eigenvalue: 1, partition: parts, signs }], lift: 1, spinor: 1 };
    }
    const anchor = row.trace(point([4 * rank - 1, 1])).first;
    const trace = row.trace(point(partition)).first;
    expect(anchor.terms.length).toBe(row.weights.length);
    for (const term of anchor.terms) {
      const [pos, neg] = term.c;
      const suffix = ':B' + rank + ':' + pos.join(',') + '|' + neg.join(',');
      const value =
        trace.terms.find((t) => t.c === term.c)?.induction ?? new api.CyclotomicHalfPolynomial([]);
      for (const sign of [-1, 1]) {
        const green = requiredFixture(
          fixture.green[fixture.greenRowNames.indexOf('spin[' + sign + ']' + suffix)],
        );
        const a = polynomial(api, requiredFixture(green[fixture.columnNames.indexOf(regular)]));
        const b = polynomial(api, requiredFixture(green[fixture.columnNames.indexOf(name)]));
        expect(value.mul(a).toCanonical(8)).toEqual(term.induction.mul(b).toCanonical(8));
      }
    }
  }
});
