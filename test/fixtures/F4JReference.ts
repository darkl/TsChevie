// Independent checks in the original specialized basis. The expected leading
// values come from pinned weylf4.jl class lifts and Geck Table 1, not KL data.
import assert from 'node:assert/strict';
import { Rational, lcm } from '../../src/algebra/Rational.js';
import { rationalMultiply, type RationalMatrix } from '../../src/algebra/Matrix.js';
import type { Word } from '../../src/coxeter/Coxeter.js';
import {
  asymptoticCharacterTable,
  type AsymptoticHeckeAlgebra,
  type AsymptoticRepresentation,
} from '../../src/hecke/asymptotic/index.js';
import { f4NativeLabel } from './F4AsymptoticReference.ts';
import type { leadingCharacters } from './F4LusztigReference.ts';

type Term = readonly [index: number, coefficient: bigint];
type Action = readonly (readonly (readonly Term[])[])[];
/** P15 identifies left multiplication by phi_1(s) with I minus C'_s(1)
 * projected to the left cell. Read the original KL columns directly. */
function projected(J: AsymptoticHeckeAlgebra): Action {
  const C = J.cells;
  return C.basis.algebra.group.rank.map((s) =>
    C.words.map((w) =>
      C.action('left', s, w)
        .filter((t) => C.cellIndex('left', t.word) === C.cellIndex('left', w))
        .map((t) => [J.wordIndex(t.word), t.coefficient.evaluate({ v: 1 }).toBigInt()] as const),
    ),
  );
}
type Entry = readonly [row: number, column: number, value: Rational];
/** Reconstruct all matrices from their public sparse columns, using a
 * single common denominator for exact integer comparisons across words. */
function matrices(
  model: AsymptoticRepresentation,
  expected: readonly bigint[],
): readonly (readonly bigint[])[] {
  const n = model.dimension;
  let denominator = 1n;
  const entries = model.algebra.words.map((w, x) => {
    const terms: Entry[] = [];
    let trace = Rational.of(0);
    for (let j = 0; j < n; j++) {
      for (const { row, coefficient } of model.column(w, j)) {
        const c = coefficient.evaluate({});
        denominator = lcm(denominator, c.denominator);
        terms.push([row, j, c]);
        if (row === j) {
          trace = trace.add(c);
        }
      }
    }
    assert.equal(trace.toBigInt(), expected[x]);
    assert(model.trace(w).equals(trace));
    assert.equal(model.character.value(w), expected[x]);
    return terms;
  });
  return entries.map((terms) => {
    const scaled = Array<bigint>(n * n).fill(0n);
    for (const [i, j, c] of terms) {
      scaled[i * n + j] = c.mul(denominator).toBigInt();
    }
    return scaled;
  });
}

/** For every generator and every based vector check the complete matrix
 * equation M_s B_x = sum_z A_s[z,x] B_z. Together with the signed unit
 * these determine the module because phi_1 is onto. */
function checkAction(
  model: AsymptoticRepresentation,
  action: Action,
  basis: readonly (readonly bigint[])[],
): void {
  const { dimension: n, algebra: J, character } = model;
  assert(model.matrix(J.one).every((row, i) => row.every((c, j) => c.equals(Number(i === j)))));
  for (const [s, columns] of action.entries()) {
    const generator = model.hecke.generator(s).map((row) => row.map((p) => p.evaluate({ v: 1 })));
    const image = character.table.homomorphism.generatorImage(s);
    assert.deepEqual(
      model.matrix(image).map((row) => row.map((p) => p.evaluate({ v: 1 }))),
      generator,
    );
    const denominator = generator.flat().reduce((d, c) => lcm(d, c.denominator), 1n);
    // Clear denominators in (I-M_s)B_x = sum h'_(s,x,z)(1) B_z.
    const difference = generator.map((row, i) =>
      row.flatMap((c, j) => {
        const a = Rational.of(Number(i === j))
          .sub(c)
          .mul(denominator)
          .toBigInt();
        return a === 0n ? [] : [[j, a] as const];
      }),
    );
    for (const [x, terms] of columns.entries()) {
      const X = basis[x];
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          let left = 0n,
            right = 0n;
          for (const [k, c] of difference[i]) {
            left += c * X[k * n + j];
          }
          for (const [z, c] of terms) {
            right += c * basis[z][i * n + j];
          }
          if (left !== right * denominator) {
            assert.fail('F4 generator ' + s + ' on word ' + x + ' in row ' + character.index);
          }
        }
      }
    }
  }
}

/** Request an actual non-projection product where available. Use a separate
 * parent so that model construction must run with zero pair allowance. */
function checkProduct(
  model: AsymptoticRepresentation,
  ring: AsymptoticHeckeAlgebra,
  basis: readonly (readonly bigint[])[],
): void {
  const w = ring.words.find(
    (w, i) => basis[i].some((c) => c !== 0n) && ring.one.coefficient(w) === 0n,
  );
  if (w === undefined) {
    return;
  }
  const matrix = (x: Word): RationalMatrix =>
    model.matrix(x).map((row) => row.map((p) => p.evaluate({})));
  const inverse = [...w].reverse();
  const product = ring.structureConstants(w, inverse);
  const result = model.matrix(model.algebra.element(product));
  assert.deepEqual(
    rationalMultiply(matrix(w), matrix(inverse)),
    result.map((row) => row.map((p) => p.evaluate({}))),
  );
}

/** All native rows and all words, including off-diagonal terms and
 * repeated constituents of the same left cell. */
export async function checkF4Models(
  J: AsymptoticHeckeAlgebra,
  ring: AsymptoticHeckeAlgebra,
  leading: ReturnType<typeof leadingCharacters>,
): Promise<void> {
  const table = await asymptoticCharacterTable(J, { maximumElements: 1152 });
  const action = projected(J);
  const values = J.words.map((w) => leading(w).values);
  assert.equal(table.size, 25n);
  for (const row of table.rows()) {
    const i = Number(row.index);
    assert.equal(row.label, f4NativeLabel(i));
    assert.equal(row.specialization.index, row.index);
    const model = await table.representation(i);
    const data = matrices(
      model,
      values.map((v) => v[i]),
    );
    checkAction(model, action, data);
    checkProduct(model, ring, data);
    if (i === 24 && J.cells.basis.weights[2] === 1) {
      // Four distinct rank-two signed projections in the equal-weight model.
      assert.equal(J.one.terms.filter((t) => model.trace(t.word).equals(2)).length, 4);
    }
    if (i === 24 && J.cells.basis.weights[2] === 2) {
      assert(model.matrix([0, 2, 3, 2])[0][0].equals(new Rational(1, 3)));
    }
  }
}
