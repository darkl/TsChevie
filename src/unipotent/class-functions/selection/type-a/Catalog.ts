import { determinantModel } from './Parameters.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { scaleClassCount } from '../../catalogs/projective/ProjectiveTraceCounts.js';
import type {
  IntermediateTypeABranch,
  IntermediateTypeAClassFamily as Column,
  IntermediateTypeARowFamily as Row,
} from '../../irreducible/type-a/intermediate/CatalogTypes.js';
import { intermediateTypeACatalog } from '../../irreducible/type-a/intermediate/IntermediateCatalog.js';
import { determinantOrbitSupply } from '../../irreducible/type-a/intermediate/OrbitCounts.js';
import type { OrdinarySelectorOptions } from '../Types.js';
import { polynomial } from '../Exact.js';
import { coordinate } from '../Primary.js';
import { selector, type Entry } from '../Selection.js';
import { resolveTypeA } from './Branches.js';
import type { OrdinaryTypeAGroup, OrdinaryTypeADomain } from './Types.js';
import { projector } from './Projector.js';

function capacities({ profile, domain }: Row | Column) {
  const pools = new Map<string, { degree: number; residue: number; required: number }>();
  for (const { degree, residue } of profile.primary) {
    const key = degree + ',' + residue;
    const required = (pools.get(key)?.required ?? 0) + 1;
    pools.set(key, { degree, residue, required });
  }
  return Array.from(pools.values(), (p) => ({
    ...p,
    available: polynomial(determinantOrbitSupply(p.degree, p.residue, profile.order, domain.step)),
  }));
}

// Starts describe both the class and dual spectra. The signed orbit period,
// affine expansion and translation permutation are computed by the native catalog.
function spectrum(f: Row | Column, image: boolean) {
  const {
    profile: { order },
    domain: d,
    coordinates,
    permutation,
  } = f;
  const slots = coordinates.map(({ modulus: _, ...c }) => ({
    ...c,
    slope: polynomial(c.slope),
    stride: polynomial(c.stride),
  }));
  let translationOrder = d.determinantIndex,
    extensionCount = d.determinantIndex;
  let prefix = 'k',
    torus = 'w';
  if ('obstruction' in f) {
    prefix = 'j';
    torus = 't';
    if (!image) {
      translationOrder = d.obstructionCount;
    }
  }
  if (image) {
    extensionCount = 1;
  }
  const domain: OrdinaryTypeADomain = {
    kind: 'determinant',
    order,
    step: d.step,
    slots,
    permutation,
    translationOrder,
    central: {
      kernelOrder: d.kernelOrder,
      kernelCoordinates: d.kernelCoordinates.map(String),
      frobenius: d.frobenius,
      variables: d.frobenius.map((_, i) => torus + (i + 1)),
      extensionCount,
      obstructionCount: d.obstructionCount,
    },
  };
  const label = slots
    .map((p) => p.degree + ':[' + p.partition.join() + ']@' + p.residue)
    .join(' | ');
  const inputs = coordinates.map((c, i) =>
    coordinate({ name: prefix + (i + 1), modulus: c.modulus }),
  );
  return {
    model: determinantModel(f, domain, image),
    series: 'h=' + order,
    label,
    domain,
    inputs,
    capacities: capacities(f),
  };
}

function rowEntry(f: Row, image: boolean, multiplicity: RationalLaurentPolynomial): Entry<Row> {
  const { index, order, profile } = f;
  const data = spectrum(f, image);
  return {
    ...data,
    native: f,
    label: data.label + ' constituent ' + index + '/' + order,
    marks: [{ kind: 'constituent', index, order, stride: profile.order / order }],
    degree: polynomial(f.degree),
    multiplicity: polynomial(multiplicity),
  };
}

function* rows(
  branch: IntermediateTypeABranch,
  image: boolean,
): Generator<Entry<Row>, void, undefined> {
  if (!image) {
    for (const f of branch.rowFamilies()) {
      yield rowEntry(f, false, f.multiplicity);
    }
    return;
  }
  // A scalar-trivial GL/GU lift is an adjoint row. Exactly d/h such
  // lifts give the same restriction, with h ordered constituents.
  const { dimension, form, fieldIndex, determinantIndex: d } = branch;
  const adjoint = intermediateTypeACatalog(dimension, form, { kernelOrder: dimension }).branch(
    fieldIndex,
  );
  for (const lift of adjoint.rowFamilies()) {
    const { profile } = lift;
    const count = scaleClassCount(lift.multiplicity, profile.order, d);
    for (const f of branch.rowFamilies(profile)) {
      yield rowEntry(f, true, count);
    }
  }
}

function* columns(
  branch: IntermediateTypeABranch,
  image: boolean,
): Generator<Entry<Column>, void, undefined> {
  for (const f of branch.classFamilies()) {
    const { markCount, labelPower, obstruction, determinantExponent } = f;
    const data = spectrum(f, image);
    let { multiplicity, stabilizer } = f;
    let centralizer = new RationalLaurentPolynomial(f.centralizerOrder);
    if (image) {
      // A scalar orbit has d/h special classes. The determinant
      // cut is unchanged, including when h>1 fixes a decorated lift.
      const d = branch.determinantIndex;
      stabilizer = f.profile.order;
      multiplicity = scaleClassCount(multiplicity, stabilizer, d);
      centralizer = scaleClassCount(centralizer, stabilizer, d);
    }
    yield {
      ...data,
      native: f,
      label: data.label + ' obstruction ' + obstruction + ' mark ' + labelPower + '/' + markCount,
      marks: [
        {
          kind: 'determinant-class',
          markCount,
          labelPower,
          obstruction,
          determinantExponent,
          stabilizer,
        },
      ],
      multiplicity: polynomial(multiplicity),
      centralizerOrder: polynomial(centralizer),
    };
  }
}

export function typeA(input: OrdinaryTypeAGroup, limits: OrdinarySelectorOptions) {
  const { group, field, branch } = resolveTypeA(input, limits);
  const image = group.kind === 'psl' || group.kind === 'psu';
  return selector(
    group,
    () => rows(branch, image),
    () => columns(branch, image),
    (r, c, selection) => projector(r, c, selection.determinant, field, image),
    field,
  );
}
