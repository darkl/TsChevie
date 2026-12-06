// Component conventions: MIT Chevie.jl tbl/weylbc.jl and tbl/weyld.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Clifford cover criterion: Lusztig, Character sheaves on disconnected groups, II, §14.1.
import { CyclotomicNumber } from '../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../algebra/Rational.js';
import type { ClassicalSpringerData } from '../springer/ClassicalSpringer.js';
import type { SpinComponent, SpinPhase } from './SpinComponents.js';

/**
 * Character table of a nondegenerate Clifford double cover of an elementary
 * abelian quotient. Each covered support has one faithful character, of degree
 * sqrt(|quotient|), vanishing off {1,z}. Noncentral conjugacy classes are {x,zx}.
 * The character table applies to both extraspecial signs; it does not specify
 * element orders. The supplied phase records the upstairs volume character.
 */
export function cliffordComponents(
  base: ClassicalSpringerData,
  coveredSupports: readonly boolean[],
  phase: SpinPhase,
  prefix: 'so' | 'pso',
): readonly SpinComponent[] {
  return Object.freeze(
    base.classes.map((c, index) => {
      const covered = coveredSupports[index];
      const baseOrder = c.componentGroupOrder;
      const points = Array.from({ length: baseOrder }, (_, i) => i);
      let order = baseOrder;
      let classNames = [...c.componentClassNames];
      let characterNames = c.componentCharacterNames;
      let phases: SpinComponent['phases'] = Object.freeze([]);
      const classSizes = Array<number>(baseOrder).fill(1);

      if (covered) {
        order *= 2;
        points.splice(1, 0, 0);
        classNames = ['1', 'z', ...c.componentClassNames.slice(1).map((name) => `lift(${name})`)];
        classSizes.fill(2);
        classSizes[0] = 1;
        classSizes.splice(1, 0, 1);
        characterNames = Object.freeze([
          ...characterNames.map((name) => `${prefix}:${name}`),
          'z=-1',
        ]);
        phases = Object.freeze([phase]);
      }

      if (!Number.isSafeInteger(order)) {
        throw new RangeError('Spin component group exceeds safe indexing');
      }

      const characters = c.componentCharacters.map((row) =>
        Object.freeze(points.map((point) => CyclotomicNumber.of(row[point]))),
      );

      if (covered) {
        let dimension = 1n;

        while (dimension * dimension < BigInt(baseOrder)) {
          dimension *= 2n;
        }

        if (dimension * dimension !== BigInt(baseOrder)) {
          throw new Error('Clifford quotient must have square order');
        }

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
        baseOrder,
        phases,
        basePoints: Object.freeze(points),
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
