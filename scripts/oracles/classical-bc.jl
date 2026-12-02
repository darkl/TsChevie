# Odd-characteristic split B/C, connected center, from rank-generic CHEVIE data.
using Chevie
bc_escape(s)=replace(replace(replace(string(s),"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")
bc_json(x::AbstractString)="\""*bc_escape(x)*"\""
bc_json(x::Integer)=string(x)
bc_json(x::AbstractVector)="["*join(bc_json.(x),",")*"]"
bc_json(x::AbstractMatrix)=bc_json([collect(row) for row in eachrow(x)])
bc_json(x::Dict)="{"*join([bc_json(string(k))*":"*bc_json(v) for (k,v) in x],",")*"}"
function bc_coeff(x)
  r=convert(Rational{BigInt},x)
  denominator(r)==1 ? string(numerator(r)) : string(numerator(r))*"/"*string(denominator(r))
end
bc_poly(x::Number)=Dict("coefficients"=>iszero(x) ? String[] : [bc_coeff(x)],"valuation"=>0)
bc_poly(x::Mvp)=bc_poly(Pol(x))
bc_poly(x::Pol)=iszero(x) ? bc_poly(0) : Dict("coefficients"=>bc_coeff.(coefficients(x)),"valuation"=>valuation(x))
bc_value(x::Mvp,q)=BigInt(scalar(x(q=BigInt(q))))
bc_value(x::Number,q)=BigInt(x)
function bc_cases(groups=[(:pso,5),(:psp,4),(:pso,7),(:psp,6),(:pso,9),(:psp,8),(:pso,11),(:psp,10),(:psp,12),(:csp,4),(:csp,6)]; prefix="TSCHEVIE_BC ", fields=[3,5,27,49])
  for (family,n) in groups
    W=rootdatum(family,n);uc=UnipotentClasses(W)
    g=GreenTable(uc;q=Mvp(:q),classes=true);u=UnipotentValues(uc;q=Mvp(:q),classes=true)
    common=Dict("family"=>string(family),"dimension"=>n,
      "classPartitions"=>[sort(c.parameter,rev=true) for c in uc.classes],
      "classNames"=>[c.name for c in uc.classes],"dimBu"=>[c.dimBu for c in uc.classes],
      "componentGroupOrders"=>[length(c.Au) for c in uc.classes],
      "rationalClasses"=>[c.-1 for c in g.classes],
      "columnNames"=>[let c=uc.classes[i];length(c.Au)==1 ? c.name : c.name*"("*CharTable(c.Au).classnames[j]*")" end for (i,j) in g.classes],
      "unipotentSymbols"=>[only(s).S for s in UnipotentCharacters(W).charSymbols],
      "torusBipartitions"=>[classinfo(ss[:relgroup]).classparams for ss in uc.springerseries],
      "greenRows"=>size(g.scalar,1),"unipotentRows"=>size(u.scalar,1))
    row=copy(common);row["fieldSize"]="symbolic";row["green"]=bc_poly.(g.scalar);row["unipotent"]=bc_poly.(u.scalar);row["classSizes"]=bc_poly.(g.cardClass)
    println(prefix*bc_json(row));flush(stdout)
    for q in fields
      row=copy(common);row["fieldSize"]=string(q);row["green"]=string.(bc_value.(g.scalar,Ref(q)));row["unipotent"]=string.(bc_value.(u.scalar,Ref(q)));row["classSizes"]=string.(bc_value.(g.cardClass,Ref(q)))
      println(prefix*bc_json(row));flush(stdout)
    end
  end
end
if !isdefined(Main,:fixture_definitions_only) || !fixture_definitions_only
  bc_cases()
end
