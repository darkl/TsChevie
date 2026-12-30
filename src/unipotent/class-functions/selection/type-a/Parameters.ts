import { phase } from '../../irreducible/type-a/intermediate/OrbitProfiles.js';
import { q as X } from '../../../../algebra/LaurentPolynomial.js';
import { gcd, modularInverse, Rational } from '../../../../algebra/Rational.js';
import type {
  IntermediateTypeAClassFamily as Column,
  IntermediateTypeARowFamily as Row,
} from '../../irreducible/type-a/intermediate/CatalogTypes.js';
import { mod } from '../../irreducible/type-a/intermediate/CentralKernel.js';
import { centralLattice } from '../../irreducible/type-a/intermediate/CentralLattice.js';
import { intermediateTypeACatalog } from '../../irreducible/type-a/intermediate/IntermediateCatalog.js';
import { classes, rows } from '../../irreducible/type-a/intermediate/Representatives.js';
import { integer, polynomial, turn, type NativePoint } from '../Exact.js';
import {
  interchangeable,
  type OrdinaryDeterminantParameters,
  type OrdinaryParameterValues,
  type ParameterModel,
} from '../Parameters.js';
import type { OrdinaryTypeADomain } from './Types.js';

function description(
  f: Row | Column,
  domain: OrdinaryTypeADomain,
  image: boolean,
): OrdinaryDeterminantParameters {
  const { slots, order: h, step } = domain;
  const row = 'index' in f;
  const twist = row && f.domain.kernelOrder === 1;
  const weights = slots.map((s) => s.partition.reduce((n, x) => n + x, 0));
  // Prefer a linear pivot, and a primitive equation within each degree.
  let pivot = 0;
  for (const [i, s] of slots.entries()) {
    if (
      s.degree < slots[pivot].degree ||
      (s.degree === slots[pivot].degree && (twist || weights[i] <= weights[pivot]))
    ) {
      pivot = i;
    }
  }
  const free = slots.flatMap((s, i) => (i !== pivot || s.degree > 1 ? [i] : []));
  const normStrides = slots.map(({ degree: d }) =>
    polynomial(
      X.pow(d)
        .sub(step ** d)
        .divExact(X.sub(step))
        .mul(h * step ** (d - 1)),
    ),
  );
  const peers = interchangeable(
    slots.map((s) => JSON.stringify([s.degree, s.partition, s.residue])),
  );
  const inversion =
    h === 1 &&
    f.domain.dimension === 2 &&
    (slots.length === 2 || slots[0].degree === 2) &&
    ((row &&
      (twist || (domain.central.extensionCount === 1 && domain.central.variables.length === 0))) ||
      (!row && f.determinantExponent === 0));
  const excludePowers: number[] = [];
  if (inversion && twist) {
    excludePowers.push(2);
  } else if (inversion) {
    excludePowers.push(4);
  }
  let prefix = 'x',
    method: OrdinaryDeterminantParameters['method'] = 'determinant';
  if (row) {
    prefix = 'k';
  }
  if (twist) {
    method = 'common-twist';
  }
  let sign: 1 | -1 = 1;
  if (((h - 1) * (f.domain.dimension / h)) % 2 !== 0) {
    sign = -1;
  }
  let extension: 'derived' | 'select' | 'zero' = 'zero';
  if (!image && twist) {
    extension = 'derived';
  } else if (domain.central.extensionCount > 1) {
    extension = 'select';
  }
  let target: OrdinaryDeterminantParameters['target'];
  if (row) {
    target = { scalar: 'negative-weight', centralTrivial: image, extension };
  } else {
    target = { exponent: f.determinantExponent, obstruction: f.obstruction };
  }
  let index = 0;
  const expansion = slots.flatMap(({ period, copies, rotation, slope, stride }, slot) =>
    Array.from({ length: copies }, (_, copy) => ({
      slot,
      copy,
      period,
      name: prefix + ++index,
      step,
      rotation,
      shift: new Rational(copy, h).toString(),
      slope,
      stride,
    })),
  );
  return {
    kind: 'determinant',
    domain,
    method,
    pivot,
    free,
    weights,
    sign,
    modulus: polynomial(X.sub(step)),
    ...(!twist && { roots: { weight: weights[pivot], divisor: h } }),
    target,
    normStrides,
    interchangeable: peers,
    inversion,
    excludePowers,
    exclusions: ['short-period', 'intersecting-orbits', 'larger-stabilizer'],
    expansion,
  };
}

function chart(plan: OrdinaryDeterminantParameters, q: bigint, n: number) {
  const {
    domain: { step, slots, order },
    pivot,
    sign,
    weights,
    free,
    method,
  } = plan;
  const Q = q - BigInt(step),
    h = BigInt(order);
  const moduli = slots.map((s) => q ** BigInt(s.degree) - BigInt(step ** s.degree));
  const strides = slots.map((s, i) => h * BigInt(step ** (s.degree - 1)) * (moduli[i] / Q));
  const w = BigInt(weights[pivot]);
  const roots = gcd(w, Q / h);
  const residue = BigInt(slots[pivot].residue);
  function twist(starts: readonly bigint[], t: bigint) {
    return starts.map((x, i) => mod(x + t * strides[i], moduli[i]));
  }
  // Each compressed orbit contributes its signed norm. The product of all
  // h translates introduces (-1)^(h-1) once for each compressed eigenvalue.
  function determinant(starts: readonly bigint[]) {
    return starts.reduce(
      (s, k, i) => s + k * BigInt(weights[i]),
      (BigInt(Number(sign === -1)) * Q) / 2n,
    );
  }
  function encode(starts: readonly bigint[]): OrdinaryParameterValues {
    const common = method === 'common-twist';
    let digits = starts;
    if (common) {
      digits = twist(starts, -(starts[pivot] / strides[pivot]));
    }
    const values = free.map((i) => {
      if (i !== pivot) {
        return String(digits[i]);
      }
      if (common) {
        return String(digits[i] / h);
      }
      return String(digits[i] / Q);
    });
    return {
      values,
      ...(!common && roots > 1n && { root: Number((digits[pivot] % Q) / (Q / roots)) }),
    };
  }
  function decode(input: OrdinaryParameterValues, base: bigint) {
    const { values, root, central } = input;
    if (values.length !== free.length) {
      throw new RangeError('Supply one value per free parameter');
    }
    const starts = slots.map(() => 0n);
    for (const [j, i] of free.entries()) {
      const x = integer(values[j]);
      if (x < 0n || x >= moduli[i] || (i === pivot && x >= moduli[i] / Q)) {
        throw new RangeError('Parameter outside its cyclic range');
      }
      starts[i] = x;
    }
    const target = plan.target;
    const extension = central?.extension;
    if ('scalar' in target && target.extension === 'select') {
      if (
        extension === undefined ||
        !Number.isSafeInteger(extension) ||
        extension < 0 ||
        extension >= plan.domain.central.extensionCount
      ) {
        throw new RangeError('Choose a central extension');
      }
    } else if (extension !== undefined) {
      throw new RangeError('No independent extension on this chart');
    }
    if (method === 'common-twist') {
      if (root !== undefined) {
        throw new RangeError('No root choice on a twist chart');
      }
      starts[pivot] = residue + h * starts[pivot];
      const d = gcd(BigInt(n), Q);
      const rhs = -base - determinant(starts);
      const s = mod(rhs, d);
      if ('scalar' in target && target.centralTrivial && s !== 0n) {
        throw new RangeError('The finite centre must act trivially');
      }
      // These d solutions differ by the allowed determinant twists.
      const t = mod(((rhs - s) / d) * modularInverse(BigInt(n) / d, Q / d), Q / d);
      return { starts: twist(starts, t), extension: Number(s) };
    }
    if (
      (roots > 1n &&
        (root === undefined || !Number.isSafeInteger(root) || root < 0 || BigInt(root) >= roots)) ||
      (roots === 1n && root !== undefined)
    ) {
      throw new RangeError('Choose a valid determinant root index');
    }
    let desired = -base - BigInt(plan.domain.central.kernelOrder) * BigInt(extension ?? 0);
    if ('exponent' in target) {
      desired = BigInt(target.exponent);
    }
    starts[pivot] = residue + Q * starts[pivot];
    const rhs = desired - determinant(starts);
    if (rhs % (h * roots) !== 0n) {
      throw new RangeError('Inconsistent determinant and residue conditions');
    }
    const m = Q / (h * roots);
    const z = mod((rhs / (h * roots)) * modularInverse(w / roots, m), m);
    starts[pivot] += h * (z + BigInt(root ?? 0) * m);
    return { starts, extension: extension ?? 0 };
  }
  return { encode, decode };
}

/** Use the adjoint kernel to divide the special columns by rational scalars.
 * The original family ID still fixes the special (unfused) determinant mark. */
function imageColumn(f: Column) {
  const { dimension, form, fieldIndex } = f.domain;
  const branch = intermediateTypeACatalog(dimension, form, { kernelOrder: dimension }).branch(
    fieldIndex,
  );
  for (const c of branch.classFamilies(f.profile)) {
    if (c.obstruction === 0) {
      return c;
    }
  }
  throw new Error('Missing lifting adjoint class');
}

export function determinantModel(
  f: Row | Column,
  domain: OrdinaryTypeADomain,
  image: boolean,
): ParameterModel {
  let plan: OrdinaryDeterminantParameters | undefined;
  let adjoint: Column | undefined;
  const describe = () => (plan ??= description(f, domain, image));
  function setup(q: bigint) {
    const l = centralLattice(f.domain, q);
    const p = describe();
    const { encode, decode } = chart(p, q, f.domain.dimension);
    function column() {
      if ('index' in f) {
        throw new Error('Expected a column');
      }
      if (image) {
        return (adjoint ??= imageColumn(f));
      }
      return f;
    }
    function turns(exponents: readonly bigint[]) {
      return exponents.map((x, i) => phase(f.domain.step, q, f.expanded[i].degree, x).toString());
    }
    function rowValue(r: ReturnType<Row['specialize']>) {
      const weight = r.torusWeight.map(String),
        extension = r.extension;
      const data = {
        ...(weight.length > 0 && { weight }),
        ...('extension' in p.target && p.target.extension === 'select' && { extension }),
      };
      let parameters = encode(r.starts);
      if (Object.keys(data).length > 0) {
        parameters = { ...parameters, central: data };
      }
      const point = {
        fieldSize: String(q),
        character: r.starts.map(String),
        central: { weight, extension },
      };
      return {
        point,
        parameters,
        expanded: { turns: turns(r.exponents), scalarWeight: String(r.scalarWeight) },
      };
    }
    function classValue(c: ReturnType<Column['specialize']>) {
      const central = { torus: c.torus.map(String) };
      let parameters = encode(c.starts);
      if (c.torus.length > 0) {
        parameters = { ...parameters, central };
      }
      const point = { fieldSize: String(q), classCoordinates: c.starts.map(String), central };
      return {
        point,
        parameters,
        expanded: { turns: turns(c.exponents), scalar: String(c.scalar) },
      };
    }
    function read(starts: readonly bigint[], central: NativePoint['central']) {
      if ('index' in f) {
        const torusWeight = l.weight(central?.weight).torusWeight;
        let extension = central?.extension;
        if (image) {
          extension = 0;
        }
        if (extension === undefined) {
          // A missing choice can be inferred only when the lift admits exactly one.
          const first = f.specialize(q, { starts, torusWeight });
          if (
            BigInt(first.extension) + l.Q / gcd(BigInt(f.domain.kernelOrder), l.Q) <
            BigInt(f.domain.determinantIndex)
          ) {
            throw new RangeError('Choose an explicit central extension');
          }
          return rowValue(first);
        }
        return rowValue(f.specialize(q, { starts, torusWeight, extension }));
      }
      const torus = central?.torus ?? l.torus(f.obstruction, central?.digits);
      return classValue(column().specialize(q, { starts, torus }));
    }
    function fromParameters(input: OrdinaryParameterValues) {
      const { central } = input;
      const dual = 'index' in f;
      const rank = f.domain.frobenius.length;
      const { weight, torus, digits } = central ?? {};
      if (
        (dual && (torus !== undefined || digits !== undefined)) ||
        (!dual && weight !== undefined) ||
        (torus !== undefined && digits !== undefined) ||
        (digits !== undefined && digits.length !== rank) ||
        (rank > 0 &&
          ((dual && weight === undefined) ||
            (!dual && torus === undefined && digits === undefined)))
      ) {
        throw new RangeError('Supply the central coordinates for this side');
      }
      const w = l.weight(weight?.map(integer)).torusWeight;
      const base = f.domain.kernelCoordinates.reduce((a, b, i) => a + b * w[i], 0n);
      const { starts, extension } = decode(input, base);
      return read(starts, {
        weight: w,
        extension,
        torus: torus?.map(turn),
        digits: digits?.map(integer),
      });
    }
    function* points() {
      if ('index' in f) {
        for (const row of rows(l, f)) {
          if (!image || row.extension === 0) {
            yield rowValue(row);
          }
        }
      } else {
        const c = column();
        for (const item of classes(centralLattice(c.domain, q), c)) {
          yield classValue(item);
        }
      }
    }
    return { read, points, fromParameters };
  }
  return {
    describe,
    points: (q) => setup(q).points(),
    fromParameters: (q, input) => setup(q).fromParameters(input),
    fromPoint: (x) =>
      setup(x.fieldSize).read('index' in f ? x.character : x.coordinates, x.central),
  };
}
