import { it } from 'vitest';
import * as api from '../src/index.js';
import { enomotoUnipotentRows } from './fixtures/EnomotoSp4.ts';
import { verifyEnomotoQuartic, verifyEnomotoUnipotent } from './fixtures/verify-enomoto-sp4.ts';

for (const word of [
  [0, 1],
  [1, 0],
]) {
  it('matches the four formal Enomoto chi5(k) / B5(i) terms at ' + word.join(','), () => {
    verifyEnomotoQuartic(api, word);
  });

  for (const row of enomotoUnipotentRows) {
    it(
      'matches the literal Enomoto chi5(k) / ' +
        row.sourceClass +
        ' polynomial at ' +
        word.join(','),
      () => {
        verifyEnomotoUnipotent(api, word, row);
      },
    );
  }
}
