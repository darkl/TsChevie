# Characteristic-two twisted D normalization

The shared construction computes complete unipotent tables at ranks six, seven
and eight, including their nonuniform almost characters. It uses the existing
Green kernel and Fourier assembly. An explicit Julia step produces exact normalization
certificates and both complete column bases; routine tests verify their
coefficients from the committed fixture.

| Rank | Ordinary rows | Actual characters | Nonuniform functions | Certificate                                      |
| ---- | ------------- | ----------------- | -------------------- | ------------------------------------------------ |
| 6    | 31            | 36                | 5                    | 30 explicit mixed-sign exclusions                |
| 7    | 55            | 65                | 10                   | 1,022 explicit mixed-sign exclusions             |
| 8    | 90            | 110               | 20                   | 19 forcing bounds using ten opposite trace pairs |

## Shared affine reduction

Let D be the ordinary Deligne–Lusztig decomposition matrix, G its ordinary
Green values, and N the nonuniform Fourier rows in actual unipotent-character
order. The oriented almost symbols and Springer correspondence identify the
normalized characteristic functions X. These are the relative-B\_(rank−4) block
before the Weyl-character transform, including its cuspidal-Levi factor q².

The inputs satisfy `D Nᵀ = 0` and `N Nᵀ = I`. Stacking D and N gives an
invertible square matrix C. With t ordinary rows, write
`U₀ = C⁻¹[:, :t] G` and `J = Nᵀ`. Every possible comparison has the form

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
a = Hᵀ U₀,  b = Hᵀ J.
```

Here H contains the principal Hecke character values. The verifier caches each
exact affine polynomial form for the many sign choices that reuse h and c.
The rank-seven record uses eight Hecke-word/class points for its 1,022 mixed
choices. The rank-eight record uses a compact forcing chain. This reduction
separates the reusable computation from the rank's Springer, Fourier and Hecke
inputs. Runtime tables use the existing shared Green solver.

## Independent comparison signs

[Shoji, Theorem 1.5](https://arxiv.org/abs/0712.2296) identifies almost characters
with corresponding character-sheaf functions up to unit scalars. The
split-element normalization of the geometric inputs is covered by
[Lübeck–Shoji, Theorem 3.2](https://arxiv.org/abs/2408.16960).
In these cases all actual characters belong to the real, split B\_(rank−1)
principal Hecke series with parameters `(q²,q,…,q)`. The Hecke characters and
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

## Canonical global sign

Two global sign vectors remain. Use the folded Coxeter word
`(0,1,…,rank−2)`, which expands to all simple generators in D. The regular root
product u₀ has one root element of parameter 1 for each simple root. Its two
spin-root factors commute, so u₀ is F-fixed. An F-fixed lift of the longest Weyl
element conjugates it into the negative simple-root product. That product lies
in the Bruhat cell of the displayed reduced word, so the intersection is
nonempty. This is the root-product criterion used in Hetz's Appendix 7.6.

The positive regular labels are `[10]2(11)`, `[12]2(11)` and `[14]2(11)` at
ranks six, seven and eight. Projecting the representative to the standard D₄
Levi gives the positive regular root product of [Geck, Proposition 3.9](https://arxiv.org/abs/2403.02434v2).
A regular unipotent element fixes one parabolic of the prescribed type, so
induction of that positive D₄ function has value +q². This agrees with the
positive regular Green column and fixes a single component representative for
all characters.

The exact trace is **2q^rank** for global plus and **0** for global minus.
Nonemptiness selects plus. The comparisons therefore fix all five, ten or
twenty signs symbolically. Rank-four/five formulas and the unchanged rank-six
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

| Remaining case                  | Required verification                                                                                                                              |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Characteristic-two ²D, rank ≥ 9 | A comparison construction covering additional actual Harish–Chandra series; the single-principal-series precondition used here stops at rank eight |
| Split D₈, characteristic two    | Complete symbolic fixture; its existing flag-count check remains separate                                                                          |

Generate ranks six/seven with `npm run fixtures:even-twisted-d-higher` and
rank eight with `npm run fixtures:even-twisted-d-rank-eight`. A warm Julia process
can set `etd_higher_definitions_only=true`, include
`scripts/oracles/even-twisted-d-higher.jl`, and call
`etd_higher_export(io;ranks=[8],symbolRanks=[])` on an isolated stream for the
rank-eight profile. Import saved output with
`npm run fixtures:even-twisted-d-rank-eight -- --from output.ndjson`.
The [oracle guide](oracles.md) records the canonical scalar schema and source pin.
