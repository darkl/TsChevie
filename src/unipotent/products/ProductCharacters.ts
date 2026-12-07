// Cartesian character and family conventions follow MIT Chevie.jl src/Uch.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { CyclotomicHalfPolynomial } from '../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../algebra/CyclotomicNumber.js';
import { safeNumber } from '../../algebra/Rational.js';
import { ReeFrobenius } from '../../rootdata/ReeFrobenius.js';
import { RootDatumProduct } from '../../rootdata/RootDatumProduct.js';
import type {
  ExactUnipotentCharacterProvider,
  ExactUnipotentHarishChandraSeries,
  ExactUnipotentCharacterFamily,
} from '../ExactCharacterTypes.js';
import { directFactors, explicitFactors, type DirectFactor } from '../../rootdata/DirectFactors.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import {
  productIndex,
  productIndices,
  productName,
  productPermutation,
  productPhase,
} from './ProductCombinatorics.js';
import { directFactorOrbits } from '../../rootdata/DirectFactorOrbits.js';
import { factorOrbitCharacters } from './FactorOrbitCharacters.js';
import { unipotentCharacters } from '../UnipotentCharacters.js';
import type {
  UnipotentCharacterProvider,
  UnipotentCharacterParameter,
  UnipotentHarishChandraSeries,
  ProductCharacterParameter,
} from '../UnipotentCharacterTypes.js';

function seriesProduct(
  catalogs: readonly (readonly ExactUnipotentHarishChandraSeries[])[],
  lengths: readonly number[],
  factors: readonly DirectFactor[],
): readonly ExactUnipotentHarishChandraSeries[] {
  return Object.freeze(
    productIndices(catalogs.map((c) => c.length)).map((tuple) => {
      const series = tuple.map((v, i) => catalogs[i][v]);
      let record: ExactUnipotentHarishChandraSeries = {
        relativeRank: series.reduce((n, s) => n + s.relativeRank, 0),
        relativeCartan: exactCartan(series.map((s) => s.relativeCartan)),
        levi: Object.freeze(series.flatMap((s, i) => s.levi.map((v) => factors[i].rootIndices[v]))),
        characterIndices: Object.freeze(
          productIndices(series.map((s) => s.characterIndices.length)).map((a) =>
            productIndex(
              a.map((v, i) => series[i].characterIndices[v]),
              lengths,
            ),
          ),
        ),
        parameterExponents: Object.freeze(series.flatMap((s) => [...s.parameterExponents])),
        cuspidalName: productName(series.map((s) => s.cuspidalName)),
        frobeniusEigenvalue: productPhase(series.map((s) => s.frobeniusEigenvalue)),
      };
      const permutation = productPermutation(series);

      if (permutation !== undefined) {
        record = { ...record, relativeFrobenius: permutation };
      }

      return Object.freeze(record);
    }),
  );
}

function exactCartan(
  matrices: readonly (readonly (readonly CyclotomicNumber[])[])[],
): readonly (readonly CyclotomicNumber[])[] {
  const n = matrices.reduce((sum, m) => sum + m.length, 0);
  const result = Array.from({ length: n }, () =>
    Array.from({ length: n }, () => CyclotomicNumber.of(0)),
  );
  let offset = 0;

  for (const m of matrices) {
    for (const [i, row] of m.entries()) {
      for (const [j, value] of row.entries()) {
        result[offset + i][offset + j] = value;
      }
    }
    offset += m.length;
  }

  return Object.freeze(result.map((r) => Object.freeze(r)));
}

function liftSeries(s: UnipotentHarishChandraSeries): ExactUnipotentHarishChandraSeries {
  return Object.freeze({
    ...s,
    relativeCartan: Object.freeze(
      s.relativeCartan.map((r) => Object.freeze(r.map(CyclotomicNumber.of))),
    ),
    parameterExponents: Object.freeze(s.parameterExponents.map((v) => 2 * v)),
  });
}

function exactFactor(
  f: DirectFactor,
  degree: number = 1,
): ExactUnipotentCharacterProvider<UnipotentCharacterParameter> {
  if (f.input instanceof ReeFrobenius) {
    return unipotentCharacters(f.input);
  }

  const c = unipotentCharacters(f.input);
  const lifted = Object.freeze({
    characters: Object.freeze(
      c.characters.map((r) =>
        Object.freeze({
          ...r,
          degree: CyclotomicHalfPolynomial.of(r.degree),
          fakeDegree: CyclotomicHalfPolynomial.of(r.fakeDegree),
        }),
      ),
    ),
    harishChandraSeries: Object.freeze(c.harishChandraSeries.map(liftSeries)),
    almostHarishChandraSeries: Object.freeze(c.almostHarishChandraSeries.map(liftSeries)),
    families: Object.freeze(
      c.families.map((r) =>
        Object.freeze({
          ...r,
          fourier: Object.freeze(
            r.fourier.map((row) => Object.freeze(row.map(CyclotomicNumber.of))),
          ),
        }),
      ),
    ),
  });
  return factorOrbitCharacters(lifted, degree, c.group.semisimpleRank);
}

function exactProduct(
  factors: readonly DirectFactor[],
  degrees: readonly number[] = factors.map(() => 1),
): ExactUnipotentCharacterProvider<ProductCharacterParameter> {
  const catalogs = factors.map((f, i) => exactFactor(f, degrees[i]));
  const lengths = catalogs.map((c) => c.characters.length);
  const characters = Object.freeze(
    productIndices(lengths).map((tuple) => {
      const records = tuple.map((v, i) => catalogs[i].characters[v]);
      const degree = records.reduce((p, r) => p.mul(r.degree), new CyclotomicHalfPolynomial([1]));
      const fakeDegree = records.reduce(
        (p, r) => p.mul(r.fakeDegree),
        new CyclotomicHalfPolynomial([1]),
      );

      return Object.freeze({
        name: productName(records.map((c) => c.name)),
        parameter: Object.freeze({
          kind: 'product' as const,
          factors: Object.freeze(records.map((c) => c.parameter)),
        }),
        degree,
        fakeDegree,
        a: records.reduce((n, r) => n + r.a, 0),
        A: records.reduce((n, r) => n + r.A, 0),
        frobeniusEigenvalue: productPhase(records.map((r) => r.frobeniusEigenvalue)),
      });
    }),
  );
  const families: ExactUnipotentCharacterFamily[] = productIndices(
    catalogs.map((c) => c.families.length),
  ).map((tuple) => {
    const records = tuple.map((v, i) => catalogs[i].families[v]);
    const rows = productIndices(records.map((r) => r.characterIndices.length));

    return Object.freeze({
      name: productName(records.map((r) => r.name)),
      characterIndices: Object.freeze(
        rows.map((a) =>
          productIndex(
            a.map((v, i) => records[i].characterIndices[v]),
            lengths,
          ),
        ),
      ),
      labels: Object.freeze(rows.map((a) => productName(a.map((v, i) => records[i].labels[v])))),
      fourier: Object.freeze(
        rows.map((a) =>
          Object.freeze(
            rows.map((b) =>
              records.reduce((n, r, i) => n.mul(r.fourier[a[i]][b[i]]), CyclotomicNumber.of(1)),
            ),
          ),
        ),
      ),
      specialCharacter: productIndex(
        records.map((r) => r.specialCharacter),
        lengths,
      ),
      cospecialCharacter: productIndex(
        records.map((r) => r.cospecialCharacter),
        lengths,
      ),
    });
  });
  families.sort((a, b) => Math.min(...a.characterIndices) - Math.min(...b.characterIndices));

  return Object.freeze({
    characters,
    families: Object.freeze(families),
    harishChandraSeries: seriesProduct(
      catalogs.map((c) => c.harishChandraSeries),
      lengths,
      factors,
    ),
    almostHarishChandraSeries: seriesProduct(
      catalogs.map((c) => c.almostHarishChandraSeries),
      lengths,
      factors,
    ),
  });
}

/** Standalone tensor catalogs require no class records, Green factors or ICC matrices. */
export function productCharacterProvider(
  group: RootDatum,
  coset?: RootDatumCoset,
): UnipotentCharacterProvider {
  let factors: readonly DirectFactor[];
  let degrees: readonly number[] | undefined;
  let orbits: ReturnType<typeof directFactorOrbits> = [];
  if (coset !== undefined) {
    orbits = directFactorOrbits(group, coset);
  }
  if (coset !== undefined && orbits.some((o) => o.extensionDegree > 1)) {
    factors = orbits.map((o) => {
      const roots: number[] = [];
      let block = [...o.rootIndices];
      for (let k = 0; k < o.extensionDegree; k++) {
        roots.push(...block);
        block = block.map((r) => coset.phi[r]);
      }
      return { input: o.input, rootIndices: Object.freeze(roots) };
    });
    degrees = orbits.map((o) => o.extensionDegree);
  } else {
    factors = directFactors(group, coset);
  }
  const exact = exactProduct(factors, degrees);
  const project = (s: ExactUnipotentHarishChandraSeries): UnipotentHarishChandraSeries =>
    Object.freeze({
      ...s,
      relativeCartan: Object.freeze(
        s.relativeCartan.map((r) => Object.freeze(r.map((v) => safeNumber(v.toBigInt())))),
      ),
      parameterExponents: Object.freeze(s.parameterExponents.map((v) => v / 2)),
    });

  return Object.freeze({
    ...exact,
    characters: Object.freeze(
      exact.characters.map((c) =>
        Object.freeze({
          ...c,
          degree: c.degree.toRationalPolynomial(),
          fakeDegree: c.fakeDegree.toRationalPolynomial(),
        }),
      ),
    ),
    families: Object.freeze(
      exact.families.map((f) =>
        Object.freeze({
          ...f,
          fourier: Object.freeze(f.fourier.map((r) => Object.freeze(r.map((v) => v.toRational())))),
        }),
      ),
    ),
    harishChandraSeries: Object.freeze(exact.harishChandraSeries.map(project)),
    almostHarishChandraSeries: Object.freeze(exact.almostHarishChandraSeries.map(project)),
  });
}

/** Standalone exact tensor catalog for explicitly specified factor Frobenius data. */
export class ProductUnipotentCharacters
  implements ExactUnipotentCharacterProvider<ProductCharacterParameter>
{
  /** Original explicit product; its factors retain ordinary and exceptional Frobenius separately. */
  readonly productFrobenius: RootDatumProduct;
  /** Original integral direct-sum datum, including every factor's central directions. */
  readonly group: RootDatum;
  /** Cartesian factor characters with exact cyclotomic half-power degree and fake-degree polynomials. */
  readonly characters: ExactUnipotentCharacterProvider<ProductCharacterParameter>['characters'];
  /** Cartesian actual induction series; Hecke exponents use v=sqrt(q), twice ordinary q exponents. */
  readonly harishChandraSeries: readonly ExactUnipotentHarishChandraSeries[];
  /** Cartesian almost-character series, distinct from actual Harish–Chandra induction. */
  readonly almostHarishChandraSeries: readonly ExactUnipotentHarishChandraSeries[];
  /** Tensor Fourier blocks with global Cartesian character indices. */
  readonly families: readonly ExactUnipotentCharacterFamily[];

  /**
   * Tensor standalone factor character catalogs in Cartesian order, last factor fastest.
   * Degree/fake-degree scalars use exact cyclotomic half-powers; Fourier entries are exact cyclotomics.
   * Every parameter retains its factor's convention, and Hecke exponents use v=sqrt(q).
   * The input's actual integral direct sum and each original factor Frobenius are retained.
   * @throws RangeError if a factor has no supported standalone character catalog.
   */
  constructor(input: RootDatumProduct) {
    const data = exactProduct(explicitFactors(input));
    this.productFrobenius = input;
    this.group = input.W;
    this.characters = data.characters;
    this.harishChandraSeries = data.harishChandraSeries;
    this.almostHarishChandraSeries = data.almostHarishChandraSeries;
    this.families = data.families;
    Object.freeze(this);
  }
}
