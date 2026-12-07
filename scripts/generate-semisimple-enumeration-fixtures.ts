// Explicit independent finite-group oracle generation; no TsChevie runtime imports.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { primitiveField } from '../test/fixtures/finite-field/FiniteField.ts';
import {
  matrixSemisimpleClasses,
  type MatrixGroupOptions,
} from '../test/fixtures/finite-field/MatrixClasses.ts';
import {
  polynomialSemisimpleClasses,
  spectralClass,
  type MatrixForm,
} from '../test/fixtures/finite-field/SemisimpleClassOracle.ts';

type Constructor = 'gl' | 'sl' | 'pgl' | 'u' | 'su' | 'psu';

interface OracleRootFrame {
  readonly rank: number;
  readonly simpleRoots: number[][];
  readonly simpleCoroots: number[][];
  readonly ambientFrobenius: number[][];
  readonly form: MatrixForm;
  readonly unitary: boolean;
}

function identity(n: number): number[][] {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Number(i === j)));
}

function rootFrame(name: Constructor, n: number): OracleRootFrame {
  const unitary = name === 'u' || name === 'su' || name === 'psu';
  let form: MatrixForm = 'general';
  if (name === 'sl' || name === 'su') {
    form = 'special';
  } else if (name === 'pgl' || name === 'psu') {
    form = 'projective';
  }
  const cartan = Array.from({ length: n - 1 }, (_, i) =>
    Array.from({ length: n - 1 }, (_, j) => {
      if (i === j) {
        return 2;
      }
      if (Math.abs(i - j) === 1) {
        return -1;
      }
      return 0;
    }),
  );
  const differences = Array.from({ length: n - 1 }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      if (j === i) {
        return 1;
      }
      if (j === i + 1) {
        return -1;
      }
      return 0;
    }),
  );
  let rank = n;
  let simpleRoots: number[][] = differences;
  let simpleCoroots: number[][] = differences;
  if (form === 'special') {
    rank = n - 1;
    simpleRoots = cartan;
    simpleCoroots = identity(rank);
  } else if (form === 'projective') {
    rank = n - 1;
    simpleRoots = identity(rank);
    simpleCoroots = cartan;
  }
  let ambientFrobenius = identity(rank);
  if (unitary) {
    ambientFrobenius = ambientFrobenius.map((row) => [...row].reverse());
    if (form === 'general') {
      ambientFrobenius = ambientFrobenius.map((row) => row.map((x) => -x));
    }
  }
  return { rank, simpleRoots, simpleCoroots, ambientFrobenius, form, unitary };
}

function record(
  name: Constructor,
  dimension: number,
  q: number,
  prime: number,
  baseDegree: number,
  splittingDegree: number,
  expectedClasses: number,
  polynomialMethod: boolean = false,
) {
  const frame = rootFrame(name, dimension);
  const base = primitiveField(prime, baseDegree);
  const extension = primitiveField(prime, splittingDegree);
  let data:
    | ReturnType<typeof polynomialSemisimpleClasses>
    | ReturnType<typeof matrixSemisimpleClasses>;
  let method = 'finite-matrix-conjugacy';
  if (polynomialMethod) {
    data = polynomialSemisimpleClasses(base, dimension, frame.form === 'projective');
    method = 'semisimple-polynomial-classes';
  } else {
    let groupOptions: MatrixGroupOptions = {
      dimension,
      projective: frame.form === 'projective',
      determinantOne: frame.form === 'special',
    };
    if (frame.unitary) {
      groupOptions = { ...groupOptions, unitaryPower: q };
    }
    data = matrixSemisimpleClasses(base, groupOptions);
  }
  let frobeniusPower = q;
  if (frame.unitary) {
    frobeniusPower = -q;
  }
  const classes = data.classes.map((cl) => {
    const spectral = spectralClass(cl.polynomial, base, extension, frame.form, frobeniusPower);
    const denominators = spectral.coordinates.map((x) => Number(x.split('/')[1] ?? '1'));
    let order = 1;
    for (const denominator of denominators) {
      let a = order;
      let b = denominator;
      while (b !== 0) {
        [a, b] = [b, a % b];
      }
      order = (order / a) * denominator;
    }
    if ('order' in cl) {
      assert.equal(order, cl.order);
    }
    return {
      id: JSON.stringify(cl.polynomial),
      ...cl,
      ...spectral,
      elementOrder: String(order),
      centralizerOrder: String(cl.centralizerOrder),
    };
  });
  assert.equal(classes.length, expectedClasses);
  const geometricCount = new Set(classes.map((cl) => JSON.stringify(cl.coordinates))).size;
  const { form: _form, unitary: _unitary, ...datum } = frame;
  return {
    name: `${name}${dimension}-F${q}`,
    constructor: name,
    dimension,
    fieldSize: q,
    ...datum,
    groupOrder: String(data.groupOrder),
    geometricCount,
    method,
    baseField: { prime, degree: baseDegree, modulus: base.modulus, generator: base.generator },
    splittingField: {
      prime,
      degree: splittingDegree,
      modulus: extension.modulus,
      generator: extension.generator,
    },
    classes,
  };
}

const cases = [
  record('gl', 2, 2, 2, 1, 2, 2),
  record('gl', 2, 3, 3, 1, 2, 6),
  record('sl', 2, 3, 3, 1, 2, 3),
  record('pgl', 2, 3, 3, 1, 2, 4),
  record('gl', 3, 2, 2, 1, 6, 4),
  record('gl', 4, 2, 2, 1, 12, 8, true),
  record('u', 2, 2, 2, 2, 4, 6),
  record('u', 2, 3, 3, 2, 2, 12),
  record('su', 2, 3, 3, 2, 2, 3),
  record('psu', 2, 3, 3, 2, 2, 4),
  record('sl', 2, 9, 3, 2, 4, 9),
  record('pgl', 3, 4, 2, 2, 12, 18, true),
];
const extension = cases.find((c) => c.name === 'sl2-F9');
assert(extension !== undefined);
const exchanged = {
  ...extension,
  name: 'exchanged-sl2-F3',
  constructor: 'exchanged-sl2',
  dimension: 4,
  rank: 2,
  fieldSize: 3,
  simpleRoots: [
    [2, 0],
    [0, 2],
  ],
  simpleCoroots: identity(2),
  ambientFrobenius: [
    [0, 1],
    [1, 0],
  ],
  classes: extension.classes.map((cl) => {
    const denominator = 3 ** 4 - 1;
    const first = cl.exponents[0];
    let second = (3 * first) % denominator;
    let epsilon = 1;
    if (second > denominator / 2) {
      second = denominator - second;
      epsilon = -1;
    }
    const fraction = (a: number): string => {
      let x = a;
      let y = denominator;
      while (y !== 0) {
        [x, y] = [y, x % y];
      }
      if (denominator / x === 1) {
        return String(a / x);
      }
      return `${a / x}/${denominator / x}`;
    };
    return {
      ...cl,
      coordinates: [cl.coordinates[0], fraction(second)],
      connectedFrobenius: [
        [0, epsilon * cl.connectedFrobenius[0][0]],
        [epsilon, 0],
      ],
    };
  }),
};
const allCases = [...cases, exchanged];
assert.equal(allCases.length, 13);
assert.equal(
  allCases.reduce((sum, c) => sum + c.classes.length, 0),
  88,
);
const fixture = {
  schema: 'semisimple-enumeration-v1',
  source: {
    kind: 'independent-finite-groups',
    license: 'MIT',
    generator: 'scripts/generate-semisimple-enumeration-fixtures.ts',
  },
  calculation:
    'Small matrix groups are enumerated over the recorded field; actual conjugacy orbits and centralizers retain prime-to-p elements. Larger GL cases use monic characteristic polynomials and products GL_m(q^d). Projective classes are scalar-polynomial orbits and include their scalar stabilizer in the full centralizer.',
  coordinateConvention:
    'An eigenvalue generator power e is the phase e/(|splittingField|-1). GL uses diagonal phases, SL simple-coroot coordinates are successive sums, PGL simple-root coordinates are successive differences. Representatives minimize serialized exact coordinates over all eigenvalue permutations.',
  frobeniusConvention:
    'Inverse eigenvalue Frobenius permutation on characters; unitary groups use inverse-negative-q permutation. Matrices retain the full ambient lattice. The exchanged SL2 control transports the SL2(F9) action to two factors with q=3.',
  cases: allCases,
};
await writeFile(
  new URL('../test/fixtures/oracles/semisimple-enumeration.json', import.meta.url),
  JSON.stringify(fixture, null, 2) + '\n',
);
console.log(
  `Wrote ${allCases.length} independent finite-field cases and 88 rational semisimple classes`,
);
