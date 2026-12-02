import { describe, expect, it } from 'vitest';
import { Coxeter, rootdatum, greenTable, unipotentValues, unipotentClasses } from '../src/index.js';

const G = rootdatum('G2');
const dependency = /characteristic 3 requires exact Q\(zeta3\) scalars and Laurent polynomials/;

describe('characteristic-3 G2 coefficient-field boundary', () => {
  it('identifies the missing exact coefficient field for explicit class data', () => {
    expect(() => unipotentClasses(G, 3)).toThrow(dependency);
    expect(() => unipotentClasses(new Coxeter('G', 2), 3)).toThrow(dependency);
  });
  it.each([3n, 9n, 27n, 81n, 243n, 729n, 3n ** 30n])(
    'reports the exact dependency for both value entry points at q=%s',
    (field) => {
      expect(() => greenTable(G, field)).toThrow(dependency);
      expect(() => unipotentValues(G, field)).toThrow(dependency);
    },
  );
});
