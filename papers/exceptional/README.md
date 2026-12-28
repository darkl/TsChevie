# Ordinary character values in exceptional groups of Lie type

[Combined PDF](exceptional.pdf) · [TeX source](exceptional.tex) · [Overview and reductions](overview.tex) · [Companion papers](../README.md)

The overview starts from the rational torus pairing and explains the two places where an ordering can be lost. It proves the central descent rule in even-field E₇, gives the Suzuki table in the torus order used for Ree induction and records how the triality comparison in [Isometries, §10](../odd/isometries/isometries.pdf) enters both orientations. It distinguishes the input tables and general theorems from the comparisons proved in the chapters.

The master inputs the complete TeX proofs below. Equation, theorem and bibliography numbers are local to their part. For example, IX, Theorem 6.3 compares two active rational triples. The primitive order-four positions require IX, §8, including the central translation and the order on the two positions.

| Part | Calculation | Individual source |
| --- | --- | --- |
| I | Split G₂, ordinary rows and the four cuspidal functions | [g2.tex](g2/g2.tex) |
| II | Small Ree groups, trace and Gauss sum ordering | [ree.tex](ree-g2/ree.tex) |
| III | Split F₄, relative induction, mixed involutions and the split flag | [f4.tex](f4/f4.tex) |
| IV | Large Ree groups, three Suzuki series and the Tits subgroup | [ree-f4.tex](ree-f4/ree-f4.tex) |
| V | Adjoint E₆ and ²E₆ at two | [e6.tex](e6-adjoint-even/e6.tex) |
| VI | Cubic descent at two for both graph forms | [cubic.tex](e6-cubic-even/cubic.tex) |
| VII | Involution marks and central forms of E₆ and ²E₆ at odd primes | [odd.tex](e6-odd/odd.tex) |
| VIII | Mixed classes of E₇ at two | [even.tex](e7-even/even.tex) |
| IX | E₇ at odd primes, including three | [odd7.tex](e7-odd/odd7.tex) |
| X | E₈ at two | [even8.tex](e8-even/even8.tex) |
| XI | E₈ at three and five | [odd8.tex](e8-odd-bad/odd8.tex) |
| XII | E₈ in good characteristic | [good8.tex](e8-good/good8.tex) |

The [scope guide](e8-good/scope.md) records the input conventions and limits on comparison with other tables. In particular a rational mark can be determined by an ordered component frame while remaining ambiguous on an unordered geometric partition.

## Building the volume

Run these commands in this directory with pdfLaTeX and QPDF. The source uses the AMS packages, Latin Modern, mathtools, booktabs, array, microtype, geometry, hyperref, import and docmute. The [chapter definitions](chapters.tex) preserve local notation and give distinct destinations to repeated labels. Building the volume requires the chapter sources and no prebuilt PDFs.

```sh
set -e
for pass in 1 2 3; do
  pdflatex -no-shell-escape -halt-on-error -interaction=nonstopmode exceptional.tex
done
qpdf --object-streams=disable --deterministic-id --replace-input exceptional.pdf
qpdf --check exceptional.pdf
```

Each linked chapter can also be compiled in its own directory.
