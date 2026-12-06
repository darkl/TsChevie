# Unipotent character metadata

`unipotentCharacters` returns exact character metadata for split A/B/C/D, unitary
A, order-two D, triality and split F₄, across isogenies and central-torus extensions.
Ree F₄ has an exact cyclotomic catalog retaining its exceptional Frobenius isogeny. Split B forms use PSO/SO/Spin
of odd dimension; split C forms use Sp/PSp/CSp of even dimension. Split D uses
even-dimensional PSO/SO/Spin, half-spin and central-torus forms. Use `rootdatum('u', n)`,
`rootdatum('su', n)` or `rootdatum('psu', n)` for unitary forms; intermediate
quotients use the existing `slmod` datum with a unitary Frobenius coset.
Tori have the single character `Id` of degree one. A `Coxeter` input uses its
adjoint root datum. The result retains the full underlying datum as `group`
and a supplied Frobenius coset as `coset`. Records are cached by input identity,
so different Frobenius actions on the same datum stay distinct.

```js
import { rootdatum, unipotentCharacters } from 'tschevie';

const uc = unipotentCharacters(rootdatum('sl', 3));
console.log(uc.characters.map((c) => c.name).join(', '));
console.log(uc.characters[1].degree.toString());
console.log(uc.characters.map((c) => c.degree.evaluate(2).toBigInt()).join(', '));
console.log(uc.harishChandraSeries[0].parameterExponents.join(', '));
```

```text
111, 21, 3
q^2 + q
8, 6, 1
1, 1
```

The first character is Steinberg, the middle one has degree q²+q, and the last
is trivial. These generic polynomials apply in every defining characteristic.
`degree.evaluate(q)` returns an exact `Rational`; use `toBigInt()` when an
integer value is required. Evaluation at q=1 gives the associated symmetric-group
character degree.

## Records and conventions

| Property                    | Data and convention                                                                                                                             |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `characters`                | CHEVIE-ordered names, partition, symbol or Harish–Chandra parameters, generic and fake degree polynomials, a/A-values and Frobenius eigenvalues |
| `harishChandraSeries`       | Relative Cartan matrix and rank, cuspidal Levi/name/eigenvalue, Hecke parameter exponents and global character indices                          |
| `almostHarishChandraSeries` | Almost-character series with their relative simple-root Frobenius; identity is implicit when `relativeFrobenius` is absent                      |
| `families`                  | Lusztig family names, local labels, exact rational or cyclotomic Fourier blocks, global character indices and special/cospecial indices         |
| `coset`                     | Original supplied Frobenius coset, including its ambient central action                                                                         |
| `group`                     | Full input root datum, including its integral lattices and central directions                                                                   |

All arrays and records are immutable. Indices are zero based. A family's
`specialCharacter` and `cospecialCharacter` address the global `characters`
array. Families are ordered by their least global character index. A family's
`fourier` rows and columns follow `characterIndices`; entries are
`Rational` values for ordinary data and `CyclotomicNumber` values for Ree data. Relative Cartan matrices use the relative group's canonical
numbering, while `levi` refers to the input simple roots.

A type A character has `parameter: { kind: 'partition', parts: [...] }`, with
decreasing parts of a partition of n=semisimpleRank+1. Characters are ordered
lexicographically, starting with 1ⁿ and ending with n. Labels with a multidigit
part use CHEVIE parentheses, for example `(10,1)`. The torus boundary uses
parameter `[1]` and label `Id`. Unitary character names use their actual
Harish–Chandra labels; partition parameters continue to identify the global
character order.

For type A value tables, align characters with `rowPartitions`; the existing
value-table `rowNames` retain their compact concatenated labels. The character
API uses CHEVIE's parenthesized labels for multidigit parts.

`frobeniusEigenvalue` is the exact phase `exp(2*pi*i*exponent/order)`, in a
minimal-order representation. In split type A every eigenvalue is
`{ order: 1, exponent: 0 }`. There is one principal Harish–Chandra series with
cuspidal label `Id`, empty Levi and Hecke exponents all one. Every Lusztig
family is a singleton `C_1` with Fourier block `[1]`.

## Split SO4 character frame

Split SO₄ uses the native A₁×A₁ partition pairs, with names formed by joining
`11` or `2` in root-component order and `parameter.kind === 'product'`.
Their exact degrees and fake degrees are q², q, q and 1. All four Fourier
families are singleton `C_1\otimes C_1`; actual and almost principal series
have relative Cartan matrix `[[2,0],[0,2]]`. This root-component character
parameter describes the character basis while the group retains its actual
coupled integral lattice. The standalone catalog constructs no class or Green
tables. See the [oracle caveat](oracles.md#split-so4-coupled-quotient) for the
pinned almost-series constructor's relative-frame error.

## Twisted D2 orbit characters

The factor-interchanging D₂ coset has one A₁ character orbit. Native names
are `11, 2`, with partition parameters `[1,1]` and `[2]`, and exact degree/fake
degree polynomials q² and 1. The catalog reorders the rank-general twisted-D
symbol output into this native orbit frame. The actual principal HC series
has relative A₁ and parameter exponent 2; the almost series retains relative
A₁×A₁ with root permutation `[1,0]`. Both have the native cuspidal label
`Id\otimes Id`. The full input lattice and ambient Frobenius remain on the
standalone record. See [twisted D₂ values](green-values.md#twisted-d2-in-odd-characteristic)
for the distinction between rational and geometric component indices.

## Exact degree computation

For a partition λ of n, write n(λ)=Σ(i−1)λᵢ and let hᵢⱼ be the hook length of
its cell (i,j). The generic and fake degrees coincide in split type A:

```text
D_λ(q) = q^n(λ) × ∏_{i=1}^n (q^i − 1) / ∏_{(i,j) in λ} (q^hᵢⱼ − 1).
```

The implementation forms integer polynomials, divides exactly, and applies
the power of q. It computes a=n(λ) and A=n(n−1)/2−Σλᵢ(λᵢ−1)/2 separately.
This avoids numerical limits at q=1 and computes character metadata directly
from partitions. The algorithm has no fixed rank cap; the number of partitions
and polynomial sizes determine its cost.

A family provider supplies character records, actual and almost Harish–Chandra
series, and Fourier families. The public entry points select that provider once. Exact
rational polynomial and Fourier types, explicit family parameters and exact
root-of-unity phases provide the boundary for subsequent classical providers.

## Unitary characters and the two series structures

```js
import { rootdatum, unipotentCharacters } from 'tschevie';

const uc = unipotentCharacters(rootdatum('u', 10));
console.log(uc.harishChandraSeries.map((s) => s.characterIndices.length).join(', '));
console.log(uc.almostHarishChandraSeries[0].relativeRank);
console.log(uc.characters.find((c) => c.name === '^2A9')?.frobeniusEigenvalue.order);
```

```text
36, 5, 1
9
2
```

Unitary generic degrees use (−1)^A D*λ(−q), while fake degrees use
(−1)^a D*λ(−q), where D*λ is the split hook polynomial. The two signs
encode different normalizations. The U₁₀ cuspidal partition `(4,3,2,1)` has
a=10 and A=35: its generic degree is −D*λ(−q), its fake degree is D_λ(−q),
and its Frobenius eigenvalue and singleton Fourier entry are both −1.
A singleton family is `C_1` with Fourier entry 1 or `C'_1` with entry −1,
according to the parity of a+A.

ICC uses its own Springer b-signs before support shifts; see
[ICC normalization](icc.md#shared-computation-and-verification).

The triangular 2-core `(d,d−1,…,1)` selects an actual Harish–Chandra series.
Its relative rank is r=(n−d(d+1)/2)/2, with Hecke exponents
`[2d+1,2,…,2]` before the canonical C₂-to-B₂ normalization. The 2-quotient
orders its characters by relative bipartitions. Relative B₁ uses A₁'s
sign-first order. The inducing eigenvalue is
(−1)^((d−1)d(d+1)(d+2)/8). Levi indices refer to the caller's simple roots.

The almost-character series for n≥3 instead has underlying relative A\_(n−1),
all characters, and reversed simple-root Frobenius. It retains its own
parameter data. At A₁ the diagram action is trivial, so the split character
metadata applies. The public fields expose both structures separately;
`parameterExponents` is empty when the oracle almost series has no Hecke
parameter data. Every series, Fourier block and relative Frobenius array is
immutable.

`UnitaryPartitions.ts` shares the 2-core/2-quotient label conventions with the
unitary value provider. `UnitaryCharacters.ts` uses the exact split hook
polynomials directly. `TypeADegrees.ts` supplies the common a/A statistics and
exact signed Ennola substitution for character and value computation. The standalone constructor performs no class, Weyl
character-table or Green-table computation; tests block those value dependencies
while computing U₁₆.

## Split B/C symbols and degrees

```js
import { rootdatum, unipotentCharacters } from 'tschevie';

const uc = unipotentCharacters(rootdatum('sp', 4));
console.log(uc.characters.map((c) => c.name).join(', '));
console.log(uc.characters.at(-1)?.parameter.kind);
console.log(
  unipotentCharacters(rootdatum('sp', 12))
    .harishChandraSeries.map((s) => s.relativeRank)
    .join(', '),
);
```

```text
11., 1.1, .11, 2., .2, B2
symbol
6, 4, 0
```

For rank at least two, B/C characters have
`parameter: { kind: 'symbol', symbol: ClassicalSymbol }`. Its two increasing
rows use the existing normalized symbol convention; `symbol.toJSON()` returns
the rows. TypeScript callers narrow `parameter.kind` to select `.parts` or
`.symbol`. Rank-one B/C data use their accidental A₁ partition parameters.

Characters are ordered by increasing positive odd defect d, then by the
bipartition of rank r−(d²−1)/4. Each defect gives an actual Harish–Chandra series
with a cuspidal Levi of rank (d²−1)/4. Its relative group uses B-type Cartan
conventions even for C inputs, and A₁ uses sign-first relative character order.
Hecke exponents are `[d,1,…,1]`; CHEVIE's stored `[d]` parameter is retained
at relative rank zero. Almost series use the same global character indices
with empty parameter-exponent data. The phase is
(−1)^floor((d+1)/4). Character labels record the inducing cuspidal character,
for example `B2:11`; symbol parameters identify the global order.

Central isogenies preserve these character records. The result keeps the
caller's integral root datum, central torus and Frobenius. Levi indices refer
to that datum: the C₂ cuspidal Levi is `[1,0]`, matching its canonical input-root
orientation, whereas B₂ uses `[0,1]`. Align value-table rows by `rowSymbols`
rather than by a display name. Class and Springer metadata have separate
isogeny-dependent coverage in the [API matrix](unipotent-data.md#coverage-matrix).

The principal defect-one symbols correspond to bipartitions (λ,μ). Their fake
degrees are the signed-permutation hook formula:

```text
f_(λ,μ)(q) = q^(2n(λ)+2n(μ)+|μ|) × ∏_{i=1}^r (q^(2i)−1)
             / (∏_{h in λ} (q^(2h)−1) × ∏_{h in μ} (q^(2h)−1)).
```

Nonprincipal fake degrees are zero. Within each Lusztig family, the exact
Fourier block transforms this fake-degree vector into generic degrees by
`D = Sᵀ f`. Families group symbols with the same entry multiset; their local
sign labels and special indices use the same single-entry parity convention
as the value providers. `ClassicalBCCharacters.ts` and `ClassicalDCharacters.ts` share exact fake
degrees, Fourier families and Levi transport through `ClassicalCharacterData.ts`,
using the hook product from `TypeADegrees.ts`. Tests compute rank-nine
metadata with Green and Weyl character-table construction blocked, and check
the independent identity Σf(1)² = 2ʳr!. An additional B₆/C₆ regression uses
[Vinroot, equation (3.7) and Theorem 4.1](https://arxiv.org/abs/1708.07176):
the series have sizes 65/20/1, and the family with normalized entries
`{0,1,2,3,4}` meets them in 10/5/1 characters. Exact rational expansion of the
generating function gives degree sum 333131711710567624 at q=3; the direct
symbol formula gives cuspidal degree 3186350419824.

## Split D and degenerate pairs

```js
import { rootdatum, unipotentCharacters } from 'tschevie';

const uc = unipotentCharacters(rootdatum('spin', 8));
console.log(
  uc.characters
    .filter((c) => c.parameter.kind === 'symbol' && c.parameter.symbol.degeneracy !== undefined)
    .map((c) => c.name)
    .join(', '),
);
console.log(uc.harishChandraSeries.map((s) => s.characterIndices.length).join(', '));
console.log(uc.characters.at(-1)?.name);
```

```text
11+, 11-, 2+, 2-
13, 1
D4
```

Split D has symbols of defect 0,4,8,… in CHEVIE order. A symbol with equal rows
gives two characters: `symbol.degeneracy` is 0 for `+` and 1 for `-`. These
characters have equal degrees and fake degrees and belong to separate singleton
families. Their family display names can coincide; use `characterIndices`
to identify the blocks. `symbol.toString()` retains the constituent index.
The row-only `symbol.toJSON()` format is accompanied by `symbol.degeneracy`
when serializing a complete character parameter.

The principal Harish–Chandra series has relative type D. Positive defect d
induces from a cuspidal D\_(d²/4) Levi, with relative B rank r−d²/4, Hecke
exponents `[d,1,…,1]` and eigenvalue (−1)^(d/4). A relative A₁ uses its
sign-first order, so the rank-five nonprincipal series indexes `D4:11` before
`D4:2` while retaining the global symbol order. Actual cuspidal rank-zero
series keep the source parameter `[d]`. Almost series have the same member
indices and empty parameter-exponent data. Levi indices always refer to the
caller's simple roots.

Write f_B(λ,μ) for the signed-bipartition fake degree above. Restriction of the
B_r coinvariant algebra gives `(1+q^r)` times the D_r algebra. For unequal
partitions the D fake degree is
`(f_B(λ,μ)+f_B(μ,λ))/(1+q^r)`; each of the two equal-partition constituents
has fake degree `f_B(λ,λ)/(1+q^r)`. Division is exact in Z[q]. Nonprincipal
fake degrees are zero, and the shared family transform `D=Sᵀf` computes every
generic degree with exact rational coefficients.

PSO, SO, Spin, both half-spin orientations, CSO, CHEVIE gpin, standard GSpin
and Spin × Gm share these character records. The public result retains their
actual paired lattices and a supplied central Frobenius. Standard GSpin can
be constructed as `rootdatum('cso', dimension).dual()`; a direct product uses
`rootdatum('spin', dimension).product(torus(1))`. The fixtures distinguish all
these integral data and include inversion on the central torus. Class and
value APIs retain their separate isogeny-dependent data.

## Order-two D characters

```js
import { rootdatum, unipotentCharacters } from 'tschevie';

const uc = unipotentCharacters(rootdatum('spin-', 18));
console.log(uc.harishChandraSeries.map((s) => s.characterIndices.length).join(', '));
console.log(uc.almostHarishChandraSeries.map((s) => s.characterIndices.length).join(', '));
console.log(uc.characters.at(-1)?.name);
console.log(uc.characters.at(-1)?.frobeniusEigenvalue.order);
```

```text
185, 1
150, 36
^2D9
1
```

Use `rootdatum('so-', 2*r)`, `rootdatum('pso-', 2*r)` or
`rootdatum('spin-', 2*r)` for the order-two D forms. Standard GSpin uses
`rootdatum('gspin-', 2*r)`; `gpin-` retains its distinct central-torus lattice.
A compatible diagram or full ambient action can be supplied with `spets` on
CSO, Spin × Gm or another central isogeny. The returned `group` and `coset`
retain that input, including independent inversion on the central torus.
At D₄, conjugate arm involutions transport the cuspidal Levi to the input
roots; both half-spin kernel-preserving actions are checked.

Actual symbols have defect d=2,6,10,… and relative B rank r−d²/4, with Hecke
exponents `[d,1,…,1]`. The defect-two series has empty Levi and cuspidal label
`Id`; later series induce from a cuspidal ²D\_(d²/4) Levi. Every actual
normalized Frobenius eigenvalue is +1, including `^2D9`. Almost symbols
instead have defect 0,4,8,… with alternating row orientation. Their principal
relative group is order-two D_r; later relative groups are split B, with
A₁'s sign-first order at rank one. Almost-series parameter data are empty;
the defect-four inducing eigenvalue is −1.

Write f_B for the signed-bipartition fake degree above. For each preferred
extension (λ,μ), the twisted fake degree is
`(f_B(λ,μ)−f_B(μ,λ))/(1−q^r)`. Division is exact in Z[q]. These signed
polynomials occupy the principal **almost**-series slots; the other almost
slots are zero. The actual principal series has different memberships.
`TwistedDSymbols.ts` supplies the common actual/almost basis and sparse family
blocks. The shared transform `D=Sᵀf` produces generic degrees. At rank nine,
the 16-character family is nonsymmetric, so its row/column orientation matters.
Standalone construction works directly with these sparse blocks; value
providers expand a global matrix from the same data when needed.

The generic records are independent of a defining-prime argument. Exact
fixtures check the full polynomials and odd-field specializations at q=3,5,9.
Class and value coverage, including characteristic-two normalization limits,
remains recorded separately in the [API matrix](unipotent-data.md#coverage-matrix).

## Triality characters

```js
import { rootdatum, unipotentCharacters } from 'tschevie';

const uc = unipotentCharacters(rootdatum('3D4sc'));
console.log(uc.harishChandraSeries.map((s) => s.characterIndices.length).join(', '));
console.log(uc.almostHarishChandraSeries.map((s) => s.characterIndices.length).join(', '));
const cuspidal = uc.characters[7];
console.log(cuspidal.name, cuspidal.degree.evaluate(2).toString());
if (cuspidal.parameter.kind === 'harishChandra') {
  console.log(cuspidal.parameter.relativeParameter.join(', '));
}
```

```text
6, 1, 1
7, 1
^3D4[-1] 196
1
```

Use `rootdatum('3D4')`, `rootdatum('3D4sc')` or `rootdatum('3gpin8')` for the
adjoint, simply connected and connected-central-torus forms. Compatible
triality cosets supplied through `spets` retain the caller's paired lattices
and full ambient Frobenius. The fixtures cover both graph orientations by
squaring the full Frobenius matrix, including its central action on ³gpin₈.

Triality uses `HarishChandraCharacterParameter`, selected by
`parameter.kind === 'harishChandra'`. Its `cuspidalName` matches an actual
Harish–Chandra series: the principal label is `Id`, and cuspidal labels retain
CHEVIE's TeX spelling, such as `{}^3D_4[-1]`. `relativeParameter` is the
relative Weyl-character label: G₂ uses `[dimension,b]` with an optional prime
index, and a rank-zero character uses `[1]`. The fixture also retains the raw
source pairs, whose empty principal label is normalized to `Id` by this API.
Partition and symbol parameter conventions stay as described above; narrow
`parameter.kind` before reading its corresponding fields.

The actual principal series has relative G₂ with Hecke exponents `[1,3]` and
global indices `[0,1,4,5,6,2]`. The two cuspidal series are `^3D4[1]` at index
3, with eigenvalue +1, and `^3D4[-1]` at index 7, with eigenvalue −1. The
principal almost series instead has seven members `[0,1,2,3,4,5,6]`, with a
triality D₄ relative group. The remaining almost series is induced from the
split cuspidal `D_4`. Thus `^3D4[1]` has the nonzero signed fake degree
`−q⁴+2q⁶−q⁸`, while `^3D4[-1]` has fake degree zero.

Four singleton Fourier families and the C₂ double family use the existing
triality pairing. Its local member order is `[6,3,2,7]`, preserved inside the
block; its least global index 2 determines its place in the `families` array.
Generic degrees use the shared exact transform `D=Sᵀf`. The original ambient
Frobenius stays in `coset`; the relative almost-series Frobenius has canonical
orientation `[1,3,2,0]` for both ambient graph orientations. Cuspidal Levi
indices follow the input-root frame: inverse triality uses `[0,3,2,1]` in the
named datum. Standalone construction reads the existing preferred fake degrees
and Fourier data directly, with Weyl, Springer and Green-table access blocked
in its first-construction test.

## Split F₄ characters

```js
import { rootdatum, unipotentCharacters } from 'tschevie';

const uc = unipotentCharacters(rootdatum('F4'));
console.log(uc.characters.length);
console.log(uc.harishChandraSeries.map((s) => s.characterIndices.length).join(', '));
const induced = uc.characters[25];
if (induced.parameter.kind === 'harishChandraBipartition') {
  console.log(induced.name, induced.parameter.relativeParameter.map((p) => p.join('')).join('.'));
}
console.log(uc.characters[32].frobeniusEigenvalue.order);
```

```text
37
25, 5, 1, 1, 1, 1, 1, 1, 1
B2:.11 .11
4
```

The principal 25 labels use Alvis–Carter order and numeric relative parameters
`[dimension,b]` or `[dimension,b,primeIndex]`, with `kind: 'harishChandra'`.
The five B₂-induced characters preserve positive/negative relative partitions
under `kind: 'harishChandraBipartition'`; both variants carry `cuspidalName`
and `relativeParameter`. The seven cuspidal singletons use relative parameter
`[1]`. Literal CHEVIE labels use `F4[I]` and `F4[-I]` for the two order-four
Frobenius phases and `F4[E3]`, `F4[E3^2]` for the order-three phases.

The actual series have sizes 25+5+seven singletons. B₂ induction has relative
Hecke exponents `[3,3]` and member order `[28,26,25,29,27]`. Almost series retain
the same members with empty Hecke parameter data. Eight singleton families,
two C₂ families and the 21-member D(S₄) family supply the exact rational Fourier
blocks. The generic degrees are `D=Sᵀ f`, using the 25 coinvariant fake degrees
and twelve zero nonprincipal slots. Character construction reads no class,
Weyl-character table, Green or ICC factors.

Paired-root reorderings transport the cuspidal Levi embeddings while preserving
the character and family order. Simply connected lattices, split central tori
and integral ambient basis changes retain the caller's original datum.
Character metadata applies in every defining characteristic. The
[actual value tables](green-values.md#split-f₄-in-good-characteristic) use the
selected characteristic, with [exact cyclotomic scalars in p=2,3](green-values.md#split-f₄-in-characteristics-two-and-three); the
[oracle inventory](oracles.md#split-f₄-character-records-and-actual-values)
records both capabilities separately.

## Ree F4

```js
import { rootdatum, unipotentCharacters } from 'tschevie';

const input = rootdatum('2F4');
const uc = unipotentCharacters(input);
console.log(uc.characters.length);
console.log(uc.harishChandraSeries.map((s) => s.characterIndices.length).join(', '));
console.log(
  uc.characters
    .filter((c) => c.degree.evaluate(2).toBigInt() === 1n)
    .map((c) => c.name)
    .join(', '),
);
console.log(uc.characters[2].degree.evaluate(8).toBigInt().toString());
```

```text
21
7, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1
phi1,0, ^2F4^3[-1]
201301200
```

The factory returns `ExactUnipotentCharacters`, also available as an explicit
constructor. It retains `input.W` as `group` and `input` as `frobeniusIsogeny`.
Both the cached factory and constructor build the catalog independently of
class metadata, Weyl-character tables, Green tables and ICC factors.

The public field size is Q=2^(2m+1), including Q=2 for the full Ree group.
CHEVIE's polynomial variable is v=√Q. Generic and signed fake degrees use
`CyclotomicHalfPolynomial` in Q with half-integral exponents and exact
cyclotomic coefficients. `degree.toCanonical(16)` returns sparse integer
v-exponents and eight rational coordinates in the Φ₁₆ power basis. The a/A
values are lowest/highest Q exponents, so they are half the native source
v-exponents. Evaluation uses the positive square root; at valid Ree fields,
`degree.evaluate(Q).toBigInt()` returns an exact integer.

Actual Harish–Chandra induction consists of seven principal characters with
relative group I₂(8), two Suzuki pairs with relative group A₁, and ten cuspidal
singletons. Their Hecke exponents retain the native v convention: `[2,4]`
means Q,Q², and `[12]` means Q⁶. Exact relative Cartan entries preserve the
source I₂(8) frame `[[2,-1],[-2-√2,2]]`. Cuspidal Levi indices refer to the
caller's simple roots, including reordered paired frames.

Almost-character induction has sizes 11+3+seven singletons, with symmetric
F₄ and B₂ relative frames and their reversing Frobenius permutations. The
seven stable Springer blocks have sizes 11+1+3+1+1+1+1 and describe geometric
local systems. Each catalog retains its own order and indices.

The seven Fourier families have sizes 1,1,13,1,1,2,2 in least-member order.
Their exact `CyclotomicNumber` entries include √2; the 13-member block is
nonsymmetric, and generic degrees use `D=Sᵀf` with fake degrees in the almost
slots. Named parameters retain CHEVIE's actual inducing cuspidal label and
numeric relative parameter. All21 characters remain present at Q=2, including
`^2F4^3[-1]`, the second linear character of the full Ree group. The Tits
subgroup has a separate character table. See the
[exact oracle inventory](oracles.md#ree-f4-character-catalog) for the full
coefficient and independent GAP degree checks.

## Coverage and oracle checks

The [coverage inventory](coverage.md) records verified ranks and comparison
counts; the [API matrix](unipotent-data.md#coverage-matrix) tracks each family
and isogeny separately. Type A character metadata covers split GL/SL/PGL and
unitary U/SU/PSU, intermediate quotients and central extensions. Split B/C
metadata covers PSO/SO/Spin and Sp/PSp/CSp, with exact oracle cases at ranks
1,2,3,4,6,7,8, including the defect-five cuspidal series. Split D has complete
character fixtures at ranks 4–9 and a rank-ten standalone fake-degree check.
Order-two D has complete fixtures at ranks 4–9 and a rank-ten standalone
check. Triality has complete adjoint, simply connected and ³gpin₈ fixtures in
both orientations. Split F₄ has six complete paired-frame and central-torus
character inputs, including all 37 records and Fourier families. [Certified products](products.md) tensor the supported standalone catalogs;
other twists have separate matrix entries. Ree F₄ has
five paired-frame fixtures for all21 exact character records and their induction/Fourier data.

The committed Julia fixtures compare both generic and fake polynomials in the
same canonical exact coefficient format as the value-table fixtures. Names,
parameters, a/A-values, eigenvalues, actual/almost series and Fourier blocks are
compared directly. Numeric evaluation is supplemental: q=2 for split/unitary fixtures and q=3,5,9 for order-two D, and q=2,3,4,5,8,9 for triality and q=2,3,4,5,7,11,25 for F₄. Independent tests
check agreement with existing value degrees, the q=1 symmetric-group degree
identity and a higher-rank computation with Green and Weyl-table calls blocked.
See [oracle methodology](oracles.md) for the pinned source and explicit fixture
regeneration. Routine tests and CI read the committed fixtures without Julia.

## Levi character maps

The [Levi guide](harish-chandra.md) describes Harish–Chandra maps for Frobenius-stable standard Levis in split A/B/C/D, unitary A, order-two D and triality D4
and Lusztig induction and adjoint restriction for rational Levis in split A/B/C/D, unitary A, order-two D and triality D4.
It records exact signed coefficients, Frobenius-cycle partition indexing, actual
Levi lattices, source pins and explicit fixture regeneration.
