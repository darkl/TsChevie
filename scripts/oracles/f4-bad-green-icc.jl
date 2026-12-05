# Exact bad-characteristic F4 Green and ICC, from MIT Chevie.jl Ucl.jl/weylf4.jl.
# Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
f4_green_definitions_only=true
f4_bad_class_definitions_only=true
include(joinpath(@__DIR__,"f4-green-icc.jl"))
include(joinpath(@__DIR__,"f4-bad-class-metadata.jl"))

function f4_bad_green_polynomial(x,N)
  if x isa Mvp x=Pol(x) end
  if x isa Pol
    return [let c=f4_bad_coordinates(a,N);Any[i-1+valuation(x),c[1],c[2]] end
      for (i,a) in enumerate(coefficients(x)) if !iszero(a)]
  end
  if iszero(x) return Any[] end
  a,b=f4_bad_coordinates(x,N);[Any[0,a,b]]
end

function f4_bad_green_export(io=stdout)
  overlay=joinpath(@__DIR__,"patches","chevie-jl-exact-x-table.patch")
  digest=bytes2hex(sha256(read(overlay)))
  sourceDigest=bytes2hex(sha256(read(joinpath(dirname(pathof(Chevie)),"Ucl.jl"))))
  digest=="c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678" || error("Overlay digest differs")
  sourceDigest=="618b8fe2489509541b5476664c4d406044bfc7d95ab584fa0dc87a99e155c2bf" || error("Patched source differs")
  println(io,"TSCHEVIE_F4_BAD_GREEN_SOURCE "*f4_class_json(Dict("revision"=>f4_class_revision,
    "schema"=>"chevie-f4-bad-green-icc-v1","sourceOverlay"=>Dict("path"=>"scripts/oracles/patches/chevie-jl-exact-x-table.patch","sha256"=>digest,"uclSha256"=>sourceDigest))));flush(io)
  frames=[("adjoint",[1,2,3,4]),("adjoint",[4,2,1,3]),("adjoint",[4,3,2,1]),
    ("simply-connected",[1,2,3,4]),("central-torus",[2,1,4,3]),("shear",[3,1,4,2])]
  for p in [3,2],(frame,permutation) in frames
    N=3;modulus=[1,1,1]
    if p==2 N=4;modulus=[1,0,1] end
    record=f4_green_case(frame,permutation,p;polynomial=x->f4_bad_green_polynomial(x,N),
      componentCoefficient=x->f4_bad_coordinates(x,N),fields=[p,p^2,p^3],
      numericGreen=(matrix,Q)->[f4_bad_coordinates(f4_green_eval(x,Q),N) for x in matrix])
    record["coefficientOrder"]=N;record["coefficientModulus"]=string.(modulus)
    println(io,"TSCHEVIE_F4_BAD_GREEN "*f4_class_json(record));flush(io)
    println("F4_BAD_GREEN_EXPORT ",frame," ",permutation," p=",p);flush(stdout)
  end
end

if !isdefined(Main,:f4_bad_green_definitions_only) || !f4_bad_green_definitions_only
  f4_bad_green_export()
end
