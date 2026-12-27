import { expect, it } from 'vitest';
import {
  trialityS2UnipotentCoefficients,
  trialityS2UnipotentLabels,
} from './fixtures/TrialityS2InputOracle.ts';
import * as api from '../src/index.js';

const {
  Rational,
  CyclotomicNumber,
  CyclotomicHalfPolynomial,
  rootdatum,
  spets,
  subspets,
  trialityCentralTransport,
} = api;
const zero = new Rational(0);
const one = new CyclotomicHalfPolynomial([1]);

// In (R,b;u_i) coordinates the finite central action is M or M⁻¹,
// with M=[[1,3],[-1,-2]]. The two actions below are inverse on the full lattice.
const forward = [
  [1, 1, 1, 0, 0, 0],
  [-2, 0, -1, -1, -1, -1],
  [-1, 0, -1, 0, 0, -1],
  [-1, 0, -1, 0, -1, 0],
  [-1, 0, -1, -1, 0, 0],
  [-1, -1, 0, 0, 0, 0],
] as const;
const backward = [
  [-2, 1, -1, -1, -1, -2],
  [2, -1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 1],
  [1, -1, 1, 1, 0, 1],
  [1, -1, 1, 0, 1, 1],
  [1, -1, 0, 1, 1, 1],
] as const;

it('splits the two triality frames of the regular embedding by their integral paired lattices', () => {
  for (const [action, direction] of [
    [forward, 1],
    [backward, -1],
  ] as const) {
    const input = spets(rootdatum('gpin', 8), action);
    const transport = trialityCentralTransport(input);
    expect(transport.centralOrder).toEqual(api.q.pow(2).add(api.q).add(1));
    expect(transport.centralBasis).toEqual([
      [1, 0, 0, 0, 0, 0],
      [0, 2, 1, 1, 1, 1],
    ]);
    expect(transport.derived.phi.slice(0, 4)).toEqual(input.phi.slice(0, 4));
    const weight = transport.restrictWeight([1, 2, 1, 2, 3, 4]);
    expect(weight.central).toEqual([1n, 14n]);
    expect(weight.derived).toEqual([-2n, -1n, -1n, -1n]);
    for (const q of [2, 3, 4, 5, 9]) {
      const N = q * q + q + 1;
      let c = q - 1;
      if (direction === -1) {
        c = -q - 2;
      }
      const t = new Rational(1, N),
        R = new Rational((c + N) % N, N);
      const point = [R, t.mul(2), t, t, t, t];
      const torus = transport.torus(subspets(input, []));
      const split = torus.split(q, point);
      expect(split.central).toEqual([R, t]);
      expect(split.derived).toEqual([zero, zero, zero, zero]);
      expect(torus.combine(split)).toEqual(point);
      expect(
        transport
          .centralCharacter(q, weight.central, split.central)
          .equals(CyclotomicNumber.rootOfUnity(N, c + 14)),
      ).toBe(true);
      expect(() => torus.split(q, [R, zero, t, t, t, t])).toThrow(/rational/);
    }
  }
});

it('retains the central phase on a twisted Φ12 torus and transports arbitrary product weights back', () => {
  const group = spets(rootdatum('gpin', 8), forward);
  const frame = trialityCentralTransport(group);
  const torus = frame.torus(subspets(group, [], [0, 2]));
  const product = {
    central: [new Rational(1, 7), new Rational(1, 7)],
    derived: [1, 4, 9, 2].map((x) => new Rational(x, 13)),
  };
  const actual = torus.combine(product);
  expect(torus.split(2, actual)).toEqual(product);
  const weight = { central: [1, 0], derived: [1, 0, 0, 0] };
  const full = torus.liftWeight(2, weight);
  const phase = actual.reduce((s, x, i) => s.add(x.mul(full[i])), zero);
  expect(phase.sub(new Rational(1, 7)).sub(new Rational(1, 13)).denominator).toBe(1n);
  const expression = api.trialityRegularTorusCharacterExpression(
    frame.derived,
    { name: 't', torus: torus.derived },
    {
      kind: 'regular-semisimple',
      torus: torus.derived,
      coordinates: product.derived.map((_, i) => api.symbolicElement('x' + i, { fieldDegree: 12 })),
    },
  );
  const eigenvalues = Object.fromEntries(product.derived.map((x, i) => ['x' + i, x]));
  const value = frame.value(expression, {
    fieldSize: 2,
    central: product.central,
    weight: weight.central,
    character: weight.derived,
    eigenvalues,
  });
  const formal = frame.expression(expression);
  expect(formal.source).toBe(expression);
  const digits = formal.central.digits(2, product.central);
  const at = {
    fieldSize: 2,
    central: { digits, weight: weight.central },
    character: weight.derived,
    eigenvalues,
  };
  expect(formal.polynomialValue(at)).toEqual(value);
  expect(formal.central.point(2, digits)).toEqual(product.central);
  const period = [1, 5, 8, 12].reduce(
    (s, k) => s.add(CyclotomicNumber.rootOfUnity(13, k)),
    CyclotomicNumber.of(0),
  );
  expect(value.toCanonical(91)).toEqual(
    one.scale(period.mul(CyclotomicNumber.rootOfUnity(7))).toCanonical(91),
  );
});

it('corrects the geometric lift through the adjoint isogeny in both characteristics', () => {
  for (const input of [rootdatum('3D4'), rootdatum('3D4sc')]) {
    const frame = trialityCentralTransport(input);
    expect(frame.centralOrder).toEqual(api.q.pow(0));
    const torus = frame.torus(subspets(input, []));
    for (const q of [2, 3, 5, 9]) {
      const t = new Rational(1, q ** 3 - 1);
      const product = { central: [], derived: [t, t.mul(q * q), zero, t.mul(q)] };
      const point = torus.combine(product);
      expect(torus.split(q, point)).toEqual(product);
      const w = torus.liftWeight(q, { central: [], derived: [1, 0, 0, 0] });
      expect(point.reduce((v, x, i) => v.add(x.mul(w[i])), zero).sub(t).denominator).toBe(1n);
    }
  }
});

// CTblLib 1.3.9 3D4(2) columns 15,16, 3D4(3) columns 11,12,
// and 3D4(4) columns 19,20. The squares distinguish their marks.
it('orders the exceptional support by the centralizer of the square after removing the centre', () => {
  const ambient = trialityCentralTransport(spets(rootdatum('gpin', 8), backward));
  for (const [fieldSize, orders] of [
    [2, [3584n, 1536n]],
    [3, [170586n, 91854n]],
    [4, [2752512n, 1703936n]],
  ] as const) {
    const N = fieldSize ** 2 + fieldSize + 1;
    for (const [i, order] of orders.entries()) {
      const mark = ambient.exceptional(fieldSize, { squareCentralizer: order * BigInt(N) });
      const sign = 1 - 2 * i;
      const row = api.trialityJordanUnipotentValue(ambient.derived, 'phi2,2', mark);
      expect(row.nonuniformAlmostCharacter).toEqual(api.q.pow(2).mul(sign));
      let plane: 'split' | 'nonsplit' = 'split';
      if (i === 1) {
        plane = 'nonsplit';
      }
      expect(ambient.exceptional(fieldSize, { plane })).toEqual(mark);
      const value = ambient.value(row, {
        fieldSize,
        eigenvalues: {},
        central: [new Rational(-fieldSize - 2, N), new Rational(1, N)],
        weight: [0, 1],
      });
      expect(value).toEqual(
        CyclotomicHalfPolynomial.of(row.value).scale(CyclotomicNumber.rootOfUnity(N)),
      );
    }
    expect(() => ambient.exceptional(fieldSize, { squareCentralizer: orders[0] })).toThrow(
      /square/,
    );
  }
});

it('retains the four independent involution series polynomials with a nontrivial central weight', () => {
  const frame = trialityCentralTransport(rootdatum('3gpin8'));
  const options = {
    fieldSize: 3,
    central: [new Rational(2, 13), new Rational(1, 13)],
    weight: [2, -1],
    eigenvalues: {},
  };
  const rows = [
    { overQ: 'trivial', overQ3: 'trivial' },
    { overQ: 'steinberg', overQ3: 'trivial' },
    { overQ: 'trivial', overQ3: 'steinberg' },
    { overQ: 'steinberg', overQ3: 'steinberg' },
  ] as const;
  for (const [j, label] of trialityS2UnipotentLabels.entries()) {
    for (const [i, row] of rows.entries()) {
      const expression = api.trialityInvolutionCharacterExpression(frame.derived, row, {
        kind: 'unipotent',
        characteristic: 0,
        label,
      });
      const expected = new api.LaurentPolynomial(trialityS2UnipotentCoefficients[i][j]);
      expect(frame.value(expression, options)).toEqual(
        CyclotomicHalfPolynomial.of(expected).scale(CyclotomicNumber.rootOfUnity(13, 3)),
      );
    }
  }
});

it('checks the derived class, torus ownership and central arguments even at a torus miss', () => {
  const input = rootdatum('3gpin8');
  const frame = trialityCentralTransport(input);
  const mark = frame.exceptional(3, { plane: 'split' });
  const miss = api.trialityToralCharacterExpression(
    frame.derived,
    { family: 'phi12', name: 't' },
    mark,
  );
  const options = {
    fieldSize: 3,
    central: [zero, zero],
    weight: [0, 0],
    character: [1],
    eigenvalues: {},
  };
  const unipotent = api.trialityJordanUnipotentValue(frame.derived, 'phi2,2', mark);
  expect(() => frame.value(unipotent, options)).toThrow(/unipotent/);
  expect(miss.terms).toHaveLength(0);
  expect(frame.value(miss, options)).toEqual(new CyclotomicHalfPolynomial([]));
  expect(() => frame.value(miss, { ...options, character: [0] })).toThrow();
  expect(() => frame.value(miss, { ...options, central: [zero, new Rational(1, 2)] })).toThrow(
    /Frobenius/,
  );
  expect(() => frame.torus(subspets(frame.derived, []))).toThrow(/owner/);
  expect(() => trialityCentralTransport(input).value(miss, options)).toThrow(/derived/);
  expect(() => trialityCentralTransport(spets(input.W))).toThrow(/triality/);
});

it('keeps the actual Φ3 action and both ordered square marks before any field is selected', () => {
  for (const matrix of [forward, backward]) {
    const frame = trialityCentralTransport(spets(rootdatum('gpin', 8), matrix));
    const q = api.q;
    for (const branch of [2, 'odd'] as const) {
      for (const plane of ['split', 'nonsplit'] as const) {
        const sign = { split: 1, nonsplit: -1 }[plane];
        const { column, squareCentralizer } = frame.exceptionalFamily(branch, plane);
        expect(squareCentralizer).toEqual(
          q
            .pow(8)
            .mul(2)
            .mul(frame.centralOrder)
            .mul(q.pow(2).add(q.mul(sign)).add(1)),
        );
        const row = api.trialityJordanUnipotentValue(frame.derived, 'phi2,2', column);
        expect(row.nonuniformAlmostCharacter).toEqual(q.pow(2).mul(sign));
        const formal = frame.expression(row);
        const { numerator, denominator } = formal.central.theta;
        // The unreduced inverse (I+qF+q²F²)/(q³−1) is independent of the two marks.
        expect(denominator).toEqual(q.pow(3).sub(1));
        for (const [i, r] of frame.centralFrobenius.entries()) {
          for (const [j, c] of r.entries()) {
            const id = Number(i === j);
            expect(numerator[i][j]).toEqual(
              q
                .pow(2)
                .mul(-id - c)
                .add(q.mul(c))
                .add(id),
            );
          }
        }
        const sizes = branch === 2 ? [2, 4] : [3, 5, 9];
        for (const fieldSize of sizes) {
          const N = fieldSize ** 2 + fieldSize + 1;
          const c = matrix === forward ? fieldSize - 1 : -fieldSize - 2;
          const t = new Rational(1, N);
          const z = [t.mul(c), t];
          const weight = [1, 14];
          const digits = formal.central.digits(fieldSize, z);
          const options = { fieldSize, eigenvalues: {}, central: { weight, digits } };
          const expected = frame.value(row, { ...options, central: z, weight });
          expect(formal.polynomialValue(options)).toEqual(expected);
          expect(formal.specialize(options)).toEqual(expected.evaluate(fieldSize));
          expect(() =>
            formal.polynomialValue({ ...options, central: { weight: [], digits } }),
          ).toThrow();
        }
      }
    }
  }
});
