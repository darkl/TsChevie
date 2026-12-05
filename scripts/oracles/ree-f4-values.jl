# Ree F4 actual values from MIT Chevie.jl Ucl.jl, Uch.jl and tbl/weyl2f4.jl.
# Meinolf Geck, Jean Michel; Copyright (C) 1998-2001 The Chevie Team.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit export only; one set of ICC blocks serves every column/field transform.
ree_f4_icc_definitions_only=true
include(joinpath(@__DIR__,"ree-f4-icc.jl"))

function ree_f4_values_export(io=stdout)
  W=rootdatum("2F4");uc=UnipotentClasses(W);u=UnipotentCharacters(W)
  v=Pol([big(0),big(1)]);pieces=[ICCTable(uc,i;q=v) for i in eachindex(uc.springerseries)]
  actual=UnipotentValues(uc;q=Mvp(:v),classes=true,icc=pieces)
  localActual=UnipotentValues(uc;q=Mvp(:v),classes=false,icc=pieces)
  degrees(u,v)==[Pol(x) for x in actual.scalar[:,1]] || error("Identity values differ from generic degrees")
  fields=[2,8,32,128];geometry=ree_f4_metadata(uc);components=ree_green_components(uc)
  samples=map(fields) do Q
    numeric=UnipotentValues(uc;q=root(big(Q)),classes=true,icc=pieces)
    numericLocal=UnipotentValues(uc;q=root(big(Q)),classes=false,icc=pieces)
    symbolic=ree_icc_numeric(actual.scalar,Q);symbolicLocal=ree_icc_numeric(localActual.scalar,Q)
    symbolic==ree_icc_numeric(numeric.scalar,Q) || error("Numeric actual values differ")
    symbolicLocal==ree_icc_numeric(numericLocal.scalar,Q) || error("Numeric local actual values differ")
    Dict("fieldSize"=>Q,"unipotent"=>symbolic,"localUnipotent"=>symbolicLocal,
      "classSizes"=>[string(BigInt(Pol(x)(root(big(Q))))) for x in actual.cardClass])
  end
  sourceDirectory=dirname(pathof(Chevie))
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(sourceDirectory,p)))))
    for p in ["Ucl.jl","Uch.jl","Families.jl","tbl/weyl2f4.jl"]]
  overlay=joinpath(@__DIR__,"patches","chevie-jl-exact-x-table.patch")
  digest=bytes2hex(sha256(read(overlay)))
  digest=="c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678" || error("Overlay differs")
  println(io,"TSCHEVIE_REE_F4_VALUES_SOURCE "*f4_class_json(Dict("revision"=>f4_class_revision,
    "schema"=>"chevie-ree-f4-values-v1","sourceFiles"=>files,
    "sourceOverlay"=>Dict("path"=>"scripts/oracles/patches/chevie-jl-exact-x-table.patch","sha256"=>digest))));flush(io)
  for (frame,permutation) in [("adjoint",[1,2,3,4]),("adjoint",[4,2,1,3]),
      ("adjoint",[4,3,2,1]),("simply-connected",[1,2,3,4]),("shear",[3,1,4,2])]
    G=f4_class_group(frame,permutation);indices=only(refltype(G)).indices
    record=Dict("frame"=>frame,"permutation"=>permutation.-1,"characteristic"=>2,
      "simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
      "canonicalRoots"=>indices.-1,"components"=>components,"springerSeries"=>ree_green_series(uc,indices),
      "rowNames"=>charnames(u),"columnNames"=>geometry["rationalClassNames"],
      "rationalClasses"=>[x.-1 for x in actual.classes],"localSystems"=>[x.-1 for x in localActual.locsys],
      "springerAlmostCharacterRows"=>[Int.(u.almostHarishChandra[get(s,:hc,1)][:charNumbers]).-1 for s in uc.springerseries],
      "unipotent"=>ree_green_polynomial.(actual.scalar),"localUnipotent"=>ree_green_polynomial.(localActual.scalar),
      "classSizes"=>[fixture_polynomial(Pol(x)(root(Mvp(:Q)))) for x in actual.cardClass],
      "specializations"=>samples)
    println(io,"TSCHEVIE_REE_F4_VALUES "*f4_class_json(record));flush(io)
  end
end

if !isdefined(Main,:ree_f4_values_definitions_only) || !ree_f4_values_definitions_only
  ree_f4_values_export()
end
