# Orthogonal graph components and spinor pairs

[Section 26](../../manuscript/graph-pairs.tex) gives a splitting
test and a reduction. [Sections 27 and 28](graph-values.md)
supply the signed sum in the square-multiplier case.

## Rational component labels

Take odd $q$, rank $2r$ with $r\ge2$ in type D, and a rational
proper similitude lift with only the two eigenvalues $c,-c$,
each of multiplicity $2r$, with $c^2=\mu$ the multiplier.
Mark matching frames. The geometric components are
$\{1,a,b,ab\}$, where $a$ changes orientation on both spaces
and $b$ exchanges the spaces. On the vector kernel cocycle
only $b,ab$ give minus.

* For negative ambient type, Frobenius interchanges $b,ab$.
  There is no spinor pair. This does not preclude splitting
  for a different diagonal operation.
* For positive type and square $\mu$, the two orthogonal labels
  $U_+,U_-$ have equal Witt type. Include $a$ in the stabilizer
  if both are graph fixed, $b$ if they are equal and $ab$ if
  one is the graph image of the other. The graph interchanges
  forks and fixes nondegenerate symbols.
* For positive type and nonsquare $\mu$, take a split orthogonal
  label over $q^2$. Include $b$ and include $a$ precisely for a
  graph-fixed label, using a frame and its Frobenius image.

The stabilizer order gives the diagonal orbit size. A spinor
pair occurs precisely when $b$ or $ab$ stabilizes the label.
Changing the matching by an improper frame also changes which
component is named $b$.

## The missing function for square multiplier and four members

Normalize to $c=1$. Write $N=\Omega_{4r}^+(q)$,
$S=\mathrm{SO}_{4r}^+(q)$ and $O=\mathrm{O}_{4r}^+(q)$.
Take the equal graph-fixed label and the two ordinary
$S$ rows $\chi,\chi'$ from §6. Use a proper nonsquare
similitude $h$ scaling one maximal isotropic space. It
interchanges the rows. Let $R$ be a square-value reflection.

1. On any improper class $y$ where an $O$ extension of
   $\chi$ is nonzero, take $\sigma$ equal to its spinor
   sign $\eta(y)$. Either extension gives the same test.
   Orthogonality guarantees such a class. For $\chi'$ the
   test gives $-\sigma$.
2. Among $b,ab$ choose $t$ with $\lambda_t(\partial h)=1$.
   The remaining input is the actual unscaled signed Fourier
   sum $P=\sum_\xi \xi(t)\rho_\xi$, with the four constituents
   indexed by the dual of the component group and a common
   choice of origin. Reversing the overall sign reverses both
   orders.
3. The two differences are $(P+\sigma P^R)/2$ and
   $(P-\sigma P^R)/2$ under $\chi$ and $\chi'$ respectively.
   Use half sum and difference with the corresponding ordinary
   restriction. The result uses a genuine reflection in the
   marked vector model.

For the degree-$2275$ and degree-$184275$ packets in the
[CTblLib](https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/)
table <code>O8+(3)</code>, the three recorded fusions to
the versions of <code>O8+(3).2_1</code> permute the four
rows by the three double transpositions. The two to
<code>O8+(3).2_2</code> give the two separate transpositions
within the first pairing. Both residual Gram tests over the
114 columns give two blocks with entries $\delta_{ij}-1/2$.
These checks do not identify absolute triality labels.

For the formula for $P$, the extension test in the two
marked orders and the relative forks see [the signed
evaluation](graph-values.md). The reflection step uses
a square multiplier. On the
nonsquare return the two geometric spaces are exchanged, and
an improper reflection can change the rational series.
[Section 32](mixtures.md) gives a separate sign calculation
using both orientations.
