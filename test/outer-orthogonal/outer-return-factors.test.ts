import { expect, it } from 'vitest';
import * as a from '../../src/index.js';
import { nonsplitOrder, nonsplitOuter, splitOrder, splitOuter } from '../fixtures/OuterO12.js';

const { q, Rational, rootdatum, evenOrthogonalOuterCharacterExpression: outer } = a;
const plus = rootdatum('so', 12);
const minus = rootdatum('so-', 12);
const cusp = a.unipotentCharacters(rootdatum('so', 8)).characters.findIndex((c) => c.name === 'D4');

function row(
  degree: number,
  partition: readonly number[],
): a.EvenOrthogonalCharacteristicTwoCharacter {
  return {
    characteristic: 2,
    factors: [{ character: 'xi', degree, sign: -1, partition }],
    residual: { rank: 4, characterIndex: cusp },
  };
}

const rows = [row(1, [2]), row(1, [1, 1]), row(2, [1])];
const mirror = { kind: 'even-field', cycles: [], fixed: 'reflection' } as const;

function unitary(
  name: string,
  length: number,
  partition: readonly number[] = [1],
): a.SignedJordanCycle {
  const element = a.symbolicElement(name, {
    fieldDegree: 2 * length,
    norm: a.symbolicConstant(1),
    normToDegree: length,
  });
  return {
    length,
    sign: -1,
    multiplicity: partition.reduce((x, y) => x + y, 0),
    unipotentPartition: partition,
    element,
  };
}

// The D4 symmetry trace follows from the three elliptic B3 weights
// −1/6, 2/8, −4/48. Multiply by the extra signed torus degrees and
// the connected rank sign, before choosing a field size.
it('distinguishes the two U2 returns and the longer unitary orbit over Q[q]', () => {
  const twiceD4 = q.pow(2).mul(q.sub(1).pow(2)).mul(q.pow(3).sub(1));
  const product = twiceD4.mul(q.pow(8).sub(1)).mul(q.pow(10).sub(1));
  const repeated = product.divExact(q.sub(1).mul(q.add(1).pow(2)));
  const expected = [repeated, repeated.mul(q), product.divExact(q.pow(2).add(1)).neg()];
  for (const [i, character] of rows.entries()) {
    const group = [plus, plus, minus][i];
    const order = a.evenOrthogonalOuterExtensionData(group, character);
    expect(order.extension).toBe([1, 1, -1][i]);
    expect(order.inductionSign).toBe(-1);
    for (const sign of [1, -1] as const) {
      const value = outer(group, character, mirror, sign);
      expect(value.terms).toHaveLength(1);
      const polynomial = new a.RationalLaurentPolynomial(
        expected[i].mul(sign * order.extension),
        2,
      );
      expect(polynomial.equals(value.terms[0].coefficient)).toBe(true);
    }
  }
});

// CTblLib 1.3.9, also checked against the stored 1.3.11 rows. Column
// anchors by powers and centralizer orders are in outer-even-audit.md.
it('recovers all thirteen independently marked O12±(2).2 entries', () => {
  const three = unitary('y', 1),
    five = unitary('z', 2),
    nine = unitary('w', 3);
  const small = [[], [three], [unitary('y', 1, [1, 1])], [unitary('y', 1, [2])]];
  const large = [[], [three], [five], [five, three], [five, nine]];
  const eigenvalues = { y: new Rational(1, 3), z: new Rational(1, 5), w: new Rational(1, 9) };
  for (const [i, character] of rows.entries()) {
    const group = [plus, plus, minus][i];
    const columns = [
      [222, 225, 231, 232],
      [222, 225, 231, 232],
      [205, 208, 216, 236, 359],
    ][i];
    const { extension } = a.evenOrthogonalOuterExtensionData(group, character);
    for (const [j, cycles] of [small, small, large][i].entries()) {
      const value = outer(group, character, { ...mirror, cycles }, extension);
      expect(value.degree.evaluate(2).toBigInt()).toBe([3408636n, 6817272n, 6330324n][i]);
      const observed = value.specialize({ fieldSize: 2, character: [1], eigenvalues }).value;
      let expected: number;
      if (i < 2) {
        expected = Number(splitOuter[columns[j] - 222][i + 1]);
      } else {
        expected = nonsplitOuter[columns[j] - 205][1];
      }
      expect(observed.equals(expected)).toBe(true);
    }
  }
});

interface Spectrum {
  readonly cycles: readonly a.SignedJordanCycle[];
  readonly eigenvalues: Readonly<Record<string, a.Rational>>;
}

// Frobenius and inversion orbits over F2 with room for an outer
// one-space. The last entry gives representatives in numerators.
const orbits = [
  [1, -1, 3, [1]],
  [2, -1, 5, [1]],
  [3, 1, 7, [1]],
  [3, -1, 9, [1]],
  [4, 1, 15, [1]],
  [4, -1, 17, [1, 3]],
  [5, 1, 31, [1, 3, 5]],
  [5, -1, 11, [1]],
  [5, -1, 33, [1, 5]],
] as const;
const partitions = [
  [],
  [[1]],
  [[2], [1, 1]],
  [[3], [2, 1], [1, 1, 1]],
  [[4], [3, 1], [2, 2], [2, 1, 1], [1, 1, 1, 1]],
  [[5], [4, 1], [3, 2], [3, 1, 1], [2, 2, 1], [2, 1, 1, 1], [1, 1, 1, 1, 1]],
] as const;

function* spectra(capacity: number, first: number = 0): Generator<Spectrum, void, undefined> {
  yield { cycles: [], eigenvalues: {} };
  for (let i = first; i < orbits.length; i++) {
    const [length, sign, order, starts] = orbits[i];
    const name = 'z' + i;
    for (let m = 1; m * length <= capacity; m++) {
      for (const p of partitions[m]) {
        let cycle: a.SignedJordanCycle;
        if (sign === -1) {
          cycle = unitary(name, length, p);
        } else {
          cycle = {
            length,
            sign,
            multiplicity: m,
            unipotentPartition: p,
            element: a.symbolicElement(name, { fieldDegree: length }),
          };
        }
        for (const rest of spectra(capacity - length * m, i + 1)) {
          for (const start of starts) {
            yield {
              cycles: [cycle, ...rest.cycles],
              eigenvalues: { [name]: new Rational(start, order), ...rest.eigenvalues },
            };
          }
        }
      }
    }
  }
}

type Table = readonly (readonly [bigint, ...number[]])[];

// A joint distribution checks the traces without assigning external
// column numbers to unmarked generators. Use every class with weight
// 2/|C_O(g)|, including columns with zero trace.
function checkTable(
  split: boolean,
  reference: Table,
  order: bigint,
  selected: readonly a.EvenOrthogonalCharacteristicTwoCharacter[],
): void {
  let group: a.RootDatum | a.RootDatumCoset = plus;
  if (!split) {
    group = minus;
  }
  const labels = selected.map((character) => ({
    character,
    extension: a.evenOrthogonalOuterExtensionData(group, character).extension,
  }));
  const actual: string[] = [];
  for (const { cycles, eigenvalues } of spectra(5)) {
    let m = 6,
      local = split;
    for (const c of cycles) {
      m -= c.length * c.multiplicity;
      if (c.sign === -1 && c.multiplicity % 2 === 1) {
        local = !local;
      }
    }
    let input: a.RootDatum | a.RootDatumCoset;
    if (m === 1) {
      input = rootdatum('gl', 1);
      if (!local) {
        input = rootdatum('u', 1);
      }
    } else if (local) {
      input = rootdatum('so', 2 * m);
    } else {
      input = rootdatum('so-', 2 * m);
    }
    for (const point of a.evenOrthogonalOuterSpringerData(input).rationalClasses) {
      const p = { ...point.parameter, cycles };
      const values = labels.map(({ character, extension }) =>
        outer(group, character, p, extension)
          .specialize({ fieldSize: 2, character: [1], eigenvalues })
          .value.toBigInt(),
      );
      actual.push(values.join(','));
    }
  }
  expect(actual).toHaveLength(171);
  expect(actual.sort()).toEqual(reference.map(([, ...v]) => v.join(',')).sort());
  const gram = selected.map((_, i) =>
    selected.map((__, j) =>
      reference.reduce(
        (s, [centralizer, ...v]) => s + ((2n * order) / centralizer) * BigInt(v[i]) * BigInt(v[j]),
        0n,
      ),
    ),
  );
  expect(gram).toEqual(
    selected.map((_, i) => selected.map((__, j) => BigInt(Number(i === j)) * order)),
  );
}

it('matches the split joint spectrum and its exact coset Gram matrix', () => {
  checkTable(true, splitOuter, splitOrder, rows.slice(0, 2));
}, 30000);

// On two copies of one primary the raw Green columns are 1+t and
// 1−t at identity (t = q or −q), both 1 on the regular class. The
// doubled cycle contributes only square phases. The two singletons
// also give a constant from opposite starts.
it.each([1, -1] as const)(
  'keeps every determinant power in a repeated return of sign %i',
  (sign) => {
    const group = rootdatum('so', 6);
    let x = a.symbolicElement('x', { fieldDegree: 1 });
    if (sign === -1) {
      x = a.symbolicElement('x', { fieldDegree: 2, norm: a.symbolicConstant(1) });
    }
    const unit = a.symbolicConstant(1).expression;
    const powers = [2, -2].map((exponent) => ({ kind: 'power', value: x.expression, exponent }));
    const t = q.mul(sign);
    for (const unipotentPartition of [[1, 1], [2]]) {
      const parameter = {
        ...mirror,
        cycles: [{ length: 1, sign, multiplicity: 2, element: x, unipotentPartition }],
      };
      const identity = unipotentPartition.length === 2;
      const singleton = t.mul(Number(identity)).add(1);
      for (const partition of [[2], [1, 1]]) {
        const label = {
          characteristic: 2,
          residual: { rank: 1, characterIndex: 0 },
          factors: [{ degree: 1, sign, partition, character: 'xi' }],
        } as const;
        const result = outer(group, label, parameter, 1);
        const steinberg = partition.length === 2;
        let constant = singleton.mul(sign);
        let square = q.pow(0).mul(sign);
        if (steinberg) {
          constant = singleton;
          square = t.mul(Number(identity));
        }
        if (square.isZero) {
          expect(result.terms.map((v) => v.theta.argument)).toEqual([[unit]]);
        } else {
          expect(result.terms.map((v) => v.theta.argument)).toEqual([
            [powers[0]],
            [unit],
            [powers[1]],
          ]);
        }
        for (const v of result.terms) {
          let expected = square;
          if (v.theta.argument[0].kind === 'constant') {
            expected = constant;
          }
          expect(v.coefficient.equals(expected)).toBe(true);
        }
        // At q=4 the linear return uses order three and the unitary return order five.
        const order = 4 - sign;
        const values = result.specialize({
          fieldSize: 4,
          eigenvalues: { x: new Rational(1, order) },
          character: [1],
        });
        const z = a.CyclotomicNumber.rootOfUnity(order, 2);
        const phases = z.add(z.conjugate());
        expect(
          values.value.equals(
            phases.mul(square.evaluate(4).toBigInt()).add(constant.evaluate(4).toBigInt()),
          ),
        ).toBe(true);
      }
    }
  },
);

it('matches the nonsplit spectrum and its exact coset norm', () => {
  checkTable(false, nonsplitOuter, nonsplitOrder, rows.slice(2));
}, 30000);

// A positive double can return to either determinant group. Its two
// turns use the norm x^(1+q) for GL and the ratio x^(1−q) for U.
it('transports the signed determinant through an unrelated linear primary', () => {
  const x = a.symbolicElement('x', { fieldDegree: 2 });
  const p = { ...mirror, cycles: [{ length: 2, sign: 1, multiplicity: 1, element: x }] } as const;
  for (const sign of [1, -1] as const) {
    const label = {
      characteristic: 2,
      residual: { rank: 1, characterIndex: 0 },
      factors: [{ degree: 1, sign, partition: [2], character: 'xi' }],
    } as const;
    const f = outer(rootdatum('so', 6), label, p, 1);
    expect(f.terms).toHaveLength(2);
    for (const term of f.terms) {
      expect(term.coefficient.equals(sign)).toBe(true);
    }
    const z = a.CyclotomicNumber.rootOfUnity(4 - sign);
    const result = f.specialize({
      fieldSize: 4,
      character: [1],
      eigenvalues: { x: new Rational(1, 15) },
    });
    expect(result.value.equals(z.add(z.conjugate()).mul(sign))).toBe(true);
  }
});
