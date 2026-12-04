# Split F4 in bad characteristic, from MIT Chevie.jl tbl/weylf4.jl and Ucl.jl.
# Meinolf Geck, Jean Michel; Copyright (C) 1994-2012 The Chevie Team.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
f4_class_definitions_only=true
include(joinpath(@__DIR__,"f4-class-metadata.jl"))
include(joinpath(@__DIR__,"canonical.jl"))

# Every component coefficient lies in Q(zeta3) or Q(i). Determine the two
# rational power-basis coordinates algebraically, without a display printer.
function f4_bad_coordinates(x,N)
  N in [3,4] || error("Unsupported F4 component coefficient field")
  z=E(N);b=(x-conj(x))/(z-conj(z));a=x-b*z
  [fixture_fraction(a),fixture_fraction(b)]
end

function f4_bad_class_export(io=stdout)
  println(io,"TSCHEVIE_F4_BAD_CLASS_SOURCE "*f4_class_json(Dict("revision"=>f4_class_revision,
    "schema"=>"chevie-f4-bad-class-metadata-v1")));flush(io)
  frames=[("adjoint",[1,2,3,4]),("adjoint",[4,2,1,3]),("adjoint",[4,3,2,1]),
    ("simply-connected",[1,2,3,4]),("central-torus",[2,1,4,3]),("shear",[3,1,4,2])]
  for p in [3,2],(frame,permutation) in frames
    N=3
    modulus=[1,1,1]
    if p==2 N=4;modulus=[1,0,1] end
    entry=f4_class_record(frame,permutation,p;coefficient=x->f4_bad_coordinates(x,N),fields=[p,p^2,p^3],diagnostics=true)
    entry["coefficientOrder"]=N;entry["coefficientModulus"]=string.(modulus)
    println(io,"TSCHEVIE_F4_BAD_CLASS "*f4_class_json(entry));flush(io)
    if io!==stdout println("F4_BAD_CLASS_EXPORT ",frame," ",permutation," p=",p);flush(stdout) end
  end
end

if !isdefined(Main,:f4_bad_class_definitions_only) || !f4_bad_class_definitions_only
  f4_bad_class_export()
end
