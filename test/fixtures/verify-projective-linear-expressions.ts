import assert from 'node:assert/strict';
import type { EigenvalueExpression } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { canonicalPolynomial } from './canonical.ts';

function variable(name: string, degree: number = 1): EigenvalueExpression {
  return { kind: 'eigenvalue', name, degree };
}

function quotient(left: EigenvalueExpression, right: EigenvalueExpression): EigenvalueExpression {
  return { kind: 'product', factors: [left, { kind: 'power', value: right, exponent: -1 }] };
}

// Independent monomial normal form for comparing exact character arguments.
// Frobenius and norm nodes remain atoms; only products and integer powers combine.
function monomial(expression: EigenvalueExpression): string {
  let sign = 1;
  const powers = new Map<string, number>();
  const visit = (value: EigenvalueExpression, exponent: number): void => {
    if (value.kind === 'constant') {
      if (value.value === -1 && exponent % 2 !== 0) {
        sign = -sign;
      }
    } else if (value.kind === 'power') {
      visit(value.value, exponent * value.exponent);
    } else if (value.kind === 'product') {
      for (const factor of value.factors) {
        visit(factor, exponent);
      }
    } else {
      const atom = JSON.stringify(value);
      powers.set(atom, (powers.get(atom) ?? 0) + exponent);
    }
  };
  visit(expression, 1);
  return JSON.stringify([sign, [...powers].filter(([, p]) => p !== 0).sort()]);
}

export function formalArgumentsKey(argument: readonly EigenvalueExpression[]): string {
  return argument.map(monomial).join('|');
}

/** Adjacent eigenvalue ratios are the original simple-root coordinates of native PGL. */
export function verifyProjectiveMixedFormula(api: FixtureAPI): void {
  const G = api.rootdatum('pgl', 4);
  const catalog = api.projectiveLinearClassTypes(G, { scope: 'all' });
  const profile = {
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [1, 1] },
    ],
    scalarOrder: 1,
  };
  const f = catalog.expression([0], profile);
  const one: EigenvalueExpression = { kind: 'constant', value: 1 };
  // Catalog order puts (1,1) before (2); x2 is the regular block.
  assert.deepEqual(
    f.parameter.primary.map((p) => p.partition),
    [[1, 1], [2]],
  );
  const a = variable('x2');
  const b = variable('x1');
  assert.equal(f.group, G);
  assert.equal(f.coset, catalog.coset);
  assert.equal(f.torus.parent, catalog.coset);
  assert.deepEqual(f.coordinateWeights, [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]);
  assert.deepEqual(f.weightFrame, catalog.weightFrame);
  assert.equal(f.classInfo.profile.scalarOrder, 1);
  assert.equal(f.scalarCondition.order, 1);
  assert(f.classExists(3));
  assert(!f.classExists(2));
  assert.equal(f.terms.length, 2);
  const observed = new Map(
    f.terms.map((term) => [
      formalArgumentsKey(term.theta.argument),
      canonicalPolynomial(term.coefficient),
    ]),
  );
  assert.deepEqual(observed.get(formalArgumentsKey([one, quotient(a, b), one])), [
    [0, '1', '0'],
    [1, '1', '0'],
  ]);
  assert.deepEqual(observed.get(formalArgumentsKey([one, quotient(b, a), one])), [
    [0, '1', '0'],
    [1, '-1', '0'],
  ]);
  const direct = api.deligneLusztigExpression(G, [0], f.classInfo.parameter);
  assert.deepEqual(direct.terms, f.terms);

  // At opposite eigenvalues the two distinct GL points project to the same
  // PGL point. Their unequal Green contributions add, with no scalar average.
  const marked = {
    ...f.parameter,
    primary: f.parameter.primary.map((p, i) => {
      let element = api.symbolicConstant(1);
      if (i === 1) {
        element = api.symbolicConstant(-1);
      }
      return { ...p, element };
    }),
    conditions: [],
  };
  const combined = api.deligneLusztigExpression(G, [0], marked);
  assert.equal(combined.terms.length, 1);
  assert.deepEqual(combined.terms[0].theta.argument, [one, { kind: 'constant', value: -1 }, one]);
  assert.deepEqual(canonicalPolynomial(combined.terms[0].coefficient), [[0, '2', '0']]);
  assert.equal(combined.specialize({ fieldSize: 3, eigenvalues: {} }).value.toString(), '2');
  assert.equal(
    combined.specialize({ fieldSize: 3, eigenvalues: {}, character: [0, 1, 0] }).value.toString(),
    '-2',
  );

  const equal = catalog.classInfo({
    primary: [
      { degree: 1, partition: [2] },
      { degree: 1, partition: [2] },
    ],
    scalarOrder: 2,
  });
  const symmetric = api.deligneLusztigExpression(G, [0, 2], {
    ...marked,
    primary: marked.primary.map((p) => ({ ...p, partition: [2] })),
    scalarOrder: 2,
  });
  assert.equal(symmetric.terms.length, 1);
  assert.deepEqual(canonicalPolynomial(symmetric.terms[0].coefficient), [[0, '2', '0']]);
  const at = { fieldSize: 3, eigenvalues: { x1: 0, x2: new api.Rational(1, 2) } };
  assert.equal(
    symmetric.specialize({ fieldSize: 3, eigenvalues: {} }).rationalKey,
    equal.rationalRepresentative(at).rationalKey,
  );
  assert.throws(
    () => symmetric.specialize({ fieldSize: 4, eigenvalues: {} }),
    /characteristic|scalar/,
  );
}

/** A GL2(q^2) block retains its independent Frobenius phases in all twelve arguments. */
export function verifyProjectiveReturnFormula(api: FixtureAPI): void {
  const G = api.rootdatum('pgl', 6);
  const catalog = api.projectiveLinearClassTypes(G, { scope: 'all' });
  const profile = {
    primary: [
      { degree: 1, partition: [1, 1] },
      { degree: 2, partition: [2] },
    ],
    scalarOrder: 1,
  };
  const f = catalog.expression([0, 2, 4], profile);
  const a = variable('x1');
  const b = variable('x2', 2);
  const fq: EigenvalueExpression = { kind: 'frobenius', value: b, power: 1 };
  const expected = new Set<string>();
  for (let slot = 0; slot < 3; slot++) {
    for (const left of [
      [b, fq],
      [fq, b],
    ]) {
      for (const right of [
        [b, fq],
        [fq, b],
      ]) {
        const blocks = [left, right];
        blocks.splice(slot, 0, [a, a]);
        const point = blocks.flat();
        expected.add(
          formalArgumentsKey(point.slice(0, -1).map((x, i) => quotient(x, point[i + 1]))),
        );
      }
    }
  }
  assert.equal(f.terms.length, 12);
  assert.deepEqual(new Set(f.terms.map((t) => formalArgumentsKey(t.theta.argument))), expected);
  for (const term of f.terms) {
    assert.deepEqual(canonicalPolynomial(term.coefficient), [
      [0, '1', '0'],
      [1, '-1', '0'],
    ]);
  }

  // Lift the PGL root-lattice character to GL, whose restriction to every
  // scalar matrix is trivial. The exponent on a quadratic cycle is c0+q*c1.
  const character = [1, 2, 0, -1, 1];
  const natural = [1, 1, -2, -1, 2, -1];
  const gl = api.deligneLusztigExpression(
    api.rootdatum('gl', 6),
    [0, 2, 4],
    [
      { eigenvalue: 'x1', degree: 1, partition: [1, 1] },
      { eigenvalue: 'x2', degree: 2, partition: [2] },
    ],
  );
  for (const q of [3, 5]) {
    const eigenvalues = { x1: 0, x2: new api.Rational(1, q * q - 1) };
    const value = f.specialize({ fieldSize: q, eigenvalues, character });
    const reference = gl.specialize({
      fieldSize: q,
      eigenvalues,
      character: [0, 2, 4].map((i) => natural[i] + q * natural[i + 1]),
    });
    assert(value.value.equals(reference.value));
    const shifted = f.specialize({
      fieldSize: q,
      character,
      eigenvalues: {
        x1: new api.Rational(1, q - 1),
        x2: new api.Rational(1, q * q - 1).add(new api.Rational(1, q - 1)),
      },
    });
    assert(value.value.equals(shifted.value));
    assert.equal(value.rationalKey, shifted.rationalKey);
  }
}

/** Rational involution labels, absent scalar strata, torus misses and theta cancellation stay distinct. */
export function verifyProjectiveFormulaLabels(api: FixtureAPI): void {
  const G = api.rootdatum('pgl', 2);
  const catalog = api.projectiveLinearClassTypes(G);
  const split = {
    primary: [
      { degree: 1, partition: [1] },
      { degree: 1, partition: [1] },
    ],
    scalarOrder: 2,
  };
  const nonsplit = { primary: [{ degree: 2, partition: [1] }], scalarOrder: 2 };
  const atSplit = { fieldSize: 3, eigenvalues: { x1: 0, x2: new api.Rational(1, 2) } };
  const atNonsplit = { fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 4) } };
  for (const word of [[], [0]]) {
    const left = catalog.expression(word, split).specialize(atSplit);
    const right = catalog.expression(word, nonsplit).specialize(atNonsplit);
    assert.notEqual(left.rationalKey, right.rationalKey);
    let expected = ['2', '0'];
    if (word.length !== 0) {
      expected = ['0', '2'];
    }
    assert.deepEqual([left.value.toString(), right.value.toString()], expected);
  }
  const generic = catalog.expression([], { ...split, scalarOrder: 1 });
  assert(generic.classExists(5));
  assert(!generic.classExists(3));
  const cancelled = generic.specialize({
    fieldSize: 5,
    eigenvalues: { x1: 0, x2: new api.Rational(1, 4) },
    character: [1],
  });
  assert.equal(cancelled.terms.length, 2);
  assert.equal(cancelled.value.toString(), '0');
  const missed = catalog.expression([], { ...nonsplit, scalarOrder: 1 });
  assert(missed.classExists(3));
  assert.equal(missed.terms.length, 0);
  assert.equal(
    missed
      .specialize({
        fieldSize: 3,
        eigenvalues: { x1: new api.Rational(1, 8) },
      })
      .value.toString(),
    '0',
  );
  assert.throws(() => missed.specialize(atNonsplit), /scalar/);
  assert.throws(() => generic.specialize(atSplit), /scalar/);
}
