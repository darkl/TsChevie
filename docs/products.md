# Direct products

Class, character and value-table APIs compose supported factors with factor-preserving Frobenius.
Certified ordinary factor cycles use their ordered return Frobenius over an extension field.
`RootDatum.product` supplies a split block-diagonal datum. `directProduct`
retains the original input of each factor, including ordinary cosets and Ree
isogenies:

```js
import { rootdatum, directProduct, greenTable } from 'tschevie';

const G = directProduct(rootdatum('sl', 2), rootdatum('sl', 2));
const green = greenTable(G, { exact: true, fieldSize: 3 });
console.log(
  green.scalar
    .slice(0, 4)
    .map((row) => row[0].toRationalPolynomial().toString())
    .join('; '),
);
console.log(green.scalar.length, green.columnNames.length);
```

```text
q^2 + 2q + 1; -q^2 + 1; -q^2 + 1; q^2 - 2q + 1
9 9
```

`unipotentClasses`, `unipotentCharacters`, `greenTable`, `unipotentValues` and
`iccTable` reuse the corresponding factor capabilities. Each API requires its
factor APIs to be implemented. A class query reads pure family metadata;
standalone characters tensor their catalogs independently of class and value
tables. ICC tensors cached factor transitions and pairings. Green and actual
values tensor the factor matrices, including their nonprincipal shifts,
comparison phases and defining-characteristic rules. No product Green solver
or additional factorization is introduced.

## Indices and exact scalars

The last factor varies fastest. Geometric classes and character rows have
Cartesian factor order. Each product class has an empty `partition` and
`factorClassIndices` identifying its separate factor supports. Character
parameters have `kind: 'product'` and retain the individual `factors` parameters.

Green rows first enumerate the Cartesian Springer-series tuples, then the
relative conjugacy-class tuples within each block. `rowSeries` identifies the
block, and `factorRows` gives the original factor row indices. The actual-value
rows use the Cartesian global character order. Tensor display labels separate
factor row names with `\otimes`; column names separate factor class labels
with commas. Distinct factor parameters remain available through the index
fields even when printed labels repeat.

Rational columns group by geometric class, then component representative
tuple. A plain Kronecker product of the flattened factor tables has a different
column order when an earlier factor class splits. Product component indices
use mixed-radix coordinates in the full factor component bases, including
field-descended representatives. A stable geometric character and a rational
representative can have different indices: on a C₄ descending to C₂, the
stable exponent is 2 and the nonidentity representative is an odd generator
power, for example `1`. `springerSeriesAt(q)` and `rationalClassesAt(q)` retain
that distinction. Immediate closure covers change one factor along an
immediate cover.

Pass `{ exact: true }` to retain arbitrary cyclotomic coefficients and
half-integral q powers. The rational and `squareRoots: true` Green interfaces
project this exact result to their established scalar domains. Class-size
polynomials multiply factorwise. Finite-field specialization validates every
factor's characteristic and central-character branch.

`unipotentCharacters` on a `RootDatum.product` datum retains the rational
catalog API. An explicit `RootDatumProduct` returns
`ProductUnipotentCharacters`, whose degree and Fourier scalars are exact
cyclotomic values. Its Harish–Chandra parameter exponents use v=√q, twice
ordinary q exponents; Ree factors retain their native v exponents. The original
explicit input is available as `productFrobenius` on the class and character
records, and `group` retains its complete integral direct sum. `pullback(q)`
returns the exact block-diagonal integral Frobenius, including tJ for a Ree
factor at q=2t². Ordinary root-datum coset validation keeps its existing rules.

## Integral-factor certificate and scope

For a reducible ordinary datum, product routing checks the integral paired
lattices before selecting factors. In a full-rank semisimple datum with root
matrix R, a row Hermite basis of X in simple-root coordinates identifies
components coupled by the integral lattice. Denominators are cleared separately
in each coordinate, preserving every component subspace. Components linked by a
basis row remain in one factor. The combined projectors R⁻¹DᵢR must then be
integral; their images give a unimodular direct-sum basis for both paired lattices.
This accepts integral basis changes and retains a coupled SO₄ block inside a
larger independent product.
Reductive data use disjoint coordinate blocks in both paired matrices. The
transported ambient Frobenius must permute complete blocks; fixed blocks use
ordinary tensor composition. `directProduct`
provides this certificate explicitly while retaining the original factors.

| Case                                                                                        | Scope                                                                                                                    |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Certified direct products                                                                   | Factor APIs, exact tensor values and factorwise descent implemented                                                      |
| Coupled central-torus data with saturated root characters and certified split-return cycles | Factor values and class sizes through the adjoint quotient; original datum/Frobenius retained; class metadata stays lazy |
| Other coupled central quotients                                                             | Integral component projectors determine eligibility for the product path                                                 |
| Frobenius permuting factors                                                                 | Certified independent cycles reduce to return providers; coupled twisted D₂ retains its dedicated provider               |
| Reductive products expressed with mixed ambient coordinates                                 | Automatic detection requires paired coordinate blocks; use explicit factor inputs                                        |
| Pure-torus factors                                                                          | Singleton class/Springer metadata, constant Green/character values, and identity ICC tensor factor                       |
| Missing factor API                                                                          | Retain the individual API's current capability gap                                                                       |
| Whole twisted-product Julia oracle                                                          | Pinned constructor has normalization/export gaps; exact factor oracles and the tensor law supply the stated controls     |

Split SO₄ has a dedicated coupled-quotient provider for classes, characters,
Green functions, actual values and ICC. It retains the diagonal central quotient
and its native A₁×A₁ labels; the odd-characteristic rational profile is
`[1,1,1,2]`, compared with `[1,2,2,4]` for Spin₄ and `[1,1,1,1]` for PSO₄.
Ordinary and explicit products retain SO₄ as one supported factor, including
SO₄×SL₂ and multiple coupled SO₄ blocks. See the
[SO₄ table conventions](green-values.md#split-so4).

A two-factor A₁ interchange in odd-characteristic D₂ uses its dedicated
[twisted provider](green-values.md#twisted-d2-in-odd-characteristic). It retains
full Frobenius and actual central isogeny rather than applying independent
factor tables. Its published stable-support catalog and full geometric
component indices remain unchanged. Explicit factor-preserving products can include a supported
D₂ coset as one factor. Larger certified cycles use the return construction below.

## Oracle evidence

`test/fixtures/oracles/products.json` pins the MIT Chevie.jl revision, case
parameters, raw component character tables and row/column conventions. Seven
whole split cases compare complete symbolic Green and actual values in both
rational-class and local-system modes, plus all P, L and Ω matrices. They cover
SL₂×SL₂ and SO₄×SL₂ in characteristics 2 and 3, Sp₄×GL₂, Sp₄×SL₂ and SL₃×SL₂. The latter
retains ζ₃ and half-power coefficients. The mixed Sp cases include a genuine
nonprincipal Springer block. A separate U₃×GL₂ case records the whole exporter’s
`InexactError: Int64(2//3)` and checks tensor coefficients from exact factor
exports. Additional unit checks exercise Ree×SL₂, field descent, lattice basis
changes, product laziness and unsafe-input rejection. G₂ value-only factors
retain their block row counts and Q(ζ₃) boundary while their pending class/ICC
metadata remains explicit.

The pinned whole-product almost-series constructor reuses relative root indices
in some repeated factors: its A₁×A₁ almost frame is reported as rank one. The
fixture keeps that literal metadata. Tests compare unaffected whole-series
fields and verify the complete direct-sum relative frames against the factor
oracles. Product closure edges in the source include redundant simultaneous
moves; the tests take their transitive reduction to compare immediate covers.
Component bases are aligned using the complete Springer correspondence and
irreducible-character column signatures, rather than assumed group names.

Regenerate explicitly with the pinned Julia project, then import its output:

```sh
julia --startup-file=no --project="$CHEVIE_JULIA_PROJECT" scripts/oracles/products.jl > products.txt
npm run fixtures:products -- --from products.txt
```

Routine tests and CI read the committed fixtures and never start Julia. The
[oracle guide](oracles.md) describes the exact canonical coefficient schema and
reference overlay.

## Levi character maps

Levi character maps on certified ordinary reducible ambient data compose the
supported A/B/C/D factor maps, including their supported graph twists.
`harishChandraInduction` uses a Frobenius-stable standard Levi;
`lusztigInduction` uses a geometric Levi and an ambient Weyl word. Both have
adjoint restrictions, preserve the actual embedded Levi lattices and full
Frobenius, and retain nested source parameters in Cartesian factor order.
The [product Levi example](harish-chandra.md#reducible-ambient-groups) gives a
runnable calculation and the precise scope. Both APIs accept explicit ordinary `directProduct` inputs and assemble their
full ambient Frobenius. Independent coupled blocks retain their own family
providers. Certified factor cycles use one supported return provider over q^d;
indecomposable coupled quotients retain their separate family models.

```js
import { directProduct, rootdatum, harishChandraInduction } from 'tschevie';

const G = directProduct(rootdatum('so', 4), rootdatum('sl', 2));
const map = harishChandraInduction(G, [0, 2]);
console.log(map.scalar.length, map.scalar[0].length);
console.log(map.group === G.W, map.levi.rank);
```

```text
4 8
true 3
```

Explicit products retain each supplied rational factor for Levi maps. For
example, PSO₄⁻ and Spin₄⁻ each have two A₁ roots interchanged by Frobenius;
they remain one supported twisted-D₂ factor beside SL₂. The coupled SO₄⁻
form follows the same convention. Simple-root indices concatenate the supplied
factors, and maps retain their full block Frobenius and the original product
lattice. Combined ordinary data also support certified integral factor cycles
for Levi maps; the full lattice-block action supplies the certificate.

```js
import { directProduct, rootdatum, harishChandraInduction } from 'tschevie';

const G = directProduct(rootdatum('spin-', 4), rootdatum('sl', 2));
const map = harishChandraInduction(G, [0, 1]);
console.log(map.scalar.length, map.scalar[0].length);
console.log(map.coset?.phi.slice(0, 3).join(', '));
console.log(map.group === G.W, map.levi.rank);
```

```text
2 4
1, 0, 2
true 3
```

Levi maps on cycled independent factors retain the complete ambient root chain,
while their character-model blocks use one representative per orbit. See the
[ordered return construction](harish-chandra.md#frobenius-orbits-of-independent-factors)
for the q^d convention, a unitary-return example and exact oracle coverage.

## Torus identity factors

`directProduct` keeps each supplied torus factor and its Frobenius explicitly.
The torus contributes one class, one Springer local system, and the scalar 1 to
every value and ICC tensor. Existing product order, tensor row labels and
comma-separated rational-class labels are retained.

```js
import { rootdatum, directProduct, iccTable } from 'tschevie';

const G = directProduct(rootdatum('gl', 2), rootdatum('gl', 1));
console.log(JSON.stringify(iccTable(G).scalar.map((row) => row.map(String))));
```

```text
[["1","1"],["0","1"]]
```

The [torus/product oracle inventory](oracles.md#torus-and-torus-product-tables)
includes split and unitary torus factors, a nonprincipal SL₂ block, characteristic
two, and reordered factors. Whole-group paired lattices and block Frobenius are
checked before coefficient comparison.

## Frobenius cycles and return providers

For a certified orbit of d independent integral factors, one representative
with the full return action F^d supplies rational characters, Green rows,
unipotent values and cached ICC factors. Its field is q^d. Exact substitution
multiplies every Laurent exponent by d, including half-powers, without changing
cyclotomic coefficients or return-extension phases. Multiple orbits tensor
through the existing product assembly.

```js
import { rootdatum, spets, unipotentClasses, greenTable } from 'tschevie';

const H = rootdatum('sl', 3);
const F = spets(H.product(H), [2, 3, 0, 1]);
const uc = unipotentClasses(F, 2);
const green = greenTable(uc, { exact: true, fieldSize: 2 });
console.log(uc.classes.length, green.scalar.length, green.columnNames.length);
console.log(green.scalar[0][0].toRationalPolynomial().toString());
```

```text
9 5 5
q^6 + 2q^4 + 2q^2 + 1
```

Here the rational group is SL₃(q²). The input still has all nine geometric
product classes, their dimensions, closure covers and full component groups.
Rational columns occupy F-stable supports. Their component indices use the
return provider's norm basis; `rationalComponentBasisSize` gives its mixed-radix
size when this differs from the full product component basis. Component
character indices in Springer and ICC metadata always refer to the full
geometric product. In the regular C₃×C₃ example, q=2 fixes character indices
0,5,7, whereas q=4 fixes 0,4,8. The rational class representatives remain 0,1,2.

Geometric copies are framed by F^k on representative roots. A relative Springer
group has all d copies and their cyclic permutation, including the final
return twist. ICC P, L and Ω use the return matrices at q^d, with dimensions
multiplied by d and local-system indices embedded in the full product. An ICC
specialization checks this geometric branch as well as the return field.
Standalone character catalogs retain the return provider's actual and almost
series, Fourier labels and row order; their cuspidal Levi occupies every copy.
The caller's original datum and full ambient Frobenius remain on each record.

The paired integral block certificate is shared with Levi maps. Coupled
quotients continue through their own supported family models. Each return
provider must supply the relevant API and complete pure Springer metadata for
geometric component transport. Finite-field branches use the existing safe
integer field boundary for both q and q^d.

Exact whole-coset fixtures cover exchanged SL₂, A₂ pairs with and without a
return flip, both orientations, fields of characteristics two and three,
a length-three orbit and a mixed fixed factor. See the
[cycle oracle methodology](oracles.md#frobenius-factor-cycle-tables).
