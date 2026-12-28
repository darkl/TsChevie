# Individual character values in odd characteristic

These two papers have separate TeX sources and bibliographies. Each builds in its own directory. Both use a supplied character label and a rational Jordan class, including the marks specified in the papers. The ordering rules give whole characters. They do not attach external table numbers, classify matrices automatically or enumerate the inputs.

| Paper | Main question | Files |
| --- | --- | --- |
| I. Isometries and similitudes | How can the calculation distinguish two rows with the same torus projection, or two extensions agreeing on the identity component? | [PDF](isometries/isometries.pdf) · [Download](isometries/isometries.pdf?raw=true) · [TeX](isometries/isometries.tex) |
| II. Spinor restrictions and central covers | How can one recover a difference of two spin characters, match it to its sum and keep both the value on the centre and the obstruction to lifting a point? | [PDF](spin/spin.pdf) · [Download](spin/spin.pdf?raw=true) · [TeX](spin/spin.tex) |

## Reading the papers

Part I begins with rational transport, base change and determinant restriction. Sections 4–6 give the symplectic and vector orthogonal calculations. Sections 7–9 treat the returning spaces of a similitude and the outer extension problem. Section 10 treats triality.

Part II starts with the evaluation theorem. Sections 2–3 separate the type A factors and identify the cases where the two exceptional eigenvalue types interact. Sections 4–8 derive the signed induction matrices, their sources, the relative signs and their evaluation. Sections 9–10 compute the ordinary sums and determine the matching. Sections 11–15 address the extra central coordinates and both cosets in a split half-spin group. The common inputs from Part I are the small-field argument in Section 2, determinant traces in Section 3, the Fourier slice in Section 5 and the orthogonal normalization in Section 6.

The [characteristic-two outer orthogonal calculation](../even/README.md) gives the nonsplit Green traces and the nonprincipal coefficients of the ordered extensions in Theorems 7.1 and 8.1. Its Section 10 separates the connected graph twist, the outer coset and the scalar factor of a similitude.

For a joint reading, start with the central-image calculation in I, §2, and the conversion of primitive forms in I, §6.2. The end of I, §9, explains which comparisons change in characteristic two.

In II, §1.2, the change of a proper completion acts on both the spinor sign and the Clifford lift. Sections 7–8 construct the common frame for the ordinary sums, differences and subgroup tests. Propositions 8.5–8.6 separate the residual value from the diagonal action. On the nonlifting coset, Proposition 13.5 compares the two killed volumes and Corollary 13.6 gives the resulting parity in terms of the removed pairs and the quotient. The end of §15 checks both central images in dimension four by the two rank-one models.

## Longer proofs and supplementary calculations

The [full proof archive](../../manuscript/values.pdf) and [input and scope guide](../../docs/classical-theory/scope.md) retain the longer calculations. Section numbers in the last column below refer to that archive.

| Subject | Shorter treatment | Archive |
| --- | --- | --- |
| Rational positions, determinant coefficients and intermediate type A quotients | I, §§2–3 | §§2–3 and 35 |
| Ordered symplectic and orthogonal values, extensions and triality | I, §§4–10 | §§4–10 and 15 |
| Plane induction, marked local systems and free factors | II, §§1–2, 5 and 7 | §§16–18 and 24 |
| The two exceptional eigenvalue types and relative signs | II, §§3–8 | §§19–20, 23–28, 30 and 32 |
| Ordinary sums on quadratic returns | II, §§9–10 | §§20, 22 and 33 |
| Central tori, the half-spin coset and combining factors | II, §§11–15 | §§21, 29, 31–32 and 34 |

The [signed induction](../../docs/classical-theory/signed-induction.md), [two exceptional types](../../docs/classical-theory/mixtures.md) and [ordinary return](../../docs/classical-theory/ordinary-return.md) notes include details of the symbolic inputs and independent checks. Their numbering follows the archive.

## Rebuilding the PDFs

Run the following from this directory with pdfLaTeX and QPDF. The TeX sources use the AMS article class, amssymb, geometry, microtype and hyperref. The three passes settle cross-references and bookmarks. PDF 1.4 with a classic cross-reference table supports browser previews.

```sh
set -e
for article in isometries spin; do
  (
    cd "$article"
    for pass in 1 2 3; do
      pdflatex -no-shell-escape -halt-on-error -interaction=nonstopmode "$article.tex"
    done
    qpdf --object-streams=disable --deterministic-id --replace-input "$article.pdf"
    qpdf --check "$article.pdf"
  )
done
```
