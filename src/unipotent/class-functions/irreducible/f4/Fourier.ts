import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { RationalLaurentPolynomial as Fraction } from '../../../../algebra/RationalLaurentPolynomial.js';
import { f4CharacterData } from '../../../exceptional/F4Characters.js';
import { valueProduct, rationalValue } from '../../../green/factorization/GreenPolynomials.js';
import { productIndices } from '../../../products/ProductCombinatorics.js';
import type { F4CharacterSeries } from './Catalog.js';
import { greenProduct, returnPolynomial, type Factor, type LocalModel } from './Factors.js';
import type { MarkedColumn } from './Jordan.js';
import { localWeyl, type LocalWeyl, type TorusType } from './Weyl.js';
import type { F4ParameterDomain } from './Parameters.js';

/** Local Weyl types and Green factors for one embedded centralizer. */
export interface Frame {
  readonly factors: readonly Factor[];
  readonly weyl: LocalWeyl;
}

/** A class with its Green column and the almost values of the ambient unipotent series. */
export interface Column extends MarkedColumn, Frame {
  /** Project the ambient Weyl character onto the twisted local tori. */
  principal(slot: number): Value;
}

/** Local labels and the principal projection of a member of a rational series. */
export interface Row extends Frame {
  readonly domain: F4CharacterSeries;
  readonly label: string;
  readonly indices: readonly number[];
  readonly degree: Fraction;
  readonly uniform: boolean;
  /** Weights include the Jordan sign and 1 / |C_W(wF)|. */
  expansion(): readonly { readonly torus: TorusType; readonly weight: Rational }[];
}

/** Use the subgroup in the supplied lattice, even for twists acting only on the centre. */
export function frame(domain: F4ParameterDomain, factors: readonly Factor[]): Frame {
  return { factors, weyl: localWeyl(domain, factors) };
}

/** Principal almost characters by local Weyl fusion, with rational class-size weights. */
export function withPrincipal(data: Frame, column: MarkedColumn): Column {
  let terms: readonly { column: number; green: Value }[] | undefined;
  const memo = new Map<number, Value>();
  return {
    ...data,
    ...column,
    principal(slot: number): Value {
      let value = memo.get(slot);
      if (value === undefined) {
        const phi = f4CharacterData().characters[slot];
        terms ??= data.weyl.types().map((t) => ({
          column: t.ambient,
          green: greenProduct(data.factors, t.rows, column.columns).scale(
            new Rational(t.size, data.weyl.order),
          ),
        }));
        value = terms.reduce((s, t) => s.add(t.green.scale(phi[t.column])), new Value([]));
        memo.set(slot, value);
      }
      return value;
    },
  };
}

/** Sum just the first 25 almost coordinates of an ambient unipotent character. */
export function principalPart(model: LocalModel, index: number, column: Column): Value {
  let result = new Value([]);
  for (let i = 0; i < model.principal; i++) {
    const c = model.fourier[i][index];
    if (c.numerator !== 0n) {
      result = result.add(column.principal(i).scale(c));
    }
  }
  return result;
}

function expansion(data: Frame, indices: readonly number[], degree: Fraction, ambient: LocalModel) {
  const tori = [];
  let atOne = new Value([]);
  for (const torus of data.weyl.types()) {
    let weight = new Rational(torus.size, data.weyl.order);
    for (const [i, { model }] of data.factors.entries()) {
      weight = weight.mul(model.traces[indices[i]][torus.rows[i]]);
    }
    if (weight.numerator !== 0n) {
      atOne = atOne.add(ambient.green.scalar[torus.ambient][0].scale(weight));
      tori.push({ torus, weight });
    }
  }
  // The Jordan sign includes the central torus. The positive degree also
  // fixes the preferred sign on graph cosets. Check every coefficient.
  const polynomial = rationalValue(atOne.toRationalPolynomial());
  if (polynomial.numerator.coefficient(polynomial.degree) < 0n) {
    if (!polynomial.equals(new Fraction(degree.numerator.neg(), degree.denominator))) {
      throw new Error('Incorrect signed Jordan degree in split F4');
    }
    for (const term of tori) {
      term.weight = term.weight.neg();
    }
  } else if (!polynomial.equals(degree)) {
    throw new Error('Incorrect Jordan degree in split F4');
  }
  return tori;
}

/** Construct unipotent labels on the dual centralizer, one per Frobenius orbit of factors. */
export function jordanRows(domain: F4CharacterSeries, data: Frame, ambient: LocalModel): Row[] {
  const { factors } = data;
  return productIndices(factors.map((f) => f.model.labels.length)).map((indices) => {
    const label = factors.map((f, i) => f.model.labels[indices[i]]).join(',') || '1';
    const degrees = factors.map(({ model, exchange }, i) =>
      returnPolynomial(model.degrees[indices[i]], exchange),
    );
    const degree = rationalValue(valueProduct([domain.semisimpleDegree, ...degrees]));
    const uniform = factors.every(({ model }, i) =>
      model.fourier.slice(model.principal).every((r) => r[indices[i]].numerator === 0n),
    );
    let terms: ReturnType<typeof expansion> | undefined;
    return {
      domain,
      label,
      degree,
      uniform,
      indices,
      ...data,
      expansion() {
        terms ??= expansion(data, indices, degree, ambient);
        return terms;
      },
    };
  });
}
