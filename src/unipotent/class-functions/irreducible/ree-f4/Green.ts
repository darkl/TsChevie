import { suzukiDirection, suzukiGreen } from '../torus-families/SuzukiLocal.js';
import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber as C } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import { ReeF4UnipotentFamily } from '../../../exceptional/ReeF4Provider.js';
import { reeF4UnipotentCharacterProvider } from '../../../exceptional/ReeF4UnipotentCharacters.js';
import { reeF4CharacterData } from '../../../exceptional/ReeF4Characters.js';
import { root2 } from '../../../exceptional/ReeField.js';
import type { ReeF4ClassFamily } from './Catalog.js';
import type { ReeF4Domain } from './Parameters.js';
import { group } from './Tori.js';

export const zero = new Value([]);
export const one = new Value([1]);
export const imaginary = C.rootOfUnity(4);
const Q = one.shift(1);
const d = Q.add(one.scale(-1));
const b = Q.add(one);
const c = Q.shift(1).add(d.scale(-1));

function providers() {
  // The ambient Frobenius here is always the pinned Ree isogeny. Read
  // the same exact rows, sizes and labels used by the general table assembler
  // directly from its characteristic-two family, before choosing Q.
  const provider = new ReeF4UnipotentFamily(group).valueProvider();
  const { columnNames } = provider;
  const V = {
    columnNames,
    rowNames: provider.unipotentRowNames,
    cardClass: provider.classSizes,
    scalar: provider.exactTable('unipotent'),
  };
  const R = { columnNames, scalar: provider.exactTable('green') };
  const U = reeF4UnipotentCharacterProvider(group.W);
  return { V, R, U };
}
let tables: ReturnType<typeof providers> | undefined;

/** Share the native Green, Fourier and already phased pure tables across parity branches. */
export function reeProviders(): ReturnType<typeof providers> {
  return (tables ??= providers());
}

function local(column: ReeF4ClassFamily) {
  const { label, domain } = column;
  switch (domain.factor) {
    case 'ambient': {
      const { R } = reeProviders();
      const j = R.columnNames.indexOf(label);
      return R.scalar.slice(0, domain.charts.length).map((row) => row[j]);
    }
    case 'torus':
      return [one];
    case 'SL2': {
      if (label === '1') {
        return [b, d.scale(-1)];
      }
      return [one, one];
    }
    case 'Suzuki':
      return suzukiGreen(label);
    case 'SU3': {
      if (label === '1') {
        return [b.mul(c), d.mul(c).scale(-1), d.mul(b).mul(b).scale(-1)];
      }
      if (label === 'transvection') {
        return [one, one.add(Q.scale(-2)), b];
      }
      return [one, one, one];
    }
  }
}

interface FourierColumn {
  readonly almost: readonly Value[];
  readonly uniform: readonly Value[];
  readonly ordinary: readonly Value[];
}

function principal(column: ReeF4ClassFamily, green: readonly Value[]) {
  const data = reeF4CharacterData();
  const { U } = reeProviders();
  const result = U.characters.map(() => zero);
  const indices = U.almostHarishChandraSeries[0].characterIndices;

  // The orbit size in (1) cancels the ambient Weyl denominator in (2).
  for (const [i, k] of indices.entries()) {
    let value = zero;
    for (const [j, { torus, localOrder }] of column.domain.charts.entries()) {
      value = value.add(green[j].scale(new Rational(data.characters[i][torus.index], localOrder)));
    }
    if (data.characterNorms[i] === 2n) {
      value = value.scale(root2);
    }
    result[k] = value;
  }
  return result;
}

/** Relative torus in d₀,d₋,d₊ order, also the offset from Green row 12. */
export function suzukiIndex(domain: ReeF4Domain): number {
  return [2, 8, 10].indexOf(domain.type);
}

/** Fusion with (B₂)₂ and its other rational class fixes the local sign. */
export function suzukiSign(column: Pick<ReeF4ClassFamily, 'domain' | 'label'>): number {
  if (column.domain.factor === 'Suzuki') {
    return suzukiDirection(column.label);
  }
  return 0;
}

/** Lang exponent on the regular unipotents of the isolated unitary centralizer. */
export function unitaryExponent(
  column: Pick<ReeF4ClassFamily, 'domain' | 'label'>,
): number | undefined {
  if (column.domain.factor === 'SU3' && column.label.startsWith('regular:')) {
    return Number(column.label.slice(-1));
  }
  return undefined;
}

function completeMixed(column: ReeF4ClassFamily, almost: Value[]) {
  const sign = suzukiSign(column);
  if (sign !== 0) {
    const B = one.shift(0.5).scale(imaginary.mul(sign));
    const index = suzukiIndex(column.domain);
    almost[11] = B.scale([1, -1, -1][index]);
    almost[12] = B;
    almost[14] = B.scale(root2.mul([0, 1, -1][index]));
  }

  const j = unitaryExponent(column);
  if (j !== undefined) {
    almost[5] = Q.scale(C.rootOfUnity(3, j));
    almost[17] = Q.scale(C.rootOfUnity(3, -j));
  }
}

function transform(values: readonly Value[], transpose: boolean) {
  const { U } = reeProviders();
  const result = U.characters.map(() => zero);
  for (const { characterIndices: indices, fourier } of U.families) {
    for (const [i, k] of indices.entries()) {
      result[k] = indices.reduce((s, j, h) => {
        let weight = fourier[i][h];
        if (transpose) {
          weight = fourier[h][i];
        }
        return s.add(values[j].scale(weight));
      }, zero);
    }
  }
  return result;
}

function fourier(column: ReeF4ClassFamily, green: readonly Value[]): FourierColumn {
  const almost = principal(column, green);
  const uniform = transform(almost, true);
  if (column.domain.factor === 'ambient') {
    const { V } = reeProviders();
    const j = V.columnNames.indexOf(column.label);
    const ordinary = V.scalar.map((row) => row[j]);
    return { almost: transform(ordinary, false), uniform, ordinary };
  }
  completeMixed(column, almost);
  return { almost, uniform, ordinary: transform(almost, true) };
}

/** Local Green functions in chart order and the ambient series in native Fourier order. */
export interface ReeColumnValues {
  readonly green: readonly Value[];
  readonly ambient: () => FourierColumn;
}

/** Prepare a marked column once, computing the ambient Fourier transform only on demand. */
export function reeColumn(column: ReeF4ClassFamily): ReeColumnValues {
  const green = local(column);
  let cache: FourierColumn | undefined;
  return { green, ambient: () => (cache ??= fourier(column, green)) };
}
