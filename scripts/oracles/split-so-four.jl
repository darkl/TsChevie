# Coupled SO4 unipotent data from MIT Chevie.jl Ucl.jl and Uch.jl.
# Jean Michel, Goetz Pfeiffer, Frank Luebeck and The Chevie Team (1994-2012).
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
products_definitions_only=true
include(joinpath(@__DIR__,"products.jl"))

function so4_group(variant)
  G=rootdatum(:so,4)
  if variant=="so" return G
  elseif variant=="identity" return spets(G)
  elseif variant=="reordered"
    return rootdatum(simpleroots(G)[[2,1],:],simplecoroots(G)[[2,1],:])
  elseif variant=="shear"
    U=[1 1;0 1];V=[1 -1;0 1]
    return rootdatum(simpleroots(G)*U,simplecoroots(G)*transpose(V))
  elseif variant in ["torus","torus-inverse","torus-shear"]
    G=rootdatum(hcat(simpleroots(G),zeros(Int,2,1)),hcat(simplecoroots(G),zeros(Int,2,1)))
    if variant=="torus" return G end
    F=diagm([1,1,-1])
    if variant=="torus-shear"
      U=Matrix{Int}(I,3,3);V=copy(U);U[1,3]=1;V[1,3]=-1
      G=rootdatum(simpleroots(G)*U,simplecoroots(G)*transpose(V));F=V*F*U
    end
    return spets(G,F)
  end
  error("Unknown fixed SO4 input")
end

function so4_field_rank(A,p)
  B=mod.(copy(A),p);r=0
  for j in axes(B,2)
    pivot=findfirst(i->B[i,j]!=0,r+1:size(B,1))
    if pivot===nothing continue end
    pivot+=r;r+=1
    B[r,:],B[pivot,:]=copy(B[pivot,:]),copy(B[r,:])
    B[r,:]=mod.(B[r,:]*invmod(B[r,j],p),p)
    for i in axes(B,1)
      if i!=r B[i,:]=mod.(B[i,:]-B[i,j]*B[r,:],p) end
    end
  end
  r
end

# Jordan blocks of the natural four-dimensional SO4 module, computed from
# the two A1 unipotent matrices. Exact finite-field ranks distinguish p=2.
function so4_jordan(parameters,p)
  function jordan(parts)
    J=Matrix{Int}(I,sum(parts),sum(parts));offset=0
    for n in parts
      for j in 1:n-1 J[offset+j,offset+j+1]=1 end
      offset+=n
    end
    J
  end
  N=kron(jordan(parameters[1]),jordan(parameters[2]))-Matrix{Int}(I,4,4)
  prime=p==0 ? 5 : p
  ranks=[so4_field_rank(N^i,prime) for i in 0:5]
  vcat([fill(i,ranks[i]-2*ranks[i+1]+ranks[i+2]) for i in 4:-1:1]...)
end

function so4_covers(relations)
  n=length(relations);reachable=[Set(r) for r in relations]
  for k in 1:n,i in 1:n
    if k-1 in reachable[i] union!(reachable[i],reachable[k]) end
  end
  [sort([j for j in reachable[i] if !any(k->k!=j && j in reachable[k+1],reachable[i])]) for i in 1:n]
end

function so4_record(W,p,Q)
  v=Mvp(:v);record=product_factor_record(W,p,Q,v)
  uc=UnipotentClasses(W,p;q=Q)
  for (i,c) in enumerate(uc.classes)
    parameters=[Int.(part) for part in c.parameter]
    record["classes"][i]["rootPartitions"]=parameters
    record["classes"][i]["partition"]=so4_jordan(parameters,p)
  end
  record["closureRelations"]=record["closure"]
  record["closure"]=so4_covers(record["closure"])
  record["coset"]=W isa Spets
  record["columnNames"]=[uc.classes[c+1].name*(order(uc.classes[c+1].Au)==1 ? "" : "("*classnames(uc.classes[c+1].Au)[a+1]*")") for (c,a) in record["rationalClasses"]]
  for (i,s) in enumerate(uc.springerseries)
    R=s[:relgroup];row=record["series"][i];dimensions=row["icc"]["dimBu"]
    row["defect"]=get(s,:defect,0)
    row["characterNames"]=charnames(R)
    row["icc"]["blocks"]=[[j-1 for j in eachindex(dimensions) if dimensions[j]==d] for d in sort(unique(dimensions);rev=true)]
    row["icc"]["rowNames"]=[uc.classes[c].name*(all(isone,CharTable(uc.classes[c].Au).irr[a,:]) ? "" : "^("*charnames(uc.classes[c].Au)[a]*")") for (c,a) in s[:locsys]]
    row["icc"]["columnNames"]=charnames(R)
  end
  record
end

function split_so_four_export(io=stdout)
  directory=dirname(pathof(Chevie))
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(directory,p))))) for p in ["Ucl.jl","Uch.jl","Families.jl"]]
  digest=bytes2hex(sha256(read(joinpath(@__DIR__,"patches","chevie-jl-exact-x-table.patch"))))
  digest=="c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678" || error("Overlay differs")
  println(io,"TSCHEVIE_SO4_SOURCE "*meta_json(Dict("revision"=>metadata_revision,"schema"=>"chevie-split-so-four-v1","sourceFiles"=>files,"sourceOverlay"=>Dict("path"=>"scripts/oracles/patches/chevie-jl-exact-x-table.patch","sha256"=>digest))));flush(io)
  specs=[(variant,p,p==0 ? 3 : p) for variant in ["so","identity","reordered","shear","torus","torus-inverse","torus-shear"] for p in [0,2,3]]
  append!(specs,[("so",5,5),("so",2,4),("so",3,9)])
  for (variant,p,Q) in specs
    W=so4_group(variant);record=Dict("variant"=>variant,"characteristic"=>p,"fieldSize"=>Q,"data"=>so4_record(W,p,Q))
    println(io,"TSCHEVIE_SO4 "*meta_json(record));flush(io)
  end
  for family in [:pso,:spin],p in [0,2]
    Q=p==0 ? 3 : 2;record=Dict("family"=>string(family),"characteristic"=>p,"fieldSize"=>Q,"data"=>so4_record(rootdatum(family,4),p,Q))
    println(io,"TSCHEVIE_SO4_CONTROL "*meta_json(record));flush(io)
  end
end
if !isdefined(Main,:split_so_four_definitions_only) || !split_so_four_definitions_only
  split_so_four_export()
end
