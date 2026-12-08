// Generated from committed exact oracle structures; regenerate with scripts/generate-fixture-types.ts.
// Numeric coefficients remain in the oracle JSON files with their recorded MIT provenance.
export type ClassicalBcExtensionsFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    closureCovers: Array<Array<number>>;
    columnNames: Array<string>;
    coset: boolean;
    dimension: number;
    family: 'spin' | 'sp' | 'psp' | 'csp';
    fieldBranch: number;
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<string>>;
      componentClassNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      epsilonZeroParts: Array<number>;
      name: string;
      partition: Array<number>;
      weights: Array<string>;
    }>;
    green: Array<Array<Array<[number, string, string]>>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, string, string]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, string, string]>>>;
    permutation: Array<number>;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    series: Array<{
      L: Array<Array<Array<[number, string, string]>>>;
      blocks: Array<Array<number>>;
      centralCharacter: Array<{ exponent: number; order: number }>;
      columnNames: Array<string>;
      dimBu: Array<number>;
      harishChandraSeries: number | null;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      omega: Array<Array<Array<[number, string, string]>>>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
      rowNames: Array<string>;
      scalar: Array<Array<Array<[number, string, string]>>>;
      series: number;
      sourceRelativeCartan: Array<Array<number>>;
      sourceRelativeFrame: Array<number>;
    }>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    specializations: Array<{
      centralizerOrders: Array<string>;
      classSizes: Array<string>;
      fieldSize: number;
      groupOrder: string;
    }>;
    unipotent: Array<Array<Array<[number, string, string]>>>;
    unipotentRowNames: Array<string>;
    variant:
      | 'spin-torus'
      | 'spin-torus-identity'
      | 'spin-torus-inverse'
      | 'spin-torus-shear'
      | 'sp-identity'
      | 'psp-identity'
      | 'csp-identity'
      | 'csp-inverse';
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-bc-extensions-v1';
  source: {
    license: string;
    notice: string;
    patch: { file: string; sha256: string };
    project: string;
    revision: string;
    url: string;
  };
};

export type ClassicalBcHigherFixture = {
  basis: Array<string>;
  cases: Array<{
    classNames: Array<string>;
    classPartitions: Array<Array<number>>;
    classSizes: Array<Array<[number, string, string]> | string>;
    columnNames: Array<string>;
    componentGroupOrders: Array<number>;
    dimBu: Array<number>;
    dimension: number;
    family: 'pso' | 'psp';
    fieldSize: string;
    green: Array<Array<Array<[number, string, string]> | string>>;
    greenRows: number;
    rationalClasses: Array<[number, number]>;
    torusBipartitions: Array<Array<Array<Array<Array<number> | number>>>>;
    unipotent: Array<Array<Array<[number, string, string]> | string>>;
    unipotentRows: number;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialEncoding: string;
  relation: string;
  schema: 'chevie-exact-laurent-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type ClassicalBcFixture = {
  basis: Array<string>;
  cases: Array<{
    classNames: Array<string>;
    classPartitions: Array<Array<number>>;
    classSizes: Array<Array<[number, string, string]> | string>;
    columnNames: Array<string>;
    componentGroupOrders: Array<number>;
    dimBu: Array<number>;
    dimension: number;
    family: 'pso' | 'psp' | 'csp';
    fieldSize: string;
    green: Array<Array<Array<[number, string, string]> | string>>;
    greenRows: number;
    rationalClasses: Array<[number, number]>;
    torusBipartitions: Array<Array<Array<Array<Array<number> | number>>>>;
    unipotent: Array<Array<Array<[number, string, string]> | string>>;
    unipotentRows: number;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialEncoding: string;
  relation: string;
  schema: 'chevie-exact-laurent-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type ClassicalCharacteristicTwoFixture = {
  cases: Array<{
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    columnNames: Array<string>;
    dimension: number;
    family:
      | 'sp'
      | 'psp'
      | 'csp'
      | 'sl'
      | 'pgl'
      | 'gl'
      | 'pso'
      | 'so'
      | 'spin'
      | 'gpin'
      | 'cso'
      | 'halfspin';
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<number>>;
      componentClassNames: Array<string>;
      dimBu: number;
      epsilonZeroParts: Array<number>;
      name: string;
      partition: Array<number>;
    }>;
    green: Array<Array<Array<[number, string, string]>>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, string, string]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, string, string]>>>;
    rank: number;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    rowDegeneracies: Array<null | number>;
    rowParameters: Array<Array<number | Array<number>>>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceGreenClassNames: Array<Array<string>>;
    sourceUnipotentNames: Array<string>;
    specializations: Array<{
      characteristic: number;
      classSizes: Array<string>;
      fieldSize: string;
      frobeniusPower: number;
      green: Array<Array<string>>;
      unipotent: Array<Array<string>>;
    }>;
    springerSeries: Array<{
      almostCharacterRows: Array<number>;
      defect: null | number;
      hc: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeRank: number;
      scalars: Array<number>;
    }>;
    symbolDegeneracies: Array<null | number>;
    type: string;
    unipotent: Array<Array<Array<[number, string, string]>>>;
    unipotentPartitions: Array<Array<number>>;
    unipotentRowNames: Array<string>;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  oracleLimitations: Array<{
    actual: string;
    api: string;
    characteristic: number;
    difference: string;
    expected: string;
    family: 'D';
    fieldSize: string;
    observedEntry: string;
    observedForm: string;
    rank: number;
    reason: string;
    sourceScalarType: string;
  }>;
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-classical-p2-values-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type ClassicalClassMetadataFixture = {
  cases: Array<{
    characteristic: number;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentClassNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      epsilonZeroParts?: Array<number>;
      name: string;
      partition: Array<number>;
    }>;
    closureCovers: Array<Array<number>>;
    dimension: number;
    family: 'pso' | 'so' | 'spin' | 'gpin' | 'sp' | 'psp' | 'csp' | 'cso' | 'halfspin';
    fieldSize: number;
    rootRank: number;
    semisimpleRank: number;
    springerSeries: Array<{
      centralCharacter: Array<{ exponent: number; order: number }>;
      defect: number;
      harishChandraSeries: number | null;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
  }>;
  conventions: string;
  generator: string;
  schema: 'chevie-classical-class-metadata-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type ClassicalDEightP2Fixture = {
  cases: Array<{
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    columnNames: Array<string>;
    dimension: number;
    family: 'pso' | 'so' | 'spin' | 'cso' | 'gpin' | 'halfspin';
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<number>>;
      componentClassNames: Array<string>;
      dimBu: number;
      epsilonZeroParts: Array<number>;
      name: string;
      partition: Array<number>;
    }>;
    green: Array<Array<Array<[number, string, string]>>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, string, string]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, string, string]>>>;
    rank: number;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    rowDegeneracies: Array<null | number>;
    rowParameters: Array<Array<Array<number>>>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceGreenClassNames: Array<Array<string>>;
    sourceUnipotentNames: Array<string>;
    specializations: Array<{
      characteristic: number;
      classSizes: Array<string>;
      fieldSize: string;
      frobeniusPower: number;
      green: Array<Array<string>>;
      unipotent: Array<Array<string>>;
    }>;
    springerSeries: Array<{
      almostCharacterRows: Array<number>;
      defect: number;
      hc: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeRank: number;
      scalars: Array<number>;
    }>;
    symbolDegeneracies: Array<number | null>;
    type: string;
    unipotent: Array<Array<Array<[number, string, string]>>>;
    unipotentPartitions: Array<never>;
    unipotentRowNames: Array<string>;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  coefficientBasis: Array<string>;
  controls: Array<{ dimension: number; family: 'pso'; sha256: string }>;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  polynomialVariable: string;
  regressions: Array<{
    column: number;
    difference: string;
    dimension: number;
    expected: string;
    family: 'pso' | 'so' | 'spin' | 'cso' | 'gpin' | 'halfspin';
    fieldSize: string;
    iccBlocks: number;
    legacy: string;
    legacyReproduction: string;
    legacyScalarType: string;
    patched: string;
    patchedScalarType: string;
    reflectionDegrees: Array<number>;
    row: number;
  }>;
  schema: 'chevie-split-d-eight-p2-v1';
  source: {
    license: string;
    notice: string;
    patch: { file: string; patchedSourceSha256: string; sha256: string };
    project: string;
    revision: string;
    url: string;
  };
  status: string;
};

export type ClassicalDFixture = {
  basis: Array<string>;
  cases: Array<{
    classNames: Array<string>;
    classPartitions: Array<Array<number>>;
    classSizes: Array<Array<[number, string, string]> | string>;
    columnNames: Array<string>;
    componentGroupOrders: Array<number>;
    dimBu: Array<number>;
    dimension: number;
    family: 'pso' | 'cso';
    fieldSize: string;
    green: Array<Array<Array<[number, string, string]> | string>>;
    greenRows: number;
    rationalClasses: Array<[number, number]>;
    springerSeries: Array<{
      defect: number;
      localSystems: Array<[number, number]>;
      relativeRank: number;
    }>;
    symbolDegeneracies: Array<number | null>;
    torusBipartitions: Array<Array<Array<number>>>;
    torusDegeneracies: Array<null | number>;
    unipotent: Array<Array<Array<[number, string, string]> | string>>;
    unipotentRows: number;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialEncoding: string;
  relation: string;
  schema: 'chevie-exact-laurent-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type ClassicalFieldMetadataFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    characteristic: number;
    coset: boolean;
    dimension: number;
    family:
      | 'sp'
      | 'psp'
      | 'csp'
      | 'so'
      | 'pso'
      | 'so-'
      | 'pso-'
      | 'sp-identity'
      | 'csp-inverse'
      | 'so-torus'
      | 'sp-reordered'
      | 'so-shear'
      | 'spin'
      | 'halfspin';
    fields: Array<{
      classes: Array<{
        componentCharacterNames: Array<string>;
        componentClassNames: Array<string>;
        componentGroupOrder: number;
        dimBu: number;
        dimension: number;
        epsilonZeroParts: Array<number>;
        name: string;
        partition: Array<number>;
      }>;
      closureCovers: Array<Array<number>>;
      fieldSize: number;
      rationalClassCounts: Array<number>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
      springerSeries: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        defect: number;
        harishChandraSeries: number | null;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius?: Array<number>;
        relativeRank: number;
        sourceRelativeCartan: Array<Array<number>>;
        sourceRelativeFrame: Array<number>;
      }>;
    }>;
    formal: {
      classes: Array<{
        componentCharacterNames: Array<string>;
        componentClassNames: Array<string>;
        componentGroupOrder: number;
        dimBu: number;
        dimension: number;
        epsilonZeroParts: Array<number>;
        name: string;
        partition: Array<number>;
      }>;
      closureCovers: Array<Array<number>>;
      fieldSize: number;
      rationalClassCounts: Array<number>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
      springerSeries: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        defect: number;
        harishChandraSeries: number | null;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius?: Array<number>;
        relativeRank: number;
        sourceRelativeCartan: Array<Array<number>>;
        sourceRelativeFrame: Array<number>;
      }>;
    };
    rootRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
  }>;
  conventions: string;
  generator: string;
  schema: 'chevie-classical-fields-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type ClassicalSpFixture = {
  cases: Array<{
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    columnNames: Array<string>;
    dimension: number;
    family: 'sp' | 'psp' | 'csp';
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<number>>;
      componentClassNames: Array<string>;
      name: string;
      partition: Array<number>;
    }>;
    green: Array<Array<Array<[number, string, string]>>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, string, string]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, string, string]>>>;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    rowBipartitions: Array<Array<Array<number>>>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceGreenClassNames: Array<Array<string>>;
    sourceUnipotentNames: Array<string>;
    specializations: Array<{
      characteristic: number;
      classSizes: Array<string>;
      fieldSize: string;
      frobeniusPower: number;
      green: Array<Array<{ a: string; b: string; radicand: string }>>;
      unipotent: Array<Array<{ a: string; b: string; radicand: string }>>;
    }>;
    springerSeries: Array<{
      hc: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeRank: number;
    }>;
    unipotent: Array<Array<Array<[number, string, string]>>>;
    unipotentRowNames: Array<string>;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-symplectic-values-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type DeligneLusztigGlFixture = {
  cases: Array<{
    characterNames: Array<string>;
    characterPartitions: Array<Array<number>>;
    classes: Array<{
      centralizer: Array<[number, Array<string>]>;
      centralizerValues: Array<Array<[number, Array<string>]>>;
      classSize: Array<[number, Array<string>]>;
      leviFrobenius: Array<Array<number>>;
      leviSimpleRoots: Array<number>;
      multiplicity: Array<[number, Array<string>]>;
      parameter: Array<{ degree: number; partition: Array<number> }>;
      restriction: Array<Array<number>>;
      twistWord: Array<number>;
      values: Array<Array<[number, Array<string>]>>;
    }>;
    completeTypes: boolean;
    decomposition: Array<Array<number>>;
    degrees: Array<Array<[number, Array<string>]>>;
    dimension: number;
    groupOrder: Array<[number, Array<string>]>;
    torusPartitions: Array<Array<number>>;
    torusWords: Array<Array<number>>;
  }>;
  characterFormula: string;
  conventions: string;
  cyclotomicOrder: number;
  generator: string;
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-deligne-lusztig-gl-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
  sourceOverlay: { path: string; sha256: string };
};

export type EvenTwistedDHigherFixture = {
  cases: Array<{
    canonicalRegularCell: {
      expandedWord: Array<number>;
      foldedWord: Array<number>;
      heckeClass: number;
      negative: Array<never>;
      positive: Array<[number, string, string]>;
      rationalClass: number;
    };
    characteristic: number;
    columnNames: Array<string>;
    controls: Array<{
      dimension: number;
      family: 'pso-' | 'so-' | 'spin-' | 'cso-' | 'gpin-';
      frobenius: Array<Array<number>>;
      rootRank: number;
      simpleCoroots: Array<Array<number>>;
      simpleRoots: Array<Array<number>>;
    }>;
    dimension: number;
    family: 'pso-';
    freeCoefficients: Array<Array<string>>;
    harishChandraCharacterNumbers: Array<number>;
    heckeCharacterParameters: Array<Array<Array<number>>>;
    heckeCharacters: Array<Array<Array<[number, string, string]>>>;
    heckeParameters: Array<number>;
    heckeWords: Array<Array<number>>;
    localNonuniform: Array<Array<Array<[number, string, string]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUniformUnipotent: Array<Array<Array<[number, string, string]>>>;
    localUnipotent: Array<Array<Array<[number, string, string]>>>;
    negativeWitnesses: Array<{
      heckeClass: number;
      mask: number;
      polynomial: Array<[number, string, string]>;
      rationalClass: number;
      shiftedPolynomial: Array<[number, string, string]>;
      signs: Array<number>;
    }>;
    nonuniform: Array<Array<Array<[number, string, string]>>>;
    nonuniformAlmostSymbols: Array<Array<Array<number>>>;
    nonuniformDecomposition: Array<Array<string>>;
    nonuniformIndices: Array<number>;
    nonuniformNames: Array<string>;
    ordinaryDecomposition: Array<Array<string>>;
    rank: number;
    rationalClasses: Array<[number, number]>;
    relativeCharacters: Array<Array<string>>;
    sourceErrors: Array<string>;
    uniformUnipotent: Array<Array<Array<[number, string, string]>>>;
    unipotent: Array<Array<Array<[number, string, string]>>>;
    unipotentRowNames: Array<string>;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  greenInputs: Array<{
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    columnNames: Array<string>;
    dimension: number;
    family: 'pso-';
    frobenius: Array<Array<number>>;
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<number>>;
      componentClassNames: Array<string>;
      dimBu: number;
      epsilonZeroParts: Array<number>;
      name: string;
      partition: Array<number>;
    }>;
    green: Array<Array<Array<[number, string, string]>>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, string, string]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    rank: number;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    rowBipartitions: Array<Array<Array<number>>>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceGreenClassNames: Array<Array<string>>;
    sourceUnipotentNames: Array<string>;
    specializations: Array<{
      characteristic: number;
      classSizes: Array<string>;
      fieldSize: string;
      frobeniusPower: number;
      green: Array<Array<{ a: string; b: string; radicand: string }>>;
      unipotentError: string;
    }>;
    springerSeries: Array<{
      almostCharacterRows: Array<number>;
      hc: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeRank: number;
      scalars: Array<number>;
    }>;
    unipotentErrors: Array<string>;
    unipotentRowNames: Array<string>;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  greenSource: { license: string; notice: string; project: string; revision: string; url: string };
  mathematicalSources: Array<{ result: string; url: string }>;
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-even-twisted-d-higher-v1';
  status: string;
  symbolInputs: Array<{
    almostSeries: Array<Array<number>>;
    almostSymbols: Array<Array<Array<number>>>;
    fourier: Array<Array<string>>;
    rank: number;
    symbols: Array<Array<Array<number>>>;
    weylCharacterParameters: Array<Array<Array<number>>>;
    weylCharacters: Array<Array<string>>;
    weylClassParameters: Array<Array<Array<number>>>;
    weylClassSizes: Array<string>;
  }>;
};

export type EvenTwistedDRankEightFixture = {
  cases: Array<{
    canonicalRegularCell: {
      expandedWord: Array<number>;
      foldedWord: Array<number>;
      heckeClass: number;
      negative: Array<never>;
      positive: Array<[number, string, string]>;
      rationalClass: number;
    };
    characteristic: number;
    columnNames: Array<string>;
    comparisonCertificate: {
      anchor: number;
      kind: 'chevie-affine-sign-chain-v1';
      steps: Array<{
        index: number;
        orientation: -1 | 1;
        shiftedBound: Array<[number, string, string]>;
        tracePair: number;
      }>;
      tracePairs: Array<{ columns: Array<number>; heckeClass: number }>;
      width: number;
    };
    controls: Array<{
      dimension: number;
      family: 'pso-' | 'so-' | 'spin-' | 'cso-' | 'gpin-';
      frobenius: Array<Array<number>>;
      rootRank: number;
      simpleCoroots: Array<Array<number>>;
      simpleRoots: Array<Array<number>>;
    }>;
    dimension: number;
    family: 'pso-';
    freeCoefficients: Array<Array<string>>;
    harishChandraCharacterNumbers: Array<number>;
    heckeCharacterParameters: Array<Array<Array<number>>>;
    heckeCharacters: Array<Array<Array<[number, string, string]>>>;
    heckeParameters: Array<number>;
    heckeWords: Array<Array<number>>;
    localNonuniform: Array<Array<Array<[number, string, string]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUniformUnipotent: Array<Array<Array<[number, string, string]>>>;
    localUnipotent: Array<Array<Array<[number, string, string]>>>;
    nonuniform: Array<Array<Array<[number, string, string]>>>;
    nonuniformAlmostSymbols: Array<Array<Array<number>>>;
    nonuniformDecomposition: Array<Array<string>>;
    nonuniformIndices: Array<number>;
    nonuniformNames: Array<string>;
    ordinaryDecomposition: Array<Array<string>>;
    rank: number;
    rationalClasses: Array<[number, number]>;
    relativeCharacters: Array<Array<string>>;
    sourceErrors: Array<string>;
    uniformUnipotent: Array<Array<Array<[number, string, string]>>>;
    unipotent: Array<Array<Array<[number, string, string]>>>;
    unipotentRowNames: Array<string>;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  certificateRelation: string;
  certificateVariable: string;
  coefficientBasis: Array<string>;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  greenInputs: Array<{
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    columnNames: Array<string>;
    dimension: number;
    family: 'pso-';
    frobenius: Array<Array<number>>;
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<number>>;
      componentClassNames: Array<string>;
      dimBu: number;
      epsilonZeroParts: Array<number>;
      name: string;
      partition: Array<number>;
    }>;
    green: Array<Array<Array<[number, string, string]>>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, string, string]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    rank: number;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    rowBipartitions: Array<Array<Array<number>>>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceGreenClassNames: Array<Array<string>>;
    sourceUnipotentNames: Array<string>;
    specializations: Array<{
      characteristic: number;
      classSizes: Array<string>;
      fieldSize: string;
      frobeniusPower: number;
      green: Array<Array<{ a: string; b: string; radicand: string }>>;
      unipotentError: string;
    }>;
    springerSeries: Array<{
      almostCharacterRows: Array<number>;
      hc: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeRank: number;
      scalars: Array<number>;
    }>;
    unipotentErrors: Array<string>;
    unipotentRowNames: Array<string>;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  greenSource: { license: string; notice: string; project: string; revision: string; url: string };
  mathematicalSources: Array<{ result: string; url: string }>;
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-even-twisted-d-higher-v1';
  status: string;
  symbolInputs: Array<never>;
};

export type EvenTwistedDValuesFixture = {
  cases: Array<{
    characteristic: number;
    columnNames: Array<string>;
    controls: Array<{
      dimension: number;
      family: 'pso-' | 'so-' | 'spin-' | 'cso-' | 'gpin-';
      frobenius: Array<Array<number>>;
      rootRank: number;
      simpleCoroots: Array<Array<number>>;
      simpleRoots: Array<Array<number>>;
    }>;
    dimension: number;
    family: 'pso-';
    localNonuniform: Array<Array<Array<[number, string, string]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, string, string]>>>;
    nonuniform: Array<Array<Array<[number, string, string]>>>;
    nonuniformDecomposition: Array<Array<string>>;
    nonuniformNames: Array<string>;
    ordinaryDecomposition: Array<Array<string>>;
    rank: number;
    rationalClasses: Array<[number, number]>;
    unipotent: Array<Array<Array<[number, string, string]>>>;
    unipotentRowNames: Array<string>;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  greenSource: { license: string; notice: string; project: string; revision: string; url: string };
  mathematicalSources: Array<{ authors: string; result: string; url: string }>;
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-even-twisted-d-reconstruction-v1';
  status: string;
};

export type F4BadClassMetadataFixture = {
  cases: Array<{
    canonicalRoots: Array<number>;
    characteristic: number;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentClassNames: Array<string>;
      componentGroupCenterInvariantFactors: Array<number>;
      componentGroupInvariantFactors?: Array<number>;
      componentGroupIsAbelian: boolean;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    coefficientModulus: Array<string>;
    coefficientOrder: number;
    components: Array<{
      characters: Array<Array<Array<string>>>;
      classSizes: Array<number>;
      elementOrderCounts: Array<Array<number>>;
      generatorPowers?: Array<number>;
      identityClass: number;
      trivialCharacter: number;
    }>;
    fields: Array<{
      fieldSize: number;
      metadata: {
        closureCovers: Array<Array<number>>;
        rationalClassCounts: Array<number>;
        rationalClassNames: Array<string>;
        rationalClasses: Array<[number, number]>;
        springerSeries: Array<{
          centralCharacter: Array<never>;
          characterNames: Array<string>;
          defect: number;
          harishChandraSeries: number;
          levi: Array<number>;
          localSystems: Array<[number, number]>;
          relativeCartan: Array<Array<number>>;
          relativeRank: number;
        }>;
      };
    }>;
    frame: string;
    metadata: {
      closureCovers: Array<Array<number>>;
      rationalClassCounts: Array<number>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
      springerSeries: Array<{
        centralCharacter: Array<never>;
        characterNames: Array<string>;
        defect: number;
        harishChandraSeries: number;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
      }>;
    };
    permutation: Array<number>;
    rootRank: number;
    semisimpleRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceClassNames: Array<string>;
    weightedDynkin: Array<Array<number> | null>;
    weylCharacters: Array<{
      carter: string;
      degree: number;
      kondo: string;
      simpleReflectionTraces: Array<string>;
    }>;
  }>;
  coefficientBasis: string;
  conventions: string;
  generator: string;
  independentReferences: Array<{ check: string; title: string; url: string }>;
  schema: 'chevie-f4-bad-class-metadata-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type F4BadGreenIccFixture = {
  cases: Array<{
    canonicalRoots: Array<number>;
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentClassNames: Array<string>;
      componentGroupCenterInvariantFactors: Array<number>;
      componentGroupInvariantFactors?: Array<number>;
      componentGroupIsAbelian: boolean;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    coefficientModulus: Array<string>;
    coefficientOrder: number;
    columnNames: Array<string>;
    components: Array<{
      characters: Array<Array<Array<string>>>;
      classSizes: Array<number>;
      identityClass: number;
      trivialCharacter: number;
    }>;
    frame: string;
    green: Array<Array<Array<[number, string, string]>>>;
    icc: Array<{
      L: Array<Array<Array<[number, string, string]>>>;
      blocks: Array<Array<number>>;
      centralCharacter: Array<never>;
      columnNames: Array<string>;
      dimBu: Array<number>;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      omega: Array<Array<Array<[number, string, string]>>>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
      rowNames: Array<string>;
      scalar: Array<Array<Array<[number, string, string]>>>;
      series: number;
      specializations: Array<{
        L: Array<Array<string>>;
        fieldSize: number;
        omega: Array<Array<string>>;
        scalar: Array<Array<string>>;
      }>;
    }>;
    localGreen: Array<Array<Array<[number, string, string]>>>;
    localSystems: Array<[number, number]>;
    permutation: Array<number>;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    rowNames: Array<string>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    specializations: Array<{
      classSizes: Array<string>;
      fieldSize: number;
      green: Array<Array<Array<string>>>;
    }>;
    springerSeries: Array<{
      centralCharacter: Array<never>;
      characterNames: Array<string>;
      defect: number;
      harishChandraSeries: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
  }>;
  coefficientBasis: string;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-cyclotomic-laurent-v1';
  schema: 'chevie-f4-bad-green-icc-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceOverlay: { path: string; sha256: string; uclSha256: string };
};

export type F4BadUnipotentValuesFixture = {
  cases: Array<{
    canonicalRoots: Array<number>;
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentClassNames: Array<string>;
      componentGroupCenterInvariantFactors: Array<number>;
      componentGroupInvariantFactors?: Array<number>;
      componentGroupIsAbelian: boolean;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    coefficientModulus: Array<string>;
    coefficientOrder: number;
    columnNames: Array<string>;
    components: Array<{
      characters: Array<Array<Array<string>>>;
      classSizes: Array<number>;
      identityClass: number;
      trivialCharacter: number;
    }>;
    frame: string;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, string, string]>>>;
    permutation: Array<number>;
    rationalClasses: Array<[number, number]>;
    regularComponentColumns: Array<number>;
    rootRank: number;
    rowNames: Array<string>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    specializations: Array<{
      classSizes: Array<string>;
      fieldSize: number;
      localUnipotent: Array<Array<Array<string>>>;
      unipotent: Array<Array<Array<string>>>;
    }>;
    springerAlmostCharacterRows: Array<Array<number>>;
    springerSeries: Array<{
      centralCharacter: Array<never>;
      characterNames: Array<string>;
      defect: number;
      harishChandraSeries: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
    unipotent: Array<Array<Array<[number, string, string]>>>;
  }>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-cyclotomic-laurent-v1';
  schema: 'chevie-f4-bad-unipotent-values-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceOverlay: { path: string; sha256: string; uclSha256: string };
};

export type F4ClassMetadataFixture = {
  cases: Array<{
    canonicalRoots: Array<number>;
    characteristic: number;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentClassNames: Array<string>;
      componentGroupCenterInvariantFactors: Array<number>;
      componentGroupInvariantFactors?: Array<number>;
      componentGroupIsAbelian: boolean;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    components: Array<{
      characters: Array<Array<string>>;
      classSizes: Array<number>;
      identityClass: number;
      trivialCharacter: number;
    }>;
    fields: Array<{
      fieldSize: number;
      metadata: {
        closureCovers: Array<Array<number>>;
        rationalClassCounts: Array<number>;
        rationalClassNames: Array<string>;
        rationalClasses: Array<[number, number]>;
        springerSeries: [
          {
            centralCharacter: Array<never>;
            characterNames: Array<string>;
            defect: number;
            harishChandraSeries: number;
            levi: Array<number>;
            localSystems: Array<[number, number]>;
            relativeCartan: Array<Array<number>>;
            relativeRank: number;
          },
          {
            centralCharacter: Array<never>;
            characterNames: Array<string>;
            defect: number;
            harishChandraSeries: number;
            levi: Array<number>;
            localSystems: Array<[number, number]>;
            relativeCartan: Array<number>;
            relativeRank: number;
          },
        ];
      };
    }>;
    frame: string;
    metadata: {
      closureCovers: Array<Array<number>>;
      rationalClassCounts: Array<number>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
      springerSeries: [
        {
          centralCharacter: Array<never>;
          characterNames: Array<string>;
          defect: number;
          harishChandraSeries: number;
          levi: Array<number>;
          localSystems: Array<[number, number]>;
          relativeCartan: Array<Array<number>>;
          relativeRank: number;
        },
        {
          centralCharacter: Array<never>;
          characterNames: Array<string>;
          defect: number;
          harishChandraSeries: number;
          levi: Array<number>;
          localSystems: Array<[number, number]>;
          relativeCartan: Array<number>;
          relativeRank: number;
        },
      ];
    };
    permutation: Array<number>;
    rootRank: number;
    semisimpleRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceClassNames: Array<string>;
    weightedDynkin: Array<Array<number>>;
    weylCharacters: Array<{
      carter: string;
      degree: number;
      kondo: string;
      simpleReflectionTraces: Array<string>;
    }>;
  }>;
  conventions: string;
  generator: string;
  schema: 'chevie-f4-class-metadata-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type F4GreenIccFixture = {
  cases: Array<{
    canonicalRoots: Array<number>;
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentClassNames: Array<string>;
      componentGroupCenterInvariantFactors: Array<number>;
      componentGroupInvariantFactors?: Array<number>;
      componentGroupIsAbelian: boolean;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    columnNames: Array<string>;
    components: Array<{
      characters: Array<Array<string>>;
      classSizes: Array<number>;
      identityClass: number;
      trivialCharacter: number;
    }>;
    frame: string;
    green: Array<Array<Array<[number, string, string]>>>;
    icc: [
      {
        L: Array<Array<Array<[number, string, string]>>>;
        blocks: Array<Array<number>>;
        centralCharacter: Array<never>;
        columnNames: Array<string>;
        dimBu: Array<number>;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        omega: Array<Array<Array<[number, string, string]>>>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
        rowNames: Array<string>;
        scalar: Array<Array<Array<[number, string, string]>>>;
        series: number;
        specializations: Array<{
          L: Array<Array<string>>;
          fieldSize: number;
          omega: Array<Array<string>>;
          scalar: Array<Array<string>>;
        }>;
      },
      {
        L: Array<Array<Array<[number, string, string]>>>;
        blocks: Array<Array<number>>;
        centralCharacter: Array<never>;
        columnNames: Array<string>;
        dimBu: Array<number>;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        omega: Array<Array<Array<[number, string, string]>>>;
        relativeCartan: Array<number>;
        relativeRank: number;
        rowNames: Array<string>;
        scalar: Array<Array<Array<[number, string, string]>>>;
        series: number;
        specializations: Array<{
          L: Array<Array<string>>;
          fieldSize: number;
          omega: Array<Array<string>>;
          scalar: Array<Array<string>>;
        }>;
      },
    ];
    localGreen: Array<Array<Array<[number, string, string]>>>;
    localSystems: Array<[number, number]>;
    permutation: Array<number>;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    rowNames: Array<string>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    specializations: Array<{
      classSizes: Array<string>;
      fieldSize: number;
      green: Array<Array<string>>;
    }>;
    springerSeries: [
      {
        centralCharacter: Array<never>;
        characterNames: Array<string>;
        defect: number;
        harishChandraSeries: number;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
      },
      {
        centralCharacter: Array<never>;
        characterNames: Array<string>;
        defect: number;
        harishChandraSeries: number;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<number>;
        relativeRank: number;
      },
    ];
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-f4-green-icc-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceOverlay: { path: string; sha256: string; uclSha256: string };
  weyl: {
    characterNames: Array<string>;
    characters: Array<Array<string>>;
    classNames: Array<string>;
    classSizes: Array<string>;
    determinantIndex: number;
    fakeDegrees: Array<Array<[number, string, string]>>;
    kondoNames: Array<string>;
    order: string;
  };
};

export type F4UnipotentFixture = {
  characters: Array<{
    almostHarishChandraSeries: Array<{
      characterIndices: Array<number>;
      cuspidalName: string;
      frobeniusEigenvalue: { exponent: number; order: number };
      levi: Array<number>;
      parameterExponents: Array<never>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
    canonicalRoots: Array<number>;
    characters: Array<{
      A: number;
      a: number;
      degree: Array<[number, string, string]>;
      fakeDegree: Array<[number, string, string]>;
      frobeniusEigenvalue: { exponent: number; order: number };
      name: string;
      parameter:
        | { cuspidalName: string; kind: 'harishChandra'; relativeParameter: Array<number> }
        | {
            cuspidalName: string;
            kind: 'harishChandraBipartition';
            relativeParameter: Array<Array<number>>;
          };
    }>;
    degreeSpecializations: Array<{ degrees: Array<string>; fieldSize: number }>;
    families: Array<{
      characterIndices: Array<number>;
      cospecialCharacter: number;
      fourier: Array<Array<{ a: string; b: string }>>;
      labels: Array<string>;
      name: string;
      specialCharacter: number;
    }>;
    family: 'F4';
    frame: string;
    harishChandraSeries: Array<{
      characterIndices: Array<number>;
      cuspidalName: string;
      frobeniusEigenvalue: { exponent: number; order: number };
      levi: Array<number>;
      parameterExponents: Array<number>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
    parameters: Array<never>;
    permutation: Array<number>;
    rootRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceFamilyOrder: Array<Array<number>>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-f4-unipotent-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceOverlay: { path: string; sha256: string; uclSha256: string };
  status: string;
  values: Array<{
    canonicalRoots: Array<number>;
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentClassNames: Array<string>;
      componentGroupCenterInvariantFactors: Array<number>;
      componentGroupInvariantFactors?: Array<number>;
      componentGroupIsAbelian: boolean;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    columnNames: Array<string>;
    components: Array<{
      characters: Array<Array<string>>;
      classSizes: Array<number>;
      identityClass: number;
      trivialCharacter: number;
    }>;
    frame: string;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, string, string]>>>;
    permutation: Array<number>;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    rowNames: Array<string>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    specializations: Array<{
      classSizes: Array<string>;
      fieldSize: number;
      localUnipotent: Array<Array<string>>;
      unipotent: Array<Array<string>>;
    }>;
    springerAlmostCharacterRows: Array<Array<number>>;
    springerSeries: [
      {
        centralCharacter: Array<never>;
        characterNames: Array<string>;
        defect: number;
        harishChandraSeries: number;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
      },
      {
        centralCharacter: Array<never>;
        characterNames: Array<string>;
        defect: number;
        harishChandraSeries: number;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<number>;
        relativeRank: number;
      },
    ];
    unipotent: Array<Array<Array<[number, string, string]>>>;
  }>;
};

export type FactorCycleLeviFixture = {
  cases: Array<
    | {
        F: Array<Array<number>>;
        coset: true;
        degreeIndex: Array<[number, string, string]>;
        degreeIndexAtField: string;
        fieldSize: number;
        frame: string;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'harishChandra';
        leviCoroots: Array<Array<number>>;
        leviFrobenius: Array<Array<number>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        name: string;
        nativeLeviFrobenius: Array<Array<number>>;
        orbitData: Array<{
          extensionDegree: number;
          reference: {
            F: Array<Array<number>>;
            coset: boolean;
            degreeIndex: Array<[number, string, string]>;
            inducedDegrees: Array<Array<[number, string, string]>>;
            induction: Array<Array<Array<[number, string, string]>>>;
            leviCoroots: Array<Array<number>>;
            leviFrobenius: Array<Array<number>>;
            leviRoots: Array<Array<number>>;
            leviSimpleRoots: Array<number>;
            nativeLeviFrobenius: Array<Array<number>>;
            principalSourceIndices: Array<number>;
            principalTargetIndices: Array<number>;
            principalWeylInduction: Array<Array<Array<[number, string, string]>>> | null;
            rank: number;
            restriction: Array<Array<Array<[number, string, string]>>>;
            simpleCoroots: Array<Array<number>>;
            simpleRoots: Array<Array<number>>;
            sourceCharacters: Array<{
              A: number;
              a: number;
              degree: Array<[number, string, string]>;
              fakeDegree: Array<[number, string, string]>;
              frobeniusEigenvalue: { exponent: number; order: number };
              name: string;
              parameterTuple: Array<[string, Array<number | Array<number>>]>;
            }>;
            targetCharacters: Array<{
              A: number;
              a: number;
              degree: Array<[number, string, string]>;
              fakeDegree: Array<[number, string, string]>;
              frobeniusEigenvalue: { exponent: number; order: number };
              name: string;
              parameterTuple: Array<[string, Array<number | Array<number>>]>;
            }>;
            twistWord: Array<never>;
            verifiedInduction: Array<Array<Array<[number, string, string]>>>;
          };
          returnFrobenius: Array<Array<number>>;
          returnWord: Array<never>;
          rootCycle: Array<Array<number>>;
        }>;
        principalSourceIndices: Array<never>;
        principalTargetIndices: Array<never>;
        principalWeylInduction: null;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        sourceCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number | Array<number>>]>;
        }>;
        sourceOrbitOrder: Array<number>;
        targetCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number | Array<number>>]>;
        }>;
        targetDegreesAtField: Array<string>;
        targetOrbitOrder: Array<number>;
        twistWord: Array<never>;
        verifiedInduction: Array<Array<Array<[number, string, string]>>>;
      }
    | {
        F: Array<Array<number>>;
        coset: true;
        degreeIndex: Array<[number, string, string]>;
        degreeIndexAtField: string;
        fieldSize: number;
        frame: string;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'lusztig';
        leviCoroots: Array<Array<number>>;
        leviFrobenius: Array<Array<number>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        name: string;
        nativeLeviFrobenius: Array<Array<number>>;
        orbitData: Array<{
          extensionDegree: number;
          reference: {
            F: Array<Array<number>>;
            coset: boolean;
            degreeIndex: Array<[number, string, string]>;
            inducedDegrees: Array<Array<[number, string, string]>>;
            induction: Array<Array<Array<[number, string, string]>>>;
            leviCoroots: Array<Array<number>>;
            leviFrobenius: Array<Array<number>>;
            leviRoots: Array<Array<number>>;
            leviSimpleRoots: Array<number>;
            nativeLeviFrobenius: Array<Array<number>>;
            principalSourceIndices: Array<never>;
            principalTargetIndices: Array<never>;
            principalWeylInduction: null;
            rank: number;
            restriction: Array<Array<Array<[number, string, string]>>>;
            simpleCoroots: Array<Array<number>>;
            simpleRoots: Array<Array<number>>;
            sourceCharacters: Array<{
              A: number;
              a: number;
              degree: Array<[number, string, string]>;
              fakeDegree: Array<[number, string, string]>;
              frobeniusEigenvalue: { exponent: number; order: number };
              name: string;
              parameterTuple: Array<[string, Array<number>]>;
            }>;
            targetCharacters: Array<{
              A: number;
              a: number;
              degree: Array<[number, string, string]>;
              fakeDegree: Array<[number, string, string]>;
              frobeniusEigenvalue: { exponent: number; order: number };
              name: string;
              parameterTuple: Array<[string, Array<number | Array<number>>]>;
            }>;
            twistWord: Array<number>;
            verifiedInduction: Array<Array<Array<[number, string, string]>>>;
          };
          returnFrobenius: Array<Array<number>>;
          returnWord: Array<number>;
          rootCycle: Array<Array<number>>;
        }>;
        principalSourceIndices: Array<never>;
        principalTargetIndices: Array<never>;
        principalWeylInduction: null;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        sourceCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number>]>;
        }>;
        sourceOrbitOrder: Array<number>;
        targetCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number | Array<number>>]>;
        }>;
        targetDegreesAtField: Array<string>;
        targetOrbitOrder: Array<number>;
        twistWord: Array<number>;
        verifiedInduction: Array<Array<Array<[number, string, string]>>>;
      }
  >;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-factor-cycle-levi-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type FactorCycleTablesFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    characteristic: number;
    dimension: number;
    extensionDegree: number;
    fieldSize: number;
    fixedReference: null | {
      F: Array<Array<number>>;
      catalog: {
        almostHarishChandraSeries: Array<{
          characterIndices: Array<number>;
          cuspidalName: string;
          frobeniusEigenvalue: { exponent: number; order: number };
          levi: Array<number>;
          parameterExponents: Array<never>;
          relativeCartan: Array<Array<Array<string>>>;
          relativeRank: number;
        }>;
        characters: Array<{
          ATwice: number;
          aTwice: number;
          degree: Array<[number, Array<string>]>;
          fakeDegree: Array<[number, Array<string>]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: { kind: 'partition'; parts: Array<number> };
        }>;
        families: Array<{
          characterIndices: Array<number>;
          cospecialCharacter: number;
          fourier: Array<Array<Array<string>>>;
          labels: Array<string>;
          name: string;
          specialCharacter: number;
        }>;
        harishChandraSeries: Array<{
          characterIndices: Array<number>;
          cuspidalName: string;
          frobeniusEigenvalue: { exponent: number; order: number };
          levi: Array<number>;
          parameterExponents: Array<number>;
          relativeCartan: Array<Array<Array<string>>>;
          relativeRank: number;
        }>;
      };
      classSizes: Array<Array<[number, Array<string>]>>;
      classes: Array<{
        characters: Array<Array<Array<string>>>;
        componentCharacterNames: Array<string>;
        componentClassNames: Array<string>;
        componentClassSizes: Array<number>;
        componentGroupOrder: number;
        dimBu: number;
        dimension: number;
        name: string;
        partition: Array<number>;
      }>;
      closure: Array<Array<number>>;
      green: Array<Array<Array<[number, Array<string>]>>>;
      localGreen: Array<Array<Array<[number, Array<string>]>>>;
      localSystems: Array<[number, number]>;
      localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
      rank: number;
      rationalClasses: Array<[number, number]>;
      ree: false;
      series: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        greenClassNames: Array<string>;
        greenWords: Array<Array<number>>;
        hc: number;
        icc: {
          L: Array<Array<Array<[number, Array<string>]>>>;
          dimBu: Array<number>;
          omega: Array<Array<Array<[number, Array<string>]>>>;
          scalar: Array<Array<Array<[number, Array<string>]>>>;
        };
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
      }>;
      simpleCoroots: Array<Array<number>>;
      simpleRoots: Array<Array<number>>;
      unipotent: Array<Array<Array<[number, Array<string>]>>>;
    };
    geometric: {
      closure: Array<Array<number>>;
      componentOrders: Array<number>;
      dimBu: Array<number>;
      names: Array<string>;
      series: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        localSystems: Array<[number, number]>;
      }>;
    };
    name: string;
    native: {
      catalog: {
        A: Array<number>;
        a: Array<number>;
        degrees: Array<Array<[number, Array<string>]>>;
        fakeDegrees: Array<Array<[number, Array<string>]>>;
        names: Array<string>;
        parameters: Array<Array<Array<number>>>;
        phases: Array<{ exponent: number; order: number }>;
      };
      classNames: Array<string>;
      classSizes: Array<Array<[number, Array<string>]>>;
      componentCharacters: Array<Array<Array<Array<string>>>>;
      componentNames: Array<Array<string>>;
      green: Array<Array<Array<[number, Array<string>]>>>;
      greenWords: Array<Array<Array<number>>>;
      localGreen: Array<Array<Array<[number, Array<string>]>>>;
      localSystems: Array<[number, number]>;
      localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
      rationalClasses: Array<[number, number]>;
      series: Array<{
        L: Array<Array<Array<[number, Array<string>]>>>;
        centralCharacter: Array<{ exponent: number; order: number }>;
        dimBu: Array<number>;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        omega: Array<Array<Array<[number, Array<string>]>>>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: Array<number>;
        relativeRank: number;
        scalar: Array<Array<Array<[number, Array<string>]>>>;
      }>;
      unipotent: Array<Array<Array<[number, Array<string>]>>>;
      zeroCentralSeries: Array<number>;
    };
    rank: number;
    reference: {
      F: Array<Array<number>>;
      catalog: {
        almostHarishChandraSeries: Array<{
          characterIndices: Array<number>;
          cuspidalName: string;
          frobeniusEigenvalue: { exponent: number; order: number };
          levi: Array<number>;
          parameterExponents: Array<number>;
          relativeCartan: Array<Array<Array<string>>>;
          relativeFrobenius?: Array<number>;
          relativeRank: number;
        }>;
        characters: Array<{
          ATwice: number;
          aTwice: number;
          degree: Array<[number, Array<string>]>;
          fakeDegree: Array<[number, Array<string>]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: { kind: 'partition'; parts: Array<number> };
        }>;
        families: Array<{
          characterIndices: Array<number>;
          cospecialCharacter: number;
          fourier: Array<Array<Array<string>>>;
          labels: Array<string>;
          name: string;
          specialCharacter: number;
        }>;
        harishChandraSeries: Array<{
          characterIndices: Array<number>;
          cuspidalName: string;
          frobeniusEigenvalue: { exponent: number; order: number };
          levi: Array<number>;
          parameterExponents: Array<number>;
          relativeCartan: Array<Array<Array<string>>>;
          relativeRank: number;
        }>;
      };
      classSizes: Array<Array<[number, Array<string>]>>;
      classes: Array<{
        characters: Array<Array<Array<string>>>;
        componentCharacterNames: Array<string>;
        componentClassNames: Array<string>;
        componentClassSizes: Array<number>;
        componentGroupOrder: number;
        dimBu: number;
        dimension: number;
        name: string;
        partition: Array<number>;
      }>;
      closure: Array<Array<number>>;
      green: Array<Array<Array<[number, Array<string>]>>>;
      localGreen: Array<Array<Array<[number, Array<string>]>>>;
      localSystems: Array<[number, number]>;
      localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
      rank: number;
      rationalClasses: Array<[number, number]>;
      ree: false;
      series: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        greenClassNames: Array<string>;
        greenWords: Array<Array<number>>;
        hc: number;
        icc: {
          L: Array<Array<Array<[number, Array<string>]>>>;
          dimBu: Array<number>;
          omega: Array<Array<Array<[number, Array<string>]>>>;
          scalar: Array<Array<Array<[number, Array<string>]>>>;
        };
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: Array<number>;
        relativeRank: number;
      }>;
      simpleCoroots: Array<Array<number>>;
      simpleRoots: Array<Array<number>>;
      unipotent: Array<Array<Array<[number, Array<string>]>>>;
    };
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
  }>;
  conventions: string;
  cyclotomicOrder: number;
  generator: string;
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-factor-cycle-tables-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
  sourceOverlay: { path: string; sha256: string };
};

export type G2Characteristic2Fixture = {
  basis: Array<string>;
  cases: Array<{
    characteristic: number;
    classSizes: Array<Array<[number, string, string]> | string>;
    classes: Array<Array<number>>;
    columnNames: Array<string>;
    fieldSize: string;
    fourierRows: Array<Array<number>>;
    geometricClasses: Array<{
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
    }>;
    green: Array<Array<Array<[number, string, string]> | string>>;
    normalization: string;
    qMod3: 1 | 2;
    springerSeries: Array<{ localSystems: Array<[number, number]>; relativeRank: number }>;
    unipotent: Array<Array<Array<[number, string, string]> | string>>;
    weylClassNames: Array<string>;
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialEncoding: string;
  relation: string;
  schema: 'chevie-exact-laurent-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type G2Characteristic3Fixture = {
  basis: Array<string>;
  cases: Array<{
    basis: Array<string>;
    characteristic: number;
    classSizes: Array<Array<[number, string, string]> | { a: string; b: string }>;
    classes: Array<Array<number>>;
    columnNames: Array<string>;
    fieldSize: string;
    geometricClasses: Array<{
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
    }>;
    green: Array<Array<Array<[number, string, string]> | { a: string; b: string }>>;
    relation: string;
    springerSeries: Array<{ localSystems: Array<[number, number]>; relativeRank: number }>;
    unipotent: Array<Array<Array<[number, string, string]> | { a: string; b: string }>>;
  }>;
  coefficientDomain: 'Q(zeta3)';
  conventions: string;
  generator: string;
  polynomialEncoding: string;
  relation: string;
  schema: 'chevie-exact-laurent-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type G2GoodFixture = {
  basis: Array<string>;
  cases: Array<{
    characteristic: number;
    classSizes: Array<Array<[number, string, string]> | string>;
    classes: Array<Array<number>>;
    columnNames: Array<string>;
    fieldSize: string;
    geometricClasses: Array<{
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
    }>;
    green: Array<Array<Array<[number, string, string]> | string>>;
    normalization: string;
    qMod3: 1 | 2;
    unipotent: Array<Array<Array<[number, string, string]> | string>>;
    weylClassNames: Array<string>;
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialEncoding: string;
  relation: string;
  schema: 'chevie-exact-laurent-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type GspinLeviFixture = {
  cases: Array<
    | {
        F: Array<Array<number>>;
        cliffordBasis: {
          F: Array<Array<number>>;
          coroots: Array<Array<number>>;
          roots: Array<Array<number>>;
          transport: Array<Array<number>>;
        } | null;
        coset: boolean;
        degreeIndex: Array<[number, string, string]>;
        dimension: number;
        family: 'gspin' | 'gpin' | 'gspin-' | 'gpin-';
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        invertCenter: boolean;
        kind: 'harishChandra';
        leviCoroots: Array<Array<number>>;
        leviFrobenius: Array<Array<number>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviFrobenius: Array<Array<number>>;
        principalSourceIndices: Array<number>;
        principalTargetIndices: Array<number>;
        principalWeylInduction: Array<Array<Array<[number, string, string]>>> | null;
        quotientCoroots: Array<Array<number>>;
        quotientCoset: boolean;
        quotientF: Array<Array<number>>;
        quotientFamily: string;
        quotientLeviFrobenius: Array<Array<number>>;
        quotientRank: number;
        quotientRoots: Array<Array<number>>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        sourceCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter:
            | { kind: 'partition'; parts: Array<number> }
            | { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> }
            | {
                factors: [
                  { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> },
                  { kind: 'partition'; parts: Array<number> },
                ];
                kind: 'product';
              };
        }>;
        targetCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> };
        }>;
        twistWord: Array<never>;
        verifiedInduction: Array<Array<Array<[number, string, string]>>>;
      }
    | {
        F: Array<Array<number>>;
        cliffordBasis: {
          F: Array<Array<number>>;
          coroots: Array<Array<number>>;
          roots: Array<Array<number>>;
          transport: Array<Array<number>>;
        } | null;
        coset: boolean;
        degreeIndex: Array<[number, string, string]>;
        dimension: number;
        family: 'gspin' | 'gpin' | 'gspin-' | 'gpin-';
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        invertCenter: boolean;
        kind: 'lusztig';
        leviCoroots: Array<Array<number>>;
        leviFrobenius: Array<Array<number>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviFrobenius: Array<Array<number>>;
        principalSourceIndices: Array<never>;
        principalTargetIndices: Array<never>;
        principalWeylInduction: null;
        quotientCoroots: Array<Array<number>>;
        quotientCoset: boolean;
        quotientF: Array<Array<number>>;
        quotientFamily: string;
        quotientLeviFrobenius: Array<Array<number>>;
        quotientRank: number;
        quotientRoots: Array<Array<number>>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        sourceCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter:
            | { kind: 'partition'; parts: Array<number> }
            | { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> }
            | {
                factors: [
                  (
                    | { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> }
                    | { kind: 'partition'; parts: Array<number> }
                  ),
                  { kind: 'partition'; parts: Array<number> },
                ];
                kind: 'product';
              };
        }>;
        targetCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> };
        }>;
        twistWord: Array<number>;
        verifiedInduction: Array<Array<Array<[number, string, string]>>>;
      }
  >;
  conventions: { lattices: string; quotients: string; rows: string; scalars: string };
  nativeGSpinConstructor: false;
  polynomialSchema: 'chevie-exact-laurent-v1';
  rootDatumReference: { title: string; url: string };
  schema: 'chevie-gspin-levi-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type GspinValuesFixture = {
  cases: Array<{
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    columnNames: Array<string>;
    dimension: number;
    frobenius: Array<Array<number>>;
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<number>>;
      componentClassNames: Array<string>;
      componentOrder: number;
      dimBu: number;
      epsilonZeroParts: Array<number>;
      name: string;
      partition: Array<number>;
    }>;
    green: Array<Array<Array<[number, string, string]>>>;
    greenRowNames: Array<string>;
    invertCenter: boolean;
    localGreen: Array<Array<Array<[number, string, string]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent?: Array<Array<Array<[number, string, string]>>>;
    rank: number;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    rowBipartitions: Array<Array<Array<number>>>;
    rowDegeneracies: Array<null | number>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    specializations: Array<{
      classSizes: Array<string>;
      fieldSize: string;
      groupOrder: string;
      regularCentralizers: Array<string>;
    }>;
    symbolDegeneracies: Array<number | null>;
    twisted: boolean;
    unipotent?: Array<Array<Array<[number, string, string]>>>;
    unipotentErrors?: Array<string>;
    unipotentRowNames: Array<string>;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  centralInversionControl: {
    fieldSize: string;
    invertedCase: number;
    invertedRegularCentralizers: Array<string>;
    splitCase: number;
    splitRegularCentralizers: Array<string>;
  };
  coefficientBasis: Array<string>;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-gspin-values-v1';
  source: {
    license: string;
    notice: string;
    patch: { file: string; sha256: string };
    project: string;
    revision: string;
    url: string;
  };
};

export type HalfSpinValuesFixture = {
  cases: Array<{
    adjointColumnNames: Array<string>;
    adjointFusion: Array<number>;
    centralKernel: {
      corootCoordinates: Array<string>;
      phase: number;
      weightLatticeImage: Array<Array<number>>;
      word: Array<number>;
    };
    characteristic: number;
    classSizes: Array<Array<[number, Array<string>]>>;
    columnNames: Array<string>;
    cyclotomicModulus: Array<string>;
    cyclotomicOrder: number;
    dimension: number;
    family: 'halfspin';
    fieldBranch: number;
    fieldControls: Array<number>;
    frobenius: Array<Array<number>>;
    geometricClasses: Array<{
      activeCharacters: Array<number>;
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<Array<string>>>;
      componentClassNames: Array<string>;
      componentClassSizes: Array<number>;
      componentOrder: number;
      covered: boolean;
      dimBu: number;
      dynkin: Array<number>;
      name: string;
      partition: Array<number>;
      retainedClasses: Array<number>;
      weights: Array<string>;
    }>;
    green: Array<Array<Array<[number, Array<string>]>>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, Array<string>]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
    nativeObservations: Array<{ api: string; classes: boolean; error: string; status: string }>;
    ordinaryDecomposition: Array<Array<string>>;
    orientation: 0 | 1;
    rank: number;
    rationalClasses: Array<[number, number]>;
    regularClass: number;
    rowBipartitions: Array<Array<Array<number>>>;
    rowDegeneracies: Array<null | number>;
    simpleCoroots: Array<Array<number>>;
    simplePermutation: Array<number>;
    simpleRoots: Array<Array<number>>;
    sourceComparison: string;
    springerSeries: Array<{
      faithful: boolean;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      phase: string;
      relativeRank: number;
      rowNames: Array<string>;
      sourceCentralCharacter: Array<number>;
    }>;
    symbolDegeneracies: Array<number | null>;
    transport: null | {
      certificate: string;
      frobenius: Array<Array<number>>;
      normalizedCoroots: Array<Array<number>>;
      normalizedRoots: Array<Array<number>>;
      rootPermutation: Array<number>;
    };
    twisted: boolean;
    unipotent: Array<Array<Array<[number, Array<string>]>>>;
    unipotentRowNames: Array<string>;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  coefficientBasis: Array<string>;
  componentCases: [
    {
      active: Array<number>;
      centralKernel: {
        corootCoordinates: Array<string>;
        phase: number;
        weightLatticeImage: Array<Array<number>>;
        word: Array<number>;
      };
      characterNames: Array<string>;
      characters: Array<Array<Array<string>>>;
      classNames: Array<string>;
      classSizes: Array<number>;
      faithfulSeries: Array<{ levi: Array<number>; relativeRank: number; supports: Array<string> }>;
      order: number;
      orientation: 0;
      partition: Array<number>;
      rank: number;
      rawElementOrders: Array<Array<number>>;
      retained: Array<number>;
      weights: Array<string>;
    },
    {
      active: Array<number>;
      centralKernel: {
        corootCoordinates: Array<string>;
        phase: number;
        weightLatticeImage: Array<Array<number>>;
        word: Array<number>;
      };
      characterNames: Array<string>;
      characters: Array<Array<Array<string>>>;
      classNames: Array<string>;
      classSizes: Array<number>;
      faithfulSeries: Array<{ levi: Array<number>; relativeRank: number; supports: Array<string> }>;
      order: number;
      orientation: 1;
      partition: Array<number>;
      rank: number;
      rawElementOrders: Array<Array<number>>;
      retained: Array<number>;
      weights: Array<string>;
    },
  ];
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  mathematicalSource: { result: string; url: string };
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1';
  polynomialVariable: string;
  rejectionCases: Array<{
    dimension: number;
    frobenius: Array<Array<string>>;
    kernelAction: string;
    oddFieldControls: Array<number>;
    orientation: 0 | 1;
    rank: number;
    simpleCoroots: Array<Array<number>>;
    simplePermutation: Array<number>;
    simpleRoots: Array<Array<number>>;
  }>;
  schema: 'chevie-half-spin-values-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type HarishChandraAFixture = {
  cases: Array<{
    blockCharacters: Array<
      Array<{ degree: Array<[number, string, string]>; name: string; parts: Array<number> }>
    >;
    blockRoots: Array<Array<number>>;
    blockSizes: Array<number>;
    chain: Array<number>;
    family: 'gl' | 'sl' | 'pgl' | 'slmod' | 'tgl';
    groupCharacters: Array<{
      degree: Array<[number, string, string]>;
      name: string;
      parts: Array<number>;
    }>;
    inducedDegrees: Array<Array<[number, string, string]>>;
    induction: Array<Array<Array<[number, string, string]>>>;
    leviCoroots: Array<Array<number>>;
    leviDegrees: Array<Array<[number, string, string]>>;
    leviPartitions: Array<Array<Array<number>>>;
    leviRoots: Array<Array<number>>;
    leviSimpleRoots: Array<number>;
    nativeLeviNames: Array<string>;
    nativeSubgroupDegrees: Array<Array<[number, string, string]>>;
    parabolicIndex: Array<[number, string, string]>;
    parameters: Array<number>;
    permutation: null | Array<number>;
    rank: number;
    restriction: Array<Array<Array<[number, string, string]>>>;
    restrictionWrapperError: string;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-harish-chandra-a-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HarishChandraBcFixture = {
  cases: Array<{
    blockRoots: Array<Array<number>>;
    blockSizes: Array<number>;
    chain: Array<number>;
    classicalRank: number;
    classicalRoots: Array<number>;
    factorCharacters: Array<
      Array<{
        degree: Array<[number, string, string]>;
        fakeDegree: Array<[number, string, string]>;
        name: string;
        parameter:
          | { kind: 'partition'; parts: Array<number> }
          | { kind: 'symbol'; symbol: Array<Array<number>> };
      }>
    >;
    family: 'so' | 'spin' | 'sp' | 'psp' | 'csp' | 'pso';
    groupCharacters: Array<{
      degree: Array<[number, string, string]>;
      fakeDegree: Array<[number, string, string]>;
      name: string;
      parameter: { kind: 'symbol'; symbol: Array<Array<number>> };
    }>;
    inducedDegrees: Array<Array<[number, string, string]>>;
    induction: Array<Array<Array<[number, string, string]>>>;
    leviCoroots: Array<Array<number>>;
    leviDegrees: Array<Array<[number, string, string]>>;
    leviFakeDegrees: Array<Array<[number, string, string]>>;
    leviParameters: Array<
      Array<
        | { kind: 'partition'; parts: Array<number> }
        | { kind: 'symbol'; symbol: Array<Array<number>> }
      >
    >;
    leviRoots: Array<Array<number>>;
    leviSimpleRoots: Array<number>;
    nativeLeviNames: Array<string>;
    nativePrincipalAgrees: number;
    parabolicIndex: Array<[number, string, string]>;
    parameters: Array<number>;
    permutation: null | Array<number>;
    principalSourceIndices: Array<number>;
    principalTargetIndices: Array<number>;
    principalWeylInduction: Array<Array<Array<[number, string, string]>>>;
    rank: number;
    restriction: Array<Array<Array<[number, string, string]>>>;
    restrictionWrapperError: string;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-harish-chandra-bc-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HarishChandraDFixture = {
  cases: Array<{
    blockRoots: Array<Array<number>>;
    blockSizes: Array<number>;
    chain: Array<number>;
    classicalRank: number;
    classicalRoots: Array<number>;
    factorCharacters: Array<
      Array<{
        A: number;
        a: number;
        degree: Array<[number, string, string]>;
        fakeDegree: Array<[number, string, string]>;
        name: string;
        parameter:
          | { kind: 'partition'; parts: Array<number> }
          | { factors: Array<{ kind: 'partition'; parts: Array<number> }>; kind: 'product' }
          | { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> };
      }>
    >;
    family: 'so' | 'spin' | 'pso' | 'halfspin' | 'cso' | 'gpin';
    forkOrientation: number;
    groupCharacters: Array<{
      A: number;
      a: number;
      degree: Array<[number, string, string]>;
      fakeDegree: Array<[number, string, string]>;
      name: string;
      parameter: { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> };
    }>;
    inducedDegrees: Array<Array<[number, string, string]>>;
    induction: Array<Array<Array<[number, string, string]>>>;
    leviCoroots: Array<Array<number>>;
    leviDegrees: Array<Array<[number, string, string]>>;
    leviFakeDegrees: Array<Array<[number, string, string]>>;
    leviParameters: Array<
      Array<
        | { kind: 'partition'; parts: Array<number> }
        | { factors: Array<{ kind: 'partition'; parts: Array<number> }>; kind: 'product' }
        | { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> }
      >
    >;
    leviRoots: Array<Array<number>>;
    leviSimpleRoots: Array<number>;
    nativeChain: Array<number>;
    nativeInduction: Array<Array<Array<[number, string, string]>>>;
    nativeLeviNames: Array<string>;
    nativeLeviParameters: Array<
      Array<
        | { kind: 'partition'; parts: Array<number> }
        | { factors: Array<{ kind: 'partition'; parts: Array<number> }>; kind: 'product' }
        | { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> }
      >
    >;
    nativePrincipalAgrees: number;
    nativeSourceCharacterAction: Array<number>;
    nativeTargetCharacterOrder: Array<number>;
    orientation: 0 | 1;
    parabolicIndex: Array<[number, string, string]>;
    parameters: Array<number>;
    permutation: null | Array<number>;
    principalSourceIndices: Array<number>;
    principalTargetIndices: Array<number>;
    principalWeylInduction: Array<Array<Array<[number, string, string]>>>;
    rank: number;
    restriction: Array<Array<Array<[number, string, string]>>>;
    restrictionWrapperError: string;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-harish-chandra-d-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HarishChandraTrialityFixture = {
  cases: Array<
    | {
        F: Array<Array<number>>;
        armRoots: Array<number>;
        blockRoots: Array<Array<never>>;
        blockSizes: Array<number>;
        centralRoot: number;
        factorCharacters: Array<
          Array<{
            A: number;
            a: number;
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameter: { kind: 'partition'; parts: Array<number> };
          }>
        >;
        factors: Array<{ blocks: Array<number>; extensionDegree: number; size: number }>;
        family: '3D4' | '3D4sc' | '3gpin8';
        groupCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            cuspidalName: string;
            kind: 'harishChandra';
            relativeParameter: Array<number>;
          };
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'borel';
        leviCoroots: Array<number>;
        leviDegrees: Array<Array<[number, string, string]>>;
        leviFakeDegrees: Array<Array<[number, string, string]>>;
        leviFrobenius: Array<Array<number>>;
        leviParameters: Array<Array<{ kind: 'partition'; parts: Array<number> }>>;
        leviRoots: Array<number>;
        leviSimpleRoots: Array<never>;
        nativeLeviNames: Array<string>;
        nativePrincipalIndices: Array<number>;
        orientation: 0 | 1;
        parabolicIndex: Array<[number, string, string]>;
        permutation: null | Array<number>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simplePermutation: Array<number>;
        simpleRoots: Array<Array<number>>;
      }
    | {
        F: Array<Array<number>>;
        armRoots: Array<number>;
        blockRoots: Array<Array<number>>;
        blockSizes: Array<number>;
        centralRoot: number;
        factorCharacters: Array<
          Array<{
            A: number;
            a: number;
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameter: { kind: 'partition'; parts: Array<number> };
          }>
        >;
        factors: Array<{ blocks: Array<number>; extensionDegree: number; size: number }>;
        family: '3D4' | '3D4sc' | '3gpin8';
        groupCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            cuspidalName: string;
            kind: 'harishChandra';
            relativeParameter: Array<number>;
          };
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'central';
        leviCoroots: Array<Array<number>>;
        leviDegrees: Array<Array<[number, string, string]>>;
        leviFakeDegrees: Array<Array<[number, string, string]>>;
        leviFrobenius: Array<Array<number>>;
        leviParameters: Array<Array<{ kind: 'partition'; parts: Array<number> }>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviNames: Array<string>;
        nativePrincipalIndices: Array<number>;
        orientation: 0 | 1;
        parabolicIndex: Array<[number, string, string]>;
        permutation: null | Array<number>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simplePermutation: Array<number>;
        simpleRoots: Array<Array<number>>;
      }
    | {
        F: Array<Array<number>>;
        armRoots: Array<number>;
        blockRoots: Array<Array<number>>;
        blockSizes: Array<number>;
        centralRoot: number;
        factorCharacters: Array<
          Array<{
            A: number;
            a: number;
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameter: { kind: 'partition'; parts: Array<number> };
          }>
        >;
        factors: Array<{ blocks: Array<number>; extensionDegree: number; size: number }>;
        family: '3D4' | '3D4sc' | '3gpin8';
        groupCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            cuspidalName: string;
            kind: 'harishChandra';
            relativeParameter: Array<number>;
          };
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'arms';
        leviCoroots: Array<Array<number>>;
        leviDegrees: Array<Array<[number, string, string]>>;
        leviFakeDegrees: Array<Array<[number, string, string]>>;
        leviFrobenius: Array<Array<number>>;
        leviParameters: Array<Array<{ kind: 'partition'; parts: Array<number> }>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviNames: Array<string>;
        nativePrincipalIndices: Array<number>;
        orientation: 0 | 1;
        parabolicIndex: Array<[number, string, string]>;
        permutation: null | Array<number>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simplePermutation: Array<number>;
        simpleRoots: Array<Array<number>>;
      }
    | {
        F: Array<Array<number>>;
        armRoots: Array<number>;
        blockRoots: Array<never>;
        blockSizes: Array<never>;
        centralRoot: number;
        factorCharacters: Array<
          Array<{
            A: number;
            a: number;
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameter: {
              cuspidalName: string;
              kind: 'harishChandra';
              relativeParameter: Array<number>;
            };
          }>
        >;
        factors: Array<never>;
        family: '3D4' | '3D4sc' | '3gpin8';
        groupCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            cuspidalName: string;
            kind: 'harishChandra';
            relativeParameter: Array<number>;
          };
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'full';
        leviCoroots: Array<Array<number>>;
        leviDegrees: Array<Array<[number, string, string]>>;
        leviFakeDegrees: Array<Array<[number, string, string]>>;
        leviFrobenius: Array<Array<number>>;
        leviParameters: Array<
          Array<{ cuspidalName: string; kind: 'harishChandra'; relativeParameter: Array<number> }>
        >;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviNames: Array<string>;
        nativePrincipalIndices: Array<number>;
        orientation: 0 | 1;
        parabolicIndex: Array<[number, string, string]>;
        permutation: null | Array<number>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simplePermutation: Array<number>;
        simpleRoots: Array<Array<number>>;
      }
  >;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-harish-chandra-triality-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HarishChandraTwistedDFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    blockRoots: Array<Array<number>>;
    blockSizes: Array<number>;
    chain: Array<number>;
    classicalRank: number;
    classicalRoots: Array<number>;
    factorCharacters: Array<
      Array<{
        A: number;
        a: number;
        degree: Array<[number, string, string]>;
        fakeDegree: Array<[number, string, string]>;
        frobeniusEigenvalue: { exponent: number; order: number };
        name: string;
        parameter:
          | { kind: 'partition'; parts: Array<number> }
          | { kind: 'symbol'; symbol: Array<Array<number>> };
      }>
    >;
    family: 'so-' | 'spin-' | 'pso-' | 'cso-' | 'gpin-' | 'gspin-' | 'spin-torus-' | 'halfspin-';
    groupCharacters: Array<{
      A: number;
      a: number;
      degree: Array<[number, string, string]>;
      fakeDegree: Array<[number, string, string]>;
      frobeniusEigenvalue: { exponent: number; order: number };
      name: string;
      parameter: { kind: 'symbol'; symbol: Array<Array<number>> };
    }>;
    groupHCSeries: Array<{
      characterIndices: Array<number>;
      cuspidalName: string;
      frobeniusEigenvalue: { exponent: number; order: number };
      levi: Array<number>;
      parameterExponents: Array<number>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
    inducedDegrees: Array<Array<[number, string, string]>>;
    induction: Array<Array<Array<[number, string, string]>>>;
    leviCoroots: Array<Array<number>>;
    leviDegrees: Array<Array<[number, string, string]>>;
    leviFakeDegrees: Array<Array<[number, string, string]>>;
    leviFrobenius: Array<Array<number>>;
    leviParameters: Array<
      Array<
        | { kind: 'partition'; parts: Array<number> }
        | { kind: 'symbol'; symbol: Array<Array<number>> }
      >
    >;
    leviRoots: Array<Array<number>>;
    leviSimpleRoots: Array<number>;
    modelPowers: Array<number>;
    nativeLeviNames: Array<string>;
    oddFieldControls: Array<number>;
    orientation: 0 | 1;
    parabolicIndex: Array<[number, string, string]>;
    parameters: Array<number>;
    permutation: null | Array<number>;
    rank: number;
    restriction: Array<Array<Array<[number, string, string]>>>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    variant: 'standard' | 'swap03' | 'swap13' | 'preserving';
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-harish-chandra-twisted-d-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HeckeCellsFixture = {
  cases: Array<{
    basisWords: Array<Array<number>>;
    cartan: Array<Array<number>>;
    family: 'A' | 'B' | 'G';
    inverseIndices: Array<number>;
    leftActions: Array<Array<Array<[number, Array<[Array<number>, string]>]>>>;
    leftCells: Array<Array<number>>;
    leftPreorder: Array<Array<boolean>>;
    mode: 'standard';
    name: string;
    nativeLeftCells: Array<Array<number>>;
    parameters: Array<Array<Array<[Array<number>, string]>>>;
    rank: number;
    rightActions: Array<Array<Array<[number, Array<[Array<number>, string]>]>>>;
    rightCells: Array<Array<number>>;
    rightPreorder: Array<Array<boolean>>;
    twoSidedCells: Array<Array<number>>;
    twoSidedPreorder: Array<Array<boolean>>;
    variable: string;
    weights: Array<number>;
  }>;
  coefficientDependency: { project: string; sha256: string; version: string };
  coefficientSchema: string;
  conventions: string;
  generator: string;
  schema: 'chevie-hecke-cells-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HeckeF4CharactersFixture = {
  cartan: Array<Array<number>>;
  cases: Array<{
    construction: string;
    name: string;
    parameters: Array<Array<Array<[Array<number>, string]>>>;
    values: Array<Array<Array<[Array<number>, string]>>>;
    variables: Array<string>;
  }>;
  centralizers: Array<string>;
  classOrders: Array<number>;
  classSizes: Array<string>;
  classWords: Array<Array<number>>;
  coefficientDependency: { project: string; sha256: string; version: string };
  coefficientSchema: string;
  columnLabels: Array<string>;
  conventions: string;
  family: 'F4';
  generator: string;
  groupValues: Array<Array<string>>;
  order: string;
  rank: number;
  rowLabels: Array<string>;
  rowParameters: Array<Array<number>>;
  schema: 'chevie-hecke-f4-characters-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HeckeF4SchurFixture = {
  cartan: Array<Array<number>>;
  cases: Array<{
    name: string;
    nativeDirectElements?: Array<null | Array<[Array<never>, string]>>;
    parameters: Array<Array<Array<[Array<number>, string]>>>;
    rowLabels: Array<string>;
    rowParameters: Array<Array<number>>;
    schurElements: Array<Array<[Array<number>, string]>>;
    trace?: {
      classWords: Array<Array<number>>;
      cofactors: Array<Array<[Array<number>, string]>>;
      denominator: Array<[Array<number>, string]>;
    };
    variables: Array<string>;
  }>;
  coefficientDependency: { project: string; sha256: string; version: string };
  coefficientSchema: string;
  conventions: string;
  generator: string;
  groupDimensions: Array<string>;
  groupSchurElements: Array<string>;
  models: Array<{
    coefficient: number;
    factors: Array<{ order: number; powers: Array<number> }>;
    name: string;
    shift: Array<number>;
  }>;
  order: string;
  rowLabels: Array<string>;
  rowParameters: Array<Array<number>>;
  rows: Array<{ model: number; order: Array<number> }>;
  schema: 'chevie-hecke-f4-schur-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
  traceFixture: string;
};

export type HeckeG2CharactersFixture = {
  cases: Array<{
    cartan: Array<Array<number>>;
    centralizers: Array<string>;
    classOrders: Array<number>;
    classSizes: Array<string>;
    classWords: Array<Array<number>>;
    columnLabels: Array<string>;
    explicitRootProduct?: Array<[Array<number>, string]>;
    family: 'G2';
    groupValues: Array<Array<string>>;
    name: string;
    order: string;
    parameters: Array<Array<Array<[Array<number>, string]>>>;
    rank: number;
    rootProduct: Array<[Array<number>, string]>;
    rowLabels: Array<string>;
    rowParameters: Array<Array<number>>;
    traceValues: Array<Array<Array<[Array<number>, string]>>>;
    traceWords: Array<Array<number>>;
    values: Array<Array<Array<[Array<number>, string]>>>;
    variables: Array<string>;
  }>;
  coefficientDependency: { project: string; sha256: string; version: string };
  coefficientSchema: string;
  conventions: string;
  generator: string;
  schema: 'chevie-hecke-g2-characters-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HeckeG2SchurFixture = {
  cases: Array<{
    cartan: Array<Array<number>>;
    explicitRootProduct?: Array<[Array<number>, string]>;
    family: 'G2';
    groupDimensions: Array<string>;
    groupSchurElements: Array<string>;
    name: string;
    nativeDirectElements?: Array<null | Array<[Array<never>, string]>>;
    order: string;
    parameters: Array<Array<Array<[Array<number>, string]>>>;
    rootProduct: Array<[Array<number>, string]>;
    rowLabels: Array<string>;
    rowParameters: Array<Array<number>>;
    schurElements: Array<Array<[Array<number>, string]>>;
    traceCase?: string;
    variables: Array<string>;
  }>;
  coefficientDependency: { project: string; sha256: string; version: string };
  coefficientSchema: string;
  conventions: string;
  generator: string;
  schema: 'chevie-hecke-g2-schur-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
  traceFixture: string;
};

export type HeckeKlBasisFixture = {
  cases: Array<{
    barStandard: Array<Array<[number, Array<[Array<number>, string]>]>>;
    basisWords: Array<Array<number>>;
    cartan: Array<Array<number>>;
    cprime: Array<Array<[number, Array<[Array<number>, string]>]>>;
    family: 'A' | 'B' | 'G';
    mode: 'standard' | 'normalized';
    name: string;
    parameters: Array<Array<Array<[Array<number>, string]>>>;
    rank: number;
    variable: string;
    weights: Array<number>;
    wordWeights: Array<number>;
  }>;
  coefficientDependency: { project: string; sha256: string; version: string };
  coefficientSchema: string;
  conventions: string;
  generator: string;
  schema: 'chevie-hecke-kl-basis-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HeckeStandardBasisFixture = {
  cases: Array<{
    basisWords: Array<Array<number>>;
    cartan: Array<Array<number>>;
    completeProducts: boolean;
    family: 'A' | 'B' | 'G';
    name: string;
    parameters: Array<Array<Array<[Array<number>, string]>>>;
    products: Array<{
      left: number;
      right: number;
      terms: Array<[number, Array<[Array<number>, string]>]>;
    }>;
    rank: number;
    variables: Array<string>;
    wordProducts: Array<{
      terms: Array<[number, Array<[Array<number>, string]>]>;
      word: Array<number>;
    }>;
  }>;
  coefficientDependency: { project: string; sha256: string; version: string };
  coefficientSchema: string;
  conventions: string;
  generator: string;
  schema: 'chevie-hecke-standard-basis-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HeckeTypeACharactersFixture = {
  cases: Array<{
    cartan: Array<Array<number>>;
    centralizers: Array<string>;
    classSizes: Array<string>;
    classWords: Array<Array<number>>;
    columnPartitions: Array<Array<number>>;
    construction: string;
    directSpecializationValues?: Array<Array<Array<[Array<never>, string]>>>;
    family: 'A';
    groupValues: Array<Array<string>>;
    name: string;
    order: string;
    parameters: Array<Array<Array<[Array<number>, string]>>>;
    rank: number;
    rowPartitions: Array<Array<number>>;
    values: Array<Array<Array<[Array<number>, string]>>>;
    variables: Array<string>;
  }>;
  coefficientDependency: { project: string; sha256: string; version: string };
  coefficientSchema: string;
  conventions: string;
  generator: string;
  schema: 'chevie-hecke-type-a-characters-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HeckeTypeASchurFixture = {
  cases: Array<{
    cartan: Array<Array<number>>;
    construction: string;
    directSpecializationElements?: [null, Array<[Array<never>, string]>, null];
    family: 'A';
    groupDimensions: Array<string>;
    groupSchurElements: Array<string>;
    name: string;
    order: string;
    parameters: Array<Array<Array<[Array<number>, string]>>>;
    rank: number;
    rowPartitions: Array<Array<number>>;
    schurElements: Array<Array<[Array<number>, string]>>;
    traceValues: Array<Array<Array<[Array<number>, string]>>>;
    traceWords: Array<Array<number>>;
    variables: Array<string>;
  }>;
  coefficientDependency: { project: string; sha256: string; version: string };
  coefficientSchema: string;
  conventions: string;
  generator: string;
  schema: 'chevie-hecke-type-a-schur-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HeckeTypeBCharactersFixture = {
  cases: Array<{
    cartan: Array<Array<number>>;
    centralizers: Array<string>;
    classSizes: Array<string>;
    classWords: Array<Array<number>>;
    columnBipartitions: Array<Array<Array<number>>>;
    columnLabels: Array<string>;
    family: 'B';
    groupValues: Array<Array<string>>;
    name: string;
    order: string;
    parameters: Array<Array<Array<[Array<number>, string]>>>;
    rank: number;
    rowBipartitions: Array<Array<Array<number>>>;
    rowLabels: Array<string>;
    values: Array<Array<Array<[Array<number>, string]>>>;
    variables: Array<string>;
  }>;
  coefficientDependency: { project: string; sha256: string; version: string };
  coefficientSchema: string;
  conventions: string;
  generator: string;
  schema: 'chevie-hecke-type-b-characters-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HeckeTypeBSchurFixture = {
  cases: Array<{
    cartan: Array<Array<number>>;
    construction: string;
    directSpecializationElements?: Array<null | Array<[Array<number>, string]>>;
    family: 'B';
    groupDimensions: Array<string>;
    groupSchurElements: Array<string>;
    name: string;
    order: string;
    parameters: Array<Array<Array<[Array<number>, string]>>>;
    rank: number;
    rowBipartitions: Array<Array<Array<number>>>;
    rowLabels: Array<string>;
    schurElements: Array<Array<[Array<number>, string]>>;
    traceValues: Array<Array<Array<[Array<number>, string]>>>;
    traceWords: Array<Array<number>>;
    variables: Array<string>;
  }>;
  coefficientDependency: { project: string; sha256: string; version: string };
  coefficientSchema: string;
  conventions: string;
  formulaReference: string;
  generator: string;
  schema: 'chevie-hecke-type-b-schur-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HeckeTypeDCharactersFixture = {
  cases: Array<{
    cartan: Array<Array<number>>;
    centralizers: Array<string>;
    classSizes: Array<string>;
    classWords: Array<Array<number>>;
    columnLabels: Array<string>;
    columnParameters: Array<{ bipartition: Array<Array<number>>; degeneracy?: 0 | 1 }>;
    family: 'D';
    groupValues: Array<Array<string>>;
    name: string;
    nativeDirectValues?: Array<Array<Array<[Array<never>, string]>>>;
    order: string;
    parameters: Array<Array<Array<[Array<number>, string]>>>;
    rank: number;
    rowLabels: Array<string>;
    rowParameters: Array<{ bipartition: Array<Array<number>>; degeneracy?: 0 | 1 }>;
    specializationOf?: string;
    values: Array<Array<Array<[Array<number>, string]>>>;
    variables: Array<string>;
  }>;
  coefficientDependency: { project: string; sha256: string; version: string };
  coefficientSchema: string;
  conventions: string;
  generator: string;
  schema: 'chevie-hecke-type-d-characters-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type HeckeTypeDSchurFixture = {
  cases: Array<{
    cartan: Array<Array<number>>;
    construction: string;
    directSpecializationElements?: Array<null | Array<[Array<never>, string]>>;
    family: 'D';
    groupDimensions: Array<string>;
    groupSchurElements: Array<string>;
    name: string;
    order: string;
    parameters: Array<Array<Array<[Array<number>, string]>>>;
    rank: number;
    rowLabels: Array<string>;
    rowParameters: Array<{ bipartition: Array<Array<number>>; degeneracy?: 0 | 1 }>;
    schurElements: Array<Array<[Array<number>, string]>>;
    traceValues: Array<Array<Array<[Array<number>, string]>>>;
    traceWords: Array<Array<number>>;
    variables: Array<string>;
  }>;
  coefficientDependency: { project: string; sha256: string; version: string };
  coefficientSchema: string;
  conventions: string;
  generator: string;
  schema: 'chevie-hecke-type-d-schur-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type IccAFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    L: Array<Array<Array<[number, string, string]>>>;
    blocks: Array<Array<number>>;
    characteristic: number;
    classPartitions: Array<Array<number>>;
    columnNames: Array<string>;
    dimBu: Array<number>;
    family:
      | 'gl'
      | 'pgl'
      | 'tgl'
      | 'slmod'
      | 'gl-torus'
      | 'pgl-torus'
      | 'pgl-torus-inverse'
      | 'gl-shear'
      | 'torus'
      | 'torus-inverse';
    geometricClasses: Array<{
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    levi: Array<number>;
    localSystems: Array<[number, number]>;
    omega: Array<Array<Array<[number, string, string]>>>;
    parameters: Array<number>;
    relativeCartan: Array<Array<number>>;
    relativeRank: number;
    rootRank: number;
    rowNames: Array<string>;
    scalar: Array<Array<Array<[number, string, string]>>>;
    series: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    specializations: Array<{
      L: Array<Array<string>>;
      fieldSize: number;
      omega: Array<Array<string>>;
      scalar: Array<Array<string>>;
    }>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-icc-a-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type IccBcFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    characteristic: number;
    classPartitions: Array<Array<number>>;
    dimension: number;
    family:
      | 'pso'
      | 'so'
      | 'spin'
      | 'sp'
      | 'psp'
      | 'csp'
      | 'sp-torus'
      | 'csp-shear'
      | 'so-reordered';
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      epsilonZeroParts?: Array<number>;
      name: string;
      partition: Array<number>;
      sourceComponentGroupOrder?: number;
      sourceElementOrders?: Array<Array<number>>;
    }>;
    rootRank: number;
    selection: string;
    series: Array<{
      L: Array<Array<Array<[number, string, string]>>>;
      blocks: Array<Array<number>>;
      centralCharacter: Array<{ exponent: number; order: number }>;
      columnNames: Array<string>;
      dimBu: Array<number>;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      omega: Array<Array<Array<[number, string, string]>>>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
      rowNames: Array<string>;
      scalar: Array<Array<Array<[number, string, string]>>>;
      series: number;
      seriesCount: number;
      sourceLocalSystems: Array<Array<number>>;
      sourceRowNames: Array<string>;
      specializations: Array<{
        L: Array<Array<string>>;
        fieldSize: number;
        omega: Array<Array<string>>;
        scalar: Array<Array<string>>;
      }>;
    }>;
    seriesCount: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceCharacteristic: number;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-icc-bc-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type IccDFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    characteristic: number;
    classPartitions: Array<Array<number>>;
    constructorField: number;
    family:
      | 'pso'
      | 'so'
      | 'spin'
      | 'cso'
      | 'gpin'
      | 'gspin'
      | 'halfspin'
      | 'gspin-inverse'
      | 'spin-torus'
      | 'halfspin-torus'
      | 'so-reordered'
      | 'cso-shear';
    fieldBranch: null | number;
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      epsilonZeroParts?: Array<number>;
      name: string;
      partition: Array<number>;
      sourceComponentGroupOrder?: number;
      sourceElementOrders?: Array<Array<number>>;
    }>;
    orientation: 0 | 1;
    rank: number;
    rootRank: number;
    rootTransport?: {
      basis: Array<Array<number>>;
      inverseBasis: Array<Array<number>>;
      referenceOnlyNative: {
        componentGroupOrders: Array<number>;
        series: Array<{
          centralCharacter: Array<{ exponent: number; order: number }>;
          localSystems: Array<[number, number]>;
          relativeCartan: Array<Array<number>>;
        }>;
        status: string;
      };
      sourceSimpleCoroots: Array<Array<number>>;
      sourceSimpleRoots: Array<Array<number>>;
      sourceToInputRoots: Array<number>;
      status: string;
    };
    selection: string;
    series: Array<{
      L: Array<Array<Array<[number, string, string]>>>;
      blocks: Array<Array<number>>;
      centralCharacter: Array<{ exponent: number; order: number }>;
      columnNames: Array<string>;
      dimBu: Array<number>;
      faithful: boolean;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      omega: Array<Array<Array<[number, string, string]>>>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
      rowNames: Array<string>;
      scalar: Array<Array<Array<[number, string, string]>>>;
      series: number;
      seriesCount: number;
      sourceLocalSystems: Array<Array<number>>;
      sourceRowNames: Array<string>;
      specializations: Array<{
        L: Array<Array<string>>;
        fieldSize: number;
        omega: Array<Array<string>>;
        scalar: Array<Array<string>>;
      }>;
    }>;
    seriesCount: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceCharacteristic: number;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-icc-d-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type IccHalfSpinTwistedFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    centerTransport: {
      cartan: Array<Array<number>>;
      inputGeneratorWords: Array<Array<number>>;
      twiceCoweights: Array<Array<number>>;
    };
    centralKernel: {
      corootCoordinates: Array<string>;
      phase: number;
      weightLatticeImage: Array<Array<number>>;
      word: Array<number>;
    };
    characteristic: number;
    classPartitions: Array<Array<number>>;
    constructorField: number;
    dimension: number;
    family: 'halfspin';
    fieldBranch: null | number;
    geometricClasses: Array<{
      baseComponentGroupOrder: number;
      componentCharacterNames: Array<string>;
      componentGroupOrder: number;
      covered: boolean;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
      sourceComponentGroupOrder: number;
      sourceElementOrders: Array<Array<number>>;
      sourceWeightedDynkin: Array<number>;
      weightedDynkin: Array<number>;
    }>;
    nativeICC: { error: string; status: string };
    orientation: 0 | 1;
    rank: number;
    rootFrameTransport: {
      certificate: string;
      frobenius: Array<Array<number>>;
      normalizedCoroots: Array<Array<number>>;
      normalizedRoots: Array<Array<number>>;
      rootPermutation: Array<number>;
      sourceToGeometricClasses: Array<number>;
    };
    rootRank: number;
    selection: string;
    series: [
      {
        L: Array<Array<Array<[number, string, string]>>>;
        blocks: Array<Array<number>>;
        centralCharacter: Array<{ exponent: number; order: number }>;
        columnNames: Array<string>;
        dimBu: Array<number>;
        faithful: false;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        omega: Array<Array<Array<[number, string, string]>>>;
        quotientLocalSystems: Array<Array<number>>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: Array<number>;
        relativeRank: number;
        rowNames: Array<string>;
        scalar: Array<Array<Array<[number, string, string]>>>;
        series: number;
        seriesCount: number;
        sourceCentralCharacter: Array<{ exponent: number; order: number }>;
        sourceLocalSystems: Array<Array<number>>;
        sourceRowNames: Array<string>;
        specializations: Array<{
          L: Array<Array<string>>;
          fieldSize: number;
          omega: Array<Array<string>>;
          scalar: Array<Array<string>>;
        }>;
      },
      {
        L: Array<Array<Array<[number, string, string]>>>;
        blocks: Array<Array<number>>;
        centralCharacter: Array<{ exponent: number; order: number }>;
        columnNames: Array<string>;
        dimBu: Array<number>;
        faithful: true;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        omega: Array<Array<Array<[number, string, string]>>>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: Array<number>;
        relativeRank: number;
        rowNames: Array<string>;
        scalar: Array<Array<Array<[number, string, string]>>>;
        series: number;
        seriesCount: number;
        sourceCentralCharacter: Array<{ exponent: number; order: number }>;
        sourceLocalSystems: Array<Array<number>>;
        sourceRowNames: Array<string>;
        specializations: Array<{
          L: Array<Array<string>>;
          fieldSize: number;
          omega: Array<Array<string>>;
          scalar: Array<Array<string>>;
        }>;
      },
    ];
    seriesCount: number;
    simpleCoroots: Array<Array<number>>;
    simplePermutation: Array<number>;
    simpleRoots: Array<Array<number>>;
    sourceCharacteristic: number;
    twisted: true;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-icc-half-spin-twisted-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type IccSplitACenterFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    characteristic: number;
    classPartitions: Array<Array<number>>;
    componentCharacterNames: Array<Array<string>>;
    family:
      | 'sl'
      | 'slmod'
      | 'gl'
      | 'pgl'
      | 'sl-torus'
      | 'slmod-torus'
      | 'sl-torus-inverse'
      | 'sl-shear'
      | 'slmod-shear'
      | 'sl-roots-reordered';
    geometricClasses: Array<{
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    parameters: Array<number>;
    rootRank: number;
    selection: string;
    series: Array<{
      L: Array<Array<Array<[number, string, string]>>>;
      blocks: Array<Array<number>>;
      centralCharacter: Array<{ exponent: number; order: number }>;
      centralCharacterOrder: number;
      columnNames: Array<string>;
      dimBu: Array<number>;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      omega: Array<Array<Array<[number, string, string]>>>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
      rowNames: Array<string>;
      scalar: Array<Array<Array<[number, string, string]>>>;
      series: number;
      seriesCount: number;
      specializations: Array<{
        L: Array<Array<string>>;
        fieldSize: number;
        omega: Array<Array<string>>;
        scalar: Array<Array<string>>;
      }>;
    }>;
    seriesCount: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceCharacteristic: number;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-icc-split-a-center-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type IccTrialityFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    characteristic: number;
    classPartitions: Array<Array<number>>;
    componentDescent?: {
      centerGeneratorImages: Array<Array<number>>;
      classes: Array<{
        characterCentralValues: Array<Array<number>>;
        componentCharacterFrobenius: Array<number>;
        componentCharacterNames: Array<string>;
        componentCharacters: Array<Array<number>>;
        componentClassFrobenius: Array<number>;
        componentClassNames: Array<string>;
        componentGroupOrder: number;
        effectiveCharacterLifts: Array<number>;
        name: string;
        rationalClassRepresentatives: Array<number>;
        retainedCharacters: Array<number>;
      }>;
    };
    constructorField: number;
    family: '3D4' | '3D4sc' | '3gpin8';
    fieldBranch: null;
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      epsilonZeroParts?: Array<number>;
      name: string;
      partition: Array<number>;
      sourceComponentGroupOrder?: number;
      sourceElementOrders?: Array<Array<number>>;
    }>;
    orientation: 0 | 1;
    rank: number;
    rootRank: number;
    selection: string;
    series: Array<{
      L: Array<Array<Array<[number, string, string]>>>;
      blocks: Array<Array<number>>;
      centralCharacter: Array<{ exponent: number; order: number }>;
      columnNames: Array<string>;
      dimBu: Array<number>;
      faithful: false;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      omega: Array<Array<Array<[number, string, string]>>>;
      relativeCartan: Array<Array<number>>;
      relativeFrobenius: Array<number>;
      relativeRank: number;
      rowNames: Array<string>;
      scalar: Array<Array<Array<[number, string, string]>>>;
      series: number;
      seriesCount: number;
      sourceLocalSystems: Array<Array<number>>;
      sourceRowNames: Array<string>;
      specializations: Array<{
        L: Array<Array<string>>;
        fieldSize: number;
        omega: Array<Array<string>>;
        scalar: Array<Array<string>>;
      }>;
    }>;
    seriesCount: number;
    simpleCoroots: Array<Array<number>>;
    simplePermutation: Array<number>;
    simpleRoots: Array<Array<number>>;
    sourceCharacteristic: number;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-icc-triality-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type IccTwistedDFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    characteristic: number;
    classPartitions: Array<Array<number>>;
    constructorField: number;
    family:
      | 'pso-'
      | 'so-'
      | 'spin-'
      | 'cso-'
      | 'gpin-'
      | 'gspin-'
      | 'spin-torus-'
      | 'gspin-inverse-';
    fieldBranch: null | number;
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
      sourceComponentGroupOrder?: number;
      sourceElementOrders?: Array<Array<number>>;
    }>;
    rank: number;
    rootRank: number;
    selection: string;
    series: Array<{
      L: Array<Array<Array<[number, string, string]>>>;
      blocks: Array<Array<number>>;
      centralCharacter: Array<{ exponent: number; order: number }>;
      columnNames: Array<string>;
      dimBu: Array<number>;
      faithful: boolean;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      omega: Array<Array<Array<[number, string, string]>>>;
      relativeCartan: Array<Array<number>>;
      relativeFrobenius: Array<number>;
      relativeRank: number;
      rowNames: Array<string>;
      scalar: Array<Array<Array<[number, string, string]>>>;
      series: number;
      seriesCount: number;
      sourceLocalSystems: Array<Array<number>>;
      sourceRowNames: Array<string>;
      specializations: Array<{
        L: Array<Array<string>>;
        fieldSize: number;
        omega: Array<Array<string>>;
        scalar: Array<Array<string>>;
      }>;
    }>;
    seriesCount: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceCharacteristic: number;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-icc-twisted-d-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type IccUnitaryAFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    characteristic: number;
    classPartitions: Array<Array<number>>;
    constructorField: number;
    effectiveComponentCharacterNames: Array<Array<string>>;
    effectiveComponentOrders: Array<number>;
    family:
      | 'u'
      | 'su'
      | 'psu'
      | 'sumod'
      | 'su-shear'
      | 'sumod-shear'
      | 'su-torus'
      | 'su-torus-central-inverse'
      | 'sumod-torus'
      | 'su-roots-reordered';
    fieldBranch: null | number;
    geometricClasses: Array<{
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    geometricComponentCharacterNames: Array<Array<string>>;
    parameters: Array<number>;
    rootFrobenius: Array<number>;
    rootRank: number;
    selection: string;
    series: Array<{
      L: Array<Array<Array<[number, string, string]>>>;
      blocks: Array<Array<number>>;
      centralCharacter: Array<{ exponent: number; order: number }>;
      centralCharacterOrder: number;
      columnNames: Array<string>;
      dimBu: Array<number>;
      effectiveLocalSystems: Array<Array<number>>;
      effectiveRowNames: Array<string>;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      omega: Array<Array<Array<[number, string, string]>>>;
      relativeCartan: Array<Array<number>>;
      relativeFrobenius: Array<number>;
      relativeRank: number;
      relativeSimpleRootOrder: Array<number>;
      rowNames: Array<string>;
      scalar: Array<Array<Array<[number, string, string]>>>;
      series: number;
      seriesCount: number;
      sourceRelativeCartan: Array<Array<number>>;
      sourceRelativeFrobenius: Array<number>;
      specializations: Array<{
        L: Array<Array<string>>;
        fieldSize: number;
        omega: Array<Array<string>>;
        scalar: Array<Array<string>>;
      }>;
    }>;
    seriesCount: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceCharacteristic: number;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-icc-unitary-a-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type LusztigAFixture = {
  cases: Array<{
    blockRoots: Array<Array<number>>;
    blockSizes: Array<number>;
    chain: Array<number>;
    degreeIndex: Array<[number, string, string]>;
    factorCharacters: Array<
      Array<{ degree: Array<[number, string, string]>; name: string; parts: Array<number> }>
    >;
    factors: Array<{ blocks: Array<number>; extensionDegree: number; size: number }>;
    family: 'gl' | 'sl' | 'pgl' | 'slmod' | 'tgl';
    groupCharacters: Array<{
      degree: Array<[number, string, string]>;
      name: string;
      parts: Array<number>;
    }>;
    inducedDegrees: Array<Array<[number, string, string]>>;
    induction: Array<Array<Array<[number, string, string]>>>;
    leviCoroots: Array<Array<number>>;
    leviDegrees: Array<Array<[number, string, string]>>;
    leviFrobenius: Array<Array<number>>;
    leviPartitions: Array<Array<Array<number>>>;
    leviRoots: Array<Array<number>>;
    leviSimpleRoots: Array<number>;
    nativeLeviNames: Array<string>;
    parameters: Array<number>;
    permutation: null | Array<number>;
    rank: number;
    restriction: Array<Array<Array<[number, string, string]>>>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    twistWord: Array<number>;
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-lusztig-a-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type LusztigBcFixture = {
  cases: Array<{
    blockRoots: Array<Array<number>>;
    blockSizes: Array<number>;
    chain: Array<number>;
    classicalRank: number;
    classicalRoots: Array<number>;
    comparisonScalars: Array<string>;
    degreeIndex: Array<[number, string, string]>;
    factorCharacters: Array<
      Array<{
        degree: Array<[number, string, string]>;
        fakeDegree: Array<[number, string, string]>;
        name: string;
        parameter:
          | { kind: 'partition'; parts: Array<number> }
          | { kind: 'symbol'; symbol: Array<Array<number>> };
      }>
    >;
    factors: Array<{
      blocks: Array<number>;
      extensionDegree: number;
      size: number;
      unitary?: true;
    }>;
    family: 'sp' | 'so' | 'spin' | 'psp' | 'csp' | 'pso';
    groupCharacters: Array<{
      degree: Array<[number, string, string]>;
      fakeDegree: Array<[number, string, string]>;
      name: string;
      parameter: { kind: 'symbol'; symbol: Array<Array<number>> };
    }>;
    groupMetadata: Array<{
      A: number;
      a: number;
      frobeniusEigenvalue: { exponent: number; order: number };
    }>;
    inducedDegrees: Array<Array<[number, string, string]>>;
    induction: Array<Array<Array<[number, string, string]>>>;
    leviCoroots: Array<Array<number>>;
    leviDegrees: Array<Array<[number, string, string]>>;
    leviFakeDegrees: Array<Array<[number, string, string]>>;
    leviFrobenius: Array<Array<number>>;
    leviMetadata: Array<{
      A: number;
      a: number;
      frobeniusEigenvalue: { exponent: number; order: number };
    }>;
    leviParameters: Array<
      Array<
        | { kind: 'partition'; parts: Array<number> }
        | { kind: 'symbol'; symbol: Array<Array<number>> }
      >
    >;
    leviRoots: Array<Array<number>>;
    leviSimpleRoots: Array<number>;
    nativeLeviNames: Array<string>;
    parameters: Array<number>;
    permutation: null | Array<number>;
    rank: number;
    restriction: Array<Array<Array<[number, string, string]>>>;
    signedImage: Array<number>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    twistWord: Array<number>;
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-lusztig-bc-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type LusztigDFixture = {
  cases: Array<{
    blockRoots: Array<Array<number>>;
    blockSizes: Array<number>;
    chain: Array<number>;
    classicalAction: Array<number>;
    classicalRank: number;
    classicalRoots: Array<number>;
    classicalTwisted: boolean;
    comparisonScalars: Array<string>;
    degreeIndex: Array<[number, string, string]>;
    factorCharacters: Array<
      Array<{
        A: number;
        a: number;
        degree: Array<[number, string, string]>;
        fakeDegree: Array<[number, string, string]>;
        name: string;
        parameter:
          | { kind: 'partition'; parts: Array<number> }
          | { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> };
      }>
    >;
    factors: Array<{
      blocks: Array<number>;
      extensionDegree: number;
      size: number;
      unitary?: true;
    }>;
    family: 'so' | 'spin' | 'halfspin' | 'pso' | 'cso' | 'gpin';
    forkOrientation: number;
    groupCharacters: Array<{
      A: number;
      a: number;
      degree: Array<[number, string, string]>;
      fakeDegree: Array<[number, string, string]>;
      name: string;
      parameter: { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> };
    }>;
    groupMetadata: Array<{
      A: number;
      a: number;
      frobeniusEigenvalue: { exponent: number; order: number };
    }>;
    inducedDegrees: Array<Array<[number, string, string]>>;
    induction: Array<Array<Array<[number, string, string]>>>;
    leviCoroots: Array<Array<number>>;
    leviDegrees: Array<Array<[number, string, string]>>;
    leviFakeDegrees: Array<Array<[number, string, string]>>;
    leviFrobenius: Array<Array<number>>;
    leviMetadata: Array<{
      A: number;
      a: number;
      frobeniusEigenvalue: { exponent: number; order: number };
    }>;
    leviParameters: Array<
      Array<
        | { kind: 'partition'; parts: Array<number> }
        | { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> }
      >
    >;
    leviRoots: Array<Array<number>>;
    leviSimpleRoots: Array<number>;
    nativeInduction: Array<Array<Array<[number, string, string]>>>;
    nativeLeviNames: Array<string>;
    nativeLeviParameters: Array<
      Array<
        | { kind: 'partition'; parts: Array<number> }
        | { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> }
      >
    >;
    nativeSourceCharacterAction: Array<number>;
    nativeTargetCharacterOrder: Array<number>;
    orientation: 0 | 1;
    parameters: Array<number>;
    permutation: null | Array<number>;
    rank: number;
    restriction: Array<Array<Array<[number, string, string]>>>;
    signedImage: Array<number>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    twistWord: Array<number>;
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-lusztig-d-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type LusztigTrialityA2Fixture = {
  cases: Array<
    | {
        F: Array<Array<number>>;
        blockRoots: Array<Array<number>>;
        blockSizes: Array<number>;
        comparisonScalars: Array<string>;
        degreeIndex: Array<[number, string, string]>;
        factorCharacters: Array<
          Array<{
            A: number;
            a: number;
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameter: { kind: 'partition'; parts: Array<number> };
          }>
        >;
        factors: Array<{ blocks: Array<number>; extensionDegree: number; size: number }>;
        family: '3D4' | '3D4sc' | '3gpin8';
        groupCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            cuspidalName: string;
            kind: 'harishChandra';
            relativeParameter: Array<number>;
          };
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'a2-split';
        leviCoroots: Array<Array<number>>;
        leviDegrees: Array<Array<[number, string, string]>>;
        leviFakeDegrees: Array<Array<[number, string, string]>>;
        leviFrobenius: Array<Array<number>>;
        leviParameters: Array<Array<{ kind: 'partition'; parts: Array<number> }>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviNames: Array<string>;
        orientation: 0 | 1;
        permutation: null | Array<number>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        torusIndex: number;
        torusName: null;
        twistWord: Array<number>;
        within: false;
      }
    | {
        F: Array<Array<number>>;
        blockRoots: Array<Array<number>>;
        blockSizes: Array<number>;
        comparisonScalars: Array<string>;
        degreeIndex: Array<[number, string, string]>;
        factorCharacters: Array<
          Array<{
            A: number;
            a: number;
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameter: { kind: 'partition'; parts: Array<number> };
          }>
        >;
        factors: Array<{
          blocks: Array<number>;
          extensionDegree: number;
          size: number;
          unitary: true;
        }>;
        family: '3D4' | '3D4sc' | '3gpin8';
        groupCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            cuspidalName: string;
            kind: 'harishChandra';
            relativeParameter: Array<number>;
          };
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'a2-unitary';
        leviCoroots: Array<Array<number>>;
        leviDegrees: Array<Array<[number, string, string]>>;
        leviFakeDegrees: Array<Array<[number, string, string]>>;
        leviFrobenius: Array<Array<number>>;
        leviParameters: Array<Array<{ kind: 'partition'; parts: Array<number> }>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviNames: Array<string>;
        orientation: 0 | 1;
        permutation: null | Array<number>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        torusIndex: number;
        torusName: null;
        twistWord: Array<number>;
        within: false;
      }
  >;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-lusztig-triality-a2-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type LusztigTrialityFixture = {
  cases: Array<
    | {
        F: Array<Array<number>>;
        blockRoots: Array<never>;
        blockSizes: Array<never>;
        comparisonScalars: Array<string>;
        degreeIndex: Array<[number, string, string]>;
        factorCharacters: Array<
          Array<{
            A: number;
            a: number;
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameter: { kind: 'partition'; parts: Array<number> };
          }>
        >;
        factors: Array<never>;
        family: '3D4' | '3D4sc' | '3gpin8';
        groupCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            cuspidalName: string;
            kind: 'harishChandra';
            relativeParameter: Array<number>;
          };
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'torus';
        leviCoroots: Array<number>;
        leviDegrees: Array<Array<[number, string, string]>>;
        leviFakeDegrees: Array<Array<[number, string, string]>>;
        leviFrobenius: Array<Array<number>>;
        leviParameters: Array<Array<{ kind: 'partition'; parts: Array<number> }>>;
        leviRoots: Array<number>;
        leviSimpleRoots: Array<never>;
        nativeLeviNames: Array<string>;
        orientation: 0 | 1;
        permutation: null | Array<number>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        torusIndex: number;
        torusName: string;
        twistWord: Array<number>;
        within: false;
      }
    | {
        F: Array<Array<number>>;
        blockRoots: Array<Array<number>>;
        blockSizes: Array<number>;
        comparisonScalars: Array<string>;
        degreeIndex: Array<[number, string, string]>;
        factorCharacters: Array<
          Array<{
            A: number;
            a: number;
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameter: { kind: 'partition'; parts: Array<number> };
          }>
        >;
        factors: Array<{ blocks: Array<number>; extensionDegree: number; size: number }>;
        family: '3D4' | '3D4sc' | '3gpin8';
        groupCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            cuspidalName: string;
            kind: 'harishChandra';
            relativeParameter: Array<number>;
          };
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'central';
        leviCoroots: Array<Array<number>>;
        leviDegrees: Array<Array<[number, string, string]>>;
        leviFakeDegrees: Array<Array<[number, string, string]>>;
        leviFrobenius: Array<Array<number>>;
        leviParameters: Array<Array<{ kind: 'partition'; parts: Array<number> }>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviNames: Array<string>;
        orientation: 0 | 1;
        permutation: null | Array<number>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        torusIndex: number;
        torusName: null;
        twistWord: Array<never>;
        within: false;
      }
    | {
        F: Array<Array<number>>;
        blockRoots: Array<Array<number>>;
        blockSizes: Array<number>;
        comparisonScalars: Array<string>;
        degreeIndex: Array<[number, string, string]>;
        factorCharacters: Array<
          Array<{
            A: number;
            a: number;
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameter: { kind: 'partition'; parts: Array<number> };
          }>
        >;
        factors: Array<{ blocks: Array<number>; extensionDegree: number; size: number }>;
        family: '3D4' | '3D4sc' | '3gpin8';
        groupCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            cuspidalName: string;
            kind: 'harishChandra';
            relativeParameter: Array<number>;
          };
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'arms';
        leviCoroots: Array<Array<number>>;
        leviDegrees: Array<Array<[number, string, string]>>;
        leviFakeDegrees: Array<Array<[number, string, string]>>;
        leviFrobenius: Array<Array<number>>;
        leviParameters: Array<Array<{ kind: 'partition'; parts: Array<number> }>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviNames: Array<string>;
        orientation: 0 | 1;
        permutation: null | Array<number>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        torusIndex: number;
        torusName: null;
        twistWord: Array<never>;
        within: false;
      }
    | {
        F: Array<Array<number>>;
        blockRoots: Array<Array<number>>;
        blockSizes: Array<number>;
        comparisonScalars: Array<string>;
        degreeIndex: Array<[number, string, string]>;
        factorCharacters: Array<
          Array<{
            A: number;
            a: number;
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameter: { kind: 'partition'; parts: Array<number> };
          }>
        >;
        factors: Array<{ blocks: Array<number>; extensionDegree: number; size: number }>;
        family: '3D4' | '3D4sc' | '3gpin8';
        groupCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            cuspidalName: string;
            kind: 'harishChandra';
            relativeParameter: Array<number>;
          };
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'central-nonsplit';
        leviCoroots: Array<Array<number>>;
        leviDegrees: Array<Array<[number, string, string]>>;
        leviFakeDegrees: Array<Array<[number, string, string]>>;
        leviFrobenius: Array<Array<number>>;
        leviParameters: Array<Array<{ kind: 'partition'; parts: Array<number> }>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviNames: Array<string>;
        orientation: 0 | 1;
        permutation: null | Array<number>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        torusIndex: number;
        torusName: null;
        twistWord: Array<number>;
        within: boolean;
      }
    | {
        F: Array<Array<number>>;
        blockRoots: Array<Array<number>>;
        blockSizes: Array<number>;
        comparisonScalars: Array<string>;
        degreeIndex: Array<[number, string, string]>;
        factorCharacters: Array<
          Array<{
            A: number;
            a: number;
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameter: { kind: 'partition'; parts: Array<number> };
          }>
        >;
        factors: Array<{ blocks: Array<number>; extensionDegree: number; size: number }>;
        family: '3D4' | '3D4sc' | '3gpin8';
        groupCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            cuspidalName: string;
            kind: 'harishChandra';
            relativeParameter: Array<number>;
          };
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'arms-nonsplit';
        leviCoroots: Array<Array<number>>;
        leviDegrees: Array<Array<[number, string, string]>>;
        leviFakeDegrees: Array<Array<[number, string, string]>>;
        leviFrobenius: Array<Array<number>>;
        leviParameters: Array<Array<{ kind: 'partition'; parts: Array<number> }>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviNames: Array<string>;
        orientation: 0 | 1;
        permutation: null | Array<number>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        torusIndex: number;
        torusName: null;
        twistWord: Array<number>;
        within: boolean;
      }
    | {
        F: Array<Array<number>>;
        blockRoots: Array<never>;
        blockSizes: Array<never>;
        comparisonScalars: Array<string>;
        degreeIndex: Array<[number, string, string]>;
        factorCharacters: Array<
          Array<{
            A: number;
            a: number;
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameter: {
              cuspidalName: string;
              kind: 'harishChandra';
              relativeParameter: Array<number>;
            };
          }>
        >;
        factors: Array<never>;
        family: '3D4' | '3D4sc' | '3gpin8';
        groupCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            cuspidalName: string;
            kind: 'harishChandra';
            relativeParameter: Array<number>;
          };
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'full';
        leviCoroots: Array<Array<number>>;
        leviDegrees: Array<Array<[number, string, string]>>;
        leviFakeDegrees: Array<Array<[number, string, string]>>;
        leviFrobenius: Array<Array<number>>;
        leviParameters: Array<
          Array<{ cuspidalName: string; kind: 'harishChandra'; relativeParameter: Array<number> }>
        >;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviNames: Array<string>;
        orientation: 0 | 1;
        permutation: null | Array<number>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        torusIndex: number;
        torusName: null;
        twistWord: Array<never>;
        within: false;
      }
  >;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-lusztig-triality-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type LusztigTwistedDFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    blockRoots: Array<Array<number>>;
    blockSizes: Array<number>;
    chain: Array<number>;
    classicalRank: number;
    classicalRoots: Array<number>;
    classicalTwisted: boolean;
    comparisonScalars: Array<string>;
    degreeIndex: Array<[number, string, string]>;
    factorCharacters: Array<
      Array<{
        A: number;
        a: number;
        degree: Array<[number, string, string]>;
        fakeDegree: Array<[number, string, string]>;
        frobeniusEigenvalue: { exponent: number; order: number };
        name: string;
        parameter:
          | { kind: 'partition'; parts: Array<number> }
          | { factors: Array<{ kind: 'partition'; parts: Array<number> }>; kind: 'product' }
          | { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> };
      }>
    >;
    factors: Array<{
      blocks: Array<number>;
      extensionDegree: number;
      size: number;
      unitary?: true;
    }>;
    family: 'so-' | 'spin-' | 'pso-' | 'cso-' | 'gpin-' | 'gspin-' | 'spin-torus-' | 'halfspin-';
    groupCharacters: Array<{
      A: number;
      a: number;
      degree: Array<[number, string, string]>;
      fakeDegree: Array<[number, string, string]>;
      frobeniusEigenvalue: { exponent: number; order: number };
      name: string;
      parameter: { kind: 'symbol'; symbol: Array<Array<number>> };
    }>;
    groupHCSeries: Array<{
      characterIndices: Array<number>;
      cuspidalName: string;
      frobeniusEigenvalue: { exponent: number; order: number };
      levi: Array<number>;
      parameterExponents: Array<number>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
    inducedDegrees: Array<Array<[number, string, string]>>;
    induction: Array<Array<Array<[number, string, string]>>>;
    leviCoroots: Array<Array<number>>;
    leviDegrees: Array<Array<[number, string, string]>>;
    leviFakeDegrees: Array<Array<[number, string, string]>>;
    leviFrobenius: Array<Array<number>>;
    leviParameters: Array<
      Array<
        | { kind: 'partition'; parts: Array<number> }
        | { factors: Array<{ kind: 'partition'; parts: Array<number> }>; kind: 'product' }
        | { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> }
      >
    >;
    leviRoots: Array<Array<number>>;
    leviSimpleRoots: Array<number>;
    modelPowers: Array<number>;
    nativeLeviNames: Array<string>;
    orientation: 0 | 1;
    parameters: Array<number>;
    permutation: null | Array<number>;
    rank: number;
    restriction: Array<Array<Array<[number, string, string]>>>;
    signedImage: Array<number>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    torusIndex: number;
    twistWord: Array<number>;
    variant: 'standard' | 'swap03' | 'swap13' | 'preserving';
    within: boolean;
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-lusztig-twisted-d-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type MixedClassesFixture = {
  calculation: string;
  cases: Array<{
    connectedClasses: Array<string>;
    constructor: string;
    coordinates: Array<string>;
    dimension: number;
    fieldSize: number;
    fullSemisimpleCentralizerOrder: string;
    method: string;
    mixedClasses: Array<{ members: Array<string>; stabilizerOrder: string }>;
    name: string;
    rationalComponentOrder: string;
    rootBlocks: Array<Array<number>>;
    semisimpleClassIndex: number;
  }>;
  classConvention: string;
  frobeniusConvention: string;
  schema: 'mixed-classes-v1';
  source: { generator: string; kind: 'independent-finite-jordan-classes'; license: string };
};

export type OddIsogenyInventoryFixture = {
  cases: Array<{
    characteristic: number;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentCharacterTable: Array<Array<string>>;
      componentClassNames: Array<string>;
      componentElementOrders: Array<Array<number>>;
      componentGroupInvariantFactors: Array<number> | null;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    closureCovers: Array<Array<number>>;
    dimension: number;
    family: 'spin' | 'halfspin';
    fieldSize: number;
    rationalClassNames: Array<string>;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    semisimpleRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    springerSeries: Array<{
      centralCharacter: Array<{ exponent: number; order: number }>;
      defect: number | null;
      harishChandraSeries: number | null;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
  }>;
  conventions: string;
  generator: string;
  schema: 'chevie-odd-orthogonal-classes-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type OddOrthogonalClassesFixture = {
  cases: Array<{
    characteristic: number;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentCharacterTable: Array<Array<string>>;
      componentClassNames: Array<string>;
      componentElementOrders: Array<Array<number>>;
      componentGroupInvariantFactors: Array<number>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    closureCovers: Array<Array<number>>;
    dimension: number;
    family: 'so' | 'so-' | 'pso-' | 'pso' | 'sp' | 'psp' | 'csp' | 'gpin-';
    fieldSize: number;
    frobenius?: Array<Array<number>>;
    rationalClassNames: Array<string>;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    semisimpleRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    springerSeries: Array<{
      centralCharacter: Array<{ exponent: number; order: number }>;
      defect: number;
      harishChandraSeries: number | null;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeCartan: Array<Array<number>>;
      relativeFrobenius?: Array<number>;
      relativeRank: number;
    }>;
  }>;
  conventions: string;
  generator: string;
  schema: 'chevie-odd-orthogonal-classes-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type PrincipalIccHigherFixture = {
  cases: Array<
    | {
        F: Array<Array<number>>;
        L: Array<Array<Array<[number, string, string]>>>;
        blocks: Array<Array<number>>;
        centralCharacter: Array<{ exponent: number; order: number }>;
        characteristic: number;
        classPartitions: Array<Array<number>>;
        columnNames: Array<string>;
        constructorField: number;
        dimBu: Array<number>;
        family: 'gl' | 'sl';
        geometricClasses: Array<{
          componentGroupOrder: number;
          dimBu: number;
          dimension: number;
          name: string;
          partition: Array<number>;
        }>;
        kind: 'split-a';
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        omega: Array<Array<Array<[number, string, string]>>>;
        parameters: Array<number>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: null;
        relativeRank: number;
        rootRank: number;
        rowNames: Array<string>;
        scalar: Array<Array<Array<[number, string, string]>>>;
        series: number;
        seriesCount: number;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        specializations: Array<{
          L: Array<Array<string>>;
          fieldSize: number;
          omega: Array<Array<string>>;
          scalar: Array<Array<string>>;
        }>;
      }
    | {
        F: Array<Array<number>>;
        L: Array<Array<Array<[number, string, string]>>>;
        blocks: Array<Array<number>>;
        centralCharacter: Array<{ exponent: number; order: number }>;
        characteristic: number;
        classPartitions: Array<Array<number>>;
        columnNames: Array<string>;
        constructorField: number;
        dimBu: Array<number>;
        family: 'u';
        geometricClasses: Array<{
          componentGroupOrder: number;
          dimBu: number;
          dimension: number;
          name: string;
          partition: Array<number>;
        }>;
        kind: 'unitary-a';
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        omega: Array<Array<Array<[number, string, string]>>>;
        parameters: Array<number>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: Array<number>;
        relativeRank: number;
        rootRank: number;
        rowNames: Array<string>;
        scalar: Array<Array<Array<[number, string, string]>>>;
        series: number;
        seriesCount: number;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        specializations: Array<{
          L: Array<Array<string>>;
          fieldSize: number;
          omega: Array<Array<string>>;
          scalar: Array<Array<string>>;
        }>;
      }
    | {
        F: Array<Array<number>>;
        L: Array<Array<Array<[number, string, string]>>>;
        blocks: Array<Array<number>>;
        centralCharacter: Array<{ exponent: number; order: number }>;
        characteristic: number;
        classPartitions: Array<Array<number>>;
        columnNames: Array<string>;
        constructorField: number;
        dimBu: Array<number>;
        family: 'sp' | 'psp' | 'so' | 'spin';
        geometricClasses: Array<{
          componentGroupOrder: number;
          dimBu: number;
          dimension: number;
          name: string;
          partition: Array<number>;
        }>;
        kind: 'bc';
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        omega: Array<Array<Array<[number, string, string]>>>;
        parameters: Array<number>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: null;
        relativeRank: number;
        rootRank: number;
        rowNames: Array<string>;
        scalar: Array<Array<Array<[number, string, string]>>>;
        series: number;
        seriesCount: number;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        specializations: Array<{
          L: Array<Array<string>>;
          fieldSize: number;
          omega: Array<Array<string>>;
          scalar: Array<Array<string>>;
        }>;
      }
    | {
        F: Array<Array<number>>;
        L: Array<Array<Array<[number, string, string]>>>;
        blocks: Array<Array<number>>;
        centralCharacter: Array<{ exponent: number; order: number }>;
        characteristic: number;
        classPartitions: Array<Array<number>>;
        columnNames: Array<string>;
        constructorField: number;
        dimBu: Array<number>;
        family: 'so' | 'spin';
        geometricClasses: Array<{
          componentGroupOrder: number;
          dimBu: number;
          dimension: number;
          name: string;
          partition: Array<number>;
        }>;
        kind: 'split-d';
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        omega: Array<Array<Array<[number, string, string]>>>;
        parameters: Array<number>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: null;
        relativeRank: number;
        rootRank: number;
        rowNames: Array<string>;
        scalar: Array<Array<Array<[number, string, string]>>>;
        series: number;
        seriesCount: number;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        specializations: Array<{
          L: Array<Array<string>>;
          fieldSize: number;
          omega: Array<Array<string>>;
          scalar: Array<Array<string>>;
        }>;
      }
    | {
        F: Array<Array<number>>;
        L: Array<Array<Array<[number, string, string]>>>;
        blocks: Array<Array<number>>;
        centralCharacter: Array<{ exponent: number; order: number }>;
        characteristic: number;
        classPartitions: Array<Array<number>>;
        columnNames: Array<string>;
        constructorField: number;
        dimBu: Array<number>;
        family: 'so-';
        geometricClasses: Array<{
          componentGroupOrder: number;
          dimBu: number;
          dimension: number;
          name: string;
          partition: Array<number>;
        }>;
        kind: 'twisted-d';
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        omega: Array<Array<Array<[number, string, string]>>>;
        parameters: Array<number>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: Array<number>;
        relativeRank: number;
        rootRank: number;
        rowNames: Array<string>;
        scalar: Array<Array<Array<[number, string, string]>>>;
        series: number;
        seriesCount: number;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        specializations: Array<{
          L: Array<Array<string>>;
          fieldSize: number;
          omega: Array<Array<string>>;
          scalar: Array<Array<string>>;
        }>;
      }
  >;
  coefficientBasis: Array<string>;
  conventions: { axes: string; comparison: string; indices: string; scope: string; series: string };
  polynomialSchema: 'chevie-exact-laurent-v1';
  referenceBuild: { patch: string; patchSha256: string; scope: string };
  schema: 'chevie-principal-icc-higher-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type ProductLeviFixture = {
  cases: Array<
    | {
        F: Array<Array<number>>;
        coset: boolean;
        degreeIndex: Array<[number, string, string]>;
        factorData: Array<{
          F: Array<Array<number>>;
          coset: boolean;
          degreeIndex: Array<[number, string, string]>;
          inducedDegrees: Array<Array<[number, string, string]>>;
          induction: Array<Array<Array<[number, string, string]>>>;
          leviCoroots: Array<Array<number>>;
          leviFrobenius: Array<Array<number>>;
          leviRoots: Array<Array<number>>;
          leviSimpleRoots: Array<number>;
          nativeLeviFrobenius: Array<Array<number>>;
          principalSourceIndices: Array<number>;
          principalTargetIndices: Array<number>;
          principalWeylInduction: Array<Array<Array<[number, string, string]>>> | null;
          rank: number;
          restriction: Array<Array<Array<[number, string, string]>>>;
          simpleCoroots: Array<Array<number>>;
          simpleRoots: Array<Array<number>>;
          sourceCharacters: Array<{
            A: number;
            a: number;
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameterTuple: Array<[string, Array<number | Array<number>>]>;
          }>;
          targetCharacters: Array<{
            A: number;
            a: number;
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameterTuple: Array<[string, Array<number | Array<number>>]>;
          }>;
          twistWord: Array<never>;
          verifiedInduction: Array<Array<Array<[number, string, string]>>>;
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'harishChandra';
        leviCoroots: Array<Array<number>>;
        leviFrobenius: Array<Array<number>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        mode?: 'explicit';
        name: string;
        nativeLeviFrobenius: Array<Array<number>>;
        principalSourceIndices: Array<number>;
        principalTargetIndices: Array<number>;
        principalWeylInduction: Array<Array<Array<[number, string, string]>>> | null;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        sourceCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number | Array<number>>]>;
        }>;
        sourceTensorOrder: Array<number>;
        targetCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number | Array<number>>]>;
        }>;
        targetTensorOrder: Array<number>;
        twistWord: Array<never>;
        verifiedInduction: Array<Array<Array<[number, string, string]>>>;
      }
    | {
        F: Array<Array<number>>;
        coset: boolean;
        degreeIndex: Array<[number, string, string]>;
        factorData: [
          {
            F: Array<Array<number>>;
            coset: boolean;
            degreeIndex: Array<[number, string, string]>;
            inducedDegrees: Array<Array<[number, string, string]>>;
            induction: Array<Array<Array<[number, string, string]>>>;
            leviCoroots: Array<Array<number>>;
            leviFrobenius: Array<Array<number>>;
            leviRoots: Array<Array<number>>;
            leviSimpleRoots: Array<number>;
            nativeLeviFrobenius: Array<Array<number>>;
            principalSourceIndices: Array<never>;
            principalTargetIndices: Array<never>;
            principalWeylInduction: null;
            rank: number;
            restriction: Array<Array<Array<[number, string, string]>>>;
            simpleCoroots: Array<Array<number>>;
            simpleRoots: Array<Array<number>>;
            sourceCharacters: Array<{
              A: number;
              a: number;
              degree: Array<[number, string, string]>;
              fakeDegree: Array<[number, string, string]>;
              frobeniusEigenvalue: { exponent: number; order: number };
              name: string;
              parameterTuple: Array<[string, Array<number | Array<number>>]>;
            }>;
            targetCharacters: Array<{
              A: number;
              a: number;
              degree: Array<[number, string, string]>;
              fakeDegree: Array<[number, string, string]>;
              frobeniusEigenvalue: { exponent: number; order: number };
              name: string;
              parameterTuple: Array<[string, Array<number | Array<number>>]>;
            }>;
            twistWord: Array<number>;
            verifiedInduction: Array<Array<Array<[number, string, string]>>>;
          },
          {
            F: Array<Array<number>>;
            coset: false;
            degreeIndex: Array<[number, string, string]>;
            inducedDegrees: Array<Array<[number, string, string]>>;
            induction: Array<Array<Array<[number, string, string]>>>;
            leviCoroots: Array<Array<number>>;
            leviFrobenius: Array<Array<number>>;
            leviRoots: Array<Array<number>>;
            leviSimpleRoots: Array<number>;
            nativeLeviFrobenius: Array<Array<number>>;
            principalSourceIndices: Array<never>;
            principalTargetIndices: Array<never>;
            principalWeylInduction: null;
            rank: number;
            restriction: Array<Array<Array<[number, string, string]>>>;
            simpleCoroots: Array<Array<number>>;
            simpleRoots: Array<Array<number>>;
            sourceCharacters: Array<{
              A: number;
              a: number;
              degree: Array<[number, string, string]>;
              fakeDegree: Array<[number, string, string]>;
              frobeniusEigenvalue: { exponent: number; order: number };
              name: string;
              parameterTuple: Array<[string, Array<number>]>;
            }>;
            targetCharacters: Array<{
              A: number;
              a: number;
              degree: Array<[number, string, string]>;
              fakeDegree: Array<[number, string, string]>;
              frobeniusEigenvalue: { exponent: number; order: number };
              name: string;
              parameterTuple: Array<[string, Array<number | Array<number>>]>;
            }>;
            twistWord: Array<number>;
            verifiedInduction: Array<Array<Array<[number, string, string]>>>;
          },
        ];
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'lusztig';
        leviCoroots: Array<Array<number>>;
        leviFrobenius: Array<Array<number>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        mode?: 'explicit';
        name: string;
        nativeLeviFrobenius: Array<Array<number>>;
        principalSourceIndices: Array<never>;
        principalTargetIndices: Array<never>;
        principalWeylInduction: null;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        sourceCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number | Array<number>>]>;
        }>;
        sourceTensorOrder: Array<number>;
        targetCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number | Array<number>>]>;
        }>;
        targetTensorOrder: Array<number>;
        twistWord: Array<number>;
        verifiedInduction: Array<Array<Array<[number, string, string]>>>;
      }
  >;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-product-levi-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type ProductsFixture = {
  cases: Array<{
    characteristic: number;
    factorData: [
      {
        F: Array<Array<number>>;
        catalog: {
          almostHarishChandraSeries: Array<{
            characterIndices: Array<number>;
            cuspidalName: string;
            frobeniusEigenvalue: { exponent: number; order: number };
            levi: Array<number>;
            parameterExponents: Array<number>;
            relativeCartan: Array<Array<Array<string>>>;
            relativeFrobenius?: Array<number>;
            relativeRank: number;
          }>;
          characters: Array<{
            ATwice: number;
            aTwice: number;
            degree: Array<[number, Array<string>]>;
            fakeDegree: Array<[number, Array<string>]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameter:
              | { kind: 'partition'; parts: Array<number> }
              | { kind: 'symbol'; symbol: Array<Array<number>> }
              | { factors: Array<{ kind: 'partition'; parts: Array<number> }>; kind: 'product' };
          }>;
          families: Array<{
            characterIndices: Array<number>;
            cospecialCharacter: number;
            fourier: Array<Array<Array<string>>>;
            labels: Array<string>;
            name: string;
            specialCharacter: number;
          }>;
          harishChandraSeries: Array<{
            characterIndices: Array<number>;
            cuspidalName: string;
            frobeniusEigenvalue: { exponent: number; order: number };
            levi: Array<number>;
            parameterExponents: Array<number>;
            relativeCartan: Array<Array<Array<string>>>;
            relativeRank: number;
          }>;
        };
        classSizes: Array<Array<[number, Array<string>]>>;
        classes: Array<{
          characters: Array<Array<Array<string>>>;
          componentCharacterNames: Array<string>;
          componentClassNames: Array<string>;
          componentClassSizes: Array<number>;
          componentGroupOrder: number;
          dimBu: number;
          dimension: number;
          name: string;
          partition: Array<number>;
        }>;
        closure: Array<Array<number>>;
        green: Array<Array<Array<[number, Array<string>]>>>;
        localGreen: Array<Array<Array<[number, Array<string>]>>>;
        localSystems: Array<[number, number]>;
        localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
        rank: number;
        rationalClasses: Array<[number, number]>;
        ree: false;
        series: Array<{
          centralCharacter: Array<{ exponent: number; order: number }>;
          greenClassNames: Array<string>;
          greenWords: Array<Array<number>>;
          hc: number;
          icc: {
            L: Array<Array<Array<[number, Array<string>]>>>;
            dimBu: Array<number>;
            omega: Array<Array<Array<[number, Array<string>]>>>;
            scalar: Array<Array<Array<[number, Array<string>]>>>;
          };
          levi: Array<number>;
          localSystems: Array<[number, number]>;
          relativeCartan: Array<Array<number>>;
          relativeFrobenius?: Array<number>;
          relativeRank: number;
        }>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        unipotent: Array<Array<Array<[number, Array<string>]>>>;
      },
      {
        F: Array<Array<number>>;
        catalog: {
          almostHarishChandraSeries: Array<{
            characterIndices: Array<number>;
            cuspidalName: string;
            frobeniusEigenvalue: { exponent: number; order: number };
            levi: Array<number>;
            parameterExponents: Array<never>;
            relativeCartan: Array<Array<Array<string>>>;
            relativeRank: number;
          }>;
          characters: Array<{
            ATwice: number;
            aTwice: number;
            degree: Array<[number, Array<string>]>;
            fakeDegree: Array<[number, Array<string>]>;
            frobeniusEigenvalue: { exponent: number; order: number };
            name: string;
            parameter: { kind: 'partition'; parts: Array<number> };
          }>;
          families: Array<{
            characterIndices: Array<number>;
            cospecialCharacter: number;
            fourier: Array<Array<Array<string>>>;
            labels: Array<string>;
            name: string;
            specialCharacter: number;
          }>;
          harishChandraSeries: Array<{
            characterIndices: Array<number>;
            cuspidalName: string;
            frobeniusEigenvalue: { exponent: number; order: number };
            levi: Array<number>;
            parameterExponents: Array<number>;
            relativeCartan: Array<Array<Array<string>>>;
            relativeRank: number;
          }>;
        };
        classSizes: Array<Array<[number, Array<string>]>>;
        classes: Array<{
          characters: Array<Array<Array<string>>>;
          componentCharacterNames: Array<string>;
          componentClassNames: Array<string>;
          componentClassSizes: Array<number>;
          componentGroupOrder: number;
          dimBu: number;
          dimension: number;
          name: string;
          partition: Array<number>;
        }>;
        closure: Array<Array<number>>;
        green: Array<Array<Array<[number, Array<string>]>>>;
        localGreen: Array<Array<Array<[number, Array<string>]>>>;
        localSystems: Array<[number, number]>;
        localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
        rank: number;
        rationalClasses: Array<[number, number]>;
        ree: false;
        series: Array<{
          centralCharacter: Array<{ exponent: number; order: number }>;
          greenClassNames: Array<string>;
          greenWords: Array<Array<number>>;
          hc: number;
          icc: {
            L: Array<Array<Array<[number, Array<string>]>>>;
            dimBu: Array<number>;
            omega: Array<Array<Array<[number, Array<string>]>>>;
            scalar: Array<Array<Array<[number, Array<string>]>>>;
          };
          levi: Array<number>;
          localSystems: Array<[number, number]>;
          relativeCartan: Array<Array<number>>;
          relativeRank: number;
        }>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        unipotent: Array<Array<Array<[number, Array<string>]>>>;
      },
    ];
    factors: [
      { family: 'sl' | 'sp' | 'u' | 'so'; parameters: Array<number> },
      { family: 'sl' | 'gl'; parameters: Array<number> },
    ];
    fieldSize: number;
    whole: {
      F?: Array<Array<number>>;
      catalog?: {
        almostHarishChandraSeries: Array<{
          characterIndices: Array<number>;
          cuspidalName: string;
          frobeniusEigenvalue: { exponent: number; order: number };
          levi: Array<number>;
          parameterExponents: Array<never>;
          relativeCartan: Array<Array<Array<string>>>;
          relativeRank: number;
        }>;
        characters: Array<{
          ATwice: number;
          aTwice: number;
          degree: Array<[number, Array<string>]>;
          fakeDegree: Array<[number, Array<string>]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            factors: Array<
              | { kind: 'partition'; parts: Array<number> }
              | { kind: 'symbol'; symbol: Array<Array<number>> }
            >;
            kind: 'product';
          };
        }>;
        families: Array<{
          characterIndices: Array<number>;
          cospecialCharacter: number;
          fourier: Array<Array<Array<string>>>;
          labels: Array<string>;
          name: string;
          specialCharacter: number;
        }>;
        harishChandraSeries: Array<{
          characterIndices: Array<number>;
          cuspidalName: string;
          frobeniusEigenvalue: { exponent: number; order: number };
          levi: Array<number>;
          parameterExponents: Array<number>;
          relativeCartan: Array<Array<Array<string>>>;
          relativeRank: number;
        }>;
      };
      classSizes?: Array<Array<[number, Array<string>]>>;
      classes?: Array<{
        characters: Array<Array<Array<string>>>;
        componentCharacterNames: Array<string>;
        componentClassNames: Array<string>;
        componentClassSizes: Array<number>;
        componentGroupOrder: number;
        dimBu: number;
        dimension: number;
        name: string;
        partition: Array<number>;
      }>;
      closure?: Array<Array<number>>;
      error?: string;
      green?: Array<Array<Array<[number, Array<string>]>>>;
      localGreen?: Array<Array<Array<[number, Array<string>]>>>;
      localSystems?: Array<[number, number]>;
      localUnipotent?: Array<Array<Array<[number, Array<string>]>>>;
      rank?: number;
      rationalClasses?: Array<[number, number]>;
      ree?: false;
      series?: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        greenClassNames: Array<string>;
        greenWords: Array<Array<number>>;
        hc: number;
        icc: {
          L: Array<Array<Array<[number, Array<string>]>>>;
          dimBu: Array<number>;
          omega: Array<Array<Array<[number, Array<string>]>>>;
          scalar: Array<Array<Array<[number, Array<string>]>>>;
        };
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
      }>;
      simpleCoroots?: Array<Array<number>>;
      simpleRoots?: Array<Array<number>>;
      unipotent?: Array<Array<Array<[number, Array<string>]>>>;
    };
  }>;
  conventions: string;
  cyclotomicModulus: Array<string>;
  cyclotomicOrder: number;
  generator: string;
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1';
  schema: 'chevie-products-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
  sourceOverlay: { path: string; sha256: string };
};

export type RankOneValuesFixture = {
  cases: Array<{
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    columnNames: Array<string>;
    dimension: number;
    family: 'sp' | 'sl' | 'psp' | 'pgl' | 'csp' | 'gl';
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<number>>;
      componentClassNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    green: Array<Array<Array<[number, string, string]>>>;
    greenPartitions: Array<Array<number>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, string, string]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, string, string]>>>;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceGreenClassNames: Array<Array<string>>;
    specializations: Array<{
      characteristic: number;
      classSizes: Array<string>;
      fieldSize: string;
      frobeniusPower: number;
      green: Array<Array<{ a: string; b: string; radicand: string }>>;
      unipotent: Array<Array<{ a: string; b: string; radicand: string }>>;
    }>;
    unipotent: Array<Array<Array<[number, string, string]>>>;
    unipotentPartitions: Array<Array<number>>;
    unipotentRowNames: Array<string>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-rank-one-values-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type ReeF4CharactersFixture = {
  cases: Array<{
    almostHarishChandraSeries: Array<{
      characterIndices: Array<number>;
      cuspidalName: string;
      frobeniusEigenvalue: { exponent: number; order: number };
      levi: Array<number>;
      parameterExponents: Array<never>;
      relativeCartan: Array<Array<Array<string>>>;
      relativeFrobenius?: Array<number>;
      relativeRank: number;
    }>;
    canonicalRoots: Array<number>;
    characters: Array<{
      A: number;
      a: number;
      degree: Array<[number, Array<string>]>;
      fakeDegree: Array<[number, Array<string>]>;
      frobeniusEigenvalue: { exponent: number; order: number };
      name: string;
      parameter: { cuspidalName: string; kind: 'harishChandra'; relativeParameter: Array<number> };
    }>;
    degreeSpecializations: Array<{ degrees: Array<string>; fieldSize: number }>;
    families: Array<{
      characterIndices: Array<number>;
      cospecialCharacter: number;
      fourier: Array<Array<Array<string>>>;
      labels: Array<string>;
      name: string;
      specialCharacter: number;
    }>;
    frame: string;
    harishChandraSeries: Array<{
      characterIndices: Array<number>;
      cuspidalName: string;
      frobeniusEigenvalue: { exponent: number; order: number };
      levi: Array<number>;
      parameterExponents: Array<number>;
      relativeCartan: Array<Array<Array<string>>>;
      relativeRank: number;
    }>;
    permutation: Array<number>;
    rootRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceFamilyOrder: Array<Array<number>>;
  }>;
  conventions: string;
  cyclotomicModulus: Array<string>;
  cyclotomicOrder: number;
  gapControl: {
    comparison: string;
    ordinaryDegrees: Array<number>;
    project: string;
    sha256: string;
    table: string;
    url: string;
    version: string;
  };
  generator: string;
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1';
  schema: 'chevie-ree-f4-characters-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type ReeF4ClassMetadataFixture = {
  cases: Array<{
    basePullback: Array<Array<number>>;
    canonicalRoots: Array<number>;
    characteristic: number;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentClassNames: Array<string>;
      componentFrobenius?: {
        characterPermutation: Array<number>;
        classPermutation: Array<number>;
        stableCharacterIndices: Array<number>;
        twistedClassNames: Array<string>;
        twistedClassSizes: Array<number>;
      };
      componentGroupCenterInvariantFactors: Array<number>;
      componentGroupInvariantFactors?: Array<number>;
      componentGroupIsAbelian: boolean;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    fields: Array<{
      fieldSize: number;
      groupOrder: string;
      metadata: {
        closureCovers: Array<Array<number>>;
        rationalClassCounts: Array<number>;
        rationalClassNames: Array<string>;
        rationalClasses: Array<[number, number]>;
      };
    }>;
    frame: string;
    metadata: {
      closureCovers: Array<Array<number>>;
      rationalClassCounts: Array<number>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
    };
    permutation: Array<number>;
    pullbacks: Array<{ fieldSize: string; m: number; matrix: Array<Array<string>>; t: string }>;
    simpleCoroots: Array<Array<number>>;
    simpleRootPermutation: Array<number>;
    simpleRoots: Array<Array<number>>;
    stableSplitClassIndices: Array<number>;
  }>;
  conventions: string;
  generator: string;
  schema: 'chevie-ree-f4-class-metadata-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type ReeF4GreenFixture = {
  cases: Array<{
    canonicalRoots: Array<number>;
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    columnNames: Array<string>;
    components: Array<{
      characters: Array<Array<Array<string>>>;
      classSizes: Array<number>;
      geometricCharacterIndices: Array<number>;
      order: number;
      trivialCharacter: number;
    }>;
    frame: string;
    green: Array<Array<Array<[number, Array<string>]>>>;
    localGreen: Array<Array<Array<[number, Array<string>]>>>;
    localSystems: Array<[number, number]>;
    permutation: Array<number>;
    rationalClasses: Array<[number, number]>;
    rowNames: Array<string>;
    rowWords: Array<Array<number>>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    specializations: Array<{
      classSizes: Array<string>;
      fieldSize: number;
      green: Array<Array<string>>;
    }>;
    springerSeries: Array<{
      centralCharacter: Array<never>;
      characterNames: Array<string>;
      defect: number;
      frobeniusScalars?: Array<{ exponent: number; order: number }>;
      greenSigns?: Array<number>;
      harishChandraSeries: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeCartan: Array<Array<number>>;
      relativeFrobenius?: Array<number>;
      relativeFrobeniusPullback?: Array<Array<number>>;
      relativeRank: number;
    }>;
  }>;
  conventions: string;
  cyclotomicModulus: Array<string>;
  cyclotomicOrder: number;
  generator: string;
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1';
  schema: 'chevie-ree-f4-green-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceOverlay: { path: string; sha256: string; uclSha256: string };
  weyl: {
    characterNames: Array<string>;
    characters: Array<Array<Array<string>>>;
    classNames: Array<string>;
    classSizes: Array<string>;
    classWords: Array<Array<number>>;
    dimBu: Array<number>;
    fakeDegrees: Array<Array<[number, Array<string>]>>;
    order: string;
    restrictions: Array<number>;
    torusDeterminants: Array<Array<[number, string, string]>>;
  };
};

export type ReeF4IccFixture = {
  cases: Array<{
    canonicalRoots: Array<number>;
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    columnNames: Array<string>;
    components: Array<{
      characters: Array<Array<Array<string>>>;
      classSizes: Array<number>;
      geometricCharacterIndices: Array<number>;
      order: number;
      trivialCharacter: number;
    }>;
    frame: string;
    green: Array<Array<Array<[number, Array<string>]>>>;
    greenIndices: Array<Array<number>>;
    icc: Array<{
      L: Array<Array<Array<[number, Array<string>]>>>;
      blocks: Array<Array<number>>;
      centralCharacter: Array<never>;
      columnNames: Array<string>;
      dimBu: Array<number>;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      omega: Array<Array<Array<[number, Array<string>]>>>;
      relativeCartan: Array<Array<number>>;
      relativeFrobenius: Array<number> | null;
      relativeRank: number;
      rowNames: Array<string>;
      scalar: Array<Array<Array<[number, Array<string>]>>>;
      series: number;
      specializations: Array<{
        L: Array<Array<Array<string>>>;
        fieldSize: number;
        omega: Array<Array<Array<string>>>;
        scalar: Array<Array<Array<string>>>;
      }>;
    }>;
    localGreen: Array<Array<Array<[number, Array<string>]>>>;
    localSystems: Array<[number, number]>;
    permutation: Array<number>;
    rationalClasses: Array<[number, number]>;
    rowNames: Array<string>;
    rowSeries: Array<number>;
    rowWords: Array<Array<number>>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    specializations: Array<{
      classSizes: Array<string>;
      fieldSize: number;
      green: Array<Array<Array<string>>>;
    }>;
    springerSeries: Array<{
      centralCharacter: Array<never>;
      characterNames: Array<string>;
      defect: number;
      frobeniusScalars?: Array<{ exponent: number; order: number }>;
      greenSigns?: Array<number>;
      harishChandraSeries: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeCartan: Array<Array<number>>;
      relativeFrobenius?: Array<number>;
      relativeFrobeniusPullback?: Array<Array<number>>;
      relativeRank: number;
    }>;
  }>;
  conventions: string;
  cyclotomicModulus: Array<string>;
  cyclotomicOrder: number;
  generator: string;
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1';
  schema: 'chevie-ree-f4-icc-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
  sourceOverlay: { path: string; sha256: string; uclSha256: string };
  weyl: Array<{
    characterNames: Array<string>;
    characters: Array<Array<Array<string>>>;
    classNames: Array<string>;
    classSizes: Array<string>;
    classWords: Array<Array<number>>;
    fakeDegrees: Array<Array<[number, Array<string>]>>;
    order: string;
    rank: number;
    torusDeterminants: Array<Array<[number, string, string]>>;
  }>;
};

export type ReeF4ValuesFixture = {
  cases: Array<{
    canonicalRoots: Array<number>;
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    columnNames: Array<string>;
    components: Array<{
      characters: Array<Array<Array<string>>>;
      classSizes: Array<number>;
      geometricCharacterIndices: Array<number>;
      order: number;
      trivialCharacter: number;
    }>;
    frame: string;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
    permutation: Array<number>;
    rationalClasses: Array<[number, number]>;
    rowNames: Array<string>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    specializations: Array<{
      classSizes: Array<string>;
      fieldSize: number;
      localUnipotent: Array<Array<Array<string>>>;
      unipotent: Array<Array<Array<string>>>;
    }>;
    springerAlmostCharacterRows: Array<Array<number>>;
    springerSeries: Array<{
      centralCharacter: Array<never>;
      characterNames: Array<string>;
      defect: number;
      frobeniusScalars?: Array<{ exponent: number; order: number }>;
      greenSigns?: Array<number>;
      harishChandraSeries: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeCartan: Array<Array<number>>;
      relativeFrobenius?: Array<number>;
      relativeFrobeniusPullback?: Array<Array<number>>;
      relativeRank: number;
    }>;
    unipotent: Array<Array<Array<[number, Array<string>]>>>;
  }>;
  conventions: string;
  cyclotomicModulus: Array<string>;
  cyclotomicOrder: number;
  gapControl: {
    centralizers: Array<number>;
    columnIndices: Array<number>;
    comparedEntries: number;
    comparedMatrixSha256: string;
    conventions: string;
    elementOrders: Array<number>;
    project: string;
    rowIndices: Array<number>;
    sha256: string;
    squareColumns: Array<number>;
    table: string;
    url: string;
    version: string;
  };
  generator: string;
  himstedtControl: {
    characterIndices: Array<number>;
    columnNames: Array<string>;
    convention: string;
    epsilon4: { exponent: number; order: number };
    polynomialVariable: string;
    table: string;
    url: string;
  };
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1';
  schema: 'chevie-ree-f4-values-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
  sourceOverlay: { path: string; sha256: string };
};

export type SemisimpleElementsFixture = {
  actionConvention: string;
  cases: Array<{
    actions: Array<{
      coordinates: Array<string>;
      matrix: Array<Array<number>>;
      word: Array<number>;
    }>;
    componentMatrices: Array<Array<Array<number>>>;
    connected: {
      cartan: Array<Array<number>>;
      coroots: Array<Array<number>>;
      rootInclusion: Array<number>;
      roots: Array<Array<number>>;
      simpleCoroots: Array<Array<number>>;
      simpleRootIndices: Array<number>;
      simpleRoots: Array<Array<number>>;
      weylOrder: string;
    };
    coordinates: Array<string>;
    coroots: Array<Array<number>>;
    inputCoordinates: Array<string>;
    name: string;
    orbit: Array<Array<string>>;
    order: string;
    pullback?: { coordinates: Array<string>; matrix: Array<Array<number>> };
    rank: number;
    rootPhases: Array<string>;
    roots: Array<Array<number>>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
  }>;
  centralizerConvention: string;
  coordinateConvention: string;
  schema: 'chevie-semisimple-elements-v1';
  scope: string;
  source: { license: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type SemisimpleEnumerationFixture = {
  calculation: string;
  cases: Array<{
    ambientFrobenius: Array<Array<number>>;
    baseField: { degree: number; generator: number; modulus: Array<number>; prime: number };
    classes: Array<{
      centralizerOrder: string;
      connectedFrobenius: Array<Array<number>>;
      coordinates: Array<string>;
      elementOrder: string;
      exponents: Array<number>;
      id: string;
      matrix?: Array<Array<number>>;
      order?: number;
      polynomial: Array<number>;
    }>;
    constructor: string;
    dimension: number;
    fieldSize: number;
    geometricCount: number;
    groupOrder: string;
    method: string;
    name: string;
    rank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    splittingField: { degree: number; generator: number; modulus: Array<number>; prime: number };
  }>;
  coordinateConvention: string;
  frobeniusConvention: string;
  schema: 'semisimple-enumeration-v1';
  source: { generator: string; kind: 'independent-finite-groups'; license: string };
};

export type SemisimpleRationalPgl3Fixture = {
  calculation: string;
  cases: Array<{
    centralizerOrder: string;
    centralizerOrderPolynomial: Array<[number, string, string]>;
    commutationSpaces: Array<{ dimension: number; invertibleMatrices: string; scalar: number }>;
    companion: Array<Array<number>>;
    componentFixedOrder: string;
    connectedFrobenius: Array<Array<number>>;
    connectedOrder: string;
    connectedOrderPolynomial: Array<[number, string, string]>;
    cubeScalar: number;
    eigenvalueFrobenius: Array<number>;
    fieldSize: number;
    name: string;
  }>;
  classConvention: string;
  coordinateConvention: string;
  fieldConvention: string;
  frobeniusConvention: string;
  polynomialSchema: 'Sorted [exponent,a,b] in the exact basis (1,zeta3); b=0 for these integer polynomials.';
  schema: 'semisimple-rational-pgl3-v1';
  source: { generator: string; kind: 'independent-finite-field-linear-algebra'; license: string };
};

export type SemisimpleRationalFixture = {
  cases: Array<{
    ambientFrobenius: Array<Array<number>>;
    classes: Array<{
      centralizerOrder: string;
      centralizerOrderPolynomial: Array<[number, string, string]>;
      componentCentralizerOrder: string;
      connectedFrobenius: Array<Array<number>>;
      connectedOrder: string;
      connectedOrderPolynomial: Array<[number, string, string]>;
      labelWord: Array<number>;
      members: Array<Array<Array<number>>>;
      representative: Array<Array<number>>;
    }>;
    componentActions: Array<{ image: Array<Array<number>>; matrix: Array<Array<number>> }>;
    connectedFrobenius: Array<Array<number>>;
    connectedSimpleCoroots: Array<Array<number>>;
    connectedSimpleRoots: Array<Array<number>>;
    coordinates: Array<string>;
    fieldSize: number;
    frobeniusImage: Array<string>;
    name: string;
    rank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRootIndices: Array<number>;
    simpleRoots: Array<Array<number>>;
    transportedFrobenius: Array<Array<number>>;
    transporterWord: Array<number>;
  }>;
  componentConvention: string;
  coordinateConvention: string;
  frobeniusConvention: string;
  labelConvention: string;
  polynomialSchema: 'Sorted [exponent,a,b] in the exact basis (1,zeta3); reduced rational strings, omitted zero terms. All recorded order coefficients are integers and b=0.';
  schema: 'chevie-semisimple-rational-v1';
  source: { license: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type SoFourLeviFixture = {
  cases: Array<
    | {
        F: Array<Array<number>>;
        coset: boolean;
        degreeIndex: Array<[number, string, string]>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'harishChandra';
        leviCoroots: Array<Array<number>>;
        leviFrobenius: Array<Array<number>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviFrobenius: Array<Array<number>>;
        principalSourceIndices: Array<number>;
        principalTargetIndices: Array<number>;
        principalWeylInduction: Array<Array<Array<[number, string, string]>>>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        sourceCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number>]>;
        }>;
        targetCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number>]>;
        }>;
        twistWord: Array<never>;
        variant:
          | 'so'
          | 'identity'
          | 'reordered'
          | 'shear'
          | 'torus'
          | 'torus-inverse'
          | 'torus-shear';
        verifiedInduction: Array<Array<Array<[number, string, string]>>>;
      }
    | {
        F: Array<Array<number>>;
        coset: boolean;
        degreeIndex: Array<[number, string, string]>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'lusztig';
        leviCoroots: Array<Array<number>>;
        leviFrobenius: Array<Array<number>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviFrobenius: Array<Array<number>>;
        principalSourceIndices: Array<never>;
        principalTargetIndices: Array<never>;
        principalWeylInduction: null;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        sourceCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number>]>;
        }>;
        targetCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number>]>;
        }>;
        twistWord: Array<number>;
        variant:
          | 'so'
          | 'identity'
          | 'reordered'
          | 'shear'
          | 'torus'
          | 'torus-inverse'
          | 'torus-shear';
        verifiedInduction: Array<Array<Array<[number, string, string]>>>;
      }
  >;
  coefficientDomain: 'Q';
  controls: Array<
    | {
        F: Array<Array<number>>;
        coset: false;
        degreeIndex: Array<[number, string, string]>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'harishChandra';
        leviCoroots: Array<Array<number>>;
        leviFrobenius: Array<Array<number>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviFrobenius: Array<Array<number>>;
        principalSourceIndices: Array<number>;
        principalTargetIndices: Array<number>;
        principalWeylInduction: Array<Array<Array<[number, string, string]>>>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        sourceCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number>]>;
        }>;
        targetCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number>]>;
        }>;
        twistWord: Array<never>;
        variant: 'pso' | 'spin';
        verifiedInduction: Array<Array<Array<[number, string, string]>>>;
      }
    | {
        F: Array<Array<number>>;
        coset: false;
        degreeIndex: Array<[number, string, string]>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'lusztig';
        leviCoroots: Array<Array<number>>;
        leviFrobenius: Array<Array<number>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviFrobenius: Array<Array<number>>;
        principalSourceIndices: Array<never>;
        principalTargetIndices: Array<never>;
        principalWeylInduction: null;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        sourceCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number>]>;
        }>;
        targetCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number>]>;
        }>;
        twistWord: Array<number>;
        variant: 'pso' | 'spin';
        verifiedInduction: Array<Array<Array<[number, string, string]>>>;
      }
  >;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-so-four-levi-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type SpinBClassMetadataFixture = {
  cases: Array<{
    characteristic: number;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentClassNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    closureCovers: Array<Array<number>>;
    dimension: number;
    family: 'spin' | 'spin-shear' | 'spin-reordered';
    fields: Array<{
      fieldSize: number;
      rationalClassCounts: Array<number>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
      sourceClassPermutations: Array<Array<number>>;
      springerSeries: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        defect: number;
        harishChandraSeries: number | null;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
      }>;
    }>;
    formal: {
      rationalClassCounts: Array<number>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
      sourceClassPermutations: Array<Array<number>>;
      springerSeries: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        defect: number;
        harishChandraSeries: number | null;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
      }>;
    };
    rank: number;
    referenceDiagnostics: Array<{
      classIndex: number;
      classSizes: Array<number>;
      elementOrders: Array<Array<number>>;
      normalizedCharacterTable: Array<Array<string>>;
      order: number;
    }>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
  }>;
  conventions: string;
  generator: string;
  oracleGaps: Array<{
    api: string;
    dimension: number;
    error: string;
    partition: Array<number>;
    rank: number;
  }>;
  schema: 'chevie-spin-b-class-metadata-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type SpinBValuesFixture = {
  cases: Array<{
    adjointColumnNames: Array<string>;
    adjointFusion: Array<number>;
    characteristic: number;
    classSizes: Array<Array<[number, Array<string>]>>;
    columnNames: Array<string>;
    cyclotomicModulus: Array<string>;
    cyclotomicOrder: number;
    dimension: number;
    family: 'spin';
    fieldBranch: number;
    fieldControls: Array<number>;
    frobenius: Array<Array<number>>;
    geometricClasses: Array<{
      activeCharacters: Array<number>;
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<Array<string>>>;
      componentClassNames: Array<string>;
      componentClassSizes: Array<number>;
      componentOrder: number;
      dimBu: number;
      name: string;
      partition: Array<number>;
      rawSourceElementOrders: Array<Array<number>>;
      rawSourceOrder: number;
      retainedClasses: Array<number>;
      weights: Array<string>;
    }>;
    green: Array<Array<Array<[number, Array<string>]>>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, Array<string>]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
    ordinaryDecomposition: Array<Array<string>>;
    rank: number;
    rationalClasses: Array<[number, number]>;
    regularClass: number;
    rowBipartitions: Array<Array<Array<number>>>;
    rowDegeneracies: Array<null>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceComparison: string;
    springerSeries: Array<{
      faithful: boolean;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      phase: string;
      relativeRank: number;
      rowNames: Array<string>;
    }>;
    symbolDegeneracies: Array<null>;
    unipotent: Array<Array<Array<[number, Array<string>]>>>;
    unipotentRowNames: Array<string>;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  mathematicalSource: { result: string; url: string };
  oracleGaps: Array<{
    api: Array<string>;
    dimension: number;
    error: string;
    partition: Array<number>;
    rank: number;
  }>;
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-spin-b-values-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type SpinClassRecordsFixture = {
  cases: Array<{
    characteristic: number;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentClassNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    closureCovers: Array<Array<number>>;
    dimension: number;
    family: 'spin' | 'halfspin' | 'spin-';
    fieldSize: number;
    frobenius?: Array<Array<number>>;
    rationalClassCounts: Array<number>;
    rootRank: number;
    semisimpleRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceComponents: Array<{
      characterNames: Array<string>;
      classNames: Array<string>;
      elementOrders: Array<Array<number>>;
      invariantFactors: Array<number> | null;
      order: number;
    }>;
    springerSeries: Array<{
      centralCharacter: Array<{ exponent: number; order: number }>;
      defect: number | null;
      harishChandraSeries: number | null;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
    untwistedComponents: Array<{
      characterNames: Array<string>;
      classNames: Array<string>;
      elementOrders: Array<Array<number>>;
      invariantFactors: Array<number> | null;
      order: number;
    }>;
  }>;
  conventions: string;
  generator: string;
  parityFields: Array<string>;
  schema: 'chevie-spin-class-records-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type SpinDClassMetadataFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    characteristic: number;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentClassNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    closureCovers: Array<Array<number>>;
    components: Array<{
      characters: Array<Array<Array<string>>>;
      classSizes: Array<number>;
      order: number;
    }>;
    dimension: number;
    family: 'spin' | 'spin-' | 'halfspin' | 'halfspin-twist';
    fields: Array<{
      activeCharacters: Array<Array<number>>;
      fieldSize: number;
      rationalClassCounts: Array<number>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
      referenceDiagnostics: Array<{
        characterNames: Array<string>;
        classNames: Array<string>;
        elementOrders: Array<Array<number>>;
        order: number;
      }>;
      retainedClasses: Array<Array<number>>;
      springerSeries: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        defect: number;
        harishChandraSeries: number | null;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius?: Array<number>;
        relativeRank: number;
      }>;
    }>;
    formal: {
      activeCharacters: Array<Array<number>>;
      fieldSize: number;
      rationalClassCounts: Array<number>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
      referenceDiagnostics: Array<{
        characterNames: Array<string>;
        classNames: Array<string>;
        elementOrders: Array<Array<number>>;
        order: number;
      }>;
      retainedClasses: Array<Array<number>>;
      springerSeries: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        defect: number;
        harishChandraSeries: number | null;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius?: Array<number>;
        relativeRank: number;
      }>;
    };
    orientation: 0 | 1;
    rank: number;
    rootFrameTransport: null | {
      certificate: string;
      frobenius: Array<Array<number>>;
      normalizedCoroots: Array<Array<number>>;
      normalizedRoots: Array<Array<number>>;
      rootPermutation: Array<number>;
    };
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  schema: 'chevie-spin-d-class-metadata-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type SpinDescentFixture = {
  cases: Array<{
    characteristic: number;
    classes: Array<{
      geometricComponent: {
        centerElementOrders: Array<Array<number>>;
        elementOrders: Array<Array<number>>;
        order: number;
      };
      name: string;
      partition: Array<number>;
      rationalClassCount: number;
      rationalClassNames: Array<string>;
      sourceComponent: {
        centerElementOrders: Array<Array<number>>;
        elementOrders: Array<Array<number>>;
        order: number;
      };
    }>;
    dimension: number;
    family: 'spin' | 'halfspin' | 'spin-';
    fieldSize: number;
    frobenius?: Array<Array<number>>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
  }>;
  conventions: string;
  generator: string;
  parityFields: Array<string>;
  schema: 'chevie-spin-descent-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type SpinFieldContrastFixture = {
  cases: Array<{
    characteristic: number;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentClassNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    closureCovers: Array<Array<number>>;
    dimension: number;
    family: 'spin' | 'spin-';
    fieldSize: number;
    frobenius?: Array<Array<number>>;
    rationalClassCounts: Array<number>;
    rootRank: number;
    semisimpleRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceComponents: Array<{
      characterNames: Array<string>;
      classNames: Array<string>;
      elementOrders: Array<Array<number>>;
      invariantFactors: Array<number>;
      order: number;
    }>;
    springerSeries: Array<{
      centralCharacter: Array<{ exponent: number; order: number }>;
      defect: number | null;
      harishChandraSeries: number | null;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
    untwistedComponents: Array<{
      characterNames: Array<string>;
      classNames: Array<string>;
      elementOrders: Array<Array<number>>;
      invariantFactors: Array<number>;
      order: number;
    }>;
  }>;
  conventions: string;
  generator: string;
  parityFields: Array<never>;
  schema: 'chevie-spin-class-records-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type SpinValuesFixture = {
  cases: Array<{
    adjointColumnNames: Array<string>;
    adjointFusion: Array<number>;
    characteristic: number;
    classSizes: Array<Array<[number, Array<string>]>>;
    columnNames: Array<string>;
    cyclotomicModulus: Array<string>;
    cyclotomicOrder: number;
    dimension: number;
    faithfulRetained: boolean;
    family: 'spin-' | 'spin';
    fieldBranch: number;
    frobenius: Array<Array<number>>;
    geometricClasses: Array<{
      activeCharacters: Array<number>;
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<Array<string>>>;
      componentClassNames: Array<string>;
      componentClassSizes: Array<number>;
      componentOrder: number;
      dimBu: number;
      name: string;
      partition: Array<number>;
      retainedClasses: Array<number>;
      weights: Array<string>;
    }>;
    green: Array<Array<Array<[number, Array<string>]>>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, Array<string>]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
    ordinaryDecomposition: Array<Array<string>>;
    rank: number;
    rationalClasses: Array<[number, number]>;
    rawSourceRegular: { classCount: number; elementOrders: Array<Array<number>>; order: number };
    regularClass: number;
    rowBipartitions: Array<Array<Array<number>>>;
    rowDegeneracies: Array<null | number>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceComparison: string;
    springerSeries: Array<{
      faithful: boolean;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      phase: string;
      relativeRank: number;
      rowNames: Array<string>;
    }>;
    symbolDegeneracies: Array<null | number>;
    unipotent: Array<Array<Array<[number, Array<string>]>>>;
    unipotentRowNames: Array<string>;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  coefficientBasis: Array<string>;
  componentCases: Array<{
    active: Array<number>;
    characterNames: Array<string>;
    characters: Array<Array<Array<string>>>;
    classNames: Array<string>;
    classSizes: Array<number>;
    order: number;
    outer: boolean;
    partition: Array<number>;
    rank: number;
    retained: Array<number>;
    weights: Array<string>;
  }>;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  mathematicalSources: Array<{ result: string; url: string }>;
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-spin-values-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type SplitACenterValuesFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    characteristic: number;
    classSizes: Array<Array<[number, Array<string>]>>;
    columnNames: Array<string>;
    cyclotomicModulus: Array<string>;
    cyclotomicOrder: number;
    dimension: number;
    family: 'sl' | 'slmod' | 'gl' | 'pgl';
    fieldBranch: number;
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<Array<string>>>;
      componentClassNames: Array<string>;
      dimBu: number;
      effectiveComponentOrder: number;
      name: string;
      partition: Array<number>;
    }>;
    green: Array<Array<Array<[number, Array<string>]>>>;
    greenPartitions: Array<Array<number>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, Array<string>]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
    quotient: number;
    rationalClasses: Array<[number, number]>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    springerSeries: Array<{
      centralCharacter: { exponent: number; order: number };
      hc: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      order: number;
      relativeRank: number;
      relativeTwisted: number;
      rowPartitions: Array<Array<number>>;
      sourceRowNames: Array<string>;
    }>;
    unipotent: Array<Array<Array<[number, Array<string>]>>>;
    unipotentRowNames: Array<string>;
  }>;
  coefficientBasis: string;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-split-a-center-values-v1';
  source: {
    license: string;
    notice: string;
    patch: { file: string; sha256: string };
    project: string;
    revision: string;
    url: string;
  };
};

export type SplitAClassMetadataFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    characteristic: number;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentClassNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    closureCovers: Array<Array<number>>;
    family:
      | 'gl'
      | 'pgl'
      | 'sl'
      | 'slmod'
      | 'tgl'
      | 'sl-torus'
      | 'sl-torus-inverse'
      | 'sl-shear'
      | 'sl-roots-reordered';
    fields: Array<{
      fieldSize: number;
      rationalClassCounts: Array<number>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
      springerSeries: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        defect: number;
        harishChandraSeries: number | null;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
      }>;
    }>;
    formal: {
      rationalClassCounts: Array<number>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
      springerSeries: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        defect: number;
        harishChandraSeries: number | null;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
      }>;
    };
    parameters: Array<number>;
    rootRank: number;
    semisimpleRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
  }>;
  conventions: string;
  generator: string;
  schema: 'chevie-split-a-class-metadata-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type SplitSoFourFixture = {
  cases: Array<{
    characteristic: number;
    data: {
      F: Array<Array<number>>;
      catalog: {
        almostHarishChandraSeries: Array<{
          characterIndices: Array<number>;
          cuspidalName: string;
          frobeniusEigenvalue: { exponent: number; order: number };
          levi: Array<number>;
          parameterExponents: Array<never>;
          relativeCartan: Array<Array<Array<string>>>;
          relativeRank: number;
        }>;
        characters: Array<{
          ATwice: number;
          aTwice: number;
          degree: Array<[number, Array<string>]>;
          fakeDegree: Array<[number, Array<string>]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            factors: Array<{ kind: 'partition'; parts: Array<number> }>;
            kind: 'product';
          };
        }>;
        families: Array<{
          characterIndices: Array<number>;
          cospecialCharacter: number;
          fourier: Array<Array<Array<string>>>;
          labels: Array<string>;
          name: string;
          specialCharacter: number;
        }>;
        harishChandraSeries: Array<{
          characterIndices: Array<number>;
          cuspidalName: string;
          frobeniusEigenvalue: { exponent: number; order: number };
          levi: Array<number>;
          parameterExponents: Array<number>;
          relativeCartan: Array<Array<Array<string>>>;
          relativeRank: number;
        }>;
      };
      classSizes: Array<Array<[number, Array<string>]>>;
      classes: Array<{
        characters: Array<Array<Array<string>>>;
        componentCharacterNames: Array<string>;
        componentClassNames: Array<string>;
        componentClassSizes: Array<number>;
        componentGroupOrder: number;
        dimBu: number;
        dimension: number;
        name: string;
        partition: Array<number>;
        rootPartitions: Array<Array<number>>;
      }>;
      closure: Array<Array<number>>;
      closureRelations: Array<Array<number>>;
      columnNames: Array<string>;
      coset: boolean;
      green: Array<Array<Array<[number, Array<string>]>>>;
      localGreen: Array<Array<Array<[number, Array<string>]>>>;
      localSystems: Array<[number, number]>;
      localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
      rank: number;
      rationalClasses: Array<[number, number]>;
      ree: false;
      series: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        characterNames: Array<string>;
        defect: number;
        greenClassNames: Array<string>;
        greenWords: Array<Array<number>>;
        hc: number;
        icc: {
          L: Array<Array<Array<[number, Array<string>]>>>;
          blocks: Array<Array<number>>;
          columnNames: Array<string>;
          dimBu: Array<number>;
          omega: Array<Array<Array<[number, Array<string>]>>>;
          rowNames: Array<string>;
          scalar: Array<Array<Array<[number, Array<string>]>>>;
        };
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius?: Array<number>;
        relativeRank: number;
      }>;
      simpleCoroots: Array<Array<number>>;
      simpleRoots: Array<Array<number>>;
      unipotent: Array<Array<Array<[number, Array<string>]>>>;
    };
    fieldSize: number;
    variant: 'so' | 'identity' | 'reordered' | 'shear' | 'torus' | 'torus-inverse' | 'torus-shear';
  }>;
  controls: Array<{
    characteristic: number;
    data: {
      F: Array<Array<number>>;
      catalog: {
        almostHarishChandraSeries: Array<{
          characterIndices: Array<number>;
          cuspidalName: string;
          frobeniusEigenvalue: { exponent: number; order: number };
          levi: Array<number>;
          parameterExponents: Array<never>;
          relativeCartan: Array<Array<Array<string>>>;
          relativeRank: number;
        }>;
        characters: Array<{
          ATwice: number;
          aTwice: number;
          degree: Array<[number, Array<string>]>;
          fakeDegree: Array<[number, Array<string>]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: {
            factors: Array<{ kind: 'partition'; parts: Array<number> }>;
            kind: 'product';
          };
        }>;
        families: Array<{
          characterIndices: Array<number>;
          cospecialCharacter: number;
          fourier: Array<Array<Array<string>>>;
          labels: Array<string>;
          name: string;
          specialCharacter: number;
        }>;
        harishChandraSeries: Array<{
          characterIndices: Array<number>;
          cuspidalName: string;
          frobeniusEigenvalue: { exponent: number; order: number };
          levi: Array<number>;
          parameterExponents: Array<number>;
          relativeCartan: Array<Array<Array<string>>>;
          relativeRank: number;
        }>;
      };
      classSizes: Array<Array<[number, Array<string>]>>;
      classes: Array<{
        characters: Array<Array<Array<string>>>;
        componentCharacterNames: Array<string>;
        componentClassNames: Array<string>;
        componentClassSizes: Array<number>;
        componentGroupOrder: number;
        dimBu: number;
        dimension: number;
        name: string;
        partition: Array<number>;
        rootPartitions: Array<Array<number>>;
      }>;
      closure: Array<Array<number>>;
      closureRelations: Array<Array<number>>;
      columnNames: Array<string>;
      coset: false;
      green: Array<Array<Array<[number, Array<string>]>>>;
      localGreen: Array<Array<Array<[number, Array<string>]>>>;
      localSystems: Array<[number, number]>;
      localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
      rank: number;
      rationalClasses: Array<[number, number]>;
      ree: false;
      series: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        characterNames: Array<string>;
        defect: number;
        greenClassNames: Array<string>;
        greenWords: Array<Array<number>>;
        hc: number;
        icc: {
          L: Array<Array<Array<[number, Array<string>]>>>;
          blocks: Array<Array<number>>;
          columnNames: Array<string>;
          dimBu: Array<number>;
          omega: Array<Array<Array<[number, Array<string>]>>>;
          rowNames: Array<string>;
          scalar: Array<Array<Array<[number, Array<string>]>>>;
        };
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
      }>;
      simpleCoroots: Array<Array<number>>;
      simpleRoots: Array<Array<number>>;
      unipotent: Array<Array<Array<[number, Array<string>]>>>;
    };
    family: 'pso' | 'spin';
    fieldSize: number;
  }>;
  conventions: string;
  cyclotomicModulus: Array<string>;
  cyclotomicOrder: number;
  generator: string;
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1';
  schema: 'chevie-split-so-four-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
  sourceOverlay: { path: string; sha256: string };
};

export type SplitSoValuesFixture = {
  cases: Array<{
    adjointColumnNames: Array<string>;
    adjointFusion: Array<number>;
    adjointGreenRows: Array<number>;
    characteristic: number;
    classSizes: Array<Array<[number, Array<string>]>>;
    columnNames: Array<string>;
    cyclotomicModulus: Array<string>;
    cyclotomicOrder: number;
    dimension: number;
    family: 'so';
    frobenius: Array<Array<number>>;
    geometricClasses: Array<{
      activeCharacters: Array<number>;
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<Array<string>>>;
      componentClassNames: Array<string>;
      componentClassSizes: Array<number>;
      componentOrder: number;
      dimBu: number;
      name: string;
      partition: Array<number>;
      retainedClasses: Array<number>;
      weights: Array<string>;
    }>;
    green: Array<Array<Array<[number, Array<string>]>>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, Array<string>]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
    ordinaryDecomposition: Array<Array<string>>;
    rank: number;
    rationalClasses: Array<[number, number]>;
    regularClass: number;
    rowBipartitions: Array<Array<Array<number>>>;
    rowDegeneracies: Array<null | number>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    specializations: Array<{ classSizes: Array<string>; fieldSize: string }>;
    springerSeries: Array<{
      hc: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      phase: string;
      relativeRank: number;
      rowNames: Array<string>;
    }>;
    symbolDegeneracies: Array<number | null>;
    unipotent: Array<Array<Array<[number, Array<string>]>>>;
    unipotentRowNames: Array<string>;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  mathematicalSources: Array<{ result: string; url: string }>;
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-split-so-values-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type SubspetsFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    ambientCoroots: Array<Array<number>>;
    ambientF: Array<Array<number>>;
    ambientRoots: Array<Array<number>>;
    ambientSimpleCoroots: Array<Array<number>>;
    ambientSimpleRoots: Array<Array<number>>;
    cartan: Array<Array<number>>;
    coroots: Array<Array<number>>;
    generatingRoots: Array<number>;
    inputF: Array<Array<number>>;
    name: string;
    phi: Array<number>;
    rank: number;
    rootInclusion: Array<number>;
    roots: Array<Array<number>>;
    simpleCoroots: Array<Array<number>>;
    simpleRootIndices: Array<number>;
    simpleRoots: Array<Array<number>>;
    twistWord: Array<number>;
  }>;
  indexConvention: string;
  matrixConvention: string;
  rootOrdering: string;
  schema: 'chevie-subspets-v1';
  source: { license: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type TorusSemisimpleIntersectionFixture = {
  cases: Array<{
    ambient: { permutation: Array<number>; sign: number };
    classIndex: number;
    classWord: Array<number>;
    constructor: string;
    coordinates: Array<string>;
    dimension: number;
    eigenvalues: Array<string>;
    fieldSize: number;
    name: string;
    points: Array<{
      coordinates: Array<string>;
      linearLift: Array<string>;
      transports: Array<{ permutation: Array<number>; shift: string; sign: number }>;
    }>;
    rational: { permutation: Array<number>; sign: number };
    rationalComponentOrder: string;
    semisimpleTransporter: Array<number>;
    torus: { permutation: Array<number>; sign: number };
    torusOrder: string;
    torusWord: Array<number>;
  }>;
  pointConvention: string;
  schema: 'torus-semisimple-intersection-v1';
  source: { generator: string; kind: 'independent-finite-torus-permutations'; license: string };
  torusConvention: string;
  transportConvention: string;
};

export type TorusTablesFixture = {
  cases: Array<{
    characteristic: number;
    factors: Array<{
      characterNames: Array<string>;
      classSizes: Array<Array<[number, Array<string>]>>;
      classes: Array<{
        componentCharacterNames: Array<string>;
        componentCharacters: Array<Array<Array<string>>>;
        componentClassNames: Array<string>;
        componentClassSizes: Array<number>;
        componentGroupOrder: number;
        dimBu: number;
        dimension: number;
        name: string;
        partition: Array<number>;
      }>;
      closureCovers: Array<Array<number>>;
      datum: {
        F: Array<Array<number>>;
        coset: boolean;
        rank: number;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
      };
      green: Array<Array<Array<[number, Array<string>]>>>;
      greenRowNames: Array<string>;
      localGreen: Array<Array<Array<[number, Array<string>]>>>;
      localSystems: Array<[number, number]>;
      localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
      springerSeries: Array<{
        L: Array<Array<Array<[number, Array<string>]>>>;
        blocks: Array<Array<number>>;
        centralCharacter: Array<{ exponent: number; order: number }>;
        columnNames: Array<string>;
        defect: number;
        dimBu: Array<number>;
        greenRowNames: Array<string>;
        harishChandraSeries: number | null;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        omega: Array<Array<Array<[number, Array<string>]>>>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
        rowNames: Array<string>;
        scalar: Array<Array<Array<[number, Array<string>]>>>;
      }>;
      unipotent: Array<Array<Array<[number, Array<string>]>>>;
    }>;
    fieldSize: number;
    labels: Array<string>;
    name: string;
    whole: {
      characterNames: Array<string>;
      classSizes: Array<Array<[number, Array<string>]>>;
      classes: Array<{
        componentCharacterNames: Array<string>;
        componentCharacters: Array<Array<Array<string>>>;
        componentClassNames: Array<string>;
        componentClassSizes: Array<number>;
        componentGroupOrder: number;
        dimBu: number;
        dimension: number;
        name: string;
        partition: Array<number>;
      }>;
      closureCovers: Array<Array<number>>;
      datum: {
        F: Array<Array<number>>;
        coset: boolean;
        rank: number;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
      };
      green: Array<Array<Array<[number, Array<string>]>>>;
      greenRowNames: Array<string>;
      localGreen: Array<Array<Array<[number, Array<string>]>>>;
      localSystems: Array<[number, number]>;
      localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
      springerSeries: Array<{
        L: Array<Array<Array<[number, Array<string>]>>>;
        blocks: Array<Array<number>>;
        centralCharacter: Array<{ exponent: number; order: number }>;
        columnNames: Array<string>;
        defect: number;
        dimBu: Array<number>;
        greenRowNames: Array<string>;
        harishChandraSeries: number | null;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        omega: Array<Array<Array<[number, Array<string>]>>>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
        rowNames: Array<string>;
        scalar: Array<Array<Array<[number, Array<string>]>>>;
      }>;
      unipotent: Array<Array<Array<[number, Array<string>]>>>;
    };
  }>;
  conventions: string;
  cyclotomicModulus: Array<string>;
  cyclotomicOrder: number;
  generator: string;
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1';
  schema: 'chevie-torus-tables-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type TrialityValuesFixture = {
  basis: {
    almostSeries: Array<Array<number>>;
    fakeDegrees: Array<Array<[number, string, string]>>;
    fourier: Array<Array<string>>;
    gradedRegular: Array<Array<[number, string, string]>>;
    weylCharacterParameters: Array<Array<Array<number>>>;
    weylCharacters: Array<Array<string>>;
    weylClassNames: Array<string>;
    weylClassSizes: Array<string>;
    weylOrder: string;
  };
  cases: Array<{
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    closureCovers: Array<Array<number>>;
    columnNames: Array<string>;
    componentDescent?: {
      centerGeneratorImages: Array<Array<number>>;
      classes: Array<{
        characterCentralValues: Array<Array<number>>;
        componentCharacterFrobenius: Array<number>;
        componentCharacterNames: Array<string>;
        componentCharacters: Array<Array<number>>;
        componentClassFrobenius: Array<number>;
        componentClassNames: Array<string>;
        componentGroupOrder: number;
        effectiveCharacterLifts: Array<number>;
        name: string;
        rationalClassRepresentatives: Array<number>;
        retainedCharacters: Array<number>;
      }>;
    };
    family: '3D4' | '3gpin8' | '3D4-inverse' | '3D4sc' | '3D4sc-inverse' | '3gpin8-inverse';
    frobenius: Array<Array<number>>;
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<number>>;
      componentClassNames: Array<string>;
      dimBu: number;
      dimension: number;
      epsilonZeroParts: Array<number>;
      name: string;
      partition: Array<number>;
    }>;
    green: Array<Array<Array<[number, string, string]>>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, string, string]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, string, string]>>>;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceGreenClassNames: Array<Array<string>>;
    specializations: Array<{
      characteristic: number;
      classSizes: Array<string>;
      fieldSize: string;
      frobeniusPower: number;
      green: Array<Array<{ a: string; b: string; radicand: string }>>;
      unipotent: Array<Array<{ a: string; b: string; radicand: string }>>;
    }>;
    springerSeries: Array<{
      centralCharacter: Array<{ exponent: number; order: number }>;
      hc: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeCartan: Array<Array<number>>;
      relativeFrobenius: Array<number>;
      relativeRank: number;
      scalars: Array<string>;
    }>;
    unipotent: Array<Array<Array<[number, string, string]>>>;
    unipotentRowNames: Array<string>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  independentReference: {
    regularColumns: { split: string; twisted: string };
    rowAlignment: { rho1: string; rho2: string };
    sections: string;
    title: string;
    url: string;
  };
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-triality-values-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type TwistedDEllipticFixture = {
  cases: Array<{
    actualCharacters: number;
    basisIndices: Array<number>;
    centralizers: Array<Array<[number, string, string]>>;
    characteristic: number;
    constraintRank: number;
    dimension: number;
    eligibleWordCount: number;
    equations: Array<{
      exponent: number;
      frame: string;
      mode: 'vanishing' | 'boundary-remainder';
      row: Array<string>;
    }>;
    family: 'pso-';
    frames: {
      '110:107': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:108': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:109': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:110': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:132': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:133': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:137': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:138': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:157': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:158': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:159': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:16': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:160': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:164': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:165': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:17': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:25': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:26': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:30': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:31': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:34': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:35': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:36': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:37': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:47': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:48': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:52': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:53': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:76': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:77': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:8': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:81': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:82': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:84': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:85': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:89': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:9': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:90': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:93': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '110:94': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:132': {
        absoluteLength: number;
        base: Array<[number, string, string]>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:133': {
        absoluteLength: number;
        base: Array<[number, string, string]>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:137': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:138': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:16': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:17': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:25': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:26': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:30': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:31': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:34': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:35': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:36': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:37': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:47': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:48': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:52': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:53': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:76': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:77': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:8': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:9': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:93': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '120:94': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:107': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:108': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:109': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:110': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:132': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:133': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:137': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:138': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:153': {
        absoluteLength: number;
        base: Array<[number, string, string]>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:154': {
        absoluteLength: number;
        base: Array<[number, string, string]>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:157': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:158': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:159': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:16': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:160': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:164': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:165': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:17': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:25': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:26': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:30': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:31': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:34': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:35': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:36': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:37': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:47': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:48': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:52': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:53': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:65': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:66': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:67': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:68': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:76': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:77': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:8': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:81': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:82': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:84': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:85': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:89': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:9': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:90': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:93': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '138:94': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:107': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:108': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:109': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:110': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:132': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:133': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:137': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:138': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:151': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:152': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:153': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:154': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:157': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:158': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:159': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:16': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:160': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:164': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:165': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:17': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:175': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:176': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:25': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:26': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:30': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:31': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:34': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:35': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:36': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:37': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:47': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:48': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:52': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:53': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:55': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:56': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:65': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:66': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:67': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:68': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:76': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:77': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:8': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:81': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:82': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:84': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:85': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:89': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:9': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:90': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:93': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '146:94': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:107': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:108': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:109': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:110': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:132': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:133': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:137': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:138': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:144': {
        absoluteLength: number;
        base: Array<[number, string, string]>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:145': {
        absoluteLength: number;
        base: Array<[number, string, string]>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:151': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:152': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:153': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:154': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:157': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:158': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:159': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:16': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:160': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:164': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:165': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:17': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:175': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:176': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:25': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:26': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:30': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:31': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:34': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:35': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:36': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:37': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:47': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:48': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:52': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:53': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:55': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:56': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:65': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:66': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:67': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:68': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:76': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:77': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:8': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:81': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:82': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:84': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:85': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:89': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:9': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:90': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:93': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '165:94': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:107': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:108': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:109': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:110': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:122': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:123': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:124': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:125': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:132': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:133': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:137': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:138': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:140': {
        absoluteLength: number;
        base: Array<[number, string, string]>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:141': {
        absoluteLength: number;
        base: Array<[number, string, string]>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:144': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:145': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:151': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:152': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:153': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:154': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:157': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:158': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:159': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:16': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:160': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:164': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:165': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:17': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:175': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:176': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:25': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:26': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:30': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:31': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:34': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:35': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:36': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:37': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:47': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:48': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:52': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:53': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:55': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:56': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:65': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:66': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:67': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:68': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:76': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:77': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:8': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:81': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:82': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:84': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:85': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:89': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:9': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:90': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:93': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '175:94': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:132': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:133': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:137': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:138': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:140': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:141': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:151': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:152': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:157': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:158': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:159': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:16': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:160': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:17': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:25': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:26': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:30': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:31': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:47': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:48': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:52': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:53': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:55': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:56': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:76': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:77': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:8': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:81': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:82': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:89': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:9': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:90': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:93': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:94': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:95': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '185:96': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '23:8': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '23:9': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '50:16': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '50:17': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '50:25': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '50:26': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '50:52': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '50:53': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '50:76': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '50:77': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '50:8': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '50:9': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:137': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:138': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:16': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:17': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:25': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:26': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:34': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:35': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:36': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:37': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:47': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:48': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:52': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:53': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:76': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:77': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:8': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
      '83:9': {
        absoluteLength: number;
        base: Array<never>;
        centralizer: Array<[number, string, string]>;
        centralizerDimension: number;
        coefficients: Array<Array<[number, string, string]>>;
        column: number;
        heckeClass: number;
        rationalClass: Array<number>;
      };
    };
    geometryMode: string;
    heckeWords: Array<Array<number>>;
    inversePivotMatrix: Array<Array<string>>;
    nonuniformIndices: Array<number>;
    nonzeroRows: number;
    normalization: Array<number>;
    pivotColumns: Array<number>;
    principalCharacters: number;
    rank: number;
    rationalClasses: Array<[number, number]>;
    regressionConstraintRank: number;
    regressionMatches: Array<number>;
    regressionSignedImages: Array<number>;
    regularAnchor: {
      base: Array<[number, string, string]>;
      coefficients: Array<Array<[number, string, string]>>;
      expandedWord: Array<number>;
      foldedWord: Array<number>;
      heckeClass: number;
      negative: Array<never>;
      negativeColumn: number;
      positive: Array<[number, string, string]>;
      positiveColumn: number;
      rationalClass: Array<number>;
      regularFunction: Array<[number, string, string]>;
    };
    rref: Array<{ pivot: number; row: Array<string> }>;
    selectedRows: Array<{ exponent: number; frame: string; mode: 'vanishing'; row: Array<string> }>;
    status: string;
    width: number;
    words: Array<{
      absoluteLength: number;
      epsilonZeroParts: Array<never>;
      heckeClass: number;
      minimumLength: number;
      negativeCycles: Array<number>;
      phiPartition: Array<number>;
      signedImages: Array<number>;
      word: Array<number>;
    }>;
  }>;
  coefficientBasis: Array<string>;
  coefficientSchema: string;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  mathematicalSources: Array<{ result: string; url: string }>;
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  schema: 'chevie-elliptic-comparison-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type TwistedDReductionFixture = {
  cases: Array<{
    almostSeries: Array<Array<number>>;
    arithmeticRegression: {
      atTwo: string;
      polynomial: Array<[number, string, string]>;
      shiftedPolynomial: Array<[number, string, string]>;
    };
    characteristic: number;
    comparisonSearch: {
      anchor: number;
      candidatePairs: number;
      kind: 'chevie-affine-sign-search-v2';
      relativeSigns: Array<number>;
      status: string;
      steps: Array<never>;
      tracePairs: Array<never>;
      unresolved: Array<number>;
      width: number;
    };
    dimension: number;
    family: 'pso-';
    harishChandraCharacterNumbers: Array<number>;
    harishChandraSeries: Array<Array<number>>;
    nonuniformDecomposition: Array<Array<string>>;
    nonuniformIndices: Array<number>;
    omittedRows: Array<number>;
    ordinaryDecomposition: Array<Array<string>>;
    rank: number;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  certificateRelation: string;
  coefficientBasis: Array<string>;
  coefficientSchema: string;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  schema: 'chevie-twisted-d-reduction-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type TwistedDTwoLeviFixture = {
  cases: Array<
    | {
        F: Array<Array<number>>;
        coset: true;
        degreeIndex: Array<[number, string, string]>;
        family: 'so-' | 'pso-' | 'spin-' | 'gpin-' | 'cso-' | 'gspin-' | 'gl-orbit';
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'harishChandra';
        leviCoroots: Array<Array<number>>;
        leviFrobenius: Array<Array<number>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviFrobenius: Array<Array<number>>;
        principalSourceIndices: Array<never>;
        principalTargetIndices: Array<never>;
        principalWeylInduction: null;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        sourceCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number>]>;
        }>;
        targetCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number>]>;
        }>;
        twistWord: Array<never>;
        variant:
          | 'standard'
          | 'reordered'
          | 'shear'
          | 'central-inverse'
          | 'central-shear'
          | 'central-four';
        verifiedInduction: Array<Array<Array<[number, string, string]>>>;
      }
    | {
        F: Array<Array<number>>;
        coset: true;
        degreeIndex: Array<[number, string, string]>;
        family: 'so-' | 'pso-' | 'spin-' | 'gpin-' | 'cso-' | 'gspin-' | 'gl-orbit';
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'lusztig';
        leviCoroots: Array<Array<number>>;
        leviFrobenius: Array<Array<number>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviFrobenius: Array<Array<number>>;
        principalSourceIndices: Array<never>;
        principalTargetIndices: Array<never>;
        principalWeylInduction: null;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        sourceCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number>]>;
        }>;
        targetCharacters: Array<{
          A: number;
          a: number;
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameterTuple: Array<[string, Array<number>]>;
        }>;
        twistWord: Array<number>;
        variant:
          | 'standard'
          | 'reordered'
          | 'shear'
          | 'central-inverse'
          | 'central-shear'
          | 'central-four';
        verifiedInduction: Array<Array<Array<[number, string, string]>>>;
      }
  >;
  characteristicScope: string;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  rejections: Array<
    | {
        F: Array<Array<number>>;
        family: 'so-' | 'pso-' | 'spin-' | 'gpin-' | 'cso-' | 'gspin-' | 'gl-orbit';
        kind: 'harishChandra';
        leviSimpleRoots: Array<number>;
        nativeError: string;
        rank: number;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        twistWord: Array<never>;
        variant:
          | 'standard'
          | 'reordered'
          | 'shear'
          | 'central-inverse'
          | 'central-shear'
          | 'central-four';
      }
    | {
        F: Array<Array<number>>;
        family: 'so-' | 'pso-' | 'spin-' | 'gpin-' | 'cso-' | 'gspin-' | 'gl-orbit';
        kind: 'lusztig';
        leviSimpleRoots: Array<number>;
        nativeError: string;
        rank: number;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        twistWord: Array<number>;
        variant:
          | 'standard'
          | 'reordered'
          | 'shear'
          | 'central-inverse'
          | 'central-shear'
          | 'central-four';
      }
  >;
  schema: 'chevie-twisted-d-two-levi-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type TwistedDTwoFixture = {
  cases: Array<{
    characteristic: number;
    data: {
      F: Array<Array<number>>;
      adjointValueControl: Array<Array<Array<[number, Array<string>]>>>;
      catalog: {
        almostHarishChandraSeries: Array<{
          characterIndices: Array<number>;
          cuspidalName: string;
          frobeniusEigenvalue: { exponent: number; order: number };
          levi: Array<number>;
          parameterExponents: Array<never>;
          relativeCartan: Array<Array<Array<string>>>;
          relativeFrobenius: Array<number>;
          relativeRank: number;
        }>;
        characters: Array<{
          ATwice: number;
          aTwice: number;
          degree: Array<[number, Array<string>]>;
          fakeDegree: Array<[number, Array<string>]>;
          frobeniusEigenvalue: { exponent: number; order: number };
          name: string;
          parameter: { kind: 'partition'; parts: Array<number> };
        }>;
        families: Array<{
          characterIndices: Array<number>;
          cospecialCharacter: number;
          fourier: Array<Array<Array<string>>>;
          labels: Array<string>;
          name: string;
          specialCharacter: number;
        }>;
        harishChandraSeries: Array<{
          characterIndices: Array<number>;
          cuspidalName: string;
          frobeniusEigenvalue: { exponent: number; order: number };
          levi: Array<number>;
          parameterExponents: Array<number>;
          relativeCartan: Array<Array<Array<string>>>;
          relativeRank: number;
        }>;
      };
      classSizes: Array<Array<[number, Array<string>]>>;
      classes: Array<{
        characters: Array<Array<Array<string>>>;
        componentCharacterNames: Array<string>;
        componentClassNames: Array<string>;
        componentClassSizes: Array<number>;
        componentGroupOrder: number;
        dimBu: number;
        dimension: number;
        name: string;
        partition: Array<number>;
        rootPartitions: Array<Array<number>>;
      }>;
      closure: Array<Array<number>>;
      columnNames: Array<string>;
      componentDescent: Array<{
        characterPermutation: Array<number>;
        classPermutation: Array<number>;
        representatives: Array<number>;
        stableCharacterIndices: Array<number>;
        twistedClassNames: Array<string>;
        twistedClassSizes: Array<number>;
      }>;
      geometricClasses: Array<{
        characters: Array<Array<Array<string>>>;
        componentCharacterNames: Array<string>;
        componentClassNames: Array<string>;
        componentClassSizes: Array<number>;
        componentGroupOrder: number;
        dimBu: number;
        dimension: number;
        name: string;
        partition: Array<number>;
        rootPartitions: Array<Array<number>>;
      }>;
      green: Array<Array<Array<[number, Array<string>]>>>;
      localGreen: Array<Array<Array<[number, Array<string>]>>>;
      localSystems: Array<[number, number]>;
      localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
      nativeValuesError: string;
      rank: number;
      rationalClasses: Array<[number, number]>;
      series: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        characterNames: Array<string>;
        greenClassNames: Array<string>;
        greenWords: Array<Array<number>>;
        hc: number;
        icc: {
          L: Array<Array<Array<[number, Array<string>]>>>;
          blocks: Array<Array<number>>;
          dimBu: Array<number>;
          omega: Array<Array<Array<[number, Array<string>]>>>;
          scalar: Array<Array<Array<[number, Array<string>]>>>;
        };
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: Array<number>;
        relativeRank: number;
      }>;
      simpleCoroots: Array<Array<number>>;
      simpleRoots: Array<Array<number>>;
      unipotent: Array<Array<Array<[number, Array<string>]>>>;
    };
    family: 'so-' | 'pso-' | 'spin-' | 'gpin-' | 'cso-' | 'gspin-' | 'gl-orbit';
    fieldSize: number;
    variant:
      | 'standard'
      | 'reordered'
      | 'shear'
      | 'central-inverse'
      | 'central-shear'
      | 'central-four';
  }>;
  conventions: string;
  cyclotomicModulus: Array<string>;
  cyclotomicOrder: number;
  generator: string;
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1';
  schema: 'chevie-twisted-d-two-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
  sourceOverlay: { path: string; sha256: string };
};

export type TwistedDValuesFixture = {
  cases: Array<{
    characteristic: number;
    classSizes: Array<Array<[number, string, string]>>;
    columnNames: Array<string>;
    dimension: number;
    family: 'pso-' | 'so-' | 'cso-' | 'gpin-' | 'spin-';
    frobenius: Array<Array<number>>;
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<number>>;
      componentClassNames: Array<string>;
      dimBu: number;
      epsilonZeroParts: Array<number>;
      name: string;
      partition: Array<number>;
    }>;
    green: Array<Array<Array<[number, string, string]>>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, string, string]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent?: Array<Array<Array<[number, string, string]>>>;
    rank: number;
    rationalClasses: Array<[number, number]>;
    rootRank: number;
    rowBipartitions: Array<Array<Array<number>>>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceGreenClassNames: Array<Array<string>>;
    sourceUnipotentNames: Array<string>;
    specializations: Array<{
      characteristic: number;
      classSizes: Array<string>;
      fieldSize: string;
      frobeniusPower: number;
      green: Array<Array<{ a: string; b: string; radicand: string }>>;
      unipotent?: Array<Array<{ a: string; b: string; radicand: string }>>;
      unipotentError?: string;
    }>;
    springerSeries: Array<{
      almostCharacterRows: Array<number>;
      hc: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      relativeRank: number;
      scalars: Array<number>;
    }>;
    unipotent?: Array<Array<Array<[number, string, string]>>>;
    unipotentErrors?: Array<string>;
    unipotentRowNames: Array<string>;
    unipotentSymbols: Array<Array<Array<number>>>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  oracleLimitations: [
    { api: string; characteristic: number; error: string; scope: string; status: string },
    { api: string; characteristic: string; reason: string; status: string },
  ];
  polynomialSchema: 'chevie-exact-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-twisted-d-values-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
  symbolCases: Array<{
    almostSeries: Array<Array<number>>;
    almostSymbols: Array<Array<Array<number>>>;
    fourier: Array<Array<string>>;
    rank: number;
    symbols: Array<Array<Array<number>>>;
    weylCharacterParameters: Array<Array<Array<number>>>;
    weylCharacters: Array<Array<string>>;
    weylClassParameters: Array<Array<Array<number>>>;
    weylClassSizes: Array<string>;
  }>;
};

export type TwistedSpinClassesFixture = {
  cases: [
    {
      characteristic: number;
      classes: Array<{
        componentCharacterNames: Array<string>;
        componentClassNames: Array<string>;
        componentGroupOrder: number;
        dimBu: number;
        dimension: number;
        name: string;
        partition: Array<number>;
      }>;
      closureCovers: Array<Array<number>>;
      dimension: number;
      family: 'spin-';
      fieldSize: number;
      frobeniusSimpleRoots: Array<number>;
      rationalClasses: Array<{
        componentClass: number;
        componentLabel: string;
        geometricClass: number;
        label: string;
      }>;
      relativeFrobeniusSimpleRoots: Array<Array<number>>;
      rootRank: number;
      semisimpleRank: number;
      springerSeries: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        defect: number | null;
        harishChandraSeries: number | null;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
      }>;
    },
    {
      characteristic: number;
      classes: Array<{
        componentCharacterNames: Array<string>;
        componentClassNames: Array<string>;
        componentGroupOrder: number;
        dimBu: number;
        dimension: number;
        name: string;
        partition: Array<number>;
      }>;
      closureCovers: Array<Array<number>>;
      dimension: number;
      family: 'spin-';
      fieldSize: number;
      frobeniusSimpleRoots: Array<number>;
      rationalClasses: Array<{
        componentClass: number;
        componentLabel: string;
        geometricClass: number;
        label: string;
      }>;
      relativeFrobeniusSimpleRoots: Array<Array<number>>;
      rootRank: number;
      semisimpleRank: number;
      springerSeries: [
        {
          centralCharacter: Array<{ exponent: number; order: number }>;
          defect: number;
          harishChandraSeries: number;
          levi: Array<number>;
          localSystems: Array<[number, number]>;
          relativeCartan: Array<Array<number>>;
          relativeRank: number;
        },
        {
          centralCharacter: Array<{ exponent: number; order: number }>;
          defect: number;
          harishChandraSeries: null;
          levi: Array<number>;
          localSystems: Array<[number, number]>;
          relativeCartan: Array<Array<number>>;
          relativeRank: number;
        },
      ];
    },
  ];
  conventions: string;
  generator: string;
  schema: 'chevie-twisted-spin-class-contrast-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type TwistingsFixture = {
  cases: Array<{
    ambientCoroots: Array<Array<number>>;
    ambientF: Array<Array<number>>;
    ambientRoots: Array<Array<number>>;
    ambientSimpleCoroots: Array<Array<number>>;
    ambientSimpleRoots: Array<Array<number>>;
    cartan: Array<Array<number>>;
    coroots: Array<Array<number>>;
    forms: Array<{
      F: Array<Array<number>>;
      centralizerOrder: string;
      classSize: string;
      inputF: Array<Array<number>>;
      nativeF: Array<Array<number>>;
      nativeTwistWord: Array<number>;
      phi: Array<number>;
      twistWord: Array<number>;
    }>;
    generatingRoots: Array<number>;
    name: string;
    normalizerOrder: string;
    quotientOrder: string;
    rank: number;
    rootInclusion: Array<number>;
    roots: Array<Array<number>>;
    simpleCoroots: Array<Array<number>>;
    simpleRootIndices: Array<number>;
    simpleRoots: Array<Array<number>>;
    subgroupOrder: string;
  }>;
  indexConvention: string;
  matrixConvention: string;
  quotientConvention: string;
  representativeConvention: string;
  schema: 'chevie-twistings-v1';
  source: { license: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type TypeAHigherFixture = {
  basis: Array<string>;
  cases: Array<{
    characterPartitions: Array<Array<number>>;
    classPartitions: Array<Array<number>>;
    classSizes: Array<Array<[number, string, string]> | string>;
    dimBu: Array<number>;
    dimension: number;
    family: 'gl' | 'pgl';
    fieldSize: string;
    green: Array<Array<Array<[number, string, string]> | string>>;
    torusPartitions: Array<Array<number>>;
    unipotent: Array<Array<Array<[number, string, string]> | string>>;
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialEncoding: string;
  relation: string;
  schema: 'chevie-exact-laurent-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type TypeAFixture = {
  basis: Array<string>;
  cases: Array<{
    characterPartitions: Array<Array<number>>;
    classPartitions: Array<Array<number>>;
    classSizes: Array<Array<[number, string, string]> | string>;
    dimBu: Array<number>;
    dimension: number;
    family: 'gl' | 'pgl';
    fieldSize: string;
    green: Array<Array<Array<[number, string, string]> | string>>;
    torusPartitions: Array<Array<number>>;
    unipotent: Array<Array<Array<[number, string, string]> | string>>;
  }>;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialEncoding: string;
  relation: string;
  schema: 'chevie-exact-laurent-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type UnipotentCharactersAFixture = {
  cases: Array<{
    characters: Array<{
      A: number;
      a: number;
      degree: Array<[number, string, string]>;
      fakeDegree: Array<[number, string, string]>;
      frobeniusEigenvalue: { exponent: number; order: number };
      name: string;
      parameter: { kind: 'partition'; parts: Array<number> };
    }>;
    degreesAt2: Array<string>;
    families: Array<{
      characterIndices: Array<number>;
      cospecialCharacter: number;
      fourier: Array<Array<{ a: string; b: string }>>;
      labels: Array<string>;
      name: string;
      specialCharacter: number;
    }>;
    family: 'gl' | 'sl' | 'pgl' | 'slmod' | 'tgl' | 'torus';
    harishChandraSeries: Array<{
      characterIndices: Array<number>;
      cuspidalName: string;
      frobeniusEigenvalue: { exponent: number; order: number };
      levi: Array<number>;
      parameterExponents: Array<number>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
    parameters: Array<number>;
    rootRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-unipotent-characters-a-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type UnipotentCharactersBcFixture = {
  cases: Array<{
    almostHarishChandraSeries: Array<{
      characterIndices: Array<number>;
      cuspidalName: string;
      frobeniusEigenvalue: { exponent: number; order: number };
      levi: Array<number>;
      parameterExponents: Array<never>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
    characters: Array<{
      A: number;
      a: number;
      degree: Array<[number, string, string]>;
      fakeDegree: Array<[number, string, string]>;
      frobeniusEigenvalue: { exponent: number; order: number };
      name: string;
      parameter:
        | { kind: 'partition'; parts: Array<number> }
        | { kind: 'symbol'; symbol: Array<Array<number>> };
    }>;
    degreesAt2: Array<string>;
    families: Array<{
      characterIndices: Array<number>;
      cospecialCharacter: number;
      fourier: Array<Array<{ a: string; b: string }>>;
      labels: Array<string>;
      name: string;
      specialCharacter: number;
    }>;
    family: 'pso' | 'so' | 'spin' | 'sp' | 'psp' | 'csp';
    harishChandraSeries: Array<{
      characterIndices: Array<number>;
      cuspidalName: string;
      frobeniusEigenvalue: { exponent: number; order: number };
      levi: Array<number>;
      parameterExponents: Array<number>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
    parameters: Array<number>;
    rank: number;
    rootRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceFamilyOrder: Array<Array<number>>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-unipotent-characters-bc-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type UnipotentCharactersDFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    almostHarishChandraSeries: Array<{
      characterIndices: Array<number>;
      cuspidalName: string;
      frobeniusEigenvalue: { exponent: number; order: number };
      levi: Array<number>;
      parameterExponents: Array<never>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
    characters: Array<{
      A: number;
      a: number;
      degree: Array<[number, string, string]>;
      fakeDegree: Array<[number, string, string]>;
      frobeniusEigenvalue: { exponent: number; order: number };
      name: string;
      parameter: { degeneracy?: 0 | 1; kind: 'symbol'; symbol: Array<Array<number>> };
    }>;
    degreesAt2: Array<string>;
    families: Array<{
      characterIndices: Array<number>;
      cospecialCharacter: number;
      fourier: Array<Array<{ a: string; b: string }>>;
      labels: Array<string>;
      name: string;
      specialCharacter: number;
    }>;
    family:
      | 'pso'
      | 'so'
      | 'spin'
      | 'cso'
      | 'gpin'
      | 'gspin'
      | 'spin-torus'
      | 'halfspin'
      | 'gspin-inverse';
    harishChandraSeries: Array<{
      characterIndices: Array<number>;
      cuspidalName: string;
      frobeniusEigenvalue: { exponent: number; order: number };
      levi: Array<number>;
      parameterExponents: Array<number>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
    orientation: 0 | 1;
    parameters: Array<number>;
    rank: number;
    rootRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    sourceFamilyOrder: Array<Array<number>>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-unipotent-characters-d-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type UnipotentCharactersTrialityFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    almostHarishChandraSeries: [
      {
        characterIndices: Array<number>;
        cuspidalName: string;
        frobeniusEigenvalue: { exponent: number; order: number };
        levi: Array<number>;
        parameterExponents: Array<never>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: Array<number>;
        relativeRank: number;
      },
      {
        characterIndices: Array<number>;
        cuspidalName: string;
        frobeniusEigenvalue: { exponent: number; order: number };
        levi: Array<number>;
        parameterExponents: Array<never>;
        relativeCartan: Array<number>;
        relativeRank: number;
      },
    ];
    characters: Array<{
      A: number;
      a: number;
      degree: Array<[number, string, string]>;
      fakeDegree: Array<[number, string, string]>;
      frobeniusEigenvalue: { exponent: number; order: number };
      name: string;
      parameter: { cuspidalName: string; kind: 'harishChandra'; relativeParameter: Array<number> };
    }>;
    degreeSpecializations: Array<{
      characteristic: number;
      degrees: Array<string>;
      fieldSize: number;
    }>;
    families: Array<{
      characterIndices: Array<number>;
      cospecialCharacter: number;
      fourier: Array<Array<{ a: string; b: string }>>;
      labels: Array<string>;
      name: string;
      specialCharacter: number;
    }>;
    family: '3D4' | '3D4sc' | '3gpin8';
    harishChandraSeries: [
      {
        characterIndices: Array<number>;
        cuspidalName: string;
        frobeniusEigenvalue: { exponent: number; order: number };
        levi: Array<number>;
        parameterExponents: Array<number>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
      },
      {
        characterIndices: Array<number>;
        cuspidalName: string;
        frobeniusEigenvalue: { exponent: number; order: number };
        levi: Array<number>;
        parameterExponents: Array<never>;
        relativeCartan: Array<number>;
        relativeRank: number;
      },
      {
        characterIndices: Array<number>;
        cuspidalName: string;
        frobeniusEigenvalue: { exponent: number; order: number };
        levi: Array<number>;
        parameterExponents: Array<never>;
        relativeCartan: Array<number>;
        relativeRank: number;
      },
    ];
    orientation: 0 | 1;
    parameters: Array<never>;
    rootRank: number;
    simpleCoroots: Array<Array<number>>;
    simplePermutation: Array<number>;
    simpleRoots: Array<Array<number>>;
    sourceCharacterParameters: Array<[string, Array<number>]>;
    sourceFamilyOrder: Array<Array<number>>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-unipotent-characters-triality-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type UnipotentCharactersTwistedDFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    almostHarishChandraSeries: [
      {
        characterIndices: Array<number>;
        cuspidalName: string;
        frobeniusEigenvalue: { exponent: number; order: number };
        levi: Array<number>;
        parameterExponents: Array<never>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: Array<number>;
        relativeRank: number;
      },
      {
        characterIndices: Array<number>;
        cuspidalName: string;
        frobeniusEigenvalue: { exponent: number; order: number };
        levi: Array<number>;
        parameterExponents: Array<never>;
        relativeCartan: Array<Array<number>>;
        relativeRank: number;
      },
    ];
    characters: Array<{
      A: number;
      a: number;
      degree: Array<[number, string, string]>;
      fakeDegree: Array<[number, string, string]>;
      frobeniusEigenvalue: { exponent: number; order: number };
      name: string;
      parameter: { kind: 'symbol'; symbol: Array<Array<number>> };
    }>;
    degreeSpecializations: Array<{ degrees: Array<string>; fieldSize: number }>;
    families: Array<{
      characterIndices: Array<number>;
      cospecialCharacter: number;
      fourier: Array<Array<{ a: string; b: string }>>;
      labels: Array<string>;
      name: string;
      specialCharacter: number;
    }>;
    family:
      | 'pso-'
      | 'so-'
      | 'spin-'
      | 'cso-'
      | 'gpin-'
      | 'gspin-'
      | 'spin-torus-'
      | 'gspin-inverse-'
      | 'halfspin-';
    harishChandraSeries: Array<{
      characterIndices: Array<number>;
      cuspidalName: string;
      frobeniusEigenvalue: { exponent: number; order: number };
      levi: Array<number>;
      parameterExponents: Array<number>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
    orientation: 0 | 1;
    parameters: Array<number>;
    rank: number;
    rootRank: number;
    simpleCoroots: Array<Array<number>>;
    simplePermutation: Array<number>;
    simpleRoots: Array<Array<number>>;
    sourceAlmostSymbols: Array<Array<Array<number>>>;
    sourceFamilyOrder: Array<Array<number>>;
    variant: 'standard' | 'swap03' | 'swap13' | 'preserving';
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-unipotent-characters-twisted-d-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type UnipotentCharactersUnitaryFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    almostHarishChandraSeries: Array<{
      characterIndices: Array<number>;
      cuspidalName: string;
      frobeniusEigenvalue: { exponent: number; order: number };
      levi: Array<number>;
      parameterExponents: Array<number>;
      relativeCartan: Array<Array<number>>;
      relativeFrobenius?: Array<number>;
      relativeRank: number;
    }>;
    characters: Array<{
      A: number;
      a: number;
      degree: Array<[number, string, string]>;
      fakeDegree: Array<[number, string, string]>;
      frobeniusEigenvalue: { exponent: number; order: number };
      name: string;
      parameter: { kind: 'partition'; parts: Array<number> };
    }>;
    degreesAt2: Array<string>;
    families: Array<{
      characterIndices: Array<number>;
      cospecialCharacter: number;
      fourier: Array<Array<{ a: string; b: string }>>;
      labels: Array<string>;
      name: string;
      specialCharacter: number;
    }>;
    family: 'u' | 'su' | 'psu' | 'sumod';
    harishChandraSeries: Array<{
      characterIndices: Array<number>;
      cuspidalName: string;
      frobeniusEigenvalue: { exponent: number; order: number };
      levi: Array<number>;
      parameterExponents: Array<number>;
      relativeCartan: Array<Array<number>>;
      relativeRank: number;
    }>;
    parameters: Array<number>;
    rootRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
  }>;
  coefficientBasis: Array<string>;
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-unipotent-characters-unitary-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type UnipotentClassesFixture = {
  cases: Array<{
    characteristic: number;
    classes: Array<{
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    family: 'gl' | 'pgl' | 'sl' | 'slmod' | 'sp' | 'psp' | 'csp';
    parameters: Array<number>;
    rootRank: number;
    semisimpleRank: number;
  }>;
  conventions: string;
  generator: string;
  schema: 'chevie-geometric-classes-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type UnitaryClassMetadataFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    characteristic: number;
    classes: Array<{
      componentCharacterNames: Array<string>;
      componentClassNames: Array<string>;
      componentGroupOrder: number;
      dimBu: number;
      dimension: number;
      name: string;
      partition: Array<number>;
    }>;
    closureCovers: Array<Array<number>>;
    family:
      | 'u'
      | 'su'
      | 'psu'
      | 'sumod'
      | 'su-shear'
      | 'sumod-shear'
      | 'su-torus'
      | 'su-torus-central-inverse'
      | 'sumod-torus'
      | 'su-roots-reordered';
    fields: Array<{
      fieldSize: number;
      rationalClassCounts: Array<number>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
      relativeRootFrames: Array<{
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: Array<number>;
        relativeRank: number;
        relativeSimpleRootOrder: Array<number>;
        sourceRelativeCartan: Array<Array<number>>;
        sourceRelativeFrobenius: Array<number>;
      }>;
      springerSeries: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        defect: number;
        harishChandraSeries: number | null;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius?: Array<number>;
        relativeRank: number;
      }>;
    }>;
    formal: {
      rationalClassCounts: Array<number>;
      rationalClassNames: Array<string>;
      rationalClasses: Array<[number, number]>;
      relativeRootFrames: Array<{
        relativeCartan: Array<Array<number>>;
        relativeFrobenius: Array<number>;
        relativeRank: number;
        relativeSimpleRootOrder: Array<number>;
        sourceRelativeCartan: Array<Array<number>>;
        sourceRelativeFrobenius: Array<number>;
      }>;
      springerSeries: Array<{
        centralCharacter: Array<{ exponent: number; order: number }>;
        defect: number;
        harishChandraSeries: number | null;
        levi: Array<number>;
        localSystems: Array<[number, number]>;
        relativeCartan: Array<Array<number>>;
        relativeFrobenius?: Array<number>;
        relativeRank: number;
      }>;
    };
    parameters: Array<number>;
    rootRank: number;
    semisimpleRank: number;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
  }>;
  conventions: string;
  generator: string;
  schema: 'chevie-unitary-class-metadata-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
};

export type UnitaryLeviFixture = {
  cases: Array<
    | {
        F: Array<Array<number>>;
        blockRoots: Array<Array<number>>;
        blockSizes: Array<number>;
        chain: Array<number>;
        degreeIndex: Array<[number, string, string]>;
        epsilon: number;
        factorCharacters: Array<
          Array<{
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            name: string;
            parts: Array<number>;
          }>
        >;
        factors: Array<{
          blocks: Array<number>;
          extensionDegree: number;
          size: number;
          unitary?: true;
        }>;
        family: 'u' | 'su' | 'psu' | 'sumod';
        groupCharacters: Array<{
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          name: string;
          parts: Array<number>;
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'hc';
        leviCoroots: Array<Array<number>>;
        leviDegrees: Array<Array<[number, string, string]>>;
        leviFakeDegrees: Array<Array<[number, string, string]>>;
        leviFrobenius: Array<Array<number>>;
        leviPartitions: Array<Array<Array<number>>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviNames: Array<string>;
        parameters: Array<number>;
        permutation: null | Array<number>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        restrictionWrapperError: string;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        twistWord: Array<never>;
      }
    | {
        F: Array<Array<number>>;
        blockRoots: Array<Array<number>>;
        blockSizes: Array<number>;
        chain: Array<number>;
        degreeIndex: Array<[number, string, string]>;
        epsilon: number;
        factorCharacters: Array<
          Array<{
            degree: Array<[number, string, string]>;
            fakeDegree: Array<[number, string, string]>;
            name: string;
            parts: Array<number>;
          }>
        >;
        factors: Array<{
          blocks: Array<number>;
          extensionDegree: number;
          size: number;
          unitary?: true;
        }>;
        family: 'u' | 'su' | 'psu' | 'sumod';
        groupCharacters: Array<{
          degree: Array<[number, string, string]>;
          fakeDegree: Array<[number, string, string]>;
          name: string;
          parts: Array<number>;
        }>;
        inducedDegrees: Array<Array<[number, string, string]>>;
        induction: Array<Array<Array<[number, string, string]>>>;
        kind: 'lusztig';
        leviCoroots: Array<Array<number>>;
        leviDegrees: Array<Array<[number, string, string]>>;
        leviFakeDegrees: Array<Array<[number, string, string]>>;
        leviFrobenius: Array<Array<number>>;
        leviPartitions: Array<Array<Array<number>>>;
        leviRoots: Array<Array<number>>;
        leviSimpleRoots: Array<number>;
        nativeLeviNames: Array<string>;
        parameters: Array<number>;
        permutation: null | Array<number>;
        rank: number;
        restriction: Array<Array<Array<[number, string, string]>>>;
        restrictionWrapperError: null;
        simpleCoroots: Array<Array<number>>;
        simpleRoots: Array<Array<number>>;
        twistWord: Array<number>;
      }
  >;
  coefficientDomain: 'Q';
  conventions: string;
  generator: string;
  polynomialSchema: 'chevie-exact-laurent-v1';
  schema: 'chevie-unitary-levi-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  sourceFiles: Array<{ path: string; sha256: string }>;
};

export type UnitaryValuesFixture = {
  cases: Array<{
    F: Array<Array<number>>;
    characteristic: number;
    classSizes: Array<Array<[number, Array<string>]>>;
    columnNames: Array<string>;
    cyclotomicModulus: Array<string>;
    cyclotomicOrder: number;
    dimension: number;
    family: 'u' | 'su' | 'psu' | 'sumod';
    fieldBranch: number;
    geometricClasses: Array<{
      componentCharacterNames: Array<string>;
      componentCharacters: Array<Array<Array<string>>>;
      componentClassNames: Array<string>;
      dimBu: number;
      effectiveComponentOrder: number;
      name: string;
      partition: Array<number>;
    }>;
    green: Array<Array<Array<[number, Array<string>]>>>;
    greenPartitions: Array<Array<number>>;
    greenRowNames: Array<string>;
    localGreen: Array<Array<Array<[number, Array<string>]>>>;
    localSystemNames: Array<string>;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
    quotient: number;
    rationalClasses: Array<[number, number]>;
    simpleCoroots: Array<Array<number>>;
    simpleRoots: Array<Array<number>>;
    springerSeries: Array<{
      centralCharacter: { exponent: number; order: number };
      hc: number;
      levi: Array<number>;
      localSystems: Array<[number, number]>;
      order: number;
      relativeRank: number;
      relativeTwisted: number;
      rowPartitions: Array<Array<number>>;
      sourceRowNames: Array<string>;
    }>;
    unipotent: Array<Array<Array<[number, Array<string>]>>>;
    unipotentRowNames: Array<string>;
  }>;
  coefficientBasis: string;
  conventions: string;
  fieldSizeRelation: string;
  generator: string;
  polynomialSchema: 'chevie-cyclotomic-half-laurent-v1';
  polynomialVariable: string;
  schema: 'chevie-unitary-values-v1';
  source: { license: string; notice: string; project: string; revision: string; url: string };
  status: string;
};

export type ValueCentralTorusGreenFixture = {
  cases: Array<{
    blockDimensions: Array<number>;
    classSizes: Array<Array<[number, Array<string>]>>;
    columnNames: Array<string>;
    factorRows: Array<Array<number>>;
    fieldSize: number;
    green: Array<Array<Array<[number, Array<string>]>>>;
    localGreen: Array<Array<Array<[number, Array<string>]>>>;
    localSystems: Array<[number, number]>;
    localUnipotent: Array<Array<Array<[number, Array<string>]>>>;
    name: string;
    rationalClasses: Array<[number, number]>;
    rowNames: Array<string>;
    unipotent: Array<Array<Array<[number, Array<string>]>>>;
  }>;
  conventions: string;
  derivation: string;
  mixedInvolution: {
    coordinates: Array<string>;
    geometricClass: number;
    rootedPartitions: Array<Array<number>>;
    selected: number;
    torusWord: Array<number>;
    transports: Array<{
      component: number;
      factorRow: Array<number>;
      relativeWord: Array<number>;
      value: Array<[number, Array<string>]>;
    }>;
  };
  schema: 'coupled-central-torus-green-v1';
  source: {
    generator: string;
    kind: 'independent-type-a-flags-and-symmetric-group-characters';
    license: string;
    reference: string;
  };
};

export type ValueDeligneLusztigCyclesFixture = {
  cases: Array<{
    character: Array<number>;
    coordinates: Array<string>;
    cyclotomicOrder: number;
    dimension: number;
    expected: Array<string>;
    family: 'pgl';
    fieldSize: number;
    mixedIndex: number;
    name: string;
    rationalIndex: number;
    returnDegree: number;
    terms: Array<{
      component: number;
      green: Array<[number, Array<string>]>;
      point: Array<string>;
      theta: Array<string>;
    }>;
    torusWord: Array<number>;
  }>;
  conventions: string;
  derivation: string;
  schema: 'deligne-lusztig-factor-cycles-v1';
  source: {
    generator: string;
    kind: 'independent-quadratic-line-flags-and-connected-cosets';
    license: string;
    reference: string;
    result: string;
  };
};

export type ValueDeligneLusztigMixedFixture = {
  cases: Array<{
    character: Array<number>;
    coordinates: Array<string>;
    cyclotomicOrder: number;
    dimension: number;
    expected: Array<string>;
    family: 'pgl' | 'gl' | 'u';
    fieldSize: number;
    mixedIndex: number;
    name: string;
    rationalIndex: number;
    representativeIndex?: number;
    terms: Array<{
      component: number;
      green: Array<[number, Array<string>]>;
      point: Array<string>;
      theta: Array<string>;
    }>;
    torusWord: Array<number>;
  }>;
  conventions: string;
  schema: 'deligne-lusztig-mixed-v1';
  source: {
    generator: string;
    kind: 'independent-character-formula-and-rank-one-flags';
    license: string;
    reference: string;
    result: string;
  };
};

export type ValueDeligneLusztigSpFixture = {
  cases: Array<{
    character: Array<number>;
    columnName: string;
    componentIndex: number;
    coordinates: Array<string>;
    dimension: number;
    expected: Array<string>;
    family: 'sp';
    fieldSize: number;
    green: Array<[number, Array<string>]>;
    name: string;
    negativeCycles: Array<number>;
    partition: Array<number>;
    positiveCycles: Array<number>;
    theta: Array<string>;
    torusFrobenius: Array<Array<number>>;
    torusKind: string;
    torusOrder: string;
    torusWord: Array<number>;
  }>;
  conventions: string;
  derivation: { characters: string; nonsplit: string; split: string };
  schema: 'deligne-lusztig-symplectic-flags-v1';
  source: {
    generator: string;
    kind: 'independent-isotropic-flag-counts-and-rank-one-parabolic-averages';
    license: string;
    licenseScope: string;
    references: Array<{ scope: string; sha256: string; title: string; url: string }>;
  };
};
export interface OracleFixtureMap {
  'classical-bc-extensions.json': ClassicalBcExtensionsFixture;
  'classical-bc-higher.json': ClassicalBcHigherFixture;
  'classical-bc.json': ClassicalBcFixture;
  'classical-characteristic-two.json': ClassicalCharacteristicTwoFixture;
  'classical-class-metadata.json': ClassicalClassMetadataFixture;
  'classical-d-eight-p2.json': ClassicalDEightP2Fixture;
  'classical-d.json': ClassicalDFixture;
  'classical-field-metadata.json': ClassicalFieldMetadataFixture;
  'classical-sp.json': ClassicalSpFixture;
  'deligne-lusztig-gl.json': DeligneLusztigGlFixture;
  'even-twisted-d-higher.json': EvenTwistedDHigherFixture;
  'even-twisted-d-rank-eight.json': EvenTwistedDRankEightFixture;
  'even-twisted-d-values.json': EvenTwistedDValuesFixture;
  'f4-bad-class-metadata.json': F4BadClassMetadataFixture;
  'f4-bad-green-icc.json': F4BadGreenIccFixture;
  'f4-bad-unipotent-values.json': F4BadUnipotentValuesFixture;
  'f4-class-metadata.json': F4ClassMetadataFixture;
  'f4-green-icc.json': F4GreenIccFixture;
  'f4-unipotent.json': F4UnipotentFixture;
  'factor-cycle-levi.json': FactorCycleLeviFixture;
  'factor-cycle-tables.json': FactorCycleTablesFixture;
  'g2-characteristic2.json': G2Characteristic2Fixture;
  'g2-characteristic3.json': G2Characteristic3Fixture;
  'g2-good.json': G2GoodFixture;
  'gspin-levi.json': GspinLeviFixture;
  'gspin-values.json': GspinValuesFixture;
  'half-spin-values.json': HalfSpinValuesFixture;
  'harish-chandra-a.json': HarishChandraAFixture;
  'harish-chandra-bc.json': HarishChandraBcFixture;
  'harish-chandra-d.json': HarishChandraDFixture;
  'harish-chandra-triality.json': HarishChandraTrialityFixture;
  'harish-chandra-twisted-d.json': HarishChandraTwistedDFixture;
  'hecke-cells.json': HeckeCellsFixture;
  'hecke-f4-characters.json': HeckeF4CharactersFixture;
  'hecke-f4-schur.json': HeckeF4SchurFixture;
  'hecke-g2-characters.json': HeckeG2CharactersFixture;
  'hecke-g2-schur.json': HeckeG2SchurFixture;
  'hecke-kl-basis.json': HeckeKlBasisFixture;
  'hecke-standard-basis.json': HeckeStandardBasisFixture;
  'hecke-type-a-characters.json': HeckeTypeACharactersFixture;
  'hecke-type-a-schur.json': HeckeTypeASchurFixture;
  'hecke-type-b-characters.json': HeckeTypeBCharactersFixture;
  'hecke-type-b-schur.json': HeckeTypeBSchurFixture;
  'hecke-type-d-characters.json': HeckeTypeDCharactersFixture;
  'hecke-type-d-schur.json': HeckeTypeDSchurFixture;
  'icc-a.json': IccAFixture;
  'icc-bc.json': IccBcFixture;
  'icc-d.json': IccDFixture;
  'icc-half-spin-twisted.json': IccHalfSpinTwistedFixture;
  'icc-split-a-center.json': IccSplitACenterFixture;
  'icc-triality.json': IccTrialityFixture;
  'icc-twisted-d.json': IccTwistedDFixture;
  'icc-unitary-a.json': IccUnitaryAFixture;
  'lusztig-a.json': LusztigAFixture;
  'lusztig-bc.json': LusztigBcFixture;
  'lusztig-d.json': LusztigDFixture;
  'lusztig-triality-a2.json': LusztigTrialityA2Fixture;
  'lusztig-triality.json': LusztigTrialityFixture;
  'lusztig-twisted-d.json': LusztigTwistedDFixture;
  'mixed-classes.json': MixedClassesFixture;
  'odd-isogeny-inventory.json': OddIsogenyInventoryFixture;
  'odd-orthogonal-classes.json': OddOrthogonalClassesFixture;
  'principal-icc-higher.json': PrincipalIccHigherFixture;
  'product-levi.json': ProductLeviFixture;
  'products.json': ProductsFixture;
  'rank-one-values.json': RankOneValuesFixture;
  'ree-f4-characters.json': ReeF4CharactersFixture;
  'ree-f4-class-metadata.json': ReeF4ClassMetadataFixture;
  'ree-f4-green.json': ReeF4GreenFixture;
  'ree-f4-icc.json': ReeF4IccFixture;
  'ree-f4-values.json': ReeF4ValuesFixture;
  'semisimple-elements.json': SemisimpleElementsFixture;
  'semisimple-enumeration.json': SemisimpleEnumerationFixture;
  'semisimple-rational-pgl3.json': SemisimpleRationalPgl3Fixture;
  'semisimple-rational.json': SemisimpleRationalFixture;
  'so-four-levi.json': SoFourLeviFixture;
  'spin-b-class-metadata.json': SpinBClassMetadataFixture;
  'spin-b-values.json': SpinBValuesFixture;
  'spin-class-records.json': SpinClassRecordsFixture;
  'spin-d-class-metadata.json': SpinDClassMetadataFixture;
  'spin-descent.json': SpinDescentFixture;
  'spin-field-contrast.json': SpinFieldContrastFixture;
  'spin-values.json': SpinValuesFixture;
  'split-a-center-values.json': SplitACenterValuesFixture;
  'split-a-class-metadata.json': SplitAClassMetadataFixture;
  'split-so-four.json': SplitSoFourFixture;
  'split-so-values.json': SplitSoValuesFixture;
  'subspets.json': SubspetsFixture;
  'torus-semisimple-intersection.json': TorusSemisimpleIntersectionFixture;
  'torus-tables.json': TorusTablesFixture;
  'triality-values.json': TrialityValuesFixture;
  'twisted-d-elliptic.json': TwistedDEllipticFixture;
  'twisted-d-reduction.json': TwistedDReductionFixture;
  'twisted-d-two-levi.json': TwistedDTwoLeviFixture;
  'twisted-d-two.json': TwistedDTwoFixture;
  'twisted-d-values.json': TwistedDValuesFixture;
  'twisted-spin-classes.json': TwistedSpinClassesFixture;
  'twistings.json': TwistingsFixture;
  'type-a-higher.json': TypeAHigherFixture;
  'type-a.json': TypeAFixture;
  'unipotent-characters-a.json': UnipotentCharactersAFixture;
  'unipotent-characters-bc.json': UnipotentCharactersBcFixture;
  'unipotent-characters-d.json': UnipotentCharactersDFixture;
  'unipotent-characters-triality.json': UnipotentCharactersTrialityFixture;
  'unipotent-characters-twisted-d.json': UnipotentCharactersTwistedDFixture;
  'unipotent-characters-unitary.json': UnipotentCharactersUnitaryFixture;
  'unipotent-classes.json': UnipotentClassesFixture;
  'unitary-class-metadata.json': UnitaryClassMetadataFixture;
  'unitary-levi.json': UnitaryLeviFixture;
  'unitary-values.json': UnitaryValuesFixture;
  'value-central-torus-green.json': ValueCentralTorusGreenFixture;
  'value-deligne-lusztig-cycles.json': ValueDeligneLusztigCyclesFixture;
  'value-deligne-lusztig-mixed.json': ValueDeligneLusztigMixedFixture;
  'value-deligne-lusztig-sp.json': ValueDeligneLusztigSpFixture;
}
