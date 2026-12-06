# Exact GSpin and CHEVIE gpin Levi maps from MIT Chevie.jl.
# Jean Michel & Goetz Pfeiffer (C) 1994-2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
# Explicit generation only; routine tests use committed exact coefficients.
# Standard GSpin: Asgari–Shahidi, Generic transfer for general spin groups,
# Proposition 2.1. The independent Clifford basis is transported integrally
# to the public fork-first frame; no CSO dual constructor is used here.
td_lusztig_definitions_only=true
include(joinpath(@__DIR__,"lusztig-twisted-d.jl"))
product_levi_definitions_only=true
include(joinpath(@__DIR__,"product-levi.jl"))

function gspin_levi_standard(n;twisted=false,invert=false)
  r=div(n,2);R=zeros(Int,r,r+1);S=copy(R)
  R[1,r:r+1].=1;S[1,r:r+1].=1;S[1,1]=-1
  for i in 2:r
    j=r+2-i
    R[i,j]=S[i,j]=1;R[i,j+1]=S[i,j+1]=-1
  end
  # x0 -> -y0, xi -> -y_(r+1-i); U = U^-1 = U^T.
  U=zeros(Int,r+1,r+1);U[1,1]=-1
  for i in 1:r U[i+1,r+2-i]=-1 end
  F=Matrix{Int}(LinearAlgebra.I,r+1,r+1)
  if twisted
    # Exchange the fork roots while fixing 2x0 + sum(xi).
    F[1,r+1]=1;F[r+1,r+1]=-1
  end
  if invert
    tau=Matrix{Int}(LinearAlgebra.I,r+1,r+1);tau[1,:].=-1
    F=F*tau
  end
  G=rootdatum(R*U,S*U)
  W=twisted || invert ? spets(G,U*F*U) : G
  W,Dict("roots"=>R,"coroots"=>S,"F"=>F,"transport"=>U)
end

function gspin_levi_record(family,n,I,word,kind;invert=false)
  standard=startswith(family,"gspin")
  twisted=endswith(family,"-")
  if standard
    W,basis=gspin_levi_standard(n;twisted=twisted,invert=invert)
    quotient=twisted ? rootdatum("so-",n) : rootdatum(:so,n)
  else
    W=rootdatum(Symbol(family),n);basis=nothing
    quotient=twisted ? rootdatum("pso-",n) : rootdatum(:pso,n)
  end
  record=product_levi_map(W,I,word,kind)
  control=product_levi_map(quotient,I,word,kind)
  G=product_levi_base(W);L=subspets(W,sort(I),G(word...));q=Pol([big(0),big(1)])
  Q=product_levi_base(quotient);M=subspets(quotient,sort(I),Q(word...))
  source=triality_hc_catalog(L,q);target=triality_hc_catalog(W,q)
  controlSource=triality_hc_catalog(M,q);controlTarget=triality_hc_catalog(quotient,q)
  source==controlSource || error("Central-quotient source labels/metadata differ")
  target==controlTarget || error("Central-quotient target labels/metadata differ")
  record["verifiedInduction"]==control["verifiedInduction"] || error("Central-quotient exact induction differs")
  record["restriction"]==control["restriction"] || error("Central-quotient exact restriction differs")
  record["degreeIndex"]==control["degreeIndex"] || error("Central-quotient degree index differs")
  merge(record,Dict("family"=>family,"dimension"=>n,"kind"=>kind,"invertCenter"=>invert,
    "cliffordBasis"=>basis,"quotientFamily"=>twisted ? (standard ? "so-" : "pso-") : (standard ? "so" : "pso"),
    "sourceCharacters"=>source,"targetCharacters"=>target,
    "quotientRank"=>rank(Q),"quotientRoots"=>Int.(simpleroots(Q)),"quotientCoroots"=>Int.(simplecoroots(Q)),
    "quotientCoset"=>control["coset"],"quotientLeviFrobenius"=>control["leviFrobenius"],
    "quotientF"=>quotient isa Spets ? Int.(quotient.F) : Matrix{Int}(LinearAlgebra.I,rank(Q),rank(Q))))
end

function gspin_levi_export(io=stdout;probe=false)
  dir=dirname(pathof(Chevie));revision=readchomp(`git -C $(dirname(dir)) rev-parse HEAD`)
  revision=="a0a6890387c924be4e12cf6857c9ede87456be10" || error("Reference pin differs")
  available=true
  try rootdatum(:gspin,8) catch; available=false end
  available && error("Review the newly available native standard-GSpin oracle")
  paths=["Rootdata.jl","Lusztig.jl","Uch.jl","Cosets.jl","tbl/weyld.jl","tbl/weyl2d.jl","tbl/weylbc.jl","Symbols.jl"]
  files=[Dict("path"=>"src/"*p,"sha256"=>bytes2hex(sha256(read(joinpath(dir,p))))) for p in paths]
  println(io,"TSCHEVIE_GSPIN_LEVI_SOURCE "*hc_a_json(Dict("revision"=>revision,"schema"=>"chevie-gspin-levi-v1","nativeGSpinConstructor"=>available,"sourceFiles"=>files)));flush(io)
  specs=[
    (8,[1,3,4],Int[],"harishChandra"),
    (8,[2,3,4],Int[],"harishChandra"),
    (10,[1,2,3,4],Int[],"harishChandra"),
    (12,[1,2,3,4,6],Int[],"harishChandra"),
    (8,Int[],[4,3,2],"lusztig"),
    (8,[1,3,4],[2,3,1,4,3,2],"lusztig"),
    (12,[1,2,3,4],[6,5,4,3,1,2,3,4,5],"lusztig"),
    (12,[1,2,3,4,6],[5,4,3,2,1,3,4,5,6,5,4,3,1,2,3,4,5],"lusztig")]
  if probe specs=specs[1:1] end
  for family in ["gspin","gpin"]
    for (n,I,word,kind) in specs
      println(io,"TSCHEVIE_GSPIN_LEVI "*hc_a_json(gspin_levi_record(family,n,I,word,kind)));flush(io);GC.gc()
    end
  end
  if !probe
    for family in ["gspin-","gpin-"]
      for (n,I,word,kind) in [
        (8,Int[],Int[],"harishChandra"),(8,[1,2],Int[],"harishChandra"),
        (8,[3],Int[],"harishChandra"),(12,[1,2,3,4,6],Int[],"harishChandra"),
        (8,Int[],[2,3,4],"lusztig"),(8,[1,2],[3,1,2,3],"lusztig"),
        (8,[3],[1,2,3,2,1,3,4,3,1,2,3,4],"lusztig"),
        (12,[1,2,3,4],[6,5,4,3,1,2,3,4,5],"lusztig")]
        println(io,"TSCHEVIE_GSPIN_LEVI "*hc_a_json(gspin_levi_record(family,n,I,word,kind)));flush(io);GC.gc()
      end
    end
    for (n,I,word,kind) in [(9,[1,2,4],Int[],"harishChandra"),(7,[1,2],[3,2,1,2,3],"lusztig"),(9,[2,4],[3,2,1,4,3,2,1],"lusztig")]
      println(io,"TSCHEVIE_GSPIN_LEVI "*hc_a_json(gspin_levi_record("gpin",n,I,word,kind)));flush(io);GC.gc()
    end
    for family in ["gspin","gspin-"],kind in ["harishChandra","lusztig"]
      word=kind=="harishChandra" ? Int[] : [2,3,4]
      println(io,"TSCHEVIE_GSPIN_LEVI "*hc_a_json(gspin_levi_record(family,8,Int[],word,kind;invert=true)));flush(io);GC.gc()
    end
  end
end
if !isdefined(Main,:gspin_levi_definitions_only) || !gspin_levi_definitions_only gspin_levi_export() end
