# Exact rational descent from MIT Chevie.jl semisimple centralizers and cosets.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Component twisted classes use b^-1*a*F(b), with F supplied by native Frobenius.
# Explicit export only; ordinary tests read committed exact matrices and coefficients.
using Chevie, SHA
semisimple_definitions_only=true
include(joinpath(@__DIR__,"semisimple-elements.jl"))

function rational_ss_record(name,ambient,coordinates,q,transport)
  WF=ambient isa Chevie.Spets ? ambient : spets(ambient)
  W=Group(WF);s=ss(W,coordinates);w=W(transport...)
  image=s^transpose(q*WF.F)
  image^w==s || error("The supplied native transporter does not fix the orbit: "*name)
  C=centralizer(W,s);R=C.group
  CF=spets(R,reflrep(W,w)*WF.F)
  A=Group(C.phis);members=collect(elements(A))
  sort!(members;by=a->(length(word(W,a)),word(W,a)))
  matrices=ss_rows.(reflrep.(Ref(W),members))
  F=Frobenius(CF)
  images=[findfirst(==(F(a)),members) for a in members]
  all(!isnothing,images) || error("Native Frobenius left the component complement")
  seen=Set{typeof(first(members))}();classes=Any[]
  v=Mvp(:q)*big(1)
  for a in members
    if a in seen continue end
    # The reference closes each twisted class directly with the native group
    # action; the implementation uses the abelian coboundary quotient instead.
    orbit=unique([inv(b)*a*F(b) for b in members])
    sort!(orbit;by=b->(length(word(W,b)),word(W,b)))
    union!(seen,orbit);representative=first(orbit)
    fixed=count(b->inv(b)*representative*F(b)==representative,members)
    RF=spets(R,reflrep(W,representative)*CF.F)
    polynomial=generic_order(RF,v)
    order=generic_order(RF,big(q))
    push!(classes,Dict("labelWord"=>word(W,representative).-1,
      "representative"=>ss_rows(reflrep(W,representative)),
      "members"=>[ss_rows(reflrep(W,b)) for b in orbit],
      "connectedFrobenius"=>ss_rows(RF.F),"componentCentralizerOrder"=>string(fixed),
      "connectedOrderPolynomial"=>fixture_polynomial(polynomial),
      "centralizerOrderPolynomial"=>fixture_polynomial(fixed*polynomial),
      "connectedOrder"=>fixture_fraction(order),"centralizerOrder"=>fixture_fraction(fixed*order)))
  end
  Dict("name"=>name,"rank"=>rank(W),"simpleRoots"=>ss_rows(simpleroots(W)),
    "simpleCoroots"=>ss_rows(simplecoroots(W)),"ambientFrobenius"=>ss_rows(WF.F),
    "coordinates"=>ss_coordinates(s),"fieldSize"=>q,"frobeniusImage"=>ss_coordinates(image),
    "transporterWord"=>transport.-1,"transportedFrobenius"=>ss_rows(reflrep(W,w)*WF.F),
    "simpleRootIndices"=>inclusion(R,W,1:ngens(R)).-1,
    "connectedSimpleRoots"=>ss_rows(simpleroots(R)),"connectedSimpleCoroots"=>ss_rows(simplecoroots(R)),
    "connectedFrobenius"=>ss_rows(CF.F),
    "componentActions"=>[Dict("matrix"=>matrices[i],"image"=>matrices[images[i]]) for i in eachindex(members)],
    "classes"=>classes)
end

function semisimple_rational_export(io=stdout)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  paths=["Semisimple.jl","Rootdata.jl","Cosets.jl","PermRoot.jl","Weyl.jl","CoxGroups.jl"]
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in paths]
  println(io,"TSCHEVIE_RATIONAL_SS_SOURCE "*hecke_json(Dict("revision"=>revision,
    "schema"=>"chevie-semisimple-rational-v1","sourceFiles"=>files)));flush(io)
  d4=coxgroup(:D,4);triality=spets(d4,Perm(1,2,4));psu=rootdatum(:psu,3)
  specs=[
    ("PGL3-F4",coxgroup(:A,2),[1//3,1//3],4,Int[]),
    ("PGL3-F2",coxgroup(:A,2),[1//3,1//3],2,[1]),
    ("PGL4-F3",coxgroup(:A,3),[0//1,1//2,0//1],3,Int[]),
    ("PSU3-F2",psu,[1//3,1//3],2,[1]),
    ("PSU3-F4",psu,[1//3,1//3],4,Int[]),
    ("GL3-F2",rootdatum(:gl,3),[0//1,1//3,2//3],2,[2]),
    ("SL3-F2",rootdatum(:sl,3),[1//3,1//3],2,[1,2,1]),
    ("SO4-F3",rootdatum(:so,4),[0//1,1//2],3,Int[]),
    ("Spin4-F3",rootdatum(:spin,4),[1//4,1//4],3,[1,2]),
    ("PSO4-F3",rootdatum(:pso,4),[1//2,1//2],3,Int[]),
    ("D4-F3",d4,[1//4,1//4,0//1,1//4],3,word(d4,longest(d4))),
    ("3D4-F5",triality,[1//4,1//4,0//1,1//4],5,Int[]),
    ("3D4-inverse-F5",spets(d4,triality.F^2),[1//4,1//4,0//1,1//4],5,Int[]),
    ("torus2-F3",torus(2),[1//2,0//1],3,Int[]),
    ("torus2-swapped-F3",spets(torus(2),[0 1;1 0]),[1//4,3//4],3,Int[]),
    ("PGL3-identity-F4",coxgroup(:A,2),[0//1,0//1],4,Int[]),
    ("PSU3-identity-F2",psu,[0//1,0//1],2,Int[]),
    ("3D4-identity-F2",triality,fill(0//1,4),2,Int[]),
    ("Sp4-identity-F3",rootdatum(:sp,4),[0//1,0//1],3,Int[]),
    ("G2-pseudolevi-F2",coxgroup(:G,2),[0//1,1//3],2,word(coxgroup(:G,2),longest(coxgroup(:G,2)))),
  ]
  for (name,WF,coordinates,q,word) in specs
    println(io,"TSCHEVIE_RATIONAL_SS "*hecke_json(rational_ss_record(name,WF,coordinates,q,word)));flush(io)
  end
end
if !isdefined(Main,:semisimple_rational_definitions_only)||!semisimple_rational_definitions_only
  semisimple_rational_export()
end
