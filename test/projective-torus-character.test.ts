import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as field from '../src/unipotent/FiniteField.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import {
  fixedTorusLattice,
  fixedTorusPoints,
} from '../src/rootdata/semisimple/tori/RationalTorusPoints.js';
import {
  projectiveCharacterFormula,
  projectiveCharacterExpression,
  coveringCharacterFormula,
  verifyProjectiveCharacterLattice,
  verifyProjectiveCharacterTransport,
  verifyProjectiveMixedCharacters,
  type ProjectiveCharacterFormula,
} from './fixtures/verify-projective-torus-character.ts';

for (const unitary of [false, true]) {
  it('retains the projective lattice and scalar-trivial pullback, unitary=' + unitary, () => {
    verifyProjectiveCharacterLattice(api, unitary);
  });
  it('preserves exact character transport and relation equivalence, unitary=' + unitary, () => {
    verifyProjectiveCharacterTransport(api, unitary);
  });
  it('counts scalar-stabilized mixed Green contributions once, unitary=' + unitary, () => {
    verifyProjectiveMixedCharacters(api, unitary);
  });
  for (const q of [2, 3, 5]) {
    it(
      'matches the finite scalar quotient on every torus point, unitary=' + unitary + ', q=' + q,
      () => {
        const formula = projectiveCharacterFormula(api, unitary);
        const cover = coveringCharacterFormula(api, unitary);
        const presentation = api.torusCharacterPresentation(formula);
        const pullback = presentation.scalarPullback!;
        const finite = presentation.specialize(q);
        let scalarOrder = q - 1;
        let secondOrder = q ** 3 - 1;
        if (unitary) {
          scalarOrder = q + 1;
          secondOrder = q ** 3 + 1;
        }
        expect(finite.order).toBe(BigInt(((q * q - 1) * secondOrder) / scalarOrder));
        const lattice = fixedTorusLattice(formula.torus.F, BigInt(q));
        expect(finite.order).toBe(lattice.order);
        const expectedPoints = new Set(
          [...fixedTorusPoints(formula.group, lattice)].map((p) =>
            p.coordinates.map(String).join(','),
          ),
        );
        const inverse = integerInverse(formula.weightFrame.slice(0, -1));
        const fibers = new Map<string, number>();
        const tuples = [[1, 0, 0, 0], [0, 1, 0, 0], [1, -2, 3, -4], ...finite.relations];
        // The torus is defined even when the chosen primary family is absent at this q.
        for (const point of fixedTorusPoints(
          cover.group,
          fixedTorusLattice(pullback.frobenius, BigInt(q)),
        )) {
          const last = point.coordinates[4];
          const ratios = point.coordinates.slice(0, -1).map((a) => a.sub(last));
          const coordinates = inverse.map((row) =>
            row.reduce((s, a, j) => s.add(ratios[j].mul(a)), new api.Rational(0)),
          );
          const projected = api.ss(formula.group, coordinates);
          const key = projected.coordinates.map(String).join(',');
          expect(expectedPoints.has(key)).toBe(true);
          fibers.set(key, (fibers.get(key) ?? 0) + 1);
          for (const tuple of tuples) {
            expect(point.evaluate(pullback.character(tuple))).toEqual(
              projected.evaluate(finite.ambientCharacter(tuple)),
            );
          }
        }
        expect(fibers.size).toBe(Number(finite.order));
        expect([...fibers.values()].every((size) => size === scalarOrder)).toBe(true);
        for (let j = 0; j < scalarOrder; j++) {
          const scalar = api.ss(
            cover.group,
            Array.from({ length: 5 }, () => new api.Rational(j, scalarOrder)),
          );
          expect(scalar.evaluate(pullback.character([1, -2, 3, -4])).denominator).toBe(1n);
        }
      },
    );
  }
  it(
    'is unchanged by an integral change of the ambient projective basis, unitary=' + unitary,
    () => {
      const original = projectiveCharacterFormula(api, unitary);
      const change = [
        [1, 2, 0, 0],
        [0, 1, -3, 0],
        [0, 0, 1, 2],
        [0, 0, 0, 1],
      ];
      const inverse = integerInverse(change);
      const group = new api.RootDatum(
        multiply(original.group.simpleroots, change),
        multiply(original.group.simplecoroots, transpose(inverse)),
      );
      const coset = api.spets(group, multiply(multiply(inverse, original.coset.F), change));
      const formula = projectiveCharacterExpression(
        api,
        coset,
        original.torus.twistWord,
        original.parameter,
      );
      const native = api.torusCharacterPresentation(original);
      const moved = api.torusCharacterPresentation(formula);
      expect(formula.group).toBe(group);
      expect(formula.coset).toBe(coset);
      expect(moved.torus).toBe(formula.torus);
      expect(moved.generators.map((g) => g.weight)).toEqual(
        multiply(
          native.generators.map((g) => g.weight),
          change,
        ),
      );
      expect(moved.relations).toEqual(native.relations);
      expect(moved.scalarPullback?.weights).toEqual(native.scalarPullback?.weights);
      expect(moved.scalarPullback?.frobenius).toEqual(native.scalarPullback?.frobenius);
      const options = {
        fieldSize: 3,
        eigenvalues: { x1: new api.Rational(1, 8), x2: new api.Rational(1, 26) },
      };
      if (unitary) {
        options.eigenvalues.x2 = new api.Rational(1, 28);
      }
      const tuple = [1, 0, 0, 0];
      const before = original.specialize({
        ...options,
        character: native.specialize(3).argumentExponents(tuple),
      });
      const after = formula.specialize({
        ...options,
        character: moved.specialize(3).argumentExponents(tuple),
      });
      expect(after.value.equals(before.value)).toBe(true);
      expect(after.rationalKey).toBe(before.rationalKey);
    },
  );
}

it('retains the signed covering action at PGL1/PGU1 and PGL2/PGU2 boundaries', () => {
  for (const unitary of [false, true]) {
    for (const dimension of [1, 2]) {
      const words: number[][] = [[]];
      if (dimension === 2) {
        words.push([0]);
      }
      for (const word of words) {
        const profile = {
          primary: [{ degree: 1, partition: Array<number>(dimension).fill(1) }],
          scalarOrder: 1,
        };
        let formula: ProjectiveCharacterFormula;
        if (unitary) {
          formula = api
            .projectiveUnitaryClassTypes(api.rootdatum('psu', dimension), { scope: 'all' })
            .expression(word, profile);
        } else {
          formula = api
            .projectiveLinearClassTypes(api.rootdatum('pgl', dimension), { scope: 'all' })
            .expression(word, profile);
        }
        const p = api.torusCharacterPresentation(formula);
        expect(p.scalarPullback?.character(Array<number>(dimension - 1).fill(0))).toEqual(
          Array<bigint>(dimension).fill(0n),
        );
        expect(p.specialize(3).order).toBe(fixedTorusLattice(formula.torus.F, 3n).order);
        if (dimension === 1) {
          let sign = 1;
          if (unitary) {
            sign = -1;
          }
          expect(p.scalarPullback?.frobenius).toEqual([[sign]]);
        }
      }
    }
  }
});

it('constructs scalar descent without selecting q and rejects independent-residue interpretation', () => {
  const spy = vi.spyOn(field, 'finiteField').mockImplementation(() => {
    throw new Error('A field was selected');
  });
  try {
    for (const unitary of [false, true]) {
      verifyProjectiveCharacterLattice(api, unitary);
      const formula = projectiveCharacterFormula(api, unitary);
      expect(() => {
        const result: unknown = Reflect.apply(api.cyclicTorusCharacterParameters, undefined, [
          formula,
        ]);
        expect(result).toBeUndefined();
      }).toThrow(/coupled lattice/);
    }
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});
