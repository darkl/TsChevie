# Factor-permuting D2 Levi oracles from MIT Chevie.jl Lusztig.jl and Uch.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit exact export: keep the original paired lattice and full Frobenius.
product_levi_definitions_only=true
include(joinpath(@__DIR__,"product-levi.jl"))
twisted_d_two_definitions_only=true
include(joinpath(@__DIR__,"twisted-d-two.jl"))

function td2_levi_probe(io=stdout)
  W=td2_group("so-","standard")
  for I in [Int[],[1],[2],[1,2]],kind in ["harishChandra","lusztig"]
    words=kind=="harishChandra" ? [Int[]] : [Int[],[1],[2],[1,2]]
    for word in words
      try
        record=product_levi_map(W,I,word,kind)
        record["family"]="so-";record["variant"]="standard";record["kind"]=kind
        println(io,"TD2_LEVI_PROBE "*hc_a_json(record))
      catch e
        println(io,"TD2_LEVI_REJECT "*hc_a_json(Dict("leviSimpleRoots"=>I.-1,"twistWord"=>word.-1,"kind"=>kind,"errorType"=>string(nameof(typeof(e))),"error"=>first(split(sprint(showerror,e),'\n')))))
      end
      flush(io)
    end
  end
end

function td2_levi_export(io=stdout)
  directory=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(directory)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  paths=["Lusztig.jl","Uch.jl","Cosets.jl","Chars.jl","tbl/weyla.jl","tbl/weyld.jl","tbl/weyl2d.jl"]
  files=[Dict("path"=>"src/"*path,"sha256"=>bytes2hex(sha256(read(joinpath(directory,path))))) for path in paths]
  println(io,"TSCHEVIE_TD2_LEVI_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-twisted-d-two-levi-v1","sourceFiles"=>files)));flush(io)
  families=["so-","pso-","spin-","gpin-","cso-","gspin-","gl-orbit"]
  specs=[(family,"standard") for family in families]
  append!(specs,[(family,variant) for family in families[1:3] for variant in ["reordered","shear","central-inverse","central-shear","central-four"]])
  append!(specs,[(family,variant) for family in families[4:7] for variant in ["shear","central-inverse"]])
  length(specs)==30 || error("Incomplete fixed twisted-D2 frame inventory")
  for (family,variant) in specs
    W=td2_group(family,variant);G=Group(W)
    for I in [Int[],[1,2]],kind in ["harishChandra","lusztig"]
      words=kind=="harishChandra" ? [Int[]] : [Int[],[1],[2],[1,2]]
      for word in words
        record=product_levi_map(W,I,word,kind)
        if kind=="harishChandra"
          record["induction"]==product_levi_map(W,I,word,"lusztig")["induction"] || error("Native HC and rational Levi maps differ")
        end
        record["family"]=family;record["variant"]=variant;record["kind"]=kind
        println(io,"TSCHEVIE_TD2_LEVI "*hc_a_json(record));flush(io)
      end
    end
    for I in [[1],[2]],kind in ["harishChandra","lusztig"]
      words=kind=="harishChandra" ? [Int[]] : [Int[],[1],[2],[1,2]]
      for word in words
        rejection=nothing
        try
          product_levi_map(W,I,word,kind)
        catch e
          message=first(split(sprint(showerror,e),'\n'))
          message=="w*WF.phi does not normalize subsystem" || rethrow()
          rejection=Dict("family"=>family,"variant"=>variant,"kind"=>kind,"rank"=>rank(G),
            "simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),"F"=>Int.(W.F),
            "leviSimpleRoots"=>I.-1,"twistWord"=>word.-1,"nativeError"=>message)
        end
        rejection===nothing && error("A single A1 component cannot be stable under factor interchange")
        println(io,"TSCHEVIE_TD2_LEVI_REJECT "*hc_a_json(rejection));flush(io)
      end
    end
    GC.gc()
  end
end
if !isdefined(Main,:td2_levi_definitions_only) || !td2_levi_definitions_only
  td2_levi_export()
end
