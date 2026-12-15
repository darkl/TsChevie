import { expect, it } from 'vitest';
import * as a from '../src/index.js';
const coeff = (p: a.ValuePolynomial) =>
  Array.from({ length: p.degree + 1 }, (_, i) => String(p.coefficient(i)));

it('uses certified uniform orthogonal cores on rational mixed classes', () => {
  for (const [dimension, split] of [
    [5, true],
    [4, true],
    [4, false],
    [6, false],
  ] as const) {
    const G = split ? a.rootdatum('so', dimension) : a.rootdatum('so-', dimension);
    const n = Math.floor(dimension / 2);
    const records = a.unipotentCharacters(G).characters;
    const trivial = records.findIndex((c) => c.degree.equals(1));
    const roots = dimension % 2 ? n * n : n * (n - 1);
    const steinberg = records.findIndex((c) => c.degree.equals(a.q.pow(roots)));
    let p: a.OrthogonalValueParameter;
    if (dimension % 2) {
      p = a.oddOrthogonalClassTypes(G, { scope: 'all' }).classInfo({
        primary: [],
        plusOne: { rank: 0 },
        minusOne: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' },
      }).parameter;
    } else {
      const catalog = a.evenOrthogonalClassTypes(G, { scope: 'all' });
      const label = a.greenTable(a.unipotentClasses(G, 0)).columnNames.at(-1)!;
      p = catalog.classInfo({
        primary: [],
        plusOne: { rank: n, form: split ? 'split' : 'nonsplit', unipotentLabel: label },
      }).parameter;
    }
    for (const [index, value] of [
      [trivial, 1],
      [steinberg, 0],
    ] as const) {
      const char = {
        factors: [],
        residual: {
          rank: n,
          form: split ? ('split' as const) : ('nonsplit' as const),
          characterIndex: index,
        },
      };
      const f = a.orthogonalCharacterExpression(G, char, p);
      expect(coeff(f.degree)).toEqual(coeff(records[index].degree));
      const expected = value === 1 ? a.q.pow(0) : a.q.mul(0);
      const terms = f.terms;
      if (value === 0) {
        expect(terms).toHaveLength(0);
      } else {
        expect(terms).toHaveLength(1);
        expect(terms[0].coefficient.equals(expected)).toBe(true);
      }
    }
  }
});

it('exposes the nonuniform SO5 core obstruction instead of using its torus projection as a value', () => {
  const G = a.rootdatum('so', 5);
  const cusp = a.unipotentCharacters(G).characters.findIndex((c) => c.name === 'B2');
  const classes = a.oddOrthogonalClassTypes(G, { scope: 'all' });
  const parameters: a.OddOrthogonalJordanParameter[] = [];
  for (const label of ['2,2(11)', '2,2(2)']) {
    const p = classes.classInfo({
      primary: [],
      plusOne: { rank: 0 },
      minusOne: { rank: 2, form: 'split', unipotentLabel: label },
    }).parameter;
    parameters.push(p);
    expect(() =>
      a.orthogonalCharacterExpression(
        G,
        {
          factors: [],
          residual: { rank: 2, characterIndex: cusp },
        },
        p,
      ),
    ).toThrow(/nonuniform.*mixed traces/i);
  }
  expect(parameters[0]).not.toEqual(parameters[1]);
  for (const torus of a.twistings(G, [])) {
    const left = a.deligneLusztigExpression(G, torus.twistWord, parameters[0]);
    const right = a.deligneLusztigExpression(G, torus.twistWord, parameters[1]);
    expect(left.terms).toEqual(right.terms);
  }
});

it('retains a Steinberg core through induction on a nonidentity rational mixed class', () => {
  const G = a.rootdatum('so', 5);
  const r = a
    .unipotentCharacters(a.rootdatum('so', 3))
    .characters.findIndex((c) => c.degree.equals(a.q));
  const x = a.symbolicElement('x', { fieldDegree: 1 });
  const z = a.symbolicElement('z', { fieldDegree: 2, norm: a.symbolicConstant(1) });
  for (const [sign, element, expected] of [
    [1, x, 1],
    [-1, z, -1],
  ] as const) {
    const p = {
      kind: 'odd-orthogonal' as const,
      stratum: 'semisimple-cycles' as const,
      cycles: [{ length: 1, sign, multiplicity: 1, element }],
      plusOne: { rank: 1, unipotentLabel: '2' },
    };
    const f = a.orthogonalCharacterExpression(
      G,
      {
        residual: { rank: 1, characterIndex: r },
        factors: [{ degree: 1, sign: 1, partition: [1], character: 'eta' }],
      },
      p,
    );
    expect(f.terms).toHaveLength(1);
    expect(f.terms[0].theta.argument).toEqual([{ kind: 'constant', value: 1 }]);
    expect(f.terms[0].coefficient.equals(expected)).toBe(true);
  }
});

it('recovers the exact unipotent input tables, including the two D4 degenerate rows', () => {
  for (const split of [true, false]) {
    let G: a.RootDatum | a.RootDatumCoset;
    if (split) {
      G = a.rootdatum('so', 8);
    } else {
      G = a.rootdatum('so-', 8);
    }
    const classes = a.unipotentClasses(G, 0);
    const table = a.unipotentValues(classes);
    const records = a.unipotentCharacters(G).characters;
    const catalog = a.evenOrthogonalClassTypes(G, { scope: 'all' });
    let accepted = 0;
    for (const [index, record] of records.entries()) {
      let supported = false;
      for (const [j, label] of table.columnNames.entries()) {
        const p = catalog.classInfo({
          primary: [],
          plusOne: {
            rank: 4,
            form: split ? 'split' : 'nonsplit',
            unipotentLabel: label,
          },
        }).parameter;
        let f: a.OrthogonalCharacterExpression;
        try {
          f = a.orthogonalCharacterExpression(
            G,
            {
              factors: [],
              residual: {
                rank: 4,
                characterIndex: index,
                form: split ? 'split' : 'nonsplit',
              },
            },
            p,
          );
        } catch (error) {
          if (error instanceof RangeError && /nonuniform/.test(error.message)) break;
          throw error;
        }
        supported = true;
        const value = f.terms[0]?.coefficient ?? a.q.mul(0);
        expect(f.terms.length).toBeLessThanOrEqual(1);
        expect(coeff(value), record.name + ' on ' + label).toEqual(coeff(table.scalar[index][j]));
      }
      accepted += Number(supported);
    }
    expect(accepted).toBeGreaterThan(2);
  }
});
