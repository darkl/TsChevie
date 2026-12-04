# Characteristic-two twisted D normalization

The normalization method uses one exact affine reduction for the ordinary
Green data, Fourier coefficients and Hecke traces. It reuses the shared Green
kernel and concatenates every nonprincipal Springer block. Complete unipotent
values are certified at ranks 4 through 8. The rank-nine regression tests the
first additional actual Harish–Chandra series. An automatically generated
elliptic comparison system determines its relative signs; the all-rank success
condition and runtime Hecke inputs remain explicit prerequisites.

An explicit Julia step generates the exact inputs and certificates. Routine
tests use committed data, compare coefficients and verify each implication.
A sound certificate verifier establishes the consequences of a supplied
certificate; a separate argument is needed to prove that a search will find
such a certificate at every rank.

| Rank | Ordinary rows | Actual characters | Nonuniform functions | Certificate                                      |
| ---- | ------------- | ----------------- | -------------------- | ------------------------------------------------ |
| 6    | 31            | 36                | 5                    | 30 explicit mixed-sign exclusions                |
| 7    | 55            | 65                | 10                   | 1,022 explicit mixed-sign exclusions             |
| 8    | 90            | 110               | 20                   | 19 forcing bounds using ten opposite trace pairs |

## Shared affine reduction

Let D be the ordinary Deligne–Lusztig decomposition matrix, G its ordinary
Green values, and N the nonuniform Fourier rows in actual unipotent-character
order. The oriented almost symbols and Springer correspondence identify the
normalized characteristic functions X. Concatenate all nonprincipal almost
Harish–Chandra series in their source order and apply the matching block-diagonal
relative Weyl-character transform. Each block retains its cuspidal-Levi q shift.
At ranks 4 through 9 the extra block has relative type B\_(rank−4) and factor q²;
the reduction selects blocks from their data rather than this rank pattern.

The inputs satisfy `D Nᵀ = 0` and `N Nᵀ = I`. Stacking D and N gives an
invertible square matrix C. With t ordinary rows, write
`U₀ = C⁻¹[:, :t] G` and `J = Nᵀ`. Once the reality conditions below reduce
the unit comparison scalars to signs, every possible comparison has the form

```text
Uε = U₀ + J diag(ε) X.
```

The component-character transform changes columns and commutes with these row
operations. Tests compare all coefficients and recompose every ordinary and
nonuniform row independently in rational-class and local-system bases.

The same rank-parameterized exporter constructs these certificates. For a
Hecke word h and rational class c, its trace factors as

```text
a(h,c) + sum_k ε_k b(h,k) X(k,c),
a = Hᵀ (P U₀),  b = Hᵀ (P J).
```

Here H contains the principal Hecke character values, and P selects the actual
characters in that Harish–Chandra series. The verifier caches each exact affine
polynomial form for the many sign choices that reuse h and c.
The rank-seven record uses eight Hecke-word/class points for its 1,022 mixed
choices. The rank-eight record uses a compact forcing chain. This reduction
separates the reusable computation from the rank's Springer, Fourier and Hecke
inputs. Runtime tables use the existing shared Green solver.

## Principal Hecke projection

Let S list the actual characters in the principal Harish–Chandra series and
P select those rows. Flag traces use

```text
a = Hᵀ (P U₀),  b = Hᵀ (P J).
```

Actual characters outside S have zero Hecke coefficient; the Fourier
reconstruction retains every actual row. At rank nine there are 185 principal
characters, one cuspidal character and 36 nonuniform functions. The omitted
row v of J has six coefficients ±1/4. Since JᵀJ=I,

```text
(PJ)ᵀ(PJ) = I − vᵀv,   |v|² = 3/8,   det(I − vᵀv) = 5/8.
```

Thus every nonuniform direction remains visible. Tests compare the omitted
row with the pinned Fourier fixture and check its exact orthogonality and
norm. This proves visibility for this regression. It supplies neither a
positivity witness nor a comparison sign.

The source Fourier matrix has almost-character rows and actual-character
columns. Reconstruction uses its transpose. Rank nine contains the first
nonsymmetric family in this regression inventory, so an explicit full-matrix
test checks the provider's inverse transform. Earlier symmetric matrices
could conceal a transposition error.

More generally, a reality reduction needs each column of PJ to be nonzero,
not full column rank of PJ. If the X rows are independent, a right inverse of
X isolates each comparison scalar in `PJ diag(ζ) X`. Real principal-series
characters then force every visible unit scalar to be real, hence ±1. The
exporter checks individual visibility, the real Hecke association and its
generic degrees. This conditional reduction does not establish every
higher-rank visibility or normalization assertion.

## Independent comparison signs

[Shoji, Theorem 1.5](https://arxiv.org/abs/0712.2296) identifies almost characters
with corresponding character-sheaf functions up to unit scalars. The
split-element normalization of the geometric inputs is covered by
[Lübeck–Shoji, Theorem 3.2](https://arxiv.org/abs/2408.16960).
At ranks six through eight, all actual characters belong to the real, split
B\_(rank−1) principal Hecke series with parameters `(q²,q,…,q)`. The Hecke characters and
corresponding group characters are real, and the geometric functions are
rational polynomials. Thus the unknown unit scalars are signs. The exporter
checks the Hecke/unipotent association by literal bipartition-to-symbol maps
and every generic degree. Shoji's split-type Theorem 6.2 is not applied to the
nonsplit groups.

For a Hecke basis element T_w and rational class C, use the trace identity
from [Hetz, Appendix 7.3](https://arxiv.org/abs/2403.02434v2) with the normalization
of [Geck, Remark 4.12(a)](https://arxiv.org/pdf/2105.00722#page=21):

```text
sum_φ φ_q(T_w) χφ(u) = |G^F : B^F| |C ∩ B^F w B^F| / |C| >= 0.
```

For u=w=1 the intersection and conjugacy class each have size one, so the
trace is the flag count `|G^F : B^F|`. Tests check this normalization as an exact
polynomial at all three ranks:

```text
(q^rank + 1) product_(i=2,…,rank−1) (1 + q + … + q^(2i−1)).
```

At ranks six and seven, the legacy records retain one Hecke word, one rational
class and the complete trace polynomial for every mixed sign vector. The value q=2 selects candidate pairs;
the proof checks the full polynomial after `q=t+2`. Every coefficient is
nonpositive and the constant coefficient is strictly negative, contradicting the
identity for every q ≥ 2. Tests recompute these coefficients exactly, including
all 1,022 rank-seven exclusions, and reject a corrupted witness.

## Compact rank-eight certificate

For rank eight, the fixture stores ten checked pairs of necessary trace
inequalities `a(q) ± sum_i b_i(q) ε_i >= 0`. The two class columns have identical
bases and opposite sign coefficients. Simultaneous reversal of every sign
exchanges the members of each pair, so one anchor sign can be positive without
loss when testing these necessary inequalities.

Write t=q−2. Given a partial assignment, bound each unassigned polynomial by
the polynomial obtained from the absolute values of its t coefficients:

```text
U(t) = a(t+2) + sum_fixed ε_i b_i(t+2)
       + sum_unassigned coefficientwise_abs(b_i(t+2)).
```

For t ≥ 0 this is an upper bound for every remaining sign assignment. Each of
19 steps temporarily sets one fresh sign to −1. Its exact upper bound has a
strictly negative constant and nonpositive coefficients, contradicting Bruhat
positivity for every q ≥ 2. The sign is therefore +1. After the anchor and
19 steps, all twenty signs agree. This proves the exclusion of 1,048,574 mixed
choices with a 17,805-byte certificate, without storing a record per sign vector.

The independent verifier recomputes each affine form and every bound coefficient.
It checks global reversal symmetry, fresh indices and completeness of the chain.
Sign assignments use arrays, and counts use exact integers. Tests include forty
signs, indices above 31, and a bound that is negative at q=2 but positive later.

## Automatic search and its current boundary

`etd_affine_sign_search` generates opposite trace pairs from the supplied
standard Hecke class-representative words and rational columns in the same
geometric class. It checks equal uniform parts and opposite X columns, then
tries both signs of each fresh variable. Exact q=2 evaluations filter candidate
contradictions; the full shifted polynomial proves every accepted step for all
q ≥ 2. Numeric and polynomial substitutions are promoted to arbitrary-precision
integers before exponentiation. Converting an already evaluated result to an
exact fraction cannot repair overflow. A q⁷⁰ regression compares its exact
q=2 value and all 71 shifted coefficients with the committed Julia output.
Sign arrays have arbitrary width.

The `chevie-affine-sign-search-v2` record contains the relative anchor, the
rejected sign and exact bound of each successful step, and the unresolved
indices. It can certify negative relative signs. An incomplete record retains
zeros for unresolved signs and supplies no unipotent value table. The legacy
rank-eight complete-chain format remains a supported regression.

At rank nine the automatic system generates **4,469 opposite trace pairs** for
36 variables. With the first sign anchored at +1, neither trial sign of any of
the remaining 35 variables has a strictly negative coefficientwise upper bound.
The search therefore stops before its first forcing step. This is the first
unresolved condition: the generated single-trace bounds do not produce a
relative-sign implication from that partial assignment. It does not prove that
the complete inequality system admits multiple sign vectors; combinations of
inequalities or another general construction may be stronger.

The following elliptic construction combines exact linear constraints and
resolves the relative signs for this regression. The unsuccessful single-trace
search remains recorded as diagnostic data.

## Automatically generated elliptic constraints

For each standard Hecke representative, the exporter lifts the relative B word
to an F-fixed signed permutation in the absolute D root system. It selects
elliptic lifts and checks that their expanded word length equals the absolute
root length and the minimum in their absolute conjugacy class. For negative
cycle partition ν with σ parts this minimum is
`n − σ + 2 sum_i (i−1)ν_i`. The boundary Φ(C) has partition 2ν and every even
refinement ε equal to 1. Selection uses these rules for every source word;
it contains no rank-specific list of witnesses.

[Lusztig–Xue, Theorem 1.3](https://arxiv.org/abs/1103.5172) requires any geometric
class meeting this cell to have Φ(C) in its closure.
[Lusztig, Theorem 0.2](https://arxiv.org/abs/1007.5040) makes the boundary pair
variety a single G-orbit. Its pair stabilizer is trivial: by
[Lusztig, Theorem 5.2](https://arxiv.org/abs/1003.0412), its order divides the
prime-to-characteristic part of `det(1−w)=2^σ`, which is 1 in characteristic two.
Lang's theorem then gives a single rational pair orbit. Its projection meets
exactly one rational boundary class, whose flag trace equals its centralizer
order; the other rational boundary traces vanish.

Let L be the checked minimum length and Z_c(q) the rational centralizer
polynomial. The exporter uses the following dimension-certified constraints:

- If `deg Z_c > L`, the class is too small for its closure to contain Φ(C),
  so its trace vanishes.
- If `deg Z_c = L`, the class is Φ(C) or a different orbit of equal dimension.
  Its trace is therefore either Z_c or zero, and its remainder modulo Z_c
  vanishes.
- Classes with `deg Z_c < L` contribute no constraint in this construction.

Ordinary division in Q[q] retains the centralizer's q-adic factor. Laurent
division would invert that factor and discard valid equations. Expanding each
affine trace or remainder coefficient gives exact rational equations `Aε=b`.
The Julia producer performs long division. The Julia-free verifier instead
uses the companion recurrence for powers of q modulo Z_c, checks every emitted
coefficient row, verifies an inverse pivot minor, and recomposes all rows from
that basis. This proves the rank of the emitted system exactly.

The rank-nine regression
`[2,3,4,5,−1,7,−6,−8,−9]` has length 19 and boundary partition `(10,4,2,2)`
with every ε equal to 1. Its equations have rank **23 of 36**. Using all
**ten** automatically selected elliptic minima gives **1,966 equations**
of rank **35 of 36**, with homogeneous right-hand side and kernel spanned
by the all-equal vector. All 36 comparison signs therefore agree. The regular
anchor below selects global plus: the two candidate traces are `2q⁹` and zero.
The source representative for the displayed regression is its inverse, in the
same absolute conjugacy class. Public class tests check the boundary and the
regular label `[16]2(11)`.

This is a rank-parameterized construction and a sound verifier for supplied
exact inputs. Its first unresolved general condition is a proof that the
generated matrix has the required one-dimensional kernel at every rank,
especially when further cuspidal sources occur. A runtime implementation also
needs rank-general exact Hecke trace inputs and integration of the certified
normalization. Incomplete systems retain their row space and return no guessed
comparison vector. The rank-nine record certifies this symbolic input; public
UnipotentValues coverage remains ranks 4 through 8.

## Canonical global sign

For the checked rank-six through rank-nine comparison systems, two global
sign vectors remain after the relative-sign certificate. Use the folded Coxeter word
`(0,1,…,rank−2)`, which expands to all simple generators in D. The regular root
product u₀ has one root element of parameter 1 for each simple root. Its two
spin-root factors commute, so u₀ is F-fixed. An F-fixed lift of the longest Weyl
element conjugates it into the negative simple-root product. That product lies
in the Bruhat cell of the displayed reduced word, so the intersection is
nonempty. This is the root-product criterion used in Hetz's Appendix 7.6.

The positive regular labels are `[10]2(11)`, `[12]2(11)`, `[14]2(11)` and
`[16]2(11)` at ranks six through nine. Projecting the representative to the
standard D₄ Levi gives the positive regular root product of [Geck, Proposition 3.9](https://arxiv.org/abs/2403.02434v2).
A regular unipotent element fixes one parabolic of the prescribed type, so
induction of that positive D₄ function has value +q². This agrees with the
positive regular Green column and fixes a single component representative for
all characters.

The exact trace is **2q^rank** for global plus and **0** for global minus.
Nonemptiness selects plus. The comparisons therefore fix all five, ten or
twenty signs symbolically, and all 36 signs in the separate rank-nine input
certificate. Rank-four/five formulas and the unchanged rank-six
record remain separate regressions; their signs are not extrapolated to the later ranks.

## Verified scope

Characteristic-two ²D unipotent values are enabled at ranks 4 through 8.
The rank-six/seven and rank-eight fixtures check PSO, SO, Spin, CSO with an
integral graph action, and the named gpin datum separately, retaining their paired root
matrices and Frobenius. Tests compare full 36×36, 65×65 and 110×110 tables in
both column bases. Numeric q=2,4,8,16 calls supplement the symbolic comparisons.

The earlier independent GAP Character Table Library comparison at rank six
uses [`O12-(2)`](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/ctbltoc/data/O12-%282%29.html)
(version 1.3.4, GAP 4.12.1). It matches all 1,296 entries on 36 classes of
2-power order under one shared row and column alignment. Degrees, centralizers,
element orders and square-map Jordan partitions agree, as do all 180 values of
the five nonuniform combinations. This finite-field check is separate from the
symbolic certificates. The raw ordinary table and its export are excluded from
the repository.

| Remaining case                  | Required verification                                                                                                                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Characteristic-two ²D, rank ≥ 9 | All-rank success proof for the generated elliptic constraints, normalization of later cuspidal sources, and exact runtime Hecke inputs; the rank-nine symbolic comparison input is certified separately |
| Split D₈, characteristic two    | Complete symbolic fixture; its existing flag-count check remains separate                                                                                                                               |

Generate ranks six/seven with `npm run fixtures:even-twisted-d-higher` and
rank eight with `npm run fixtures:even-twisted-d-rank-eight`. A warm Julia process
can set `etd_higher_definitions_only=true`, include
`scripts/oracles/even-twisted-d-higher.jl`, and call
`etd_higher_export(io;ranks=[8],symbolRanks=[])` on an isolated stream for the
rank-eight profile. Import saved output with
`npm run fixtures:even-twisted-d-rank-eight -- --from output.ndjson`.
The [oracle guide](oracles.md) records the canonical scalar schema and source pin.

Generate the separate reduction regression with
`npm run fixtures:twisted-d-reduction`. In a warm pinned Julia process, reuse
exact X tables through `etd_higher_data(r; tables=(x=x, xl=xl))`, then call
`etd_reduction_export(io; r=r, data=data)`. Import saved output with
`npm run fixtures:twisted-d-reduction -- --from output.ndjson`. This profile
stores complete rational decomposition matrices, row inventories and partial
search status; its status remains distinct from a normalized value oracle.

Generate the elliptic comparison profile with `npm run fixtures:elliptic-comparison`.
A pinned warm process can include `scripts/oracles/elliptic-comparison.jl` with
`etd_elliptic_definitions_only=true`, then call
`etd_elliptic_comparison_record(data)` for any supplied higher-rank reduction.
`etd_elliptic_export(io; data=data, regression=nothing)` writes an isolated
stream. Import the saved rank-nine profile with
`npm run fixtures:elliptic-comparison -- --from output.ndjson`. The committed
`twisted-d-elliptic.json` contains every coefficient equation, centralizer,
word, affine frame, exact rank minor, and the regular anchor. Routine tests
verify it without starting Julia.
