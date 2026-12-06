# Exact split/unitary A2 rational-Levi controls in triality D4.
# Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
triality_lusztig_definitions_only=true
include(joinpath(@__DIR__,"lusztig-triality.jl"))

function triality_lusztig_a2_export(io=stdout)
  dir=dirname(pathof(Chevie))
  revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  paths=["Lusztig.jl","Uch.jl","Cosets.jl","tbl/weyl3d4.jl","tbl/weylg2.jl","tbl/weyl2a.jl"]
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in paths]
  println(io,"TSCHEVIE_LUSZTIG_TRIALITY_A2_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-lusztig-triality-a2-v1","sourceFiles"=>files)))
  flush(io)
  for family in ["3D4","3D4sc","3gpin8"], orientation in 0:1, permutation in [nothing,[4,2,1,3]], kind in ["a2-split","a2-unitary"]
    println(io,"TSCHEVIE_LUSZTIG_TRIALITY_A2 "*hc_a_json(triality_lusztig_record(family,orientation,kind;permutation)))
    flush(io)
    GC.gc()
  end
end

if !isdefined(Main,:triality_lusztig_a2_definitions_only) || !triality_lusztig_a2_definitions_only
  triality_lusztig_a2_export()
end
