# Exact semisimple torus elements and centralizers from MIT Chevie.jl.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit export only; ordinary tests use committed rational coordinates.
using Chevie, SHA
hecke_standard_definitions_only=true
include(joinpath(@__DIR__,"hecke-standard-basis.jl"))

ss_rows(m)=[Int.(collect(row)) for row in eachrow(m)]
ss_coordinates(s)=[fixture_fraction(x.r) for x in s.v]
ss_sorted_coordinates(points)=sort!([ss_coordinates(s) for s in points];by=x->join(x,","))
function ss_components(C)
  # F0s generate the component complement, including its torus action.
  matrices=collect(elements(Group(C.F0s)))
  sort!([ss_rows(m) for m in matrices];by=hecke_json)
end
function ss_record(name,W,coordinates;words=Vector{Int}[],F=nothing)
  s=ss(W,coordinates);C=centralizer(W,s);R=C.group
  record=Dict("name"=>name,"rank"=>rank(W),"simpleRoots"=>ss_rows(simpleroots(W)),
    "simpleCoroots"=>ss_rows(simplecoroots(W)),"roots"=>[Int.(r) for r in roots(W)],
    "coroots"=>[Int.(r) for r in coroots(W)],"inputCoordinates"=>fixture_fraction.(coordinates),
    "coordinates"=>ss_coordinates(s),"order"=>string(order(s)),
    "rootPhases"=>[fixture_fraction((s^r).r) for r in roots(W)],
    "orbit"=>ss_sorted_coordinates(orbit(W,s)),
    "actions"=>[Dict("word"=>w.-1,"matrix"=>ss_rows(reflrep(W,W(w...))),
      "coordinates"=>ss_coordinates(s^W(w...))) for w in words],
    "connected"=>Dict("simpleRootIndices"=>inclusion(R,W,1:ngens(R)).-1,
      "rootInclusion"=>inclusion(R,W).-1,"simpleRoots"=>ss_rows(simpleroots(R)),
      "simpleCoroots"=>ss_rows(simplecoroots(R)),"cartan"=>ss_rows(cartan(R)),
      "roots"=>[Int.(r) for r in roots(R)],"coroots"=>[Int.(r) for r in coroots(R)],
      "weylOrder"=>string(length(R))),"componentMatrices"=>ss_components(C))
  if F!==nothing
    record["pullback"]=Dict("matrix"=>ss_rows(F),"coordinates"=>ss_coordinates(s^transpose(F)))
  end
  record
end
function semisimple_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10"||error("Reference pin differs")
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p)))))
    for p in ["Semisimple.jl","Rootdata.jl","PermRoot.jl","Weyl.jl","CoxGroups.jl"]]
  println(io,"TSCHEVIE_SS_SOURCE "*hecke_json(Dict("revision"=>revision,
    "schema"=>"chevie-semisimple-elements-v1","sourceFiles"=>files)));flush(io)
  specs=[
    ("torus2",torus(2),[-1//3,7//6]),
    ("SL2-central",rootdatum(:sl,2),[1//2]),
    ("PGL2-disconnected",coxgroup(:A,1),[1//2]),
    ("SL3-regular",rootdatum(:sl,3),[1//3,1//3]),
    ("PGL3-C3",coxgroup(:A,2),[1//3,1//3]),
    ("GL3-A1",rootdatum(:gl,3),[0//1,1//3,1//3]),
    ("PGL4-swapped-A1",coxgroup(:A,3),[0//1,1//2,0//1]),
    ("SO4-coupled",rootdatum(:so,4),[0//1,1//2]),
    ("Spin4",rootdatum(:spin,4),[1//4,1//4]),
    ("PSO4",rootdatum(:pso,4),[1//2,1//2]),
    ("D4-V4",coxgroup(:D,4),[1//4,1//4,0//1,1//4]),
    ("G2-pseudolevi",coxgroup(:G,2),[0//1,1//3]),
  ]
  for (name,W,coordinates) in specs
    words=ngens(W)<2 ? [Int[],collect(1:ngens(W))] : [Int[],[1],[1,2],[2,1],[1,2,1]]
    println(io,"TSCHEVIE_SS "*hecke_json(ss_record(name,W,coordinates;words)));flush(io)
  end
  for (name,WF,coordinates) in [("U3-Frobenius",rootdatum(:u,3),[0//1,1//3,2//3]),
       ("PGL3-split-Frobenius",spets(coxgroup(:A,2)),[1//3,1//3])]
    W=Group(WF);F=2*WF.F
    println(io,"TSCHEVIE_SS "*hecke_json(ss_record(name,W,coordinates;words=[[1,2],[2,1]],F)));flush(io)
  end
end
if !isdefined(Main,:semisimple_definitions_only)||!semisimple_definitions_only
  semisimple_export()
end
