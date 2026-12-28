import { gcd } from '../../algebra/Rational.js';
import { Coxeter, type Word } from '../../coxeter/Coxeter.js';
import { HeckeAlgebra } from '../HeckeAlgebra.js';
import { ProductVector } from '../characters/products/TableIndex.js';
import type {
  HeckeCharacterProvider,
  HeckeCharacterProviderFactory,
  HeckeFactorParameter,
} from '../characters/HeckeCharacterTypes.js';
import { exceptionalClassLookup } from './ExceptionalClasses.js';
import type { WeylFactor } from './Factor.js';

interface PowerData {
  readonly primePowerMaps: Readonly<Record<number, readonly number[]>>;
}

/** Match meaningful native fields, independent of record key order. */
function same(a: HeckeFactorParameter, b: HeckeFactorParameter): boolean {
  if (a.family !== b.family || !('kind' in a) || !('kind' in b) || a.kind !== b.kind) {
    return false;
  }
  if (a.kind === 'class' && b.kind === 'class') {
    return a.name === b.name && a.order === b.order;
  }
  if (a.kind === 'character' && b.kind === 'character') {
    let ai: number | undefined, bi: number | undefined;
    if ('index' in a) {
      ai = a.index;
    }
    if ('index' in b) {
      bi = b.index;
    }
    return a.degree === b.degree && a.bInvariant === b.bInvariant && ai === bi;
  }
  return false;
}

function locate(axis: readonly HeckeFactorParameter[], p: HeckeFactorParameter): bigint {
  const i = axis.findIndex((x) => same(x, p));
  if (i < 0) {
    throw new RangeError('Parameter is outside the native Weyl axis');
  }
  return BigInt(i);
}

function factor(
  group: Coxeter,
  frame: readonly number[],
  provider: HeckeCharacterProvider,
  powers: PowerData,
): WeylFactor {
  const size = BigInt(provider.rowLabels.length),
    generators = Array<number>(frame.length);
  for (const [j, s] of group.cartantype[0][1].entries()) {
    generators[s] = frame[j];
  }
  const lookup = exceptionalClassLookup(group, provider.classWords);
  const rows = new ProductVector(size, (index) => {
    const i = Number(index),
      parameter = provider.rowParameters[i];
    if (!('kind' in parameter) || parameter.kind !== 'character') {
      throw new Error('Invalid exceptional row');
    }
    return Object.freeze({
      index,
      parameter,
      label: provider.rowLabels[i],
      degree: BigInt(parameter.degree),
    });
  });
  const columns = new ProductVector(size, (index) => {
    const j = Number(index),
      parameter = provider.columnParameters[j];
    if (!('kind' in parameter) || parameter.kind !== 'class') {
      throw new Error('Invalid exceptional column');
    }
    return Object.freeze({
      index,
      parameter,
      label: provider.columnLabels[j],
      word: Object.freeze(provider.classWords[j].map((s) => generators[s])),
      order: BigInt(parameter.order),
      centralizer: provider.centralizers[j],
      classSize: provider.classSizes[j],
    });
  });
  return Object.freeze({
    family: provider.family,
    size,
    order: group.orderBigInt,
    trivial: 0n,
    row: (i: bigint) => rows.at(i),
    column: (j: bigint) => columns.at(j),
    classOf: (word: Word) =>
      lookup(
        word.map((s) => {
          const local = generators.indexOf(s);
          if (local < 0) {
            throw new RangeError('Generator is outside the exceptional component');
          }
          return local;
        }),
      ),
    rowIndex: (p: HeckeFactorParameter) => locate(provider.rowParameters, p),
    classIndex: (p: HeckeFactorParameter) => locate(provider.columnParameters, p),
    value(i: bigint, j: bigint): bigint {
      const trace =
        provider.value?.(Number(i), Number(j)) ?? provider.values()[Number(i)][Number(j)];
      return trace.evaluate({}).toBigInt();
    },
    power(j: bigint, k: bigint): bigint {
      const order = columns.at(j).order;
      k = ((k % order) + order) % order;
      if (k === 0n) {
        return 0n;
      }
      let index = Number(j);
      for (const [p, map] of Object.entries(powers.primePowerMaps)) {
        const prime = BigInt(p);
        while (k % prime === 0n) {
          index = map[index];
          k /= prime;
        }
      }
      // Weyl characters are rational-valued. A remaining exponent coprime
      // to the element order fixes its class, by Galois action and column separation.
      if (gcd(k, columns.at(BigInt(index)).order) !== 1n) {
        throw new Error('Missing native exceptional prime power map');
      }
      return BigInt(index);
    },
  });
}

/** Load just one selected exceptional family, preserving the native ordinary root choice. */
export async function exceptionalWeylFactor(
  type: string,
  frame: readonly number[],
): Promise<WeylFactor> {
  let create: HeckeCharacterProviderFactory, powers: PowerData;
  if (type === 'G' && frame.length === 2) {
    const [p, d] = await Promise.all([
      import('../characters/G2CharacterProvider.js'),
      import('./data/G2Powers.js'),
    ]);
    create = p.g2CharacterProvider;
    powers = d;
  } else if (type === 'F' && frame.length === 4) {
    const [p, d] = await Promise.all([
      import('../characters/f4/F4CharacterProvider.js'),
      import('./data/F4Powers.js'),
    ]);
    create = p.f4CharacterProvider;
    powers = d;
  } else if (type === 'E' && frame.length === 6) {
    const [p, d] = await Promise.all([
      import('../characters/e6/E6CharacterProvider.js'),
      import('./data/E6Powers.js'),
    ]);
    create = p.e6CharacterProvider;
    powers = d;
  } else if (type === 'E' && frame.length === 7) {
    const [p, d] = await Promise.all([
      import('../characters/e7/E7CharacterProvider.js'),
      import('./data/E7Powers.js'),
    ]);
    create = p.e7CharacterProvider;
    powers = d;
  } else if (type === 'E' && frame.length === 8) {
    const [p, d] = await Promise.all([
      import('../characters/e8/E8CharacterProvider.js'),
      import('./data/E8Powers.js'),
    ]);
    create = p.e8CharacterProvider;
    powers = d;
  } else {
    throw new RangeError('Unsupported finite crystallographic Weyl component');
  }
  const local = new Coxeter(type, frame.length),
    provider = create(new HeckeAlgebra(local, 1), {});
  if (provider === undefined) {
    throw new Error('Missing ordinary specialization of a Weyl provider');
  }
  return factor(local, frame, provider, powers);
}
