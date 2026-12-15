import { configDefaults, defineConfig } from 'vitest/config';
import full from './vitest.config.ts';

// Full provider sweeps remain in npm test and check:full. The fast path uses
// their same exact oracle helpers on the representative manifest instead.
export default defineConfig({
  ...full,
  test: {
    ...full.test,
    exclude: [
      ...configDefaults.exclude,
      'test/oracle-fixtures.test.ts',
      'test/icc-d.test.ts',
      'test/icc-twisted-d.test.ts',
      'test/d-eight-values.test.ts',
      'test/orthogonal-odd-dual-higher.test.ts',
      'test/orthogonal-ordinary-higher.test.ts',
      'test/spin-values.test.ts',
      'test/gspin-values.test.ts',
      'test/spin-b-values.test.ts',
      'test/half-spin-values.test.ts',
      'test/split-so-values.test.ts',
      'test/twisted-d-values.test.ts',
      'test/even-twisted-d-higher.test.ts',
      'test/even-twisted-d-rank-eight.test.ts',
      'test/classical-characteristic-two.test.ts',
      'test/unitary-values.test.ts',
      'test/split-a-values.test.ts',
      'test/symplectic-values.test.ts',
      'test/classical-values.test.ts',
      'test/type-d.test.ts',
      'test/classical-class-metadata.test.ts',
    ],
  },
});
