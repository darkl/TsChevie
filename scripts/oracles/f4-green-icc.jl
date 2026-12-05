# Exact split F4 Green and ICC data from MIT Chevie.jl Ucl.jl and tbl/weylf4.jl.
# Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit export only. Both Green conventions reuse the same source ICC blocks.
f4_class_definitions_only=true
include(joinpath(@__DIR__,"f4-class-metadata.jl"))
include(joinpath(@__DIR__,"canonical.jl"))
using LinearAlgebra: transpose
using SHA

f4_green_eval(x,Q)=x
f4_green_eval(x::Pol,Q)=x(big(Q))
f4_green_eval(x::Mvp,Q)=Pol(x)(big(Q))
f4_green_numeric(matrix,Q)=[string(BigInt(f4_green_eval(x,Q))) for x in matrix]

function f4_green_weyl(W,q)
  R=UnipotentClasses(W,0).springerseries[1][:relgroup]
  table=CharTable(R);info=classinfo(R)
  Dict("classNames"=>f4_class_name.(classnames(R)),"characterNames"=>charnames(R),
    "kondoNames"=>charinfo(R).kondo,"classSizes"=>string.(info.classes),
    "characters"=>string.(table.irr),"fakeDegrees"=>fixture_polynomial.(fakedegrees(R,q)),
    "determinantIndex"=>charinfo(R).positionDet-1,"order"=>string(order(R)))
end

function f4_green_case(frame,permutation,p;polynomial=fixture_polynomial,componentCoefficient=string,numericGreen=f4_green_numeric,fields=nothing)
  W=f4_class_group(frame,permutation);uc=UnipotentClasses(W,p)
  q=Pol([big(0),big(1)])
  pieces=[ICCTable(uc,i;q) for i in eachindex(uc.springerseries)]
  g=GreenTable(uc;q=Mvp(:q),classes=true,icc=pieces)
  localGreen=GreenTable(uc;q=Mvp(:q),classes=false,icc=pieces)
  if fields===nothing fields=p==0 ? [5,7,25,49] : [p,p^2] end
  source=f4_class_record(frame,permutation,p;coefficient=componentCoefficient,fields)
  rowNames=vcat([f4_class_name.(classnames(s[:relgroup])) for s in uc.springerseries]...)
  series=map(enumerate(pieces)) do (i,t)
    R=uc.springerseries[i][:relgroup]
    omega=transpose(t.scalar)*t.L*t.scalar
    Dict("series"=>i-1,"relativeRank"=>semisimplerank(R),"relativeCartan"=>Int.(cartan(R)),
      "levi"=>sort(collect(uc.springerseries[i][:levi]).-1),"centralCharacter"=>Int[],
      "localSystems"=>[x.-1 for x in t.locsys],"dimBu"=>t.dimBu,"blocks"=>[x.-1 for x in t.blocks],
      "rowNames"=>[f4_class_name(name(IOContext(stdout,:TeX=>false,:locsys=>a),uc.classes[c])) for (c,a) in t.locsys],
      "columnNames"=>charnames(R),"scalar"=>polynomial.(t.scalar),
      "L"=>polynomial.(t.L),"omega"=>polynomial.(omega),
      "specializations"=>[Dict("fieldSize"=>Q,"scalar"=>f4_green_numeric(t.scalar,Q),
        "L"=>f4_green_numeric(t.L,Q),"omega"=>f4_green_numeric(omega,Q)) for Q in fields])
  end
  Dict("frame"=>frame,"permutation"=>permutation.-1,"characteristic"=>p,
    "simpleRoots"=>source["simpleRoots"],"simpleCoroots"=>source["simpleCoroots"],
    "canonicalRoots"=>source["canonicalRoots"],"rootRank"=>rank(W),
    "classes"=>source["classes"],"components"=>source["components"],
    "springerSeries"=>source["metadata"]["springerSeries"],"rowNames"=>rowNames,
    "columnNames"=>source["metadata"]["rationalClassNames"],"rationalClasses"=>[x.-1 for x in g.classes],
    "localSystems"=>[x.-1 for x in localGreen.locsys],
    "green"=>polynomial.(g.scalar),"localGreen"=>polynomial.(localGreen.scalar),
    "classSizes"=>polynomial.(g.cardClass),"icc"=>series,
    "specializations"=>[Dict("fieldSize"=>Q,"green"=>numericGreen(g.scalar,Q),
      "classSizes"=>f4_green_numeric(g.cardClass,Q)) for Q in fields])
end

function f4_green_export(io=stdout)
  overlay=joinpath(@__DIR__,"patches","chevie-jl-exact-x-table.patch")
  overlayDigest=bytes2hex(sha256(read(overlay)))
  sourceDigest=bytes2hex(sha256(read(joinpath(dirname(pathof(Chevie)),"Ucl.jl"))))
  overlayDigest=="c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678" || error("Exact XTable overlay digest differs")
  sourceDigest=="618b8fe2489509541b5476664c4d406044bfc7d95ab584fa0dc87a99e155c2bf" || error("Apply the documented exact XTable overlay to the pinned reference before exporting")
  sourceOverlay=Dict("path"=>"scripts/oracles/patches/chevie-jl-exact-x-table.patch", "sha256"=>overlayDigest,"uclSha256"=>sourceDigest)
  q=Pol([big(0),big(1)])
  println(io,"TSCHEVIE_F4_GREEN_SOURCE "*f4_class_json(Dict("revision"=>f4_class_revision,
    "schema"=>"chevie-f4-green-icc-v1","sourceOverlay"=>sourceOverlay,"weyl"=>f4_green_weyl(coxgroup(:F,4),q))));flush(io)
  cases=[("adjoint",[1,2,3,4],p) for p in [0,5,7,11]]
  append!(cases,[("adjoint",[4,2,1,3],5),("adjoint",[4,3,2,1],5),
    ("simply-connected",[1,2,3,4],5),("central-torus",[2,1,4,3],7),("shear",[3,1,4,2],11)])
  for (frame,permutation,p) in cases
    println(io,"TSCHEVIE_F4_GREEN "*f4_class_json(f4_green_case(frame,permutation,p)));flush(io)
    println("F4_GREEN_EXPORT ",frame," ",permutation," p=",p);flush(stdout)
  end
end

if !isdefined(Main,:f4_green_definitions_only) || !f4_green_definitions_only
  f4_green_export()
end
