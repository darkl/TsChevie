# Coupled SO4 Levi oracles from MIT Chevie.jl Lusztig.jl, Uch.jl and Cosets.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only: every subgroup stays in its actual ambient lattice.
product_levi_definitions_only=true
include(joinpath(@__DIR__,"product-levi.jl"))
split_so_four_definitions_only=true
include(joinpath(@__DIR__,"split-so-four.jl"))

function so4_levi_export(io=stdout;probe=false)
  directory=dirname(pathof(Chevie))
  revision=readchomp(`git -C $(dirname(directory)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  paths=["Lusztig.jl","Uch.jl","Cosets.jl","Chars.jl","tbl/weyla.jl","tbl/weyld.jl"]
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(directory,p))))) for p in paths]
  println(io,"TSCHEVIE_SO4_LEVI_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-so-four-levi-v1","sourceFiles"=>files)));flush(io)
  variants=["so","identity","reordered","shear","torus","torus-inverse","torus-shear"]
  if probe variants=variants[1:1] end
  for variant in variants
    W=so4_group(variant)
    for I in [Int[],[1],[2],[1,2]],kind in ["harishChandra","lusztig"]
      words=kind=="harishChandra" ? [Int[]] : [Int[],[1],[2],[1,2]]
      for word in words
        record=product_levi_map(W,I,word,kind)
        record["variant"]=variant;record["kind"]=kind
        println(io,"TSCHEVIE_SO4_LEVI "*hc_a_json(record));flush(io)
      end
    end
  end
  if !probe
    for family in [:pso,:spin],I in [Int[],[1],[2],[1,2]],kind in ["harishChandra","lusztig"]
      words=kind=="harishChandra" ? [Int[]] : [Int[],[1,2]]
      for word in words
        record=product_levi_map(rootdatum(family,4),I,word,kind)
        record["variant"]=string(family);record["kind"]=kind
        println(io,"TSCHEVIE_SO4_LEVI_CONTROL "*hc_a_json(record));flush(io)
      end
    end
  end
end
if !isdefined(Main,:so4_levi_definitions_only) || !so4_levi_definitions_only
  so4_levi_export()
end
