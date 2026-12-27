import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import {
  adjointE6Green,
  adjointE6JordanCatalog,
  cubicE6Catalog,
  q,
  type RationalLaurentPolynomial as Fraction,
  type ValuePolynomial,
} from '../src/index.js';

function key(p: ValuePolynomial) {
  return Array.from({ length: p.degree + 1 }, (_, i) => p.coefficient(i)).join();
}
function digest(rows: string[]) {
  return createHash('sha256').update(rows.sort().join('|')).digest('hex');
}

// GenericCharacterTables.jl 7b4e6e01d007, E6n23, 2E6n23 and E6p3.
// The fourth matrix is E6p3(-q), by §1 of the odd paper.
it.each([
  ['split', 'good', 25, '6eb4a6ee0840c445d84db6e9b5434102207a6d5daa4166aa1077481950614a08'],
  ['twisted', 'good', 25, 'bea7a786c2e2cd3765d7a533d4f6cf23667ccc13c4d8a9db5306538df34e4aa7'],
  ['split', 3, 27, 'beeafc152e71e4392c8d1f85bc86e0bd6392dbe7c6b97a44b0b9312f10565eaa'],
  ['twisted', 3, 27, 'b222d266765b1995be23ed39ae4cdbcca9a27a62978155b5ff69ad5a4757318c'],
] as const)(
  'matches every principal coefficient of %s E6 in characteristic %s',
  (form, characteristic, n, expected) => {
    const { green } = adjointE6Green(form, characteristic);
    expect(green[0]).toHaveLength(n);
    expect(digest(green.map((r) => r.map(key).join(';')))).toEqual(expected);
  },
  40000,
);

// Lübeck, DegreesAndMultiplicities{E6,2E6}ad_{1,3,5}mod6, then
// {simple,sc} in split residue 1 and twisted residue 5.
// Each sorted pair is (18 degree,155520 combined multiplicity), ascending coefficients.
const published = [
  'c1f75c789d1b06855104a47d74fd0d306610c6973ae1a28fc16c3b07d71086f5',
  '6d94f996896d24ed136fe008e0596305e0394c70fa1b6d1d482db4c9a58d8ecf',
  '2bdb203812bb355f104a4030942ee1382d9d0d5cce82b03ace55d0c64c9140e4',
  '0a53d4e07ce56a7af895c67f9b620aebf348d1034da455414f8e2d18d7e1bae4',
  '0f9e36e3289fa1023ebfaf020c63de54a114322504fa63f56b46caa5b1fa66d9',
  '718b86a6d36f94649be8c4decb2a17be78fe983e705f38bf1bd1051f6e30d89a',
  '95d35b88dac823ac9ae90e9e9faa5bbe0cc2b04381bb9c6c56cd7070f2281187',
  'a2339af82b89304a4401e0edcbb9053b688f1b93ee712c84e480955732982243',
  '6faf55edc18cd08f40880c2f1b9fafe323d67dad370f1bb1c8af2ff913e591f8',
  'f6a20b749b07386f8a7ee15a31b85257e9a6bc9c7937297d4a5d0a2ee5766e20',
];
function scaled(p: Fraction, scale: number) {
  return p.numerator.mul(scale).divExact(p.denominator);
}
function distribution(rows: readonly { degree: Fraction; multiplicity: Fraction }[]) {
  const pairs = new Map<string, typeof q>();
  for (const r of rows) {
    const name = key(scaled(r.degree, 18));
    pairs.set(name, (pairs.get(name) ?? q.mul(0)).add(scaled(r.multiplicity, 155520)));
  }
  return digest([...pairs].map(([name, m]) => name + ';' + key(m)));
}
const cases = [
  ['split', 1, 0, 7, 140470],
  ['split', 0, 1, 3, 1269],
  ['split', 2, 2, 5, undefined],
  ['twisted', 1, 3, 7, undefined],
  ['twisted', 0, 4, 3, 1389],
  ['twisted', 2, 5, 5, 20934],
] as const;
it.each(cases)(
  'recovers the odd %s catalogs at q mod 3 = %i',
  (form, qMod3, i, size, total) => {
    const field = { form, characteristic: 'odd', qMod3 } as const;
    const a = adjointE6JordanCatalog(field);
    const rows = a.characters.map((r) => ({ ...r, multiplicity: r.domain.multiplicity }));
    expect(distribution(rows)).toEqual(published[i]);
    const number = rows.reduce((s, r) => s.add(scaled(r.multiplicity, 155520)), q.mul(0));
    expect(
      a.classes.reduce((s, c) => s.add(scaled(c.domain.multiplicity, 155520)), q.mul(0)),
    ).toEqual(number);
    if (total !== undefined) {
      expect(number.evaluate(size).toBigInt()).toBe(BigInt(total) * 155520n);
    }
    const twist = Number(form === 'twisted');
    const delta = 1 - 2 * twist;
    const cubic = qMod3 === 1 + twist;
    const split = q
      .pow(2)
      .add(q.mul(2))
      .add(7)
      .mul(155520 * Number(cubic));
    for (const group of ['simple', 'simply-connected', 'regular'] as const) {
      const g = cubicE6Catalog(field, group);
      let expected = number;
      if (group === 'simple') {
        expected = number.add(split.mul(8)).divExact(g.centreOrder);
      } else if (group === 'regular') {
        expected = number
          .sub(split.mul(2))
          .sub(4 * 155520 * Number(cubic))
          .mul(q.sub(delta));
      } else {
        expected = number.add(split.mul(6)).sub(4 * 155520 * Number(cubic));
      }
      for (const labels of [g.classes, g.characters]) {
        expect(labels.reduce((s, r) => s.add(scaled(r.multiplicity, 155520)), q.mul(0))).toEqual(
          expected,
        );
      }
      if (cubic && group !== 'regular') {
        expect(distribution(g.characters)).toEqual(
          published[6 + twist + 2 * Number(group !== 'simple')],
        );
      }
      const mass = scaled(g.order, 324 * 155520);
      expect(
        g.characters.reduce(
          (s, r) => s.add(scaled(r.degree, 18).pow(2).mul(scaled(r.multiplicity, 155520))),
          q.mul(0),
        ),
      ).toEqual(mass);
      expect(
        g.classes.reduce(
          (s, c) => s.add(scaled(c.classSize, 324).mul(scaled(c.multiplicity, 155520))),
          q.mul(0),
        ),
      ).toEqual(mass);
    }
  },
  60000,
);
