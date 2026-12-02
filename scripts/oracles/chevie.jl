# Original live oracle driver. No upstream tables or generated fixtures are bundled.
using Chevie

escapejson(s)=replace(replace(replace(s,"\\"=>"\\\\"),"\""=>"\\\""),"\n"=>"\\n")
json(x::AbstractString)="\""*escapejson(x)*"\""
json(x::Bool)=x ? "true" : "false"
json(x::Integer)=string(x)
json(x::AbstractVector)="["*join(json.(x),",")*"]"
json(x::AbstractMatrix)=json([collect(row) for row in eachrow(x)])
json(x::Dict)="{"*join([json(string(k))*":"*json(v) for (k,v) in x],",")*"}"
ratstr(x)=denominator(x)==1 ? string(numerator(x)) : string(numerator(x),"/",denominator(x))

function quotient(M)
  s=smith_transforms(M)
  Dict("freeRank"=>size(M,2)-s.rank,"torsion"=>[string(abs(s.normal[i,i])) for i in 1:s.rank if abs(s.normal[i,i])>1])
end
function basic(W)
  Dict("rank"=>rank(W),"semisimpleRank"=>semisimplerank(W),
    "simpleroots"=>simpleroots(W),"simplecoroots"=>simplecoroots(W),
    "cartan"=>cartan(W),"weights"=>ratstr.(weights(W)),"coweights"=>ratstr.(coweights(W)),
    "rootQuotient"=>quotient(simpleroots(W)),"corootQuotient"=>quotient(simplecoroots(W)))
end
function record(label,spec,W,WF=nothing)
  data=basic(W)
  data["label"]=label;data["spec"]=spec
  data["roots"]=roots(W);data["coroots"]=coroots(W);data["rootdec"]=W.rootdec
  data["reflectionMatrices"]=reflrep(W)
  data["generators"]=[[i^g-1 for i in 1:2*nref(W)] for g in gens(W)]
  data["degrees"]=degrees(W)
  data["centralCharacters"]=lnullspaceInt(transpose(simplecoroots(W)))
  data["centralCocharacters"]=lnullspaceInt(transpose(simpleroots(W)))
  data["derived"]=basic(derived_datum(W))
  if !isnothing(WF)
    data["F"]=Int.(WF.F)
    data["phi"]=[i^WF.phi-1 for i in 1:2*nref(W)]
    data["frobenius"]=[Frobenius(WF)(i)-1 for i in 1:2*nref(W)]
    data["centralXAction"]=Int.(data["centralCharacters"]*WF.F)
    data["centralYAction"]=Int.(data["centralCocharacters"]*transpose(inv(Rational.(WF.F))))
  end
  println("TSCHEVIE_PARITY "*json(data));flush(stdout)
end

function emit_cases()
  for (t,ranks) in [(:A,0:5),(:B,1:4),(:C,1:4),(:D,2:5),(:E,6:8),(:F,[4]),(:G,[2])]
    for r in ranks, sc in [false,true]
      spec=["coxgroup",string(t),r,sc]
      record("$(t)$(r) sc=$(sc)",spec,coxgroup(t,r;sc))
    end
  end
  for (t,dims) in [(:gl,1:5),(:sl,1:5),(:pgl,1:5),(:sp,2:2:8),(:psp,2:2:8),(:csp,2:2:8),
                   (:so,3:10),(:pso,3:10),(:spin,3:10),(:gpin,3:10),(:cso,4:2:10),(:halfspin,8:4:16)]
    for n in dims record("$t$n",["rootdatum",string(t),n],rootdatum(t,n)) end
  end
  for t in [:E6,:E7,:E8,:E6sc,:E7sc,:CE6,:CE7,:F4,:G2]
    record(string(t),["rootdatum",string(t)],rootdatum(t))
  end
  for (n,k) in [(3,1),(3,2),(3,-1),(5,2)] record("tgl($n,$k)",["rootdatum","tgl",n,k],rootdatum(:tgl,n,k)) end
  for q in [1,2] record("slmod(4,$q)",["rootdatum","slmod",4,q],rootdatum(:slmod,4,q)) end
  for (t,dims) in [(:u,1:5),(:su,2:5),(:psu,2:5),(Symbol("2A"),1:4),(Symbol("2D"),4:5),
                  (Symbol("so-"),6:2:8),(Symbol("pso-"),6:2:8),(Symbol("spin-"),6:2:8),(Symbol("gpin-"),6:2:8)]
    for n in dims
      WF=rootdatum(t,n);W=hasproperty(WF,:W) ? WF.W : WF
      record("$t$n",["rootdatum",string(t),n],W,hasproperty(WF,:W) ? WF : nothing)
    end
  end
  for t in [Symbol("3D4"),:triality,Symbol("3D4sc"),Symbol("3gpin8"),Symbol("2E6"),Symbol("2E6sc"),Symbol("2CE6")]
    WF=rootdatum(t);record(string(t),["rootdatum",string(t)],WF.W,WF)
  end
  for n in [0,1,3] record("torus$n",["torus",n],torus(n)) end
  for F in [[0 -1;1 -1],[-1 0;0 1]]
    WF=torus(F);record("torus action",["torus",[collect(row) for row in eachrow(F)]],WF.W,WF)
  end
  R=[-1 1 0;0 -1 1]
  record("negative GL3 basis",["matrix",[collect(row) for row in eachrow(R)],[collect(row) for row in eachrow(R)]],rootdatum(R,R))
  a=BigInt(70000001)
  R=[a a-1 a a-1;a a+1 87500002 52500002]
  CR=[a a -a+2 -a-2;-2 2 0 0]
  record("large integral C2 embedding",["matrix",[collect(row) for row in eachrow(R)],[collect(row) for row in eachrow(CR)]],rootdatum(R,CR))
  W=rootdatum(:sl,2)*rootdatum(:gl,3)*torus(1)
  record("SL2 x GL3 x T1",["product",["rootdatum","sl",2],["rootdatum","gl",3],["torus",1]],W)
  for i in 1:3
    local group=intermediate_group(coxgroup(:A,3),i)
    record("intermediate A3 $i",["intermediate",["coxgroup","A",3,false],i-1],group)
  end
  W=intermediate_group(coxgroup(:A,1)*coxgroup(:A,1),[1,2])
  record("diagonal A1 x A1 quotient",["intermediate",["product",["coxgroup","A",1,false],["coxgroup","A",1,false]],[0,1]],W)
end

emit_cases()
