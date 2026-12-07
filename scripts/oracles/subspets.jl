# Reflection-subcoset oracles from MIT Chevie.jl Cosets.jl and Weyl.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit export only; ordinary tests use the committed integral matrices.
using Chevie, SHA
hc_a_definitions_only=true
include(joinpath(@__DIR__,"harish-chandra-a.jl"))

function subspets_record(name,ambient,I,word)
  WF=ambient isa Chevie.Spets ? ambient : spets(ambient)
  W=Group(WF);w=W(word...);LF=subspets(WF,I,w);R=Group(LF)
  inc=inclusion(R,W)
  phi=[only(findall(==(j^LF.phi),inc))-1 for j in inc]
  raw=reflrep(W,w)*WF.F
  Dict("name"=>name,"rank"=>rank(W),
    "ambientSimpleRoots"=>Int.(simpleroots(W)),
    "ambientSimpleCoroots"=>Int.(simplecoroots(W)),
    "ambientRoots"=>[Int.(r) for r in roots(W)],
    "ambientCoroots"=>[Int.(r) for r in coroots(W)],
    "ambientF"=>Int.(WF.F),"generatingRoots"=>I.-1,"twistWord"=>word.-1,
    "inputF"=>Int.(raw),"simpleRootIndices"=>inclusion(R,W,1:ngens(R)).-1,
    "rootInclusion"=>inc.-1,"simpleRoots"=>Int.(simpleroots(R)),
    "simpleCoroots"=>Int.(simplecoroots(R)),"cartan"=>Int.(cartan(R)),
    "roots"=>[Int.(r) for r in roots(R)],"coroots"=>[Int.(r) for r in coroots(R)],
    "F"=>Int.(LF.F),"phi"=>phi)
end

function subspets_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p)))))
    for p in ["Cosets.jl","Weyl.jl","CoxGroups.jl","PermRoot.jl","Rootdata.jl"]]
  println(io,"TSCHEVIE_SUBSPETS_SOURCE "*hc_a_json(Dict("revision"=>revision,
    "schema"=>"chevie-subspets-v1","sourceFiles"=>files)));flush(io)
  specs=[
    ("GL3-cycle-torus",rootdatum(:gl,3),Int[],[1,2]),
    ("GL4-nonsplit-Levi",rootdatum(:gl,4),[1],[3]),
    ("GL4-exchanged-A1",rootdatum(:gl,4),[1,3],[2,1,3,2]),
    ("SL4-exchanged-A1",rootdatum(:sl,4),[1,3],[2,1,3,2]),
    ("SL4mod2-exchanged-A1",rootdatum(:slmod,4,2),[1,3],[2,1,3,2]),
    ("U4-exchanged-A1",rootdatum(:u,4),[1,3],Int[]),
    ("U4-nonsplit-torus",rootdatum(:u,4),Int[],[1,2]),
    ("GL4-reordered-Levi",rootdatum(:gl,4),[3,1],Int[]),
    ("GL3-inner-normalization",rootdatum(:gl,3),[1],[1]),
    ("GL3-full-subsystem",rootdatum(:gl,3),[1,2],[1,2]),
    ("G2-nonparabolic-A1-pair",coxgroup(:G,2),[2,6],Int[]),
    ("F4-D4-subsystem",coxgroup(:F,4),[1,2,11,20],Int[]),
    ("GL6-exchanged-A2",rootdatum(:gl,6),[1,2,4,5],[3,2,1,4,3,2,5,4,3]),
  ]
  for (name,W,I,word) in specs
    println(io,"TSCHEVIE_SUBSPETS "*hc_a_json(subspets_record(name,W,I,word)));flush(io)
  end
end

if !isdefined(Main,:subspets_definitions_only) || !subspets_definitions_only
  subspets_export()
end
