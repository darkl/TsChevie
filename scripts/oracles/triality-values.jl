# Exact triality data from MIT Chevie.jl Ucl.jl and tbl/weyl3d4.jl.
# Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
sp_values_definitions_only = true
include(joinpath(@__DIR__, "classical-sp.jl"))
sp_values_definitions_only = false

function triality_cases()
  cases = [(family, p) for family in ["3D4", "3gpin8"] for p in [0, 2, 3, 5]]
  append!(cases, [("3D4-inverse", 0), ("3D4-inverse", 2), ("3D4sc", 2)])
  cases
end

function triality_group(family)
  if family == "3D4-inverse"
    return spets(Group(rootdatum("3D4")), Perm(1, 4, 2))
  end

  rootdatum(family)
end

function triality_record(family, p)
  W = triality_group(family)
  G = Group(W)
  uc = UnipotentClasses(W, p)
  v = Mvp(:v)
  g = GreenTable(uc; q=v^2, classes=true)
  gl = GreenTable(uc; q=v^2, classes=false)
  u = UnipotentValues(uc; q=v^2, classes=true)
  ul = UnipotentValues(uc; q=v^2, classes=false)
  uw = UnipotentCharacters(W)

  classes = map(uc.classes) do c
    partition = c.parameter
    marked = Int[]
    if p == 2
      partition, marked = c.parameter
    end

    Dict(
      "partition" => sort(partition; rev=true),
      "epsilonZeroParts" => sort(marked),
      "name" => c.name,
      "dimBu" => c.dimBu,
      "dimension" => 2 * (12 - c.dimBu),
      "componentClassNames" => classnames(c.Au),
      "componentCharacterNames" => charnames(c.Au),
      "componentCharacters" => Int.(CharTable(c.Au).irr),
    )
  end

  series = map(enumerate(uc.springerseries)) do (i, s)
    R = s[:relgroup]
    default_hc = 0
    if i == 1
      default_hc = 1
    end

    rg = R
    frobenius = collect(0:semisimplerank(R)-1)
    if R isa Spets
      rg = Group(R)
      frobenius = [j^R.phi - 1 for j in 1:semisimplerank(R)]
    end

    Dict(
      "relativeRank" => semisimplerank(R),
      "relativeCartan" => cartan(rg),
      "relativeFrobenius" => frobenius,
      "levi" => s[:levi] .- 1,
      "hc" => get(s, :hc, default_hc),
      "localSystems" => [x .- 1 for x in s[:locsys]],
      "centralCharacter" => meta_phase.(s[:Z]),
      "scalars" => fixture_fraction.(get(s, :scalars, ones(Int, length(s[:locsys])))),
    )
  end

  green_names = vcat(map(enumerate(g.relgroups)) do (i, R)
    if i == 1
      return classnames(R)
    end

    ["cuspidal"]
  end...)
  column_names = map(g.classes) do (c, a)
    name = uc.classes[c].name
    if order(uc.classes[c].Au) != 1
      name *= "(" * classnames(uc.classes[c].Au)[a] * ")"
    end

    name
  end

  record = Dict{String,Any}(
    "family" => family,
    "characteristic" => p,
    "rootRank" => rank(G),
    "simpleRoots" => simpleroots(G),
    "simpleCoroots" => simplecoroots(G),
    "frobenius" => Int.(W.F),
    "geometricClasses" => classes,
    "closureCovers" => [sort(x .- 1) for x in hasse(uc.orderclasses)],
    "rationalClasses" => [x .- 1 for x in g.classes],
    "columnNames" => column_names,
    "localSystems" => [x .- 1 for x in gl.locsys],
    "localSystemNames" => [uc.classes[c].name * "^(" * charnames(uc.classes[c].Au)[a] * ")" for (c, a) in gl.locsys],
    "springerSeries" => series,
    "greenRowNames" => green_names,
    "sourceGreenClassNames" => classnames.(g.relgroups),
    "unipotentRowNames" => charnames(uw),
    "green" => fixture_polynomial.(g.scalar),
    "localGreen" => fixture_polynomial.(gl.scalar),
    "unipotent" => fixture_polynomial.(u.scalar),
    "localUnipotent" => fixture_polynomial.(ul.scalar),
    "classSizes" => fixture_polynomial.(g.cardClass),
  )

  fields = [(3, 1), (5, 1), (3, 2)]
  if p == 2
    fields = [(2, 1), (2, 2), (2, 3)]
  elseif p == 3
    fields = [(3, 1), (3, 2), (3, 3)]
  elseif p == 5
    fields = [(5, 1), (5, 2)]
  end

  record["specializations"] = map(fields) do (prime, f)
    Q = big(prime)^f
    field = UnipotentClasses(W, p; q=Q)
    gq = GreenTable(field; q=Q, classes=true)
    uq = UnipotentValues(field; q=Q, classes=true)
    if gq.classes != g.classes
      error("Field changed rational labels")
    end

    sp_numeric_matrix(gl.scalar, GreenTable(field; q=Q, classes=false).scalar, Q, prime, f)
    sp_numeric_matrix(ul.scalar, UnipotentValues(field; q=Q, classes=false).scalar, Q, prime, f)
    Dict(
      "fieldSize" => string(Q),
      "characteristic" => prime,
      "frobeniusPower" => f,
      "green" => sp_numeric_matrix(g.scalar, gq.scalar, Q, prime, f),
      "unipotent" => sp_numeric_matrix(u.scalar, uq.scalar, Q, prime, f),
      "classSizes" => string.(BigInt.(gq.cardClass)),
    )
  end

  record
end

function triality_basis()
  W = rootdatum("3D4")
  v = Mvp(:v)
  ct = CharTable(W)
  f = fakedegrees(W, v^2)
  # Invert fake-degree multiplicities and retain the determinant twist of the Green pairing.
  graded = ct.irr[2, :] .* (transpose(ct.irr) * f)
  numerator = generic_order(W, v^2) * v^(-24)
  for i in eachindex(graded)
    if graded[i] * prod(v^2 - x for x in refleigen(W, i)) != numerator
      error("Graded regular determinant identity failed")
    end
  end

  Dict(
    "weylOrder" => string(order(Group(W))),
    "weylClassNames" => classnames(W),
    "weylClassSizes" => string.(classinfo(W).classes),
    "weylCharacters" => string.(ct.irr),
    "weylCharacterParameters" => [only(x) for x in charinfo(W).charparams],
    "fakeDegrees" => fixture_polynomial.(f),
    "gradedRegular" => fixture_polynomial.(graded),
    "fourier" => fixture_fraction.(fourier(UnipotentCharacters(W))),
    "almostSeries" => [charnumbers(s) .- 1 for s in UnipotentCharacters(W).almostHarishChandra],
  )
end

function triality_export(io=stdout)
  println(io, "TSCHEVIE_TRIALITY_SOURCE {\"revision\":\"" * metadata_revision * "\",\"schema\":\"chevie-triality-values-v1\"}")
  println(io, "TSCHEVIE_TRIALITY_BASIS " * meta_json(triality_basis()))
  flush(io)

  for (family, p) in triality_cases()
    println(io, "TSCHEVIE_TRIALITY " * meta_json(triality_record(family, p)))
    flush(io)
    if io !== stdout
      println("TRIALITY_EXPORT ", family, " p=", p)
      flush(stdout)
    end
  end
end

if !isdefined(Main, :triality_definitions_only) || !triality_definitions_only
  triality_export()
end
