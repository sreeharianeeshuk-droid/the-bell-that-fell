// Layered coastal vista seen from the belfry, high above the tide.
function coastVista(view){
 rect(0,0,W,H,'#a6cbd0');rect(0,32,W,29,'#bfd8cf');rect(0,61,W,32,'#e1dfbd');
 const drift=Math.floor(view*.035);
 function cloud(x,y,w){rect(x,y,w,3,'#eef0d8');rect(x+6,y-3,w-13,3,'#eef0d8');rect(x+13,y-5,10,2,'#eef0d8');rect(x+4,y+3,w-2,1,'#b7c9c1')}
 cloud(32-drift%45,26,39);cloud(158-drift%40,49,62);cloud(294-drift%35,24,49);cloud(412-drift%20,54,31);
 rect(0,92,W,160,'#82b6bb');rect(0,92,W,1,'#e4e1bf');rect(0,103,W,29,'#76abb3');rect(0,132,W,120,'#629ba7');
 for(let k=0;k<62;k++){
  const xx=(k*79+Math.floor(clock*(k%3+1))-(drift%65)+520)%520-45;
  const yy=96+(k*19)%92;rect(xx,yy,4+(k*7)%18,1,k%5?'#a1c6c2':'#d9dcba');
 }
 for(const [xx,yy,size] of [[59,108,32],[199,99,19],[324,112,39]]){
  const x=xx-drift%23;polygon([[x-size,yy],[x-8,yy-4],[x+2,yy-7],[x+9,yy-6],[x+size,yy]],'#7c9d94');rect(x-size,yy,size*2,1,'#c1d1ba')
 }
 const sail=Math.round(210-drift%70+Math.sin(clock*.14)*5);
 rect(sail,127,11,2,'#79685c');rect(sail+2,129,7,1,'#79685c');rect(sail+5,117,1,10,'#826d59');
 for(let k=0;k<7;k++)rect(sail+4-Math.floor(k*.58),119+k,1+Math.floor(k*.58),1,'#f6e2b6');
 for(let i=0;i<3;i++){const x=Math.round((85+i*16+clock*3)%520)-22,y=59+i%2*6;const wing=Math.sin(clock*3+i)>0?-1:1;rect(x,y,2,1,'#68848a');rect(x-2,y+wing,2,1,'#68848a');rect(x+2,y+wing,2,1,'#68848a')}
 // Rock promontories leave a clear window on the water between them.
 for(let x=0;x<W;x+=2){const world=x+Math.floor(view*.16);const h=178+Math.round(15*Math.sin(world*.023)+12*Math.sin(world*.009));
  rect(x,h,2,H-h,'#778b80');rect(x,h,2,3,'#a5ac87');const near=h+24+Math.round(8*Math.sin(world*.044));rect(x,near,2,H-near,'#566e65');rect(x,near,2,2,'#89967a')}
}
function towerStone(x,y,w){
 const left=x+5,width=w-10;
 rect(left,y+2,width,H-y,'#9e8970');rect(left,y+2,5,H-y,'#695f58');rect(left+width-12,y+2,12,H-y,'#786c60');
 for(let row=0;y+row*7<H;row++){
  const yy=y+row*7+5;rect(left+1,yy,width-2,1,'#877762');
  for(let j=4+(row%2)*7;j<width-4;j+=15){rect(left+j,yy,1,7,'#82725f');rect(left+j+1,yy+1,6,1,'#b4a184')}
  rect(left+1,yy-2,row%2?9:6,3,'#c3ad8c');rect(left+width-(row%2?9:6),yy-2,row%2?8:5,3,'#ac957a');
 }
 for(let yy=y+22;yy<H-10;yy+=47){
  for(const xx of [left+16,left+width-25]){
   rect(xx+3,yy,4,1,'#514c49');rect(xx+1,yy+1,8,2,'#554e48');rect(xx,yy+3,10,17,'#635a50');
   rect(xx+2,yy+4,6,14,'#423f3d');rect(xx+4,yy+5,1,11,'#c7985d');rect(xx-2,yy+19,14,2,'#cfb895')
  }
 }
 plank(x,y,w);rect(x+1,y+5,w-2,4,'#796751');
}
function drawCradle(q,floor){
 const top=floor-48,wood='#684d40',edge='#413635',light='#c59867',metal='#526764';
 for(const side of [-1,1]){
  const post=q+side*22;rect(post-3,top,6,48,edge);rect(post-2,top+2,3,45,wood);rect(post-2,top+3,1,42,light);
  rect(post-4,top+35,8,4,metal);rect(post-4,top+36,8,1,'#a6ab8b');rect(post-5,floor-4,10,4,'#817465');
  for(let j=0;j<3;j++)stitch(post,top+16+j,q+side*7,top+j,wood);
 }
 rect(q-28,top-2,56,5,edge);rect(q-27,top-2,54,2,light);
 for(let row=0;row<14;row++){
  const width=3+row*2;rect(q-width,top-17+row,width*2+1,1,row%4===3?'#465d59':row<5?'#829886':'#688078');
  if(row>4&&row%4===2)for(let xx=-width+5;xx<width-3;xx+=9)rect(q+xx,top-17+row,3,1,'#90a18b');
 }
 rect(q-31,top-4,63,2,'#454f4d');rect(q-1,top-18,3,3,'#d2a065');
 rect(q-2,top+3,4,5,metal);rect(q-3,top+7,2,4,'#b68451');rect(q+2,top+7,2,4,'#b68451');rect(q-2,top+10,5,1,'#f2bf72');
}
function cradlePoint(){const [left,floor,width]=layouts[14].at(-1);return {x:Math.round(left+width*.64),y:floor-23}}
function mountedBell(){
 const swing=Math.sin((clock-bellStrike)*16)*Math.exp(-3.4*Math.max(0,clock-bellStrike))*.29;
 g.save();g.translate(x,y-15);g.rotate(swing);paintBell(rect,0,15,records.current(),0);g.restore();
}
