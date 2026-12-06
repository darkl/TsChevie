# Levi induction and restriction

`harishChandraInduction` computes exact unipotent-character multiplicities for
Frobenius-stable standard Levis in split types A/B/C/D, unitary type A, order-two D and triality D4.
`harishChandraRestriction` gives the
adjoint map. `lusztigInduction` and `lusztigRestriction` extend these maps to
rational Levis in split A/B/C/D, unitary A, order-two D and triality D4 with nonsplit Frobenius, retaining signed integer coefficients.
GL, SL, PGL, intermediate central quotients and central-torus
extensions use the same partition rule while retaining their actual root data.

```js
import { rootdatum, harishChandraInduction, harishChandraRestriction } from 'tschevie';

const G = rootdatum('gl', 3);
const induction = harishChandraInduction(G, [0]);
console.log(induction.rowNames.join(', '));
console.log(induction.columnNames.join(', '));
console.log(induction.apply([0, 1]).join(', '));
console.log(induction.apply([1, 0]).join(', '));
console.log(harishChandraRestriction(G, [0]).apply([0, 1, 0]).join(', '));
console.log(induction.parabolicIndex.toString());
```

```text
11\otimes Id, 2\otimes Id
111, 21, 3
0, 1, 1
1, 1, 0
1, 1
q^2 + q + 1
```

The selected simple root 0 gives GL₂×GL₁ inside GL₃. Ambient partitions start
with Steinberg `111` and end with the trivial character `3`. Thus the trivial
GL₂ character induces to χ₍₃₎+χ₍₂,₁₎, and Steinberg induces to
χ₍₂,₁₎+χ₍₁,₁,₁₎. Restricting χ₍₂,₁₎ gives one copy of each Levi character.

## Inputs and matrix orientation

The Levi argument is a set of zero-based simple-root indices in the input
paired-root frame. Omission selects the maximal torus. Selecting all simple
roots gives the identity map. Duplicate, fractional and out-of-range indices
raise `RangeError`. The type-A chain starts at the lower-numbered endpoint;
`chain`, `blockRoots` and `blockSizes` record the resulting ordered blocks.
Reordering simple roots transports these indices without changing the caller's
character or cocharacter lattice.

Both directions use `scalar[source][target]`. Induction rows are Levi
irreducibles in Cartesian block order, with the last factor varying fastest;
columns are ambient irreducibles. Restriction reverses those axes and transposes
the induction matrix. `sourceCharacters`, `targetCharacters`, `rowNames` and
`columnNames` describe the corresponding bases. Narrow `parameter.kind` before
reading a partition or a Levi product tuple.

Multiplicities are immutable `bigint` matrices. `apply` accepts a source vector
of safe integer numbers or `bigint` values and returns target coefficients.
Negative entries represent virtual characters. An incompatible vector length
or a nonintegral/unsafe number raises `RangeError`. For Harish–Chandra maps,
the family data and direction-specific table are cached by the original input
and Levi set. Lusztig maps also include the
normalizing twist word in that key.

`group` retains the ambient datum and `levi` retains the actual selected root
and coroot rows in the full ambient lattices. `sourceGroup` and `targetGroup`
follow the map direction. Root-trivial ordinary Frobenius cosets are supported;
`coset` and `leviCoset` retain their complete central actions.

Rational Levi maps assemble wF in the ambient lattice and normalize it through
ordinary paired-root coset validation. The full central action is retained.
Whole-block Frobenius cycles use the forward row action and increasing first-block
order; family data determines whether each orbit gives GL_m(q^d) or U_m(q^d).
This shared ordering supplies the rational factors in the Levi character tuple.

A central quotient can couple the Levi's semisimple components. Its unipotent
partition basis still follows the ordered GL-block character catalogs. The
implementation reuses the [product character API](products.md) for these labels
and exact generic degrees, independently of structural product decomposition.
The table retains the actual Levi lattice alongside this character basis.
The [product certificate](products.md#integral-factor-certificate-and-scope)
checks independent integral factors when a direct-product table is requested.

## Rank-general algorithm

For a Levi partition tuple (λ₁,…,λᵣ), induction expands the Schur product
s₍λ₁₎⋯s₍λᵣ₎. The coefficient of s₍ν₎ is the unipotent-character multiplicity.
Each pair product uses Littlewood–Richardson tableaux of ν/λ with the other
partition as content. Rows increase weakly, columns strictly, and the
right-to-left, top-to-bottom reading word satisfies the lattice-prefix
inequalities. Counts and subsequent sums use arbitrary-precision integers.
Symmetry lets the smaller factor supply the content; exact coefficients are
memoized. Iterated products support any number and size of blocks.

`parabolicIndex` is the exact q-multinomial
prod₍ᵢ₌₁…ₙ₎(qⁱ−1) / prod₍ᵦ₎ prod₍ᵢ₌₁…ᵦ₎(qⁱ−1).
`inducedDegrees`, in Levi order in both directions, multiply the corresponding
generic degrees by this polynomial. The fixtures independently recompose them
from ambient degrees and the induction matrix. Construction uses standalone
character data and needs no Green, ICC or actual-value tables.

## Rational Levis and Lusztig induction

Pass a third argument to select a rational Levi form: a word in zero-based
ambient simple reflections, multiplied in written order on character rows.
The word composed with ambient Frobenius must normalize the selected Levi root
subsystem. For the maximal
torus of GL₃, the word `[0]` gives cycle type (2,1):

```js
import { rootdatum, lusztigInduction, lusztigRestriction } from 'tschevie';

const G = rootdatum('gl', 3);
const induction = lusztigInduction(G, [], [0]);
console.log(induction.columnNames.join(', '));
console.log(induction.apply([1]).join(', '));
console.log(induction.degreeIndex.toString());
console.log(lusztigRestriction(G, [], [0]).apply([1, 0, 0]).join(', '));
```

```text
111, 21, 3
-1, 0, 1
-q^3 + 1
-1
```

Thus the induced virtual character is χ₍₃₎−χ₍₁,₁,₁₎, of degree 1−q³.
Restriction is its exact adjoint in the orthonormal irreducible bases.
Both maps use the same `scalar[source][target]` and `apply` conventions as
Harish–Chandra induction, including negative virtual coefficients.

A Frobenius cycle of d equal geometric GL blocks of size m contributes one
rational character factor GLₘ(qᵈ). `factors` records its `size`,
`extensionDegree` and zero-based geometric `blocks`. Cycles start at their
lowest block index and follow the forward row action; factors are ordered by
that first index. The partition tuple has one entry per rational factor,
with the last varying fastest. Torus factors retain the explicit `Id` label.

For example, exchanging the two size-two blocks of GL₄ gives a non-torus
Levi GL₂(q²):

```js
import { rootdatum, lusztigInduction } from 'tschevie';

const induction = lusztigInduction(rootdatum('gl', 4), [0, 2], [1, 0, 2, 1]);
console.log(induction.factors.map((f) => `${f.size}:${f.extensionDegree}`).join(', '));
console.log(induction.rowNames.join(', '));
console.log(induction.scalar[0].join(', '));
console.log(induction.scalar[1].join(', '));
console.log(induction.sourceCharacters[0].degree.toString());
console.log(induction.levi.rank, induction.leviCoset.order);
```

```text
2:2
11, 2
1, -1, 1, 0, 0
0, 0, 1, -1, 1
q^2
4 2
```

`levi` retains the two actual embedded A₁ components in the caller's full
paired lattices. `leviCoset` records their exchanging Frobenius and the
complete central action. Within-Levi Weyl factors normalize away in this
coset. Character indexing by rational factors preserves coupled central
quotients, independently of the structural direct-product API.

An empty twist agrees with Harish–Chandra induction. Invalid roots or word
indices, a word that does not normalize the Levi, unsupported ambient root
Frobenius and invalid coefficient vectors raise `RangeError`. Supported ambient actions fix each simple root or reverse the type-A chain;
the complete central action is retained.
Cached tables use the original input, Levi set, twist word and direction.

### Signed symmetric-function algorithm

For rational factors GLₘᵢ(qᵈⁱ) in a split ambient group, with partitions λᵢ,
the signed induction
coefficients are the Schur coefficients of prodᵢ ψ₍dᵢ₎(s₍λᵢ₎), where
ψ₍d₎(pᵣ)=p₍dr₎. The Frobenius characteristic formula expands
s₍λ₎=sum₍ρ₎ χ₍λ₎(ρ)p₍ρ₎/z₍ρ₎. Murnaghan–Nakayama computes the character
values; exact rational sums give the integral Adams coefficients. Existing
Littlewood–Richardson products multiply the resulting Schur expansions.
For d=1 this is the same Schur product used by Harish–Chandra induction.

Source generic and fake degrees substitute qᵈ in each factor; their `a` and
`A` bounds use the original q. `degreeIndex` is the signed ratio
εG εL |Gᶠ|ₚ′ / |Lᶠ|ₚ′. After canceling common central factors, its denominator
is prodᵢ prod₍j=1…mᵢ₎(q^(dᵢj)−1), its numerator is prod₍j=1…n₎(qʲ−1),
and εG εL=(−1)^(n−sumᵢ mᵢ). `inducedDegrees` multiplies each source generic
degree by this exact polynomial and stays in Levi order for both map directions.
Fixtures also recompose every induced degree from the signed matrix and ambient
degrees. Construction uses standalone character data and no Green or ICC factors.

## Unitary ambient groups

Unitary Harish–Chandra induction uses a standard Levi whose selected simple
roots are stable under the ambient diagram reversal. Reversal pairs equal
outer geometric blocks; each pair contributes a split GL factor over q².
A fixed central block contributes a unitary factor. `factors` records these
rational character factors on a unitary Harish–Chandra table. The actual
`levi` and `leviCoset` retain the caller's full paired lattices and Frobenius.

For U₃ the rational-parabolic Levi is a torus, and its trivial character
induces to the two principal characters. The remaining character is cuspidal:

```js
import { rootdatum, harishChandraInduction, lusztigInduction, lusztigRestriction } from 'tschevie';

const G = rootdatum('u', 3);
const hc = harishChandraInduction(G);
console.log(hc.columnNames.join(', '));
console.log(hc.apply([1]).join(', '));
console.log(hc.parabolicIndex.toString());
console.log(lusztigInduction(G, [], [0]).apply([1]).join(', '));
console.log(lusztigRestriction(G, [], [0]).apply([1, 0, 0]).join(', '));
```

```text
11, ^2A2, 2
1, 0, 1
q^3 + 1
-1, -1, 1
-1
```

Here `11` and `2` are CHEVIE's unitary principal labels; `^2A2` is the
cuspidal label. The nonsplit torus has Frobenius order six on the full
character lattice. The degree q³+1 of the parabolic row also counts isotropic
lines in a three-dimensional Hermitian space.

For Lusztig induction, wF can normalize a Levi even when F alone does not.
Its permutation on geometric blocks is the reflection word followed by
natural coordinate reversal. A length-d cycle gives GLₘ(qᵈ) for even d and
Uₘ(qᵈ) for odd d. `unitary: true` marks the latter in `factors`; omission
retains the split-factor representation. Factor models specify the character
basis; the actual central quotient and torus action remain in `leviCoset`.
Rank-one root-trivial actions retain their existing split-root conventions.

For example, a Weyl twist changes the exchanged A₂ components of SU₆ into two
unitary rational factors. The cuspidal source pair has multiplicity −2 on
the ambient cuspidal character:

```js
import { rootdatum, lusztigInduction } from 'tschevie';

const t = lusztigInduction(rootdatum('su', 6), [0, 1, 3, 4], [2, 1, 0, 3, 2, 1, 4, 3, 2]);
console.log(t.levi.rank, t.factors.map((f) => f.unitary).join(', '));
console.log(t.rowNames[4], t.columnNames[5]);
console.log(t.scalar[4][5].toString());
```

```text
5 true, true
^2A2\otimes ^2A2 ^2A5
-2
```

The shared Adams/Schur kernel computes the coefficients of
prodᵢ ψ₍dᵢ₎(s₍λᵢ₎), then multiplies by σ₍ν₎ prodᵢ σ₍λᵢ₎.
For each split slot σ=1; for a unitary slot σ=(−1)^A, where A is the
highest split hook-degree exponent. This is the product of CHEVIE's
preferred-extension sign (−1)^a and its Fourier sign (−1)^(a+A).
The factor catalog supplies the actual unitary generic and signed fake
degrees; both substitute qᵈ before taking products.

For a unitary factor the prime-to-characteristic order product is
prod₍j=1…m₎(qʲ−(−1)ʲ), and its split rank is floor(m/2).
For a split factor those quantities are prod₍j=1…m₎(qʲ−1) and m.
`degreeIndex` uses these order products and the parity of the split-rank
difference. Common central factors cancel while the actual Frobenius stays
on the datum. The same index is `parabolicIndex` for an F-stable HC Levi.
Every fixture checks it independently using the actual Julia generic orders
and generic signs, and recomposes the full induced-degree polynomials.

## Split types B and C

Harish–Chandra induction and adjoint restriction support split SO, PSO and
Spin of odd natural dimension, and Sp, PSp and CSp. Select the standard Levi
by zero-based caller simple roots. Its source characters are tensor products:
the B/C factor comes first when present, followed by GL factors along the
canonical chain, with the last factor varying fastest.

The chain starts at the multiple-edge tip. `classicalRank` and
`classicalRoots` identify its initial selected segment; `blockSizes` and
`blockRoots` describe the remaining GL blocks, including singleton torus
factors. Rank one uses A₁ partition labels. The original ambient lattice rank
and selected paired rows remain in `levi`, including central quotients that
couple the factors. A root-trivial central Frobenius is retained in
`leviCoset`; the model factor product supplies character indexing.

For the line Levi of Sp₆, the cuspidal Sp₄ character induces to two
nonprincipal characters, each once:

```js
import { rootdatum, harishChandraInduction, harishChandraRestriction } from 'tschevie';

const G = rootdatum('sp', 6);
const induction = harishChandraInduction(G, [0, 1]);
const cuspidal = induction.rowNames.findIndex((name) => name.startsWith('B2'));
console.log(
  induction.columnNames.filter((_, j) => induction.scalar[cuspidal][j] !== 0n).join(', '),
);
console.log(induction.scalar[cuspidal].filter((n) => n !== 0n).join(', '));
console.log(induction.levi.rank, induction.classicalRank, induction.blockSizes.join(', '));
console.log(harishChandraRestriction(G, [0, 1]).scalar.length);
```

```text
B2:2, B2:11
1, 1
3 2 1
12
```

For odd q, the two generic degrees are q(q−1)(q³−1)/2 and
q⁴(q−1)(q³−1)/2. Tests compare every coefficient against these published
formulas, independently of the Julia oracle, following
[An–Hiss, §6 Case 5](https://www.math.rwth-aachen.de/homes/Gerhard.Hiss/Preprints/restunipotI.pdf#page=27).

### Relative signed-partition algorithm

An odd-defect symbol of defect d belongs to the cuspidal rank
(d²−1)/4 and has a relative B bipartition. Harish–Chandra induction preserves
d and induces that relative character with the GL partition characters.
Under the wreath-product characteristic map, a GL factor s₍λ₎ contributes
s₍λ₎(x+y)=sum₍μ,ν₎ c^λ₍μ,ν₎s₍μ₎(x)s₍ν₎(y). Multiplication in each alphabet
uses the same exact Littlewood–Richardson kernel as split type A. No Green,
ICC or actual-value table is constructed.

The parabolic index is the quotient of Weyl Poincaré polynomials. Multiplying
it by each source degree gives `inducedDegrees` in source tensor order.
Restriction transposes the exact integer matrix in the orthonormal character
bases. Both directions share cached family data.

### Paired C₂ frames and oracle evidence

Canonical B₂ identification reverses the two simple roots of a C₂ factor.
Its embedding in a larger C group therefore exchanges two principal source
characters before the signed Schur calculation. The implementation determines
this permutation from dimension and the two reflection traces; cuspidal
characters retain their symbols. The resulting maps satisfy transitivity
through C₂ inside C₃.

The pinned Julia `hc_induction_table` loses this source transport in four
fixture cases with a mixed C₂ Levi. The fixture retains its complete raw matrices and
records the disagreement. An independent Julia `induction_table` for the
actual Weyl subgroup supplies the principal block, using the equality of
principal Harish–Chandra and Weyl induction. Nonprincipal blocks use the
pinned HC output. All 23 fixtures compare the full resulting matrices in both
adjoint directions, labels, original Levi rows and exact degree polynomials.
They include both B₂/C₂ Levi embeddings, the six isogeny forms, higher-rank
series, central directions and reordered roots. Further independent tests
check split flag counts, the published Sp₆ nonprincipal case and a
held-out rank-eight Levi with the rank-six cuspidal source.

Generate these fixtures explicitly:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/harish-chandra-bc.jl > harish-chandra-bc.txt
npm run fixtures:harish-chandra-bc -- --from harish-chandra-bc.txt
```

### Rational B/C Levis

`lusztigInduction` and `lusztigRestriction` also accept rational standard
Levis in split B/C. The reflection word acts on signed natural coordinates,
with the multiple-edge tip first in `chain`. It preserves the initial
classical segment and permutes the remaining whole GL blocks. A positive
cycle of d equal blocks gives GL_m(q^d); a negative cycle gives U_m(q^d),
marked `unitary: true` in `factors`. The classical factor comes first in
source tensor parameters when present. The actual Levi keeps the original
integral lattice, and `leviCoset` keeps its full normalized Frobenius.

For Sp₄ the Coxeter torus has order q²+1. Its signed Deligne–Lusztig
character includes the cuspidal B₂ character with coefficient one:

```js
import { rootdatum, lusztigInduction } from 'tschevie';

const induction = lusztigInduction(rootdatum('sp', 4), [], [0, 1]);
console.log(induction.columnNames.join(', '));
console.log(induction.apply([1]).join(', '));
console.log(induction.factors[0].extensionDegree, induction.factors[0].unitary);
```

```text
11., 1.1, .11, 2., .2, B2
0, -1, 1, 1, 0, 1
2 true
```

The central Weyl torus of order (q+1)² instead has cuspidal coefficient −2.
The independent Sp₄ regressions distinguish these signs without choosing an
order for the two equal-degree characters.

The computation first induces **almost characters**. A signed length-d GL
cycle sends each power sum `p_k` to `p_(dk)(x)+ε^k p_(dk)(y)`, where ε is its
cycle sign. Expand a Schur factor by the same Littlewood–Richardson
coproduct as above, then apply Adams operations separately in both alphabets.
The sign is applied before multiplying the power-sum indices by d; this
preserves negative even cycles. Unitary source slots carry their existing
preferred-extension factor (−1)^A.

The stored B/C symbols have positive odd defect. For this characteristic map,
orient the signed defect to 1 modulo 4, interchanging the alphabets for
defect 3 modulo 4. This is the signed symbol convention in
[Wang, §§2.4–2.5](https://arxiv.org/html/2406.17514v1#S2.SS4).
Exchanging both source and target alphabets leaves positive block induction
unchanged. A negative size-m GL cycle acquires (−1)^m. Thus defect-three and
defect-five series can have different comparison phases even when their
normalized Frobenius eigenvalues agree. The oracle records and checks these
phases separately.

With source rows and target columns, the final matrix is S_Lᵀ A S_G,
where A is almost-character induction and S_L, S_G are the exact Fourier
blocks. This step produces the cuspidal coefficients of elliptic tori.
Restriction transposes the resulting integral matrix. Generic degrees satisfy
the signed degree-index identity, checked as full formal polynomials.
All these operations use standalone character data; Green and ICC tables
remain lazy.

The exact fixtures include Sp/SO/PSO/Spin/PSp/CSp torus and non-torus controls,
positive and negative even cycles, U₃(q²), a rank-six classical source with
three almost Harish–Chandra series, reordered paired roots, and internal
Levi words that normalize away. Native whole-Levi generic/fake degrees,
induction/restriction wrappers and symbolic induced-degree recomposition are
checked before importing the fixtures. Regenerate explicitly:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/lusztig-bc.jl > lusztig-bc.txt
npm run fixtures:lusztig-bc -- --from lusztig-bc.txt
```

## Split type D

Harish–Chandra induction and adjoint restriction support one split Dₙ component
(n≥4), including SO, PSO, Spin, half-spin and central-torus forms. The actual
Levi remains in the original character and cocharacter lattices. A root-trivial
ambient Frobenius, including its central action, remains on `leviCoset`.

`chain` lists the canonical D fork: its two ends first, the common neighbor
third, then the tail. Selecting both ends gives an initial D_b factor, followed
by ordered GL blocks. Otherwise the selected end and tail form an A chain.
`forkOrientation` records end 0 or 1 for that all-GL Levi; initial D segments
use 0. This distinction changes induction into degenerate character pairs.
`classicalRoots` lists the D support in sorted input order, fixing its source
catalog frame independently of the ambient canonical order.

The first tensor factor is the D_b character when present. The boundary
D₂=A₁×A₁ has a nested product of two partition parameters; D₃=A₃ has a partition
of four. Higher D factors have symbol parameters, retaining `symbol.degeneracy`
for each periodic constituent. Remaining GL factors use partitions, with the
last factor varying fastest. Narrow `parameter.kind` before reading a factor.

For the line Levi in Spin₁₀, the D₄ cuspidal character induces to two
nonprincipal characters, each once:

```js
import { rootdatum, harishChandraInduction } from 'tschevie';

const table = harishChandraInduction(rootdatum('spin', 10), [0, 1, 2, 3]);
const cuspidal = table.rowNames.findIndex((name) => name.startsWith('D4'));
console.log(table.columnNames.filter((_, j) => table.scalar[cuspidal][j] !== 0n).join(', '));
console.log(table.scalar[cuspidal].filter((value) => value !== 0n).join(', '));
console.log(table.levi.rank, table.classicalRank, table.blockSizes.join(', '));
```

```text
D4:2, D4:11
1, 1
5 4 1
```

Principal-series multiplicities are Weyl character inner products over the
parabolic conjugacy classes. Source class words are embedded through the actual
simple-root indices, then classified as even signed permutations in the ambient
fork frame. All-even positive cycles have two classes: diagonal sign-conjugator
parity distinguishes them. The two degenerate character values are their B-type
restriction half-sum and half-difference, with the symmetric character on the
halved cycle partition. Thus both pairs remain distinct without enumerating
all Weyl-group elements.

A nonprincipal symbol of positive defect d=4k has cuspidal rank d²/4. Its relative
B bipartition induces by the existing exact two-alphabet Schur rule. The degree
index is the Weyl Poincaré quotient; full symbolic induced degrees independently
check the normalization. Both adjoint maps share cached data and construct
standalone character catalogs rather than Green or ICC tables.

The independent D₆ end-node regression orients the ((3),(3)) pair by which member
receives the trivial S₆ source. Its restrictions are (6)+(4,2) and (5,1)+(3,3),
and the other end swaps them. These are the symmetric/exterior-square Schur
identities for (3); the test does not depend on literal ± names.

Reordered roots retain the existing public canonical Cartan frame. Julia can
choose a different geometric fork orientation. The oracle exporter records
`nativeChain`, the exact native-to-public character actions and literal
`nativeInduction`, alongside the aligned full matrices. It computes diagram
actions on standalone adjoint Cartan models: an automorphism of a D₄ Levi need
not extend to its parent root system. This transport preserves the public
labels and source tensor parameters; it records a convention change rather
than changing the raw oracle values.

Regenerate the exact fixtures explicitly:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/harish-chandra-d.jl > harish-chandra-d.txt
npm run fixtures:harish-chandra-d -- --from harish-chandra-d.txt
```

### Rational type-D Levis

`lusztigInduction` and `lusztigRestriction` support rank-general rational Levis
in a split D ambient group. A written ambient reflection word specifies wF;
the result retains the actual integral Levi and its full normalized Frobenius.
Equal GL blocks form positive or negative cycles, yielding GL_m(q^d) or
U_m(q^d). The initial D_b factor can acquire the order-two graph action.
Twisted D₂ has one partition factor for A₁(q²), and twisted D₃ has the unitary
A₃ partition catalog. These indexing models leave the caller's lattice intact.

For example, the Coxeter torus in Spin₈ has order (q+1)(q³+1). Its signed
Deligne–Lusztig decomposition includes the nonprincipal D₄ character:

```js
import { rootdatum, lusztigInduction } from 'tschevie';

const table = lusztigInduction(rootdatum('spin', 8), [], [0, 1, 2, 3]);
console.log(table.columnNames.filter((_, j) => table.scalar[0][j] !== 0n).join(', '));
console.log(table.scalar[0].filter((value) => value !== 0n).join(', '));
console.log(table.levi.rank, table.classicalRank);
```

```text
1.111, .1111, 11.2, 1.3, .4, D4
-1, 1, 1, -1, 1, 1
4 0
```

The principal almost-character calculation sums exact Weyl-coset class inner
products. Representatives include the normalized Frobenius before their signed
cycle classification, preserving both split class parities and degenerate
character labels. A negative GL orbit includes the type-A longest-element
correction; its preferred extension and unitary Fourier signs combine to
(-1)^A. Only conjugacy classes are enumerated.

For a defect d=4k almost series, the relative B alphabets are exchanged when
k is odd. Twisted source almost symbols already carry that orientation.
The shared signed Schur/Adams rule then supplies the cuspidal comparison phase
of a negative GL block cycle. Source and target Fourier families recover the
actual-character matrix; restriction is its transpose. The signed degree ratio
uses (q^b±1) times prod(q^(2i)-1), 1≤i<b, for the classical factor, with the
plus sign for the graph twist. Common ambient central factors cancel.

The complete exact fixtures cover ranks four through eight, SO/PSO/Spin,
both half-spin frames, CSO/gpin controls, nonsplit tori, non-torus rational Levis,
D₂/D₃ boundaries, nonprincipal D₄ series, reordered roots and within-Levi
normalization. Independent controls orient the D₄ ((2),(2)) pair by the ordinary
GL₄ end's trivial source: the constituent differences on permutation tori
(4) and (2,2) are 2 and 4, and change sign under one-coordinate sign conjugacy.
All checked split standard Levis agree with Harish–Chandra induction. A held-out
D₉ torus checks the class-centralizer norm and formal degree index while Green
and ICC construction is blocked.

Regenerate explicitly:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/lusztig-d.jl > lusztig-d.txt
npm run fixtures:lusztig-d -- --from lusztig-d.txt
```

## Order-two type D

Harish–Chandra induction and adjoint restriction support standard rational
Levis in ²Dₙ, n≥4. The verified scope is odd characteristic, across SO⁻,
Spin⁻, PSO⁻ and compatible CSO/GSpin/gpin and central-torus inputs. In D₄,
kernel-preserving half-spin involutions and both conjugate Spin/PSO arm
involutions retain their actual paired lattices. Select complete Frobenius
orbits in the caller's simple-root indices.

The oriented `chain` begins with the two exchanged ends. If selected, its
initial classical segment has rank `classicalRank` and sorted caller roots
in `classicalRoots`. The first source factor uses A₁(q²) partition labels at
rank two, unitary A₃ labels at rank three, and actual ²D symbols at higher
rank. The two small identifications are determined by exact generic degrees.
Remaining GL blocks follow the chain and vary their last factor fastest.

For the exchanged end-node orbit in Spin⁻₈:

```js
import { rootdatum, harishChandraInduction } from 'tschevie';

const G = rootdatum('spin-', 8);
const roots = G.W.components[0].indices;
const induction = harishChandraInduction(G, roots.slice(0, 2));
console.log(induction.rowNames.join(', '));
console.log(induction.sourceCharacters.map((character) => character.degree.toString()).join('; '));
console.log(induction.apply([0, 1]).join(', '));
console.log(induction.classicalRank, induction.blockSizes.join(', '), induction.levi.rank);
```

```text
11\otimes Id\otimes Id, 2\otimes Id\otimes Id
q^2; 1
1, 2, 1, 0, 2, 1, 2, 0, 1, 0
2 1, 1 4
```

The source rows are Steinberg and trivial for A₁(q²), with the two remaining
split torus factors contributing `Id`. Omitting both exchanged ends leaves
the anisotropic rank-one torus in the actual Levi. Its character is trivial;
the source indexing tuple contains the remaining GL models. Their block sizes
sum to n−max(1, `classicalRank`). The original lattices, ambient rank and full
Frobenius remain in `levi` and `leviCoset`, including independent central actions.

Actual Harish–Chandra symbols have defect d=2 modulo 4 and cuspidal rank
d²/4. The provider preserves d and applies the common two-alphabet Schur rule
to relative B bipartitions and GL partitions. The first nonprincipal series
appears at ²D₉; its cuspidal character induces to both relative rank-one
characters in ²D₁₀, each once, with Hecke exponent six. Preferred almost-series
symbols have a separate convention; HC construction uses the actual series.

The flag index is the root-system prime-to-p order ratio. For b=0 the source
factor is the anisotropic torus q+1; positive b uses the ²D_b order factor.
Common central orders cancel. Independent tests enumerate the weighted B₃
flag polynomial with parameters [2,1,1], compare Borel transitivity for both
root orbits and a mixed Levi, and check signed-character dimensions at a
held-out rank seven. Full central Frobenius and Green/ICC laziness are tested
across SO, Spin, GSpin and the half-spin frames.

The 116 complete pinned CHEVIE fixtures span ranks four, five, six, nine and
ten, all eight recorded form labels, reordered roots, compatible D₄ graph
frames, full/Borel boundaries and the first nonprincipal source. Both matrices,
actual series and character labels, full paired data/Frobenius and all symbolic
generic/fake coefficients are compared directly without Julia in routine tests.

Regenerate explicitly:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/harish-chandra-twisted-d.jl > hc-twisted-d.txt
npm run fixtures:harish-chandra-twisted-d -- --from hc-twisted-d.txt
```

### Rational Levis in order-two D

`lusztigInduction` and `lusztigRestriction` support rational Levis in the same
odd-characteristic ²D forms. Select the geometric standard Levi and a Weyl word
`w` for which `wF` preserves its root subsystem. The normalized action can give
a split or twisted classical source and signed cycles of GL blocks. Each cycle
indexes GL_m(q^d) or U_m(q^d) characters, while `levi` and `leviCoset` retain
the embedded paired lattices and complete Frobenius.

For example, a rational Levi in Spin⁻₈ has a split A₁×A₁ source and U₁/GL₁
torus factors. The following word changes its rational form from the standard
parabolic's A₁(q²) source:

```js
import { rootdatum, lusztigInduction } from 'tschevie';

const G = rootdatum('spin-', 8);
const roots = G.W.components[0].indices;
const word = [2, 0, 1, 2].map((i) => roots[i]);
const induction = lusztigInduction(G, roots.slice(0, 2), word);
console.log(induction.sourceCharacters.map((character) => character.degree.toString()).join('; '));
console.log(induction.apply([0, 0, 0, 1]).join(', '));
```

```text
q^2; q; q; 1
-1, 0, 1, 0, 0, 1, 2, 0, 1, 0
```

The source tuple puts the classical factor first, followed by rational block
cycles in lowest-block order. The last factor varies fastest. Rational torus
cycles all appear in `factors`, including the anisotropic rank-one cycle;
standard HC indexing omits that cycle's trivial character from its source tuple.
The matrices, generic degrees, actual paired Levi and full normalized action
agree for an empty twist on every checked standard rational parabolic.

The shared Weyl-coset inner product places preferred odd-signed extensions in
the principal **almost** series. Nonprincipal almost symbols have defects 4k;
the common signed Schur/Adams rule uses their preferred relative B alphabets.
Source and target family transforms recover actual irreducibles with their
actual HC labels. This preserves cuspidal comparison signs and the negative
Frobenius phase of a split-D cuspidal source in a tensor product.

`degreeIndex` is `ε_G ε_L |G^F|_(p′)/|L^F|_(p′)`. The ambient root-system split
rank is n−1; the source split rank follows its classical action and rational
block cycles. Common central factors cancel. Independent checks use a negative
seven-cycle torus: its degree index is `prod_(i=1)^6(q^(2i)−1)` and the exact
squared coefficient norm is seven.

Ninety-two complete coefficient fixtures span ranks four through nine, including
all nine rank-four torus classes, mixed extension/unitary block cycles,
nonprincipal split-D sources, compatible D₄ graph frames and reordered roots.
The test suite also checks all 116 standard-parabolic fixtures, full central
order-four actions, within-Levi normalization, adjunction and class/Green/ICC
laziness. Regenerate the exact records explicitly:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/lusztig-twisted-d.jl > lusztig-twisted-d.txt
npm run fixtures:lusztig-twisted-d -- --from lusztig-twisted-d.txt
```

## Triality D4

Harish–Chandra induction and adjoint restriction support both graph orientations
of `3D4`, `3D4sc` and `3gpin8`, including reordered paired roots and independent
central-torus actions. The Levi roots must be a union of Frobenius orbits.
Besides the Borel torus and full group, the standard rational Levis are the
fixed central node A1(q) and the three-arm orbit A1(q³).

The proper Levi source order is Steinberg, trivial, indexed by partitions
`11, 2`. GL₂ models supply these character labels and degrees at q or q³;
`levi` and `leviCoset` retain the actual integral root datum and full ambient
Frobenius. Each selected geometric A₁ node has `blockSizes` entry two and its
input root in `blockRoots`; `factors` groups these blocks into their forward
Frobenius cycle. The Borel uses size-one blocks for the four input roots. Full
group induction has one triality character factor and is the eight-row identity.

```js
import { rootdatum, harishChandraInduction } from 'tschevie';

const G = rootdatum('3D4');
const roots = G.W.components[0].indices;
const central = harishChandraInduction(G, [roots[2]]);
const arms = harishChandraInduction(G, [roots[0], roots[1], roots[3]]);
console.log(central.columnNames.filter((_, j) => central.scalar[1][j] === 1n).join(', '));
console.log(arms.columnNames.filter((_, j) => arms.scalar[1][j] === 1n).join(', '));
```

```text
phi1,0, phi2,2, phi1,3'', phi2,1
phi1,0, phi2,2, phi1,3', phi2,1
```

The six actual principal characters form the relative G₂ series, whose Hecke
weights are [1,3]. Induction from a rank-one Levi has multiplicity
(dim χ + ε χ(s))/2, with ε=1 for the trivial source and ε=−1 for Steinberg.
The relative Carter label determines the reflection trace, including the mixed
linear pair. Both actual cuspidals `^3D4[1]` and `^3D4[-1]` have zero coefficient
from every proper Levi. The seven principal almost characters remain a separate
basis for Green and Fourier computations.

The Borel row gives the relative character dimensions. Its exact flag polynomial
is (q+1)(q³+1)(q⁸+q⁴+1), computed by weighted enumeration of the twelve relative
Weyl elements. Central-node and arm indices divide by q+1 and q³+1 respectively.
Their two source rows sum to the Borel row, and generic degrees recompose
coefficientwise to source degree times the parabolic index. Construction uses
standalone character metadata and retains lazy Green/ICC paths.

Regenerate the 48 complete exact oracle cases explicitly:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/harish-chandra-triality.jl > hc-triality.txt
npm run fixtures:harish-chandra-triality -- --from hc-triality.txt
```

### Rational triality Levis

`lusztigInduction` and its adjoint support rational Levis in both triality
orientations. Supply an ambient reflection word w with wF normalizing the
selected geometric root subsystem. `leviCoset` normalizes within the Levi
and retains the full ambient Frobenius, including its central action.

For the central node s, the twist w₀s gives a nonsplit rational Levi. Here
w₀ acts as −I on the D₄ root span. Its trivial character induces with signed
coefficients, including both actual cuspidals:

```js
import { Coxeter, longestperm, rootdatum, lusztigInduction } from 'tschevie';

const G = rootdatum('3D4');
const W = new Coxeter(G.W.cartan);
const w0 = W.permtoword(longestperm(W));
const central = G.W.components[0].indices[2];
const induction = lusztigInduction(G, [central], [...w0, central]);
console.log(induction.rowNames.join(', '));
console.log(induction.apply([0, 1]).join(', '));
console.log(induction.levi.rank);
```

```text
11, 2
1, 0, 0, -1, 0, -1, 0, -1
4
```

The three-arm Levi uses the twist w₀t, with t the product of its three
commuting simple reflections. Its source characters have degrees 1 and q³.
Both rank-one maps use source order Steinberg, trivial, and the eight actual target
labels above. A torus has one `Id` character; its `blockSizes`, `blockRoots`
and `factors` are empty, while `levi` and `leviCoset` specify the actual
rational torus. In particular, its root-lattice characteristic polynomial
can be Φ₁₂. These indexing models preserve the caller's integral Levi data.

Split and unitary A₂ rational Levis are also supported. Their single source
model is GL₃ or U₃, with partition order `111, 21, 3`. The unitary middle
partition is a cuspidal source; its degree, signed fake polynomial and
Frobenius eigenvalue remain those of the actual unitary catalog. Geometric
A₂ blocks have size three and their two input roots in `blockRoots`.

For a proper Levi, the algorithm takes inner products of preferred ambient
extensions with the source on W_L F. Type-A Frobenius cycles use the shared
symmetric coset classes, including the unitary preferred-extension/Fourier
sign. Cyclic tensor traces reduce to one representative block. The target
Fourier families recover actual irreducibles. All seven
ambient coset classes are distinguished by cycle type on the 24 roots, so
paired-root reorderings and graph reversal share the same exact character
data. The signed torus degree is the fake-degree trace; each factor
divides the degree index by its flag polynomial. This is qᵈ+1 for A₁(qᵈ),
(q+1)(q²+q+1) for split A₂ and q³+1 for unitary A₂. Ordinary tests independently compare these
indices with det(qI−wF) and the triality generic order. Construction reads
standalone character metadata and preserves lazy Green/ICC routing.

The 170 complete exact oracle records cover all seven tori, standard and
nonsplit proper Levis, split/unitary A₂, full-group identity, within-Levi normalization, three
forms, both orientations and reordered paired roots. All 48 standard
Harish–Chandra oracle maps agree coefficientwise. A separate central
order-four Frobenius control retains total ambient order twelve.

Regenerate explicitly:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/lusztig-triality.jl > lusztig-triality.txt
npm run fixtures:lusztig-triality -- --from lusztig-triality.txt
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/lusztig-triality-a2.jl > lusztig-triality-a2.txt
npm run fixtures:lusztig-triality-a2 -- --from lusztig-triality-a2.txt
```

## Coverage and oracle evidence

| Case                               | Verified scope                                                                                                                                                                                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Split A standard Levis             | Rank-general tableau algorithm; 16 complete exact coefficient fixtures through GL₁₀                                                                                                                                                              |
| Isogenies and central directions   | GL, SL, PGL, SL₆/μ₂ and a nontrivial central extension; actual paired Levi lattices retained                                                                                                                                                     |
| Degenerate Levi boundaries         | Maximal torus, full-group identity, singleton blocks and the rank-zero torus                                                                                                                                                                     |
| Root frames and Frobenius          | Reordered paired roots with reversed native Levi factor order; root-trivial ambient central Frobenius                                                                                                                                            |
| Independent controls               | GL₃ decompositions, GL₃×GL₃ multiplicity two, symmetric-character inner products, induction transitivity and held-out GL₁₂ Pieri                                                                                                                 |
| Rational Levis in split A          | Rank-general Adams/Schur algorithm; 21 complete signed coefficient fixtures through GL₁₀, including GL₃(q²), GL₂(q³), mixed cycles, isogenies and reordered roots                                                                                |
| Rational-Levi independent controls | Split-Levi agreement on all 16 Harish–Chandra fixtures, direct mixed power-sum inner products, actual central Frobenius and a held-out degree-12 computation                                                                                     |
| Unitary HC and Lusztig maps        | Rank-general split/unitary factor operations; 26 full exact fixtures through U₉ for U/SU/PSU and intermediate quotients, including cuspidal sources, odd/even cycles and reordered roots                                                         |
| Unitary independent controls       | Hermitian flag counts, 2-core series preservation at a held-out U₁₀ Levi with the U₆ cuspidal source, and a full central-torus Frobenius control                                                                                                 |
| Split B/C standard Levis           | Rank-general signed Schur algorithm; 23 full exact fixtures through rank seven across SO/PSO/Spin and Sp/PSp/CSp, with a held-out rank-eight cuspidal control                                                                                    |
| Rational Levis in split B/C        | Rank-general signed Adams/Schur and Fourier algorithm; 48 full exact fixtures through rank seven, nonsplit GL/U block cycles, all isogenies, source phases and actual Frobenius                                                                  |
| B/C rational independent controls  | Sp₄ elliptic tori, direct signed power-sum inner products, all 23 split-Levi agreements, full central Frobenius and a held-out rank-eight torus                                                                                                  |
| B/C root-frame controls            | Actual Weyl induction for every principal block, paired C₂ transport and C₂→C₃ transitivity; full raw HC records retained                                                                                                                        |
| Split D standard Levis             | Rank-general Weyl class and relative Schur algorithms; 62 full exact fixtures through D₈, both end-node Levis, degenerate pairs, D₂/D₃ boundaries, half-spin and root-frame transport                                                            |
| Rational Levis in split D          | Rank-general Weyl-coset inner products and signed Schur/Adams/Fourier; 53 full exact fixtures through D₈, nonsplit tori, split/twisted classical sources and actual Frobenius                                                                    |
| D rational independent controls    | Degenerate D₄ torus differences, all 62 split-Levi agreements, exact signed-word round trips, central Frobenius and a held-out D₉ torus                                                                                                          |
| D independent controls             | D₆ end restrictions oriented by the trivial source, split-class word round trips through rank eight, central Frobenius and a held-out D₉ cuspidal Levi                                                                                           |
| Order-two D standard Levis         | Rank-general actual-symbol Schur induction in odd characteristic; 116 complete fixtures through rank ten, eight form labels, both small source identifications, nonprincipal series and caller-frame transport                                   |
| Order-two D rational Levis         | Shared preferred-coset inner product, signed Schur/Adams and Fourier assembly; 92 complete fixtures through rank nine, eight form labels, split/twisted classical sources, nonsplit tori and full paired Frobenius                               |
| Triality standard Levis            | Exact relative G₂ reflection induction; 48 full fixtures across three forms, both orientations, all four stable Levi sets and reordered roots; Borel compatibility, actual series labels and central Frobenius                                   |
| Triality rational Levis            | Exact preferred coset inner products and Fourier assembly; 170 full fixtures across all seven tori, split/unitary A₂, three forms, both orientations, nonsplit proper Levis and paired-root transport; independent torus orders and HC agreement |
| Other targets                      | Other families and multi-component ambient groups have separate future providers                                                                                                                                                                 |

The committed fixture records pin the public MIT Chevie.jl source revision and
file hashes. Native `hc_induction_table` has ambient rows and Levi columns; the
exporter records both orientations and the explicit partition transport. Each
coefficient is compared in the canonical exact polynomial schema, and every
generic degree is compared coefficientwise. Ordinary tests and CI read the
committed fixtures without starting Julia.

In the split type-A fixtures, the pinned `hc_restrict` wrapper has a
vector/matrix dimension error on nontrivial inputs. Those records retain the
wrapper error and use the adjoint of the verified induction matrix. Split type-A Levi degree parity
uses the canonical GL-block catalogs and the flag-index identity; native
subgroup degree output is retained as informational metadata.

Explicit fixture generation:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/harish-chandra-a.jl > hc-a.txt
npm run fixtures:harish-chandra-a -- --from hc-a.txt
```

See the [oracle methodology](oracles.md) and the
[pinned implementation](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Lusztig.jl)
for source conventions and provenance.

The type-A and B/C rational-Levi exporters additionally check both native
`lusztig_induce` and `lusztig_restrict` wrappers against the complete matrices.
The split/order-two D exporters check native induction and record the exact matrix transpose
for adjoint restriction. Their row order is
transported by explicit partition tuples, and normalized Levi Frobenius matrices
are compared in the actual input lattices. Regenerate them explicitly with:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/lusztig-a.jl > lusztig-a.txt
npm run fixtures:lusztig-a -- --from lusztig-a.txt
```

Unitary fixture regeneration uses the same canonical coefficient format:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/unitary-levi.jl > unitary-levi.txt
npm run fixtures:unitary-levi -- --from unitary-levi.txt
```

The exporter records both literal whole-Levi labels and explicit partition
tuples. Tests transport native rows to tensor labels from the factor catalogs.
Twelve F-stable cases check equality of native HC and Lusztig induction;
all 26 cases check the full matrices and their adjoints. The native HC
restriction wrapper's dimension error remains separate from these checked
adjoint matrices. Ordinary tests and CI require no Julia.

## Reducible ambient groups

For an ordinary root datum or coset with certified integral factors, both
induction APIs tensor the corresponding factor maps. The last ambient factor
varies fastest. The selected roots and the Weyl word use the original global
simple-root numbering; generators from different factors commute, so the word
projects to each factor in its written order.

```js
import { rootdatum, harishChandraInduction, lusztigInduction, lusztigRestriction } from 'tschevie';

const G = rootdatum('sl', 2).product(rootdatum('sl', 2));
console.log(harishChandraInduction(G).apply([1]).join(', '));
console.log(lusztigInduction(G, [], [0, 1]).apply([1]).join(', '));
console.log(lusztigRestriction(G, [], [0, 1]).apply([1, 2, 3, 4]).join(', '));
console.log(lusztigInduction(G, [], [0, 1]).levi.rank);
```

```text
1, 1, 1, 1
1, -1, -1, 1
0
2
```

The scalar matrix is the Kronecker product in those character axes, and
restriction remains its exact adjoint. Ambient character records agree with
`unipotentCharacters` on the same input. Levi parameters have an outer
`kind: 'product'` tuple containing each ambient factor's own Levi product
parameter; this preserves classical factors, rational GL/U cycles and torus
slots. Display names retain the factor labels separated by `\otimes`.
`chain`, `blockSizes` and `blockRoots` concatenate the factor frames in ambient
component order, using global root indices. The rational `factors` use block
indices in that concatenated GL-model frame. Product tables expose classical symbols inside their nested parameters.
The `classicalRank` and `classicalRoots` fields describe single-component maps;
they are omitted on product tables.

The table's `group`, `coset`, `levi` and `leviCoset` retain the caller's original
ambient lattices and full Frobenius. The actual Levi is cut from those paired
rows; character models provide its indexing. Signed degree indices multiply
factorwise, with common central-torus factors canceled. Construction reads
standalone characters and factor induction data, independently of value tables.

| Ambient input                                                        | Levi-map coverage                                                                                         |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Certified integral factors with factor-preserving ordinary Frobenius | Both induction APIs and adjoint restrictions, when each factor map is supported                           |
| Semisimple products in an integral changed basis                     | Integral component projectors certify the decomposition                                                   |
| Reductive products                                                   | Automatic decomposition uses paired coordinate blocks; full block-preserving central actions are retained |
| Coupled SO₄ with root-fixed Frobenius                                | Both APIs through the SO₄ family provider; actual coupled lattices retained                               |
| Independent products containing coupled SO₄ factors                  | Both APIs retain each coupled block, including ordinary and explicit SO₄×SL₂                              |
| Other indecomposable coupled ambient central quotients               | Separate family construction required; the product guard remains active                                   |
| Twisted D₂ factor interchange                                        | Both APIs through the D₂ provider, with its actual root orbit and central action                          |
| Explicit PSO₄⁻/Spin₄⁻/SO₄⁻ × SL₂ products                            | Both APIs preserve the supplied twisted-D₂ orbit as one factor and retain its full Frobenius              |
| Certified independent factors cycled by Frobenius                    | Both APIs use one return provider over q^d, including the ordered rational twist                          |
| Actions outside whole certified lattice blocks                       | Further lattice certification or a separate family construction required                                  |
| Explicit mixed Ree products                                          | Class/value APIs have their own product input; Levi maps use ordinary root data and cosets                |

Explicit ordinary `directProduct` inputs use the same public Levi APIs and
retain every factor's full Frobenius on the original product lattice. The
[SO₄ product example](products.md#levi-character-maps) gives both the source and
target dimensions of a standard Levi map.

The [product certificate](products.md#integral-factor-certificate-and-scope)
and [exact oracle inventory](oracles.md#product-levi-maps) describe the lattice
checks and independently aligned reference outputs.

## Frobenius orbits of independent factors

Both Levi induction APIs and their adjoint restrictions support Frobenius
permutations of certified independent integral factors. The certificate uses
both paired lattices and the complete matrix action on each factor block.
Coupled SO₄ blocks stay intact. Independent central torus directions retain
their complete action on the actual ambient datum and embedded Levi.

A length-d orbit reduces to one existing family provider with return Frobenius
F^d and field variable q^d. For a rational twist w, row actions give
`(wF)^d F^-d = w(FwF^-1)...(F^(d-1)wF^-(d-1))`. The k-th word is therefore
transported by the inverse k-th simple-root permutation, in written order.
The coefficients tensor across the ordered factor orbits; character degrees,
preferred fake degrees and degree indices substitute q^d exactly, including
rational coefficients and Laurent exponents. The a/A values scale by d and
Frobenius phases use the return provider's convention.

```js
import { rootdatum, spets, harishChandraInduction } from 'tschevie';

const G = rootdatum('sl', 3).product(rootdatum('sl', 3));
const F = spets(G, [2, 3, 1, 0]);
const map = harishChandraInduction(F);
console.log(map.parabolicIndex.toString());
console.log(map.scalar[0].join(', '));
console.log(map.targetCharacters.map((c) => c.degree.evaluate(2).toString()).join(', '));
console.log(map.coset === F, map.levi.rank);
```

```text
q^6 + 1
1, 0, 1
64, 12, 1
true 4
```

Here the two A₂ factors are exchanged and the return action flips their chain,
so the representative is unitary A₂ over q². At q=2 the target degrees are those
of SU₃(4). Public character labels use that return-provider catalog. Native
whole-coset displays can repeat a cuspidal label across geometric copies; the
oracle preserves those displays separately with explicit axis permutations.

`leviSimpleRoots` and the paired Levi rows always use the caller's full root
indices. `chain` includes every geometric copy in forward orbit order.
`blockSizes`, `blockRoots` and `factors.blocks` describe the representative
character model; `factors.extensionDegree` includes the ambient orbit length.
The result retains the caller's `group` and `coset` identities and the complete
normalized `leviCoset` of wF. Nonstable root subsets and actions outside whole
certified lattice blocks are rejected.

Exact whole-coset fixtures cover exchanged SL₂ at q=3, exchanged A₂ with both
return-flip orientations at q=2, length-three orbits, mixed fixed factors,
rational non-torus Levis, rational Sp₄ degree coefficients, coupled SO₄ blocks,
and changed integral/root frames. [The oracle inventory](oracles.md#frobenius-factor-cycle-levi-maps)
records the independent return-factor checks and regeneration command.

## Split SO₄ coupled quotient

`rootdatum('so', 4)` retains the diagonal central quotient of its two A₁
components. Its unipotent characters have the native order
`11\otimes 11`, `11\otimes 2`, `2\otimes 11`, `2\otimes 2`.
Both standard maximal Levis are GL₂ forms on the original rank-two lattice.
Select one simple root for either maximal Levi, no roots for a torus,
and both roots for the full group. All ambient Weyl words normalize these
subsystems; the rational Levi coset removes inner Levi reflections.

```js
import { rootdatum, harishChandraInduction, lusztigInduction, lusztigRestriction } from 'tschevie';

const G = rootdatum('so', 4);
console.log(
  harishChandraInduction(G, [0])
    .scalar.map((row) => row.join(', '))
    .join('; '),
);
const R = lusztigInduction(G, [0], [1]);
console.log(R.scalar.map((row) => row.join(', ')).join('; '));
console.log(JSON.stringify(R.levi.simpleroots));
console.log(JSON.stringify(R.leviCoset.F));
console.log(lusztigRestriction(G, [0], [1]).apply([1, 2, 3, 4]).join(', '));
```

```text
1, 1, 0, 0; 0, 0, 1, 1
-1, 1, 0, 0; 0, 0, -1, 1
[[1,1]]
[[0,1],[1,0]]
1, 1
```

The map reuses type-A character induction and the common tensor assembler.
Character-model torus slots remain `Id` in source labels and parameters.
The SO₄ provider supplies the native target catalog; `group`, `levi` and
`leviCoset` retain the actual coupled lattices, input root frame and full
Frobenius. Central torus extensions with root-fixed Frobenius use the same
maps, including central inversion and integral basis changes. The generic
integral-product certificate remains active; the [twisted-D₂ provider](#twisted-d₂-rational-levis)
handles its interchanging root orbit separately. See the [exact SO₄ oracle inventory](oracles.md#split-so₄-levi-maps).

## Twisted D₂ rational Levis

The odd-characteristic forms SO₄⁻, PSO₄⁻ and Spin₄⁻ have two unipotent
characters in native order: Steinberg `11` of degree q² and trivial `2` of
degree one. Their two geometric A₁ components form one Frobenius orbit. The
empty and full simple-root subsets give the Borel torus and whole group;
ambient Weyl words preserve each component, so a singleton cannot define
a rational Levi. Harish–Chandra induction from the Borel torus has coefficients
`[1,1]`, with flag polynomial q²+1.

```js
import { rootdatum, harishChandraInduction, lusztigInduction, lusztigRestriction } from 'tschevie';

const G = rootdatum('so-', 4);
console.log(harishChandraInduction(G).apply([1]).join(', '));
const R = lusztigInduction(G, [], [0]);
console.log(R.apply([1]).join(', '));
console.log(JSON.stringify(R.leviCoset.F));
console.log(G.order, R.leviCoset.order);
console.log(lusztigRestriction(G, [], [0]).apply([2, 5]).join(', '));
```

```text
1, 1
-1, 1
[[0,-1],[1,0]]
2 4
3
```

The four Weyl words modulo squares and commuting generators give two rational
torus classes. A single reflection gives the order-four pullback above and
signed degree 1−q²; the empty word and the product of both reflections give
q²+1. Full-group twists normalize away and yield the identity map. Restriction
is the exact transpose, so both signed maps satisfy inner-product adjunction.

The provider reuses rank-general twisted-D Harish–Chandra induction and the
D Weyl-coset/Fourier kernel, then transports columns with the existing D₂
character-table axis. Its full-group character model is A₁ at q². The actual
`group`, `levi` and `leviCoset` retain the original paired lattices and complete
Frobenius. Central-torus GPin, CSO, GSpin and the swapped GL₂ pair have the
same unipotent coefficients with their own integral inputs. Reordered roots,
paired basis changes, central inversion and order-four central actions have
exact [oracle controls](oracles.md#twisted-d₂-levi-maps). The generic product
path keeps its integral-factor and factor-preserving Frobenius certificate.

## Standard GSpin and CHEVIE gpin

`rootdatum('gspin', 2 * n)` supplies standard even GSpin, with one connected
central-torus direction and quotient SO₂ₙ. `rootdatum('gpin', 2 * n)` supplies
CHEVIE's distinct central extension, with two central directions and quotient
PSO₂ₙ. The named `gspin-` and `gpin-` cosets retain their own integral graph
Frobenius. Odd-dimensional CHEVIE `gpin` uses the type-B Levi providers.

Both induction APIs use these native data directly. Selecting a Levi retains
the full ambient character and cocharacter lattices, including central
directions; rational twists assemble wF on that same lattice. In particular,
root-trivial inversion of the connected center remains visible in
`coset.F` and `leviCoset.F`. Split Harish–Chandra tables expose `levi`;
`leviCoset` is present when a Frobenius coset is supplied.

The exact [GSpin Levi fixtures](oracles.md#gspin-and-gpin-levi-maps) compare
standard GSpin and CHEVIE `gpin` separately, including both split D₄ end-node
Levis, D₄ nonprincipal sources inside D₅/D₆, graph-twisted rational Levis,
odd `gpin` controls and central inversion. Each map checks every labeled
induction and restriction coefficient and exact adjunction.

The independent standard-GSpin lattice is the Clifford-basis root datum in
[Asgari–Shahidi, Proposition 2.1](https://math.okstate.edu/people/asgari/Files/gspin.pdf#page=6).
Order the even simple roots as αₙ, αₙ₋₁, …, α₁. The integral change
x₀ ↦ −y₀ and xᵢ ↦ −yₙ₊₁₋ᵢ takes that datum to the public fork-first frame;
the same signed-reversal matrix transports the paired coroots. The tests
check both lattices and conjugate the complete Frobenius action.

The corresponding SO or PSO quotient gives a second exact comparison. For a
connected central torus, Lang's theorem makes the map on rational points
surjective, and its kernel acts trivially on the unipotent representations.
The central quotient identifies flag varieties and unipotent radicals. On
the Deligne–Lusztig variety, taking the trivial central-kernel isotypic part
therefore gives the quotient variety; induction and its adjoint restriction
have the same labeled unipotent coefficients. This applies to the embedded
Levi and its full Frobenius, including central inversion. The exporter checks
these coefficient and degree-index equalities before writing a fixture.
