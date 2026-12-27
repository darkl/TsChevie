import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { oddE8Catalog, q, type RationalLaurentPolynomial as Fraction } from '../src/index.js';

// Lübeck, PhiDegreesAndMultiplicitiesE8_*mod60, all 17 odd-field files.
// Expand the cyclotomic factors and sort the scaled coefficient pairs.
const cases = [
  [3, 5992, '5d8f08345edbef94240bc266e45e5acb1da939c476399228145f8195556e317b'],
  [27, 5992, '5d8f08345edbef94240bc266e45e5acb1da939c476399228145f8195556e317b'],
  [9, 6004, '8c0954d72f5e9556b77206d7de0194c1911579bbc770a12e417de3260ec69c15'],
  [21, 6004, 'bd7a18bd7d1529e5f847e0dc606584bb6b8499a5dd3f790bd2a69b468a4ab8c2'],
  [5, 6326, '67e2a3fe0c56a40a8d08c5a1089280520c11246da458ce6772a44790916764db'],
  [25, 6326, '82aa53897c73f491bd769992fc2398f2766b8004d2e9cec601a8912545d50906'],
  [1, 6345, 'b5770889084e066a87425630250a239f7ceb4e3fe3c9f1307568fbe0ac221572'],
  [7, 6333, '3911d9f358464e5222c10227f7a52d7dea3c8cb55e0086983aa1f8384dda8104'],
  [43, 6333, '3911d9f358464e5222c10227f7a52d7dea3c8cb55e0086983aa1f8384dda8104'],
  [11, 6345, 'eb31afc6357cebd2bc2cf4c9b9afc28ff96d59fee0649cffb182775662a38613'],
  [13, 6333, '887fcf63f32853ec85b446cc1fd0a26d065205e26d5357277c5020f25683d6ea'],
  [37, 6333, '887fcf63f32853ec85b446cc1fd0a26d065205e26d5357277c5020f25683d6ea'],
  [17, 6333, '56b7cbad7252d1dadbeace5fe0f0d1b068f0175834bb76219fbcdc91052a00b2'],
  [53, 6333, '56b7cbad7252d1dadbeace5fe0f0d1b068f0175834bb76219fbcdc91052a00b2'],
  [19, 6345, 'e790a924990d4c31ab0ac1eecf87b5e4de89c4164752f9dd4916bb06c94ffe40'],
  [23, 6333, 'dfa3b3f36c30ede463629154d61932543627d3dc956deb2e9e57c3230bc3d531'],
  [47, 6333, 'dfa3b3f36c30ede463629154d61932543627d3dc956deb2e9e57c3230bc3d531'],
  [29, 6345, 'aec02bb8105d61f01c94ee4fcf1c46819e158c90322082712fb9c055fae66335'],
  [31, 6345, '4abb3bc72a57c6d7cbbccfa0b06b2ea48063c0e3cdc75120adcf9e915291dc83'],
  [41, 6345, 'ad1588e13a139689d92179eefc0dff87cefacaee0dc5a242b7478797e86c94ed'],
  [49, 6345, '735e0b0cde22beaaa4232cb7dc91b5daaffbbb64ea012a46ca61fef042123d86'],
  [59, 6345, '1ce664f03ab233faf14ac30189c73c12801b6e57b5516fe5386405dfe03e43e9'],
] as const;
const W = 696729600;
function scaled(p: Fraction, d: number = W) {
  return p.numerator.mul(d).divExact(p.denominator);
}
function key(p: typeof q) {
  return Array.from({ length: p.degree + 1 }, (_, i) => p.coefficient(i)).join();
}
it.each(cases)(
  'counts all classes and matches the published degree pairs in residue %i',
  (qMod60, n, hash) => {
    const t = oddE8Catalog({ qMod60 });
    const tameThree = Number(qMod60 % 3 !== 0);
    const good = Number(tameThree === 1 && qMod60 % 5 !== 0);
    const count = q
      .pow(8)
      .add(q.pow(7))
      .add(q.pow(6).mul(2))
      .add(q.pow(5).mul(3))
      .add(q.pow(4).mul(10))
      .add(q.pow(3).mul(16))
      .add(q.pow(2).mul(39 + tameThree))
      .add(q.mul(65 + 2 * tameThree))
      .add(102 + 9 * tameThree + good);
    expect(count.evaluate(3 + 2 * (tameThree + good)).toBigInt()).toEqual(
      [12825n, 519071n, 6906102n][tameThree + good],
    );
    expect(t.semisimple).toHaveLength(833 + 16 * tameThree + good);
    expect(t.series.reduce((s, d) => s.add(scaled(d.multiplicity)), q.mul(0))).toEqual(
      q.pow(8).mul(W),
    );
    // Clear the two independent denominators only once in the sum.
    const pairs = new Map<string, typeof q>();
    let characters = q.mul(0),
      classes = characters,
      mass = characters;
    for (const c of t.classes) {
      const m = scaled(c.domain.multiplicity);
      classes = classes.add(m);
      if (
        !c.classSize.numerator.mul(c.centralizerOrder).equals(t.order.mul(c.classSize.denominator))
      ) {
        throw new Error(c.domain.id + ' ' + c.label);
      }
    }
    for (const r of t.characters) {
      const d = scaled(r.degree, 120),
        m = scaled(r.domain.multiplicity);
      const label = key(d);
      pairs.set(label, (pairs.get(label) ?? q.mul(0)).add(m));
      characters = characters.add(m);
      mass = mass.add(d.mul(d).mul(m));
    }
    expect(key(characters)).toEqual(key(count.mul(W)));
    expect(key(classes)).toEqual(key(characters));
    expect(key(mass)).toEqual(key(t.order.mul(W).mul(14400)));
    const data = [...pairs].map(([k, m]) => k + ';' + key(m)).sort();
    expect(data.length).toBe(n);
    expect(createHash('sha256').update(data.join('|')).digest('hex')).toBe(hash);
  },
  600000,
);

it('keeps the 876 rational returns across the good residues', () => {
  const chambers = new Set<string>();
  for (const [qMod60] of cases) {
    if (qMod60 % 3 === 0 || qMod60 % 5 === 0) {
      continue;
    }
    const catalog = oddE8Catalog({ qMod60 });
    for (const d of catalog.semisimple) {
      chambers.add(d.id);
    }
  }
  expect(chambers.size).toBe(876);
}, 600000);
