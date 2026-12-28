// Restricted arithmetic reader for the pinned Geck F4 generator formulas.
// MIT Chevie.jl tbl/weylf4.jl, (C) 1994–2012 The Chevie Team.
import assert from 'node:assert/strict';
import { MultivariateLaurentPolynomial as P } from '../../dist/algebra/MultivariateLaurentPolynomial.js';
import { heckeLiteral, checkedHeckeSources } from './HeckeLiteralSource.ts';

export type MatrixTerm = readonly [coefficient: number, u: number, v: number];
export type MatrixBlock = readonly [terms: readonly MatrixTerm[], positions: readonly number[]];
export interface SourceMatrixModel {
  readonly dimension: number;
  readonly blocks: readonly MatrixBlock[];
}

/** Evaluate the source's arithmetic grammar over exact rational Laurent polynomials.
 * No executable Julia expressions, function calls or general identifiers are accepted. */
class Expression {
  readonly tokens: readonly string[];
  index = 0;

  constructor(source: string) {
    this.tokens = source.match(/\d+|[uUvV]|\/\/|[+*^()/\-]/g) ?? [];
    assert.equal(this.tokens.join(''), source.replace(/\s/g, ''), source);
  }

  sum(): P {
    let result = this.product();
    while (this.tokens[this.index] === '+' || this.tokens[this.index] === '-') {
      const sign = this.tokens[this.index++];
      const next = this.product();
      if (sign === '+') {
        result = result.add(next);
      } else {
        result = result.sub(next);
      }
    }
    return result;
  }

  product(): P {
    let result = this.unary();
    for (;;) {
      const token = this.tokens[this.index];
      if (token === '*' || token === '//') {
        this.index++;
        let next = this.unary();
        if (token === '//') {
          next = next.pow(-1);
        }
        result = result.mul(next);
      } else if (token !== undefined && /^(?:\d+|[uUvV]|\()$/.test(token)) {
        result = result.mul(this.unary());
      } else {
        return result;
      }
    }
  }

  unary(): P {
    const token = this.tokens[this.index++];
    if (token === '-') {
      return this.unary().neg();
    }
    if (token === '+') {
      return this.unary();
    }
    let result: P;
    if (token === '(') {
      result = this.sum();
      assert.equal(this.tokens[this.index++], ')');
    } else if (token !== undefined && /^[uUvV]$/.test(token)) {
      result = P.variable(token.toLowerCase());
    } else {
      assert(token !== undefined && /^\d+$/.test(token));
      result = P.of(BigInt(token));
    }
    if (this.tokens[this.index] === '^') {
      this.index++;
      let sign = 1;
      if (this.tokens[this.index] === '-') {
        sign = -1;
        this.index++;
      }
      const n = this.tokens[this.index++];
      assert(n !== undefined && /^\d+$/.test(n));
      result = result.pow(sign * Number(n));
    }
    return result;
  }
}

function terms(source: string): readonly MatrixTerm[] {
  const expression = new Expression(source);
  const p = expression.sum();
  assert.equal(expression.index, expression.tokens.length, source);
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

function dense(literal: string, dimension: number): SourceMatrixModel {
  const positions = new Map<string, { terms: readonly MatrixTerm[]; positions: number[] }>();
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
        const polynomial = terms(value);
        if (polynomial.length === 0) {
          continue;
        }
        const key = JSON.stringify(polynomial);
        let block = positions.get(key);
        if (block === undefined) {
          block = { terms: polynomial, positions: [] };
          positions.set(key, block);
        }
        block.positions.push(s + 4 * i + 4 * dimension * j);
      }
    }
  }
  return { dimension, blocks: [...positions.values()].map((b) => [b.terms, b.positions]) };
}

function compressed(literal: string, dimension: number): SourceMatrixModel {
  const blocks: MatrixBlock[] = [];
  const remaining = literal.replace(
    /\(\s*([^,]+),\s*\[([\d,\s]+)\]\s*\)/g,
    (_all: string, polynomial: string, indices: string) => {
      const positions = indices.split(',').map((n) => Number(n.trim()) - 1);
      assert(positions.every((n) => Number.isSafeInteger(n) && n >= 0 && n < 4 * dimension ** 2));
      blocks.push([terms(polynomial), positions]);
      return '';
    },
  );
  assert(/^[\s\[\],]*$/.test(remaining), remaining);
  const seen = new Set<number>();
  for (const [, positions] of blocks) {
    for (const i of positions) {
      assert(!seen.has(i));
      seen.add(i);
    }
  }
  assert(blocks.length > 0);
  return { dimension, blocks };
}

/** Read exactly the nine normalized models used for all 25 native F4 rows. */
export async function f4MatrixSource(checkout: string): Promise<readonly SourceMatrixModel[]> {
  const [file] = await checkedHeckeSources(checkout, [
    ['src/tbl/weylf4.jl', 'b50e88d9dafea5456365afeb17d9ea2b7b5b533f06d38cbea1148d42926a62ad'],
    ['src/tbl/util.jl', '9f0658c159ba60df52564f8c126633c0d35dcebf1e35de00090cfb202dd05256'],
  ]);
  const source = file.slice(file.indexOf('chevieset(:F4, :HeckeRepresentation,'));
  const definitions = [
    ['f1(u,v)=', 1, false],
    ['f2(u,v)=', 2, false],
    ['elseif i==9', 4, false],
    ['f10(u,v)=expandrep', 9, true],
    ['f14(u,v)=', 6, false],
    ['elseif i==16 expandrep', 12, true],
    ['f20(u,v)=', 4, false],
    ['f21(u,v)=expandrep', 8, true],
    ['elseif i==25 expandrep', 16, true],
  ] as const;
  return definitions.map(([marker, degree, sparse]) => {
    const literal = heckeLiteral(source, marker);
    if (sparse) {
      return compressed(literal, degree);
    }
    return dense(literal, degree);
  });
}
