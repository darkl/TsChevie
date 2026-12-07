import { productCartan, productIndex } from './ProductCombinatorics.js';
import type { DirectFactorOrbit } from '../../rootdata/DirectFactorOrbits.js';
import type { DirectFactor } from '../../rootdata/DirectFactors.js';
import type { RootDatum } from '../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import type { FiniteField } from '../FiniteField.js';
import type { CentralCharacterValue, SpringerSeries } from '../UnipotentFamily.js';
import { unipotentClasses, type UnipotentClasses } from '../green/UnipotentClasses.js';

interface OrbitCopy extends DirectFactor<RootDatum> {
  readonly orbit: number;
  readonly step: number;
}

function samePhases(
  a: readonly CentralCharacterValue[],
  b: readonly CentralCharacterValue[],
): boolean {
  return (
    a.length === b.length &&
    a.every((v, i) => v.order === b[i].order && v.exponent === b[i].exponent)
  );
}

function inversePhase(
  value: CentralCharacterValue,
  q: bigint,
  step: number,
): CentralCharacterValue {
  const modulus = BigInt(value.order);
  if (modulus === 1n) {
    return value;
  }
  let a = q ** BigInt(step) % modulus;
  let b = modulus;
  let x = 1n;
  let y = 0n;
  while (b !== 0n) {
    const quotient = a / b;
    [a, b] = [b, a - quotient * b];
    [x, y] = [y, x - quotient * y];
  }
  if (a !== 1n) {
    throw new RangeError('A stable component character must have prime-to-field order');
  }
  const exponent = (((BigInt(value.exponent) * x) % modulus) + modulus) % modulus;
  return Object.freeze({ order: value.order, exponent: Number(exponent) });
}

/**
 * Full geometric copies in caller-root order, independently of their rational
 * reduction. The k-th copy is framed by F^k on the representative roots. This
 * absorbs intermediate root flips into the frame; only F^d remains on return.
 */
export class FactorOrbitGeometry {
  readonly copies: readonly OrbitCopy[];
  readonly returned: readonly UnipotentClasses[];
  private readonly split: readonly UnipotentClasses[];
  private readonly supportMap: readonly (readonly number[])[];

  /** Retain every independent geometric factor and its pure Springer correspondence. */
  constructor(
    readonly orbits: readonly DirectFactorOrbit[],
    characteristic: number,
    coset: RootDatumCoset,
  ) {
    this.returned = Object.freeze(orbits.map((o) => unipotentClasses(o.input, characteristic)));
    this.split = Object.freeze(
      orbits.map((o) => {
        let group = o.input;
        if (group instanceof RootDatumCoset) {
          group = group.W;
        }
        return unipotentClasses(group, characteristic);
      }),
    );
    this.supportMap = Object.freeze(
      this.returned.map((uc, i) =>
        Object.freeze(
          uc.classes.map((c) => {
            const matches = this.split[i].classes.flatMap((other, j) => {
              if (
                other.name === c.name &&
                other.dimBu === c.dimBu &&
                other.componentGroupOrder === c.componentGroupOrder
              ) {
                return [j];
              }
              return [];
            });
            if (matches.length !== 1) {
              throw new RangeError(
                'A return provider must identify each full geometric support uniquely',
              );
            }
            return matches[0];
          }),
        ),
      ),
    );
    const copies: OrbitCopy[] = [];
    for (const [i, orbit] of orbits.entries()) {
      let roots = [...orbit.rootIndices];
      for (let step = 0; step < orbit.extensionDegree; step++) {
        copies.push(
          Object.freeze({
            orbit: i,
            step,
            input: this.split[i].group,
            rootIndices: Object.freeze(roots),
          }),
        );
        roots = roots.map((r) => coset.phi[r]);
      }
    }
    copies.sort((a, b) => (a.rootIndices[0] ?? Infinity) - (b.rootIndices[0] ?? Infinity));
    this.copies = Object.freeze(copies);
  }

  /** Inflate a reduced support tuple to the full Cartesian geometric support. */
  support(tuple: readonly number[]): number {
    return productIndex(
      this.copies.map((c) => this.supportMap[c.orbit][tuple[c.orbit]]),
      this.copies.map((c) => this.split[c.orbit].classes.length),
    );
  }

  private componentCharacter(
    orbit: number,
    pair: readonly [number, number],
    step: number,
    field?: FiniteField,
  ): number {
    const support = this.supportMap[orbit][pair[0]];
    const sourceNames = this.returned[orbit].classes[pair[0]].componentCharacterNames;
    const targetNames = this.split[orbit].classes[support].componentCharacterNames;
    const name = sourceNames?.[pair[1]];
    const character = targetNames?.indexOf(name ?? '');
    if (name === undefined || character === undefined || character < 0) {
      throw new RangeError(
        'A return provider must retain identifiable full geometric component characters',
      );
    }
    pair = [support, character];
    if (step === 0 || field === undefined || field.q === 1n) {
      return pair[1];
    }
    const series = this.split[orbit].springerSeries;
    const source = series.find((s) =>
      s.localSystems.some((p) => p[0] === pair[0] && p[1] === pair[1]),
    );
    if (source === undefined) {
      throw new RangeError(
        'Factor-orbit descent requires a complete geometric Springer correspondence',
      );
    }
    const central = source.centralCharacter.map((v) => inversePhase(v, field.q, step));
    // Several cuspidal series may have the same trivial central character and
    // Levi. A trivial field action retains the original geometric pair.
    if (samePhases(source.centralCharacter, central)) {
      return pair[1];
    }
    const matches = series.filter(
      (s) =>
        samePhases(s.centralCharacter, central) &&
        s.levi.join(',') === source.levi.join(',') &&
        s.relativeRank === source.relativeRank,
    );
    if (matches.length !== 1) {
      throw new RangeError(
        'Factor-orbit central transport must determine a unique Springer series',
      );
    }
    const row = source.localSystems.findIndex((p) => p[0] === pair[0] && p[1] === pair[1]);
    const result = matches[0].localSystems[row];
    if (result === undefined || result[0] !== pair[0]) {
      throw new RangeError('Factor-orbit central transport must preserve geometric support');
    }
    return result[1];
  }

  /** Embed a stable local system using full geometric component-character indices. */
  localSystem(
    pairs: readonly (readonly [number, number])[],
    field?: FiniteField,
  ): readonly [number, number] {
    const characters = this.copies.map((c) =>
      this.componentCharacter(c.orbit, pairs[c.orbit], c.step, field),
    );
    const lengths = this.copies.map((c) => {
      const support = this.split[c.orbit].classes[this.supportMap[c.orbit][pairs[c.orbit][0]]];
      const count = support.componentCharacterNames?.length;
      if (count === undefined) {
        throw new RangeError(
          'Factor-orbit metadata requires full geometric component-character indices',
        );
      }
      return count;
    });
    return Object.freeze([this.support(pairs.map((p) => p[0])), productIndex(characters, lengths)]);
  }

  /** Keep the geometric relative Weyl group and its cyclic return action on every series. */
  series(
    selected: readonly SpringerSeries[],
    reduced: SpringerSeries,
    field?: FiniteField,
  ): SpringerSeries {
    const cartans = this.copies.map((c) => selected[c.orbit].relativeCartan);
    const offsets: number[] = [];
    let rank = 0;
    for (const matrix of cartans) {
      offsets.push(rank);
      rank += matrix.length;
    }
    const permutation = this.copies.flatMap((copy) => {
      const s = selected[copy.orbit];
      const degree = this.orbits[copy.orbit].extensionDegree;
      const next = this.copies.findIndex(
        (c) => c.orbit === copy.orbit && c.step === (copy.step + 1) % degree,
      );
      return Array.from({ length: s.relativeRank }, (_, j) => {
        let root = j;
        if (copy.step + 1 === degree) {
          root = s.relativeFrobenius?.[j] ?? j;
        }
        return offsets[next] + root;
      });
    });
    // The Cartesian return-series rows are already in mixed-radix order.
    const lengths = selected.map((s) => s.localSystems.length);
    const rows = reduced.localSystems.map((_, index) => {
      const tuple = Array<number>(lengths.length).fill(0);
      let value = index;
      for (let i = lengths.length - 1; i >= 0; i--) {
        tuple[i] = value % lengths[i];
        value = Math.floor(value / lengths[i]);
      }
      return this.localSystem(
        tuple.map((r, i) => selected[i].localSystems[r]),
        field,
      );
    });
    return Object.freeze({
      ...reduced,
      relativeRank: rank,
      relativeCartan: productCartan(cartans),
      relativeFrobenius: Object.freeze(permutation),
      levi: Object.freeze(
        this.copies
          .flatMap((c) => selected[c.orbit].levi.map((r) => c.rootIndices[r]))
          .sort((a, b) => a - b),
      ),
      centralCharacter: Object.freeze(
        this.copies.flatMap((c) =>
          selected[c.orbit].centralCharacter.map((v) => inversePhase(v, field?.q ?? 1n, c.step)),
        ),
      ),
      localSystems: Object.freeze(rows),
    });
  }
}
