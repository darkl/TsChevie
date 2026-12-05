// Component bases follow MIT Chevie.jl tbl/weylf4.jl and tbl/weyl2f4.jl.
// Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { CyclotomicNumber } from '../algebra/CyclotomicNumber.js';
import type { UnipotentClass } from './UnipotentFamily.js';

interface IntegralComponentCharacters {
  readonly classSizes: readonly bigint[];
  readonly characters: readonly (readonly bigint[])[];
}

// Ordinary component characters in the class provider's declared bases.
// C2 rows are sign,trivial; S3 rows are sign,standard,trivial.
// D8 uses signed-cycle order 11.,1.1,.11,2.,.2; S4 uses 1111,211,22,31,4.
const integralComponents: ReadonlyMap<number, IntegralComponentCharacters> = new Map([
  [
    1,
    Object.freeze({
      classSizes: Object.freeze([1n]),
      characters: Object.freeze([Object.freeze([1n])]),
    }),
  ],
  [
    2,
    Object.freeze({
      classSizes: Object.freeze([1n, 1n]),
      characters: Object.freeze([Object.freeze([1n, -1n]), Object.freeze([1n, 1n])]),
    }),
  ],
  [
    6,
    Object.freeze({
      classSizes: Object.freeze([1n, 3n, 2n]),
      characters: Object.freeze([
        Object.freeze([1n, -1n, 1n]),
        Object.freeze([2n, 0n, -1n]),
        Object.freeze([1n, 1n, 1n]),
      ]),
    }),
  ],
  [
    8,
    Object.freeze({
      classSizes: Object.freeze([1n, 2n, 1n, 2n, 2n]),
      characters: Object.freeze([
        Object.freeze([1n, 1n, 1n, -1n, -1n]),
        Object.freeze([2n, 0n, -2n, 0n, 0n]),
        Object.freeze([1n, -1n, 1n, -1n, 1n]),
        Object.freeze([1n, 1n, 1n, 1n, 1n]),
        Object.freeze([1n, -1n, 1n, 1n, -1n]),
      ]),
    }),
  ],
  [
    24,
    Object.freeze({
      classSizes: Object.freeze([1n, 6n, 3n, 8n, 6n]),
      characters: Object.freeze([
        Object.freeze([1n, -1n, 1n, 1n, -1n]),
        Object.freeze([3n, -1n, -1n, 0n, 1n]),
        Object.freeze([2n, 0n, 2n, -1n, 0n]),
        Object.freeze([3n, 1n, -1n, 0n, -1n]),
        Object.freeze([1n, 1n, 1n, 1n, 1n]),
      ]),
    }),
  ],
]);

/** Exact component or component-coset characters in their declared geometric row basis. */
export interface F4ComponentCharacters {
  readonly classSizes: readonly bigint[];
  readonly characters: readonly (readonly CyclotomicNumber[])[];
  readonly geometricCharacterIndices: readonly number[];
}

const componentCache = new Map<number, F4ComponentCharacters>();

/**
 * Return component characters in the split F4 geometric basis or its Ree D8 coset.
 * geometricCharacterIndices maps table rows back to full geometric local systems.
 * Class sizes sum to |A(u)|, including the three D8 twisted classes of sizes 4,2,2.
 * @throws RangeError for a component outside the implemented F4 bases.
 */
export function f4ComponentCharacters(support: UnipotentClass): F4ComponentCharacters {
  if (support.componentFrobenius !== undefined) {
    if (support.componentGroupOrder !== 8) {
      throw new RangeError('Unsupported exceptional F4 component Frobenius');
    }

    return d8CosetCharacters();
  }

  const order = support.componentGroupOrder;
  let result = componentCache.get(order);

  if (result === undefined) {
    const integral = integralComponents.get(order);

    if (integral !== undefined) {
      result = Object.freeze({
        classSizes: integral.classSizes,
        geometricCharacterIndices: Object.freeze(integral.characters.map((_, i) => i)),
        characters: Object.freeze(
          integral.characters.map((row) => Object.freeze(row.map(CyclotomicNumber.of))),
        ),
      });
    } else {
      if (order !== 3 && order !== 4) {
        throw new RangeError('Unsupported F4 component character table');
      }

      // These bad-characteristic cyclic bases put the trivial character first;
      // unlike C2 above, both axes are literal powers of the declared generator.
      result = Object.freeze({
        classSizes: Object.freeze(Array<bigint>(order).fill(1n)),
        geometricCharacterIndices: Object.freeze(Array.from({ length: order }, (_, i) => i)),
        characters: Object.freeze(
          Array.from({ length: order }, (_, a) =>
            Object.freeze(
              Array.from({ length: order }, (_, b) => CyclotomicNumber.rootOfUnity(order, a * b)),
            ),
          ),
        ),
      });
    }

    componentCache.set(order, result);
  }

  return result;
}

let twistedD8: F4ComponentCharacters | undefined;

function d8CosetCharacters(): F4ComponentCharacters {
  if (twistedD8 === undefined) {
    const root2 = CyclotomicNumber.rootOfUnity(8).add(CyclotomicNumber.rootOfUnity(8, -1));
    twistedD8 = Object.freeze({
      classSizes: Object.freeze([4n, 2n, 2n]),
      geometricCharacterIndices: Object.freeze([3, 2, 1]),
      characters: Object.freeze([
        Object.freeze([1, 1, 1].map(CyclotomicNumber.of)),
        Object.freeze([1, -1, -1].map(CyclotomicNumber.of)),
        Object.freeze([CyclotomicNumber.of(0), root2.neg(), root2]),
      ]),
    });
  }

  return twistedD8;
}
