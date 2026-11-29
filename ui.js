'use strict';
const pauseMenu=$('pauseMenu'),rail=$('rail');
const inRun=()=>['play','ring','arrival'].includes(mode);
function updateControls(){
 const running=inRun();
 $('pauseBtn').hidden=!running;$('watch').hidden=!running;
 if(running)$('runClock').textContent=records.fmt(records.elapsed());
}
function pauseClimb(){
 if(!inRun()||paused)return;
 paused=true;records.pause();held.clear();keys.clear();buffer=0;
 if(audio)audio.suspend().catch(()=>{});
 $('pauseStage').textContent='Stage '+(room+1)+' of 15 · '+names[room];
 $('runClock').textContent=$('restTime').textContent=records.fmt(records.elapsed());
 $('pauseAudio').textContent=muted?'Sound off':'Sound on';$('confirmRestart').hidden=true;
 pauseMenu.showModal();$('resume').focus();
}
function resumeClimb(){
 if(!paused)return;
 rail.classList.remove('open');pauseMenu.close();held.clear();keys.clear();
 document.activeElement?.blur();records.resume();paused=false;last=performance.now();if(audio)audio.resume().catch(()=>{});
}
$('pauseBtn').onclick=pauseClimb;$('resume').onclick=resumeClimb;
pauseMenu.oncancel=e=>{e.preventDefault();resumeClimb()};
$('restart').onclick=()=>{$('confirmRestart').hidden=false;$('noRestart').focus()};
$('noRestart').onclick=()=>{$('confirmRestart').hidden=true;$('resume').focus()};
$('yesRestart').onclick=()=>{pauseMenu.close();paused=false;start();last=performance.now()};
$('pauseAudio').onclick=()=>{muted=!muted;if(audio)master.gain.value=muted?0:.66;$('audio').textContent=$('pauseAudio').textContent=muted?'Sound off':'Sound on'};
function showRecords(){
 const narrow=matchMedia('(max-width:950px),(max-height:540px)').matches;
 if(inRun())pauseClimb();
 if(narrow){
  if(pauseMenu.open)pauseMenu.close();
  rail.classList.add('open');$('hideRail').focus();
 }else if(inRun()){
  if(pauseMenu.open)pauseMenu.close();
  openRack();
 }
 summitNet.refresh();
}
matchMedia('(max-width:950px),(max-height:540px)').addEventListener('change',e=>{if(!e.matches&&rail.classList.contains('open'))returnToPause()});
function returnToPause(){
 rail.classList.remove('open');
 if(paused&&!pauseMenu.open){pauseMenu.showModal();$('resume').focus()}
 else if(!paused)$('showRail').focus();
}
$('pauseScores').onclick=showRecords;$('showRail').onclick=showRecords;$('hideRail').onclick=returnToPause;
function openRack(){
 const locked=inRun();$('runners').disabled=$('addRunner').disabled=locked;
 records.render();$('recordDialog').showModal();
}
$('boardBtn').onclick=()=>{openRack();summitNet.refresh()};
$('recordDialog').addEventListener('close',()=>{drawRail();if(paused)returnToPause()});
window.addEventListener('keydown',e=>{
 if(e.repeat||e.target.matches('input,select,textarea')||$('recordDialog').open)return;
 if(rail.classList.contains('open')&&e.key==='Escape'){e.preventDefault();returnToPause();return}
 if((e.key==='Escape'||e.key.toLowerCase()==='p')&&inRun()){
  e.preventDefault();if(rail.classList.contains('open'))returnToPause();else if(paused)resumeClimb();else pauseClimb();
 }
},true);
window.addEventListener('blur',pauseClimb);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseClimb();if(audio)audio.suspend().catch(()=>{})}else if(!paused&&audio)audio.resume().catch(()=>{})});
const sampleLabels=[];
records.types.forEach((t,i)=>{
 const row=document.createElement('div');row.className='sample';row.style.setProperty('--delay',(-i*.43)+'s');
 const icon=document.createElement('span');icon.className='icon';const can=document.createElement('canvas');can.width=can.height=22;can.setAttribute('aria-hidden','true');icon.append(can);
 const ctx=can.getContext('2d');paintBell((x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)},10,18,t,0);
 const desc=document.createElement('span'),name=document.createElement('strong'),label=document.createElement('small');name.textContent=t[0];desc.append(name,label);row.append(icon,desc);$('samples').append(row);sampleLabels.push(label);
});
function drawRail(){
 const p=records.player(),board=$('sideRanks');board.replaceChildren();
 $('network').textContent=summitNet.status;
 summitNet.rows.forEach((r,i)=>{
  const li=document.createElement('li'),rank=document.createElement('b'),name=document.createElement('span'),time=document.createElement('span');
  rank.textContent=['1st','2nd','3rd'][i]||String(i+1);name.textContent=r.name+(r.id===p.onlineId?' ★':'');time.textContent=records.fmt(r.best);
  if(r.id===p.onlineId)li.className='mine';li.append(rank,name,time);board.append(li);
 });
 let note=summitNet.status==='Connecting'?'Checking summit records…':summitNet.status==='Offline'?'World board unavailable. Device records still work.':summitNet.rows.length?'Best finish per runner · Top 100':'First place is open. Finish all 15 stages to claim it.';
 if(inRun()&&summitNet.localOnly)note='This run is saved on this device only.';
 else if(p.onlineName&&summitNet.online)note+=' You race as '+p.onlineName+'.';
 $('rankNote').textContent=note;
 records.types.forEach((t,i)=>{const target=i===0?'Starter bell':i===6?'World rank #1':'Under '+records.fmt(t[1]*1000).slice(0,-4);sampleLabels[i].textContent=target+(records.current()===t?' · Equipped':records.allowed(i)?' · Owned':'')});
 $('bellCount').textContent=records.types.filter((_,i)=>records.allowed(i)).length+' / 7';
 if($('recordDialog').open)records.render();
}
window.addEventListener('summit-scores',drawRail);drawRail();summitNet.refresh();
setInterval(()=>{if(!document.hidden)summitNet.refresh()},45000);
