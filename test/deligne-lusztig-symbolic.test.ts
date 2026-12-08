import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { symbolicGL2Cases } from './fixtures/deligne-lusztig-symbolic.ts';

for (const c of symbolicGL2Cases) {
  it(`q-free GL2 formula: ${c.name}`, () => {
    const expression = api.deligneLusztigExpression(api.rootdatum('gl', 2), c.word, c.parameter);
    expect(
      expression.terms.map((term) => ({
        coefficient: term.coefficient.toJSON(),
        argument: term.theta.argument,
      })),
    ).toEqual(c.terms);
    expect('fieldSize' in expression).toBe(false);
  });
}
