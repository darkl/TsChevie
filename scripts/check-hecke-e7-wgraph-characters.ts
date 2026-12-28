// Optional catalog-wide check on a compiled package. Each column is evaluated
// from the graph action and compared to the separately tabulated class traces.
import assert from 'node:assert/strict';
import {
  Coxeter,
  HeckeAlgebra,
  MultivariateLaurentPolynomial as P,
  heckeCharacterTable,
  loadIrreducibleWGraph,
  wGraphRepresentation,
} from '../dist/index.js';

const W = new Coxeter('E', 7);
const v = P.variable('v');
const H = new HeckeAlgebra(W, v.pow(2));
const table = heckeCharacterTable(H);
const negative = heckeCharacterTable(H, { rootParameter: v.neg() });
assert.equal(table.size, 60n);
let changed = 0;
for (const [i, label] of table.rowLabels.entries()) {
  const graph = await loadIrreducibleWGraph(W, i);
  assert.equal(graph.label, label);
  const character = wGraphRepresentation(H, graph).character(table);
  assert.deepEqual(character.constituents, [i]);
  const minus = wGraphRepresentation(H, graph, { rootParameter: v.neg() });
  for (const [j, word] of table.classWords.entries()) {
    const expected = table.value(i, j);
    assert(character.values[j].equals(expected), label + ' column ' + j);
    const other = negative.value(i, j);
    if (!other.equals(expected)) {
      assert(i === 58 || i === 59);
      assert(other.equals(table.value(117 - i, j)));
      assert(minus.trace(word).equals(other), label + ' negative root column ' + j);
      changed++;
    }
  }
  if ((i + 1) % 10 === 0) {
    console.log('E7 W-graphs matched through row', i + 1);
  }
}
assert.equal(changed, 18);
console.log('All 3600 ordered generic traces and all 18 root-sensitive sign changes matched.');
