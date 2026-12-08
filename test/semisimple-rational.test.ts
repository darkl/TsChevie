import { describe, expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import { identity, integerInverse, multiply, type Matrix } from '../src/algebra/Matrix.js';
import type { RootDatum } from '../src/rootdata/RootDatum.js';
import type { Word } from '../src/coxeter/Coxeter.js';
import * as enumerations from '../src/coxeter/WeylEnumeration.js';
import * as pointOrbits from '../src/rootdata/semisimple/geometric/SemisimpleOrbit.js';
import {
  pgl3RationalFixture,
  verifyPgl3RationalCase,
  verifyPgl3RationalFixtures,
  semisimpleRationalFixture,
  verifySemisimpleRationalCase,
  verifySemisimpleRationalFixtures,
} from './fixtures/verify-semisimple-rational.ts';

function wordMatrix(W: RootDatum, word: Word): Matrix {
  let matrix: Matrix = identity(W.rank);
  for (const i of word) {
    matrix = multiply(matrix, W.reflectionMatrices[i]);
  }
  return matrix;
}

function matrixWord(W: RootDatum, matrix: Matrix): Word {
  const positions = new Map(W.roots.map((root, i) => [root.join(','), i]));
  const permutation = multiply(W.roots, matrix).map((root) => {
    const index = positions.get(root.join(','));
    if (index === undefined) {
      throw new Error('Transported matrix left the actual ambient root system');
    }
    return index;
  });
  return new api.Coxeter(W.cartan).permtoword(permutation);
}

function conjugate(U: Matrix, M: Matrix): Matrix {
  return multiply(multiply(U, M), integerInverse(U));
}

describe('rational splitting of a specified semisimple orbit', () => {
  for (const c of pgl3RationalFixture().cases) {
    it(`matches independent exact ${c.name} finite-field data`, () => {
      verifyPgl3RationalCase(api, c);
    });
  }

  it('retains all three PGL3 F4 labels when two centralizer types agree', () => {
    verifyPgl3RationalFixtures(api);
  });

  it('transports rational labels and Frobenius under u*w*F(u)^-1 in split and twisted frames', () => {
    const twisted = api.rootdatum('psu', 3);
    if (!(twisted instanceof api.RootDatumCoset)) {
      throw new Error('PSU3 requires a unitary root-datum coset');
    }
    const inputs = [
      {
        ambient: api.spets(api.coxgroup('A', 3)),
        coordinates: [0, new api.Rational(1, 2), 0],
        q: 3,
        u: [1],
      },
      {
        ambient: twisted,
        coordinates: [new api.Rational(1, 3), new api.Rational(1, 3)],
        q: 2,
        u: [1],
      },
    ];
    for (const input of inputs) {
      const WF = input.ambient;
      const W = WF.W;
      const t = api.ss(W, input.coordinates);
      const old = api.rationalSemisimpleClasses(WF, t, input.q);
      const U = wordMatrix(W, input.u);
      const Fu = conjugate(WF.F, U);
      const transportedWordMatrix = multiply(
        multiply(U, wordMatrix(W, old.transporter)),
        integerInverse(Fu),
      );
      const newPoint = t.act(input.u);
      const next = api.rationalSemisimpleClasses(WF, newPoint, input.q, {
        transporter: matrixWord(W, transportedWordMatrix),
      });
      expect(wordMatrix(W, next.transporter)).toEqual(transportedWordMatrix);
      expect(next.transportedFrobenius).toEqual(conjugate(U, old.transportedFrobenius));
      const indices = old.centralizer.componentRepresentatives.map((a) => {
        const action = new api.RootDatumCoset(next.centralizer.connected, conjugate(U, a.matrix)).F;
        const index = next.centralizer.componentRepresentatives.findIndex(
          (b) => JSON.stringify(b.matrix) === JSON.stringify(action),
        );
        expect(index).toBeGreaterThanOrEqual(0);
        return index;
      });
      for (const [i, image] of old.componentAction.entries()) {
        expect(next.componentAction[indices[i]]).toBe(indices[image]);
      }
      const labels = new Set<string>();
      for (const cl of old.classes) {
        const component = indices[cl.componentIndex];
        const nextClass = next.classes.find((a) => a.members.includes(component));
        expect(nextClass).toBeDefined();
        if (nextClass === undefined) {
          throw new Error('A rational label disappeared under Weyl transport');
        }
        labels.add(nextClass.label);
        const expected = new api.RootDatumCoset(
          next.centralizer.connected,
          conjugate(U, cl.connectedFrobenius.F),
        );
        expect(nextClass.connectedFrobenius.F).toEqual(expected.F);
        expect(nextClass.centralizerOrderPolynomial.equals(cl.centralizerOrderPolynomial)).toBe(
          true,
        );
      }
      expect(labels.size).toBe(old.classes.length);
    }
  });

  it('uses alcove candidates for a regular PGL11 orbit without Weyl or point-orbit enumeration', () => {
    const noWeyl = vi.spyOn(enumerations, 'enumerateWeylGroup').mockImplementation(() => {
      throw new Error('Full Weyl enumeration is forbidden');
    });
    const noOrbit = vi.spyOn(pointOrbits, 'orbit').mockImplementation(() => {
      throw new Error('Point-orbit enumeration is forbidden');
    });
    const noTransport = vi.spyOn(pointOrbits, 'weylTransporter').mockImplementation(() => {
      throw new Error('Breadth-first transport is forbidden');
    });
    try {
      const W = api.coxgroup('A', 10);
      const s = api.ss(W, Array<api.Rational>(10).fill(new api.Rational(1, 11)));
      const result = api.rationalSemisimpleClasses(W, s, 2);
      expect(result.frobeniusImage.act(result.transporter).equals(s)).toBe(true);
      expect(result.classes).toHaveLength(1);
      expect(result.classes[0].centralizerOrder).toBe(1023n);
      expect(noWeyl).not.toHaveBeenCalled();
      expect(noOrbit).not.toHaveBeenCalled();
      expect(noTransport).not.toHaveBeenCalled();
    } finally {
      vi.restoreAllMocks();
    }
  });
});

describe('rational descent validation and ambient lattices', () => {
  it('preserves a large sheared GL lattice and its full torus Frobenius', () => {
    const W = api.rootdatum('gl', 3);
    const basis = [
      [1, 1000000, 1000],
      [0, 1, 0],
      [0, 0, 1],
    ];
    const inverse = integerInverse(basis);
    const inverseTranspose = inverse[0].map((_, j) => inverse.map((row) => row[j]));
    const changed = new api.RootDatum(
      multiply(W.simpleroots, basis),
      multiply(W.simplecoroots, inverseTranspose),
    );
    const s = api.ss(W, [0, new api.Rational(1, 3), new api.Rational(2, 3)]);
    const original = api.rationalSemisimpleClasses(W, s, 2);
    const transformed = api.rationalSemisimpleClasses(
      changed,
      api.ss(changed, s.pullback(inverse).coordinates),
      2,
    );
    expect(transformed.classes).toHaveLength(1);
    expect(transformed.classes[0].centralizerOrder).toBe(3n);
    expect(transformed.transportedFrobenius).toEqual(
      multiply(multiply(inverse, original.transportedFrobenius), basis),
    );
    expect(
      transformed.classes[0].centralizerOrderPolynomial.equals(
        original.classes[0].centralizerOrderPolynomial,
      ),
    ).toBe(true);
    expect(transformed.centralizer.connected.rank).toBe(3);
  });

  it('rejects unstable orbits, defining-characteristic torsion and invalid fields', () => {
    const W = api.coxgroup('A', 1);
    const s = api.ss(W, [new api.Rational(1, 5)]);
    expect(() => api.rationalSemisimpleClasses(W, s, 2)).toThrow(/not Frobenius-stable/);
    expect(() => api.rationalSemisimpleClasses(W, api.ss(W, [new api.Rational(1, 2)]), 2)).toThrow(
      /prime to the defining characteristic/,
    );
    for (const q of [0, 1, 6, 2.5, Number.MAX_SAFE_INTEGER + 1]) {
      expect(() => api.rationalSemisimpleClasses(W, api.ss(W), q)).toThrow(RangeError);
    }
    expect(() => api.rationalSemisimpleClasses(api.coxgroup('A', 1), s, 4)).toThrow(
      /supplied root datum/,
    );
  });

  it('validates candidate limits and supports a supplied transporter within a smaller limit', () => {
    const W = api.rootdatum('sl', 3);
    const s = api.ss(W, [new api.Rational(1, 3), new api.Rational(1, 3)]);
    for (const maximumCandidates of [0, -1, 0.5, Infinity]) {
      expect(() => api.rationalSemisimpleClasses(W, s, 2, { maximumCandidates })).toThrow(
        RangeError,
      );
    }
    expect(() => api.rationalSemisimpleClasses(W, s, 2, { maximumCandidates: 1 })).toThrow(
      /enumeration limit/,
    );
    const result = api.rationalSemisimpleClasses(W, s, 2, {
      maximumCandidates: 1,
      transporter: [0, 1, 0],
    });
    expect(result.classes[0].centralizerOrder).toBe(3n);
    expect(() => api.rationalSemisimpleClasses(W, s, 2, { transporter: [] })).toThrow(
      /must send qF/,
    );
    expect(() => api.rationalSemisimpleClasses(W, s, 2, { transporter: [-1] })).toThrow(RangeError);
  });

  it('freezes the computed descent data and snapshots a supplied word', () => {
    const W = api.coxgroup('A', 2);
    const s = api.ss(W, [new api.Rational(1, 3), new api.Rational(1, 3)]);
    const word: number[] = [];
    const result = api.rationalSemisimpleClasses(W, s, 4n, { transporter: word });
    word.push(0);
    expect(result.transporter).toEqual([]);
    expect(result.fieldSize).toBe(4n);
    for (const value of [
      result,
      result.classes,
      result.componentAction,
      result.transporter,
      ...result.classes,
      ...result.classes.map((cl) => cl.members),
    ]) {
      expect(Object.isFrozen(value)).toBe(true);
    }
  });
});

describe('pinned native rational semisimple descent', () => {
  for (const c of semisimpleRationalFixture().cases) {
    it(`matches the complete exact ${c.name} component and Frobenius data`, () => {
      verifySemisimpleRationalCase(api, c);
    });
  }

  it('pins the source and exact coefficient conventions for every native case', () => {
    verifySemisimpleRationalFixtures(api);
  });
});
