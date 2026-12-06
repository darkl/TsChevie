# Bounded higher-rank principal ICC oracles from MIT Chevie.jl.
# Jean Michel, Frank Luebeck & Goetz Pfeiffer (C) 1994-2012.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Spin component indices use the independent Clifford pullbacks in icc-d.jl.
# Explicit generation only; ordinary tests use committed exact coefficients.
icc_td_definitions_only=true
icc_unitary_definitions_only=true
include(joinpath(@__DIR__,"icc-twisted-d.jl"))
include(joinpath(@__DIR__,"icc-unitary-a.jl"))

function principal_icc_higher_specs()
  [("split-a","gl",10),("split-a","sl",10),("unitary-a","u",10),
   ("bc","sp",12),("bc","psp",12),("bc","so",13),("bc","spin",13),
   ("split-d","so",14),("split-d","spin",14),("twisted-d","so-",14)]
end

function principal_icc_higher_record(kind,family,n,cache)
  if kind=="split-a"
    raw=icc_center_record(family,[n],0,"all",cache)
  elseif kind=="unitary-a"
    raw=icc_unitary_record(family,[n],0,1,"all",cache)
  elseif kind=="bc"
    raw=icc_bc_record(family,n,0,"all",cache)
  elseif kind=="split-d"
    raw=icc_d_record(family,div(n,2),0,0,1,"all",cache)
  elseif kind=="twisted-d"
    raw=icc_td_record(family,div(n,2),0,1,"all",cache)
  else
    error("Unknown fixed principal ICC case")
  end
  series=only(filter(s->s["series"]==0,raw["series"]))
  base=copy(raw);delete!(base,"series")
  result=merge(base,series,Dict("kind"=>kind,"parameters"=>[n],
    "constructorField"=>get(raw,"constructorField",1),"fieldBranch"=>get(raw,"fieldBranch",nothing),
    "relativeFrobenius"=>get(series,"relativeFrobenius",nothing)))
  isempty(result["levi"]) || error("Expected principal Springer series")
  length(result["columnNames"])==size(result["scalar"],1) || error("Principal ICC axes differ")
  result
end

function principal_icc_higher_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  paths=["Ucl.jl","Rootdata.jl","Symbols.jl","tbl/weyla.jl","tbl/weyl2a.jl","tbl/weylbc.jl","tbl/weyld.jl","tbl/weyl2d.jl"]
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in paths]
  println(io,"TSCHEVIE_PRINCIPAL_ICC_SOURCE "*meta_json(Dict("revision"=>revision,"schema"=>"chevie-principal-icc-higher-v1","sourceFiles"=>files)));flush(io)
  # The older split cache key omits relative Frobenius. Keep distinct family
  # actions in separate caches, sharing factors only across matching isogenies.
  caches=Dict{String,Dict}()
  for (kind,family,n) in principal_icc_higher_specs()
    cache=get!(()->Dict(),caches,kind)
    record=principal_icc_higher_record(kind,family,n,cache)
    println(io,"TSCHEVIE_PRINCIPAL_ICC "*meta_json(record));flush(io)
    GC.gc()
  end
end
if !isdefined(Main,:principal_icc_higher_definitions_only) || !principal_icc_higher_definitions_only
  principal_icc_higher_export()
end
