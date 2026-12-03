// The Clifford cover criterion follows Lusztig, Character sheaves on disconnected
// groups, II, Section 14.1. SO conventions follow MIT Chevie.jl weylbc.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { CyclotomicNumber } from '../algebra/CyclotomicNumber.js';
import { Rational } from '../algebra/Rational.js';
import type { ClassicalSpringerData } from './ClassicalSpringer.js';
import type { SpinComponent } from './SpinComponents.js';

/**
 * Component characters for odd-dimensional Spin above the SO determinant quotient.
 * Distinct odd Jordan blocks retain the covering involution z. With k odd blocks,
 * the component has 2^k elements, 2^(k-1) linear characters and one faithful
 * character of degree 2^((k-1)/2). The latter vanishes off {1,z}.
 * Noncentral classes are {x,zx}. Every Frobenius sign action fixing z is inner,
 * so the normalized ordinary character basis supplies all odd-field class columns.
 * This character table applies to both extraspecial signs, including Q8 and D8.
 */
export function spinBComponents(so: ClassicalSpringerData): readonly SpinComponent[] {
  return Object.freeze(
    so.classes.map((c) => {
      const odd = c.partition.filter((part) => part % 2 !== 0);
      const covered = new Set(odd).size === odd.length;
      const soOrder = c.componentGroupOrder;
      const points = Array.from({ length: soOrder }, (_, i) => i);
      let order = soOrder;
      let classNames = [...c.componentClassNames];
      let characterNames = c.componentCharacterNames;
      let phases: SpinComponent['phases'] = Object.freeze([]);
      const classSizes = Array<number>(soOrder).fill(1);

      if (covered) {
        // Only the identity in the SO quotient has two conjugacy classes above it.
        // The commutator pairing on even subsets of an odd set is nondegenerate.
        order *= 2;
        points.splice(1, 0, 0);
        classNames = ['1', 'z', ...c.componentClassNames.slice(1).map((name) => `lift(${name})`)];
        classSizes.fill(2);
        classSizes[0] = 1;
        classSizes.splice(1, 0, 1);
        characterNames = Object.freeze([...characterNames.map((name) => `so:${name}`), 'z=-1']);
        phases = Object.freeze(['-1']);
      }

      if (!Number.isSafeInteger(order)) {
        throw new RangeError('Spin component group exceeds safe indexing');
      }

      const characters = c.componentCharacters.map((row) =>
        Object.freeze(points.map((point) => CyclotomicNumber.of(row[point]))),
      );

      if (covered) {
        const dimension = 2n ** BigInt((odd.length - 1) / 2);
        characters.push(
          Object.freeze(
            points.map((point, a) => {
              if (point !== 0) {
                return CyclotomicNumber.of(0);
              }

              if (a === 0) {
                return CyclotomicNumber.of(dimension);
              }

              return CyclotomicNumber.of(-dimension);
            }),
          ),
        );
      }

      return Object.freeze({
        covered,
        order,
        soOrder,
        phases,
        soPoints: Object.freeze(points),
        classNames: Object.freeze(classNames),
        classSizes: Object.freeze(classSizes),
        retainedClasses: Object.freeze(points.map((_, i) => i)),
        characterNames,
        activeCharacters: Object.freeze(characters.map((_, i) => i)),
        characters: Object.freeze(characters),
        weights: Object.freeze(classSizes.map((size) => new Rational(size, order))),
      });
    }),
  );
}
