# Outer Green functions in characteristic two

[Read the note](outer.pdf) · [Download the PDF](outer.pdf?raw=true) · [TeX source](outer.tex) · [Formula and input guide](../../docs/classical-theory/outer-even.md)

This note treats the other component of the even orthogonal group in either Witt form for every power of two. Sections 1–2 explain how to use a single principal Green matrix on rational classes of both forms. Sections 3–4 compute the normalized geometric traces in all odd defects and the sign on the mixed classes. Section 5 determines the nonsplit cuspidal source coefficients on the ordinary extensions occurring in rational flags. Section 6 supplies independent checks. Section 7 separates the connected twisted calculation and lists the unresolved ordinary comparisons.

The [longer manuscript](../../manuscript/values.pdf), §§11–14, supplies the split principal and source results and the connected conventions used here. The [odd-characteristic papers](../odd/README.md) are separate.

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
