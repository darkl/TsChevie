# Characteristic-two twisted D normalization

The local value input uses exact Green factors and the inverse family
Fourier transform. The normalized D₄ cuspidal source propagates through
its complete relative B series at every even q. This enables full
unipotent tables for both column conventions through rank fifteen.
The first additional cuspidal source, at rank sixteen, retains an
explicit comparison guard.

The derivation below fixes the ordered symbol convention. Existing
independent affine Hecke and elliptic certificates check the
normalization through rank nine. They remain separate exact controls
of the proof, with all 36 nonuniform coordinates retained in D₉.

| Rank | Ordinary rows | Actual characters | Nonuniform functions | Certificate                                      |
| ---- | ------------- | ----------------- | -------------------- | ------------------------------------------------ |
| 6    | 31            | 36                | 5                    | 30 explicit mixed-sign exclusions                |
| 7    | 55            | 65                | 10                   | 1,022 explicit mixed-sign exclusions             |
| 8    | 90            | 110               | 20                   | 19 forcing bounds using ten opposite trace pairs |

## Propagation from the normalized D4 source

The following is a deduction from the published comparison and restriction
theorems, with an explicit check of the symbol convention. It applies for
every $q=2^a$, $a\geq1$, in both vector Witt forms. Write $A_{r,E}^\delta$
for the almost character of signed defect four and bipartition $E$ of
$r-4$, in the ordered Fourier convention of the conventions below.
Write $\Gamma_{r,E}^\delta$ for the corresponding generalized Green
function on unipotent elements. Its cuspidal D₄ stalk is normalized by
Geck's regular root product, and Frobenius acts as identity on the
relative $B_{r-4}$ representation, after removing its prescribed q-power.
In Shoji's perverse-sheaf convention this is
$\Gamma_{r,E}^\delta=(-1)^{\dim\Sigma}\chi_{A_E}|_{\mathrm{uni}}$,
with the sign in Lemma 1.8 and $\dim\Sigma=24+(r-4)$.
The Green assembly uses the same IC normalization and the cuspidal shift
$q^{(r-(r-4))/2}=q^2$.
Then

$$
 A_{r,E}^\delta|_{\mathrm{uni}}=\Gamma_{r,E}^\delta
 \qquad(r\geq4,\ \delta=+,-).
$$

This statement concerns the whole D₄-source series, at every relative
rank. For $4\leq r<16$ it supplies every nonprincipal almost coordinate,
and hence the complete actual unipotent table by the existing inverse
Fourier transform. The additional actual cuspidal character at rank nine
is retained in that transform. It creates no new generalized Springer
source.

**Published inputs.** [Geck, §§3.8–3.9](https://arxiv.org/pdf/2403.02434v2#page=10)
normalizes the cuspidal D₄ function in both Witt forms, with value $+q^2$
on the simple-root product and $-q^2$ on the other regular rational class.
[Shoji, Theorem 1.5 and Lemma 1.8](https://arxiv.org/pdf/0712.2296#page=4)
give the character-sheaf comparison and its behavior under induction.
We use the comparison up to a scalar at first. We do not apply that
paper's split-type Theorem 6.2 to a nonsplit group.
[Shoji, Theorem 4.3(i) and Corollary 4.4](https://arxiv.org/pdf/math/0611415#page=23)
give identity Frobenius on the non-torus relative B modules and the split
local-system normalization in nonsplit even SO. The torus source uses
the distinct preferred extension in Theorem 4.3(ii).
Positive one-cycle restriction on actual characters is Asai's hook
rule, [Lübeck–Malle, Theorem 3.2](https://arxiv.org/pdf/1508.01627v4#page=7).

**The ordered Fourier convention.** Actual twisted D symbols have
defect $2\bmod4$. The almost symbols of defect four put the longer beta
set in the second row. Within a similarity family write its singles as
$s_0<\cdots<s_{2m-1}$. For a beta-set pair $\Lambda$ let

$$
 J(\Lambda)=\{i:\ \mathbf1_{\{s_i\text{ in the second row of }\Lambda\}}
                    \ne\mathbf1_{\{i\text{ even}\}}\}.
$$

The almost-by-actual coefficient is
$2^{1-m}(-1)^{|J(\Lambda)\cap J(\Sigma)|}$.
Actual symbols are unordered. Their sharp subsets have odd size, while
the almost sharp subsets have even size. Thus exchanging the actual
rows leaves the coefficient invariant, and exchanging the almost rows
negates it. This specifies the sign as well as the bipartition.
The catalog's relative B₁/A₁ order conversion is applied once, with no
change to the coefficient itself.

**Fourier and branching.** Let $b$ remove a positive one-hook from
either beta set, summing all legal removals. Every such move has sign
+1. The Fourier transform above intertwines $b$ on actual symbols
with $b$ on the ordered almost symbols of fixed nonzero defect.

Here is a local verification. Only the two adjacent integers $x-1,x$
in a removal can change. Denote their multiplicities in the two rows
by $(l,h)$. The possible changes are

| Before  | After   | Fourier calculation                                      |
| ------- | ------- | -------------------------------------------------------- |
| $(0,1)$ | $(1,0)$ | One single changes position with its sharp bit unchanged |
| $(1,2)$ | $(2,1)$ | The same calculation with the complementary row          |
| $(0,2)$ | $(1,1)$ | Sum the two row choices                                  |
| $(1,1)$ | $(2,0)$ | Sum the two opposite-row choices                         |

In the third case the new singles are adjacent and belong to opposite
rows. Their two sharp-bit patterns are 00 and 11. Summing their Walsh
factors gives 2 for the matching patterns and zero for 01 or 10.
The denominator changes from $2^{m-1}$ to $2^m$, canceling the factor
two. The fourth case is the transposed calculation. Same-row singles
give no legal removal and the corresponding sum is zero. All other
multiplicity pairs admit no move. The unchanged singles keep their
sharp bits, since their indices shift by either zero or two. This proves
the identity coefficient by coefficient, including changes of family.
A one-hook preserves the signed row-length difference. Thus the
defect-four rows remain closed, and the longer-row convention introduces
no additional sign. On the bipartition of the relative B group, this
operator removes one box from either partition.

**Comparison of the two restrictions.** Put
$M=D_{r-1}^\delta\times\mathbb G_m$ inside the rational line parabolic
of $D_r^\delta$. Harish–Chandra restriction of $A_{r,E}^\delta$,
followed by projection to the trivial torus character, is
$\sum_{F\nearrow E}A_{r-1,F}^\delta$. This follows from the actual
hook rule and the Fourier identity just proved. On the induced
cuspidal character-sheaf complex the same restriction is the relative
Weyl inclusion $B_{r-5}\subset B_{r-4}$. Terms in which the cuspidal
source is cut by a proper parabolic vanish by cuspidality. The remaining
multiplicity spaces give $\sum_{F\nearrow E}\Gamma_{r-1,F}^\delta$.
This is the induction/restriction comparison used in Shoji's Lemma 1.8.
The Frobenius operators introduce no sign on these spaces by
Theorem 4.3(i). The powers from unipotent-radical averaging and the
normalized cohomology cancel. The perverse shift for the removed
one-dimensional torus cancels the change of $(-1)^{\dim\Sigma}$
in the definition of $\Gamma$, leaving positive branching coefficients. Harish–Chandra restriction at a unipotent
element only uses unipotent values, so both assertions hold after the
displayed restrictions to the unipotent set.

By the comparison theorem write
$A_{r,E}^\delta|_{\mathrm{uni}}=\zeta_{r,E}^\delta\Gamma_{r,E}^\delta$.
The preceding two restrictions and independence of the generalized
Green functions imply
$\zeta_{r,E}^\delta=\zeta_{r-1,F}^\delta$ for every box-removal edge.
Independence follows also from their triangular IC transition matrix
and the independent component-character functions.
Every nonempty bipartition has such an edge and every removal path
ends at the empty bipartition in rank four. Geck gives
$\zeta_{4,\varnothing}^\delta=1$. Induction proves the assertion.
It also fixes the possible signs of the twisted almost characters in
the explicit Fourier convention, rather than leaving a choice of
extension implicit. There is no condition on the size of the even
field.

### First additional cuspidal comparison

The next generalized Springer source has almost defect eight and
semisimple rank $8^2/4=16$. Its relative representation is trivial at
that rank and its positive one-cycle restriction is zero. The argument
above has no edge reaching the D₄ base from this new source.

The exact missing identity is the equality, in nonsplit D₁₆, between
the ordered defect-eight cuspidal almost character and its normalized
cuspidal IC function. The cuspidal support has natural partition
$(14,10,6,2)$ and every even refinement equal to one. The local-system
normalization and IC coefficients are computable. The new ordered
almost symbol is $(0,1,2,3,4,5,6,7\mid\varnothing)$.
Its IC function on this support is $q^{20}Y_{\mathrm{cusp}}$, since
the Borel-fiber dimension is twelve and the cuspidal shift is eight.
Thus the first missing equality, at Shoji's split component mark, is

$$
 A^-_{16,(01234567\mid\varnothing)}(u_0)=+q^{20}.
$$

The other rational marks are then $q^{20}$ times the corresponding
cuspidal component character. What is still needed is the scalar
comparing this normalized function with the ordered Fourier row,
with that rational mark fixed independently. Shoji's split-type
comparison does not supply this nonsplit scalar. After that scalar is
proved, the same branching argument propagates it through every relative
rank of this source. Subsequent new sources occur at ranks $4j^2$.

The public full-table guard therefore checks the first unnormalized
cuspidal source, at rank 16. This is a remaining mathematical input.
It places no bound on an ambient mixed-class evaluation whose required
fixed-space table uses only the normalized D₄ source. The separate
characteristic-two twisted ICC restriction is unchanged.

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
exact inputs. A proof that its matrix has a one-dimensional kernel at every
rank remains open in this method. The source-propagation argument above
supplies the runtime normalization of the D₄-source series independently
of that search. The first new cuspidal source still needs its base comparison.
Incomplete certificate systems retain their row space and return no guessed
comparison vector.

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
record remain separate regressions; their certificates are not extrapolated to later ranks.
The source-propagation proof supplies the separate argument for every
later relative rank above the D₄ base.

## Verified scope

Characteristic-two ²D unipotent values are enabled while every cuspidal
source is normalized, currently at ranks 4 through 15.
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

| Remaining case                                           | Required verification                                                                                                                                                     |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Characteristic-two ²D, cuspidal source rank 16 and later | Ordered nonsplit cuspidal almost/IC comparison on the new source, with an independently fixed rational mark. Its relative series then follows by the same branching proof |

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
