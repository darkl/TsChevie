# Rational classes and ordered character values in finite classical groups

[Read the article](values.pdf) or open [the main TeX file](values.tex).
The manuscript is a standalone research draft. The bibliography is part of the source.

## Building the article

Run the following command from this directory three times to settle the contents, citations and cross-references.

```sh
pdflatex -no-shell-escape -halt-on-error -interaction=nonstopmode values.tex
```

The document uses the AMS article class, amssymb, geometry, microtype and hyperref. It needs no bibliography processor, external data or library build.

## Reading the formulas

The introduction gives a guide by theorem. Section 2 fixes the direction of the integral torus pairing and the normalization of the Green matrices. The subsequent sections specify character order and rational class marks locally. The prime-extension arguments use the base change results cited in Section 2.4. Sections 12–14 distinguish characteristic-two outer Green functions and source traces from the remaining individual extension coefficients.
