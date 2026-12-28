// Restricted arithmetic reader for pinned MIT Chevie.jl literal formulas.
import assert from 'node:assert/strict';
import { MultivariateLaurentPolynomial as P } from '../../dist/algebra/MultivariateLaurentPolynomial.js';

/** Arithmetic only: no Julia calls, indexing, or unlisted identifiers. */
class Expression {
  readonly tokens: readonly string[];
  readonly variables: ReadonlySet<string>;
  index = 0;

  constructor(source: string, variables: readonly string[]) {
    assert(variables.every((v) => /^[a-z]$/.test(v)));
    this.variables = new Set(variables);
    this.tokens = source.match(/\d+|[a-zA-Z]|\/\/|[+*^()/\-]/g) ?? [];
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
      } else if (token !== undefined && /^(?:\d+|[a-zA-Z]|\()$/.test(token)) {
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
    } else if (token !== undefined && /^[a-zA-Z]$/.test(token)) {
      assert(this.variables.has(token.toLowerCase()), token);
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
/** Read an entire exact expression in explicitly allowed one-letter variables. */
export function heckeSourcePolynomial(source: string, variables: readonly string[]): P {
  const expression = new Expression(source, variables);
  const value = expression.sum();
  assert.equal(expression.index, expression.tokens.length, source);
  return value;
}
