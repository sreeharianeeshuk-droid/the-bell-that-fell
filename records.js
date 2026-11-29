'use strict';
const records=(()=>{
 const key='bell.summit.v1';
 const types=[
  ['Market Bronze',0,'#ed9b3f','#bd6333','#ffe9a2','#ce7835','bronze'],
  ['Orchard Copper',960,'#dd8866','#8e5946','#ffdb9d','#95ad59','leaf'],
  ['Glacier Glass',780,'#91dce1','#528ea5','#efffff','#73a2d1','ice'],
  ['Emberforge',690,'#dd6041','#793933','#ffd069','#ffaa42','ember'],
  ['Violet Vesper',600,'#aa86d5','#674c91','#ede6ff','#ffd1ff','star'],
  ['Midnight Moon',510,'#58739a','#3c4168','#cadcf2','#f0cb83','moon'],
  ['Summit Crown',-1,'#f5ba3e','#a96b23','#fff4bf','#e54a58','crown']
 ];
 const get=id=>document.getElementById(id);
 const titles=['Lark','Wren','Finch','Robin','Swift','Thrush','Rook','Pipit'];
 const make=()=>({id:crypto.randomUUID(),name:titles[Math.floor(Math.random()*titles.length)]+' '+Math.floor(100+Math.random()*900),best:null,at:0,skin:0});
 let data;try{data=JSON.parse(localStorage.getItem(key))}catch{}
 if(!data?.players?.length)data={players:[make()],active:0};
 let unlocked=[];
 let player=()=>data.players[data.active]||data.players[0],startAt=null,lastTime=0;
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{}};
 save();
 const sorted=()=>data.players.filter(p=>Number.isFinite(p.best)).sort((a,b)=>a.best-b.best||a.at-b.at||a.id.localeCompare(b.id));
 const allowed=i=>i===0||(i===6?(summitNet.enabled?(summitNet.online&&!!player().onlineId&&summitNet.rows[0]?.id===player().onlineId):sorted()[0]?.id===player().id):player().best!==null&&player().best<types[i][1]*1000);
 const current=()=>types[allowed(player().skin)?player().skin:0];
 const fmt=t=>Math.floor(t/60000)+':'+String(Math.floor(t/1000)%60).padStart(2,'0')+'.'+String(t%1000).padStart(3,'0');
 const rank=n=>n+((n%100>=11&&n%100<=13)?'th':(['th','st','nd','rd'][n%10]||'th'));
 function render(){
  if(summitNet.enabled){
   const info=get('onlineInfo'),gb=get('globalPositions');gb.hidden=info.hidden=false;
   info.textContent='World leaderboard · '+(summitNet.online?(player().onlineName||'Start a run to get a racing name'):'Scores unavailable');
   gb.replaceChildren();if(summitNet.online)for(const [i,row] of summitNet.rows.entries()){const li=document.createElement('li');li.textContent=rank(i+1)+'   '+row.name+'   '+fmt(row.best);gb.append(li)}
  }
  const list=get('positions');list.replaceChildren();
  const order=sorted();if(!order.length)list.textContent='Finish the climb to set the first time.';
  order.forEach((p,i)=>{const li=document.createElement('li');li.textContent=rank(i+1)+'   '+p.name+(p.id===player().id?' (you)':'')+'   '+fmt(p.best);list.append(li)});
  const select=get('runners');select.replaceChildren();
  data.players.forEach((p,i)=>select.add(new Option(p.name,String(i),false,data.active===i)));
  const rack=get('rack');rack.replaceChildren();
  types.forEach((t,i)=>{const b=document.createElement('button');b.disabled=!allowed(i);
   b.style.borderLeft='5px solid '+t[2];b.textContent=t[0]+' · '+(current()===t?'Equipped':allowed(i)?'Equip':i===6?'Hold 1st place':'Under '+fmt(t[1]*1000).slice(0,-4));
   b.onclick=()=>{player().skin=i;save();render()};rack.append(b)});
 }
 get('boardBtn').onclick=()=>{render();get('recordDialog').showModal();summitNet.refresh().then(render)};
 get('closeBoard').onclick=()=>get('recordDialog').close();
 get('runners').onchange=e=>{data.active=Number(e.target.value);save();render()};
 get('addRunner').onclick=()=>{data.players.push(make());data.active=data.players.length-1;save();render()};
 let pausedAt=null,pausedTotal=0;
 function elapsed(){return startAt===null?lastTime:Math.max(0,Math.round((pausedAt??performance.now())-startAt-pausedTotal))}
 function pause(){if(startAt!==null&&pausedAt===null){pausedAt=performance.now();summitNet.pause()}}
 function resume(){if(pausedAt!==null){pausedTotal+=performance.now()-pausedAt;pausedAt=null;summitNet.resume()}}
 function begin(){pausedAt=null;pausedTotal=0;lastTime=0;startAt=performance.now();summitNet.start(player());summitNet.refresh()}
 function complete(){if(startAt===null)return;lastTime=Math.max(1,elapsed());startAt=null;
  const previous=types.map((_,i)=>allowed(i));const p=player();if(p.best===null||lastTime<p.best){p.best=lastTime;p.at=Date.now();save()}unlocked=types.filter((_,i)=>!previous[i]&&allowed(i)).map(t=>t[0])}
 return {begin,complete,current,elapsed,pause,resume,fmt,types,allowed,player,render,stage:n=>summitNet.stage(n,elapsed()),result:()=>fmt(lastTime)+'  ·  '+rank(sorted().findIndex(p=>p.id===player().id)+1)+' on this device'+(unlocked.length?' · Unlocked '+unlocked.join(', '):'')};
})();
