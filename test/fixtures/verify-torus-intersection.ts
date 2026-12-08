import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { Matrix } from '../../src/algebra/Matrix.js';
import type { RootDatum } from '../../src/rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../src/rootdata/RootDatumCoset.js';
import type { RationalSemisimpleClasses } from '../../src/rootdata/semisimple/rational/RationalSemisimpleClasses.js';
import type { RationalSemisimpleClass } from '../../src/rootdata/semisimple/rational/RationalSemisimpleTypes.js';
import type { RootDatumSubcoset } from '../../src/rootdata/RootDatumSubcoset.js';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import {
  canonicalNaturalAction,
  conjugateNatural,
  naturalCharacterMatrix,
  naturalShift,
  naturalWord,
  type NaturalForm,
  type SignedNaturalPermutation,
} from './finite-field/TorusClassOracle.ts';

export type TorusIntersectionFixture = OracleFixtureMap['torus-semisimple-intersection.json'];
export type TorusIntersectionCase = TorusIntersectionFixture['cases'][number];
type Intersection = ReturnType<FixtureAPI['semisimpleTorusIntersection']>;
export interface TorusIntersectionFixtureInput {
  readonly W: RootDatum;
  readonly ambient: RootDatum | RootDatumCoset;
  readonly splitting: RationalSemisimpleClasses;
  readonly selected: RationalSemisimpleClass;
  readonly torus: RootDatumSubcoset;
  readonly rootOrder: readonly number[];
}
const forms: readonly NaturalForm[] = ['gl', 'sl', 'pgl', 'u', 'su', 'psu'];

/** Complete independent finite-torus points and separately labeled component transports. */
export function torusIntersectionFixture(): TorusIntersectionFixture {
  return readFixture(
    'torus-semisimple-intersection.json',
    new URL('./oracles/torus-semisimple-intersection.json', import.meta.url),
  );
}

function formFor(value: string): NaturalForm {
  const form = forms.find((candidate) => candidate === value);
  assert(form !== undefined);
  return form;
}

function actionFor(action: {
  readonly sign: number;
  readonly permutation: readonly number[];
}): SignedNaturalPermutation {
  assert(action.sign === 1 || action.sign === -1);
  return { sign: action.sign, permutation: action.permutation };
}

function phases(api: FixtureAPI, coordinates: readonly string[]) {
  return coordinates.map((value) => {
    const [n, d = '1'] = value.split('/');
    return new api.Rational(BigInt(n), BigInt(d));
  });
}

/** Construct the existing descent data first, independently of the missing matcher. */
export function torusIntersectionInput(
  api: FixtureAPI,
  c: TorusIntersectionCase,
  rootOrder?: readonly number[],
): TorusIntersectionFixtureInput {
  let ambient = api.rootdatum(c.constructor, c.dimension);
  assert(!(ambient instanceof api.ReeFrobenius));
  let W: RootDatum;
  if (ambient instanceof api.RootDatumCoset) {
    W = ambient.W;
  } else {
    W = ambient;
  }
  let order = Array.from({ length: W.semisimpleRank }, (_, i) => i);
  if (rootOrder !== undefined) {
    order = [...rootOrder];
    const changed = new api.RootDatum(
      order.map((i) => W.simpleroots[i]),
      order.map((i) => W.simplecoroots[i]),
      { rank: W.rank },
    );
    if (ambient instanceof api.RootDatumCoset) {
      ambient = new api.RootDatumCoset(changed, ambient.F);
    } else {
      ambient = changed;
    }
    W = changed;
  }
  const word = (source: readonly number[]): number[] => source.map((i) => order.indexOf(i));
  const s = api.ss(W, phases(api, c.coordinates));
  const splitting = api.rationalSemisimpleClasses(ambient, s, c.fieldSize, {
    transporter: word(c.semisimpleTransporter),
  });
  const selected = splitting.classes[c.classIndex];
  assert(selected !== undefined);
  const expectedF = api.spets(
    splitting.centralizer.connected,
    naturalCharacterMatrix(formFor(c.constructor), actionFor(c.rational)),
  );
  assert.deepEqual(
    selected.connectedFrobenius.F,
    expectedF.F,
    c.name + ': independently specified rational centralizer Frobenius',
  );
  assert.equal(selected.componentCentralizerOrder, BigInt(c.rationalComponentOrder));
  return {
    W,
    ambient,
    splitting,
    selected,
    torus: api.subspets(ambient, [], word(c.torusWord)),
    rootOrder: order,
  };
}

/** Exact test arithmetic also works from the installed package's copied fixture helpers. */
function matrixProduct(left: Matrix, right: Matrix): number[][] {
  assert(left.every((row) => row.length === right.length));
  const columns = right[0]?.length ?? 0;
  return left.map((row) =>
    Array.from({ length: columns }, (_, j) => {
      const value = row.reduce((sum, a, k) => sum + BigInt(a) * BigInt(right[k][j]), 0n);
      const result = Number(value);
      assert(Number.isSafeInteger(result) && BigInt(result) === value);
      return result;
    }),
  );
}

function wordMatrix(W: RootDatum, word: readonly number[]): Matrix {
  let result: Matrix = Array.from({ length: W.rank }, (_, i) =>
    Array.from({ length: W.rank }, (_, j) => Number(i === j)),
  );
  for (const i of word) {
    result = matrixProduct(result, W.reflectionMatrices[i]);
  }
  return result;
}

/** Compare every exact point, scalar-shift transport and full centralizer-torus matrix. */
export function verifyTorusIntersectionCase(
  api: FixtureAPI,
  c: TorusIntersectionCase,
  rootOrder?: readonly number[],
): Intersection {
  const input = torusIntersectionInput(api, c, rootOrder);
  const { W, splitting, selected, torus } = input;
  const result = api.semisimpleTorusIntersection(splitting, torus, selected);
  assert.equal(result.semisimple, splitting);
  assert.equal(result.semisimpleClass, selected);
  assert.equal(result.torus, torus);
  assert.equal(result.fieldSize, BigInt(c.fieldSize));
  assert.equal(result.torusOrder, BigInt(c.torusOrder));
  assert.deepEqual(
    result.points.map((point) => point.point.toJSON()),
    c.points.map((point) => point.coordinates),
  );
  const form = formFor(c.constructor);
  for (const [index, point] of result.points.entries()) {
    const expected = c.points[index];
    assert.equal(point.index, index);
    assert.equal(point.label, JSON.stringify(point.point.toJSON()));
    assert.equal(point.point.W, W);
    assert(point.point.pullback(torus.F).pow(result.fieldSize).equals(point.point));
    assert(point.point.act(point.geometricTransporter).equals(splitting.element));
    assert.equal(
      new Set(point.transports.map((t) => t.componentIndex)).size,
      point.transports.length,
    );
    assert.equal(
      new Set(point.transports.map((t) => JSON.stringify(t.weylMatrix))).size,
      point.transports.length,
    );
    assert.equal(BigInt(point.transports.length), selected.componentCentralizerOrder);
    const actual = point.transports.map((transport) => {
      assert.equal(
        transport.component,
        splitting.centralizer.componentRepresentatives[transport.componentIndex],
      );
      assert(point.point.act(transport.weylWord).equals(splitting.element));
      const U = wordMatrix(W, transport.weylWord);
      assert.deepEqual(transport.weylMatrix, U);
      const B = matrixProduct(
        matrixProduct(U, torus.F),
        wordMatrix(W, [...transport.weylWord].reverse()),
      );
      const C = transport.centralizerTorus;
      assert.equal(C.parent, selected.connectedFrobenius);
      assert.equal(C.parent.W, splitting.centralizer.connected);
      assert.equal(C.W.rank, W.rank);
      assert.equal(C.W.semisimpleRank, 0);
      assert.deepEqual(C.F, B);
      assert.deepEqual(C.inputF, B);
      assert.deepEqual(
        matrixProduct(wordMatrix(C.parent.W, transport.relativeWord), C.parent.F),
        B,
      );
      assert(splitting.element.pullback(B).pow(result.fieldSize).equals(splitting.element));
      const permutation = naturalWord(
        c.dimension,
        transport.weylWord.map((i) => input.rootOrder[i]),
      );
      assert.deepEqual(U, naturalCharacterMatrix(form, { sign: 1, permutation }));
      const naturalB = {
        sign: actionFor(c.torus).sign,
        permutation: conjugateNatural(permutation, c.torus.permutation),
      };
      assert.deepEqual(B, naturalCharacterMatrix(form, naturalB));
      return {
        shift: naturalShift(permutation, expected.linearLift, c.eigenvalues),
        ...canonicalNaturalAction(c.eigenvalues, naturalB),
      };
    });
    const key = (value: {
      readonly shift: string;
      readonly sign: number;
      readonly permutation: readonly number[];
    }): string => JSON.stringify(value);
    assert.deepEqual(
      actual.map(key).sort(),
      expected.transports.map(key).sort(),
      c.name + ': every labeled component transport and connected-torus form',
    );
  }
  return result;
}

/** Exercise the committed independent oracle through source or installed public exports. */
export function verifyTorusIntersectionFixtures(api: FixtureAPI): void {
  const fixture = torusIntersectionFixture();
  assert.equal(fixture.source.kind, 'independent-finite-torus-permutations');
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.cases.length, 30);
  assert.equal(
    fixture.cases.reduce((sum, c) => sum + c.points.length, 0),
    31,
  );
  assert.equal(
    fixture.cases.reduce(
      (sum, c) => sum + c.points.reduce((count, p) => count + p.transports.length, 0),
      0,
    ),
    47,
  );
  for (const c of fixture.cases) {
    verifyTorusIntersectionCase(api, c);
  }
}
