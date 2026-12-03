# Characteristic-two twisted D normalization

The rank-six construction computes all 36 unipotent rows on 36 rational
classes, including the five nonuniform almost characters. It uses the existing
Green kernel and Fourier assembly. A separate Julia step generates the exact
normalization certificate and both complete column bases; routine tests verify
its coefficients without Julia or GAP.

## Exact reduction

Let D be the 31 by 36 ordinary Deligne–Lusztig decomposition matrix, G its
ordinary Green values, and N the five nonuniform Fourier rows in the actual
unipotent-character order. The oriented almost symbols and the Springer
correspondence identify the five normalized characteristic functions X.
These are the rows of the relative-B₂ block before the Weyl-character transform,
including its cuspidal-Levi factor q².

The inputs satisfy `D Nᵀ = 0` and `N Nᵀ = I`. The square matrix C obtained by
stacking D and N is invertible. Write `U₀ = C⁻¹[:, :31] G` and `J = Nᵀ`.
Every possible comparison then has the form

```text
Uε = U₀ + J diag(ε) X.
```

The same equations hold for local-system columns; the component-character
transform changes columns and commutes with these row operations. Tests compare
all coefficients and recompose every ordinary and nonuniform row in both bases.

## Independent comparison signs

[Shoji, Theorem 1.5](https://arxiv.org/abs/0712.2296) identifies the almost
characters with the corresponding character-sheaf functions up to unit scalars.
The split-element normalization of the geometric inputs is covered by
[Lübeck–Shoji, Theorem 3.2](https://arxiv.org/abs/2408.16960).
Here all 36 actual characters are in the principal Harish–Chandra series of the
real, split B₅ Hecke algebra with parameters `(q²,q,q,q,q)`. Its irreducible
characters and the corresponding group characters are real. The geometric
functions are rational polynomials, so the five unit scalars are signs.
The exporter checks the Hecke/unipotent row association by every generic degree.
Shoji's **split-type** Theorem 6.2 is not used to assert a nonsplit comparison.

For a Hecke basis element T_w and a rational class C, the identity in
[Hetz, Appendix 7.3](https://arxiv.org/abs/2403.02434v2) gives

```text
sum_φ φ_q(T_w) χφ(u) = |B^F w B^F ∩ C| |C| / |G^F : B^F| >= 0.
```

The certificate considers all 32 sign vectors. For every mixed vector it records
one Hecke word, one rational class and the complete polynomial on the left.
After substituting `q=t+2`, every coefficient of this polynomial is nonpositive
and its constant coefficient is strictly negative. Thus that vector contradicts
the identity for **every q ≥ 2**. These exact coefficient inequalities certify the entire interval q ≥ 2.

Only the two global vectors remain. Take the folded Coxeter word `(0,1,2,3,4)`,
which expands to `(0,1,2,3,4,5)` in D₆. For the regular root product
`u₀=x₀(1)x₁(1)…x₅(1)`, the two spin-root factors commute, so u₀ is F-fixed.
An F-fixed lift of the longest Weyl element conjugates it into the product of
the negative simple root subgroups. Since the displayed word is reduced, this
product lies in its Bruhat cell; the intersection above is therefore nonempty.
This is the root-product criterion used in Hetz's Appendix 7.6.

The label `[10]2(11)` is the class of this representative. Its projection to the
standard D₄ Levi is the regular root product normalized positively by
[Geck, Proposition 3.9](https://arxiv.org/abs/2403.02434v2).
A regular unipotent element fixes one parabolic of the prescribed type, so
parabolic induction of that positive D₄ function takes the value +q² here.
This agrees with the positive regular column of the generalized Green block
and fixes the component representative, rather than choosing a separate column
permutation for each character.

On this class and word, the exporter obtains **2q⁶** for the global plus vector
and **0** for the global minus vector. Nonemptiness eliminates the latter.
Consequently all five comparisons are +1. The rank-four/five formulas serve as separate regressions.

## Verified scope

The public API enables characteristic-two ²D unipotent values in ranks 4, 5
and 6. The rank-six fixture checks PSO, SO, Spin, CSO with the integral graph
action and the named gpin datum separately, retaining their full paired root
matrices and Frobenius. Their Green matrices, column labels and class sizes
agree in both bases. Numeric q=2,4,8,16 calls supplement symbolic parity.

A separate q=2 comparison with the GAP Character Table Library's
[`O12-(2)`](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/ctbltoc/data/O12-%282%29.html)
(version 1.3.4, GAP 4.12.1) matches all 1,296 entries on its 36 classes of
2-power order. One row and column alignment is shared by the entire matrix;
character degrees, centralizers, element orders and square-map Jordan partitions
agree. The same alignment checks all 180 values of the five nonuniform rows.
This is a finite-field check, separate from the symbolic normalization proof.
The raw ordinary table and its export are excluded from the repository.

Rank seven and higher require their own verified comparison construction.
The rank-six five-sign certificate does not certify the ten functions of the
relative-B₃ block at rank seven or subsequent blocks. The existing split-D₈
characteristic-two full-fixture gap is also separate.

Generate with `npm run fixtures:even-twisted-d-higher`, or reuse the warm Julia
reference: set `etd_higher_definitions_only=true`, include
`scripts/oracles/even-twisted-d-higher.jl`, and call `etd_higher_export(io)` on
an isolated stream. Import saved output with
`npm run fixtures:even-twisted-d-higher -- --from output.ndjson`.
The [oracle guide](oracles.md) records the canonical scalar schema and source pin.
