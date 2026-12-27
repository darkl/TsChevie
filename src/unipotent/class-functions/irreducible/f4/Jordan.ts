import { smithNormalForm } from '../../../../algebra/IntegerLattice.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial as Fraction } from '../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { rationalValue, valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import {
  greenTable,
  unipotentClasses,
  type ExactSymbolicValueTable,
} from '../../../green/ValueTables.js';
import type { LocalComponent } from '../odd-symplectic/LocalTraces.js';
import type { F4ClassFamily } from './Catalog.js';
import { productIndices } from '../../../products/ProductCombinatorics.js';
import { returnPolynomial, type Factor } from './Factors.js';

/** Component information additional to the native unipotent column. Exponents use positive Lang transport. */
export type F4JordanMark =
  | { readonly kind: 'cyclic'; readonly order: number; readonly exponent: number }
  | {
      readonly kind: 'four-cycle';
      readonly exponent: number;
      /** Partition of the Frobenius element in S4 at the pure unipotent part. */
      readonly unipotentPart: '1111' | '4' | '22';
      /** D8 class of the same element at s²u, with u unchanged. */
      readonly squareComponent: '1' | 'rotation' | 'r²';
    }
  | {
      readonly kind: 'dihedral';
      readonly central: boolean;
      readonly rotation: boolean;
      /** Frobenius class in the centre of D₈, when central. */
      readonly centralClass?: '1' | 'r²' | undefined;
    };

/** A rational class of su for every admissible orbit of s. Sizes refer to one class. */
export interface F4JordanClass {
  readonly domain: F4ClassFamily;
  /** Factor labels in embedded component order, followed by @j on a cyclic fibre. */
  readonly label: string;
  readonly mark: F4JordanMark | undefined;
  /** Sign of the split isotropic flag sum on the genuine Spin₉ support. */
  readonly splitFlag?: 1 | -1 | undefined;
  /** Intrinsic S₄ parity on the 42 × 2 support in the native symplectic frame. */
  readonly transpositionSign?: 1 | -1 | undefined;
  readonly semisimple: boolean;
  readonly centralizerOrder: LaurentPolynomial;
  readonly classSize: Fraction;
  readonly multiplicity: Fraction;
}

interface SignedComponent {
  /** Simply connected Sp component after setting the external transvection to a square. */
  readonly symplectic?: LocalComponent | undefined;
}

export interface MarkedColumn extends SignedComponent {
  readonly family: F4JordanClass;
  /** Ordinary Green columns on the factors, with quotient marks forgotten. */
  readonly columns: readonly number[];
}

interface LocalClass extends SignedComponent {
  readonly size: Fraction;
  readonly labels: readonly string[];
  readonly columns: readonly number[];
}

function productClasses(
  tables: readonly ExactSymbolicValueTable[],
  factors: readonly Factor[],
): LocalClass[] {
  return productIndices(tables.map((t) => t.columnNames.length)).map((columns) => {
    const labels = tables.map((t, i) => t.columnNames[columns[i]]);
    const sizes = tables.map((t, i) =>
      returnPolynomial(t.cardClass[columns[i]], factors[i].exchange),
    );
    return { labels, columns, size: rationalValue(valueProduct(sizes)) };
  });
}

// In (Sp × SL₂)/⟨(−1,−1)⟩ the determinant comparison on both factors is simultaneous.
// For trivial external unipotent use the adjoint columns. For a regular transvection fix
// its square class to +, leaving exactly the simply connected Sp columns.
function symplecticClasses(
  factors: readonly Factor[],
  i: number,
  cover: ExactSymbolicValueTable,
): LocalClass[] {
  const tables = factors.map((f) => f.model.green);
  const j = 1 - i;
  const adjoint = tables[i];
  const result = productClasses(tables, factors).filter((c) => c.labels[j] === '11');
  tables[i] = cover;
  for (const c of productClasses(tables, factors)) {
    if (c.labels[j] !== '2') {
      continue;
    }
    const columns = [...c.columns];
    const support = cover.classes[columns[i]][0];
    const merged = adjoint.classes.flatMap(([s], a) => (s === support ? [a] : []));
    let index = merged[0];
    if (merged.length > 1) {
      // The adjoint quotient identifies simultaneous changes on the even
      // chain lengths with odd multiplicity. In rank ≤3 only 42 changes
      // two signs, and their product survives.
      const label = c.labels[i];
      let name = label;
      if (label.startsWith('42(')) {
        const signs = label.slice(3, -1).split(',');
        name = '42(11)';
        if (signs[0] !== signs[1]) {
          name = '42(2)';
        }
      }
      index = adjoint.columnNames.indexOf(name);
    }
    if (index === undefined || index < 0) {
      throw new Error('Missing adjoint fusion of a symplectic column');
    }
    columns[i] = index;
    const [geometric, component] = cover.classes[c.columns[i]];
    result.push({ ...c, columns, symplectic: { geometric, component } });
  }
  return result;
}

// Only type A products require extra cyclic fibres. On a regular block of
// length b the connected centralizer kills b times the corresponding central
// weight. Compute the component order in the ambient character lattice by
// taking the Smith index of the simple roots inside the Jordan blocks.
function cyclicOrder(domain: F4ClassFamily, factors: readonly Factor[], labels: readonly string[]) {
  if (domain.componentOrder === 1 || factors.some((f) => f.model.type !== 'A')) {
    return 1;
  }
  const roots: number[][] = [];
  for (const [i, f] of factors.entries()) {
    const chains = [f.roots];
    if (f.exchange) {
      chains.splice(0, 1, ...f.roots.map((k) => [k]));
    }
    for (const chain of chains) {
      let start = 0;
      for (const part of labels[i]) {
        const length = Number(part);
        for (const k of chain.slice(start, start + length - 1)) {
          roots.push([...domain.centralizer.W.simpleroots[k]]);
        }
        start += length;
      }
    }
  }
  if (roots.length === 0) {
    return 1;
  }
  const { diagonal } = smithNormalForm(roots, 4);
  return Number(diagonal[roots.length - 1][roots.length - 1]);
}

// Section 9.1. The parity of χ₁ distinguishes the two central lifts
// over 531. At 42 × 2 integrality of the same character fixes A₃₀.
function transpositionSign(domain: F4ClassFamily, label: string): 1 | -1 | undefined {
  if (domain.type !== 'C3+A1' || !label.startsWith('42(') || !label.endsWith(',2')) {
    return undefined;
  }
  if (label.startsWith('42(11,') === (domain.field.qMod12 % 4 === 1)) {
    return 1;
  }
  return -1;
}

function flagMark(domain: F4ClassFamily, label: string): 1 | -1 | undefined {
  if (domain.type === 'B4') {
    if (label.endsWith('(1)')) {
      return 1;
    }
    if (label.endsWith('(z)')) {
      return -1;
    }
  }
  return undefined;
}

function component(
  domain: F4ClassFamily,
  label: string,
  order: number,
  j: number,
  flag: 1 | -1 | undefined,
): F4JordanMark | undefined {
  if (order === 4) {
    return {
      kind: 'four-cycle',
      exponent: j,
      unipotentPart: (['1111', '4', '22', '4'] as const)[j],
      squareComponent: (['1', 'rotation', 'r²', 'rotation'] as const)[j],
    };
  }
  if (order > 1) {
    return { kind: 'cyclic', order, exponent: j };
  }
  if (label.startsWith('531(')) {
    let centralClass: '1' | 'r²' | undefined;
    if (flag !== undefined) {
      centralClass = 'r²';
      if (flag === (-1) ** ((domain.field.qMod12 - 1) / 2)) {
        centralClass = '1';
      }
    }
    return {
      kind: 'dihedral',
      centralClass,
      central: flag !== undefined,
      rotation: label === '531(lift(11,2))',
    };
  }
  return undefined;
}

/** Expand centralizer columns, counting the split classes of a central quotient individually. */
export function jordanColumns(): (
  domain: F4ClassFamily,
  factors: readonly Factor[],
) => readonly MarkedColumn[] {
  const covers = new Map<number, ExactSymbolicValueTable>();
  return (domain, factors) => {
    const result: MarkedColumn[] = [];
    const i = factors.findIndex((f) => f.model.type === 'C');
    let classes;
    if (i >= 0 && factors.length === 2) {
      const rank = factors[i].roots.length;
      let cover = covers.get(rank);
      if (!cover) {
        cover = greenTable(unipotentClasses(rootdatum('sp', rank * 2), 0), { exact: true });
        covers.set(rank, cover);
      }
      classes = symplecticClasses(factors, i, cover);
    } else {
      classes = productClasses(
        factors.map((f) => f.model.green),
        factors,
      );
    }
    for (const { labels, columns, size, symplectic } of classes) {
      const n = cyclicOrder(domain, factors, labels);
      const denominator = size.denominator * BigInt(n);
      const classSize = new Fraction(domain.classSize.mul(size.numerator), denominator);
      const centralizerOrder = domain.centralizerOrder.mul(denominator).divExact(size.numerator);
      for (let j = 0; j < n; j++) {
        let label = labels.join(',') || '1';
        if (n > 1) {
          label += '@' + j;
        }
        const splitFlag = flagMark(domain, label);
        const mark = component(domain, label, n, j, splitFlag);
        if (mark !== undefined) {
          Object.freeze(mark);
        }
        const family = Object.freeze({
          transpositionSign: transpositionSign(domain, label),
          domain,
          label,
          mark,
          splitFlag,
          semisimple: size.equals(1),
          multiplicity: domain.multiplicity,
          classSize,
          centralizerOrder,
        });
        result.push({ family, columns, symplectic });
      }
    }
    return result;
  };
}
