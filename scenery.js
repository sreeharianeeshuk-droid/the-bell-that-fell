const crowns=new Image();crowns.src='crowns.png';
const landscape=new Image();landscape.src='mountain.png';
function mountainScene(stage,view){
 const slide=Math.round(15*Math.min(1,view/Math.max(1,span()-W)));
 if(landscape.complete&&landscape.naturalWidth){
  g.drawImage(landscape,stage%5*384+slide,Math.floor(stage/5)*216,368,216,0,0,W,H);
 }else rect(0,0,W,H,'#9caba0');
 // Project roots through the exact same crop as the turf, then animate foliage only.
 for(const sourceX of [20+(stage*13)%29,303+(stage*7)%38]){
  const turf=Math.floor(194+4*Math.sin(sourceX*.027+stage*.55)+2*Math.sin(sourceX*.076));
  const px=Math.round((sourceX-slide)*W/368),py=Math.round(turf*H/216)+2;
  const h=stage>=12?23:31, sway=Math.round(1.4*Math.sin(clock*1.6+sourceX));
  rect(px-9,py-1,18,3,'#608254');rect(px-3,py-h,6,h+1,'#68492f');
  rect(px-2,py-h,2,h,'#987345');rect(px-5,py-1,11,2,'#70553a');
  const style=stage>=12?2:stage<4&&sourceX>200?1:0;
  if(crowns.complete&&crowns.naturalWidth)g.drawImage(crowns,style*64,0,64,64,px-h+sway,py-h*2.22|0,h*2,h*2);
 }
 for(let i=0;i<8;i++){const px=(clock*(6+i%3)+i*69)%W,py=(clock*(stage>=12?9:3)+i*43)%H;
  rect(px,py,2,1,stage>=12?'#f4e6c9':'#edca82')}
}
