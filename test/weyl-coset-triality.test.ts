import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { multiply } from '../src/algebra/Matrix.js';
import { spets } from '../src/rootdata/RootDatumCoset.js';
import { weylCosetCharacters } from '../src/hecke/weyl/index.js';
import { trialityCharacterData } from '../src/unipotent/type-d/triality/TrialityCharacters.js';

const words = [[0], [], [0, 1, 2, 0, 1, 2], [2], [0, 2], [0, 1, 2, 0, 1, 3, 2, 1], [0, 1, 2, 1]];
// Native charRestrictions and classwords, Chevie.jl a0a6890 tbl/weyl3d4.jl.
const restrictions = [12, 3, 9, 4, 10, 2, 5];
const sizes = [48n, 16n, 16n, 48n, 48n, 8n, 8n];

it('matches all 49 ordered preferred triality entries through the F4 embedding', async () => {
  const W = new Coxeter('D', 4),
    C = await weylCosetCharacters(spets(W.datum, [1, 3, 2, 0]));
  const expected = trialityCharacterData().characters;
  const stable = [...C.ordinary.rows()].filter((r) => C.isInvariant(r.index));
  expect(stable.map((r) => r.index).sort()).toEqual(restrictions.map(BigInt).sort());
  for (const [i, r] of restrictions.entries()) {
    const extension = C.extension(r),
      model = await extension.model();
    expect(extension.preferredLabels[0].family).toBe('3D4');
    for (const [j, w] of words.entries()) {
      expect(extension.trace(w)).toBe(expected[i][j]);
      expect(model.traceCoset(w).toString()).toBe(String(expected[i][j]));
    }
  }
  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 7; j++) {
      const scalar = words.reduce(
        (sum, w, k) =>
          sum +
          C.extension(restrictions[i]).trace(w) * C.extension(restrictions[j]).trace(w) * sizes[k],
        0n,
      );
      expect(scalar).toBe(i === j ? 192n : 0n);
    }
  }
});

it('anchors triality orientation to the actual reflection action and inverse coset', async () => {
  const W = new Coxeter('D', 4),
    F = spets(W.datum, [1, 3, 2, 0]);
  const C = await weylCosetCharacters(F),
    inverse = await weylCosetCharacters(spets(W.datum, [3, 0, 2, 1]));
  for (const w of words) {
    const M = multiply(W.wordtomat(w), F.F);
    expect(C.extension(10).trace(w)).toBe(BigInt(M.reduce((sum, row, i) => sum + row[i], 0)));
    // A rational ordinary extension obeys chi(g)=chi(g^-1).
    const reversed = [...w].reverse().map((s) => C.diagram[s]);
    for (const r of restrictions) {
      expect(C.extension(r).trace(w)).toBe(inverse.extension(r).trace(reversed));
    }
  }
});
