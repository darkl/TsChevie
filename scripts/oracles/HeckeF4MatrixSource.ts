// Restricted arithmetic reader for the pinned Geck F4 generator formulas.
// MIT Chevie.jl tbl/weylf4.jl, (C) 1994–2012 The Chevie Team.
import assert from 'node:assert/strict';
import { MultivariateLaurentPolynomial as P } from '../../dist/algebra/MultivariateLaurentPolynomial.js';
import { heckeSourcePolynomial } from './HeckeSourceExpression.ts';
import { heckeLiteral, checkedHeckeSources } from './HeckeLiteralSource.ts';

export type MatrixTerm = readonly [coefficient: number, u: number, v: number];
export type MatrixBlock = readonly [terms: readonly MatrixTerm[], positions: readonly number[]];
export interface SourceMatrixModel {
  readonly dimension: number;
  readonly blocks: readonly MatrixBlock[];
}

function terms(p: P): readonly MatrixTerm[] {
  return p.terms.map(({ coefficient, powers }) => {
    const c = Number(coefficient.toBigInt());
    assert(Number.isSafeInteger(c));
    return [
      c,
      powers.find(([s]) => s === 'u')?.[1] ?? 0,
      powers.find(([s]) => s === 'v')?.[1] ?? 0,
    ];
  });
}

/** Regroup equal coefficients, preserving the source's generator-fastest positions. */
function collect(dimension: number, entries: ReadonlyMap<number, P>): SourceMatrixModel {
  const positions = new Map<string, { terms: readonly MatrixTerm[]; positions: number[] }>();
  for (const [position, value] of entries) {
    if (value.isZero) {
      continue;
    }
    const polynomial = terms(value);
    const key = JSON.stringify(polynomial);
    let block = positions.get(key);
    if (block === undefined) {
      block = { terms: polynomial, positions: [] };
      positions.set(key, block);
    }
    block.positions.push(position);
  }
  return { dimension, blocks: [...positions.values()].map((b) => [b.terms, b.positions]) };
}

function dense(literal: string, dimension: number): Map<number, P> {
  const positions = new Map<number, P>();
  const matrices = [...literal.matchAll(/\[([^\[\]]+)\]/g)];
  assert.equal(matrices.length, 4);
  for (const [s, matrix] of matrices.entries()) {
    const rows = matrix[1]
      .split(';')
      .map((row) => row.trim())
      .filter((row) => row.length !== 0);
    assert.equal(rows.length, dimension);
    for (const [i, row] of rows.entries()) {
      const entries = row.split(/\s+/);
      assert.equal(entries.length, dimension);
      for (const [j, value] of entries.entries()) {
        positions.set(s + 4 * i + 4 * dimension * j, heckeSourcePolynomial(value, ['u', 'v']));
      }
    }
  }
  return positions;
}

function compressed(literal: string, dimension: number): Map<number, P> {
  const entries = new Map<number, P>();
  const remaining = literal.replace(
    /\(\s*([^,]+),\s*\[([\d,\s]+)\]\s*\)/g,
    (_all: string, polynomial: string, indices: string) => {
      const positions = indices.split(',').map((n) => Number(n.trim()) - 1);
      assert(positions.every((n) => Number.isSafeInteger(n) && n >= 0 && n < 4 * dimension ** 2));
      const value = heckeSourcePolynomial(polynomial, ['u', 'v']);
      for (const position of positions) {
        assert(!entries.has(position));
        entries.set(position, value);
      }
      return '';
    },
  );
  assert(/^[\s\[\],]*$/.test(remaining), remaining);
  assert(entries.size > 0);
  return entries;
}

type BasisShear = readonly [
  column: number,
  additions: readonly (readonly [coordinate: number, coefficient: P])[],
];

/** Change e_j to e_j + x with x_j = 0 before the native substitutions.
 * Right multiplication adds Mx to column j. Left multiplication by the
 * inverse subtracts x times the updated row j, including the cross term. */
function shear(entries: Map<number, P>, n: number, [j, x]: BasisShear): void {
  assert(j >= 0 && j < n);
  assert(x.every(([r]) => r !== j && r >= 0 && r < n));
  const zero = P.of(0);
  function add(target: number, source: number, scale: P): void {
    const value = entries.get(source);
    if (value !== undefined) {
      entries.set(target, (entries.get(target) ?? zero).add(scale.mul(value)));
    }
  }
  for (let s = 0; s < 4; s++) {
    const position = (row: number, column: number): number => s + 4 * (row + n * column);
    for (const [r, c] of x) {
      for (let i = 0; i < n; i++) {
        add(position(i, j), position(i, r), c);
      }
    }
    for (const [r, c] of x) {
      const inverse = c.neg();
      for (let i = 0; i < n; i++) {
        add(position(r, i), position(j, i), inverse);
      }
    }
  }
}

/** Read nine normalized models. The two changes of basis in the F4 guide
 * let diagonal scaling clear all remaining poles for all 25 native rows. */
export async function f4MatrixSource(checkout: string): Promise<readonly SourceMatrixModel[]> {
  const [file] = await checkedHeckeSources(checkout, [
    ['src/tbl/weylf4.jl', 'b50e88d9dafea5456365afeb17d9ea2b7b5b533f06d38cbea1148d42926a62ad'],
    ['src/tbl/util.jl', '9f0658c159ba60df52564f8c126633c0d35dcebf1e35de00090cfb202dd05256'],
  ]);
  const source = file.slice(file.indexOf('chevieset(:F4, :HeckeRepresentation,'));
  const u = P.variable('u');
  const definitions = [
    ['f1(u,v)=', 1, dense],
    ['f2(u,v)=', 2, dense],
    ['elseif i==9', 4, dense],
    ['f10(u,v)=expandrep', 9, compressed],
    ['f14(u,v)=', 6, dense],
    [
      'elseif i==16 expandrep',
      12,
      compressed,
      [
        3,
        [
          [5, P.of(1)],
          [8, u.pow(-1)],
          [9, P.of(1)],
        ],
      ],
    ],
    ['f20(u,v)=', 4, dense],
    ['f21(u,v)=expandrep', 8, compressed, [6, [[7, u.pow(-2)]]]],
    ['elseif i==25 expandrep', 16, compressed],
  ] as const;
  return definitions.map(([marker, degree, parse, change]) => {
    const entries = parse(heckeLiteral(source, marker), degree);
    if (change !== undefined) {
      shear(entries, degree, change);
    }
    return collect(degree, entries);
  });
}
