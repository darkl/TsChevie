import { runInstalledFixtureBatches } from './fixture-consumer.ts';

await runInstalledFixtureBatches([
  { name: 'unitary-class-types', file: 'unitary-class-types.ts' },
  { name: 'even-orthogonal-catalog', file: 'even-orthogonal-catalog.ts' },
  { name: 'odd-orthogonal-catalog', file: 'odd-orthogonal-catalog.ts' },
  { name: 'symplectic-class-types', file: 'symplectic-class-types.ts' },
  {
    name: 'deligne-lusztig-symplectic-symbolic',
    file: 'deligne-lusztig-symplectic-symbolic-full.ts',
  },
  { name: 'deligne-lusztig-symbolic', file: 'deligne-lusztig-symbolic-full.ts' },
  { name: 'deligne-lusztig-symplectic-flags', file: 'deligne-lusztig-sp-full.ts' },
  { name: 'deligne-lusztig-factor-cycles', file: 'deligne-lusztig-cycles-full.ts' },
  { name: 'deligne-lusztig-mixed', file: 'deligne-lusztig-mixed-full.ts' },
  { name: 'coupled-central-torus-green', file: 'coupled-green-full.ts' },
  { name: 'torus-intersection', file: 'torus-intersection-full.ts' },
  { name: 'mixed-classes', file: 'mixed-classes-full.ts' },
  { name: 'semisimple-enumeration', file: 'semisimple-enumeration-full.ts' },
  { name: 'semisimple-rational', file: 'semisimple-rational-full.ts' },
  { name: 'semisimple-elements', file: 'semisimple-full.ts' },
  { name: 'twistings', file: 'twistings-full.ts' },
  { name: 'subspets', file: 'subspets-full.ts' },
  { name: 'hecke-f4-schur', file: 'hecke-f4-schur-full.ts' },
  { name: 'hecke-f4-characters', file: 'hecke-f4-characters-full.ts' },
  { name: 'hecke-g2-schur', file: 'hecke-g2-schur-full.ts' },
  { name: 'hecke-g2-characters', file: 'hecke-g2-characters-full.ts' },
  { name: 'hecke-type-d-schur', file: 'hecke-type-d-schur-full.ts' },
  { name: 'hecke-type-d-characters', file: 'hecke-type-d-characters-full.ts' },
  { name: 'hecke-type-b-schur', file: 'hecke-type-b-schur-full.ts' },
  { name: 'hecke-type-a-schur', file: 'hecke-type-a-schur-full.ts' },
  { name: 'hecke-type-b-characters', file: 'hecke-type-b-characters-full.ts' },
  { name: 'hecke-type-a-characters', file: 'hecke-type-a-characters-full.ts' },
  { name: 'hecke-cells', file: 'hecke-cells-full.ts' },
  { name: 'hecke-kl-basis', file: 'hecke-kl-basis-full.ts' },
  { name: 'hecke-standard-basis', file: 'hecke-standard-basis-full.ts' },
  { name: 'deligne-lusztig-gl', file: 'deligne-lusztig-gl-full.ts' },
  { name: 'factor-cycle-tables', file: 'factor-cycle-tables-full.ts' },
  { name: 'factor-cycle-levi', file: 'factor-cycle-levi-full.ts' },
  { name: 'principal-icc-higher', file: 'principal-icc-higher.ts' },
  { name: 'gspin-levi', file: 'gspin-levi-full.ts' },
  { name: 'product-levi', file: 'product-levi-full.ts' },
  { name: 'so-four-levi', file: 'so-four-levi-full.ts' },
  { name: 'twisted-d-two-levi', file: 'twisted-d-two-levi-full.ts' },
  { name: 'twisted-d-two', file: 'twisted-d-two-full.ts' },
  { name: 'split-so-four', file: 'split-so-four-full.ts' },
  { name: 'torus-tables', file: 'torus-tables-full.ts' },
  { name: 'classical-field-metadata', file: 'classical-fields-full.ts' },
  {
    name: 'bc-provider-extensions',
    file: 'bc-extensions-full.ts',
  },
  {
    name: 'lusztig-twisted-d',
    file: 'lusztig-twisted-d-full.ts',
  },
  {
    name: 'harish-chandra-twisted-d',
    file: 'harish-chandra-twisted-d-full.ts',
  },
  {
    name: 'lusztig-triality',
    file: 'lusztig-triality-full.ts',
  },
  {
    name: 'harish-chandra-triality',
    file: 'harish-chandra-triality-full.ts',
  },
  {
    name: 'lusztig-d',
    file: 'lusztig-d-full.ts',
  },
  {
    name: 'harish-chandra-d',
    file: 'harish-chandra-d-full.ts',
  },
  {
    name: 'lusztig-bc',
    file: 'lusztig-bc-full.ts',
  },
  {
    name: 'harish-chandra-bc',
    file: 'harish-chandra-bc-full.ts',
  },
  {
    name: 'unitary-levi',
    file: 'unitary-levi-full.ts',
  },
  {
    name: 'lusztig-a',
    file: 'lusztig-a-full.ts',
  },
  {
    name: 'harish-chandra-a',
    file: 'harish-chandra-a-full.ts',
  },
  {
    name: 'products',
    file: 'products-full.ts',
  },
  {
    name: 'ree-f4-values',
    file: 'ree-f4-values-full.ts',
  },
  {
    name: 'ree-f4-characters',
    file: 'ree-f4-characters-full.ts',
  },
  {
    name: 'ree-f4-icc',
    file: 'ree-f4-icc-full.ts',
  },
  {
    name: 'ree-f4-green',
    file: 'ree-f4-green-full.ts',
  },
  {
    name: 'ree-f4-classes',
    file: 'ree-f4-classes-full.ts',
  },
  {
    name: 'f4-bad-values',
    file: 'f4-bad-values-full.ts',
  },
  {
    name: 'f4-unipotent',
    file: 'f4-unipotent-full.ts',
  },
  {
    name: 'f4-bad-class-metadata',
    file: 'f4-bad-class-metadata-full.ts',
  },
  {
    name: 'f4-bad-green-icc',
    file: 'f4-bad-green-icc-full.ts',
  },
  {
    name: 'f4-green-icc',
    file: 'f4-green-icc-full.ts',
  },
  {
    name: 'f4-class-metadata',
    file: 'f4-class-metadata-full.ts',
  },
  {
    name: 'spin-d-class-metadata',
    file: 'spin-d-class-metadata-full.ts',
  },
  {
    name: 'spin-b-class-metadata',
    file: 'spin-b-class-metadata-full.ts',
  },
  {
    name: 'unitary-class-metadata',
    file: 'unitary-class-metadata-full.ts',
  },
  {
    name: 'a-class-metadata',
    file: 'a-class-metadata-full.ts',
  },
  {
    name: 'icc-half-spin-twisted',
    file: 'icc-half-spin-twisted-full.ts',
  },
  {
    name: 'icc-triality',
    file: 'icc-triality-full.ts',
  },
  {
    name: 'icc-twisted-d',
    file: 'icc-twisted-d-full.ts',
  },
  {
    name: 'icc-d',
    file: 'icc-d-full.ts',
  },
  {
    name: 'icc-bc',
    file: 'icc-bc-full.ts',
  },
  {
    name: 'icc-unitary',
    file: 'icc-unitary-full.ts',
  },
  {
    name: 'icc-split-a-center',
    file: 'icc-split-a-center-full.ts',
  },
  {
    name: 'icc-a',
    file: 'icc-a-full.ts',
  },
  {
    name: 'triality-characters',
    file: 'triality-characters-full.ts',
  },
  {
    name: 'twisted-d-characters',
    file: 'twisted-d-characters-full.ts',
  },
  {
    name: 'd-characters',
    file: 'd-characters-full.ts',
  },
  {
    name: 'bc-characters',
    file: 'bc-characters-full.ts',
  },
  {
    name: 'unitary-characters',
    file: 'unitary-characters-full.ts',
  },
  {
    name: 'split-a-center-values',
    file: 'split-a-center-values-full.ts',
  },
  {
    name: 'gspin-values',
    file: 'gspin-values-full.ts',
  },
  {
    name: 'spin-torus-values',
    file: 'spin-torus-values-full.ts',
  },
  {
    name: 'elliptic-comparison',
    file: 'elliptic-comparison-full.ts',
  },
  {
    name: 'split-so',
    file: 'split-so-full.ts',
  },
  {
    name: 'even-twisted-d-higher',
    file: 'even-twisted-d-higher-full.ts',
  },
  {
    name: 'even-twisted-d-rank-eight',
    file: 'even-twisted-d-rank-eight-full.ts',
  },
  {
    name: 'half-spin',
    file: 'half-spin-full.ts',
  },
  {
    name: 'spin-b',
    file: 'spin-b-full.ts',
  },
  {
    name: 'spin-d',
    file: 'spin-d-full.ts',
  },
  {
    name: 'triality',
    file: 'triality-full.ts',
  },
  {
    name: 'twisted-d',
    file: 'twisted-d-full.ts',
  },
  {
    name: 'even-twisted-d',
    file: 'even-twisted-d-full.ts',
  },
  {
    name: 'split-d-eight-p2',
    file: 'split-d-eight-p2-full.ts',
  },
  {
    name: 'classical-p2',
    file: 'classical-p2-full.ts',
  },
  {
    name: 'unitary',
    file: 'unitary-full.ts',
  },
  {
    name: 'rank-one',
    file: 'rank-one-full.ts',
  },
  {
    name: 'symplectic',
    file: 'symplectic-full.ts',
  },
  {
    name: 'spin-descent',
    file: 'spin-descent-full.ts',
  },
  {
    name: 'unipotent-characters',
    file: 'unipotent-characters-full.ts',
  },
  {
    name: 'spin-metadata',
    file: 'spin-metadata-full.ts',
  },
  {
    name: 'classes',
    file: 'classes-full.ts',
  },
  {
    name: 'classical-metadata',
    file: 'classical-metadata-full.ts',
  },
  {
    name: 'orthogonal-metadata',
    file: 'orthogonal-metadata-full.ts',
  },
  {
    name: 'classical-bc',
    file: 'classical-bc-full.ts',
  },
  {
    name: 'classical-bc-higher',
    file: 'classical-bc-higher-full.ts',
  },
  {
    name: 'classical-d',
    file: 'classical-d-full.ts',
  },
  {
    name: 'type-a',
    file: 'type-a-full.ts',
  },
  {
    name: 'type-a-higher',
    file: 'type-a-higher-full.ts',
  },
  {
    name: 'g2-good',
    file: 'g2-good-full.ts',
  },
  {
    name: 'g2-characteristic2',
    file: 'g2-characteristic2-full.ts',
  },
  {
    name: 'g2-characteristic3',
    file: 'g2-characteristic3-full.ts',
  },
]);
