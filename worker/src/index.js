const H={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type, Authorization","Access-Control-Allow-Methods":"GET,POST,OPTIONS"};
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{"Content-Type":"application/json",...H}});
const EMPTY={cfg:{},rates:{date:"",ts:0,p:{}},hist:[]};
const load=async env=>(await env.RATES.get("state",{type:"json",cacheTtl:60}))||EMPTY;
const num=v=>{v=parseFloat(v);return isFinite(v)&&v>0?v:null};
const STR=["tAr","tEn","foot","ann","adIcon","adText","adLink","gold","bg"],BOOL=["showOld","annOn","adOn"];

export default{async fetch(req,env){
  const u=new URL(req.url),m=req.method;
  if(m==="OPTIONS")return new Response(null,{headers:H});
  if(u.pathname==="/api/state"&&m==="GET")return J(await load(env));
  if(m==="POST"&&(u.pathname==="/api/rates"||u.pathname==="/api/config")){
    if(!env.ADMIN_TOKEN||req.headers.get("Authorization")!=="Bearer "+env.ADMIN_TOKEN)return J({error:"unauthorized"},401);
    let b;try{b=await req.json()}catch(e){return J({error:"bad json"},400)}
    const s=await env.RATES.get("state",{type:"json"})||structuredClone(EMPTY);
    if(u.pathname==="/api/rates"){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(b.date||""))return J({error:"date must be YYYY-MM-DD"},400);
      const p={};for(const k of["ut","us","ts"]){const x=(b.p||{})[k]||{};p[k]={b:num(x.b),s:num(x.s)}}
      const e={date:b.date,ts:Date.now(),p};
      s.rates=e;s.hist=[e,...s.hist.filter(h=>h.date!==b.date)].sort((a,c)=>a.date<c.date?1:-1).slice(0,90);
    }else{
      const c={};
      for(const k of STR)if(typeof b[k]==="string")c[k]=b[k].trim().slice(0,200);
      for(const k of BOOL)if(typeof b[k]==="boolean")c[k]=b[k];
      s.cfg={...s.cfg,...c};
    }
    await env.RATES.put("state",JSON.stringify(s));
    return J({ok:true});
  }
  return J({error:"not found"},404);
}};
