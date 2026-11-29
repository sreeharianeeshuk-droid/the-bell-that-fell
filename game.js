'use strict';
const $=id=>document.getElementById(id), canvas=document.querySelector('canvas'), g=canvas.getContext('2d');

const W=448,H=252;
canvas.width=W;canvas.height=H;
// Each ascent has a hand-scored contour. Positive steps climb, negative steps descend.
const chapters=[
 ['Market Square','Follow the lanterns through the square.',[18,24,-16,22,24,-30,19,21]],
 ['The Tiled Rooftops','A green pennant marks a drifting cargo lift.',[29,-12,32,23,-31,28,22,-15,26,23]],
 ['The Old Viaduct','Striped red planks give way. Jump before they drop.',[32,19,-33,35,-24,29,26,-35,32,23,19]],
 ['The East Gate','Gold arrows mark rebound ledges. Amber belts carry you in the direction of their moving chevrons.',[32,21,-39,31,24,-36,35,20,-25,32,21]],
 ['The Mill Loft','The mill racks sway above the courtyard. Watch the green pennants.',[32,-25,38,23,-40,32,28,-38,36,25]],
 ['The Quarry Yard','Rope platforms swing under their hooks. Ride towards the next ledge before you jump.',[29,28,-36,36,29,-42,35,25,-34,31]],
 ['The Watchman’s Stair','The signal lamp is dark. Carry your note up to the watch room.',[30,26,-40,36,25,-35,34,19,-38,34,24,18]],
 ['The Hillside Clockworks','The lifts still move with the gears. Watch their swing before you leap.',[35,-25,37,29,-46,39,26,-42,32,31,-22,33]],
 ['The Hill Foundry','A little brass swallow hangs over each route. Can you ring all fifteen?',[32,29,-42,37,-32,38,22,-44,39,31,-43,36,27]],
 ['Willow Ridge','Blue counterweights rise and fall. Jump near the top of their lift.',[23,-31,32,18,-27,38,-28,41,-36,25,23]],
 ['The Signal Orchard','Sound the two pennant bells to open the orchard gate.',[37,22,-41,35,-33,38,25,-40,36,22,-39,30]],
 ['The Scree Cut','The quarry pulleys lift the blue weights. Red planks give way quickly.',[30,-35,39,25,-42,38,21,-38,39,30,-40,27]],
 ['Lantern Pass','Ring both pennants and cross the moving weights to reach the belfry.',[37,25,-44,36,30,-37,35,29,-39,36,25,-34,29]],
 ['The Snow Saddle','Cross the last exposed ridge. Launch from the rising counterweights.',[28,-22,35,26,-39,38,22,-35,39,27,-42,36,21]],
 ['The Summit Belfry','Your sister is below the mist. Reach the cradle and play her call.',[37,22,-39,38,27,-42,37,-33,39,29,-48,40,29]]];
const names=chapters.map(ch=>ch[0]);
const layouts=chapters.map((ch,r)=>{
 let px=0,py=220;const route=[[0,py,80,0]];
 // Approach, technical middle traverse and original summit contour.
 const traverse=[[18,15,-21,19,-31],[26,-19,29,-32,-4],[24,-22,34,-25,-11]];
 const contour=[...traverse[r%3],...ch[2].map((v,j)=>j%2===0?Math.min(30,Math.abs(v)):-Math.min(30,Math.abs(ch[2][j-1]))),...ch[2]];
 contour.forEach((rise,j)=>{const last=j===contour.length-1;
 const gap=14+Math.min(r,7)*3+((j*7+r)%13);
 px+=route.at(-1)[2]+gap;
 const high=(r===0&&j===0)||r>=3 && (j===6 || (r>=6&&j===12));
 py=high?py-61:Math.max(last?66:72,Math.min(222,py-rise));
 const width=last?86:Math.max(22,69-r*4-(j*5%17));
 route.push([px,py,width,last&&r===chapters.length-1?3:(j+r)%3,high]);});return route;
});
// The uninterrupted lower dock catches a missed first rebound under the shelf.
const lessonShelf=layouts[0][1];
layouts[0][0][2]=lessonShelf[0]+lessonShelf[2];
const chimes=new Set(),cracks=new Map();
let cam=0,phrase=0,phaseTime=0;
const mid=()=>Math.floor(layouts[room].length/2);
const span=()=>layouts[room].at(-1)[0]+layouts[room].at(-1)[2];
const litPennants=new Set();
function isPennant(i){return (room===10||room===12)&&(i===4||i===mid()+3)}
function kind(i){if(layouts[room][i+1]?.[4]||layouts[room][i][4]||i===0||i===mid()||i===layouts[room].length-1)return '';
 if(isPennant(i))return '';
 if(room>=3&&i%9===6)return 'roller';
 if(room>=5&&i%11===8)return 'swing';
 if(room>=9&&i%5===4)return 'float';
 if(room>=2&&i%4===3)return 'crack';
 return room>=1&&i%3===2?'lift':''}
function crumbleDelay(){return Math.max(.26,.48-room*.022)}
function surface(i,t=clock){const p=layouts[room][i];if(kind(i)==='swing'){
 const angle=.43*Math.sin(t*1.7+i);return [p[0]+24*Math.sin(angle),p[1]-24*(1-Math.cos(angle)),p[2],p[3]]}
 if(kind(i)==='float')return [p[0],p[1]+Math.sin(t*2+i)*5,p[2],p[3]];return kind(i)==='lift'?[p[0]+Math.sin(t*(1.6+room*.065)+i)*(11+room*.6),p[1],p[2],p[3]]:p}
function resetRoom(){litPennants.clear();x=27;y=220;vx=vy=buffer=grace=cam=0;checkpoint=ground=0;cracks.clear();particles=[]}
let room=0,x=37,y=220,vx=0,vy=0,ground=0,checkpoint=0,mode='intro',clock=0,age=0,buffer=0,grace=0,muted=false,audio=null,master,nextBeat=0,beat=0,particles=[],held=new Set(),watch=0,landings=0,perfect=0,heard=false;
const keys=new Set(), left=()=>keys.has('ArrowLeft')||keys.has('a')||held.has(-1),right=()=>keys.has('ArrowRight')||keys.has('d')||held.has(1);
function soundStart(){if(!audio){audio=new AudioContext();master=audio.createGain();master.gain.value=muted?0:.66;master.connect(audio.destination);nextBeat=audio.currentTime+.1}if(audio.state==='suspended')audio.resume().catch(()=>{})}
function tone(m,d,vol,type='sine',delay=0,glide=0){if(!audio||muted)return;const t=audio.currentTime+delay,f=440*2**((m-69)/12),o=audio.createOscillator(),a=audio.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(glide)o.frequency.exponentialRampToValueAtTime(f*2**(glide/12),t+d*.7);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(vol,t+.015);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(master);o.start(t);o.stop(t+d+.02);o.onended=()=>{o.disconnect();a.disconnect()}}
function music(){if(!audio||document.hidden)return;const now=audio.currentTime;if(nextBeat<now-.5)nextBeat=now+.04;while(nextBeat<now+.18){const j=beat%8,c=[[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61]][Math.floor(beat/8)%4],d=Math.max(0,nextBeat-now);if(j===0){tone(c[0]-12,2.5,.106,'sine',d);tone(c[2],2.4,.027,'triangle',d)}tone(c[[0,2,1,3,1,2,3,1][j]]+12,1.24,j%2?.045:.07,'sine',d);if(beat%16===6)tone(c[3]+12,1.6,.033,'triangle',d+.05);nextBeat+=.43;beat++}}
function whistle(){[74,78,81,78,74].forEach((m,i)=>tone(m,i===4?1:.37,.15,'sine',i*.3,.24))}
function caption(s,t=3){$('caption').textContent=s;$('caption').hidden=false;age=t}
function updateHud(){ $('hud').textContent=(room+1)+' / '+chapters.length+'   '+names[room].toUpperCase()+'   ♪ '+chimes.size+'/'+chapters.length}
function ring(i,strong){const mat=layouts[room][i][3],n=[62,66,69,71,74,78][i%6];tone(n,mat===0?.25:1,.19,mat===1?'triangle':'sine',0,mat===1?-4:0);if(mat>=2)tone(n+19,.8,.066);if(strong)tone(n+12,1.3,.095,'sine',.06)}
function sparkle(c,count){for(let i=0;i<count;i++)particles.push({x,y:y-2,v:(Math.random()-.5)*78,w:-10-Math.random()*58,l:.26+Math.random()*.35,c})}
let lessonDone=false, answeredAt=-100, arrivalTime=0, homeWhistle=false;
function twoNotes(whistled,delay=0){
 [74,78].forEach((note,i)=>tone(note,whistled?.46:.85,whistled?.14:.2,
  whistled?'sine':'triangle',delay+i*.32,whistled?.24:0));
}
function hiker(bx,by,facing=1){
 g.save();g.translate(Math.round(bx),Math.round(by));g.scale(facing,1);
 const stride=Math.round(Math.sin(clock*7)*2);
 rect(-3,-4,2,5+stride,'#453f39');rect(1,-4,2,5-stride,'#524637');
 rect(-4,-11,7,8,'#8d493b');rect(-2,-17,4,5,'#deb489');rect(-3,-18,6,2,'#645039');
 rect(-3,-12,7,2,'#d15e40');rect(-7,-11,5,2,'#bd543d');rect(5,-11,1,13,'#76583e');
 rect(6,-10,3,4,'#ffe6a1');g.restore()
}
function trailScene(){
 const returning=mode==='arrival';
 const progress=returning?Math.min(1,arrivalTime/4):0;
 const horizon=153;
 mountainScene(returning?0:room,cam);
 for(const [px,py] of [[248,162],[281,185]]){
  rect(px,py-19,4,27,'#594e3a');rect(px-2,py-24,8,6,'#9d6842');rect(px,py-23,4,4,'#ffe29a')
 }
 let bx=104+(returning?progress*222:0),by=155+progress*33+Math.sin(clock*2)*1.3;
 if(phrase===1){rect(bx+6,by-12,4,3,'#ffe8a0');rect(bx+6,by+1,5,1,'#ddb978')}
 if(phrase>=2){const turn=returning?1:Math.min(1,(clock-bellStrike)/.75);
  hiker(bx,by,turn<.5?-1:1);
  if(returning&&progress>.72){rect(bx+10,by-21,2,3,'#fff0b0');rect(bx+12,by-21,2,1,'#fff0b0')}
 }
 for(let j=0;j<4;j++){const fx=((j*128+clock*4)%540)-60;rect(fx,144+j%2*8,54,2,'#c5b8958a')}
 if(!returning){
  summitBell(373,145);
  g.strokeStyle='#ffe09d';g.lineWidth=2;g.beginPath();g.arc(373,126,24+Math.min(phaseTime%1.6,1.6-phaseTime%1.6)*22,0,7);g.stroke()
 }
}

function jump(strong=false){ground=-1;grace=0;vy=strong?-287:-224;buffer=0;if(strong){perfect++;sparkle('#ffe080',16)}else tone(62,.14,.05,'sine',0,4)}
function requestBounce(){if(mode==='ring'){ringFinal();return}if(mode!=='play')return;if(ground>=0||grace>0){jump();return}buffer=room<3?.19:.135}
function start(){document.querySelector('main').classList.remove('menu');room=0;resetRoom();keys.clear();held.clear();chimes.clear();lessonDone=false;answeredAt=-100;homeWhistle=false;arrivalTime=0;phrase=0;x=37;y=220;vy=vx=0;checkpoint=ground=0;perfect=landings=0;heard=false;watch=0;particles=[];buffer=grace=0;mode='play';$('panel').hidden=true;$('touch').hidden=$('hud').hidden=false;updateHud();caption('Try jumping onto the raised market stall.',5);soundStart()}
function finish(){document.querySelector('main').classList.add('menu');mode='end';$('caption').hidden=$('touch').hidden=$('hud').hidden=true;$('panel').hidden=false;$('chapter').textContent='HOME BEFORE NIGHTFALL';$('title').textContent='She heard you.';$('story').textContent='Your chime rolls down the mountain. Your sister whistles the last note as she walks between the village lanterns.';$('help').textContent=Math.floor(watch/60)+'m '+Math.floor(watch%60)+'s  ·  '+perfect+' resonant bounces  ·  '+chimes.size+'/'+chapters.length+' brass swallows';$('go').textContent='Climb again'}
function nextRoom(){if((room===10||room===12)&&litPennants.size<2){caption('Gate closed. Land on both blue pennant bells ('+litPennants.size+'/2).',3);return}if(room===chapters.length-1){
 mode='ring';phrase=0;phaseTime=.48;caption('Ring three times. Tap Jump when the gold circle closes around you.',60);return}
 room++;resetRoom();updateHud();caption(chapters[room][1],4)}
function ringFinal(){if(mode!=='ring')return;const phase=phaseTime%1.6;
 if(Math.min(phase,1.6-phase)>.20){caption('Wait for the circle to meet the bell, then bounce.',4);return}
 bellStrike=clock;tone([62,66,69][phrase],1.7,.23);sparkle('#ffe299',18);phrase++;
 if(phrase===3){mode='arrival';arrivalTime=0;$('touch').hidden=$('hud').hidden=true;caption('Between the lanterns, a familiar red scarf.',6)}
 else{phaseTime=.42;caption(phrase===1?'A light answers in the fog. Ring again.':'She turns towards the village lights. One more ring.',6)}}
function step(dt){clock+=dt;music();
 if(mode==='arrival'){arrivalTime+=dt;if(arrivalTime>=3.3&&!homeWhistle){twoNotes(true);homeWhistle=true}if(arrivalTime>=5.1)finish();return}
 if(mode==='ring'){const beatBefore=Math.floor(phaseTime/1.6);phaseTime+=dt;if(Math.floor(phaseTime/1.6)>beatBefore)tone(74,.28,.09);return}if(mode!=='play')return;watch+=dt;age-=dt;if(age<=0)$('caption').hidden=true;buffer=Math.max(0,buffer-dt);grace=Math.max(0,grace-dt);
const route=layouts[room].map((p,i)=>surface(i)),old=y;
 for(const [i,t] of cracks){if(clock-t>2.4)cracks.delete(i)}
 if(ground>=0&&kind(ground)==='roller')x+=(ground%2?1:-1)*40*dt;
 if(ground>=0&&kind(ground)==='swing'){x+=surface(ground)[0]-surface(ground,clock-dt)[0];y=surface(ground)[1]}
 if(ground>=0&&kind(ground)==='float')y=surface(ground)[1];
 if(ground>=0&&kind(ground)==='lift')x+=surface(ground)[0]-surface(ground,clock-dt)[0];
 if(ground>=0&&clock-cracks.get(ground)>crumbleDelay()){ground=-1;grace=.08}
 const token=route[mid()+1];if(!chimes.has(room)&&Math.abs(x-token[0]-token[2]/2)<11&&Math.abs(y-8-(token[1]-32))<13){
 chimes.add(room);tone(83,.9,.1);sparkle('#ffdd82',12);updateHud();caption('A brass swallow sings back.',2)}
 vx+=(Number(right())*114-Number(left())*114-vx)*Math.min(1,dt*14);x=Math.max(5,Math.min(span()-5,x+vx*dt));if(room===0&&!lessonDone)x=Math.min(x,lessonShelf[0]+lessonShelf[2]-5);
if(ground>=0){const p=route[ground];if(x<p[0]-3||x>p[0]+p[2]+3){ground=-1;grace=.09}}
if(ground<0){vy+=490*dt;y+=vy*dt;if(vy>0){const i=route.findIndex(([px,py,w],i)=>!(clock-cracks.get(i)>crumbleDelay())&&x>=px-3&&x<=px+w+3&&old<=py+.001&&y>=py);if(i>=0){y=route[i][1];ground=i;vy=0;landings++;if(isPennant(i)&&!litPennants.has(i)){litPennants.add(i);tone(78,.7,.13);caption('Signal lit · '+litPennants.size+'/2',2)}
 if(room===0&&!lessonDone){
  if(i===0)caption('Tap jump again just before you land.',8);
  if(i===1){lessonDone=true;answeredAt=clock;twoNotes(false);twoNotes(true,.95);caption('Two notes from the square. Two answering whistles out in the fog.',4.2)}
 }
 if(kind(i)==='crack'&&!cracks.has(i))cracks.set(i,clock);ring(i,buffer>0);sparkle('#eba05c',5);if(i===mid()&&checkpoint!==mid()){checkpoint=mid();if(room===1&&!heard){heard=true;whistle();caption('From the fog, your sister whistles the tune back.',4)}else caption('Lantern lit. You can restart here.',2)}if(buffer>0)jump(true)}}}
if(y>H+24){cracks.clear();const p=route[checkpoint];x=p[0]+p[2]*.45;y=p[1];vx=vy=buffer=grace=0;ground=checkpoint;tone(57,.7,.09);caption('The lantern guides you back.',1.7)}
if(ground===route.length-1&&x>route.at(-1)[0]+route.at(-1)[2]*.48)nextRoom();for(const p of particles){p.x+=p.v*dt;p.y+=p.w*dt;p.w+=95*dt;p.l-=dt}particles=particles.filter(p=>p.l>0)}
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
function polygon(points,c){g.fillStyle=c;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
function platform([a,b,w,m],i){const dark='#372c26',top=['#d99c66','#ffd08a','#ffd58c','#ffe6a1'][m];if(m===0){for(let j=4;j<w;j+=25){rect(a+j,b+5,5,75,'#49372b');rect(a+j+1,b+7,1,71,'#926445')}rect(a,b+1,w,7,dark);for(let j=0;j<w;j+=8){rect(a+j,b,Math.min(7,w-j),4,top);rect(a+j+2,b+2,3,1,'#996740')}}else if(m===1){rect(a+3,b+5,3,42,dark);rect(a+w-7,b+5,3,42,dark);for(let j=0;j<w;j+=7){let k=Math.min(7,w-j);rect(a+j,b,k,7,j%2?'#ae4637':'#e27642');rect(a+j,b+6,k-1,3,j%2?'#783c35':'#c35637')}rect(a,b,w,2,top)}else{rect(a+4,b+6,w-8,65,'#4c4d39');for(let j=8;j<w-8;j+=17){rect(a+j,b+16,8,13,'#283a32');rect(a+j+1,b+17,4,9,'#c9844d');rect(a+j+1,b+21,5,1,dark)}rect(a,b,w,3,top);for(let j=0;j<w;j+=7){rect(a+j,b+3,Math.min(w-j,6),4,j%2?'#b45836':'#ce7340')}rect(a,b+7,w,2,dark)}
if(layouts[room][i+1]?.[4]){const xx=a+w-12;for(let k=0;k<3;k++){rect(xx-3+k,b-4-k,2,1,'#ffe89b');rect(xx+3-k,b-4-k,2,1,'#ffe89b')}rect(xx-1,b-3,2,3,'#ffd169')}
if(kind(i)==='roller'){
 rect(a,b+1,w,4,'#464854');for(let z=2;z<w-6;z+=9){const dir=i%2?1:-1,k=z+dir*(Math.floor(clock*12)%3);
 rect(a+k+dir*2,b+2,2,1,'#f9c65f');rect(a+k,b+1,2,1,'#f9c65f');rect(a+k,b+3,2,1,'#f9c65f')}
}
if(kind(i)==='swing'){
 const base=layouts[room][i];for(const off of [4,w-5]){
 const hook=base[0]+off;g.beginPath();g.moveTo(hook,base[1]-24);g.lineTo(a+off,b);g.strokeStyle='#725843';g.lineWidth=2;g.stroke();rect(hook-2,base[1]-26,5,4,'#d1a071')}
}
if(kind(i)==='float'){rect(a,b+2,w,3,'#64cad3');rect(a+5,b+6,4,3,'#367d90')}
if(isPennant(i)){const px=a+w/2;rect(px,b-23,2,23,dark);polygon([[px+1,b-24],[px+15,b-21],[px+2,b-15]],litPennants.has(i)?'#ffe69c':'#60c9d3');rect(px+6,b-14,5,4,top)}
if(kind(i)==='lift'){rect(a,b-9,1,9,'#594635');polygon([[a+1,b-10],[a+7,b-8],[a+1,b-6]],'#a9db96')}
if(kind(i)==='crack'){for(let j=3;j<w-4;j+=10)rect(a+j,b,5,2,'#e95139');if(cracks.has(i))for(let j=3;j<w;j+=9)rect(a+j,b,1,6,'#281d16')}
if(m===3){summitBell(Math.round(a+w*.64),b);return}
if(i===mid()||i===layouts[room].length-1){const q=a+w*.49;rect(q,b-21,2,21,dark);rect(q-2,b-24,7,2,dark);rect(q-1,b-21,5,6,checkpoint===mid()||i!==mid()?'#ffb949':'#d0a97d');rect(q,b-20,2,4,'#fff3a6');}}
const sprite=['......ddd......','.....dgagd.....','......ddd......','.....daaad.....','....dagggad....','...dahggogad...','...dagggogad...','...dagdgdgad...','..dagggggogad..','..dagggggogad..','.daaaaaaaaogad.','dahhhhhhhhhagdd','ddddddddddddddd','......dgod.....','.......dd......'],pal={d:'#3b2925',g:'#ed9b3f',a:'#bd6333',h:'#ffe9a2',o:'#ce7835'};
function bell(bx,by){let hop=ground>=0?Math.round(Math.sin(clock*3)*.55):0;for(let j=0;j<sprite.length;j++)for(let k=0;k<sprite[j].length;k++){let c=pal[sprite[j][k]];if(c)rect(bx-7+k,by-15+j+hop,1,1,c)}}
let bellStrike=-10;
function summitBell(q,floor){
 const pivot=floor-49,elapsed=clock-bellStrike;
 const offset=Math.round(4*Math.sin(elapsed*15)*Math.exp(-4*Math.max(0,elapsed)));
 const edge='#422c29',shadow='#825037',bronze='#bf7c42',gold='#edb45f',glint='#ffe2a0',patina='#638377';
 rect(q-29,pivot-3,4,52,edge);rect(q+25,pivot-3,4,52,edge);
 rect(q-32,pivot-5,64,5,'#704735');rect(q-30,pivot-5,60,1,'#bd8d59');
 rect(q-2,pivot,4,6,edge);q+=offset;
 rect(q-5,pivot+3,10,5,edge);rect(q-3,pivot+4,6,2,gold);
 const profile=[6,9,11,12,13,13,14,14,14,15,15,16,17,18,21,23];
 for(let i=0;i<profile.length;i++){
  const w=profile[i],y=pivot+7+2*i;
  rect(q-w,y,2*w+1,2,edge);rect(q-w+1,y,2*w-1,2,shadow);
  rect(q-w+3,y,w+5,2,bronze);rect(q-w+5,y,3,2,gold);
 }
 for(const [dy,w] of [[10,11],[14,13],[28,15],[34,18],[37,22]]){
  rect(q-w,pivot+dy,w*2,1,gold);rect(q-w+3,pivot+dy,6,1,glint);
 }
 // Two stamped barley stalks flank the small harbour swallow.
 for(const side of [-1,1])for(let k=0;k<4;k++){
  const a=q+side*(8+k),b=pivot+25-k*2;
  rect(a,b,1,3,patina);rect(a+side,b,2,1,gold);
 }
 rect(q-5,pivot+19,2,1,glint);rect(q-3,pivot+20,2,2,gold);
 rect(q-1,pivot+22,4,2,gold);rect(q+2,pivot+20,2,2,glint);rect(q+4,pivot+19,2,1,gold);
 rect(q-20,pivot+39,40,2,edge);rect(q-14,pivot+39,28,1,patina);
 rect(q-1-offset,pivot+40,3,3,edge);rect(q-3-offset,pivot+42,7,3,bronze);
}

function draw(){g.imageSmoothingEnabled=false;if(mode==='arrival'||mode==='ring'&&phrase>0){trailScene();return}cam=Math.max(0,Math.min(span()-W,x-W*.39));mountainScene(room,cam);if(mode!=='play'&&mode!=='ring')return;
 if(room===0&&clock-answeredAt<5){hiker(329,174+Math.sin(clock*2));if(clock-answeredAt>.9){rect(342,151,2,4,'#ffe59f');rect(344,151,2,1,'#ffe59f')}}
 g.save();g.translate(-Math.round(cam),0);
 layouts[room].forEach((p,i)=>{const q=surface(i);if(q[0]+q[2]<cam||q[0]>cam+W||clock-cracks.get(i)>crumbleDelay())return;platform(q,i)});
 const token=surface(mid()+1);if(!chimes.has(room)){const tx=token[0]+token[2]/2,ty=token[1]-32+Math.sin(clock*3)*2;
 polygon([[tx-7,ty-4],[tx-1,ty-1],[tx+4,ty-5],[tx+3,ty],[tx+7,ty-1],[tx+1,ty+3],[tx-4,ty+2]],'#ffdc74');rect(tx+3,ty-3,1,1,'#754134')}
 if(mode==='ring'){g.strokeStyle='#ffdc83';g.lineWidth=2;g.beginPath();g.arc(x,y-9,9+Math.min(phaseTime%1.6,1.6-phaseTime%1.6)*36,0,Math.PI*2);g.stroke()}
 for(const p of particles)rect(p.x,p.y,2,2,p.c);bell(x,y);g.restore()}
$('go').onclick=start;$('audio').onclick=()=>{muted=!muted;soundStart();master.gain.setTargetAtTime(muted?0:.66,audio.currentTime,.04);$('audio').textContent=muted?'Sound off':'Sound on'};
onkeydown=e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;if(['ArrowLeft','ArrowRight',' ','ArrowUp','a','d','w'].includes(k)&&['play','ring'].includes(mode)){e.preventDefault();keys.add(k);if(!e.repeat&&[' ','ArrowUp','w'].includes(k))requestBounce()}};onkeyup=e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key);
for(const el of document.querySelectorAll('[data-dir]')){const d=Number(el.dataset.dir);el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);held.add(d)};el.onlostpointercapture=()=>held.delete(d)}$('jump').onpointerdown=e=>{e.preventDefault();requestBounce()};onblur=()=>{held.clear();keys.clear()};document.addEventListener('visibilitychange',()=>{if(audio){if(document.hidden)audio.suspend();else audio.resume().catch(()=>{})}});
let last=0;function frame(ms){let dt=Math.min(.05,(ms-last)/1000);last=ms;if(!document.hidden){while(dt>0){let sub=Math.min(dt,1/120);step(sub);dt-=sub}draw()}requestAnimationFrame(frame)}requestAnimationFrame(frame);
