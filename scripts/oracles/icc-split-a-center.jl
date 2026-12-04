# Exact split-A ICC series from MIT Chevie.jl Ucl.jl and tbl/weyla.jl.
# Frank Luebeck & Jean Michel (C) 1992--2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
icc_a_definitions_only=true
include(joinpath(@__DIR__,"icc-a.jl"))

function icc_center_cases()
  cases=[("sl",[3],0,"all"),("slmod",[4,2],0,"all"),
    ("sl",[3],3,"all"),("slmod",[4,2],2,"all")]
  for n in [2,3,4,6,8],p in [0,2,3]
    c=("sl",[n],p,"all")
    if !(c in cases)
      push!(cases,c)
    end
  end
  append!(cases,[("sl",[5],0,"all"),("sl",[5],5,"all"),
    ("sl",[9],0,"all"),("sl",[9],3,"all")])
  append!(cases,[("slmod",args,p,"all") for args in [[6,2],[6,3],[8,2],[8,4],[9,3]] for p in [0,2,3]])
  append!(cases,[("sl",[10],0,"nonprincipal"),("sl",[12],0,"nonprincipal"),
    ("slmod",[12,3],0,"nonprincipal"),("slmod",[12,4],0,"nonprincipal"),("slmod",[12,6],0,"nonprincipal"),
    ("gl",[4],0,"all"),("pgl",[4],0,"all"),
    ("sl-torus",[3,1],0,"all"),("slmod-torus",[4,2,1],3,"all"),
    ("sl-torus-inverse",[4,1],3,"all"),("sl-shear",[6],3,"all"),
    ("slmod-shear",[6,3],2,"all"),("sl-roots-reordered",[4],3,"all"),
    ("sl-roots-reordered",[6],0,"all")])
  cases
end

function icc_center_group(family,args)
  if family in ["sl-torus","slmod-torus","sl-torus-inverse"]
    if family=="slmod-torus"
      G=rootdatum(:slmod,args[1:2]...);extra=args[3]
    else
      G=rootdatum(:sl,args[1]);extra=args[2]
    end
    padding=zeros(Int,semisimplerank(G),extra)
    H=rootdatum(hcat(simpleroots(G),padding),hcat(simplecoroots(G),padding))
    if family=="sl-torus-inverse"
      F=Matrix{Int}(I,rank(H),rank(H))
      for i in rank(G)+1:rank(H)
        F[i,i]=-1
      end
      return spets(H,F)
    end
    return H
  elseif family in ["sl-shear","slmod-shear"]
    if family=="slmod-shear"
      G=rootdatum(:slmod,args...)
    else
      G=rootdatum(:sl,args...)
    end
    U=Matrix{Int}(I,rank(G),rank(G));V=copy(U);U[1,2]=1;V[1,2]=-1
    return rootdatum(simpleroots(G)*U,simplecoroots(G)*transpose(V))
  elseif family=="sl-roots-reordered"
    G=rootdatum(:sl,args...)
    if only(args)==4
      perm=[2,3,1]
    else
      perm=[3,1,5,2,4]
    end
    return rootdatum(simpleroots(G)[perm,:],simplecoroots(G)[perm,:])
  end
  rootdatum(Symbol(family),args...)
end

# Use rational BigInt weights even when the relative Weyl group is trivial;
# scalar Julia integer division would otherwise introduce BigFloat coefficients.
function icc_center_omega(W,t,q)
  R=t.relgroup;G=R
  if R isa Spets
    G=Group(R)
  end
  irr=CharTable(R).irr;f=fakedegrees(R,q);sizes=classinfo(R).classes
  determinant=charinfo(R).positionDet
  traces=[sum(f[k]*BigInt(irr[k,c]) for k in eachindex(f)) for c in axes(irr,2)]
  weight=big(1)//BigInt(order(G))
  [q^(nref(W)+semisimplerank(R)-semisimplerank(W)-t.dimBu[i]-t.dimBu[j])*
    sum(traces[c]*(BigInt(sizes[c])*BigInt(irr[i,c])*BigInt(irr[j,c])*BigInt(irr[determinant,c]))
      for c in axes(irr,2))*weight for i in eachindex(f),j in eachindex(f)]
end

function icc_center_assert_exact(matrix)
  for value in matrix
    if value isa Pol
      coeffs=coefficients(value)
    else
      coeffs=[value]
    end
    all(c->c isa Integer || c isa Rational,coeffs) || error("Nonexact ICC coefficient type")
  end
end

function icc_center_cartan(R)
  if R isa Spets
    return Int.(cartan(Group(R)))
  end
  Int.(cartan(R))
end

# Cache only literal Julia ICC matrices. The source algorithm depends on the
# ambient N/rank, relative character data and ordered support dimensions, not
# the central-character phase. Metadata always comes from the current input.
function icc_center_matrices!(cache,W,uc,i,q)
  s=uc.springerseries[i];R=s[:relgroup]
  b=Int.([uc.classes[c].dimBu for (c,a) in s[:locsys]])
  key=(nref(W),semisimplerank(W),Tuple(vec(icc_center_cartan(R))),Tuple(charnames(R)),Tuple(b))
  if haskey(cache,key)
    return cache[key]
  end
  t=ICCTable(uc,i;q)
  omega=icc_center_omega(W,t,q)
  for matrix in [t.scalar,t.L,omega]
    icc_center_assert_exact(matrix)
  end
  transpose(t.scalar)*t.L*t.scalar==omega || error("ICC pairing identity differs")
  result=(scalar=t.scalar,L=t.L,omega=omega,blocks=t.blocks)
  cache[key]=result
  result
end

function icc_center_series(W,uc,i,q,cache,p)
  s=uc.springerseries[i];R=s[:relgroup];data=icc_center_matrices!(cache,W,uc,i,q)
  d=s[:typeAOrder]
  fields=[Q for Q in [2,3,4,5,7,9,13,17,25,49] if (Q-1)%d==0 && (p==0 || first(first(factor(Q)))==p)]
  numeric=map(fields) do Q
    Dict("fieldSize"=>Q,"scalar"=>[string(BigInt(x(big(Q)))) for x in data.scalar],
      "L"=>[string(BigInt(x(big(Q)))) for x in data.L],
      "omega"=>[string(BigInt(x(big(Q)))) for x in data.omega])
  end
  Dict("series"=>i-1,"seriesCount"=>length(uc.springerseries),"centralCharacter"=>meta_phase.(s[:Z]),
    "centralCharacterOrder"=>d,"relativeRank"=>semisimplerank(R),"relativeCartan"=>icc_center_cartan(R),
    "levi"=>Int.(s[:levi]).-1,"localSystems"=>[Int.(x).-1 for x in s[:locsys]],
    "dimBu"=>Int.([uc.classes[c].dimBu for (c,a) in s[:locsys]]),
    "blocks"=>[Int.(x).-1 for x in data.blocks],
    "rowNames"=>[name(IOContext(stdout,:TeX=>false,:locsys=>a),uc.classes[c]) for (c,a) in s[:locsys]],
    "columnNames"=>charnames(R),"scalar"=>fixture_polynomial.(data.scalar),
    "L"=>fixture_polynomial.(data.L),"omega"=>fixture_polynomial.(data.omega),"specializations"=>numeric)
end

function icc_center_record(family,args,p,selection,cache)
  WF=icc_center_group(family,args);W=WF
  if WF isa Spets
    W=Group(WF)
  end
  uc=UnipotentClasses(WF,p);q=Pol([big(0),big(1)]);indices=collect(eachindex(uc.springerseries))
  if selection=="nonprincipal"
    indices=indices[2:end]
  end
  classes=[Dict("partition"=>Int.(c.parameter),"name"=>c.name,
    "dimension"=>2*(nref(W)-c.dimBu),"dimBu"=>c.dimBu,"componentGroupOrder"=>Int(order(c.Au))) for c in uc.classes]
  Dict("family"=>family,"parameters"=>args,"characteristic"=>p,"selection"=>selection,
    "rootRank"=>rank(W),"simpleRoots"=>Int.(simpleroots(W)),"simpleCoroots"=>Int.(simplecoroots(W)),
    "F"=>icc_a_frobenius(WF,W),"geometricClasses"=>classes,"classPartitions"=>[c["partition"] for c in classes],
    "componentCharacterNames"=>[charnames(c.Au) for c in uc.classes],
    "sourceCharacteristic"=>uc.p,"seriesCount"=>length(uc.springerseries),"series"=>[icc_center_series(W,uc,i,q,cache,p) for i in indices])
end

function icc_center_export(io=stdout)
  println(io,"TSCHEVIE_ICC_CENTER_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-icc-split-a-center-v1")));flush(io)
  cache=Dict()
  for (family,args,p,selection) in icc_center_cases()
    println(io,"TSCHEVIE_ICC_CENTER "*meta_json(icc_center_record(family,args,p,selection,cache)));flush(io)
    GC.gc()
  end
end
if !isdefined(Main,:icc_center_definitions_only) || !icc_center_definitions_only
  icc_center_export()
end
