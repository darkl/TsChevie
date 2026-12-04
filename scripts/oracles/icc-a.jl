# Exact type-A ICC data from MIT Chevie.jl Ucl.jl and tbl/weyla.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
unitary_characters_definitions_only=true
include(joinpath(@__DIR__,"unipotent-characters-unitary.jl"))

function icc_a_cases()
  cases=[("gl",[4],0),("pgl",[4],0)]
  append!(cases,[(family,[n],0) for n in [2,3,5,6,8,9] for family in ["gl","pgl"]])
  append!(cases,[(family,[4],p) for p in [2,3] for family in ["gl","pgl"]])
  append!(cases,[("tgl",[4,3],0),("tgl",[5,2],0),("slmod",[4,1],0),
    ("gl-torus",[4,1],0),("pgl-torus",[4,2],0),
    ("pgl-torus-inverse",[4,2],0),("pgl-torus-inverse",[2,1],0),("gl-shear",[4],0),
    ("gl",[1],0),("torus",[0],0),("torus",[2],0),("torus-inverse",[2],0)])
  cases
end

function icc_a_group(family,args)
  if family in ["torus","torus-inverse"]
    G=torus(only(args))
    if family=="torus-inverse"
      return spets(G,-Matrix{Int}(I,rank(G),rank(G)))
    end
    return G
  elseif family in ["gl-torus","pgl-torus","pgl-torus-inverse"]
    base=:pgl
    if family=="gl-torus"
      base=:gl
    end
    G=rootdatum(base,args[1]);padding=zeros(Int,semisimplerank(G),args[2])
    H=rootdatum(hcat(simpleroots(G),padding),hcat(simplecoroots(G),padding))
    if family=="pgl-torus-inverse"
      F=Matrix{Int}(I,rank(H),rank(H))
      for i in rank(G)+1:rank(H)
        F[i,i]=-1
      end
      return spets(H,F)
    end
    return H
  elseif family=="gl-shear"
    G=rootdatum(:gl,only(args));U=Matrix{Int}(I,rank(G),rank(G));V=copy(U)
    U[1,2]=1;V[1,2]=-1
    return rootdatum(simpleroots(G)*U,simplecoroots(G)*transpose(V))
  end
  rootdatum(Symbol(family),args...)
end

# Independent Weyl-character sum, with the determinant character selecting
# the same fake-degree normalization as Ucl.jl. This includes q^N.
function icc_a_omega(W,t,q)
  R=t.relgroup;G=R
  if R isa Spets
    G=Group(R)
  end
  irr=CharTable(R).irr;f=fakedegrees(R,q);sizes=classinfo(R).classes
  determinant=charinfo(R).positionDet
  traces=[sum(f[k]*BigInt(irr[k,c]) for k in eachindex(f)) for c in axes(irr,2)]
  [q^(nref(W)-t.dimBu[i]-t.dimBu[j])*
    sum(traces[c]*(BigInt(sizes[c])*BigInt(irr[i,c])*BigInt(irr[j,c])*BigInt(irr[determinant,c]))
      for c in axes(irr,2))/BigInt(order(G)) for i in eachindex(f),j in eachindex(f)]
end

function icc_a_frobenius(W,G)
  if W isa Spets
    return Int.(W.F)
  end
  Matrix{Int}(I,rank(G),rank(G))
end

function icc_a_record(family,args,p)
  W=icc_a_group(family,args);G=W
  if W isa Spets
    G=Group(W)
  end
  uc=UnipotentClasses(W,p);q=Pol([big(0),big(1)]);t=ICCTable(uc,1;q)
  all(c->order(c.Au)==1,uc.classes) || error("Expected connected-center components")
  omega=icc_a_omega(G,t,q)
  transpose(t.scalar)*t.L*t.scalar==omega || error("ICC orientation or pairing normalization differs")
  R=t.relgroup
  if R isa Spets
    R=Group(R)
  end
  classes=[Dict("partition"=>Int.(c.parameter),"name"=>c.name,
    "dimension"=>2*(nref(G)-c.dimBu),"dimBu"=>c.dimBu,"componentGroupOrder"=>Int(order(c.Au))) for c in uc.classes]
  fields=[2,3,5,9]
  if p==2
    fields=[2,4]
  elseif p==3
    fields=[3,9]
  end
  numeric=map(fields) do Q
    Dict("fieldSize"=>Q,"scalar"=>[string(BigInt(x(big(Q)))) for x in t.scalar],
      "L"=>[string(BigInt(x(big(Q)))) for x in t.L],
      "omega"=>[string(BigInt(x(big(Q)))) for x in omega])
  end
  Dict("family"=>family,"parameters"=>args,"characteristic"=>p,"series"=>0,
    "rootRank"=>rank(G),"simpleRoots"=>Int.(simpleroots(G)),"simpleCoroots"=>Int.(simplecoroots(G)),
    "F"=>icc_a_frobenius(W,G),
    "geometricClasses"=>classes,"classPartitions"=>[c["partition"] for c in classes],
    "relativeRank"=>semisimplerank(R),"relativeCartan"=>Int.(cartan(R)),
    "levi"=>Int.(uc.springerseries[1][:levi]).-1,
    "localSystems"=>[Int.(x).-1 for x in t.locsys],"dimBu"=>Int.(t.dimBu),
    "blocks"=>[Int.(x).-1 for x in t.blocks],
    "rowNames"=>[uc.classes[x[1]].name for x in t.locsys],"columnNames"=>charnames(t.relgroup),
    "scalar"=>fixture_polynomial.(t.scalar),"L"=>fixture_polynomial.(t.L),
    "omega"=>fixture_polynomial.(omega),"specializations"=>numeric)
end

function icc_a_export(io=stdout)
  println(io,"TSCHEVIE_ICC_A_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-icc-a-v1")));flush(io)
  for (family,args,p) in icc_a_cases()
    println(io,"TSCHEVIE_ICC_A "*meta_json(icc_a_record(family,args,p)));flush(io)
    GC.gc()
  end
end
if !isdefined(Main,:icc_a_definitions_only) || !icc_a_definitions_only
  icc_a_export()
end
