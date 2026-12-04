# Exact unitary conventions from MIT Chevie.jl Ucl.jl and weyl2a.jl.
# Frank Luebeck & Jean Michel (C) 1992--2001.
# Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
using LinearAlgebra: I
metadata_definitions_only=true
include(joinpath(@__DIR__,"classical-class-metadata.jl"))
metadata_definitions_only=false
include(joinpath(@__DIR__,"canonical.jl"))

# Reduce into the declared power basis modulo Phi_N, independently of Cyc's
# sparse internal basis. The case's N contains every coefficient conductor.
const unitary_moduli=Dict{Int,Vector{Rational{BigInt}}}()
function unitary_coordinates(x,N)
  phi=get!(unitary_moduli,N) do
    coefficients(prod((Pol([-E(N,k),1]) for k in 1:N if gcd(k,N)==1))) .|> x->convert(Rational{BigInt},x)
  end
  z=Cyc(x);c=conductor(z)
  N%c==0 || error("Coefficient conductor does not divide the declared basis")
  a=zeros(Rational{BigInt},N)
  for (k,v) in pairs(z) a[mod(k*div(N,c),N)+1]+=v end
  for i in length(a):-1:length(phi)
    for j in 1:length(phi)-1 a[i-length(phi)+j]-=a[i]*phi[j] end
  end
  fixture_fraction.(a[1:length(phi)-1])
end
function unitary_polynomial(x,N)
  p=Pol(x)
  [Any[i-1+valuation(p),unitary_coordinates(c,N)] for (i,c) in enumerate(coefficients(p)) if !iszero(c)]
end
function unitary_group(family,n,quotient)
  if family==:sumod
    g=rootdatum(:slmod,n,quotient)
    return spets(g,-Matrix{Int}(I,Chevie.rank(g),Chevie.rank(g)))
  end
  rootdatum(family,n)
end
function unitary_record(family,n,Q,quotient=1;W=unitary_group(family,n,quotient),reuse_icc=false)
  p=first(first(factor(Q)))
  G=W isa Spets ? Group(W) : W
  uc=UnipotentClasses(W,p;q=Q);v=Mvp(:v)
  kwargs=NamedTuple()
  if reuse_icc
    kwargs=(icc=[ICCTable(uc,i) for i in eachindex(uc.springerseries)],)
  end
  g=GreenTable(uc;q=v^2,classes=true,kwargs...);u=UnipotentValues(uc;q=v^2,classes=true,kwargs...)
  gl=GreenTable(uc;q=v^2,classes=false,kwargs...);ul=UnipotentValues(uc;q=v^2,classes=false,kwargs...)
  N=n
  poly(x)=unitary_polynomial(x,N)
  classes=map(uc.classes) do c
    Dict("partition"=>c.parameter,"name"=>c.name,"dimBu"=>c.dimBu,
      "effectiveComponentOrder"=>Int(order(c.Au)),"componentClassNames"=>classnames(c.Au),
      "componentCharacterNames"=>charnames(c.Au),
      "componentCharacters"=>map(x->unitary_coordinates(x,N),CharTable(c.Au).irr))
  end
  column_names=[uc.classes[c].name*(order(uc.classes[c].Au)==1 ? "" : "("*classnames(uc.classes[c].Au)[a]*")") for (c,a) in g.classes]
  local_names=[uc.classes[c].name*"^("*charnames(uc.classes[c].Au)[a]*")" for (c,a) in gl.locsys]
  series=map(enumerate(uc.springerseries)) do (i,s)
    R=s[:relgroup];r=semisimplerank(R)
    params=r==0 ? [Int[]] : [Int.(only(x)) for x in classinfo(R).classparams]
    Dict("centralCharacter"=>only(meta_phase.(s[:Z])),"order"=>get(s,:typeAOrder,1),
      "relativeRank"=>r,"relativeTwisted"=>Int(R isa Spets && !isone(R.phi)),
      "levi"=>s[:levi].-1,"hc"=>get(s,:hc,i==1 ? 1 : 0),
      "localSystems"=>[x.-1 for x in s[:locsys]],"rowPartitions"=>params,
      "sourceRowNames"=>classnames(R))
  end
  names=reduce(vcat,map(enumerate(series)) do (i,s)
    phase=s["centralCharacter"]
    map(s["rowPartitions"]) do part
      label=isempty(part) ? "cuspidal" : join(part)
      i==1 ? label : "order"*string(phase["order"])*"^"*string(phase["exponent"])*":"*label
    end
  end)
  for (symbolic,direct) in [(g,GreenTable(uc;q=Q,classes=true,kwargs...)),(u,UnipotentValues(uc;q=Q,classes=true,kwargs...)),
      (gl,GreenTable(uc;q=Q,classes=false,kwargs...)),(ul,UnipotentValues(uc;q=Q,classes=false,kwargs...))]
    map(symbolic.scalar,direct.scalar) do x,y
      Pol(x)(root(big(Q)))==y || error("Symbolic and direct exact unitary values disagree")
    end
  end
  Dict("family"=>string(family),"dimension"=>n,"quotient"=>quotient,"characteristic"=>Int(p),
    "fieldBranch"=>Q,"cyclotomicOrder"=>N,"cyclotomicModulus"=>fixture_fraction.(unitary_moduli[N]),
    "simpleRoots"=>simpleroots(G),"simpleCoroots"=>simplecoroots(G),
    "F"=>W isa Spets ? Int.(W.F) : Matrix{Int}(I,Chevie.rank(G),Chevie.rank(G)),
    "geometricClasses"=>classes,"springerSeries"=>series,
    "rationalClasses"=>[x.-1 for x in g.classes],"columnNames"=>column_names,
    "localSystems"=>[x.-1 for x in gl.locsys],"localSystemNames"=>local_names,
    "greenRowNames"=>names,"greenPartitions"=>reduce(vcat,getindex.(series,"rowPartitions")),
    "unipotentRowNames"=>charnames(UnipotentCharacters(W)),
    "green"=>poly.(g.scalar),"unipotent"=>poly.(u.scalar),
    "localGreen"=>poly.(gl.scalar),"localUnipotent"=>poly.(ul.scalar),"classSizes"=>poly.(g.cardClass))
end
function unitary_values_export(io=stdout)
println(io,"TSCHEVIE_UNITARY_SOURCE {\"revision\":\""*metadata_revision*"\",\"schema\":\"chevie-unitary-values-v1\"}");flush(io)
for (n,fields) in [(2,[2,3]),(3,[2,3,4,5]),(4,[2,3,4,5]),(5,[4,9]),(6,[2,3,4,5]),(8,[3,7]),(10,[9])],family in [:u,:su,:psu],Q in fields
  println(io,"TSCHEVIE_UNITARY "*meta_json(unitary_record(family,n,Q)));flush(io)
end
println(io,"TSCHEVIE_UNITARY "*meta_json(unitary_record(:u,10,3)));flush(io)
for quotient in [2,3],Q in [2,3,4,5]
  println(io,"TSCHEVIE_UNITARY "*meta_json(unitary_record(:sumod,6,Q,quotient)));flush(io)
end
for Q in [3,7]
  println(io,"TSCHEVIE_UNITARY "*meta_json(unitary_record(:sumod,8,Q,2)));flush(io)
end
end
if !isdefined(Main,:unitary_values_definitions_only) || !unitary_values_definitions_only
  unitary_values_export()
end
