// Generated from committed exact oracle structures; regenerate with scripts/generate-fixture-types.ts.
// Numeric coefficients remain in the oracle JSON files with their recorded MIT provenance.
import type { JsonSchema } from './JsonSchema.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
const schema0: JsonSchema = { kind: 'number' };
const schema1: JsonSchema = { kind: 'array', element: schema0 };
const schema2: JsonSchema = { kind: 'array', element: schema1 };
const schema3: JsonSchema = { kind: 'string' };
const schema4: JsonSchema = { kind: 'tuple', elements: [schema0, schema3, schema3] };
const schema5: JsonSchema = { kind: 'array', element: schema4 };
const schema6: JsonSchema = { kind: 'array', element: schema5 };
const schema7: JsonSchema = { kind: 'array', element: schema3 };
const schema8: JsonSchema = { kind: 'boolean' };
const schema9: JsonSchema = { kind: 'literal', value: 'spin' };
const schema10: JsonSchema = { kind: 'literal', value: 'sp' };
const schema11: JsonSchema = { kind: 'literal', value: 'psp' };
const schema12: JsonSchema = { kind: 'literal', value: 'csp' };
const schema13: JsonSchema = {
  kind: 'union',
  alternatives: [schema9, schema10, schema11, schema12],
};
const schema14: JsonSchema = { kind: 'array', element: schema7 };
const schema15: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema14 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema16: JsonSchema = { kind: 'array', element: schema15 };
const schema17: JsonSchema = { kind: 'array', element: schema6 };
const schema18: JsonSchema = { kind: 'tuple', elements: [schema0, schema0] };
const schema19: JsonSchema = { kind: 'array', element: schema18 };
const schema20: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema0 },
    order: { optional: false, schema: schema0 },
  },
};
const schema21: JsonSchema = { kind: 'array', element: schema20 };
const schema22: JsonSchema = { kind: 'null' };
const schema23: JsonSchema = { kind: 'union', alternatives: [schema0, schema22] };
const schema24: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrame: { optional: false, schema: schema1 },
  },
};
const schema25: JsonSchema = { kind: 'array', element: schema24 };
const schema26: JsonSchema = {
  kind: 'record',
  fields: {
    centralizerOrders: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    groupOrder: { optional: false, schema: schema3 },
  },
};
const schema27: JsonSchema = { kind: 'array', element: schema26 };
const schema28: JsonSchema = { kind: 'literal', value: 'spin-torus' };
const schema29: JsonSchema = { kind: 'literal', value: 'spin-torus-identity' };
const schema30: JsonSchema = { kind: 'literal', value: 'spin-torus-inverse' };
const schema31: JsonSchema = { kind: 'literal', value: 'spin-torus-shear' };
const schema32: JsonSchema = { kind: 'literal', value: 'sp-identity' };
const schema33: JsonSchema = { kind: 'literal', value: 'psp-identity' };
const schema34: JsonSchema = { kind: 'literal', value: 'csp-identity' };
const schema35: JsonSchema = { kind: 'literal', value: 'csp-inverse' };
const schema36: JsonSchema = {
  kind: 'union',
  alternatives: [schema28, schema29, schema30, schema31, schema32, schema33, schema34, schema35],
};
const schema37: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    closureCovers: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    coset: { optional: false, schema: schema8 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema13 },
    fieldBranch: { optional: false, schema: schema0 },
    geometricClasses: { optional: false, schema: schema16 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    series: { optional: false, schema: schema25 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema27 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    variant: { optional: false, schema: schema36 },
  },
};
const schema38: JsonSchema = { kind: 'array', element: schema37 };
const schema39: JsonSchema = { kind: 'literal', value: 'chevie-exact-half-laurent-v1' };
const schema40: JsonSchema = { kind: 'literal', value: 'chevie-bc-extensions-v1' };
const schema41: JsonSchema = {
  kind: 'record',
  fields: {
    file: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema42: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema3 },
    notice: { optional: false, schema: schema3 },
    patch: { optional: false, schema: schema41 },
    project: { optional: false, schema: schema3 },
    revision: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema43: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema38 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema40 },
    source: { optional: false, schema: schema42 },
  },
};
const schema44: JsonSchema = { kind: 'union', alternatives: [schema5, schema3] };
const schema45: JsonSchema = { kind: 'array', element: schema44 };
const schema46: JsonSchema = { kind: 'literal', value: 'pso' };
const schema47: JsonSchema = { kind: 'union', alternatives: [schema46, schema11] };
const schema48: JsonSchema = { kind: 'array', element: schema45 };
const schema49: JsonSchema = { kind: 'union', alternatives: [schema1, schema0] };
const schema50: JsonSchema = { kind: 'array', element: schema49 };
const schema51: JsonSchema = { kind: 'array', element: schema50 };
const schema52: JsonSchema = { kind: 'array', element: schema51 };
const schema53: JsonSchema = { kind: 'array', element: schema52 };
const schema54: JsonSchema = { kind: 'array', element: schema2 };
const schema55: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema7 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    columnNames: { optional: false, schema: schema7 },
    componentGroupOrders: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema47 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    greenRows: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    torusBipartitions: { optional: false, schema: schema53 },
    unipotent: { optional: false, schema: schema48 },
    unipotentRows: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema56: JsonSchema = { kind: 'array', element: schema55 };
const schema57: JsonSchema = { kind: 'literal', value: 'Q' };
const schema58: JsonSchema = { kind: 'literal', value: 'chevie-exact-laurent-v1' };
const schema59: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema3 },
    notice: { optional: false, schema: schema3 },
    project: { optional: false, schema: schema3 },
    revision: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema60: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema56 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema61: JsonSchema = { kind: 'union', alternatives: [schema46, schema11, schema12] };
const schema62: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema7 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    columnNames: { optional: false, schema: schema7 },
    componentGroupOrders: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema61 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    greenRows: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    torusBipartitions: { optional: false, schema: schema53 },
    unipotent: { optional: false, schema: schema48 },
    unipotentRows: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema63: JsonSchema = { kind: 'array', element: schema62 };
const schema64: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema63 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema65: JsonSchema = { kind: 'literal', value: 'sl' };
const schema66: JsonSchema = { kind: 'literal', value: 'pgl' };
const schema67: JsonSchema = { kind: 'literal', value: 'gl' };
const schema68: JsonSchema = { kind: 'literal', value: 'so' };
const schema69: JsonSchema = { kind: 'literal', value: 'gpin' };
const schema70: JsonSchema = { kind: 'literal', value: 'cso' };
const schema71: JsonSchema = { kind: 'literal', value: 'halfspin' };
const schema72: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema10,
    schema11,
    schema12,
    schema65,
    schema66,
    schema67,
    schema46,
    schema68,
    schema9,
    schema69,
    schema70,
    schema71,
  ],
};
const schema73: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema74: JsonSchema = { kind: 'array', element: schema73 };
const schema75: JsonSchema = { kind: 'union', alternatives: [schema22, schema0] };
const schema76: JsonSchema = { kind: 'array', element: schema75 };
const schema77: JsonSchema = { kind: 'union', alternatives: [schema0, schema1] };
const schema78: JsonSchema = { kind: 'array', element: schema77 };
const schema79: JsonSchema = { kind: 'array', element: schema78 };
const schema80: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema14 },
    unipotent: { optional: false, schema: schema14 },
  },
};
const schema81: JsonSchema = { kind: 'array', element: schema80 };
const schema82: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema1 },
    defect: { optional: false, schema: schema75 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema1 },
  },
};
const schema83: JsonSchema = { kind: 'array', element: schema82 };
const schema84: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema72 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowDegeneracies: { optional: false, schema: schema76 },
    rowParameters: { optional: false, schema: schema79 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema81 },
    springerSeries: { optional: false, schema: schema83 },
    symbolDegeneracies: { optional: false, schema: schema76 },
    type: { optional: false, schema: schema3 },
    unipotent: { optional: false, schema: schema17 },
    unipotentPartitions: { optional: false, schema: schema2 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema85: JsonSchema = { kind: 'array', element: schema84 };
const schema86: JsonSchema = { kind: 'literal', value: 'D' };
const schema87: JsonSchema = {
  kind: 'record',
  fields: {
    actual: { optional: false, schema: schema3 },
    api: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema0 },
    difference: { optional: false, schema: schema3 },
    expected: { optional: false, schema: schema3 },
    family: { optional: false, schema: schema86 },
    fieldSize: { optional: false, schema: schema3 },
    observedEntry: { optional: false, schema: schema3 },
    observedForm: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    reason: { optional: false, schema: schema3 },
    sourceScalarType: { optional: false, schema: schema3 },
  },
};
const schema88: JsonSchema = { kind: 'array', element: schema87 };
const schema89: JsonSchema = { kind: 'literal', value: 'chevie-classical-p2-values-v1' };
const schema90: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema85 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    oracleLimitations: { optional: false, schema: schema88 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema89 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema91: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: true, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema92: JsonSchema = { kind: 'array', element: schema91 };
const schema93: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema69,
    schema10,
    schema11,
    schema12,
    schema70,
    schema71,
  ],
};
const schema94: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema95: JsonSchema = { kind: 'array', element: schema94 };
const schema96: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema92 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema93 },
    fieldSize: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema97: JsonSchema = { kind: 'array', element: schema96 };
const schema98: JsonSchema = { kind: 'literal', value: 'chevie-classical-class-metadata-v1' };
const schema99: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema97 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema98 },
    source: { optional: false, schema: schema59 },
  },
};
const schema100: JsonSchema = {
  kind: 'union',
  alternatives: [schema46, schema68, schema9, schema70, schema69, schema71],
};
const schema101: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema1 },
    defect: { optional: false, schema: schema0 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema1 },
  },
};
const schema102: JsonSchema = { kind: 'array', element: schema101 };
const schema103: JsonSchema = { kind: 'array', element: schema23 };
const schema104: JsonSchema = { kind: 'never' };
const schema105: JsonSchema = { kind: 'array', element: schema104 };
const schema106: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema100 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowDegeneracies: { optional: false, schema: schema76 },
    rowParameters: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema81 },
    springerSeries: { optional: false, schema: schema102 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    type: { optional: false, schema: schema3 },
    unipotent: { optional: false, schema: schema17 },
    unipotentPartitions: { optional: false, schema: schema105 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema107: JsonSchema = { kind: 'array', element: schema106 };
const schema108: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema46 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema109: JsonSchema = { kind: 'array', element: schema108 };
const schema110: JsonSchema = {
  kind: 'record',
  fields: {
    column: { optional: false, schema: schema0 },
    difference: { optional: false, schema: schema3 },
    dimension: { optional: false, schema: schema0 },
    expected: { optional: false, schema: schema3 },
    family: { optional: false, schema: schema100 },
    fieldSize: { optional: false, schema: schema3 },
    iccBlocks: { optional: false, schema: schema0 },
    legacy: { optional: false, schema: schema3 },
    legacyReproduction: { optional: false, schema: schema3 },
    legacyScalarType: { optional: false, schema: schema3 },
    patched: { optional: false, schema: schema3 },
    patchedScalarType: { optional: false, schema: schema3 },
    reflectionDegrees: { optional: false, schema: schema1 },
    row: { optional: false, schema: schema0 },
  },
};
const schema111: JsonSchema = { kind: 'array', element: schema110 };
const schema112: JsonSchema = { kind: 'literal', value: 'chevie-split-d-eight-p2-v1' };
const schema113: JsonSchema = {
  kind: 'record',
  fields: {
    file: { optional: false, schema: schema3 },
    patchedSourceSha256: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema114: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema3 },
    notice: { optional: false, schema: schema3 },
    patch: { optional: false, schema: schema113 },
    project: { optional: false, schema: schema3 },
    revision: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema115: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema107 },
    coefficientBasis: { optional: false, schema: schema7 },
    controls: { optional: false, schema: schema109 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    regressions: { optional: false, schema: schema111 },
    schema: { optional: false, schema: schema112 },
    source: { optional: false, schema: schema114 },
    status: { optional: false, schema: schema3 },
  },
};
const schema116: JsonSchema = { kind: 'union', alternatives: [schema46, schema70] };
const schema117: JsonSchema = {
  kind: 'record',
  fields: {
    defect: { optional: false, schema: schema0 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema118: JsonSchema = { kind: 'array', element: schema117 };
const schema119: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema7 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    columnNames: { optional: false, schema: schema7 },
    componentGroupOrders: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema116 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    greenRows: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema118 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    torusBipartitions: { optional: false, schema: schema54 },
    torusDegeneracies: { optional: false, schema: schema76 },
    unipotent: { optional: false, schema: schema48 },
    unipotentRows: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema120: JsonSchema = { kind: 'array', element: schema119 };
const schema121: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema120 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema122: JsonSchema = { kind: 'union', alternatives: [schema10, schema11, schema12] };
const schema123: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema124: JsonSchema = { kind: 'array', element: schema123 };
const schema125: JsonSchema = {
  kind: 'record',
  fields: {
    a: { optional: false, schema: schema3 },
    b: { optional: false, schema: schema3 },
    radicand: { optional: false, schema: schema3 },
  },
};
const schema126: JsonSchema = { kind: 'array', element: schema125 };
const schema127: JsonSchema = { kind: 'array', element: schema126 };
const schema128: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema127 },
    unipotent: { optional: false, schema: schema127 },
  },
};
const schema129: JsonSchema = { kind: 'array', element: schema128 };
const schema130: JsonSchema = {
  kind: 'record',
  fields: {
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema131: JsonSchema = { kind: 'array', element: schema130 };
const schema132: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema122 },
    geometricClasses: { optional: false, schema: schema124 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema129 },
    springerSeries: { optional: false, schema: schema131 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema133: JsonSchema = { kind: 'array', element: schema132 };
const schema134: JsonSchema = { kind: 'literal', value: 'chevie-symplectic-values-v1' };
const schema135: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema133 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema134 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema136: JsonSchema = {
  kind: 'record',
  fields: {
    expandedWord: { optional: false, schema: schema1 },
    foldedWord: { optional: false, schema: schema1 },
    heckeClass: { optional: false, schema: schema0 },
    negative: { optional: false, schema: schema105 },
    positive: { optional: false, schema: schema5 },
    rationalClass: { optional: false, schema: schema0 },
  },
};
const schema137: JsonSchema = { kind: 'literal', value: 'pso-' };
const schema138: JsonSchema = { kind: 'literal', value: 'so-' };
const schema139: JsonSchema = { kind: 'literal', value: 'spin-' };
const schema140: JsonSchema = { kind: 'literal', value: 'cso-' };
const schema141: JsonSchema = { kind: 'literal', value: 'gpin-' };
const schema142: JsonSchema = {
  kind: 'union',
  alternatives: [schema137, schema138, schema139, schema140, schema141],
};
const schema143: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema142 },
    frobenius: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema144: JsonSchema = { kind: 'array', element: schema143 };
const schema145: JsonSchema = {
  kind: 'record',
  fields: {
    heckeClass: { optional: false, schema: schema0 },
    mask: { optional: false, schema: schema0 },
    polynomial: { optional: false, schema: schema5 },
    rationalClass: { optional: false, schema: schema0 },
    shiftedPolynomial: { optional: false, schema: schema5 },
    signs: { optional: false, schema: schema1 },
  },
};
const schema146: JsonSchema = { kind: 'array', element: schema145 };
const schema147: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRegularCell: { optional: false, schema: schema136 },
    characteristic: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    controls: { optional: false, schema: schema144 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema137 },
    freeCoefficients: { optional: false, schema: schema14 },
    harishChandraCharacterNumbers: { optional: false, schema: schema1 },
    heckeCharacterParameters: { optional: false, schema: schema54 },
    heckeCharacters: { optional: false, schema: schema17 },
    heckeParameters: { optional: false, schema: schema1 },
    heckeWords: { optional: false, schema: schema2 },
    localNonuniform: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUniformUnipotent: { optional: false, schema: schema17 },
    localUnipotent: { optional: false, schema: schema17 },
    negativeWitnesses: { optional: false, schema: schema146 },
    nonuniform: { optional: false, schema: schema17 },
    nonuniformAlmostSymbols: { optional: false, schema: schema54 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    nonuniformNames: { optional: false, schema: schema7 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeCharacters: { optional: false, schema: schema14 },
    sourceErrors: { optional: false, schema: schema7 },
    uniformUnipotent: { optional: false, schema: schema17 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema148: JsonSchema = { kind: 'array', element: schema147 };
const schema149: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema127 },
    unipotentError: { optional: false, schema: schema3 },
  },
};
const schema150: JsonSchema = { kind: 'array', element: schema149 };
const schema151: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema1 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema1 },
  },
};
const schema152: JsonSchema = { kind: 'array', element: schema151 };
const schema153: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema137 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema150 },
    springerSeries: { optional: false, schema: schema152 },
    unipotentErrors: { optional: false, schema: schema7 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema154: JsonSchema = { kind: 'array', element: schema153 };
const schema155: JsonSchema = {
  kind: 'record',
  fields: {
    result: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema156: JsonSchema = { kind: 'array', element: schema155 };
const schema157: JsonSchema = { kind: 'literal', value: 'chevie-even-twisted-d-higher-v1' };
const schema158: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema2 },
    almostSymbols: { optional: false, schema: schema54 },
    fourier: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    symbols: { optional: false, schema: schema54 },
    weylCharacterParameters: { optional: false, schema: schema54 },
    weylCharacters: { optional: false, schema: schema14 },
    weylClassParameters: { optional: false, schema: schema54 },
    weylClassSizes: { optional: false, schema: schema7 },
  },
};
const schema159: JsonSchema = { kind: 'array', element: schema158 };
const schema160: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema148 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    greenInputs: { optional: false, schema: schema154 },
    greenSource: { optional: false, schema: schema59 },
    mathematicalSources: { optional: false, schema: schema156 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema157 },
    status: { optional: false, schema: schema3 },
    symbolInputs: { optional: false, schema: schema159 },
  },
};
const schema161: JsonSchema = { kind: 'literal', value: 'chevie-affine-sign-chain-v1' };
const schema162: JsonSchema = { kind: 'literal', value: -1 };
const schema163: JsonSchema = { kind: 'literal', value: 1 };
const schema164: JsonSchema = { kind: 'union', alternatives: [schema162, schema163] };
const schema165: JsonSchema = {
  kind: 'record',
  fields: {
    index: { optional: false, schema: schema0 },
    orientation: { optional: false, schema: schema164 },
    shiftedBound: { optional: false, schema: schema5 },
    tracePair: { optional: false, schema: schema0 },
  },
};
const schema166: JsonSchema = { kind: 'array', element: schema165 };
const schema167: JsonSchema = {
  kind: 'record',
  fields: {
    columns: { optional: false, schema: schema1 },
    heckeClass: { optional: false, schema: schema0 },
  },
};
const schema168: JsonSchema = { kind: 'array', element: schema167 };
const schema169: JsonSchema = {
  kind: 'record',
  fields: {
    anchor: { optional: false, schema: schema0 },
    kind: { optional: false, schema: schema161 },
    steps: { optional: false, schema: schema166 },
    tracePairs: { optional: false, schema: schema168 },
    width: { optional: false, schema: schema0 },
  },
};
const schema170: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRegularCell: { optional: false, schema: schema136 },
    characteristic: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    comparisonCertificate: { optional: false, schema: schema169 },
    controls: { optional: false, schema: schema144 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema137 },
    freeCoefficients: { optional: false, schema: schema14 },
    harishChandraCharacterNumbers: { optional: false, schema: schema1 },
    heckeCharacterParameters: { optional: false, schema: schema54 },
    heckeCharacters: { optional: false, schema: schema17 },
    heckeParameters: { optional: false, schema: schema1 },
    heckeWords: { optional: false, schema: schema2 },
    localNonuniform: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUniformUnipotent: { optional: false, schema: schema17 },
    localUnipotent: { optional: false, schema: schema17 },
    nonuniform: { optional: false, schema: schema17 },
    nonuniformAlmostSymbols: { optional: false, schema: schema54 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    nonuniformNames: { optional: false, schema: schema7 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeCharacters: { optional: false, schema: schema14 },
    sourceErrors: { optional: false, schema: schema7 },
    uniformUnipotent: { optional: false, schema: schema17 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema171: JsonSchema = { kind: 'array', element: schema170 };
const schema172: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema171 },
    certificateRelation: { optional: false, schema: schema3 },
    certificateVariable: { optional: false, schema: schema3 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    greenInputs: { optional: false, schema: schema154 },
    greenSource: { optional: false, schema: schema59 },
    mathematicalSources: { optional: false, schema: schema156 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema157 },
    status: { optional: false, schema: schema3 },
    symbolInputs: { optional: false, schema: schema105 },
  },
};
const schema173: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    controls: { optional: false, schema: schema144 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema137 },
    localNonuniform: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    nonuniform: { optional: false, schema: schema17 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformNames: { optional: false, schema: schema7 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema174: JsonSchema = { kind: 'array', element: schema173 };
const schema175: JsonSchema = {
  kind: 'record',
  fields: {
    authors: { optional: false, schema: schema3 },
    result: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema176: JsonSchema = { kind: 'array', element: schema175 };
const schema177: JsonSchema = { kind: 'literal', value: 'chevie-even-twisted-d-reconstruction-v1' };
const schema178: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema174 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    greenSource: { optional: false, schema: schema59 },
    mathematicalSources: { optional: false, schema: schema176 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema177 },
    status: { optional: false, schema: schema3 },
  },
};
const schema179: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupCenterInvariantFactors: { optional: false, schema: schema1 },
    componentGroupInvariantFactors: { optional: true, schema: schema1 },
    componentGroupIsAbelian: { optional: false, schema: schema8 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema180: JsonSchema = { kind: 'array', element: schema179 };
const schema181: JsonSchema = { kind: 'array', element: schema14 };
const schema182: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema181 },
    classSizes: { optional: false, schema: schema1 },
    elementOrderCounts: { optional: false, schema: schema2 },
    generatorPowers: { optional: true, schema: schema1 },
    identityClass: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema183: JsonSchema = { kind: 'array', element: schema182 };
const schema184: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema105 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema185: JsonSchema = { kind: 'array', element: schema184 };
const schema186: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema185 },
  },
};
const schema187: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    metadata: { optional: false, schema: schema186 },
  },
};
const schema188: JsonSchema = { kind: 'array', element: schema187 };
const schema189: JsonSchema = { kind: 'union', alternatives: [schema1, schema22] };
const schema190: JsonSchema = { kind: 'array', element: schema189 };
const schema191: JsonSchema = {
  kind: 'record',
  fields: {
    carter: { optional: false, schema: schema3 },
    degree: { optional: false, schema: schema0 },
    kondo: { optional: false, schema: schema3 },
    simpleReflectionTraces: { optional: false, schema: schema7 },
  },
};
const schema192: JsonSchema = { kind: 'array', element: schema191 };
const schema193: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema180 },
    coefficientModulus: { optional: false, schema: schema7 },
    coefficientOrder: { optional: false, schema: schema0 },
    components: { optional: false, schema: schema183 },
    fields: { optional: false, schema: schema188 },
    frame: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema186 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceClassNames: { optional: false, schema: schema7 },
    weightedDynkin: { optional: false, schema: schema190 },
    weylCharacters: { optional: false, schema: schema192 },
  },
};
const schema194: JsonSchema = { kind: 'array', element: schema193 };
const schema195: JsonSchema = {
  kind: 'record',
  fields: {
    check: { optional: false, schema: schema3 },
    title: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema196: JsonSchema = { kind: 'array', element: schema195 };
const schema197: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-class-metadata-v1' };
const schema198: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema194 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    independentReferences: { optional: false, schema: schema196 },
    schema: { optional: false, schema: schema197 },
    source: { optional: false, schema: schema59 },
  },
};
const schema199: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema181 },
    classSizes: { optional: false, schema: schema1 },
    identityClass: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema200: JsonSchema = { kind: 'array', element: schema199 };
const schema201: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema14 },
    fieldSize: { optional: false, schema: schema0 },
    omega: { optional: false, schema: schema14 },
    scalar: { optional: false, schema: schema14 },
  },
};
const schema202: JsonSchema = { kind: 'array', element: schema201 };
const schema203: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema105 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema202 },
  },
};
const schema204: JsonSchema = { kind: 'array', element: schema203 };
const schema205: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema181 },
  },
};
const schema206: JsonSchema = { kind: 'array', element: schema205 };
const schema207: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema180 },
    coefficientModulus: { optional: false, schema: schema7 },
    coefficientOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema200 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema17 },
    icc: { optional: false, schema: schema204 },
    localGreen: { optional: false, schema: schema17 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema206 },
    springerSeries: { optional: false, schema: schema185 },
  },
};
const schema208: JsonSchema = { kind: 'array', element: schema207 };
const schema209: JsonSchema = { kind: 'literal', value: 'chevie-exact-cyclotomic-laurent-v1' };
const schema210: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-green-icc-v1' };
const schema211: JsonSchema = {
  kind: 'record',
  fields: {
    path: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
    uclSha256: { optional: false, schema: schema3 },
  },
};
const schema212: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema208 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema209 },
    schema: { optional: false, schema: schema210 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema211 },
  },
};
const schema213: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    localUnipotent: { optional: false, schema: schema181 },
    unipotent: { optional: false, schema: schema181 },
  },
};
const schema214: JsonSchema = { kind: 'array', element: schema213 };
const schema215: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema180 },
    coefficientModulus: { optional: false, schema: schema7 },
    coefficientOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema200 },
    frame: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    regularComponentColumns: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema214 },
    springerAlmostCharacterRows: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema185 },
    unipotent: { optional: false, schema: schema17 },
  },
};
const schema216: JsonSchema = { kind: 'array', element: schema215 };
const schema217: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-unipotent-values-v1' };
const schema218: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema216 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema209 },
    schema: { optional: false, schema: schema217 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema211 },
  },
};
const schema219: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema14 },
    classSizes: { optional: false, schema: schema1 },
    identityClass: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema220: JsonSchema = { kind: 'array', element: schema219 };
const schema221: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema105 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema222: JsonSchema = { kind: 'tuple', elements: [schema184, schema221] };
const schema223: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema222 },
  },
};
const schema224: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    metadata: { optional: false, schema: schema223 },
  },
};
const schema225: JsonSchema = { kind: 'array', element: schema224 };
const schema226: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema180 },
    components: { optional: false, schema: schema220 },
    fields: { optional: false, schema: schema225 },
    frame: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema223 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceClassNames: { optional: false, schema: schema7 },
    weightedDynkin: { optional: false, schema: schema2 },
    weylCharacters: { optional: false, schema: schema192 },
  },
};
const schema227: JsonSchema = { kind: 'array', element: schema226 };
const schema228: JsonSchema = { kind: 'literal', value: 'chevie-f4-class-metadata-v1' };
const schema229: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema227 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema228 },
    source: { optional: false, schema: schema59 },
  },
};
const schema230: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema105 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema202 },
  },
};
const schema231: JsonSchema = { kind: 'tuple', elements: [schema203, schema230] };
const schema232: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema14 },
  },
};
const schema233: JsonSchema = { kind: 'array', element: schema232 };
const schema234: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema180 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema220 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema17 },
    icc: { optional: false, schema: schema231 },
    localGreen: { optional: false, schema: schema17 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema233 },
    springerSeries: { optional: false, schema: schema222 },
  },
};
const schema235: JsonSchema = { kind: 'array', element: schema234 };
const schema236: JsonSchema = { kind: 'literal', value: 'chevie-f4-green-icc-v1' };
const schema237: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema14 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    determinantIndex: { optional: false, schema: schema0 },
    fakeDegrees: { optional: false, schema: schema6 },
    kondoNames: { optional: false, schema: schema7 },
    order: { optional: false, schema: schema3 },
  },
};
const schema238: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema235 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema236 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema211 },
    weyl: { optional: false, schema: schema237 },
  },
};
const schema239: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema240: JsonSchema = { kind: 'array', element: schema239 };
const schema241: JsonSchema = { kind: 'literal', value: 'harishChandra' };
const schema242: JsonSchema = {
  kind: 'record',
  fields: {
    cuspidalName: { optional: false, schema: schema3 },
    kind: { optional: false, schema: schema241 },
    relativeParameter: { optional: false, schema: schema1 },
  },
};
const schema243: JsonSchema = { kind: 'literal', value: 'harishChandraBipartition' };
const schema244: JsonSchema = {
  kind: 'record',
  fields: {
    cuspidalName: { optional: false, schema: schema3 },
    kind: { optional: false, schema: schema243 },
    relativeParameter: { optional: false, schema: schema2 },
  },
};
const schema245: JsonSchema = { kind: 'union', alternatives: [schema242, schema244] };
const schema246: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema245 },
  },
};
const schema247: JsonSchema = { kind: 'array', element: schema246 };
const schema248: JsonSchema = {
  kind: 'record',
  fields: {
    degrees: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
  },
};
const schema249: JsonSchema = { kind: 'array', element: schema248 };
const schema250: JsonSchema = {
  kind: 'record',
  fields: { a: { optional: false, schema: schema3 }, b: { optional: false, schema: schema3 } },
};
const schema251: JsonSchema = { kind: 'array', element: schema250 };
const schema252: JsonSchema = { kind: 'array', element: schema251 };
const schema253: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cospecialCharacter: { optional: false, schema: schema0 },
    fourier: { optional: false, schema: schema252 },
    labels: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    specialCharacter: { optional: false, schema: schema0 },
  },
};
const schema254: JsonSchema = { kind: 'array', element: schema253 };
const schema255: JsonSchema = { kind: 'literal', value: 'F4' };
const schema256: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema257: JsonSchema = { kind: 'array', element: schema256 };
const schema258: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema240 },
    canonicalRoots: { optional: false, schema: schema1 },
    characters: { optional: false, schema: schema247 },
    degreeSpecializations: { optional: false, schema: schema249 },
    families: { optional: false, schema: schema254 },
    family: { optional: false, schema: schema255 },
    frame: { optional: false, schema: schema3 },
    harishChandraSeries: { optional: false, schema: schema257 },
    parameters: { optional: false, schema: schema105 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema259: JsonSchema = { kind: 'array', element: schema258 };
const schema260: JsonSchema = { kind: 'literal', value: 'chevie-f4-unipotent-v1' };
const schema261: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    localUnipotent: { optional: false, schema: schema14 },
    unipotent: { optional: false, schema: schema14 },
  },
};
const schema262: JsonSchema = { kind: 'array', element: schema261 };
const schema263: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema180 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema220 },
    frame: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema262 },
    springerAlmostCharacterRows: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema222 },
    unipotent: { optional: false, schema: schema17 },
  },
};
const schema264: JsonSchema = { kind: 'array', element: schema263 };
const schema265: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema259 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema260 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema211 },
    status: { optional: false, schema: schema3 },
    values: { optional: false, schema: schema264 },
  },
};
const schema266: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
  },
};
const schema267: JsonSchema = { kind: 'array', element: schema266 };
const schema268: JsonSchema = { kind: 'literal', value: 2 };
const schema269: JsonSchema = { kind: 'union', alternatives: [schema163, schema268] };
const schema270: JsonSchema = {
  kind: 'record',
  fields: {
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema271: JsonSchema = { kind: 'array', element: schema270 };
const schema272: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema45 },
    classes: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    fourierRows: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema267 },
    green: { optional: false, schema: schema48 },
    normalization: { optional: false, schema: schema3 },
    qMod3: { optional: false, schema: schema269 },
    springerSeries: { optional: false, schema: schema271 },
    unipotent: { optional: false, schema: schema48 },
    weylClassNames: { optional: false, schema: schema7 },
  },
};
const schema273: JsonSchema = { kind: 'array', element: schema272 };
const schema274: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema273 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema275: JsonSchema = { kind: 'union', alternatives: [schema5, schema250] };
const schema276: JsonSchema = { kind: 'array', element: schema275 };
const schema277: JsonSchema = { kind: 'array', element: schema276 };
const schema278: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema276 },
    classes: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    geometricClasses: { optional: false, schema: schema267 },
    green: { optional: false, schema: schema277 },
    relation: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema271 },
    unipotent: { optional: false, schema: schema277 },
  },
};
const schema279: JsonSchema = { kind: 'array', element: schema278 };
const schema280: JsonSchema = { kind: 'literal', value: 'Q(zeta3)' };
const schema281: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema279 },
    coefficientDomain: { optional: false, schema: schema280 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema282: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema45 },
    classes: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    geometricClasses: { optional: false, schema: schema267 },
    green: { optional: false, schema: schema48 },
    normalization: { optional: false, schema: schema3 },
    qMod3: { optional: false, schema: schema269 },
    unipotent: { optional: false, schema: schema48 },
    weylClassNames: { optional: false, schema: schema7 },
  },
};
const schema283: JsonSchema = { kind: 'array', element: schema282 };
const schema284: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema283 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema285: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    componentOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema286: JsonSchema = { kind: 'array', element: schema285 };
const schema287: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    groupOrder: { optional: false, schema: schema3 },
    regularCentralizers: { optional: false, schema: schema7 },
  },
};
const schema288: JsonSchema = { kind: 'array', element: schema287 };
const schema289: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema286 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    invertCenter: { optional: false, schema: schema8 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: true, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema288 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    twisted: { optional: false, schema: schema8 },
    unipotent: { optional: true, schema: schema17 },
    unipotentErrors: { optional: true, schema: schema7 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema290: JsonSchema = { kind: 'array', element: schema289 };
const schema291: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema3 },
    invertedCase: { optional: false, schema: schema0 },
    invertedRegularCentralizers: { optional: false, schema: schema7 },
    splitCase: { optional: false, schema: schema0 },
    splitRegularCentralizers: { optional: false, schema: schema7 },
  },
};
const schema292: JsonSchema = { kind: 'literal', value: 'chevie-gspin-values-v1' };
const schema293: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema290 },
    centralInversionControl: { optional: false, schema: schema291 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema292 },
    source: { optional: false, schema: schema42 },
  },
};
const schema294: JsonSchema = {
  kind: 'record',
  fields: {
    corootCoordinates: { optional: false, schema: schema7 },
    phase: { optional: false, schema: schema0 },
    weightLatticeImage: { optional: false, schema: schema2 },
    word: { optional: false, schema: schema1 },
  },
};
const schema295: JsonSchema = { kind: 'tuple', elements: [schema0, schema7] };
const schema296: JsonSchema = { kind: 'array', element: schema295 };
const schema297: JsonSchema = { kind: 'array', element: schema296 };
const schema298: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema181 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentOrder: { optional: false, schema: schema0 },
    covered: { optional: false, schema: schema8 },
    dimBu: { optional: false, schema: schema0 },
    dynkin: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    retainedClasses: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema299: JsonSchema = { kind: 'array', element: schema298 };
const schema300: JsonSchema = { kind: 'array', element: schema297 };
const schema301: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    classes: { optional: false, schema: schema8 },
    error: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema302: JsonSchema = { kind: 'array', element: schema301 };
const schema303: JsonSchema = { kind: 'literal', value: 0 };
const schema304: JsonSchema = { kind: 'union', alternatives: [schema303, schema163] };
const schema305: JsonSchema = {
  kind: 'record',
  fields: {
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    phase: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    sourceCentralCharacter: { optional: false, schema: schema1 },
  },
};
const schema306: JsonSchema = { kind: 'array', element: schema305 };
const schema307: JsonSchema = {
  kind: 'record',
  fields: {
    certificate: { optional: false, schema: schema3 },
    frobenius: { optional: false, schema: schema2 },
    normalizedCoroots: { optional: false, schema: schema2 },
    normalizedRoots: { optional: false, schema: schema2 },
    rootPermutation: { optional: false, schema: schema1 },
  },
};
const schema308: JsonSchema = { kind: 'union', alternatives: [schema22, schema307] };
const schema309: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    centralKernel: { optional: false, schema: schema294 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema297 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema71 },
    fieldBranch: { optional: false, schema: schema0 },
    fieldControls: { optional: false, schema: schema1 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema299 },
    green: { optional: false, schema: schema300 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema300 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema300 },
    nativeObservations: { optional: false, schema: schema302 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    orientation: { optional: false, schema: schema304 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComparison: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema306 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    transport: { optional: false, schema: schema308 },
    twisted: { optional: false, schema: schema8 },
    unipotent: { optional: false, schema: schema300 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema310: JsonSchema = { kind: 'array', element: schema309 };
const schema311: JsonSchema = {
  kind: 'record',
  fields: {
    levi: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    supports: { optional: false, schema: schema7 },
  },
};
const schema312: JsonSchema = { kind: 'array', element: schema311 };
const schema313: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema1 },
    centralKernel: { optional: false, schema: schema294 },
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema181 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema1 },
    faithfulSeries: { optional: false, schema: schema312 },
    order: { optional: false, schema: schema0 },
    orientation: { optional: false, schema: schema303 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rawElementOrders: { optional: false, schema: schema2 },
    retained: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema314: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema1 },
    centralKernel: { optional: false, schema: schema294 },
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema181 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema1 },
    faithfulSeries: { optional: false, schema: schema312 },
    order: { optional: false, schema: schema0 },
    orientation: { optional: false, schema: schema163 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rawElementOrders: { optional: false, schema: schema2 },
    retained: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema315: JsonSchema = { kind: 'tuple', elements: [schema313, schema314] };
const schema316: JsonSchema = { kind: 'literal', value: 'chevie-cyclotomic-half-laurent-v1' };
const schema317: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema0 },
    frobenius: { optional: false, schema: schema14 },
    kernelAction: { optional: false, schema: schema3 },
    oddFieldControls: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema304 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema318: JsonSchema = { kind: 'array', element: schema317 };
const schema319: JsonSchema = { kind: 'literal', value: 'chevie-half-spin-values-v1' };
const schema320: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema310 },
    coefficientBasis: { optional: false, schema: schema7 },
    componentCases: { optional: false, schema: schema315 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSource: { optional: false, schema: schema155 },
    polynomialSchema: { optional: false, schema: schema316 },
    polynomialVariable: { optional: false, schema: schema3 },
    rejectionCases: { optional: false, schema: schema318 },
    schema: { optional: false, schema: schema319 },
    source: { optional: false, schema: schema59 },
  },
};
const schema321: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parts: { optional: false, schema: schema1 },
  },
};
const schema322: JsonSchema = { kind: 'array', element: schema321 };
const schema323: JsonSchema = { kind: 'array', element: schema322 };
const schema324: JsonSchema = { kind: 'literal', value: 'slmod' };
const schema325: JsonSchema = { kind: 'literal', value: 'tgl' };
const schema326: JsonSchema = {
  kind: 'union',
  alternatives: [schema67, schema65, schema66, schema324, schema325],
};
const schema327: JsonSchema = { kind: 'union', alternatives: [schema22, schema1] };
const schema328: JsonSchema = {
  kind: 'record',
  fields: {
    blockCharacters: { optional: false, schema: schema323 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema326 },
    groupCharacters: { optional: false, schema: schema322 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativeSubgroupDegrees: { optional: false, schema: schema6 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema329: JsonSchema = { kind: 'array', element: schema328 };
const schema330: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-a-v1' };
const schema331: JsonSchema = {
  kind: 'record',
  fields: {
    path: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema332: JsonSchema = { kind: 'array', element: schema331 };
const schema333: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema329 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema330 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
  },
};
const schema334: JsonSchema = { kind: 'literal', value: 'partition' };
const schema335: JsonSchema = {
  kind: 'record',
  fields: {
    kind: { optional: false, schema: schema334 },
    parts: { optional: false, schema: schema1 },
  },
};
const schema336: JsonSchema = { kind: 'literal', value: 'symbol' };
const schema337: JsonSchema = {
  kind: 'record',
  fields: {
    kind: { optional: false, schema: schema336 },
    symbol: { optional: false, schema: schema2 },
  },
};
const schema338: JsonSchema = { kind: 'union', alternatives: [schema335, schema337] };
const schema339: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema338 },
  },
};
const schema340: JsonSchema = { kind: 'array', element: schema339 };
const schema341: JsonSchema = { kind: 'array', element: schema340 };
const schema342: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema9, schema10, schema11, schema12, schema46],
};
const schema343: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema337 },
  },
};
const schema344: JsonSchema = { kind: 'array', element: schema343 };
const schema345: JsonSchema = { kind: 'array', element: schema338 };
const schema346: JsonSchema = { kind: 'array', element: schema345 };
const schema347: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    factorCharacters: { optional: false, schema: schema341 },
    family: { optional: false, schema: schema342 },
    groupCharacters: { optional: false, schema: schema344 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviParameters: { optional: false, schema: schema346 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalAgrees: { optional: false, schema: schema0 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema327 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema348: JsonSchema = { kind: 'array', element: schema347 };
const schema349: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-bc-v1' };
const schema350: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema348 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema349 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
  },
};
const schema351: JsonSchema = { kind: 'array', element: schema335 };
const schema352: JsonSchema = { kind: 'literal', value: 'product' };
const schema353: JsonSchema = {
  kind: 'record',
  fields: {
    factors: { optional: false, schema: schema351 },
    kind: { optional: false, schema: schema352 },
  },
};
const schema354: JsonSchema = {
  kind: 'record',
  fields: {
    degeneracy: { optional: true, schema: schema304 },
    kind: { optional: false, schema: schema336 },
    symbol: { optional: false, schema: schema2 },
  },
};
const schema355: JsonSchema = { kind: 'union', alternatives: [schema335, schema353, schema354] };
const schema356: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema355 },
  },
};
const schema357: JsonSchema = { kind: 'array', element: schema356 };
const schema358: JsonSchema = { kind: 'array', element: schema357 };
const schema359: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema9, schema46, schema71, schema70, schema69],
};
const schema360: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema354 },
  },
};
const schema361: JsonSchema = { kind: 'array', element: schema360 };
const schema362: JsonSchema = { kind: 'array', element: schema355 };
const schema363: JsonSchema = { kind: 'array', element: schema362 };
const schema364: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    factorCharacters: { optional: false, schema: schema358 },
    family: { optional: false, schema: schema359 },
    forkOrientation: { optional: false, schema: schema0 },
    groupCharacters: { optional: false, schema: schema361 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviParameters: { optional: false, schema: schema363 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeChain: { optional: false, schema: schema1 },
    nativeInduction: { optional: false, schema: schema17 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativeLeviParameters: { optional: false, schema: schema363 },
    nativePrincipalAgrees: { optional: false, schema: schema0 },
    nativeSourceCharacterAction: { optional: false, schema: schema1 },
    nativeTargetCharacterOrder: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema304 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema327 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema365: JsonSchema = { kind: 'array', element: schema364 };
const schema366: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-d-v1' };
const schema367: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema365 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema366 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
  },
};
const schema368: JsonSchema = { kind: 'array', element: schema105 };
const schema369: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema335 },
  },
};
const schema370: JsonSchema = { kind: 'array', element: schema369 };
const schema371: JsonSchema = { kind: 'array', element: schema370 };
const schema372: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema1 },
    extensionDegree: { optional: false, schema: schema0 },
    size: { optional: false, schema: schema0 },
  },
};
const schema373: JsonSchema = { kind: 'array', element: schema372 };
const schema374: JsonSchema = { kind: 'literal', value: '3D4' };
const schema375: JsonSchema = { kind: 'literal', value: '3D4sc' };
const schema376: JsonSchema = { kind: 'literal', value: '3gpin8' };
const schema377: JsonSchema = { kind: 'union', alternatives: [schema374, schema375, schema376] };
const schema378: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema242 },
  },
};
const schema379: JsonSchema = { kind: 'array', element: schema378 };
const schema380: JsonSchema = { kind: 'literal', value: 'borel' };
const schema381: JsonSchema = { kind: 'array', element: schema351 };
const schema382: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema368 },
    blockSizes: { optional: false, schema: schema1 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema371 },
    factors: { optional: false, schema: schema373 },
    family: { optional: false, schema: schema377 },
    groupCharacters: { optional: false, schema: schema379 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema380 },
    leviCoroots: { optional: false, schema: schema1 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema381 },
    leviRoots: { optional: false, schema: schema1 },
    leviSimpleRoots: { optional: false, schema: schema105 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema304 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema383: JsonSchema = { kind: 'literal', value: 'central' };
const schema384: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema371 },
    factors: { optional: false, schema: schema373 },
    family: { optional: false, schema: schema377 },
    groupCharacters: { optional: false, schema: schema379 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema383 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema381 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema304 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema385: JsonSchema = { kind: 'literal', value: 'arms' };
const schema386: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema371 },
    factors: { optional: false, schema: schema373 },
    family: { optional: false, schema: schema377 },
    groupCharacters: { optional: false, schema: schema379 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema385 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema381 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema304 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema387: JsonSchema = { kind: 'array', element: schema379 };
const schema388: JsonSchema = { kind: 'literal', value: 'full' };
const schema389: JsonSchema = { kind: 'array', element: schema242 };
const schema390: JsonSchema = { kind: 'array', element: schema389 };
const schema391: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema105 },
    blockSizes: { optional: false, schema: schema105 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema387 },
    factors: { optional: false, schema: schema105 },
    family: { optional: false, schema: schema377 },
    groupCharacters: { optional: false, schema: schema379 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema388 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema390 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema304 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema392: JsonSchema = {
  kind: 'union',
  alternatives: [schema382, schema384, schema386, schema391],
};
const schema393: JsonSchema = { kind: 'array', element: schema392 };
const schema394: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-triality-v1' };
const schema395: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema393 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema394 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
  },
};
const schema396: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema338 },
  },
};
const schema397: JsonSchema = { kind: 'array', element: schema396 };
const schema398: JsonSchema = { kind: 'array', element: schema397 };
const schema399: JsonSchema = { kind: 'literal', value: 'gspin-' };
const schema400: JsonSchema = { kind: 'literal', value: 'spin-torus-' };
const schema401: JsonSchema = { kind: 'literal', value: 'halfspin-' };
const schema402: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema138,
    schema139,
    schema137,
    schema140,
    schema141,
    schema399,
    schema400,
    schema401,
  ],
};
const schema403: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema337 },
  },
};
const schema404: JsonSchema = { kind: 'array', element: schema403 };
const schema405: JsonSchema = { kind: 'literal', value: 'standard' };
const schema406: JsonSchema = { kind: 'literal', value: 'swap03' };
const schema407: JsonSchema = { kind: 'literal', value: 'swap13' };
const schema408: JsonSchema = { kind: 'literal', value: 'preserving' };
const schema409: JsonSchema = {
  kind: 'union',
  alternatives: [schema405, schema406, schema407, schema408],
};
const schema410: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    factorCharacters: { optional: false, schema: schema398 },
    family: { optional: false, schema: schema402 },
    groupCharacters: { optional: false, schema: schema404 },
    groupHCSeries: { optional: false, schema: schema257 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema346 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    modelPowers: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    oddFieldControls: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema304 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    variant: { optional: false, schema: schema409 },
  },
};
const schema411: JsonSchema = { kind: 'array', element: schema410 };
const schema412: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-twisted-d-v1' };
const schema413: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema411 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema412 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
  },
};
const schema414: JsonSchema = { kind: 'literal', value: 'gl-torus' };
const schema415: JsonSchema = { kind: 'literal', value: 'pgl-torus' };
const schema416: JsonSchema = { kind: 'literal', value: 'pgl-torus-inverse' };
const schema417: JsonSchema = { kind: 'literal', value: 'gl-shear' };
const schema418: JsonSchema = { kind: 'literal', value: 'torus' };
const schema419: JsonSchema = { kind: 'literal', value: 'torus-inverse' };
const schema420: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema67,
    schema66,
    schema325,
    schema324,
    schema414,
    schema415,
    schema416,
    schema417,
    schema418,
    schema419,
  ],
};
const schema421: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema422: JsonSchema = { kind: 'array', element: schema421 };
const schema423: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema420 },
    geometricClasses: { optional: false, schema: schema422 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    parameters: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema202 },
  },
};
const schema424: JsonSchema = { kind: 'array', element: schema423 };
const schema425: JsonSchema = { kind: 'literal', value: 'chevie-icc-a-v1' };
const schema426: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema424 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema425 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema427: JsonSchema = { kind: 'literal', value: 'sp-torus' };
const schema428: JsonSchema = { kind: 'literal', value: 'csp-shear' };
const schema429: JsonSchema = { kind: 'literal', value: 'so-reordered' };
const schema430: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema10,
    schema11,
    schema12,
    schema427,
    schema428,
    schema429,
  ],
};
const schema431: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: true, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    sourceComponentGroupOrder: { optional: true, schema: schema0 },
    sourceElementOrders: { optional: true, schema: schema2 },
  },
};
const schema432: JsonSchema = { kind: 'array', element: schema431 };
const schema433: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema202 },
  },
};
const schema434: JsonSchema = { kind: 'array', element: schema433 };
const schema435: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema430 },
    geometricClasses: { optional: false, schema: schema432 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema434 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema436: JsonSchema = { kind: 'array', element: schema435 };
const schema437: JsonSchema = { kind: 'literal', value: 'chevie-icc-bc-v1' };
const schema438: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema436 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema437 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema439: JsonSchema = { kind: 'literal', value: 'gspin' };
const schema440: JsonSchema = { kind: 'literal', value: 'gspin-inverse' };
const schema441: JsonSchema = { kind: 'literal', value: 'halfspin-torus' };
const schema442: JsonSchema = { kind: 'literal', value: 'cso-shear' };
const schema443: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema70,
    schema69,
    schema439,
    schema71,
    schema440,
    schema28,
    schema441,
    schema429,
    schema442,
  ],
};
const schema444: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
  },
};
const schema445: JsonSchema = { kind: 'array', element: schema444 };
const schema446: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrders: { optional: false, schema: schema1 },
    series: { optional: false, schema: schema445 },
    status: { optional: false, schema: schema3 },
  },
};
const schema447: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema2 },
    inverseBasis: { optional: false, schema: schema2 },
    referenceOnlyNative: { optional: false, schema: schema446 },
    sourceSimpleCoroots: { optional: false, schema: schema2 },
    sourceSimpleRoots: { optional: false, schema: schema2 },
    sourceToInputRoots: { optional: false, schema: schema1 },
    status: { optional: false, schema: schema3 },
  },
};
const schema448: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema202 },
  },
};
const schema449: JsonSchema = { kind: 'array', element: schema448 };
const schema450: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema443 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema432 },
    orientation: { optional: false, schema: schema304 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rootTransport: { optional: true, schema: schema447 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema449 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema451: JsonSchema = { kind: 'array', element: schema450 };
const schema452: JsonSchema = { kind: 'literal', value: 'chevie-icc-d-v1' };
const schema453: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema451 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema452 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema454: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    inputGeneratorWords: { optional: false, schema: schema2 },
    twiceCoweights: { optional: false, schema: schema2 },
  },
};
const schema455: JsonSchema = {
  kind: 'record',
  fields: {
    baseComponentGroupOrder: { optional: false, schema: schema0 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    covered: { optional: false, schema: schema8 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    sourceComponentGroupOrder: { optional: false, schema: schema0 },
    sourceElementOrders: { optional: false, schema: schema2 },
    sourceWeightedDynkin: { optional: false, schema: schema1 },
    weightedDynkin: { optional: false, schema: schema1 },
  },
};
const schema456: JsonSchema = { kind: 'array', element: schema455 };
const schema457: JsonSchema = {
  kind: 'record',
  fields: {
    error: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema458: JsonSchema = {
  kind: 'record',
  fields: {
    certificate: { optional: false, schema: schema3 },
    frobenius: { optional: false, schema: schema2 },
    normalizedCoroots: { optional: false, schema: schema2 },
    normalizedRoots: { optional: false, schema: schema2 },
    rootPermutation: { optional: false, schema: schema1 },
    sourceToGeometricClasses: { optional: false, schema: schema1 },
  },
};
const schema459: JsonSchema = { kind: 'literal', value: false };
const schema460: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema459 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    quotientLocalSystems: { optional: false, schema: schema2 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceCentralCharacter: { optional: false, schema: schema21 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema202 },
  },
};
const schema461: JsonSchema = { kind: 'literal', value: true };
const schema462: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema461 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceCentralCharacter: { optional: false, schema: schema21 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema202 },
  },
};
const schema463: JsonSchema = { kind: 'tuple', elements: [schema460, schema462] };
const schema464: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    centerTransport: { optional: false, schema: schema454 },
    centralKernel: { optional: false, schema: schema294 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema71 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema456 },
    nativeICC: { optional: false, schema: schema457 },
    orientation: { optional: false, schema: schema304 },
    rank: { optional: false, schema: schema0 },
    rootFrameTransport: { optional: false, schema: schema458 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema463 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
    twisted: { optional: false, schema: schema461 },
  },
};
const schema465: JsonSchema = { kind: 'array', element: schema464 };
const schema466: JsonSchema = { kind: 'literal', value: 'chevie-icc-half-spin-twisted-v1' };
const schema467: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema465 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema466 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema468: JsonSchema = { kind: 'literal', value: 'sl-torus' };
const schema469: JsonSchema = { kind: 'literal', value: 'slmod-torus' };
const schema470: JsonSchema = { kind: 'literal', value: 'sl-torus-inverse' };
const schema471: JsonSchema = { kind: 'literal', value: 'sl-shear' };
const schema472: JsonSchema = { kind: 'literal', value: 'slmod-shear' };
const schema473: JsonSchema = { kind: 'literal', value: 'sl-roots-reordered' };
const schema474: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema65,
    schema324,
    schema67,
    schema66,
    schema468,
    schema469,
    schema470,
    schema471,
    schema472,
    schema473,
  ],
};
const schema475: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    centralCharacterOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema202 },
  },
};
const schema476: JsonSchema = { kind: 'array', element: schema475 };
const schema477: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    componentCharacterNames: { optional: false, schema: schema14 },
    family: { optional: false, schema: schema474 },
    geometricClasses: { optional: false, schema: schema422 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema476 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema478: JsonSchema = { kind: 'array', element: schema477 };
const schema479: JsonSchema = { kind: 'literal', value: 'chevie-icc-split-a-center-v1' };
const schema480: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema478 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema479 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema481: JsonSchema = {
  kind: 'record',
  fields: {
    characterCentralValues: { optional: false, schema: schema2 },
    componentCharacterFrobenius: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassFrobenius: { optional: false, schema: schema1 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    effectiveCharacterLifts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    rationalClassRepresentatives: { optional: false, schema: schema1 },
    retainedCharacters: { optional: false, schema: schema1 },
  },
};
const schema482: JsonSchema = { kind: 'array', element: schema481 };
const schema483: JsonSchema = {
  kind: 'record',
  fields: {
    centerGeneratorImages: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema482 },
  },
};
const schema484: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema459 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema202 },
  },
};
const schema485: JsonSchema = { kind: 'array', element: schema484 };
const schema486: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    componentDescent: { optional: true, schema: schema483 },
    constructorField: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema377 },
    fieldBranch: { optional: false, schema: schema22 },
    geometricClasses: { optional: false, schema: schema432 },
    orientation: { optional: false, schema: schema304 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema485 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema487: JsonSchema = { kind: 'array', element: schema486 };
const schema488: JsonSchema = { kind: 'literal', value: 'chevie-icc-triality-v1' };
const schema489: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema487 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema488 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema490: JsonSchema = { kind: 'literal', value: 'gspin-inverse-' };
const schema491: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema137,
    schema138,
    schema139,
    schema140,
    schema141,
    schema399,
    schema400,
    schema490,
  ],
};
const schema492: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    sourceComponentGroupOrder: { optional: true, schema: schema0 },
    sourceElementOrders: { optional: true, schema: schema2 },
  },
};
const schema493: JsonSchema = { kind: 'array', element: schema492 };
const schema494: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema202 },
  },
};
const schema495: JsonSchema = { kind: 'array', element: schema494 };
const schema496: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema491 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema493 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema495 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema497: JsonSchema = { kind: 'array', element: schema496 };
const schema498: JsonSchema = { kind: 'literal', value: 'chevie-icc-twisted-d-v1' };
const schema499: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema497 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema498 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema500: JsonSchema = { kind: 'literal', value: 'u' };
const schema501: JsonSchema = { kind: 'literal', value: 'su' };
const schema502: JsonSchema = { kind: 'literal', value: 'psu' };
const schema503: JsonSchema = { kind: 'literal', value: 'sumod' };
const schema504: JsonSchema = { kind: 'literal', value: 'su-shear' };
const schema505: JsonSchema = { kind: 'literal', value: 'sumod-shear' };
const schema506: JsonSchema = { kind: 'literal', value: 'su-torus' };
const schema507: JsonSchema = { kind: 'literal', value: 'su-torus-central-inverse' };
const schema508: JsonSchema = { kind: 'literal', value: 'sumod-torus' };
const schema509: JsonSchema = { kind: 'literal', value: 'su-roots-reordered' };
const schema510: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema500,
    schema501,
    schema502,
    schema503,
    schema504,
    schema505,
    schema506,
    schema507,
    schema508,
    schema509,
  ],
};
const schema511: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    centralCharacterOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    effectiveLocalSystems: { optional: false, schema: schema2 },
    effectiveRowNames: { optional: false, schema: schema7 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    relativeSimpleRootOrder: { optional: false, schema: schema1 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrobenius: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema202 },
  },
};
const schema512: JsonSchema = { kind: 'array', element: schema511 };
const schema513: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    effectiveComponentCharacterNames: { optional: false, schema: schema14 },
    effectiveComponentOrders: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema510 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema422 },
    geometricComponentCharacterNames: { optional: false, schema: schema14 },
    parameters: { optional: false, schema: schema1 },
    rootFrobenius: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema512 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema514: JsonSchema = { kind: 'array', element: schema513 };
const schema515: JsonSchema = { kind: 'literal', value: 'chevie-icc-unitary-a-v1' };
const schema516: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema514 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema515 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema517: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema323 },
    factors: { optional: false, schema: schema373 },
    family: { optional: false, schema: schema326 },
    groupCharacters: { optional: false, schema: schema322 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema518: JsonSchema = { kind: 'array', element: schema517 };
const schema519: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-a-v1' };
const schema520: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema518 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema519 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
  },
};
const schema521: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema1 },
    extensionDegree: { optional: false, schema: schema0 },
    size: { optional: false, schema: schema0 },
    unitary: { optional: true, schema: schema461 },
  },
};
const schema522: JsonSchema = { kind: 'array', element: schema521 };
const schema523: JsonSchema = {
  kind: 'union',
  alternatives: [schema10, schema68, schema9, schema11, schema12, schema46],
};
const schema524: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
  },
};
const schema525: JsonSchema = { kind: 'array', element: schema524 };
const schema526: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema341 },
    factors: { optional: false, schema: schema522 },
    family: { optional: false, schema: schema523 },
    groupCharacters: { optional: false, schema: schema344 },
    groupMetadata: { optional: false, schema: schema525 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviMetadata: { optional: false, schema: schema525 },
    leviParameters: { optional: false, schema: schema346 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    signedImage: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema527: JsonSchema = { kind: 'array', element: schema526 };
const schema528: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-bc-v1' };
const schema529: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema527 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema528 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
  },
};
const schema530: JsonSchema = { kind: 'union', alternatives: [schema335, schema354] };
const schema531: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema530 },
  },
};
const schema532: JsonSchema = { kind: 'array', element: schema531 };
const schema533: JsonSchema = { kind: 'array', element: schema532 };
const schema534: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema9, schema71, schema46, schema70, schema69],
};
const schema535: JsonSchema = { kind: 'array', element: schema530 };
const schema536: JsonSchema = { kind: 'array', element: schema535 };
const schema537: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalAction: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    classicalTwisted: { optional: false, schema: schema8 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema533 },
    factors: { optional: false, schema: schema522 },
    family: { optional: false, schema: schema534 },
    forkOrientation: { optional: false, schema: schema0 },
    groupCharacters: { optional: false, schema: schema361 },
    groupMetadata: { optional: false, schema: schema525 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviMetadata: { optional: false, schema: schema525 },
    leviParameters: { optional: false, schema: schema536 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeInduction: { optional: false, schema: schema17 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativeLeviParameters: { optional: false, schema: schema536 },
    nativeSourceCharacterAction: { optional: false, schema: schema1 },
    nativeTargetCharacterOrder: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema304 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    signedImage: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema538: JsonSchema = { kind: 'array', element: schema537 };
const schema539: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-d-v1' };
const schema540: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema538 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema539 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
  },
};
const schema541: JsonSchema = { kind: 'literal', value: 'a2-split' };
const schema542: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema371 },
    factors: { optional: false, schema: schema373 },
    family: { optional: false, schema: schema377 },
    groupCharacters: { optional: false, schema: schema379 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema541 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema381 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema304 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema459 },
  },
};
const schema543: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema1 },
    extensionDegree: { optional: false, schema: schema0 },
    size: { optional: false, schema: schema0 },
    unitary: { optional: false, schema: schema461 },
  },
};
const schema544: JsonSchema = { kind: 'array', element: schema543 };
const schema545: JsonSchema = { kind: 'literal', value: 'a2-unitary' };
const schema546: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema371 },
    factors: { optional: false, schema: schema544 },
    family: { optional: false, schema: schema377 },
    groupCharacters: { optional: false, schema: schema379 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema545 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema381 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema304 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema459 },
  },
};
const schema547: JsonSchema = { kind: 'union', alternatives: [schema542, schema546] };
const schema548: JsonSchema = { kind: 'array', element: schema547 };
const schema549: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-triality-a2-v1' };
const schema550: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema548 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema549 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
  },
};
const schema551: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema105 },
    blockSizes: { optional: false, schema: schema105 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema371 },
    factors: { optional: false, schema: schema105 },
    family: { optional: false, schema: schema377 },
    groupCharacters: { optional: false, schema: schema379 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema418 },
    leviCoroots: { optional: false, schema: schema1 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema381 },
    leviRoots: { optional: false, schema: schema1 },
    leviSimpleRoots: { optional: false, schema: schema105 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema304 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema3 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema459 },
  },
};
const schema552: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema371 },
    factors: { optional: false, schema: schema373 },
    family: { optional: false, schema: schema377 },
    groupCharacters: { optional: false, schema: schema379 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema383 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema381 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema304 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema105 },
    within: { optional: false, schema: schema459 },
  },
};
const schema553: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema371 },
    factors: { optional: false, schema: schema373 },
    family: { optional: false, schema: schema377 },
    groupCharacters: { optional: false, schema: schema379 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema385 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema381 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema304 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema105 },
    within: { optional: false, schema: schema459 },
  },
};
const schema554: JsonSchema = { kind: 'literal', value: 'central-nonsplit' };
const schema555: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema371 },
    factors: { optional: false, schema: schema373 },
    family: { optional: false, schema: schema377 },
    groupCharacters: { optional: false, schema: schema379 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema554 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema381 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema304 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema8 },
  },
};
const schema556: JsonSchema = { kind: 'literal', value: 'arms-nonsplit' };
const schema557: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema371 },
    factors: { optional: false, schema: schema373 },
    family: { optional: false, schema: schema377 },
    groupCharacters: { optional: false, schema: schema379 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema556 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema381 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema304 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema8 },
  },
};
const schema558: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema105 },
    blockSizes: { optional: false, schema: schema105 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema387 },
    factors: { optional: false, schema: schema105 },
    family: { optional: false, schema: schema377 },
    groupCharacters: { optional: false, schema: schema379 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema388 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema390 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema304 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema105 },
    within: { optional: false, schema: schema459 },
  },
};
const schema559: JsonSchema = {
  kind: 'union',
  alternatives: [schema551, schema552, schema553, schema555, schema557, schema558],
};
const schema560: JsonSchema = { kind: 'array', element: schema559 };
const schema561: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-triality-v1' };
const schema562: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema560 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema561 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
  },
};
const schema563: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema355 },
  },
};
const schema564: JsonSchema = { kind: 'array', element: schema563 };
const schema565: JsonSchema = { kind: 'array', element: schema564 };
const schema566: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    classicalTwisted: { optional: false, schema: schema8 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema565 },
    factors: { optional: false, schema: schema522 },
    family: { optional: false, schema: schema402 },
    groupCharacters: { optional: false, schema: schema404 },
    groupHCSeries: { optional: false, schema: schema257 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema363 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    modelPowers: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema304 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    signedImage: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema409 },
    within: { optional: false, schema: schema8 },
  },
};
const schema567: JsonSchema = { kind: 'array', element: schema566 };
const schema568: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-twisted-d-v1' };
const schema569: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema567 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema568 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
  },
};
const schema570: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacterTable: { optional: false, schema: schema14 },
    componentClassNames: { optional: false, schema: schema7 },
    componentElementOrders: { optional: false, schema: schema2 },
    componentGroupInvariantFactors: { optional: false, schema: schema189 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema571: JsonSchema = { kind: 'array', element: schema570 };
const schema572: JsonSchema = { kind: 'union', alternatives: [schema9, schema71] };
const schema573: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema23 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema574: JsonSchema = { kind: 'array', element: schema573 };
const schema575: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema571 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema572 },
    fieldSize: { optional: false, schema: schema0 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema574 },
  },
};
const schema576: JsonSchema = { kind: 'array', element: schema575 };
const schema577: JsonSchema = { kind: 'literal', value: 'chevie-odd-orthogonal-classes-v1' };
const schema578: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema576 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema577 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema579: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacterTable: { optional: false, schema: schema14 },
    componentClassNames: { optional: false, schema: schema7 },
    componentElementOrders: { optional: false, schema: schema2 },
    componentGroupInvariantFactors: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema580: JsonSchema = { kind: 'array', element: schema579 };
const schema581: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema138, schema137, schema46, schema10, schema11, schema12, schema141],
};
const schema582: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema583: JsonSchema = { kind: 'array', element: schema582 };
const schema584: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema580 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema581 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema583 },
  },
};
const schema585: JsonSchema = { kind: 'array', element: schema584 };
const schema586: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema585 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema577 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema587: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema181 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema588: JsonSchema = { kind: 'array', element: schema587 };
const schema589: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema296 },
    fakeDegree: { optional: false, schema: schema296 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema338 },
  },
};
const schema590: JsonSchema = { kind: 'array', element: schema589 };
const schema591: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cospecialCharacter: { optional: false, schema: schema0 },
    fourier: { optional: false, schema: schema181 },
    labels: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    specialCharacter: { optional: false, schema: schema0 },
  },
};
const schema592: JsonSchema = { kind: 'array', element: schema591 };
const schema593: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema181 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema594: JsonSchema = { kind: 'array', element: schema593 };
const schema595: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema588 },
    characters: { optional: false, schema: schema590 },
    families: { optional: false, schema: schema592 },
    harishChandraSeries: { optional: false, schema: schema594 },
  },
};
const schema596: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema181 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema597: JsonSchema = { kind: 'array', element: schema596 };
const schema598: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema300 },
    dimBu: { optional: false, schema: schema1 },
    omega: { optional: false, schema: schema300 },
    scalar: { optional: false, schema: schema300 },
  },
};
const schema599: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema598 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema600: JsonSchema = { kind: 'array', element: schema599 };
const schema601: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema595 },
    classSizes: { optional: false, schema: schema297 },
    classes: { optional: false, schema: schema597 },
    closure: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema300 },
    localGreen: { optional: false, schema: schema300 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema300 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema459 },
    series: { optional: false, schema: schema600 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema300 },
  },
};
const schema602: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema181 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema603: JsonSchema = { kind: 'array', element: schema602 };
const schema604: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema296 },
    fakeDegree: { optional: false, schema: schema296 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema335 },
  },
};
const schema605: JsonSchema = { kind: 'array', element: schema604 };
const schema606: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema603 },
    characters: { optional: false, schema: schema605 },
    families: { optional: false, schema: schema592 },
    harishChandraSeries: { optional: false, schema: schema594 },
  },
};
const schema607: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema598 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema608: JsonSchema = { kind: 'array', element: schema607 };
const schema609: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema606 },
    classSizes: { optional: false, schema: schema297 },
    classes: { optional: false, schema: schema597 },
    closure: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema300 },
    localGreen: { optional: false, schema: schema300 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema300 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema459 },
    series: { optional: false, schema: schema608 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema300 },
  },
};
const schema610: JsonSchema = { kind: 'tuple', elements: [schema601, schema609] };
const schema611: JsonSchema = { kind: 'union', alternatives: [schema65, schema10, schema500] };
const schema612: JsonSchema = {
  kind: 'record',
  fields: {
    family: { optional: false, schema: schema611 },
    parameters: { optional: false, schema: schema1 },
  },
};
const schema613: JsonSchema = { kind: 'union', alternatives: [schema65, schema67] };
const schema614: JsonSchema = {
  kind: 'record',
  fields: {
    family: { optional: false, schema: schema613 },
    parameters: { optional: false, schema: schema1 },
  },
};
const schema615: JsonSchema = { kind: 'tuple', elements: [schema612, schema614] };
const schema616: JsonSchema = { kind: 'tuple', elements: [schema338, schema335] };
const schema617: JsonSchema = {
  kind: 'record',
  fields: {
    factors: { optional: false, schema: schema616 },
    kind: { optional: false, schema: schema352 },
  },
};
const schema618: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema296 },
    fakeDegree: { optional: false, schema: schema296 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema617 },
  },
};
const schema619: JsonSchema = { kind: 'array', element: schema618 };
const schema620: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema603 },
    characters: { optional: false, schema: schema619 },
    families: { optional: false, schema: schema592 },
    harishChandraSeries: { optional: false, schema: schema594 },
  },
};
const schema621: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: true, schema: schema2 },
    catalog: { optional: true, schema: schema620 },
    classSizes: { optional: true, schema: schema297 },
    classes: { optional: true, schema: schema597 },
    closure: { optional: true, schema: schema2 },
    error: { optional: true, schema: schema3 },
    green: { optional: true, schema: schema300 },
    localGreen: { optional: true, schema: schema300 },
    localSystems: { optional: true, schema: schema19 },
    localUnipotent: { optional: true, schema: schema300 },
    rank: { optional: true, schema: schema0 },
    rationalClasses: { optional: true, schema: schema19 },
    ree: { optional: true, schema: schema459 },
    series: { optional: true, schema: schema608 },
    simpleCoroots: { optional: true, schema: schema2 },
    simpleRoots: { optional: true, schema: schema2 },
    unipotent: { optional: true, schema: schema300 },
  },
};
const schema622: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    factorData: { optional: false, schema: schema610 },
    factors: { optional: false, schema: schema615 },
    fieldSize: { optional: false, schema: schema0 },
    whole: { optional: false, schema: schema621 },
  },
};
const schema623: JsonSchema = { kind: 'array', element: schema622 };
const schema624: JsonSchema = { kind: 'literal', value: 'chevie-products-v1' };
const schema625: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema623 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema316 },
    schema: { optional: false, schema: schema624 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
    sourceOverlay: { optional: false, schema: schema331 },
  },
};
const schema626: JsonSchema = {
  kind: 'union',
  alternatives: [schema10, schema65, schema11, schema66, schema12, schema67],
};
const schema627: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema628: JsonSchema = { kind: 'array', element: schema627 };
const schema629: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema626 },
    geometricClasses: { optional: false, schema: schema628 },
    green: { optional: false, schema: schema17 },
    greenPartitions: { optional: false, schema: schema2 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    specializations: { optional: false, schema: schema129 },
    unipotent: { optional: false, schema: schema17 },
    unipotentPartitions: { optional: false, schema: schema2 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema630: JsonSchema = { kind: 'array', element: schema629 };
const schema631: JsonSchema = { kind: 'literal', value: 'chevie-rank-one-values-v1' };
const schema632: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema630 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema631 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema633: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema181 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema634: JsonSchema = { kind: 'array', element: schema633 };
const schema635: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema296 },
    fakeDegree: { optional: false, schema: schema296 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema242 },
  },
};
const schema636: JsonSchema = { kind: 'array', element: schema635 };
const schema637: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema634 },
    canonicalRoots: { optional: false, schema: schema1 },
    characters: { optional: false, schema: schema636 },
    degreeSpecializations: { optional: false, schema: schema249 },
    families: { optional: false, schema: schema592 },
    frame: { optional: false, schema: schema3 },
    harishChandraSeries: { optional: false, schema: schema594 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema638: JsonSchema = { kind: 'array', element: schema637 };
const schema639: JsonSchema = {
  kind: 'record',
  fields: {
    comparison: { optional: false, schema: schema3 },
    ordinaryDegrees: { optional: false, schema: schema1 },
    project: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
    table: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
    version: { optional: false, schema: schema3 },
  },
};
const schema640: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-characters-v1' };
const schema641: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema638 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    gapControl: { optional: false, schema: schema639 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema316 },
    schema: { optional: false, schema: schema640 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
  },
};
const schema642: JsonSchema = {
  kind: 'record',
  fields: {
    characterPermutation: { optional: false, schema: schema1 },
    classPermutation: { optional: false, schema: schema1 },
    stableCharacterIndices: { optional: false, schema: schema1 },
    twistedClassNames: { optional: false, schema: schema7 },
    twistedClassSizes: { optional: false, schema: schema1 },
  },
};
const schema643: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentFrobenius: { optional: true, schema: schema642 },
    componentGroupCenterInvariantFactors: { optional: false, schema: schema1 },
    componentGroupInvariantFactors: { optional: true, schema: schema1 },
    componentGroupIsAbelian: { optional: false, schema: schema8 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema644: JsonSchema = { kind: 'array', element: schema643 };
const schema645: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
  },
};
const schema646: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    groupOrder: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema645 },
  },
};
const schema647: JsonSchema = { kind: 'array', element: schema646 };
const schema648: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema3 },
    m: { optional: false, schema: schema0 },
    matrix: { optional: false, schema: schema14 },
    t: { optional: false, schema: schema3 },
  },
};
const schema649: JsonSchema = { kind: 'array', element: schema648 };
const schema650: JsonSchema = {
  kind: 'record',
  fields: {
    basePullback: { optional: false, schema: schema2 },
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema644 },
    fields: { optional: false, schema: schema647 },
    frame: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema645 },
    permutation: { optional: false, schema: schema1 },
    pullbacks: { optional: false, schema: schema649 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRootPermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    stableSplitClassIndices: { optional: false, schema: schema1 },
  },
};
const schema651: JsonSchema = { kind: 'array', element: schema650 };
const schema652: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-class-metadata-v1' };
const schema653: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema651 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema652 },
    source: { optional: false, schema: schema59 },
  },
};
const schema654: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema181 },
    classSizes: { optional: false, schema: schema1 },
    geometricCharacterIndices: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema655: JsonSchema = { kind: 'array', element: schema654 };
const schema656: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema105 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    frobeniusScalars: { optional: true, schema: schema21 },
    greenSigns: { optional: true, schema: schema1 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeFrobeniusPullback: { optional: true, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema657: JsonSchema = { kind: 'array', element: schema656 };
const schema658: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema655 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema300 },
    localGreen: { optional: false, schema: schema300 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rowNames: { optional: false, schema: schema7 },
    rowWords: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema233 },
    springerSeries: { optional: false, schema: schema657 },
  },
};
const schema659: JsonSchema = { kind: 'array', element: schema658 };
const schema660: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-green-v1' };
const schema661: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema181 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    classWords: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema1 },
    fakeDegrees: { optional: false, schema: schema297 },
    order: { optional: false, schema: schema3 },
    restrictions: { optional: false, schema: schema1 },
    torusDeterminants: { optional: false, schema: schema6 },
  },
};
const schema662: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema659 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema316 },
    schema: { optional: false, schema: schema660 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema211 },
    weyl: { optional: false, schema: schema661 },
  },
};
const schema663: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema181 },
    fieldSize: { optional: false, schema: schema0 },
    omega: { optional: false, schema: schema181 },
    scalar: { optional: false, schema: schema181 },
  },
};
const schema664: JsonSchema = { kind: 'array', element: schema663 };
const schema665: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema300 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema105 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema300 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema189 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema300 },
    series: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema664 },
  },
};
const schema666: JsonSchema = { kind: 'array', element: schema665 };
const schema667: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema655 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema300 },
    greenIndices: { optional: false, schema: schema2 },
    icc: { optional: false, schema: schema666 },
    localGreen: { optional: false, schema: schema300 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rowNames: { optional: false, schema: schema7 },
    rowSeries: { optional: false, schema: schema1 },
    rowWords: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema206 },
    springerSeries: { optional: false, schema: schema657 },
  },
};
const schema668: JsonSchema = { kind: 'array', element: schema667 };
const schema669: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-icc-v1' };
const schema670: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema181 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    classWords: { optional: false, schema: schema2 },
    fakeDegrees: { optional: false, schema: schema297 },
    order: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    torusDeterminants: { optional: false, schema: schema6 },
  },
};
const schema671: JsonSchema = { kind: 'array', element: schema670 };
const schema672: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema668 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema316 },
    schema: { optional: false, schema: schema669 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
    sourceOverlay: { optional: false, schema: schema211 },
    weyl: { optional: false, schema: schema671 },
  },
};
const schema673: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema655 },
    frame: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema300 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema214 },
    springerAlmostCharacterRows: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema657 },
    unipotent: { optional: false, schema: schema300 },
  },
};
const schema674: JsonSchema = { kind: 'array', element: schema673 };
const schema675: JsonSchema = {
  kind: 'record',
  fields: {
    centralizers: { optional: false, schema: schema1 },
    columnIndices: { optional: false, schema: schema1 },
    comparedEntries: { optional: false, schema: schema0 },
    comparedMatrixSha256: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    elementOrders: { optional: false, schema: schema1 },
    project: { optional: false, schema: schema3 },
    rowIndices: { optional: false, schema: schema1 },
    sha256: { optional: false, schema: schema3 },
    squareColumns: { optional: false, schema: schema1 },
    table: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
    version: { optional: false, schema: schema3 },
  },
};
const schema676: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    columnNames: { optional: false, schema: schema7 },
    convention: { optional: false, schema: schema3 },
    epsilon4: { optional: false, schema: schema20 },
    polynomialVariable: { optional: false, schema: schema3 },
    table: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema677: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-values-v1' };
const schema678: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema674 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    gapControl: { optional: false, schema: schema675 },
    generator: { optional: false, schema: schema3 },
    himstedtControl: { optional: false, schema: schema676 },
    polynomialSchema: { optional: false, schema: schema316 },
    schema: { optional: false, schema: schema677 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
    sourceOverlay: { optional: false, schema: schema331 },
  },
};
const schema679: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema680: JsonSchema = { kind: 'array', element: schema679 };
const schema681: JsonSchema = { kind: 'literal', value: 'spin-shear' };
const schema682: JsonSchema = { kind: 'literal', value: 'spin-reordered' };
const schema683: JsonSchema = { kind: 'union', alternatives: [schema9, schema681, schema682] };
const schema684: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    sourceClassPermutations: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema685: JsonSchema = { kind: 'array', element: schema684 };
const schema686: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    sourceClassPermutations: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema687: JsonSchema = {
  kind: 'record',
  fields: {
    classIndex: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema1 },
    elementOrders: { optional: false, schema: schema2 },
    normalizedCharacterTable: { optional: false, schema: schema14 },
    order: { optional: false, schema: schema0 },
  },
};
const schema688: JsonSchema = { kind: 'array', element: schema687 };
const schema689: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema680 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema683 },
    fields: { optional: false, schema: schema685 },
    formal: { optional: false, schema: schema686 },
    rank: { optional: false, schema: schema0 },
    referenceDiagnostics: { optional: false, schema: schema688 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema690: JsonSchema = { kind: 'array', element: schema689 };
const schema691: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    dimension: { optional: false, schema: schema0 },
    error: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
  },
};
const schema692: JsonSchema = { kind: 'array', element: schema691 };
const schema693: JsonSchema = { kind: 'literal', value: 'chevie-spin-b-class-metadata-v1' };
const schema694: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema690 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    oracleGaps: { optional: false, schema: schema692 },
    schema: { optional: false, schema: schema693 },
    source: { optional: false, schema: schema59 },
  },
};
const schema695: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema181 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rawSourceElementOrders: { optional: false, schema: schema2 },
    rawSourceOrder: { optional: false, schema: schema0 },
    retainedClasses: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema696: JsonSchema = { kind: 'array', element: schema695 };
const schema697: JsonSchema = { kind: 'array', element: schema22 };
const schema698: JsonSchema = {
  kind: 'record',
  fields: {
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    phase: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
  },
};
const schema699: JsonSchema = { kind: 'array', element: schema698 };
const schema700: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema297 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema9 },
    fieldBranch: { optional: false, schema: schema0 },
    fieldControls: { optional: false, schema: schema1 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema696 },
    green: { optional: false, schema: schema300 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema300 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema300 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema697 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComparison: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema699 },
    symbolDegeneracies: { optional: false, schema: schema697 },
    unipotent: { optional: false, schema: schema300 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema701: JsonSchema = { kind: 'array', element: schema700 };
const schema702: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    error: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
  },
};
const schema703: JsonSchema = { kind: 'array', element: schema702 };
const schema704: JsonSchema = { kind: 'literal', value: 'chevie-spin-b-values-v1' };
const schema705: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema701 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSource: { optional: false, schema: schema155 },
    oracleGaps: { optional: false, schema: schema703 },
    polynomialSchema: { optional: false, schema: schema316 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema704 },
    source: { optional: false, schema: schema59 },
  },
};
const schema706: JsonSchema = { kind: 'union', alternatives: [schema9, schema71, schema139] };
const schema707: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classNames: { optional: false, schema: schema7 },
    elementOrders: { optional: false, schema: schema2 },
    invariantFactors: { optional: false, schema: schema189 },
    order: { optional: false, schema: schema0 },
  },
};
const schema708: JsonSchema = { kind: 'array', element: schema707 };
const schema709: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema680 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema706 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComponents: { optional: false, schema: schema708 },
    springerSeries: { optional: false, schema: schema574 },
    untwistedComponents: { optional: false, schema: schema708 },
  },
};
const schema710: JsonSchema = { kind: 'array', element: schema709 };
const schema711: JsonSchema = { kind: 'literal', value: 'chevie-spin-class-records-v1' };
const schema712: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema710 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    parityFields: { optional: false, schema: schema7 },
    schema: { optional: false, schema: schema711 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema713: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema181 },
    classSizes: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
  },
};
const schema714: JsonSchema = { kind: 'array', element: schema713 };
const schema715: JsonSchema = { kind: 'literal', value: 'halfspin-twist' };
const schema716: JsonSchema = {
  kind: 'union',
  alternatives: [schema9, schema139, schema71, schema715],
};
const schema717: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classNames: { optional: false, schema: schema7 },
    elementOrders: { optional: false, schema: schema2 },
    order: { optional: false, schema: schema0 },
  },
};
const schema718: JsonSchema = { kind: 'array', element: schema717 };
const schema719: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema2 },
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    referenceDiagnostics: { optional: false, schema: schema718 },
    retainedClasses: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema583 },
  },
};
const schema720: JsonSchema = { kind: 'array', element: schema719 };
const schema721: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema680 },
    closureCovers: { optional: false, schema: schema2 },
    components: { optional: false, schema: schema714 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema716 },
    fields: { optional: false, schema: schema720 },
    formal: { optional: false, schema: schema719 },
    orientation: { optional: false, schema: schema304 },
    rank: { optional: false, schema: schema0 },
    rootFrameTransport: { optional: false, schema: schema308 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema722: JsonSchema = { kind: 'array', element: schema721 };
const schema723: JsonSchema = { kind: 'literal', value: 'chevie-spin-d-class-metadata-v1' };
const schema724: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema722 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema723 },
    source: { optional: false, schema: schema59 },
  },
};
const schema725: JsonSchema = {
  kind: 'record',
  fields: {
    centerElementOrders: { optional: false, schema: schema2 },
    elementOrders: { optional: false, schema: schema2 },
    order: { optional: false, schema: schema0 },
  },
};
const schema726: JsonSchema = {
  kind: 'record',
  fields: {
    geometricComponent: { optional: false, schema: schema725 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rationalClassCount: { optional: false, schema: schema0 },
    rationalClassNames: { optional: false, schema: schema7 },
    sourceComponent: { optional: false, schema: schema725 },
  },
};
const schema727: JsonSchema = { kind: 'array', element: schema726 };
const schema728: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema727 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema706 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema729: JsonSchema = { kind: 'array', element: schema728 };
const schema730: JsonSchema = { kind: 'literal', value: 'chevie-spin-descent-v1' };
const schema731: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema729 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    parityFields: { optional: false, schema: schema7 },
    schema: { optional: false, schema: schema730 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema732: JsonSchema = { kind: 'union', alternatives: [schema9, schema139] };
const schema733: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classNames: { optional: false, schema: schema7 },
    elementOrders: { optional: false, schema: schema2 },
    invariantFactors: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
  },
};
const schema734: JsonSchema = { kind: 'array', element: schema733 };
const schema735: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema680 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema732 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComponents: { optional: false, schema: schema734 },
    springerSeries: { optional: false, schema: schema574 },
    untwistedComponents: { optional: false, schema: schema734 },
  },
};
const schema736: JsonSchema = { kind: 'array', element: schema735 };
const schema737: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema736 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    parityFields: { optional: false, schema: schema105 },
    schema: { optional: false, schema: schema711 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema738: JsonSchema = { kind: 'union', alternatives: [schema139, schema9] };
const schema739: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema181 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    retainedClasses: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema740: JsonSchema = { kind: 'array', element: schema739 };
const schema741: JsonSchema = {
  kind: 'record',
  fields: {
    classCount: { optional: false, schema: schema0 },
    elementOrders: { optional: false, schema: schema2 },
    order: { optional: false, schema: schema0 },
  },
};
const schema742: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema297 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    faithfulRetained: { optional: false, schema: schema8 },
    family: { optional: false, schema: schema738 },
    fieldBranch: { optional: false, schema: schema0 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema740 },
    green: { optional: false, schema: schema300 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema300 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema300 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rawSourceRegular: { optional: false, schema: schema741 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComparison: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema699 },
    symbolDegeneracies: { optional: false, schema: schema76 },
    unipotent: { optional: false, schema: schema300 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema743: JsonSchema = { kind: 'array', element: schema742 };
const schema744: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema1 },
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema181 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
    outer: { optional: false, schema: schema8 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    retained: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema745: JsonSchema = { kind: 'array', element: schema744 };
const schema746: JsonSchema = { kind: 'literal', value: 'chevie-spin-values-v1' };
const schema747: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema743 },
    coefficientBasis: { optional: false, schema: schema7 },
    componentCases: { optional: false, schema: schema745 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSources: { optional: false, schema: schema156 },
    polynomialSchema: { optional: false, schema: schema316 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema746 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema748: JsonSchema = {
  kind: 'union',
  alternatives: [schema65, schema324, schema67, schema66],
};
const schema749: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema181 },
    componentClassNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema0 },
    effectiveComponentOrder: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema750: JsonSchema = { kind: 'array', element: schema749 };
const schema751: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema20 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    order: { optional: false, schema: schema0 },
    relativeRank: { optional: false, schema: schema0 },
    relativeTwisted: { optional: false, schema: schema0 },
    rowPartitions: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
  },
};
const schema752: JsonSchema = { kind: 'array', element: schema751 };
const schema753: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema297 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema748 },
    fieldBranch: { optional: false, schema: schema0 },
    geometricClasses: { optional: false, schema: schema750 },
    green: { optional: false, schema: schema300 },
    greenPartitions: { optional: false, schema: schema2 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema300 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema300 },
    quotient: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema752 },
    unipotent: { optional: false, schema: schema300 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema754: JsonSchema = { kind: 'array', element: schema753 };
const schema755: JsonSchema = { kind: 'literal', value: 'chevie-split-a-center-values-v1' };
const schema756: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema754 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema316 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema755 },
    source: { optional: false, schema: schema42 },
  },
};
const schema757: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema67,
    schema66,
    schema65,
    schema324,
    schema325,
    schema468,
    schema470,
    schema471,
    schema473,
  ],
};
const schema758: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema759: JsonSchema = { kind: 'array', element: schema758 };
const schema760: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema761: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema680 },
    closureCovers: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema757 },
    fields: { optional: false, schema: schema759 },
    formal: { optional: false, schema: schema760 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema762: JsonSchema = { kind: 'array', element: schema761 };
const schema763: JsonSchema = { kind: 'literal', value: 'chevie-split-a-class-metadata-v1' };
const schema764: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema762 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema763 },
    source: { optional: false, schema: schema59 },
  },
};
const schema765: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
  },
};
const schema766: JsonSchema = { kind: 'array', element: schema765 };
const schema767: JsonSchema = {
  kind: 'record',
  fields: {
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    phase: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
  },
};
const schema768: JsonSchema = { kind: 'array', element: schema767 };
const schema769: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    adjointGreenRows: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema297 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema68 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema740 },
    green: { optional: false, schema: schema300 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema300 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema300 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema766 },
    springerSeries: { optional: false, schema: schema768 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    unipotent: { optional: false, schema: schema300 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema770: JsonSchema = { kind: 'array', element: schema769 };
const schema771: JsonSchema = { kind: 'literal', value: 'chevie-split-so-values-v1' };
const schema772: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema770 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSources: { optional: false, schema: schema156 },
    polynomialSchema: { optional: false, schema: schema316 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema771 },
    source: { optional: false, schema: schema59 },
  },
};
const schema773: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema2 },
    fakeDegrees: { optional: false, schema: schema6 },
    fourier: { optional: false, schema: schema14 },
    gradedRegular: { optional: false, schema: schema6 },
    weylCharacterParameters: { optional: false, schema: schema54 },
    weylCharacters: { optional: false, schema: schema14 },
    weylClassNames: { optional: false, schema: schema7 },
    weylClassSizes: { optional: false, schema: schema7 },
    weylOrder: { optional: false, schema: schema3 },
  },
};
const schema774: JsonSchema = { kind: 'literal', value: '3D4-inverse' };
const schema775: JsonSchema = { kind: 'literal', value: '3D4sc-inverse' };
const schema776: JsonSchema = {
  kind: 'union',
  alternatives: [schema374, schema376, schema774, schema375, schema775],
};
const schema777: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema778: JsonSchema = { kind: 'array', element: schema777 };
const schema779: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema7 },
  },
};
const schema780: JsonSchema = { kind: 'array', element: schema779 };
const schema781: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    closureCovers: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    componentDescent: { optional: true, schema: schema483 },
    family: { optional: false, schema: schema776 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema778 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    specializations: { optional: false, schema: schema129 },
    springerSeries: { optional: false, schema: schema780 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema782: JsonSchema = { kind: 'array', element: schema781 };
const schema783: JsonSchema = {
  kind: 'record',
  fields: {
    split: { optional: false, schema: schema3 },
    twisted: { optional: false, schema: schema3 },
  },
};
const schema784: JsonSchema = {
  kind: 'record',
  fields: {
    rho1: { optional: false, schema: schema3 },
    rho2: { optional: false, schema: schema3 },
  },
};
const schema785: JsonSchema = {
  kind: 'record',
  fields: {
    regularColumns: { optional: false, schema: schema783 },
    rowAlignment: { optional: false, schema: schema784 },
    sections: { optional: false, schema: schema3 },
    title: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema786: JsonSchema = { kind: 'literal', value: 'chevie-triality-values-v1' };
const schema787: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema773 },
    cases: { optional: false, schema: schema782 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    independentReference: { optional: false, schema: schema785 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema786 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema788: JsonSchema = { kind: 'literal', value: 'vanishing' };
const schema789: JsonSchema = { kind: 'literal', value: 'boundary-remainder' };
const schema790: JsonSchema = { kind: 'union', alternatives: [schema788, schema789] };
const schema791: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema0 },
    frame: { optional: false, schema: schema3 },
    mode: { optional: false, schema: schema790 },
    row: { optional: false, schema: schema7 },
  },
};
const schema792: JsonSchema = { kind: 'array', element: schema791 };
const schema793: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema0 },
    base: { optional: false, schema: schema105 },
    centralizer: { optional: false, schema: schema5 },
    centralizerDimension: { optional: false, schema: schema0 },
    coefficients: { optional: false, schema: schema6 },
    column: { optional: false, schema: schema0 },
    heckeClass: { optional: false, schema: schema0 },
    rationalClass: { optional: false, schema: schema1 },
  },
};
const schema794: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema0 },
    base: { optional: false, schema: schema5 },
    centralizer: { optional: false, schema: schema5 },
    centralizerDimension: { optional: false, schema: schema0 },
    coefficients: { optional: false, schema: schema6 },
    column: { optional: false, schema: schema0 },
    heckeClass: { optional: false, schema: schema0 },
    rationalClass: { optional: false, schema: schema1 },
  },
};
const schema795: JsonSchema = {
  kind: 'record',
  fields: {
    '110:107': { optional: false, schema: schema793 },
    '110:108': { optional: false, schema: schema793 },
    '110:109': { optional: false, schema: schema793 },
    '110:110': { optional: false, schema: schema793 },
    '110:132': { optional: false, schema: schema793 },
    '110:133': { optional: false, schema: schema793 },
    '110:137': { optional: false, schema: schema793 },
    '110:138': { optional: false, schema: schema793 },
    '110:157': { optional: false, schema: schema793 },
    '110:158': { optional: false, schema: schema793 },
    '110:159': { optional: false, schema: schema793 },
    '110:16': { optional: false, schema: schema793 },
    '110:160': { optional: false, schema: schema793 },
    '110:164': { optional: false, schema: schema793 },
    '110:165': { optional: false, schema: schema793 },
    '110:17': { optional: false, schema: schema793 },
    '110:25': { optional: false, schema: schema793 },
    '110:26': { optional: false, schema: schema793 },
    '110:30': { optional: false, schema: schema793 },
    '110:31': { optional: false, schema: schema793 },
    '110:34': { optional: false, schema: schema793 },
    '110:35': { optional: false, schema: schema793 },
    '110:36': { optional: false, schema: schema793 },
    '110:37': { optional: false, schema: schema793 },
    '110:47': { optional: false, schema: schema793 },
    '110:48': { optional: false, schema: schema793 },
    '110:52': { optional: false, schema: schema793 },
    '110:53': { optional: false, schema: schema793 },
    '110:76': { optional: false, schema: schema793 },
    '110:77': { optional: false, schema: schema793 },
    '110:8': { optional: false, schema: schema793 },
    '110:81': { optional: false, schema: schema793 },
    '110:82': { optional: false, schema: schema793 },
    '110:84': { optional: false, schema: schema793 },
    '110:85': { optional: false, schema: schema793 },
    '110:89': { optional: false, schema: schema793 },
    '110:9': { optional: false, schema: schema793 },
    '110:90': { optional: false, schema: schema793 },
    '110:93': { optional: false, schema: schema793 },
    '110:94': { optional: false, schema: schema793 },
    '120:132': { optional: false, schema: schema794 },
    '120:133': { optional: false, schema: schema794 },
    '120:137': { optional: false, schema: schema793 },
    '120:138': { optional: false, schema: schema793 },
    '120:16': { optional: false, schema: schema793 },
    '120:17': { optional: false, schema: schema793 },
    '120:25': { optional: false, schema: schema793 },
    '120:26': { optional: false, schema: schema793 },
    '120:30': { optional: false, schema: schema793 },
    '120:31': { optional: false, schema: schema793 },
    '120:34': { optional: false, schema: schema793 },
    '120:35': { optional: false, schema: schema793 },
    '120:36': { optional: false, schema: schema793 },
    '120:37': { optional: false, schema: schema793 },
    '120:47': { optional: false, schema: schema793 },
    '120:48': { optional: false, schema: schema793 },
    '120:52': { optional: false, schema: schema793 },
    '120:53': { optional: false, schema: schema793 },
    '120:76': { optional: false, schema: schema793 },
    '120:77': { optional: false, schema: schema793 },
    '120:8': { optional: false, schema: schema793 },
    '120:9': { optional: false, schema: schema793 },
    '120:93': { optional: false, schema: schema793 },
    '120:94': { optional: false, schema: schema793 },
    '138:107': { optional: false, schema: schema793 },
    '138:108': { optional: false, schema: schema793 },
    '138:109': { optional: false, schema: schema793 },
    '138:110': { optional: false, schema: schema793 },
    '138:132': { optional: false, schema: schema793 },
    '138:133': { optional: false, schema: schema793 },
    '138:137': { optional: false, schema: schema793 },
    '138:138': { optional: false, schema: schema793 },
    '138:153': { optional: false, schema: schema794 },
    '138:154': { optional: false, schema: schema794 },
    '138:157': { optional: false, schema: schema793 },
    '138:158': { optional: false, schema: schema793 },
    '138:159': { optional: false, schema: schema793 },
    '138:16': { optional: false, schema: schema793 },
    '138:160': { optional: false, schema: schema793 },
    '138:164': { optional: false, schema: schema793 },
    '138:165': { optional: false, schema: schema793 },
    '138:17': { optional: false, schema: schema793 },
    '138:25': { optional: false, schema: schema793 },
    '138:26': { optional: false, schema: schema793 },
    '138:30': { optional: false, schema: schema793 },
    '138:31': { optional: false, schema: schema793 },
    '138:34': { optional: false, schema: schema793 },
    '138:35': { optional: false, schema: schema793 },
    '138:36': { optional: false, schema: schema793 },
    '138:37': { optional: false, schema: schema793 },
    '138:47': { optional: false, schema: schema793 },
    '138:48': { optional: false, schema: schema793 },
    '138:52': { optional: false, schema: schema793 },
    '138:53': { optional: false, schema: schema793 },
    '138:65': { optional: false, schema: schema793 },
    '138:66': { optional: false, schema: schema793 },
    '138:67': { optional: false, schema: schema793 },
    '138:68': { optional: false, schema: schema793 },
    '138:76': { optional: false, schema: schema793 },
    '138:77': { optional: false, schema: schema793 },
    '138:8': { optional: false, schema: schema793 },
    '138:81': { optional: false, schema: schema793 },
    '138:82': { optional: false, schema: schema793 },
    '138:84': { optional: false, schema: schema793 },
    '138:85': { optional: false, schema: schema793 },
    '138:89': { optional: false, schema: schema793 },
    '138:9': { optional: false, schema: schema793 },
    '138:90': { optional: false, schema: schema793 },
    '138:93': { optional: false, schema: schema793 },
    '138:94': { optional: false, schema: schema793 },
    '146:107': { optional: false, schema: schema793 },
    '146:108': { optional: false, schema: schema793 },
    '146:109': { optional: false, schema: schema793 },
    '146:110': { optional: false, schema: schema793 },
    '146:132': { optional: false, schema: schema793 },
    '146:133': { optional: false, schema: schema793 },
    '146:137': { optional: false, schema: schema793 },
    '146:138': { optional: false, schema: schema793 },
    '146:151': { optional: false, schema: schema793 },
    '146:152': { optional: false, schema: schema793 },
    '146:153': { optional: false, schema: schema793 },
    '146:154': { optional: false, schema: schema793 },
    '146:157': { optional: false, schema: schema793 },
    '146:158': { optional: false, schema: schema793 },
    '146:159': { optional: false, schema: schema793 },
    '146:16': { optional: false, schema: schema793 },
    '146:160': { optional: false, schema: schema793 },
    '146:164': { optional: false, schema: schema793 },
    '146:165': { optional: false, schema: schema793 },
    '146:17': { optional: false, schema: schema793 },
    '146:175': { optional: false, schema: schema793 },
    '146:176': { optional: false, schema: schema793 },
    '146:25': { optional: false, schema: schema793 },
    '146:26': { optional: false, schema: schema793 },
    '146:30': { optional: false, schema: schema793 },
    '146:31': { optional: false, schema: schema793 },
    '146:34': { optional: false, schema: schema793 },
    '146:35': { optional: false, schema: schema793 },
    '146:36': { optional: false, schema: schema793 },
    '146:37': { optional: false, schema: schema793 },
    '146:47': { optional: false, schema: schema793 },
    '146:48': { optional: false, schema: schema793 },
    '146:52': { optional: false, schema: schema793 },
    '146:53': { optional: false, schema: schema793 },
    '146:55': { optional: false, schema: schema793 },
    '146:56': { optional: false, schema: schema793 },
    '146:65': { optional: false, schema: schema793 },
    '146:66': { optional: false, schema: schema793 },
    '146:67': { optional: false, schema: schema793 },
    '146:68': { optional: false, schema: schema793 },
    '146:76': { optional: false, schema: schema793 },
    '146:77': { optional: false, schema: schema793 },
    '146:8': { optional: false, schema: schema793 },
    '146:81': { optional: false, schema: schema793 },
    '146:82': { optional: false, schema: schema793 },
    '146:84': { optional: false, schema: schema793 },
    '146:85': { optional: false, schema: schema793 },
    '146:89': { optional: false, schema: schema793 },
    '146:9': { optional: false, schema: schema793 },
    '146:90': { optional: false, schema: schema793 },
    '146:93': { optional: false, schema: schema793 },
    '146:94': { optional: false, schema: schema793 },
    '165:107': { optional: false, schema: schema793 },
    '165:108': { optional: false, schema: schema793 },
    '165:109': { optional: false, schema: schema793 },
    '165:110': { optional: false, schema: schema793 },
    '165:132': { optional: false, schema: schema793 },
    '165:133': { optional: false, schema: schema793 },
    '165:137': { optional: false, schema: schema793 },
    '165:138': { optional: false, schema: schema793 },
    '165:144': { optional: false, schema: schema794 },
    '165:145': { optional: false, schema: schema794 },
    '165:151': { optional: false, schema: schema793 },
    '165:152': { optional: false, schema: schema793 },
    '165:153': { optional: false, schema: schema793 },
    '165:154': { optional: false, schema: schema793 },
    '165:157': { optional: false, schema: schema793 },
    '165:158': { optional: false, schema: schema793 },
    '165:159': { optional: false, schema: schema793 },
    '165:16': { optional: false, schema: schema793 },
    '165:160': { optional: false, schema: schema793 },
    '165:164': { optional: false, schema: schema793 },
    '165:165': { optional: false, schema: schema793 },
    '165:17': { optional: false, schema: schema793 },
    '165:175': { optional: false, schema: schema793 },
    '165:176': { optional: false, schema: schema793 },
    '165:25': { optional: false, schema: schema793 },
    '165:26': { optional: false, schema: schema793 },
    '165:30': { optional: false, schema: schema793 },
    '165:31': { optional: false, schema: schema793 },
    '165:34': { optional: false, schema: schema793 },
    '165:35': { optional: false, schema: schema793 },
    '165:36': { optional: false, schema: schema793 },
    '165:37': { optional: false, schema: schema793 },
    '165:47': { optional: false, schema: schema793 },
    '165:48': { optional: false, schema: schema793 },
    '165:52': { optional: false, schema: schema793 },
    '165:53': { optional: false, schema: schema793 },
    '165:55': { optional: false, schema: schema793 },
    '165:56': { optional: false, schema: schema793 },
    '165:65': { optional: false, schema: schema793 },
    '165:66': { optional: false, schema: schema793 },
    '165:67': { optional: false, schema: schema793 },
    '165:68': { optional: false, schema: schema793 },
    '165:76': { optional: false, schema: schema793 },
    '165:77': { optional: false, schema: schema793 },
    '165:8': { optional: false, schema: schema793 },
    '165:81': { optional: false, schema: schema793 },
    '165:82': { optional: false, schema: schema793 },
    '165:84': { optional: false, schema: schema793 },
    '165:85': { optional: false, schema: schema793 },
    '165:89': { optional: false, schema: schema793 },
    '165:9': { optional: false, schema: schema793 },
    '165:90': { optional: false, schema: schema793 },
    '165:93': { optional: false, schema: schema793 },
    '165:94': { optional: false, schema: schema793 },
    '175:107': { optional: false, schema: schema793 },
    '175:108': { optional: false, schema: schema793 },
    '175:109': { optional: false, schema: schema793 },
    '175:110': { optional: false, schema: schema793 },
    '175:122': { optional: false, schema: schema793 },
    '175:123': { optional: false, schema: schema793 },
    '175:124': { optional: false, schema: schema793 },
    '175:125': { optional: false, schema: schema793 },
    '175:132': { optional: false, schema: schema793 },
    '175:133': { optional: false, schema: schema793 },
    '175:137': { optional: false, schema: schema793 },
    '175:138': { optional: false, schema: schema793 },
    '175:140': { optional: false, schema: schema794 },
    '175:141': { optional: false, schema: schema794 },
    '175:144': { optional: false, schema: schema793 },
    '175:145': { optional: false, schema: schema793 },
    '175:151': { optional: false, schema: schema793 },
    '175:152': { optional: false, schema: schema793 },
    '175:153': { optional: false, schema: schema793 },
    '175:154': { optional: false, schema: schema793 },
    '175:157': { optional: false, schema: schema793 },
    '175:158': { optional: false, schema: schema793 },
    '175:159': { optional: false, schema: schema793 },
    '175:16': { optional: false, schema: schema793 },
    '175:160': { optional: false, schema: schema793 },
    '175:164': { optional: false, schema: schema793 },
    '175:165': { optional: false, schema: schema793 },
    '175:17': { optional: false, schema: schema793 },
    '175:175': { optional: false, schema: schema793 },
    '175:176': { optional: false, schema: schema793 },
    '175:25': { optional: false, schema: schema793 },
    '175:26': { optional: false, schema: schema793 },
    '175:30': { optional: false, schema: schema793 },
    '175:31': { optional: false, schema: schema793 },
    '175:34': { optional: false, schema: schema793 },
    '175:35': { optional: false, schema: schema793 },
    '175:36': { optional: false, schema: schema793 },
    '175:37': { optional: false, schema: schema793 },
    '175:47': { optional: false, schema: schema793 },
    '175:48': { optional: false, schema: schema793 },
    '175:52': { optional: false, schema: schema793 },
    '175:53': { optional: false, schema: schema793 },
    '175:55': { optional: false, schema: schema793 },
    '175:56': { optional: false, schema: schema793 },
    '175:65': { optional: false, schema: schema793 },
    '175:66': { optional: false, schema: schema793 },
    '175:67': { optional: false, schema: schema793 },
    '175:68': { optional: false, schema: schema793 },
    '175:76': { optional: false, schema: schema793 },
    '175:77': { optional: false, schema: schema793 },
    '175:8': { optional: false, schema: schema793 },
    '175:81': { optional: false, schema: schema793 },
    '175:82': { optional: false, schema: schema793 },
    '175:84': { optional: false, schema: schema793 },
    '175:85': { optional: false, schema: schema793 },
    '175:89': { optional: false, schema: schema793 },
    '175:9': { optional: false, schema: schema793 },
    '175:90': { optional: false, schema: schema793 },
    '175:93': { optional: false, schema: schema793 },
    '175:94': { optional: false, schema: schema793 },
    '185:132': { optional: false, schema: schema793 },
    '185:133': { optional: false, schema: schema793 },
    '185:137': { optional: false, schema: schema793 },
    '185:138': { optional: false, schema: schema793 },
    '185:140': { optional: false, schema: schema793 },
    '185:141': { optional: false, schema: schema793 },
    '185:151': { optional: false, schema: schema793 },
    '185:152': { optional: false, schema: schema793 },
    '185:157': { optional: false, schema: schema793 },
    '185:158': { optional: false, schema: schema793 },
    '185:159': { optional: false, schema: schema793 },
    '185:16': { optional: false, schema: schema793 },
    '185:160': { optional: false, schema: schema793 },
    '185:17': { optional: false, schema: schema793 },
    '185:25': { optional: false, schema: schema793 },
    '185:26': { optional: false, schema: schema793 },
    '185:30': { optional: false, schema: schema793 },
    '185:31': { optional: false, schema: schema793 },
    '185:47': { optional: false, schema: schema793 },
    '185:48': { optional: false, schema: schema793 },
    '185:52': { optional: false, schema: schema793 },
    '185:53': { optional: false, schema: schema793 },
    '185:55': { optional: false, schema: schema793 },
    '185:56': { optional: false, schema: schema793 },
    '185:76': { optional: false, schema: schema793 },
    '185:77': { optional: false, schema: schema793 },
    '185:8': { optional: false, schema: schema793 },
    '185:81': { optional: false, schema: schema793 },
    '185:82': { optional: false, schema: schema793 },
    '185:89': { optional: false, schema: schema793 },
    '185:9': { optional: false, schema: schema793 },
    '185:90': { optional: false, schema: schema793 },
    '185:93': { optional: false, schema: schema793 },
    '185:94': { optional: false, schema: schema793 },
    '185:95': { optional: false, schema: schema793 },
    '185:96': { optional: false, schema: schema793 },
    '23:8': { optional: false, schema: schema793 },
    '23:9': { optional: false, schema: schema793 },
    '50:16': { optional: false, schema: schema793 },
    '50:17': { optional: false, schema: schema793 },
    '50:25': { optional: false, schema: schema793 },
    '50:26': { optional: false, schema: schema793 },
    '50:52': { optional: false, schema: schema793 },
    '50:53': { optional: false, schema: schema793 },
    '50:76': { optional: false, schema: schema793 },
    '50:77': { optional: false, schema: schema793 },
    '50:8': { optional: false, schema: schema793 },
    '50:9': { optional: false, schema: schema793 },
    '83:137': { optional: false, schema: schema793 },
    '83:138': { optional: false, schema: schema793 },
    '83:16': { optional: false, schema: schema793 },
    '83:17': { optional: false, schema: schema793 },
    '83:25': { optional: false, schema: schema793 },
    '83:26': { optional: false, schema: schema793 },
    '83:34': { optional: false, schema: schema793 },
    '83:35': { optional: false, schema: schema793 },
    '83:36': { optional: false, schema: schema793 },
    '83:37': { optional: false, schema: schema793 },
    '83:47': { optional: false, schema: schema793 },
    '83:48': { optional: false, schema: schema793 },
    '83:52': { optional: false, schema: schema793 },
    '83:53': { optional: false, schema: schema793 },
    '83:76': { optional: false, schema: schema793 },
    '83:77': { optional: false, schema: schema793 },
    '83:8': { optional: false, schema: schema793 },
    '83:9': { optional: false, schema: schema793 },
  },
};
const schema796: JsonSchema = {
  kind: 'record',
  fields: {
    base: { optional: false, schema: schema5 },
    coefficients: { optional: false, schema: schema6 },
    expandedWord: { optional: false, schema: schema1 },
    foldedWord: { optional: false, schema: schema1 },
    heckeClass: { optional: false, schema: schema0 },
    negative: { optional: false, schema: schema105 },
    negativeColumn: { optional: false, schema: schema0 },
    positive: { optional: false, schema: schema5 },
    positiveColumn: { optional: false, schema: schema0 },
    rationalClass: { optional: false, schema: schema1 },
    regularFunction: { optional: false, schema: schema5 },
  },
};
const schema797: JsonSchema = {
  kind: 'record',
  fields: {
    pivot: { optional: false, schema: schema0 },
    row: { optional: false, schema: schema7 },
  },
};
const schema798: JsonSchema = { kind: 'array', element: schema797 };
const schema799: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema0 },
    frame: { optional: false, schema: schema3 },
    mode: { optional: false, schema: schema788 },
    row: { optional: false, schema: schema7 },
  },
};
const schema800: JsonSchema = { kind: 'array', element: schema799 };
const schema801: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema105 },
    heckeClass: { optional: false, schema: schema0 },
    minimumLength: { optional: false, schema: schema0 },
    negativeCycles: { optional: false, schema: schema1 },
    phiPartition: { optional: false, schema: schema1 },
    signedImages: { optional: false, schema: schema1 },
    word: { optional: false, schema: schema1 },
  },
};
const schema802: JsonSchema = { kind: 'array', element: schema801 };
const schema803: JsonSchema = {
  kind: 'record',
  fields: {
    actualCharacters: { optional: false, schema: schema0 },
    basisIndices: { optional: false, schema: schema1 },
    centralizers: { optional: false, schema: schema6 },
    characteristic: { optional: false, schema: schema0 },
    constraintRank: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    eligibleWordCount: { optional: false, schema: schema0 },
    equations: { optional: false, schema: schema792 },
    family: { optional: false, schema: schema137 },
    frames: { optional: false, schema: schema795 },
    geometryMode: { optional: false, schema: schema3 },
    heckeWords: { optional: false, schema: schema2 },
    inversePivotMatrix: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    nonzeroRows: { optional: false, schema: schema0 },
    normalization: { optional: false, schema: schema1 },
    pivotColumns: { optional: false, schema: schema1 },
    principalCharacters: { optional: false, schema: schema0 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regressionConstraintRank: { optional: false, schema: schema0 },
    regressionMatches: { optional: false, schema: schema1 },
    regressionSignedImages: { optional: false, schema: schema1 },
    regularAnchor: { optional: false, schema: schema796 },
    rref: { optional: false, schema: schema798 },
    selectedRows: { optional: false, schema: schema800 },
    status: { optional: false, schema: schema3 },
    width: { optional: false, schema: schema0 },
    words: { optional: false, schema: schema802 },
  },
};
const schema804: JsonSchema = { kind: 'array', element: schema803 };
const schema805: JsonSchema = { kind: 'literal', value: 'chevie-elliptic-comparison-v1' };
const schema806: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema804 },
    coefficientBasis: { optional: false, schema: schema7 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSources: { optional: false, schema: schema156 },
    polynomialSchema: { optional: false, schema: schema39 },
    schema: { optional: false, schema: schema805 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema807: JsonSchema = {
  kind: 'record',
  fields: {
    atTwo: { optional: false, schema: schema3 },
    polynomial: { optional: false, schema: schema5 },
    shiftedPolynomial: { optional: false, schema: schema5 },
  },
};
const schema808: JsonSchema = { kind: 'literal', value: 'chevie-affine-sign-search-v2' };
const schema809: JsonSchema = {
  kind: 'record',
  fields: {
    anchor: { optional: false, schema: schema0 },
    candidatePairs: { optional: false, schema: schema0 },
    kind: { optional: false, schema: schema808 },
    relativeSigns: { optional: false, schema: schema1 },
    status: { optional: false, schema: schema3 },
    steps: { optional: false, schema: schema105 },
    tracePairs: { optional: false, schema: schema105 },
    unresolved: { optional: false, schema: schema1 },
    width: { optional: false, schema: schema0 },
  },
};
const schema810: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema2 },
    arithmeticRegression: { optional: false, schema: schema807 },
    characteristic: { optional: false, schema: schema0 },
    comparisonSearch: { optional: false, schema: schema809 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema137 },
    harishChandraCharacterNumbers: { optional: false, schema: schema1 },
    harishChandraSeries: { optional: false, schema: schema2 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    omittedRows: { optional: false, schema: schema1 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema811: JsonSchema = { kind: 'array', element: schema810 };
const schema812: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-reduction-v1' };
const schema813: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema811 },
    certificateRelation: { optional: false, schema: schema3 },
    coefficientBasis: { optional: false, schema: schema7 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    schema: { optional: false, schema: schema812 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema814: JsonSchema = {
  kind: 'union',
  alternatives: [schema137, schema138, schema140, schema141, schema139],
};
const schema815: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema127 },
    unipotent: { optional: true, schema: schema127 },
    unipotentError: { optional: true, schema: schema3 },
  },
};
const schema816: JsonSchema = { kind: 'array', element: schema815 };
const schema817: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema814 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: true, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema816 },
    springerSeries: { optional: false, schema: schema152 },
    unipotent: { optional: true, schema: schema17 },
    unipotentErrors: { optional: true, schema: schema7 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema818: JsonSchema = { kind: 'array', element: schema817 };
const schema819: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema0 },
    error: { optional: false, schema: schema3 },
    scope: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema820: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema3 },
    reason: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema821: JsonSchema = { kind: 'tuple', elements: [schema819, schema820] };
const schema822: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-values-v1' };
const schema823: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema818 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    oracleLimitations: { optional: false, schema: schema821 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema822 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
    symbolCases: { optional: false, schema: schema159 },
  },
};
const schema824: JsonSchema = {
  kind: 'record',
  fields: {
    componentClass: { optional: false, schema: schema0 },
    componentLabel: { optional: false, schema: schema3 },
    geometricClass: { optional: false, schema: schema0 },
    label: { optional: false, schema: schema3 },
  },
};
const schema825: JsonSchema = { kind: 'array', element: schema824 };
const schema826: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema680 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema139 },
    fieldSize: { optional: false, schema: schema0 },
    frobeniusSimpleRoots: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema825 },
    relativeFrobeniusSimpleRoots: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema574 },
  },
};
const schema827: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema828: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema22 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema829: JsonSchema = { kind: 'tuple', elements: [schema827, schema828] };
const schema830: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema680 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema139 },
    fieldSize: { optional: false, schema: schema0 },
    frobeniusSimpleRoots: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema825 },
    relativeFrobeniusSimpleRoots: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema829 },
  },
};
const schema831: JsonSchema = { kind: 'tuple', elements: [schema826, schema830] };
const schema832: JsonSchema = { kind: 'literal', value: 'chevie-twisted-spin-class-contrast-v1' };
const schema833: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema831 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema832 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema834: JsonSchema = { kind: 'union', alternatives: [schema67, schema66] };
const schema835: JsonSchema = {
  kind: 'record',
  fields: {
    characterPartitions: { optional: false, schema: schema2 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema834 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    torusPartitions: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema48 },
  },
};
const schema836: JsonSchema = { kind: 'array', element: schema835 };
const schema837: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema836 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema838: JsonSchema = {
  kind: 'union',
  alternatives: [schema67, schema65, schema66, schema324, schema325, schema418],
};
const schema839: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema370 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema254 },
    family: { optional: false, schema: schema838 },
    harishChandraSeries: { optional: false, schema: schema257 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema840: JsonSchema = { kind: 'array', element: schema839 };
const schema841: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-a-v1' };
const schema842: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema840 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema841 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema843: JsonSchema = {
  kind: 'union',
  alternatives: [schema46, schema68, schema9, schema10, schema11, schema12],
};
const schema844: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema240 },
    characters: { optional: false, schema: schema397 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema254 },
    family: { optional: false, schema: schema843 },
    harishChandraSeries: { optional: false, schema: schema257 },
    parameters: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema845: JsonSchema = { kind: 'array', element: schema844 };
const schema846: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-bc-v1' };
const schema847: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema845 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema846 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema848: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema354 },
  },
};
const schema849: JsonSchema = { kind: 'array', element: schema848 };
const schema850: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema70,
    schema69,
    schema439,
    schema28,
    schema71,
    schema440,
  ],
};
const schema851: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema240 },
    characters: { optional: false, schema: schema849 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema254 },
    family: { optional: false, schema: schema850 },
    harishChandraSeries: { optional: false, schema: schema257 },
    orientation: { optional: false, schema: schema304 },
    parameters: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema852: JsonSchema = { kind: 'array', element: schema851 };
const schema853: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-d-v1' };
const schema854: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema852 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema853 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema855: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema856: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema857: JsonSchema = { kind: 'tuple', elements: [schema855, schema856] };
const schema858: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    degrees: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
  },
};
const schema859: JsonSchema = { kind: 'array', element: schema858 };
const schema860: JsonSchema = { kind: 'tuple', elements: [schema256, schema856, schema856] };
const schema861: JsonSchema = { kind: 'tuple', elements: [schema3, schema1] };
const schema862: JsonSchema = { kind: 'array', element: schema861 };
const schema863: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema857 },
    characters: { optional: false, schema: schema379 },
    degreeSpecializations: { optional: false, schema: schema859 },
    families: { optional: false, schema: schema254 },
    family: { optional: false, schema: schema377 },
    harishChandraSeries: { optional: false, schema: schema860 },
    orientation: { optional: false, schema: schema304 },
    parameters: { optional: false, schema: schema105 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacterParameters: { optional: false, schema: schema862 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema864: JsonSchema = { kind: 'array', element: schema863 };
const schema865: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-triality-v1' };
const schema866: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema864 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema865 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema867: JsonSchema = { kind: 'tuple', elements: [schema855, schema239] };
const schema868: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema137,
    schema138,
    schema139,
    schema140,
    schema141,
    schema399,
    schema400,
    schema490,
    schema401,
  ],
};
const schema869: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema867 },
    characters: { optional: false, schema: schema404 },
    degreeSpecializations: { optional: false, schema: schema249 },
    families: { optional: false, schema: schema254 },
    family: { optional: false, schema: schema868 },
    harishChandraSeries: { optional: false, schema: schema257 },
    orientation: { optional: false, schema: schema304 },
    parameters: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceAlmostSymbols: { optional: false, schema: schema54 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
    variant: { optional: false, schema: schema409 },
  },
};
const schema870: JsonSchema = { kind: 'array', element: schema869 };
const schema871: JsonSchema = {
  kind: 'literal',
  value: 'chevie-unipotent-characters-twisted-d-v1',
};
const schema872: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema870 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema871 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema873: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema874: JsonSchema = { kind: 'array', element: schema873 };
const schema875: JsonSchema = {
  kind: 'union',
  alternatives: [schema500, schema501, schema502, schema503],
};
const schema876: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema874 },
    characters: { optional: false, schema: schema370 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema254 },
    family: { optional: false, schema: schema875 },
    harishChandraSeries: { optional: false, schema: schema257 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema877: JsonSchema = { kind: 'array', element: schema876 };
const schema878: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-unitary-v1' };
const schema879: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema877 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema878 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema880: JsonSchema = {
  kind: 'union',
  alternatives: [schema67, schema66, schema65, schema324, schema10, schema11, schema12],
};
const schema881: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema422 },
    family: { optional: false, schema: schema880 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
  },
};
const schema882: JsonSchema = { kind: 'array', element: schema881 };
const schema883: JsonSchema = { kind: 'literal', value: 'chevie-geometric-classes-v1' };
const schema884: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema882 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema883 },
    source: { optional: false, schema: schema59 },
  },
};
const schema885: JsonSchema = {
  kind: 'record',
  fields: {
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    relativeSimpleRootOrder: { optional: false, schema: schema1 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrobenius: { optional: false, schema: schema1 },
  },
};
const schema886: JsonSchema = { kind: 'array', element: schema885 };
const schema887: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeRootFrames: { optional: false, schema: schema886 },
    springerSeries: { optional: false, schema: schema583 },
  },
};
const schema888: JsonSchema = { kind: 'array', element: schema887 };
const schema889: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeRootFrames: { optional: false, schema: schema886 },
    springerSeries: { optional: false, schema: schema583 },
  },
};
const schema890: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema680 },
    closureCovers: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema510 },
    fields: { optional: false, schema: schema888 },
    formal: { optional: false, schema: schema889 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema891: JsonSchema = { kind: 'array', element: schema890 };
const schema892: JsonSchema = { kind: 'literal', value: 'chevie-unitary-class-metadata-v1' };
const schema893: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema891 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema892 },
    source: { optional: false, schema: schema59 },
  },
};
const schema894: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parts: { optional: false, schema: schema1 },
  },
};
const schema895: JsonSchema = { kind: 'array', element: schema894 };
const schema896: JsonSchema = { kind: 'array', element: schema895 };
const schema897: JsonSchema = { kind: 'literal', value: 'hc' };
const schema898: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema5 },
    epsilon: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema896 },
    factors: { optional: false, schema: schema522 },
    family: { optional: false, schema: schema875 },
    groupCharacters: { optional: false, schema: schema895 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema897 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema105 },
  },
};
const schema899: JsonSchema = { kind: 'literal', value: 'lusztig' };
const schema900: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema5 },
    epsilon: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema896 },
    factors: { optional: false, schema: schema522 },
    family: { optional: false, schema: schema875 },
    groupCharacters: { optional: false, schema: schema895 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema899 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema327 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema22 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema901: JsonSchema = { kind: 'union', alternatives: [schema898, schema900] };
const schema902: JsonSchema = { kind: 'array', element: schema901 };
const schema903: JsonSchema = { kind: 'literal', value: 'chevie-unitary-levi-v1' };
const schema904: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema902 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema903 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema332 },
  },
};
const schema905: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema297 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema875 },
    fieldBranch: { optional: false, schema: schema0 },
    geometricClasses: { optional: false, schema: schema750 },
    green: { optional: false, schema: schema300 },
    greenPartitions: { optional: false, schema: schema2 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema300 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema300 },
    quotient: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema752 },
    unipotent: { optional: false, schema: schema300 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema906: JsonSchema = { kind: 'array', element: schema905 };
const schema907: JsonSchema = { kind: 'literal', value: 'chevie-unitary-values-v1' };
const schema908: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema906 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema316 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema907 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
export const oracleFixtureSchemas: Readonly<Record<keyof OracleFixtureMap, JsonSchema>> = {
  'classical-bc-extensions.json': schema43,
  'classical-bc-higher.json': schema60,
  'classical-bc.json': schema64,
  'classical-characteristic-two.json': schema90,
  'classical-class-metadata.json': schema99,
  'classical-d-eight-p2.json': schema115,
  'classical-d.json': schema121,
  'classical-sp.json': schema135,
  'even-twisted-d-higher.json': schema160,
  'even-twisted-d-rank-eight.json': schema172,
  'even-twisted-d-values.json': schema178,
  'f4-bad-class-metadata.json': schema198,
  'f4-bad-green-icc.json': schema212,
  'f4-bad-unipotent-values.json': schema218,
  'f4-class-metadata.json': schema229,
  'f4-green-icc.json': schema238,
  'f4-unipotent.json': schema265,
  'g2-characteristic2.json': schema274,
  'g2-characteristic3.json': schema281,
  'g2-good.json': schema284,
  'gspin-values.json': schema293,
  'half-spin-values.json': schema320,
  'harish-chandra-a.json': schema333,
  'harish-chandra-bc.json': schema350,
  'harish-chandra-d.json': schema367,
  'harish-chandra-triality.json': schema395,
  'harish-chandra-twisted-d.json': schema413,
  'icc-a.json': schema426,
  'icc-bc.json': schema438,
  'icc-d.json': schema453,
  'icc-half-spin-twisted.json': schema467,
  'icc-split-a-center.json': schema480,
  'icc-triality.json': schema489,
  'icc-twisted-d.json': schema499,
  'icc-unitary-a.json': schema516,
  'lusztig-a.json': schema520,
  'lusztig-bc.json': schema529,
  'lusztig-d.json': schema540,
  'lusztig-triality-a2.json': schema550,
  'lusztig-triality.json': schema562,
  'lusztig-twisted-d.json': schema569,
  'odd-isogeny-inventory.json': schema578,
  'odd-orthogonal-classes.json': schema586,
  'products.json': schema625,
  'rank-one-values.json': schema632,
  'ree-f4-characters.json': schema641,
  'ree-f4-class-metadata.json': schema653,
  'ree-f4-green.json': schema662,
  'ree-f4-icc.json': schema672,
  'ree-f4-values.json': schema678,
  'spin-b-class-metadata.json': schema694,
  'spin-b-values.json': schema705,
  'spin-class-records.json': schema712,
  'spin-d-class-metadata.json': schema724,
  'spin-descent.json': schema731,
  'spin-field-contrast.json': schema737,
  'spin-values.json': schema747,
  'split-a-center-values.json': schema756,
  'split-a-class-metadata.json': schema764,
  'split-so-values.json': schema772,
  'triality-values.json': schema787,
  'twisted-d-elliptic.json': schema806,
  'twisted-d-reduction.json': schema813,
  'twisted-d-values.json': schema823,
  'twisted-spin-classes.json': schema833,
  'type-a-higher.json': schema837,
  'type-a.json': schema837,
  'unipotent-characters-a.json': schema842,
  'unipotent-characters-bc.json': schema847,
  'unipotent-characters-d.json': schema854,
  'unipotent-characters-triality.json': schema866,
  'unipotent-characters-twisted-d.json': schema872,
  'unipotent-characters-unitary.json': schema879,
  'unipotent-classes.json': schema884,
  'unitary-class-metadata.json': schema893,
  'unitary-levi.json': schema904,
  'unitary-values.json': schema908,
};
