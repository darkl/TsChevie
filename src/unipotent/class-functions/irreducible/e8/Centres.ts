import type { LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import { compose, invert, type Action } from '../e7/Weyl.js';
import { systems, type System, type Stratum } from './Bases.js';
import { tori } from './Frames.js';
import { ambient } from './Reflection.js';
import { closure, identity, reflect, normalized, transporters } from './Weyl.js';

function* subsets(base: readonly number[]) {
  for (let mask = 1; mask < 1 << base.length; mask++) {
    yield base.filter((_, i) => (mask & (1 << i)) !== 0);
  }
}

function lineMaps() {
  const root = 119;
  const maps = new Map([[root, identity]]);
  for (const [i, g] of maps) {
    for (const s of ambient.generators) {
      const j = s[i];
      if (!maps.has(j)) {
        maps.set(j, compose(g, Uint8Array.from(s)));
      }
    }
  }
  return maps;
}

const lineMap = lineMaps();
/** Carry the highest root onto the indicated oriented root line. */
export function lineTransport(i: number): Action {
  return lineMap.get(i)!;
}
function identify(possible: readonly System[], base: number[], length: number) {
  for (const B of possible) {
    if (B.lines.length !== length || B.base.length !== base.length) {
      continue;
    }
    let g: Action | undefined;
    if (base.length === 1) {
      g = lineMap.get(base[0]);
    } else {
      g = transporters(identity, identity, B.base, base).next().value ?? undefined;
    }
    if (g !== undefined) {
      return { g, B };
    }
  }
  return undefined;
}

interface Position {
  readonly p: Action;
  readonly denominator: number;
  readonly counts: Poly[];
  readonly incidence: Map<Stratum, number>;
}

function add(t: Position, entry: Stratum) {
  t.incidence.set(entry, (t.incidence.get(entry) ?? 0) + 1);
}

// Walk chambers only inside K. A simple reflection outside the local
// subsystem preserves positivity there. Any inside it fixes the subsystem.
function incidence(K: System, possible: readonly System[], positions: Position[]) {
  const seen = new Set<string>();
  const generators = K.base.map(reflect);
  const mask = new Uint8Array(240);
  for (const seed of subsets(K.base)) {
    const { base, lines } = closure(seed);
    if (lines.length === K.lines.length || seen.has(base.join())) {
      continue;
    }
    const found = identify(possible, base, lines.length);
    if (found === undefined) {
      continue;
    }
    const { g, B } = found;
    seen.add(base.join());
    const orbit = [g];
    for (const a of orbit) {
      const y = B.base.map((i) => a[i]);
      mask.fill(0);
      for (const i of B.lines) {
        mask[a[i]] = 1;
        mask[(a[i] + 120) % 240] = 1;
      }
      let inverse: Action | undefined;
      outer: for (const t of positions) {
        for (const i of y) {
          if (mask[t.p[i]] === 0) {
            continue outer;
          }
        }
        inverse ??= invert(a);
        const p = normalized(B.base, compose(compose(a, t.p), inverse));
        add(t, B.strata[B.index(p)]);
      }
      for (const s of generators) {
        const image = y.map((i) => s[i]);
        if (image.some((i) => i >= 120)) {
          continue;
        }
        const name = image.sort((i, j) => i - j).join();
        if (!seen.has(name)) {
          seen.add(name);
          orbit.push(compose(a, s));
        }
      }
    }
  }
}

/**
 * Count pairs (semisimple point, stable subsystem B in its vanishing roots).
 * For each larger stabilizer K with return s, average the number of fixed
 * parabolic copies of B over W_K s, sorting by their normalized return. A torus class
 * has weight 1/|C_{W_K}(t)|. This subtracts each larger orbit from the
 * appropriate closed-centre count, without enumerating the ambient flats.
 * A saturated B is automatically parabolic in K. On a primitive
 * translate every extra root of the saturation is nonintegral, so B
 * is still parabolic in K. A translate of smaller order kills at least
 * one extra root and cannot have B as its vanishing system.
 */
function calculate(odd: boolean) {
  const list = systems(odd),
    T = list[list.length - 1];
  for (const [i, K] of list.entries()) {
    if (K.record === 1 || K === T) {
      continue;
    }
    const positions = K.strata.flatMap((d) =>
      tori(d).map((t) => ({
        p: t.p,
        denominator: t.denominator,
        counts: d.counts,
        incidence: new Map<Stratum, number>([[T.strata[t.ambient], 1]]),
      })),
    );
    incidence(K, list.slice(i + 1), positions);
    for (const { counts, denominator, incidence } of positions) {
      for (const [B, m] of incidence) {
        for (const [j, c] of counts.entries()) {
          B.counts[j] = B.counts[j].sub(c.mul(m).divExact(denominator));
        }
      }
    }
  }
  return list.flatMap((B) => B.strata).sort((a, b) => a.record - b.record);
}
const cache = new Map<boolean, readonly Stratum[]>();
/** Rational return types with open counts scaled by |W|. */
export function strata(odd: boolean = false): readonly Stratum[] {
  let result = cache.get(odd);
  if (result === undefined) {
    result = calculate(odd);
    cache.set(odd, result);
  }
  return result;
}

/** The ambient centre is trivial. It precedes all proper strata and needs no incidence calculation. */
export function* chamberStream(odd: boolean): Generator<Stratum, void, undefined> {
  const known = cache.get(odd);
  if (known !== undefined) {
    yield* known;
    return;
  }
  yield* systems(odd, true)[0].strata;
  for (const s of strata(odd)) {
    if (s.record !== 1) {
      yield s;
    }
  }
}
