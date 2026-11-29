const SCORE_ORIGIN='https://bachi-bell-summit-times.vividflare16.chatgpt.site';
const summitNet=(()=>{
 let chain=Promise.resolve(),active=null,rows=[],status='Connecting',revision=0;
 const changed=()=>window.dispatchEvent(new Event('summit-scores'));
 async function api(path,secret,body){
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),10000);
  try{
   const options={signal:ctrl.signal,cache:'no-store',credentials:'omit'};
   if(secret)Object.assign(options,{method:'POST',headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},body:JSON.stringify(body||{})});
   const res=await fetch(SCORE_ORIGIN+path,options);
   if(!res.ok)throw Error('Network response '+res.status);
   return await res.json();
  }finally{clearTimeout(timeout)}
 }
 async function refresh(){
  const seq=++revision;
  try{const board=await api('/board');if(!Array.isArray(board))throw Error();if(seq===revision){rows=board;status='Live'}}
  catch{if(seq===revision)status='Offline'}
  changed();
 }
 function start(player){
  const session={player,run:null,failed:false};active=session;
  chain=chain.then(async()=>{
   if(active!==session)return;
   try{const d=await api('/start',player.id);session.run=d.run;player.onlineId=d.id;player.onlineName=d.name;changed()}
   catch{session.failed=true;changed()}
  });
 }
 function post(path,body={}){
  const session=active;
  chain=chain.then(async()=>{
   if(!session||active!==session||!session.run||session.failed)return;
   try{await api(path,session.player.id,{...body,run:session.run});if(path==='/stage'&&body.stage===15)await refresh()}
   catch{session.failed=true;changed()}
  });
 }
 return {start,stage:(n,ms)=>post('/stage',{stage:n,elapsed:ms}),pause:()=>post('/pause'),resume:()=>post('/resume'),refresh,get rows(){return rows},get status(){return status},get localOnly(){return !!active?.failed},get online(){return status==='Live'},enabled:true};
})();
