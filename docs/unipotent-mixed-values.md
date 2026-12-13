# Unipotent irreducible values on mixed classes

`unipotentCharacterValues` evaluates actual unipotent irreducibles on a supplied
symplectic involution section. Its coefficients are exact polynomials in q.
The rational unipotent labels are the existing odd-characteristic Sp labels,
including their component suffixes.

```ts
import { rootdatum, unipotentCharacterValues } from 'tschevie';

const values = unipotentCharacterValues(rootdatum('sp', 6), {
  kind: 'symplectic-involution',
  plus: { rank: 2, unipotentLabel: '211(11)' },
  minus: { rank: 1, unipotentLabel: '2(11)' },
});
console.log(values.specialize(5).scalar);
```

```text
[ 28n, 3n, -23n, 2n ]
```

The input denotes X perpendicular to -Y, with X and Y in the indicated rational
unipotent classes. Both eigenspaces have positive rank. The connected centralizer
is the product of their symplectic groups. The library retains the caller's
root datum and any compatible identity Frobenius coset.

## Four-symbol family

The default character order is
(0,n | 1), (1,n | 0), (0,1 | n), (0,1,n | empty), modulo row exchange.
The result's `characters` contain the existing symbol and degree metadata.
Its `characterIndices` identify these rows in `unipotentCharacters(group)`.

`scalar` holds the actual irreducible values. `uniform` holds the orthogonal
projection onto torus Deligne–Lusztig characters. `almost` holds the four Fourier
columns in the same symbol order. Each entry exposes exact coefficients through
`coefficient(exponent)`. The result's `conditions` record odd characteristic,
and `specialize` validates the field as a prime power.

Opposite regular unipotent labels on one eigenspace can have the same uniform
values while their actual values differ. On two transvections the fourth
almost character is ±q^(n-1). A simultaneous nonsquare similitude changes both
local signs, preserving their product.

The calculation uses the full classical family Fourier matrix and closed
local traces. If l is the number of Jordan blocks of U, exactly one of the
local E and O is nonzero. In the existing split rational basis its value is
q^floor(l/2) times the product component character. E occurs for even rank(U-I),
O for odd rank(U-I). The fourth almost character on X perpendicular to -Y
is q O(X)O(Y). This closed calculation works for every odd prime power.

## Sources and conventions

The Fourier convention follows Lusztig's
[unipotent character theorem](https://doi.org/10.1007/BF01389170) and the symbol
description in [Pan, §2.2](https://arxiv.org/pdf/2208.01246).
The local normalization follows [Waldspurger, §§1.8, 3.9, 13.2](https://www.numdam.org/item/MSMF_2004_2_96__1_0.pdf).
[Thomas, Theorem 1A](https://arxiv.org/pdf/math/0610644) gives the oscillator
trace, and [Pan, Proposition 4.9 and Corollary 4.11](https://arxiv.org/pdf/1906.01158)
give its uniform projection. Combining that projection with the incidence
operator on symplectic lines gives the displayed fourth column, with the
Gauss square roots cancelling between the two eigenspaces.

## Coverage

This entry point supports split Sp(2n) for n >= 2 and every odd prime power,
including all rational unipotent parts in both nonzero ±1 eigenspaces. It
returns the four irreducibles in this family. Other unipotent rows and the
GSp, PSp and PGSp forms remain separate extensions.
