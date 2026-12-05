# Exact split F4 unipotent values from MIT Chevie.jl Ucl.jl and tbl/weylf4.jl.
# Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
f4_unipotent_definitions_only=true
f4_bad_green_definitions_only=true
include(joinpath(@__DIR__,"f4-unipotent.jl"))
include(joinpath(@__DIR__,"f4-bad-green-icc.jl"))

function f4_bad_values_export(io=stdout)
  overlay=joinpath(@__DIR__,"patches","chevie-jl-exact-x-table.patch")
  digest=bytes2hex(sha256(read(overlay)))
  sourceDigest=bytes2hex(sha256(read(joinpath(dirname(pathof(Chevie)),"Ucl.jl"))))
  digest=="c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678" || error("Overlay differs")
  sourceDigest=="618b8fe2489509541b5476664c4d406044bfc7d95ab584fa0dc87a99e155c2bf" || error("Patched source differs")
  println(io,"TSCHEVIE_F4_BAD_VALUES_SOURCE "*f4_class_json(Dict("revision"=>f4_class_revision,
    "schema"=>"chevie-f4-bad-unipotent-values-v1","sourceOverlay"=>Dict("path"=>"scripts/oracles/patches/chevie-jl-exact-x-table.patch","sha256"=>digest,"uclSha256"=>sourceDigest))));flush(io)
  for p in [3,2],(frame,permutation) in f4_unipotent_frames()
    N=p==3 ? 3 : 4
    encode=(matrix,Q)->[f4_bad_coordinates(f4_green_eval(x,Q),N) for x in matrix]
    record=f4_unipotent_value_record(frame,permutation,p;
      polynomial=x->f4_bad_green_polynomial(x,N),componentCoefficient=x->f4_bad_coordinates(x,N),
      numericValues=encode,numericLocalValues=encode,fields=[p,p^2,p^3])
    record["coefficientOrder"]=N
    record["coefficientModulus"]=p==3 ? ["1","1","1"] : ["1","0","1"]
    regular=findfirst(c->c["name"]=="F4",record["classes"])-1
    record["regularComponentColumns"]=[i-1 for (i,pair) in enumerate(record["rationalClasses"]) if pair[1]==regular]
    println(io,"TSCHEVIE_F4_BAD_VALUES "*f4_class_json(record));flush(io)
    println("F4_BAD_VALUES_EXPORT ",frame," ",permutation," p=",p);flush(stdout)
  end
end

if !isdefined(Main,:f4_bad_values_definitions_only) || !f4_bad_values_definitions_only
  f4_bad_values_export()
end
