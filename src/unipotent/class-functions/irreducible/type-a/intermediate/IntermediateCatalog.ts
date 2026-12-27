import { characteristicPolynomial } from '../../../../../algebra/CharacteristicPolynomial.js';
import { finiteField } from '../../../../../algebra/FiniteField.js';
import { q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { gcd, integer } from '../../../../../algebra/Rational.js';
import { RationalLaurentPolynomial as Polynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { valueQuotient } from '../../../../green/factorization/GreenPolynomials.js';
import { unitaryOrderProduct } from '../../../../type-a/TypeAProducts.js';
import { divisors } from '../../../catalogs/DeterminantCounts.js';
import { rationalClassSize } from '../../../catalogs/PrimaryCounting.js';
import {
  addClassCounts,
  scaleClassCount,
} from '../../../catalogs/projective/ProjectiveTraceCounts.js';
import { unitaryCentralizerOrder } from '../../../catalogs/UnitaryClassCatalog.js';
import {
  generalLinearOrder,
  generalLinearCentralizerOrder,
} from '../../../GeneralLinearClasses.js';
import type { TypeACentralQuotient } from '../IntermediateTypeA.js';
import { linearCharacterDomain } from '../LinearCharacterDomain.js';
import { orderedTraceDegree } from '../ordered/LinearTraceDomain.js';
import type {
  IntermediateTypeAForm,
  IntermediateTypeAClassLift,
  IntermediateTypeARowLift,
  IntermediateTypeABranch,
  IntermediateTypeACatalog,
  IntermediateTypeAClass,
  IntermediateTypeAClassFamily,
  IntermediateTypeAClassStarts,
  IntermediateTypeADomain,
  IntermediateTypeAField,
  IntermediateTypeAMarks,
  IntermediateTypeAProfile,
  IntermediateTypeARow,
  IntermediateTypeARowFamily,
  IntermediateTypeARowStarts,
  IntermediateTypeAValue,
} from './CatalogTypes.js';
import { centralKernel, mod, requiredPrimePart } from './CentralKernel.js';
import { centralLattice, type CentralLattice } from './CentralLattice.js';
import { orderedValue, character } from './Evaluation.js';
import { determinantDistribution } from './OrbitCounts.js';
import { profiles, common, compress, exponent, spectrum, translated } from './OrbitProfiles.js';
import { classes, rows, classAt, rowAt, normalizedStarts } from './Representatives.js';

function fieldIndex(n: number, step: number, field: bigint): number {
  return Number(gcd(BigInt(2 * n), field - BigInt(step)));
}

interface Data {
  readonly domain: IntermediateTypeADomain;
  readonly centralOrder: LaurentPolynomial;
  readonly groupOrder: LaurentPolynomial;
  readonly group: TypeACentralQuotient;
}

function families({ domain, centralOrder, groupOrder, group }: Data): IntermediateTypeABranch {
  const {
    dimension: n,
    step,
    kernelOrder: m,
    scalarKernel,
    obstructionCount: g,
    determinantIndex: ell,
  } = domain;
  const D = common(n, domain.fieldIndex);
  const distribution = determinantDistribution(domain);
  const period = q.sub(step);
  let cached: CentralLattice | undefined;

  function lattice(field: number | bigint) {
    const size = integer(field);
    if (fieldIndex(n, step, size) !== domain.fieldIndex) {
      throw new RangeError('The field size belongs to a different determinant branch');
    }
    if (!cached || cached.q !== size) {
      cached = centralLattice(domain, size);
    }
    return cached;
  }

  function* classFamilies(
    selected?: IntermediateTypeAProfile,
  ): Generator<IntermediateTypeAClassFamily, void, undefined> {
    for (const profile of profiles(domain, selected)) {
      const data = spectrum(domain, profile);
      const { expanded } = data;
      const counts = distribution(profile);
      const markCount = expanded.reduce((r, p) => p.partition.reduce(common, r), ell);
      const stabilizer = common(scalarKernel, profile.order);

      let full = generalLinearCentralizerOrder(expanded);
      if (step === -1) {
        full = unitaryCentralizerOrder({ primary: expanded });
      }
      const centralizerOrder = full
        .divExact(period)
        .mul(centralOrder)
        .mul(markCount * stabilizer);
      const classSize = rationalClassSize(groupOrder, centralizerOrder);

      for (let obstruction = 0; obstruction < g; obstruction++) {
        const determinantExponent = (n / m) * obstruction;
        const count = counts[determinantExponent % D];
        if (count.isZero) {
          continue;
        }
        const multiplicity = scaleClassCount(
          valueQuotient([count, centralOrder], period),
          D * stabilizer,
          g,
        );
        for (let labelPower = 0; labelPower < markCount; labelPower++) {
          const family: IntermediateTypeAClassFamily = {
            ...data,
            markCount,
            obstruction,
            labelPower,
            determinantExponent,
            stabilizer,
            centralizerOrder,
            classSize,
            multiplicity,
            specialize(
              size: number | bigint,
              input: IntermediateTypeAClassStarts,
            ): IntermediateTypeAClass {
              const l = lattice(size);
              return classAt(l, family, normalizedStarts(family, l.q, input.starts), input.torus);
            },
          };
          yield family;
        }
      }
    }
  }

  function* rowFamilies(
    selected?: IntermediateTypeAProfile,
  ): Generator<IntermediateTypeARowFamily, void, undefined> {
    for (const profile of profiles(domain, selected)) {
      const counts = distribution(profile);
      const count = counts
        .filter((_, i) => i % scalarKernel === 0)
        .reduce(addClassCounts, new Polynomial(0));
      if (count.isZero) {
        continue;
      }

      const data = spectrum(domain, profile);
      const order = common(ell, profile.order);
      const multiplicity = scaleClassCount(
        valueQuotient([count, centralOrder], period),
        scalarKernel * order,
      );
      let degree: Polynomial | undefined;
      for (let index = 0; index < order; index++) {
        const family: IntermediateTypeARowFamily = {
          ...data,
          order,
          index,
          multiplicity,
          get degree(): Polynomial {
            if (!degree) {
              const full = linearCharacterDomain(n, character(data.expanded), step);
              degree = orderedTraceDegree(full.degree, order);
            }
            return degree;
          },
          specialize(
            size: number | bigint,
            input: IntermediateTypeARowStarts,
          ): IntermediateTypeARow {
            const l = lattice(size);
            return rowAt(l, family, normalizedStarts(family, l.q, input.starts), input);
          },
          expression(
            column: IntermediateTypeAClassFamily,
            marks?: IntermediateTypeAMarks,
          ): IntermediateTypeAValue {
            return orderedValue(group, family, column, marks);
          },
        };
        yield family;
      }
    }
  }

  return { ...domain, classFamilies, rowFamilies };
}

function finite(branch: IntermediateTypeABranch, l: CentralLattice): IntermediateTypeAField {
  const { q: fieldSize } = l;

  function reduceClass(lift: IntermediateTypeAClassLift): IntermediateTypeAClass {
    const { primary, exponents } = lift;
    const { starts, profile } = compress(branch, fieldSize, primary, exponents);
    const { obstruction, torus, shift } = l.liftClass(
      lift,
      exponent(primary, exponents.map(integer)),
    );
    for (const f of branch.classFamilies(profile)) {
      if (f.obstruction !== obstruction) {
        continue;
      }
      const mark = integer(lift.labelPower ?? 0) + integer(lift.originPower ?? 0);
      if (BigInt(f.labelPower) === mod(mark, BigInt(f.markCount))) {
        return classAt(l, f, translated(f, fieldSize, starts, shift), torus);
      }
    }
    throw new RangeError('No quotient class has this obstruction and decorated lift');
  }

  function reduceRow(lift: IntermediateTypeARowLift): IntermediateTypeARow {
    const { primary, exponents } = lift;
    const { starts, profile } = compress(branch, fieldSize, primary, exponents);
    const { extension, torusWeight, shift } = l.liftRow(
      lift,
      exponent(primary, exponents.map(integer)),
    );
    for (const f of branch.rowFamilies(profile)) {
      if (f.index === (lift.index ?? 0)) {
        return rowAt(l, f, translated(f, fieldSize, starts, shift), { torusWeight, extension });
      }
    }
    throw new RangeError('Choose an eligible quotient row and a valid constituent index');
  }

  return {
    fieldSize,
    branch,
    reduceClass,
    reduceRow,
    *classes(
      selected?: IntermediateTypeAProfile,
    ): Generator<IntermediateTypeAClass, void, undefined> {
      for (const family of branch.classFamilies(selected)) {
        yield* classes(l, family);
      }
    },
    *rows(selected?: IntermediateTypeAProfile): Generator<IntermediateTypeARow, void, undefined> {
      for (const family of branch.rowFamilies(selected)) {
        yield* rows(l, family);
      }
    },
  };
}

/**
 * Symbolic quotient classes and ordinary rows of (T × SL_n)/D in either form.
 * A branch fixes gcd(2n,q−ε). Its families compute exact multiplicities and
 * the full determinant permutation. Use at(q) only to resolve cyclic starts.
 * @throws RangeError for an incompatible dimension, form, kernel or field.
 * @example
 * const catalog = intermediateTypeACatalog(4, 'unitary', {kernelOrder:2});
 * const branch = catalog.branch(4);
 * const rows = branch.rowFamilies({order:4, primary:[{degree:1,partition:[1],residue:0}]});
 * Array.from(rows, r => r.index); // [0, 1]
 */
export function intermediateTypeACatalog(
  dimension: number,
  form: IntermediateTypeAForm,
  input: TypeACentralQuotient,
): IntermediateTypeACatalog {
  if (
    !Number.isSafeInteger(2 * dimension) ||
    !Number.isInteger(dimension) ||
    dimension < 1 ||
    (form !== 'linear' && form !== 'unitary')
  ) {
    throw new RangeError('Use a positive linear or unitary natural dimension');
  }

  let step: 1 | -1 = 1;
  let full = generalLinearOrder(dimension);
  if (form === 'unitary') {
    step = -1;
    full = unitaryOrderProduct(dimension).shift((dimension * (dimension - 1)) / 2);
  }

  const kernel = centralKernel(dimension, step, input);
  const group = { ...input, ...kernel };
  const centralOrder = characteristicPolynomial(kernel.frobenius);
  const groupOrder = full.divExact(q.sub(step)).mul(centralOrder);
  const fieldIndices = divisors(2 * dimension);
  const required = requiredPrimePart(kernel, step);
  const cache = new Map<number, IntermediateTypeABranch>();

  function branch(index: number): IntermediateTypeABranch {
    if (!fieldIndices.includes(index)) {
      throw new RangeError('Choose a positive divisor of twice the natural dimension');
    }
    const cached = cache.get(index);
    if (cached) {
      return cached;
    }

    const obstructionCount = common(kernel.kernelOrder, index);
    const scalarKernel = Number(kernel.kernelCoordinates.reduce(gcd, BigInt(obstructionCount)));
    const determinantIndex = common(dimension / kernel.kernelOrder, index);
    const domain = {
      ...kernel,
      dimension,
      form,
      step,
      fieldIndex: index,
      requiredPrimePart: required,
      obstructionCount,
      scalarKernel,
      determinantIndex,
    };
    const result = families({ domain, group, groupOrder, centralOrder });
    cache.set(index, result);
    return result;
  }

  return {
    dimension,
    form,
    groupOrder,
    centralOrder,
    fieldIndices,
    branch,
    at(size: number | bigint): IntermediateTypeAField {
      const field = finiteField(size, 0);
      const active = branch(fieldIndex(dimension, step, field.q));
      return finite(active, centralLattice(active, field.q));
    },
  };
}
