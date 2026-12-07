import { describe, expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import { identity, integerInverse, multiply, type Matrix } from '../src/algebra/Matrix.js';
import type { RootDatum } from '../src/rootdata/RootDatum.js';
import type { Word } from '../src/coxeter/Coxeter.js';
import * as enumerations from '../src/coxeter/WeylEnumeration.js';
import * as pointOrbits from '../src/rootdata/semisimple/SemisimpleOrbit.js';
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
