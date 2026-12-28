# Rational marks and individual character values in exceptional groups

[Article](individual.pdf) · [TeX source](individual.tex) · [Supplement](exceptional.pdf) · [Companion papers](../README.md)

Start with the two rational classes over the partition 531 in the involution centralizer of type B₄ in F₄. The article asks which unipotent parts they have in F₄, then uses the answer to compare a fourth-order trace with the unipotent origin. The later arguments use involution congruences, induction on a common lift and Fourier inversion to recover individual values.

## Reading the article with the supplement

An S followed by a Roman numeral refers to a part of the supplement. Each part keeps its own character numbering.

| Main argument | Article source | Further proofs and calculations |
| --- | --- | --- |
| Rational placement and normalization over small fields | [§2](article/traces.tex) | VI §6 and IX §6 |
| Involution fusion and the order-four scalar in F₄ | [§3](article/origins.tex) | III (17)–(18) and Proposition 8.2 |
| The involution mark in E₆ and ²E₆ and the sign on E₇(a₄) | [§4](article/integrality.tex) | VII Theorem 2.1 and IX Theorem 1.1 |
| Two active quadratic systems on the same lift | [§5](article/triples.tex) | IX (11), Theorem 6.3 and §§8.3–8.4 for the separate primitive comparison |
| The three Suzuki series in ²F₄ | [§6](article/reconstruction.tex) | IV Theorem 3.1 and §4 for the Tits subgroup |
| A fifth-root exponent and a fourth-root comparison in E₈ | [§7](article/fifths.tex) | XII Proposition 2.1 and XI Theorem 5.1 |
| Central forms and the limits of pure unipotent data | [§8](article/descent.tex) | VI §§3–7, VIII Theorem 4.1, X Theorem 4.1 and [Isometries §10](../odd/isometries/isometries.pdf) |

## Supplementary proofs and tables

[Full volume](exceptional.pdf) · [TeX source](exceptional.tex) · [Overview and reductions](overview.tex)

The overview starts from the rational torus pairing and explains the two places where an ordering can be lost. It proves the central descent rule in even-field E₇, gives the Suzuki table in the torus order used for Ree induction and records how the triality comparison in [Isometries, §10](../odd/isometries/isometries.pdf) enters both orientations. It distinguishes the input tables and general theorems from the comparisons proved in the chapters.

The volume compiles all twelve sources below. The [article bibliography](article/references.tex) gives the main inputs to the comparisons. Each chapter supplies the references for its further calculations.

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

## Building the article and the supplement

Run these commands in this directory with pdfLaTeX and QPDF. The article builds independently from the sources under `article/`. Both use the AMS packages, Latin Modern, mathtools, booktabs, microtype, geometry and hyperref. The supplement also uses array, import and docmute. Its [chapter definitions](chapters.tex) preserve local notation and give distinct destinations to repeated labels. Both builds work without prebuilt PDFs.

```sh
set -e
for paper in individual exceptional; do
  for pass in 1 2 3; do
    pdflatex -no-shell-escape -halt-on-error -interaction=nonstopmode "$paper.tex"
  done
  qpdf --object-streams=disable --deterministic-id --replace-input "$paper.pdf"
  qpdf --check "$paper.pdf"
done
```

Each linked chapter can also be compiled in its own directory.
