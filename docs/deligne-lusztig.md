# Deligne–Lusztig class functions

Three public interfaces compute Deligne–Lusztig characters using exact Green
functions. They are exported from `tschevie/unipotent` and `tschevie`:

| API                        | Inputs                                                                            | Result                                                                                   |
| -------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `deligneLusztigCharacter`  | Split GLₙ datum and a Weyl word for T                                             | Symbolic R_T(1) on all primary class types, with exact specialization                    |
| `deligneLusztigExpression` | GLₙ primary parameters, Sp₂ₙ/GSp₂ₙ eigenvalue cycles or constrained C₂ strata     | q-free sum of exact Green coefficients times formal θ(t), with separate class conditions |
| `deligneLusztigMixedValue` | Rational mixed-class catalog, embedded T, class selection and optional integral θ | Exact cyclotomic R_T(θ)(su), retaining each point, transport and symbolic Green term     |

The mixed-class interface uses the existing connected-centralizer providers;
its [scope table](#coverage-and-dependencies) records the current return-family
and Frobenius requirements.

`deligneLusztigCharacter(G, word)` and `new DeligneLusztigCharacter(G, word)`
compute the full class function R_T^GLₙ(1) for a split GLₙ datum. `word` is a
zero-based Weyl word defining the rational maximal torus; `[]` selects the split
torus. The torus character is trivial. The signed Deligne–Lusztig normalization
permits negative degrees.

```js
import { rootdatum, deligneLusztigCharacter } from 'tschevie';

const G = rootdatum('gl', 2);
const split = deligneLusztigCharacter(G);
const elliptic = deligneLusztigCharacter(G, [0]);
const distinctEigenvalues = [
  { degree: 1, partition: [1] },
  { degree: 1, partition: [1] },
];
const irreducibleQuadratic = [{ degree: 2, partition: [1] }];
console.log(split.value(distinctEigenvalues).toString());
console.log(elliptic.value(irreducibleQuadratic).toString());
console.log(elliptic.degree.toString());
console.log(split.scalarProduct(elliptic), elliptic.scalarProduct(elliptic));
```

```text
2
2
-q + 1
0n 2n
```

## Symbolic formulas in eigenvalue parameters

The [symbolic guide](symbolic-deligne-lusztig.md#from-a-class-label-to-a-formula)
takes a class label and torus word to a formula in q and formal θ(t).
Choose a [class catalog](symbolic-deligne-lusztig.md#supplied-classes-and-class-catalogs)
for split Sp/GSp, split odd SO or regular semisimple classes in either
even SO vector form. For [even SO Jordan families](symbolic-deligne-lusztig.md#even-orthogonal-jordan-families),
the catalog supplies class counts, labels and centralizer orders.
Both SO catalogs use odd characteristic. You can also
[supply named eigenvalues](symbolic-deligne-lusztig.md#choose-the-class-parameters),
including arbitrary Jordan types in split GLₙ.

### Regular symplectic signed cycles

[Signed-cycle matching](symbolic-deligne-lusztig.md#regular-symplectic-signed-cycles)
returns individual Weyl matches in arbitrary rank, with exact coefficient one
on a regular semisimple class.

### Constrained Sp4 and GSp4 expressions

[Rank-two charts](symbolic-symplectic.md) add repeated reciprocal pairs,
self-dual eigenspaces and scalar-times-unipotent classes. They retain rational
centralizer labels, Frobenius factor cycles and the established θ coordinates.

## Primary types and exact values

A `GeneralLinearClassType` is an array of `{ degree, partition }` entries.
Each entry denotes a **distinct nonzero monic irreducible polynomial** over
`F_q`. Its degree is `degree`, and `partition` gives the Jordan block sizes
over `F_(q^degree)`. Thus the sum of `degree * sum(partition)` equals n.
Repeated identical entries stand for different irreducible polynomials.
Input entry order and partition order are normalized.

The trivial torus character makes R_T(1) constant on all actual classes with
the same primary type. This catalog therefore gives the full class function,
including non-unipotent classes. A single degree-one primary entry describes
a central scalar times a unipotent element; its value is the corresponding
ordinary Green function. Degree-one entries with partition `[1,1]` and two
separate entries with partition `[1]` describe different semisimple parts.

`value(type)` returns an exact `LaurentPolynomial` in q. `classInfo(type)`
returns a canonical label and frozen primary parameters, the centralizer
order, the size of each individual class, and `classMultiplicity`, the number
of actual classes with that type. The multiplicity is a
`RationalLaurentPolynomial`; its finite-field evaluations are nonnegative
integers. `classTypes` enumerates the complete q-independent catalog lazily,
and `values` follows that order, caching its frozen array on first access.
Each numeric specialization also caches its realizable catalog and values.
Prefer `value(type)` for individual queries
in larger dimensions, where the full catalog grows quickly.

## Specialization and scalar products

`specialize(q)` validates a prime power and returns exact `bigint` values and
cardinalities. Its `classTypes` contains the realizable types at that field;
`values` is parallel to it. Types requiring too many distinct irreducible
polynomials have multiplicity zero and are omitted. A numeric query on such
a type raises `RangeError`.

```js
import { rootdatum, deligneLusztigCharacter } from 'tschevie';

const f = deligneLusztigCharacter(rootdatum('gl', 2)).specialize(3);
console.log(f.classTypes.reduce((sum, c) => sum + c.classMultiplicity, 0n));
console.log(f.classTypes.reduce((sum, c) => sum + c.classMultiplicity * c.classSize, 0n));
console.log(f.values.join(', '));
```

```text
8n
48n
2, 4, 1, 0
```

`decomposition` gives the signed coefficients in the orthonormal unipotent
character basis, parallel to `characterNames`. It reuses exact torus
[Lusztig induction](harish-chandra.md). `degree` and `groupOrder` are symbolic
polynomials. `scalarProduct(other)` uses that decomposition, independently
of class-value construction; distinct torus partitions are orthogonal and
the self-product equals the symmetric-group centralizer order of the torus
partition. Tests also compute the full weighted class sums directly.

The original `group`, explicit identity `coset`, `torus`, `torusCoset` and
`twistWord` retain the caller's integral paired lattices and root frame.
`naturalWeights` certifies a unimodular natural GL basis. Reordered paired
roots and integral changes of ambient basis are supported. A different
isogeny lattice or nonidentity full Frobenius raises `RangeError`.

## Torus and semisimple class matching

`semisimpleTorusIntersection` supplies the exact rational-class matching step
for an embedded torus. It reuses the semisimple splitting and retains each
connected-centralizer torus transport separately. The [matching guide](torus-intersection.md)
gives a PGL₄ example where one torus point has two different transports.

The current GL class function exposes its ambient datum and `twistWord`.
These reconstruct the same embedded torus for matching:

```js
import {
  rootdatum,
  deligneLusztigCharacter,
  Rational,
  ss,
  rationalSemisimpleClasses,
  subspets,
  semisimpleTorusIntersection,
} from 'tschevie';

const character = deligneLusztigCharacter(rootdatum('gl', 3), [0]);
const ambient = character.coset ?? character.group;
const T = subspets(ambient, [], character.twistWord);
const splitting = rationalSemisimpleClasses(
  ambient,
  ss(character.group, [0, 0, new Rational(1, 2)]),
  3,
);
const intersection = semisimpleTorusIntersection(splitting, T);
console.log(JSON.stringify(T.F) === JSON.stringify(character.torusCoset.F));
console.log(intersection.points.length, intersection.points[0].transports.length);
```

```text
true
1 1
```

The matching result carries exact point coordinates and full lattice/Frobenius
transports. Broader class-function providers can combine these with torus
characters and verified centralizer Green data. The GL primary-type evaluator
continues to use its cycle-allocation formula.

## Character formula and validation

For a class with primary factors (dᵢ, μᵢ), its semisimple centralizer is
a product of groups GLₘ(qᵈ), with m equal to the size of μᵢ in factor i. The
[Deligne–Lusztig character formula, Theorem 4.2](https://publications.ias.edu/node/372)
sums the ordinary Green values of these factors over all torus-cycle
allocations. An allocation νᵢ contributes when the union of the scaled
partitions dᵢνᵢ is the ambient torus partition λ. Its exact integer weight is
`z_λ / ∏ᵢ z_νᵢ`, where `z_λ` is the symmetric-group centralizer order. Each factor
uses the existing shared type-A Green computation with q replaced by q^dᵢ.
Class-only queries and the character decomposition keep Green matrices lazy.

The committed exact oracles use a separate construction: pinned Chevie.jl
Lusztig restriction to the rational semisimple centralizer, followed by its
unipotent-character values. Complete primary catalogs cover dimensions 1–5;
selected mixed types cover dimensions 6 and 8. Every torus partition is
checked in each recorded dimension. All coefficients, degrees, centralizer
orders, class sizes and multiplicities are compared in the same canonical
exact schema. Julia is an explicit fixture-generation dependency; ordinary
tests and CI read the stored data. See the
[oracle methodology](oracles.md#full-gl-delignelusztig-class-functions).

## Exact values on a rational mixed class

`deligneLusztigMixedValue(mixed, torus, selected=0, options={})` computes
R_T(theta)(su) for one owned rational mixed class. Import it from `tschevie`
or `tschevie/unipotent`. The existing `deligneLusztigCharacter` API supplies
q-polynomial GL class-type catalogs independently of this finite-field operation.

Construct `mixed` with `mixedClasses(rationalSemisimpleClasses(...))` and use a
root-free `subspets` of that same ambient datum and full Frobenius as `torus`.
`selected` is a zero-based mixed-class index or its actual record. The field
size comes from the splitting. `options.character` is an integral row in the
original ambient character lattice, with
`theta(t) = exp(2*pi*i*point.evaluate(character))`; omission selects the zero
row and hence the trivial character. Adding a row of qF_T−I leaves the finite
torus character unchanged. Coordinates, phases and values remain exact.

For the split PGL₄(F₃) involution, choose the connected label (J,I). Its two
component transports in a (2,1,1) torus give Green polynomials q+1 and 1−q:

```js
import {
  rootdatum,
  Rational,
  ss,
  rationalSemisimpleClasses,
  mixedClasses,
  subspets,
  deligneLusztigMixedValue,
} from 'tschevie';

const G = rootdatum('pgl', 4);
const splitting = rationalSemisimpleClasses(G, ss(G, [0, new Rational(1, 2), 0]), 3);
const mixed = mixedClasses(splitting, 0);
const representative = mixed.connectedClasses.find((c) => c.name === '2,11');
if (representative === undefined) {
  throw new Error('Expected the connected (J,I) label');
}
const torus = subspets(G, [], [0]);
const trivial = deligneLusztigMixedValue(mixed, torus, 1, { representative });
const signed = deligneLusztigMixedValue(mixed, torus, 1, {
  representative,
  character: [0, 1, 0],
});
const nonsplit = deligneLusztigMixedValue(mixedClasses(splitting, 1), torus);
console.log(trivial.value.toBigInt(), signed.value.toBigInt(), nonsplit.value.toBigInt());
console.log(trivial.terms.map((t) => t.green.toRationalPolynomial().toString()).join('; '));
console.log(trivial.terms.map((t) => t.weight.toString()).join(', '));
```

```text
2n -2n 0n
q + 1; -q + 1
1, 1
```

Each result retains `mixed`, `mixedClass`, the actual connected `representative`,
`torus`, integral `character`, `fieldSize`, complete `intersection`, `terms`
and exact cyclotomic `value`. A term holds its original `point` and individual
`transport`, Green row and column, symbolic `green`, specialized `greenValue`,
`theta`, `weight` and `contribution`. Arrays and records are immutable.
`options.representative` accepts another actual member of the selected mixed
class; its individual Green terms can differ, while the summed class value agrees.

The [Deligne–Lusztig character formula, equation (7.1)](https://londmathsoc.onlinelibrary.wiley.com/doi/full/10.1112/blms.12899)
divides the rational conjugator sum by |C_G(s)^0F|. Our matching records already
represent the connected-centralizer cosets in that sum, so each transport has
weight one. Equal torus matrices and equal Green values retain separate terms.
For (J,J) in this example both terms are 1, giving 2. At the semisimple class
both are 1−q², giving −16 at q=3. The C₃-component PGL₃(F₄) control has six
separate terms, including repeated torus matrices.

A nonreal character pins the positive phase convention even on a torus:

```js
import {
  rootdatum,
  Rational,
  ss,
  rationalSemisimpleClasses,
  mixedClasses,
  subspets,
  deligneLusztigMixedValue,
} from 'tschevie';

const G = rootdatum('gl', 1);
const mixed = mixedClasses(rationalSemisimpleClasses(G, ss(G, [new Rational(1, 3)]), 4));
const result = deligneLusztigMixedValue(mixed, subspets(G, []), 0, { character: [1] });
console.log(JSON.stringify(result.value.toCanonical(3)));
```

```text
["0","1"]
```

The value is ζ₃ in basis (1,ζ₃). Ordinary Green rows come from the connected
centralizer’s family provider. Independent factors use their ordered return
words over F\_(q^d) on a length-d Frobenius orbit. For a type-A chain with
nontrivial unitary diagram action, the cycle type of w w₀ selects the row,
where w₀ reverses the letters. The table already incorporates the substitution
q ↦ −q. A₁ keeps its root-trivial row order. Native twisted-D₂ rows keep
their actual isogeny and rational component columns. Root-free centralizers
retain their full Frobenius.

A certified empty intersection returns zero before requesting Green data.
Nonempty intersections require an ordinary-row provider. Coupled central
tori currently require a split return on the quotient. The
[orthogonal transport example](mixed-classes.md#simultaneous-orthogonal-transport)
explains how a single component acts on two eigenspaces.
`maximumPoints` and `maximumElements` have the same complete-enumeration
contract as [torus intersection](torus-intersection.md). There is no partial sum
when a limit is exceeded. These bounds apply before any value is returned.

## Nonempty Frobenius-permuted centralizers

The nonsplit rational projective involution has its two A₁ factors exchanged
by Frobenius. The ordinary Green provider returns the A₁ table over F₉ at q=3,
with formal entries q²+1 and 1−q². Both rational torus points and each component
transport retain weight one. This gives nonempty evaluations:

```js
import {
  rootdatum,
  Rational,
  ss,
  rationalSemisimpleClasses,
  mixedClasses,
  subspets,
  deligneLusztigMixedValue,
} from 'tschevie';

const G = rootdatum('pgl', 4);
const splitting = rationalSemisimpleClasses(G, ss(G, [0, new Rational(1, 2), 0]), 3);
const mixed = mixedClasses(splitting, 1);
const pairs = subspets(G, [], [0, 2]);
const quartic = subspets(G, [], [0, 1, 2]);
console.log(
  [0, 1].map((i) => deligneLusztigMixedValue(mixed, pairs, i).value.toBigInt()).join(', '),
);
console.log(
  [0, 1]
    .map((i) =>
      deligneLusztigMixedValue(mixed, pairs, i, {
        character: [1, 1, 0],
      }).value.toBigInt(),
    )
    .join(', '),
);
console.log(
  [0, 1].map((i) => deligneLusztigMixedValue(mixed, quartic, i).value.toBigInt()).join(', '),
);
const result = deligneLusztigMixedValue(mixed, pairs);
console.log(result.intersection.points.length, result.terms.length);
console.log(result.terms[0].green.toRationalPolynomial().toString());
```

```text
40, 4
0, 0
-16, 2
2 4
q^2 + 1
```

The two mixed labels are s and sJ, with connected unipotent labels `11,11`
and `2,2`. There are ten lines over F₉ at identity and one fixed line for a
regular unipotent norm. The (2,2) torus has two projective matches and two
component transports each; the ratio character has opposite signs on the two
matches. The (4) torus has one match and two elliptic-return contributions.

This reduction applies to arbitrary certified factor-cycle lengths. The
ordered return word is shared with the Levi-map implementation and uses the
inverse root action phi⁻ᵏ in its k-th pass. The existing provider performs the
exact substitution q→q^d. Its family operation rejects unsupported actions
remaining inside a returned factor. A connected central-torus quotient can
supply this reduction while the public mixed record and all transports retain
the caller's original lattices and full Frobenius. The
[oracle guide](oracles.md#nonempty-factor-cycle-mixed-values) separates the
complete PGL₄ fixtures from higher-cycle and isogeny regression controls.

## Symplectic transvections and central multiples

The B/C provider resolves ordinary torus words by signed cycle type in every
rank, using the caller's paired Cartan frame. This includes the two distinct
reflection classes in rank two. For Sp₄ in odd characteristic, the independent
fixtures evaluate a transvection and its product with −I on both rational
component labels.

```js
import {
  rootdatum,
  Rational,
  ss,
  rationalSemisimpleClasses,
  mixedClasses,
  subspets,
  deligneLusztigMixedValue,
} from 'tschevie';

const G = rootdatum('sp', 4);
const center = ss(G, [new Rational(1, 2), new Rational(1, 2)]);
const mixed = mixedClasses(rationalSemisimpleClasses(G, center, 3));
const transvections = mixed.classes.filter((cl) => cl.representative.name.startsWith('211('));
for (const word of [[], [0], [1]]) {
  const T = subspets(G, [], word);
  console.log(
    transvections.map((cl) => deligneLusztigMixedValue(mixed, T, cl).value.toString()).join(', '),
  );
}
console.log(
  deligneLusztigMixedValue(mixed, subspets(G, []), transvections[0], {
    character: [1, 0],
  }).value.toString(),
);
```

```text
16, 16
10, 10
-8, -8
-16
```

The native Sp₄ frame has long root 2e₀ at index 0 and short root e₁−e₀ at
index 1. The center has phase coordinates (1/2,1/2), so the first natural
weight evaluates to −1. Each selected mixed class has one torus point and
one component transport of weight one. The two transvection labels stay
distinct even though these values agree.

For a transvection u=I+vφ, a stable Lagrangian contains v, and u acts trivially
on it. In dimension four there are q+1 such planes, each containing q+1
lines, giving R₁(u)=(q+1)². Multiplication by −I preserves exactly the same
flags. More generally, the split transvection value in Sp₂ₙ is

```text
product(i=1..n-1)(q^i+1) * product(i=1..n)(1+q+...+q^(i-1)).
```

The two nonsplit reflection values also follow from flag counts. Fixed
isotropic lines number q²+q+1; fixed Lagrangians number q+1. For a rank-one
standard parabolic P_s, its permutation character is (R₁+R_s)/2, hence:

| Word  | Rational torus                 | Signed R_T(1) at u | Hogan Table 4 row |
| ----- | ------------------------------ | ------------------ | ----------------- |
| `[]`  | Split, order (q−1)²            | (q+1)²             | H₃, same sign     |
| `[0]` | Mixed one-cycles, order q²−1   | q²+1               | H₅, opposite sign |
| `[1]` | Positive two-cycle, order q²−1 | 1−q²               | H₂, opposite sign |

[Hogan, Tables 2 and 4, pp. 10–11](https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=kent1489766963453771&disposition=inline)
uses positive-degree generalized characters. H₂ and H₅ therefore require a
minus sign to obtain the signed Deligne–Lusztig normalization used by this
API. The expected values above are derived from complete and partial flags;
the [oracle guide](oracles.md#symplectic-mixed-values-from-isotropic-flags)
records the exact coefficient format and field controls.

## Coverage and dependencies

| Scope                                                | Status                                                                                                        |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| R_T^GLₙ(1), every rational Jordan type               | Rank-general exact implementation; natural GL lattices and identity cosets                                    |
| Symbolic oracle coverage                             | Complete dimensions 1–5; mixed types in dimensions 6 and 8, every torus partition                             |
| Independent full-group checks                        | Class mass and weighted scalar products in dimensions 2–5 at q=2,3,4                                          |
| Given rational mixed class, integral torus character | Exact values through B/C signed cycles, split and unitary type-A returns, orthogonal frames and tori          |
| Further nonempty centralizers                        | The return provider supplies the ordinary row. Coupled central-torus quotients require split returns          |
| Independent symplectic mixed coverage                | Sp₄ split at q=3,5,9 and reflection tori at q=3,5, both central parts and rational labels; split Sp₆ at q=3,5 |
| Further ordinary-table cross-checks                  | Corrected Srinivasan/Przygocki recomposition and Shinoda CSp₄ comparisons are separate reference gaps         |
| General class-function arithmetic                    | A broader shared domain is needed for functions that distinguish primary polynomials                          |

## Symbolic component contributions

The [contribution adapter](symbolic-deligne-lusztig.md#component-transport-contribution-expressions)
combines the same ordinary Green plan with an explicit formal theta chart.
It accepts a rational torus intersection and an exact connected unipotent
label, independently of full mixed-class fusion. Raw component transports
remain visible beside the pointwise polynomial sum. Native SO₅ controls give
`2θ(-1)` on the regular/identity A₁ pair and `2(1-q²)θ(-1)` at identity;
the nonsplit four-space class exists and misses the positive two-cycle torus.

The full SO₅ mixed catalog is also available in odd characteristic. Its signed
one-cycle torus meets the nonsplit four-space label, giving `2(q²+1)θ(t)` at
identity and `2θ(t)` on either regular rational label. The two tori have the
same order q²−1; their intersections retain the different rational labels.
See the [orthogonal component rule](mixed-classes.md#odd-characteristic-orthogonal-components).
