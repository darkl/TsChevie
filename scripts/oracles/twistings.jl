# Rational reflection-subcoset forms from MIT Chevie.jl Cosets.jl and Weyl.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2012.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation; normal tests use the stored integral matrices.
subspets_definitions_only=true
include(joinpath(@__DIR__,"subspets.jl"))

function twistings_record(name,ambient,I)
  WF=ambient isa Chevie.Spets ? ambient : spets(ambient)
  W=Group(WF);R=reflection_subgroup(W,I)
  C=Chevie.Cosets.graph_automorphisms(W,inclusion(R,W,1:ngens(R)))
  native=twistings(WF,I)
  forms=map(native) do L
    members=orbit(C,L.phi)
    words=[word(W,p/WF.phi) for p in members]
    j=argmin([(length(w),Tuple(w)) for w in words]);w=words[j]
    canonical=subspets(WF,I,W(w...))
    simpleroots(Group(canonical))==simpleroots(R) || error("Canonical embedding changed")
    inc=inclusion(Group(canonical),W)
    Dict("twistWord"=>w.-1,"nativeTwistWord"=>word(W,L.phi/WF.phi).-1,
      "nativeF"=>Int.(L.F),"F"=>Int.(canonical.F),
      "inputF"=>Int.(reflrep(W,W(w...))*WF.F),
      "phi"=>[only(findall(==(j^canonical.phi),inc))-1 for j in inc],
      "classSize"=>string(length(members)),
      "centralizerOrder"=>string(div(length(C),length(members))))
  end
  sort!(forms;by=f->(length(f["twistWord"]),Tuple(f["twistWord"])))
  length(unique(f["twistWord"] for f in forms))==length(forms) || error("Duplicate native classes")
  total=sum(parse(BigInt,f["classSize"]) for f in forms;init=big(0))
  isempty(forms) || total==length(C) || error("Native twisted classes do not partition the quotient coset")
  Dict("name"=>name,"rank"=>rank(W),"ambientSimpleRoots"=>Int.(simpleroots(W)),
    "ambientSimpleCoroots"=>Int.(simplecoroots(W)),"ambientRoots"=>[Int.(r) for r in roots(W)],
    "ambientCoroots"=>[Int.(r) for r in coroots(W)],"ambientF"=>Int.(WF.F),
    "generatingRoots"=>I.-1,"simpleRootIndices"=>inclusion(R,W,1:ngens(R)).-1,
    "rootInclusion"=>inclusion(R,W).-1,"simpleRoots"=>Int.(simpleroots(R)),
    "simpleCoroots"=>Int.(simplecoroots(R)),"roots"=>[Int.(r) for r in roots(R)],
    "coroots"=>[Int.(r) for r in coroots(R)],"cartan"=>Int.(cartan(R)),
    "subgroupOrder"=>string(length(R)),"quotientOrder"=>string(length(C)),
    "normalizerOrder"=>string(big(length(R))*length(C)),"forms"=>forms)
end

function twistings_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p)))))
    for p in ["Cosets.jl","Weyl.jl","CoxGroups.jl","PermRoot.jl","Rootdata.jl"]]
  println(io,"TSCHEVIE_TWISTINGS_SOURCE "*hc_a_json(Dict("revision"=>revision,
    "schema"=>"chevie-twistings-v1","sourceFiles"=>files)));flush(io)
  pair=rootdatum(:sl,2)*rootdatum(:sl,2)
  exchanged=spets(pair,[0 1;1 0])
  specs=[
    ("GL4-tori",rootdatum(:gl,4),Int[]),
    ("U4-tori",rootdatum(:u,4),Int[]),
    ("GL4-A1",rootdatum(:gl,4),[1]),
    ("GL4-A1-pair",rootdatum(:gl,4),[1,3]),
    ("SL4-A1-pair",rootdatum(:sl,4),[1,3]),
    ("SL4mod2-A1-pair",rootdatum(:slmod,4,2),[1,3]),
    ("GL6-A2-pair",rootdatum(:gl,6),[1,2,4,5]),
    ("U6-A2-pair",rootdatum(:u,6),[1,2,4,5]),
    ("U4-transported-A1",rootdatum(:u,4),[1]),
    ("U4-transported-A2",rootdatum(:u,4),[1,2]),
    ("B2-short-A1",coxgroup(:B,2),[1]),
    ("B2-long-A1",coxgroup(:B,2),[2]),
    ("B2-nonparabolic-pair",coxgroup(:B,2),[2,4]),
    ("D4-root",coxgroup(:D,4),[3]),
    ("3D4-root",rootdatum("3D4"),[3]),
    ("3D4-no-A3-form",rootdatum("3D4"),[1,2,3]),
    ("exchanged-SL2-tori",exchanged,Int[]),
    ("exchanged-SL2-full",exchanged,[1,2]),
    ("F4-D4",coxgroup(:F,4),[1,2,9,16]),
    ("E6-D4",coxgroup(:E,6),collect(2:5)),
    ("2E6-D4",rootdatum("2E6"),collect(2:5)),
  ]
  for (name,W,I) in specs
    println(io,"TSCHEVIE_TWISTINGS "*hc_a_json(twistings_record(name,W,I)));flush(io)
  end
end

if !isdefined(Main,:twistings_definitions_only) || !twistings_definitions_only
  twistings_export()
end
