// Optional complete graph pass after npm run build. No dense representation
// matrices or W(E8) enumeration. Compare to the separate generic trace table.
import assert from 'node:assert/strict';
import {
  Coxeter,
  HeckeAlgebra,
  MultivariateLaurentPolynomial as P,
  heckeCharacterTable,
  loadIrreducibleWGraph,
  wGraphRepresentation,
} from '../dist/index.js';

const W = new Coxeter('E', 8);
const v = P.variable('v');
const H = new HeckeAlgebra(W, v.pow(2));
const positive = heckeCharacterTable(H);
const negative = heckeCharacterTable(H, { rootParameter: v.neg() });
const columns = [0, 65, 3, 7, 6, 13, 27, 64];
const partners = new Map([
  [61, 104],
  [62, 105],
  [104, 61],
  [105, 62],
]);
assert.equal(positive.size, 112n);
let duals = 0;
let edges = 0;
let changes = 0;
for (const [i, label] of positive.rowLabels.entries()) {
  const g = await loadIrreducibleWGraph(W, i);
  assert.equal(g.label, label);
  assert.equal(g.index, i);
  assert.equal(g.family, 'E8');
  assert.deepEqual(g.parameter, positive.row(i).parameter);
  assert.equal(g.descents.length, g.parameter.degree);
  if (g.dualOf !== undefined) {
    assert.equal(g.dualOf, i - 1);
    duals++;
  } else {
    edges += g.edges.length;
  }
  const R = wGraphRepresentation(H, g);
  for (const j of columns) {
    assert(R.trace(positive.classWords[j]).equals(positive.value(i, j)), label + ' column ' + j);
  }
  // A further matrix trace outside the eight recognition columns.
  assert(R.trace(positive.classWords[69]).equals(positive.value(i, 69)), label + ' column 69');
  const partner = partners.get(i);
  if (partner !== undefined) {
    const minus = wGraphRepresentation(H, g, { rootParameter: v.neg() });
    for (const j of [64, 105]) {
      const word = positive.classWords[j];
      assert(!positive.value(i, j).equals(negative.value(i, j)));
      if (j === 105) {
        assert(R.trace(word).equals(positive.value(i, j)));
      }
      assert(minus.trace(word).equals(negative.value(i, j)));
    }
    for (const [j] of positive.classWords.entries()) {
      assert(negative.value(i, j).equals(positive.value(partner, j)));
      if (!positive.value(i, j).equals(negative.value(i, j))) {
        changes++;
      }
    }
  }
  if ((i + 1) % 16 === 0) {
    console.log('E8 graphs verified through row', i + 1);
  }
}
assert.equal(changes, 96);
assert.equal(duals, 47);
assert.equal(edges, 998894);
console.log('Matched all 112 E8 rows, 47 duals, 998894 literal edges and both 4096 root pairs.');
