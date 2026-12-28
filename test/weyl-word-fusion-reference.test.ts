import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { blockDiagonal } from '../src/algebra/Matrix.js';
import { Rational } from '../src/algebra/Rational.js';
import { weylCharacterTable, weylWordFusion } from '../src/hecke/weyl/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyHeckeAInventory } from './fixtures/verify-hecke-type-a-characters.ts';

const fixture = readFixture(
  'hecke-type-a-characters.json',
  new URL('./fixtures/oracles/hecke-type-a-characters.json', import.meta.url),
);
verifyHeckeAInventory(fixture);
const found = fixture.cases.find((c) => c.name === 'A3-group');
if (found === undefined) {
  throw new Error('Missing pinned ordinary S4 source table');
}
const reference = found;
type Natural = readonly number[];
const identity = [0, 1, 2, 3],
  adjacent = [
    [1, 0, 2, 3],
    [0, 2, 1, 3],
    [0, 1, 3, 2],
  ];
function compose(a: Natural, b: Natural): Natural {
  return a.map((x) => b[x]);
}
function inverse(p: Natural): Natural {
  const q = Array<number>(p.length);
  p.forEach((x, i) => {
    q[x] = i;
  });
  return q;
}
// Keep natural generator interpretation independent of the production Coxeter action.
function wordPermutation(word: readonly number[]): Natural {
  let p: Natural = identity;
  for (const s of word) {
    p = compose(p, adjacent[s]);
  }
  return p;
}
function symmetricGroup(): readonly Natural[] {
  const group = new Map<string, Natural>([[identity.join(','), identity]]);
  for (const p of group.values()) {
    for (const s of adjacent) {
      const q = compose(p, s);
      group.set(q.join(','), q);
    }
  }
  return [...group.values()];
}
const all = symmetricGroup();
expect(all).toHaveLength(24);
const cases = [
  {
    name: 'double-transposition C2',
    cartan: [[2]],
    words: [[0, 2]],
    natural: [identity, [1, 0, 3, 2]],
    characters: [
      [1, -1],
      [1, 1],
    ],
    fusion: [0, 2],
  },
  {
    name: 'normal Klein four',
    cartan: blockDiagonal([[2]], [[2]]),
    words: [
      [0, 2],
      [1, 0, 2, 1],
    ],
    natural: [identity, [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]],
    characters: [
      [1, -1, -1, 1],
      [1, 1, -1, -1],
      [1, -1, 1, -1],
      [1, 1, 1, 1],
    ],
    fusion: [0, 2, 2, 2],
  },
];
for (const c of cases) {
  it(c.name + ': native pinned restriction and direct 24-element induction', async () => {
    const H = await weylCharacterTable(new Coxeter(c.cartan)),
      G = await weylCharacterTable(new Coxeter(reference.cartan)),
      F = await weylWordFusion(H, G, c.words),
      positions = new Map<string, number>(c.natural.map((p, i) => [p.join(','), i]));
    expect([...G.rows()].map((r) => r.parameter)).toEqual(
      reference.rowPartitions.map((partition) => ({ family: 'A', partition })),
    );
    expect([...G.columns()].map((d) => d.word)).toEqual(reference.classWords);
    for (let row = 0; row < c.characters.length; row++) {
      const induced = F.induce(H.character(row));
      for (let j = 0; j < reference.classWords.length; j++) {
        const g = wordPermutation(reference.classWords[j]);
        let total = 0;
        for (const x of all) {
          const h = positions.get(compose(compose(x, g), inverse(x)).join(','));
          if (h !== undefined) {
            total += c.characters[row][h];
          }
        }
        const exact = new Rational(total, c.natural.length);
        expect(induced.value(j).equals(exact)).toBe(true);
      }
    }
    for (let row = 0; row < reference.groupValues.length; row++) {
      const restricted = F.restrict(G.character(row));
      for (let j = 0; j < c.fusion.length; j++) {
        expect(restricted.value(j).equals(BigInt(reference.groupValues[row][c.fusion[j]]))).toBe(
          true,
        );
      }
      for (let h = 0; h < c.characters.length; h++) {
        let value = new Rational(0);
        for (let j = 0; j < c.fusion.length; j++) {
          value = value.add(
            new Rational(
              BigInt(reference.groupValues[row][c.fusion[j]]) * BigInt(c.characters[h][j]),
              BigInt(c.natural.length),
            ),
          );
        }
        expect(F.inductionCoefficient(h, row)).toBe(value.toBigInt());
      }
    }
  });
}
