// Hand-built pixel surfaces. The first scanline always matches the collision top.
function stitch(x1,y1,x2,y2,colour){
 let x=Math.round(x1),y=Math.round(y1);const endX=Math.round(x2),endY=Math.round(y2);
 const dx=Math.abs(endX-x),dy=-Math.abs(endY-y),sx=x<endX?1:-1,sy=y<endY?1:-1;
 let error=dx+dy;
 while(true){rect(x,y,1,1,colour);if(x===endX&&y===endY)break;const e=2*error;if(e>=dy){error+=dy;x+=sx}if(e<=dx){error+=dx;y+=sy}}
}
const impactMarks=new Map();
function springBoard(i){return i>=3&&i%8===3&&i<layouts[room].length-2&&!kind(i)&&i!==mid()&&!layouts[room][i][4]&&!isPennant(i)}
function plank(x,y,w){
 rect(x,y,w,6,'#422f32');rect(x,y,w,2,'#f3c482');rect(x+1,y+2,w-2,2,'#ae7351');
 for(let j=3;j<w-3;j+=9){rect(x+j,y+1,1,3,'#7b5543');rect(x+j+2,y+2,1,1,'#efd49c')}
}
function timber(x,y,w,depth){
 for(const p of [x+3,x+w-7]){rect(p,y,4,depth,'#4c3833');rect(p+1,y+1,1,depth-1,'#ac7a52')}
 stitch(x+5,y+1,x+w-5,y+Math.min(22,depth-1),'#956947');
 stitch(x+5,y+Math.min(22,depth-1),x+w-5,y+1,'#644c40');
}
function awning(x,y,w,hit,i){
 const stripe=i%2?['#b84e41','#f5c882']:['#40856e','#f1d397'];
 const shade=i%2?['#8f4640','#ce925d']:['#326854','#c4a16b'];
 for(const post of [x+3,x+w-6]){rect(post,y+10,4,H-y,'#654637');rect(post+1,y+11,1,H-y,'#ab7f51')}
 for(let row=0;row<8;row++){
  const shift=Math.floor(row/3);
  for(let j=-shift;j<w;j+=7){const start=Math.max(0,j),end=Math.min(w,j+7),band=((j+shift)/7)%2;
   rect(x+start,y+row,end-start,1,row>=6?shade[band]:stripe[band])}
 }
 rect(x,y,w,1,'#fae3a5');
 for(let j=0;j<w;j+=7){const ww=Math.min(7,w-j),drop=Math.round(hit*Math.sin(Math.PI*j/w));
  rect(x+j,y+8,ww,2+drop,shade[(j/7)%2]);if(ww>3)rect(x+j+1,y+10+drop,ww-2,2,stripe[(j/7)%2]);
 }
 const base=y+34;plank(x+1,base,w-2);rect(x+4,base+6,w-8,9,'#957049');for(let j=6;j<w-8;j+=10)rect(x+j,base+7,1,8,'#795a3c');
 for(let j=6;j<w-8;j+=10){rect(x+j,base-3,7,3,'#96623f');rect(x+j+1,base-5,3,3,'#b74739');rect(x+j+4,base-5,2,2,'#e6984b');rect(x+j+2,base-6,2,1,'#6b8751')}
}
function tiles(x,y,w){
 rect(x+3,y+8,w-6,58,'#9d7960');rect(x+5,y+10,w-10,54,'#d5ad7f');
 for(let j=8;j<w-10;j+=22){rect(x+j,y+17,8,12,'#614b48');rect(x+j+1,y+18,6,8,'#f6c872');rect(x+j+3,y+18,1,9,'#8d5b43');rect(x+j-1,y+29,10,2,'#89654f')}
 rect(x,y,w,10,'#683f3d');for(let row=0;row<2;row++)for(let j=-row*4;j<w;j+=9){
  const start=Math.max(j,0),len=Math.min(w,j+8)-start;if(len<=0)continue;
  rect(x+start,y+row*4,len,3,(j+row)%3?'#c76349':'#b45142');rect(x+start,y+row*4,len,1,'#f1a46d');
 }rect(x,y,w,1,'#ffce8d');rect(x+2,y+10,w-4,2,'#634237');
}
function bridge(x,y,w){
 const col='#716859';rect(x+2,y+4,5,90,col);rect(x+w-7,y+4,5,90,col);
 for(let j=7;j<w-7;j++){const arc=1-Math.sin(Math.PI*(j-7)/Math.max(1,w-14));rect(x+j,y+3,1,Math.round(4+arc*15),col)}
 rect(x,y,w,6,'#454845');for(let k=1;k<w;k+=9){const len=Math.min(8,w-k);rect(x+k,y+1,len,3,'#ad9d7f');rect(x+k,y,len,1,'#e9d6ab')}
}
function wheel(cx,cy,r){
 for(let j=-r;j<=r;j++){const span=Math.floor(Math.sqrt(r*r-j*j));rect(cx-span,cy+j,span*2+1,1,'#544546');if(Math.abs(j)<r-1)rect(cx-span+1,cy+j,span*2-1,1,'#b68755')}
 for(let k=0;k<4;k++){const angle=clock*1.1+k*Math.PI/2;stitch(cx,cy,cx+Math.cos(angle)*(r-1),cy+Math.sin(angle)*(r-1),'#72553e')}rect(cx-1,cy-1,3,3,'#eed19a')
}
function ledge(x,y,w,i,snow){
 const orchard=room===9||room===10;
 for(let j=0;j<w;j++){
  const n=j/w,depth=6+Math.round(12*Math.sin(n*Math.PI))+((Math.floor((j+i)/6)*7)%5);
  rect(x+j,y+2,1,depth,'#4d5353');rect(x+j,y+2,1,depth*.64|0,'#827a69');if((j+i)%12<4)rect(x+j,y+6,1,3,'#aa9782');
 }
 rect(x,y,w,3,snow?'#a7cbd2':orchard?'#688943':'#91968a');rect(x,y,w,1,snow?'#fff2d8':orchard?'#ccda83':'#e5c7a0');
 for(let j=3;j<w-3;j+=9){rect(x+j,y+2,4,2,snow?'#ddece2':orchard?'#80a352':'#b9ac90');if(snow&&j%3===0)rect(x+j+1,y+4,1,3,'#b9dce4')}
}
function drawLanding(a,b,w,m,i){
 const k=kind(i),last=i===layouts[room].length-1,mark=impactMarks.get(i),age=mark?clock-mark.t:1;
 const hit=age<.32?Math.max(0,Math.round(3*Math.sin(age/.32*Math.PI)*(1-age/.32))):0;
 const dark='#463b38',top='#f9d797';a=Math.round(a);b=Math.round(b);
 if(k==='crack'){
  for(let j=0;j<w;j+=6){const width=Math.min(5,w-j);rect(a+j,b,width,6,'#734c3e');rect(a+j,b,width,2,'#e4b180');rect(a+j+1,b+2,Math.min(width-1,3),2,'#d15d46');if(cracks.has(i))stitch(a+j+2,b+1,a+j+1,b+4,'#533736')}
  rect(a+3,b+6,w-6,2,'#897451');
 }else if(k==='lift'||k==='swing'||k==='float'||k==='roller'){
  plank(a,b,w);rect(a+1,b+5,w-2,4,k==='float'?'#367e89':'#56544c');
  for(const off of [4,w-6]){rect(a+off,b+4,2,3,'#efc988');if(k==='roller'||k==='lift')wheel(a+off,b+9,3)}
  if(k==='float'){rect(a,b+1,w,2,'#86dfd8');for(const off of [4,w-8]){rect(a+off,b+8,5,7,'#436d79');rect(a+off+1,b+9,2,4,'#9ac9c6')}}
  if(k==='lift'){const rail=layouts[room][i][0];rect(rail-14,b+13,w+28,2,'#76624d');rect(a+2,b-10,1,10,dark);rect(a+3,b-10,6,3,'#9bc478')}
  if(k==='swing'){for(const off of [4,w-5]){const hook=layouts[room][i][0]+off;stitch(hook,layouts[room][i][1]-24,a+off,b,'#75533d');rect(hook-2,layouts[room][i][1]-26,5,3,'#bb925f')}}
  if(k==='roller'){for(let j=3;j<w-5;j+=9){const dir=i%2?1:-1,xx=a+j+dir*(Math.floor(clock*9)%3);stitch(xx,b+1,xx+2*dir,b+3,'#ffd477');stitch(xx+2*dir,b+3,xx,b+5,'#ffd477')}}
 }else if(m===3){
  towerStone(a,b,w);for(let j=0;j<w;j+=11){rect(a+j,b+6,Math.min(10,w-j),5,'#aa947b');rect(a+j,b+6,Math.min(10,w-j),1,'#d6bc91')}
 }else if(springBoard(i)){
  timber(a,b+10,w,34);plank(a,b+9,w);for(let j=4;j<w-4;j+=9){
   stitch(a+j,b+4+hit,a+j+4,b+6,'#ad7548');stitch(a+j+4,b+6,a+j,b+9,'#e0ad66')}
  rect(a,b,w,4+hit,'#884935');rect(a,b,w,2,'#ffb65e');
  for(let j=4;j<w-5;j+=10){stitch(a+j,b+3,a+j+2,b+1,'#fff0ba');stitch(a+j+2,b+1,a+j+4,b+3,'#fff0ba')}
 }else if(room===0&&(i===1||i%3===2))awning(a,b,w,hit,i);
 else if(room===1||(room===0&&i>1&&i%3===0))tiles(a,b,w);
 else if(room===2||room===3||room===6)bridge(a,b,w);
 else if(room>=9)ledge(a,b,w,i,room>=13);
 else{plank(a,b,w);timber(a,b+6,w,room===0?H-b:45);if(room>=4&&i%2===0){wheel(a+w*.5,b+15,6);rect(a+3,b+6,w-6,2,'#be9663')}}
 if(mark&&age<.30){const rad=Math.round(age*60);for(const side of [-1,1]){const pos=Math.round(mark.at*w)+side*rad;if(pos>1&&pos<w-3)rect(a+pos,b-1,3,1,'#ffe3a3')}}
 if(layouts[room][i+1]?.[4]){const xx=a+w-11;stitch(xx-3,b-3,xx,b-6,top);stitch(xx,b-6,xx+3,b-3,top);rect(xx,b-4,1,4,top)}
 if(isPennant(i)){const px=a+w/2;rect(px,b-22,2,22,dark);polygon([[px+2,b-22],[px+15,b-19],[px+2,b-14]],litPennants.has(i)?'#ffd181':'#52bcca')}
 if(m===3){drawCradle(Math.round(a+w*.64),b);return}
 if(i===mid()||last){const q=a+w*.49;rect(q,b-21,2,21,dark);rect(q-2,b-24,7,3,dark);rect(q-1,b-21,5,6,checkpoint===mid()||last?'#ffb949':'#d0a97d');rect(q,b-20,2,4,'#fff3a6')}
}
