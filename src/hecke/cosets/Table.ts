import { safeNumber } from '../../algebra/Rational.js';
import { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import { equalMatrices } from '../../algebra/Matrix.js';
import type { Word } from '../../coxeter/Coxeter.js';
import { permutationOrder } from '../../coxeter/WeylEnumeration.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import { HeckeElement } from '../HeckeElement.js';
import type {
  HeckeFactorOptions,
  HeckeCharacterTableOptions,
} from '../characters/HeckeCharacterTypes.js';
import { heckeFactors } from '../characters/products/Factors.js';
import {
  ProductVector,
  tableIndex,
  exactFactorIndices,
  resourceBound,
} from '../characters/products/TableIndex.js';
import type { WeylTableIndex } from '../weyl/Types.js';
import { checkedWord } from '../weyl/Words.js';
import { orbitWord, type CosetContext } from '../weyl/cosets/Context.js';
import type {
  WeylCosetTable,
  WeylCosetRow,
  WeylCosetColumn,
  WeylCosetParameter,
} from '../weyl/cosets/tables/Types.js';
import type {
  HeckeCosetTable,
  HeckeCosetOptions,
  HeckeCosetExtension,
  HeckeCosetRepresentation,
} from './Types.js';
import type { GenericLocalContext, GenericLocalProvider } from './LocalTypes.js';

async function localProvider(context: GenericLocalContext): Promise<GenericLocalProvider> {
  const { orbit } = context,
    theta = orbit.returnDiagram;
  if (theta.every((s, i) => s === i)) {
    return (await import('./Split.js')).splitProvider(context);
  }
  if (orbit.base.table.family === 'A') {
    return (await import('./Opposition.js')).oppositionProvider(context, '2A');
  }
  if (orbit.base.table.family === 'E6') {
    return (await import('./Opposition.js')).oppositionProvider(context, '2E6');
  }
  if (orbit.base.table.family === 'D' && permutationOrder(theta) === 2n) {
    return (await import('./TwistedD.js')).twistedDProvider(context);
  }
  if (orbit.base.table.family === 'D' && permutationOrder(theta) === 3n) {
    return (await import('./Triality.js')).trialityProvider(context);
  }
  throw new RangeError('Unsupported finite crystallographic coset return action');
}
interface Selection {
  readonly extension: HeckeCosetExtension;
  value(column: bigint): P;
}
class GenericTable implements HeckeCosetTable {
  readonly algebra: HeckeAlgebra;
  readonly coset: RootDatumCoset;
  readonly ordinary: WeylCosetTable;
  readonly size: bigint;
  readonly #context: CosetContext;
  readonly #locals: readonly GenericLocalProvider[];
  readonly #modelOptions: HeckeCharacterTableOptions;
  readonly #rows: ProductVector<Selection>;

  constructor(
    algebra: HeckeAlgebra,
    coset: RootDatumCoset,
    ordinary: WeylCosetTable,
    context: CosetContext,
    locals: readonly GenericLocalProvider[],
    choices: readonly HeckeFactorOptions[],
  ) {
    this.algebra = algebra;
    this.coset = coset;
    this.ordinary = ordinary;
    this.size = ordinary.size;
    this.#context = context;
    this.#locals = locals;
    const factors = Array<HeckeFactorOptions>(context.factors.length);
    context.orbits.forEach((orbit, i) => {
      for (const k of orbit.components) {
        factors[k] = choices[i];
      }
    });
    this.#modelOptions = Object.freeze({ factors: Object.freeze(factors) });
    this.#rows = new ProductVector(this.size, (i) => this.#select(i));
    Object.freeze(this);
  }
  #index(i: WeylTableIndex): bigint {
    return tableIndex(i, this.ordinary.factorSizes, this.size);
  }
  #select(i: bigint): Selection {
    const row = this.ordinary.row(i),
      indices = exactFactorIndices(i, this.ordinary.factorSizes);
    const locals = this.#locals.map((provider, k) => provider.extension(indices[k]));
    const normalizations = Object.freeze(
      locals.map((local, k) =>
        Object.freeze({
          ...local.normalization,
          components: this.#context.orbits[k].components,
        }),
      ),
    );
    let model: Promise<HeckeCosetRepresentation> | undefined;
    const traceWord = (word: Word): P =>
      this.#context.orbits.reduce(
        (p, orbit, k) => p.mul(locals[k].trace(orbitWord(this.#context, orbit, word))),
        P.of(1),
      );
    const extension: HeckeCosetExtension = Object.freeze({
      table: this,
      row,
      normalizations,
      trace: (input: Word | HeckeElement): P => {
        if (input instanceof HeckeElement) {
          if (input.algebra !== this.algebra) {
            throw new RangeError('A coset trace requires the same parent Hecke algebra');
          }
          return input.terms.reduce(
            (sum, term) => sum.add(traceWord(term.word).mul(term.coefficient)),
            P.of(0),
          );
        }
        return traceWord(checkedWord(input, this.algebra.group.rank.length));
      },
      model: () =>
        (model ??= (async () => {
          safeNumber(row.degree);
          const [{ cosetAction }, { heckeCharacterTable }, actions] = await Promise.all([
            import('../representation/CosetAction.js'),
            import('../characters/HeckeCharacterTable.js'),
            Promise.all(locals.map((local) => local.model())),
          ]);
          return cosetAction(
            { algebra: this.algebra, factors: this.#context.factors, orbits: this.#context.orbits },
            row.degree,
            this.#context.ordinary.row(row.ordinaryIndex).label,
            () => this.#context.ordinary.size,
            actions,
            { extension },
            () => heckeCharacterTable(this.algebra, this.#modelOptions),
          );
        })()),
    });
    return {
      extension,
      value: (j: bigint): P => {
        const columns = exactFactorIndices(j, this.ordinary.factorSizes);
        return locals.reduce((value, local, k) => value.mul(local.value(columns[k])), P.of(1));
      },
    };
  }
  row(i: WeylTableIndex): WeylCosetRow {
    return this.ordinary.row(i);
  }
  column(i: WeylTableIndex): WeylCosetColumn {
    return this.ordinary.column(i);
  }
  rowIndex(p: WeylCosetParameter): bigint {
    return this.ordinary.rowIndex(p);
  }
  classIndex(p: WeylCosetParameter): bigint {
    return this.ordinary.classIndex(p);
  }
  rows(): Generator<WeylCosetRow, void, undefined> {
    return this.ordinary.rows();
  }
  columns(): Generator<WeylCosetColumn, void, undefined> {
    return this.ordinary.columns();
  }
  extension(i: WeylTableIndex): HeckeCosetExtension {
    return this.#rows.at(this.#index(i)).extension;
  }
  trace(i: WeylTableIndex, input: Word | HeckeElement): P {
    return this.extension(i).trace(input);
  }
  value(i: WeylTableIndex, j: WeylTableIndex): P {
    return this.#rows.at(this.#index(i)).value(this.#index(j));
  }
}

/** Validate the based action and load only its component-cycle providers. */
export async function genericCosetTable(
  algebra: HeckeAlgebra,
  coset: RootDatumCoset,
  options: HeckeCosetOptions,
): Promise<HeckeCosetTable> {
  if (!equalMatrices(algebra.group.cartan, coset.W.cartan)) {
    throw new RangeError('A Hecke coset requires the same based Cartan matrix');
  }
  for (const s of algebra.group.rank) {
    const target = coset.phi[s];
    if (algebra.parameters[s].some((p, i) => !p.equals(algebra.parameters[target][i]))) {
      throw new RangeError('Ordered Hecke parameters must be invariant under the diagram action');
    }
  }
  const [{ cosetData }, { nativeCosetTable }, { weylCosetTable }] = await Promise.all([
    import('../weyl/cosets/Data.js'),
    import('../weyl/cosets/tables/Table.js'),
    import('../weyl/cosets/Factory.js'),
  ]);
  const { context, characters } = await cosetData(coset);
  const ordinary = await nativeCosetTable(context, characters, weylCosetTable);
  const { factors, maxTraceStates, ...defaults } = options,
    count = context.orbits.length;
  if (factors !== undefined && factors.length !== count) {
    throw new RangeError('Supply one factor root choice per component cycle');
  }
  const choices = Object.freeze(
    context.orbits.map((_, i) => Object.freeze({ ...defaults, ...factors?.[i] })),
  );
  const parts = heckeFactors(algebra, {}),
    limit = resourceBound(maxTraceStates, 100000n);
  const locals = await Promise.all(
    context.orbits.map(async (orbit, i) => {
      const axes = await orbit.provider.axes();
      return localProvider({
        algebra: parts[orbit.components[0]].algebra,
        orbit,
        axes,
        options: choices[i],
        maxStates: limit,
      });
    }),
  );
  return new GenericTable(algebra, coset, ordinary, context, locals, choices);
}
