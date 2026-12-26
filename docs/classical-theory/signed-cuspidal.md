# A signed cuspidal difference on the quadratic symplectic return

Theorem 23.1 supplies the
individual characters for one higher-defect family in every
positive source rank of [Theorem 22.6](ordinary-sources.md).
The proof is in Section 23 of `manuscript/values.pdf` in the source tree.
The ordinary source $N_h$ of Section 22 and the actual cuspidal
symbol used here are different inputs.

## Row and reference class

Take $q$ odd, $h\ge1$, $d=2h+1$, $r=h(h+1)$, and the standard
spin group of dimension $d^2=4r+1$. Use just the symplectic
return of rank $r$ over $q^2$. In the dual similitude group,
$c,-c$ with $c^2=\mu$ nonsquare each have multiplicity $2r$.
Take the unipotent label with all the entries $0,\ldots,2h$
in one row and the other row empty. There are no additional
slots in this formula.

Let $T_j=j(j+1)/2$ and $\lambda_j=(2j-1,2j-5,\ldots)$,
omitting nonpositive terms. Of $T_d,T_{d-1}$ let $a$ be the
odd one and $b$ the even one.

- Take vector semisimple part $+1$ on dimension $a$ and $-1$
  on dimension $b$. The unipotent partition on dimension
  $T_j$ must be $\lambda_j$.
- Each odd chain has a primitive line. Use the
  [signed primitive convention](spinor-kernel.md) from (16.4).
  The primitive signs are constant on each space and opposite
  across the two spaces. In the model scaled to square
  determinant of the **quadratic form**, the sign on length
  $2i+1$ is $(-1)^{h+i}$. A common rescaling changes them all
  by the same factor.
- These data give a single rational special orthogonal class.
  The determinant of the negative space is square, so the
  vector class lies in the spinor kernel. Choose one marked
  spin lift $x_0$. The semisimple lift is an oriented volume of
  the negative space and the unipotent lift is unique.

## Evaluation

Set $m=0$ off the inverse image of the indicated vector class.
On that inverse image use

$$
     m(z^e\,{}^y x_0)=(-1)^e\eta(y),\qquad
                   y\in\mathrm{SO}_{d^2}(q),
$$

where $\eta$ is the spinor character and $z$ the covering sign.
A vector centralizer element has spinor sign equal to its
determinant on the negative space, exactly compensating for
its action on the semisimple lift. The mark is independent
of transporter. Changing the initial lift reverses the order.

Put $\xi=1$ for $4\mid b$ and $\xi=i$ for $b\equiv2\bmod4$.
The ordered difference and the two values are

$$
     \Delta(x)=\xi\,2^h q^{(d^3-d)/12}m(x),\qquad
     \rho_\pm(x)=\tfrac12(S(x)\pm\Delta(x)).
$$

Use the [ordinary formula](ordinary-sources.md) with the same
cuspidal label for $S$. On the indicated support $S=0$ by
the simultaneous reflection in two odd chains. Off it the
two values are both $S/2$. This also specifies the signed
convolution $\Delta(x)\overline{\Delta(y)}$.

## What the induction calculation gives in other ranks

Proposition 23.2 works with a residual symplectic return of any
rank and arbitrary odd defect. Separate one orbit of $j$
two-dimensional isotropic blocks, each with one $c$ and one
$-c$ in the dual Levi. Either linear or dual return is allowed.
In the bases of individual differences and with the half
scalar product, the absolute value of each induction entry
is that for a positive $j$-hook. Thus each entry is zero or
a signed unit. The mechanism is parity from the squared
ordinary cycle, followed by a Mackey upper bound matching
the number of possible hooks. In particular the one-row
cuspidal difference is killed by every proper Lusztig
restriction. This is the reason that only cuspidal
unipotent traces on semisimple centralizers enter the proof.

Each possible supporting partition is a union of two
triangular partitions. A twisted trace on a generalized
Gelfand–Graev multiplicity space gives the dimension bound
that selects the adjacent triangular indices $d,d-1$.
Knowing the absolute multiplicities does not yet fix the
relative signs of all inductions on larger symbols.
Theorem 23.1 fixes the initial difference independently of
those signs. The [ordered induction formula](relative-signs.md)
fixes the remaining signs for every symbol on this return.

## Checks

| $h$ | Positive partition | Negative partition | $\Delta(x_0)$ |
| --- | ------------------ | ------------------ | ------------- |
| 1   | $(3)$              | $(5,1)$            | $2iq^2$       |
| 2   | $(9,5,1)$          | $(7,3)$            | $4iq^{10}$    |
| 3   | $(11,7,3)$         | $(13,9,5,1)$       | $8q^{28}$     |

For $h=4$ the dimension $81$ has three candidate triangular
decompositions, $45+36$, $66+15$, $78+3$. Their ambient
unipotent centralizers have dimensions $240,212,180$.
Only the first survives the bound $240$.

In the [GAP Character Table Library](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/)
1.3.9 table <code>2.O9(3)</code> the two faithful rows of
degree $838656$ are conjugate. Their only discrepancy is on
the two lifts $234,235$ of projective column $162$.
At lift $234$ they give $-9i,9i$, with centralizer order
$324$. The square map sends both lifts to column $120$,
the opposite lift of the unipotent column $119$ in the
[ordinary test](ordinary-sources.md). This checks the
negative-space volume square as well as the phase.
