# Rational classes and ordered character values in finite classical groups

[Download the PDF](values.pdf?raw=true) · [Preview](values.pdf) · [TeX source](values.tex)

For a direct download on GitHub, use a browser signed in to an account with repository access.
The manuscript is a standalone research draft. The bibliography is part of the source.

## Building the article

Run these commands in this directory with pdfLaTeX and QPDF. Three passes settle the contents, citations and cross-references.

```sh
for pass in 1 2 3; do
  pdflatex -no-shell-escape -halt-on-error -interaction=nonstopmode values.tex || exit 1
done
qpdf --object-streams=disable --deterministic-id --replace-input values.pdf
qpdf --check values.pdf
```

The preamble selects PDF 1.4. Keep a single classic cross-reference table and leave object streams disabled for compatibility with browser previews. QPDF derives the file identifier from the document and checks the resulting file.

The document uses the AMS article class, amssymb, geometry, microtype and hyperref. It needs no bibliography processor, external data or library build.

## Reading the formulas

The introduction gives a guide by theorem. Section 2 fixes the direction of the integral torus pairing and the normalization of the Green matrices. The subsequent sections specify character order and rational class marks locally. The prime-extension arguments use the base change results cited in Section 2.4. Sections 12–14 distinguish characteristic-two outer Green functions and source traces from the remaining individual extension coefficients. Section 16 gives an ordered spinor restriction formula for irreducible parabolic products with a quadratically self-twisted linear factor. Sections 17 and 18 treat semisimple and regular characters of odd-characteristic spin groups, and arbitrary partition labels on pairs of exchanged factors under the stated spectral condition. Both give cuspidal starting values. Section 19 resolves the self-opposite type A slot for partitions with minimal 2-core. Section 20 computes the differences for defect-one labels on symplectic factors exchanged by Frobenius. It reduces the ordinary sum to one source function in each rank h(h+1). Section 21 transports the semisimple, regular and Section 19 formulas to both cosets of rational half-spin groups in the split frame. Section 22 determines every source by a congruence and evaluates the ordinary sum on mixed classes for every defect. Together with Section 20 this gives the individual values for defect-one labels, including the nonuniform ones. Section 23 gives the signed single-cycle multiplicities in absolute value at every defect. For the cuspidal symbol on the pure quadratic return it specifies the unique supporting vector class, the covering sign and both ordered values.

Section 24 determines the relative signs for the quadratic symplectic return in all higher defects. Section 25 treats arbitrary staircase cores for a self-opposite linear or unitary slot. Sections 26–28 give the component test and compute all spinor pairs in the series with two rational orthogonal factors of equal dimension and square multiplier. The signed sum uses a primitive line of each Witt sign at each rank of the form 4l². Section 29 evaluates the nonlifting half-spin coset in the pure self-opposite series with arbitrary staircase core. It fixes the order relative to the spin image by an integral test on a finite quotient of a unipotent centralizer.

Section 30 combines a self-opposite linear or unitary slot with the two other exceptional eigenspaces. Section 31 separates the matching fork extensions on the nonlifting half-spin coset. Section 32 gives the individual differences on the nonsquare orthogonal return and treats the quotient in §32.6. Section 33 computes the total and graph component and identifies which ordinary sum belongs to each difference. The [two-slot guide](../docs/classical-theory/mixtures.md) and [ordinary return formulas](../docs/classical-theory/ordinary-return.md) list the inputs and exact checks.

Proposition 15.5 computes the central torus contribution for triality. Section 34 assembles the odd-characteristic formulas with arbitrary additional exchanged factors. It includes the regular embedding with two central coordinates and the two obstructions on a mixed half-spin Levi. Section 35 gives determinant traces on arbitrary linear and unitary elements and treats intermediate type A quotients. The [scope and input guide](../docs/classical-theory/scope.md) records the hypotheses, test cases and the outstanding outer character calculations in characteristic two.
