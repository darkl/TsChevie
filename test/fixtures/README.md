# Exact oracle fixtures

The committed files in `oracles/` are inputs to ordinary tests and CI; they do
not start Julia. Fixtures retain their source revision, case parameters,
coefficient basis and row/column conventions.

See [oracle methodology and regeneration](../../docs/oracles.md) for the exact
schema, source licenses, fixed Julia exporters and explicit regeneration commands.
The [coverage inventory](../../docs/coverage.md) records which cases are public
API parity and which remain reference-only.

Symbolic literature fixtures are indexed by
[evidence type and normalization](../../docs/testing.md#independent-symbolic-comparisons).
Their literal mathematical entries stay independent of production solvers;
shared canonical code handles exact integer data and character-phase arithmetic.
