# Outer character values in characteristic two

[Read the note](outer.pdf) · [Download the PDF](outer.pdf?raw=true) · [TeX source](outer.tex) · [Formula and input guide](../../docs/classical-theory/outer-even.md)

The note gives ordered character values on the outer component of the even orthogonal group for both Witt forms and every power of two. It takes a marked rational class and a Jordan label with a specified order for the two extensions.

* Sections 1–4 evaluate the geometric traces. The class translation uses the form on the fixed space of the semisimple part. A separate sign records the negative cycles leaving that space.
* Sections 5–7 identify the ordinary extensions, including the ones absent from rational flags. Removing a split or an anisotropic plane determines the action of changing one symbol entry. Theorem 7.1 gives the full Fourier matrix.
* Section 8 adds the nontrivial linear and unitary parameters. Theorem 8.1 gives the resulting trace, including the sign of induction. Corollary 8.2 isolates each torus induction with all added cycle characters nontrivial.
* Section 9 gives independent checks. Section 10 distinguishes connected twisted type D and explains the scalar factor for similitudes and projective descent.

The [companion manuscript](../../manuscript/values.pdf), §§3 and 11–14, supplies the type A convention, connected calculation, split principal comparison and source normalization used here. The [odd-characteristic papers](../odd/README.md) are separate.

## Building the article

Run these commands here with pdfLaTeX and QPDF. The source uses the AMS article class, amssymb, geometry, microtype and hyperref. The output uses PDF 1.4 and a classic cross-reference table.

```sh
set -e
for pass in 1 2 3; do
  pdflatex -no-shell-escape -halt-on-error -interaction=nonstopmode -file-line-error outer.tex
done
qpdf --object-streams=disable --deterministic-id --replace-input outer.pdf
qpdf --check outer.pdf
```
