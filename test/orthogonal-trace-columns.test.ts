import { expect, it } from 'vitest';
import { effectiveRationalColumns } from '../src/unipotent/classical/ClassicalFamily.js';
import { typeDSpringerData } from '../src/unipotent/type-d/TypeDSpringer.js';
import { selectOrthogonalBlock } from '../src/unipotent/class-functions/symbolic/orthogonal/OrthogonalBlockClasses.js';
import { orthogonalTraceColumn } from '../src/unipotent/class-functions/irreducible/orthogonal/OrthogonalTraceMatches.js';

// Shoji §3.7. The three interval flips modulo complement are independent.
// Fix their coordinate characters by 001 -> 100, 011 -> 010, 110 -> 001.
// In particular 001 + 011 = 010 must evaluate by multiplication.
it('uses one linear system of component signs on the 7531 support, including defect two', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const data = typeDSpringerData(8, 0, false, form === 'nonsplit');
    const support = data.classes.findIndex((c) => c.name === '7531');
    const c = data.classes[support];
    const columns = effectiveRationalColumns(data);
    for (const [i, suffix] of c.componentClassNames.entries()) {
      const block = selectOrthogonalBlock(8, '7531(' + suffix + ')', form);
      const [a, b, d] = [4, 2, 1].map((bit) => (i & bit ? -1n : 1n));
      for (const series of data.series) {
        const [row, point] = columns[orthogonalTraceColumn(block, series.defect)];
        expect(row).toBe(support);
        const signs = series.localSystems
          .filter(([j]) => j === row)
          .map(([, chi]) => c.componentCharacters[chi][point]);
        // In bipartition order the single-interval rows of defect two
        // are 001,111,100,010. Defect four carries 101.
        if (series.defect === 2) expect(signs).toEqual([a, a * d, a * b * d, a * b]);
        else if (series.defect === 4) expect(signs).toEqual([b * d]);
        else expect(point).toBe(i);
      }
    }
  }
});
