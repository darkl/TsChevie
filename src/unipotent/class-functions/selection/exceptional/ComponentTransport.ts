import type { Permutation } from '../../../../coxeter/Coxeter.js';
import {
  composePermutation as product,
  inversePermutation as inverse,
} from '../../../../coxeter/WeylEnumeration.js';
import type { OrdinaryCharacterSelector, OrdinaryFamily, OrdinaryMark } from '../Types.js';
import { integer } from '../Exact.js';
import { spinCayleyColumn } from '../transport/index.js';
import {
  primitiveClass,
  spinCayleyClass,
  type SpinJordanInput,
  type SymplecticJordanInput,
} from '../transport/Forms.js';

/** A faithful common permutation frame for the finite component group
 * upstairs and its transporters. Products act on the right. */
export interface OddE7LangTransport {
  /** Generators of E = π₀ C_H(u₀). */
  readonly generators: readonly Permutation[];
  /** The central involution z, and the chosen Lang cocycle c in E. */
  readonly central: Permutation;
  readonly cocycle: Permutation;
  /** In the common extension F(x) = frobenius x frobenius⁻¹. */
  readonly frobenius: Permutation;
  /** A rational n returning zs to s. */
  readonly transporter: Permutation;
  /** The element a comparing the two unipotent origins. Omit for coincident origins. */
  readonly comparison?: Permutation;
}

/** Primary spaces on the two involution centralizers of F₄(a₃).
 * Use the same symplectic normalization on the two factors. */
export type F4ComponentPrimary =
  | { readonly orthogonal: SpinJordanInput }
  | { readonly six: SymplecticJordanInput; readonly plane: SymplecticJordanInput };

/** Commuting images in the same S₄ on the F₄(a₃) component group. */
export interface F4ComponentTransport {
  /** Image of s, of order two or four. */
  readonly semisimple: Permutation;
  /** The unique γ such that Frobenius acts by conjugation by γ. */
  readonly frobenius: Permutation;
  readonly primary?: F4ComponentPrimary;
}

function check(p: Permutation, n: number): void {
  if (
    !Array.isArray(p) ||
    p.length !== n ||
    new Set<number>(p).size !== n ||
    p.some((i) => !Number.isSafeInteger(i) || i < 0 || i >= n)
  ) {
    throw new RangeError('Use permutations on the same letters numbered from zero');
  }
}

function equal(x: Permutation, y: Permutation): boolean {
  return x.every((a, i) => a === y[i]);
}

function conjugate(x: Permutation, y: Permutation): Permutation {
  return product(product(x, y), inverse(x));
}

/** Compare a⁻¹nc n⁻¹F(a) with c and zc in the F-twisted component
 * classes of the simply connected centralizer. The class of cF in EF
 * is taken under E alone. See odd E₇, §2.
 * @throws RangeError for an incompatible finite frame or a nonsplit fibre.
 */
export function oddE7LangTranslation(data: OddE7LangTransport): 0 | 1 {
  const { generators, cocycle: c, central: z, frobenius: f, transporter: n } = data;
  const one = Array.from({ length: z.length }, (_, i) => i);
  const a = data.comparison ?? one;
  for (const p of [c, z, f, n, a, ...generators]) {
    check(p, one.length);
  }
  if (equal(one, z) || !equal(product(z, z), one)) {
    throw new RangeError('Expected a nontrivial central involution');
  }
  if (!equal(conjugate(f, n), n)) {
    throw new RangeError('The returning transporter must be rational');
  }
  const b = product(inverse(a), n);
  const elements = [one];
  const seen = new Set([one.join()]);
  for (const e of elements) {
    for (const g of generators) {
      const h = product(e, g);
      const key = h.join();
      if (!seen.has(key)) {
        seen.add(key);
        elements.push(h);
      }
    }
  }
  function member(x: Permutation): boolean {
    return seen.has(x.join());
  }
  if (!member(c) || !member(z) || generators.some((g) => !equal(conjugate(g, z), z))) {
    throw new RangeError(
      'The cocycle and central involution must belong to the indicated component group',
    );
  }
  for (const h of [f, b]) {
    if (!equal(conjugate(h, z), z) || generators.some((g) => !member(conjugate(h, g)))) {
      throw new RangeError(
        'The action must preserve the component group and its central involution',
      );
    }
  }
  const first = product(c, f);
  const second = product(z, first);
  const translated = conjugate(b, first);
  let result: 0 | 1 | undefined;
  for (const x of elements) {
    const y = conjugate(x, first);
    if (equal(y, second)) {
      throw new RangeError('The Lang class does not split into two lifts');
    }
    if (equal(y, translated)) {
      result = 0;
    }
    if (equal(product(z, y), translated)) {
      result = 1;
    }
  }
  if (result === undefined) {
    throw new RangeError('The transported cocycle is outside the selected lift pair');
  }
  return result;
}

// F₄, §9.1. The two orientations of a four-cycle have the same
// unipotent part and the same square. Read the power relative to c.
function component({
  semisimple: c,
  frobenius: g,
}: F4ComponentTransport): (m: OrdinaryMark) => boolean {
  const one = [0, 1, 2, 3];
  check(c, 4);
  check(g, 4);
  if (!equal(product(c, g), product(g, c))) {
    throw new RangeError('The component permutations must commute');
  }
  const square = product(c, c);
  if (!equal(square, one)) {
    if (!equal(product(square, square), one)) {
      throw new RangeError('Use a semisimple component of order two or four');
    }
    const j = [one, c, square, inverse(c)].findIndex((x) => equal(x, g));
    return (m) => m.kind === 'four-cycle' && m.exponent === j;
  }
  if (equal(c, one)) {
    throw new RangeError('Use a nontrivial semisimple component');
  }
  if (c.some((a, i) => a === i)) {
    let sign = 1;
    for (const [i, x] of g.entries()) {
      for (const y of g.slice(0, i)) {
        if (y > x) {
          sign = -sign;
        }
      }
    }
    return (m) => m.kind === 'transposition' && m.sign === sign;
  }
  if (equal(g, one)) {
    return (m) => m.kind === 'dihedral' && m.centralClass === '1';
  }
  if (equal(g, c)) {
    return (m) => m.kind === 'dihedral' && m.centralClass === 'r²';
  }
  const rotation = equal(product(g, g), c);
  return (m) => m.kind === 'dihedral' && !m.central && m.rotation === rotation;
}

// In C₃×A₁ simultaneous conjugation permits fixing the external
// transvection to be square. At 42 both even chains have k−i odd in
// the Shoji frame. The factor κ(2) cancels against the external plane.
function primaryLabels(data: F4ComponentPrimary, residue: number): readonly string[] {
  const orthogonal = 'orthogonal' in data;
  let q: bigint;
  if (orthogonal) {
    q = integer(data.orthogonal.fieldSize);
  } else {
    q = integer(data.six.fieldSize);
  }
  if (q % 12n !== BigInt(residue) || (!orthogonal && q !== integer(data.plane.fieldSize))) {
    throw new RangeError('Use the selected F₄ field on every primary space');
  }
  if (orthogonal) {
    const point = spinCayleyClass(data.orthogonal);
    if (point.partition.join() !== '5,3,1') {
      throw new RangeError('Expected the 531 vector class on the nine-space');
    }
    const { unipotentLabel: name } = spinCayleyColumn(point, Number(q % 8n) as 1 | 3 | 5 | 7);
    if (name === '531(11,11)') {
      return ['531(1)', '531(z)'];
    }
    return [name.replace('531(', '531(lift(') + ')'];
  }
  const x = primitiveClass(data.six, true);
  const y = primitiveClass(data.plane, true);
  if (x.partition.join() !== '4,2' || y.partition.join() !== '2') {
    throw new RangeError('Expected the 42 and 2 symplectic partitions');
  }
  const origin = y.signs[0] * (-1) ** ((residue - 1) / 2);
  const signs = x.signs.reverse().map((d) => (d === origin ? '11' : '2'));
  return ['42(' + signs.join(',') + '),2'];
}

/** Select split F₄ families over F₄(a₃) from the component action.
 * The order-four case, the two central Spin₉ lifts and its rotations
 * give one family each. For a reflection or a transposition retain both
 * matching native columns unless the primary spaces are given. With
 * primary spaces alone, only the central Spin₉ lifts remain paired.
 * @throws RangeError for other groups or incompatible component data.
 */
export function ordinaryF4ComponentClasses(
  selector: OrdinaryCharacterSelector,
  data: F4ComponentTransport | { readonly primary: F4ComponentPrimary },
): readonly OrdinaryFamily[] {
  if (selector.group.kind !== 'f4') {
    throw new RangeError('Use a split F₄ selector');
  }
  let match: ReturnType<typeof component> | undefined;
  if ('semisimple' in data) {
    match = component(data);
  }
  let labels: readonly string[] | undefined;
  if (data.primary) {
    labels = primaryLabels(data.primary, selector.group.qMod12);
  }
  if (!match && !labels) {
    throw new RangeError('Supply the component frame or primary spaces');
  }
  const candidates: OrdinaryFamily[] = [];
  let offset: number | null = 0;
  while (offset !== null) {
    const page = selector.classes({ offset, limit: 128 });
    for (const c of page.items) {
      if ((!match || c.marks.some(match)) && (!labels || labels.includes(c.label))) {
        candidates.push(c);
      }
    }
    offset = page.nextOffset;
  }
  if (candidates.length === 0) {
    throw new RangeError('The F₄ component action and primary spaces disagree');
  }
  return candidates;
}
