import assert from 'node:assert/strict';
import type { HeckeNormalization, KazhdanLusztigCellSide } from '../../src/hecke/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type CellsOracleCase = OracleFixtureMap['hecke-cells.json']['cases'][number];
type OraclePolynomial = CellsOracleCase['parameters'][number][number];

export function verifyCellsInventory(f: OracleFixtureMap['hecke-cells.json']): void {
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.coefficientSchema, 'chevie-exact-multivariate-laurent-v1');
  assert.deepEqual(
    f.sourceFiles.map((p) => p.path),
    ['src/KL.jl', 'src/HeckeAlgebras.jl', 'src/tbl/weyla.jl', 'src/tbl/weylg2.jl'],
  );
  assert(f.sourceFiles.every((p) => /^[0-9a-f]{64}$/.test(p.sha256)));
  assert.deepEqual(
    f.cases.map((c) => c.name),
    [
      'A1-equal',
      'A2-equal',
      'A3-equal',
      'B2-equal',
      'B2-one-two',
      'B2-two-one',
      'B2-one-three',
      'G2-equal',
      'G2-one-two',
      'G2-two-one',
      'G2-one-three',
      'G2-three-one',
      'B3-equal',
      'B3-one-two',
      'B3-two-one',
    ],
  );
  assert.equal(
    f.cases.reduce((n, c) => n + c.basisWords.length, 0),
    268,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + 2 * c.rank * c.basisWords.length, 0),
    1404,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + 2 * c.rank * c.basisWords.length ** 2, 0),
    48984,
  );
  assert.equal(
    f.cases.reduce((n, c) => n + 3 * c.basisWords.length ** 2, 0),
    25512,
  );
  for (const c of f.cases) {
    if (c.weights.every((a) => a === c.weights[0])) {
      assert.deepEqual(c.nativeLeftCells, c.leftCells, c.name + ' native left_cells');
    } else {
      assert.deepEqual(c.nativeLeftCells, [], c.name + ' native weighted API scope');
    }
  }
}

/** Compare native products and complete preorders in either realization of the same C-prime basis. */
export function verifyCellsCase(
  api: FixtureAPI,
  c: CellsOracleCase,
  normalization: HeckeNormalization,
): void {
  const polynomial = (
    terms: OraclePolynomial,
  ): InstanceType<FixtureAPI['MultivariateLaurentPolynomial']> =>
    new api.MultivariateLaurentPolynomial(
      terms.map(([powers, coefficient]) => {
        const [n, d = '1'] = coefficient.split('/');
        return {
          powers: [[c.variable, powers[0]]],
          coefficient: new api.Rational(BigInt(n), BigInt(d)),
        };
      }),
    );
  const v = api.MultivariateLaurentPolynomial.variable(c.variable);
  const parameters = c.weights.map((a, i) => {
    if (normalization === 'normalized') {
      return [v.pow(a), v.pow(-a).neg()] as const;
    }
    return [polynomial(c.parameters[i][0]), polynomial(c.parameters[i][1])] as const;
  });
  const W = new api.Coxeter(c.cartan);
  const basis = new api.KazhdanLusztigBasis(new api.HeckeAlgebra(W, parameters), c.weights, {
    normalization,
    variable: c.variable,
  });
  const cells = new api.KazhdanLusztigCells(basis);
  const sourceIndices = new Map(c.basisWords.map((w, i) => [W.wordtoperm(w).join(','), i]));
  const position = (word: readonly number[]): number => {
    const index = sourceIndices.get(W.wordtoperm(word).join(','));
    assert(index !== undefined, 'Unknown group word in cell output');
    return index;
  };
  assert.equal(cells.basis, basis);
  assert.equal(cells.words.length, W.order);
  assert.equal(new Set(cells.words.map(position)).size, W.order);
  assert(
    Object.isFrozen(cells) && Object.isFrozen(cells.words) && cells.words.every(Object.isFrozen),
  );

  const products = { left: c.leftActions, right: c.rightActions };
  for (const side of ['left', 'right'] as const) {
    assert.equal(products[side].length, W.order);
    for (const [y, word] of c.basisWords.entries()) {
      assert.equal(products[side][y].length, c.rank);
      for (let s = 0; s < c.rank; s++) {
        const actual = cells.action(side, s, word);
        const expected = new Map(products[side][y][s]);
        assert.equal(actual.length, expected.size, c.name + ' action support');
        const entries = new Map(
          actual.map((term) => [position(term.word), term.coefficient.toCanonical([c.variable])]),
        );
        assert.equal(entries.size, actual.length);
        for (let x = 0; x < c.basisWords.length; x++) {
          assert.deepEqual(
            entries.get(x) ?? [],
            expected.get(x) ?? [],
            `${c.name} ${normalization} ${side} action (${y},${s}) at ${x}`,
          );
        }
        assert(
          Object.isFrozen(actual) &&
            actual.every((term) => Object.isFrozen(term) && Object.isFrozen(term.word)),
        );
        assert(
          actual.every((term) => basis.barCoefficient(term.coefficient).equals(term.coefficient)),
          'C-prime action coefficients must be bar invariant',
        );
      }
    }
  }

  // Recover the within-cell C-prime block from the public quotient matrices.
  // The reference columns are native Chevie.jl products, with an independent
  // group enumeration and a sparse support including strict lower cells.
  for (const cell of cells.leftCells) {
    const representation = cells.leftCellRepresentation(cell[0]);
    assert.equal(representation.cell, cell);
    const indices = cell.map(position);
    for (const [s, matrix] of representation.generators.entries()) {
      const shift = basis.algebra.parameters[s][1];
      const scale = v.pow(normalization === 'standard' ? -c.weights[s] : 0);
      for (const [j, source] of indices.entries()) {
        const expected = new Map(c.leftActions[source][s]);
        for (const [i, target] of indices.entries()) {
          let entry = matrix[i][j];
          if (i === j) {
            entry = entry.sub(shift);
          }
          assert.deepEqual(
            entry.mul(scale).toCanonical([c.variable]),
            expected.get(target) ?? [],
            `${c.name} ${normalization} left quotient (${source},${s}) at ${target}`,
          );
        }
      }
    }
  }

  const partitions = { left: c.leftCells, right: c.rightCells, 'two-sided': c.twoSidedCells };
  const relations = {
    left: c.leftPreorder,
    right: c.rightPreorder,
    'two-sided': c.twoSidedPreorder,
  };
  const actualPartitions = {
    left: cells.leftCells,
    right: cells.rightCells,
    'two-sided': cells.twoSidedCells,
  };
  const normalizedPartition = (parts: readonly (readonly (readonly number[])[])[]): number[][] =>
    parts.map((part) => part.map(position).sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
  const sides: readonly KazhdanLusztigCellSide[] = ['left', 'right', 'two-sided'];
  for (const side of sides) {
    assert.deepEqual(
      normalizedPartition(actualPartitions[side]),
      partitions[side],
      c.name + ' ' + side + ' cells',
    );
    const quotient = cells.cellPreorder(side);
    assert.equal(quotient.length, actualPartitions[side].length);
    assert(Object.isFrozen(quotient) && quotient.every(Object.isFrozen));
    for (const [i, lower] of actualPartitions[side].entries()) {
      assert.equal(quotient[i].length, actualPartitions[side].length);
      for (const [j, upper] of actualPartitions[side].entries()) {
        assert.equal(quotient[i][j], relations[side][position(lower[0])][position(upper[0])]);
        if (i !== j) {
          assert(!(quotient[i][j] && quotient[j][i]), 'Cell quotient must be antisymmetric');
        }
      }
    }
    const matrix = cells.preorder(side);
    assert.equal(matrix.length, W.order);
    assert(Object.isFrozen(matrix) && matrix.every(Object.isFrozen));
    for (const [i, lower] of cells.words.entries()) {
      assert.equal(matrix[i].length, W.order);
      const x = position(lower);
      for (const [j, upper] of cells.words.entries()) {
        const y = position(upper);
        assert.equal(matrix[i][j], relations[side][x][y], c.name + ' preorder matrix');
        assert.equal(
          cells.precedes(side, lower, upper),
          relations[side][x][y],
          c.name + ' word preorder',
        );
      }
      const expected = partitions[side].find((part) => part.includes(x));
      assert(expected !== undefined);
      assert.deepEqual(
        cells
          .cell(side, lower)
          .map(position)
          .sort((a, b) => a - b),
        expected,
      );
    }
  }
  for (const [i, x] of c.basisWords.entries()) {
    assert.equal(position([...x].reverse()), c.inverseIndices[i]);
    for (const [j, y] of c.basisWords.entries()) {
      assert.equal(
        cells.precedes('left', x, y),
        cells.precedes(
          'right',
          c.basisWords[c.inverseIndices[i]],
          c.basisWords[c.inverseIndices[j]],
        ),
        c.name + ' inversion symmetry',
      );
    }
  }
}

export function verifyCellsFixtures(api: FixtureAPI): void {
  const f = readFixture('hecke-cells.json', new URL('./oracles/hecke-cells.json', import.meta.url));
  verifyCellsInventory(f);
  for (const c of f.cases) {
    for (const normalization of ['standard', 'normalized'] as const) {
      verifyCellsCase(api, c, normalization);
    }
  }
}
