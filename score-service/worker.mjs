const headers={'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Cache-Control':'no-store'};
const reply=(value,status=200)=>new Response(JSON.stringify(value),{status,headers});
export default {async fetch(req,env){
 const path=new URL(req.url).pathname,db=env.DB,now=Date.now();
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method==='GET'&&(path==='/'||path==='/board')){
  const {results}=await db.prepare('SELECT id,name,best FROM runners WHERE best IS NOT NULL ORDER BY best,achieved,id LIMIT 100').all();
  return reply(results);
 }
 if(req.method!=='POST')return reply({},404);
 const secret=req.headers.get('Authorization')?.match(/^Bearer ([a-f0-9-]{36})$/)?.[1];
 if(!secret)return reply({},401);
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(secret));
 const id=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('').slice(0,32);
 if(path==='/start'){
  const run=crypto.randomUUID(),name='Bell '+id.slice(0,6).toUpperCase();
  await db.prepare('INSERT INTO runners(id,name,run,stage,started,marked) VALUES(?,?,?,0,?,?) ON CONFLICT(id) DO UPDATE SET run=excluded.run,stage=0,started=excluded.started,marked=excluded.marked,paused_ms=0,paused_at=NULL,active_ms=0').bind(id,name,run,now,now).run();
  return reply({id,run,name});
 }
 let b;try{b=await req.json()}catch{return reply({},400)}
 if(typeof b?.run!=='string')return reply({},400);
 const row=await db.prepare('SELECT * FROM runners WHERE id=? AND run=?').bind(id,b.run).first();
 if(!row||row.stage===15)return reply({},409);
 if(path==='/pause'||path==='/resume'){
  const sql=path==='/pause'?'UPDATE runners SET paused_at=? WHERE id=? AND run=? AND paused_at IS NULL':'UPDATE runners SET paused_ms=paused_ms+?-paused_at,paused_at=NULL WHERE id=? AND run=? AND paused_at IS NOT NULL';
  await db.prepare(sql).bind(now,id,b.run).run();return reply({ok:true});
 }
 if(path!=='/stage')return reply({},404);
 const ms=b.elapsed,active=now-row.started-row.paused_ms;
 if(row.paused_at!==null||b.stage!==row.stage+1||!Number.isSafeInteger(ms)||ms-row.active_ms<1000||Math.abs(ms-active)>12000)return reply({},409);
 const record=b.stage===15&&(row.best===null||ms<row.best);
 const result=await db.prepare('UPDATE runners SET stage=?,marked=?,active_ms=?,best=?,achieved=? WHERE id=? AND run=? AND stage=?').bind(b.stage,now,ms,record?ms:row.best,record?now:row.achieved,id,b.run,row.stage).run();
 return reply({ok:!!result.meta.changes},result.meta.changes?200:409);
}};
