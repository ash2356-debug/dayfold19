// Lightweight procedural artwork, rendered locally even when offline.
function landscape(el){
 const w=el.clientWidth,h=el.clientHeight,s=w<690;
 el.width=w*2; el.height=h*2;
 const c=el.getContext('2d');c.scale(2,2);
 let seed=228; const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const fade=(x,y,X,Y,...colors)=>{const g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 c.fillStyle=fade(0,0,0,h,'#d9e7db','#fff2cd','#dae8d2');c.fillRect(0,0,w,h)
 c.fillStyle='#f9c46c';c.beginPath();c.arc(w*(s?.84:.76),h*.42,s?22:39,0,7);c.fill()
 for(let i=0;i<55;i++){
  c.fillStyle='rgba(255,254,237,.37)';let x=rand()*w,y=rand()*h*.52
  c.beginPath();c.ellipse(x,y,rand()*70,rand()*1.45,0,0,7);c.fill()
 }
 const pine=(x,y,t,color)=>{
  c.fillStyle=color;c.beginPath();c.moveTo(x,y-t)
  for(let d of [1,-1]){for(let i=0;i<20;i++){
    let j=d===1?i:19-i, yy=(j+1)/20,dx=d*t*(.014+yy*.145)
    c.lineTo(x+dx*(.7+rand()*.4),y-t+t*yy)
    c.lineTo(x+dx*.54,y-t+t*yy-t*.044)
  }if(d===1)c.lineTo(x,y-1)} c.fill()
 }
 const hills=[
 ['#bdcfb5',[.82,.68,.73,.6,.65,.44,.29,.5,.55,.26,.42]],
 ['#97b59e',[.92,.83,.78,.84,.75,.64,.57,.69,.54,.47,.31]],
 ['#709980',[1,.97,.9,.8,.82,.69,.54,.65,.77,.62,.55]],
 ['#477b64',[1,1,.96,.93,.88,.91,.8,.88,.75,.68,.52]],
 ['#275844',[1,1,1,1,1,.96,.93,1,.96,.84,.71]]
 ]
 for(const [i,[color,ys]] of hills.entries()){
  c.fillStyle=color;c.beginPath();c.moveTo(0,h)
  let points=[]
  for(let x=0;x<w+1;x++){
   let a=x/w*10,k=Math.min(9,Math.floor(a)),f=(1-Math.cos((a-k)*Math.PI))/2
   let y=h*(ys[k]+(ys[k+1]-ys[k])*f)+3*Math.sin(a*5+i)+2*Math.sin(a*9)+rand()*2+(s?22:0)
   c.lineTo(x,y);points.push(y)
  }
  c.lineTo(w,h);c.fill()
  if(i>0)for(let x=0;x<w;x+=1+Math.floor(rand()*(i+1)))pine(x,points[x]+3,4+rand()*i*i*1.5,color)
 }
 for(let i=0;i<24;i++){
  let x=w*(1-rand()*.16)
  pine(x,h+10,(s?25:43)+rand()*(s?45:78)+(x/w-.85)*200,'#204e3d')
 }
 c.fillStyle=fade(w*.33,0,w*.72,0,'#edf2e2', '#edf2e299','#edf2e200');c.fillRect(0,0,w,h)
 if(s){c.fillStyle=fade(0,0,0,h,'#edf2e2dd','#edf2e2aa','#edf2e200');c.fillRect(0,0,w*.99,h)}
 for(const [x,y,z] of [[.62,.21,5],[.65,.28,7],[.67,.17,4],[.69,.31,4]]){
  if(s)break;c.beginPath();c.moveTo(x*w-z,y*h);c.quadraticCurveTo(x*w-2,y*h,x*w,y*h+3);c.quadraticCurveTo(x*w+2,y*h,x*w+z,y*h-1);c.strokeStyle='#36584a';c.lineWidth=1.35;c.stroke()
 }
 const data=c.getImageData(0,0,el.width,el.height),a=data.data;for(let k=0;k<a.length;k+=4){let n=(rand()-.5)*12;for(let j=0;j<3;j++)a[k+j]+=n}c.putImageData(data,0,0)
}
function spot(el){
 const c=el.getContext('2d');c.scale(3,3)
 function fill(col,stroke){c.fillStyle=col;c.fill();if(stroke){c.lineWidth=1.5;c.strokeStyle=stroke;c.stroke()}}
 function circle(x,y,r,col,b){c.beginPath();c.arc(x,y,r,0,Math.PI*2);fill(col,b)}
 function box(x,y,w,h,r,col,b){c.beginPath();c.roundRect(x,y,w,h,r);fill(col,b)}
 function shape(path,col,b){let p=new Path2D(path);c.fillStyle=col;c.fill(p);if(b){c.strokeStyle=b;c.lineWidth=1.6;c.stroke(p)}}
 const kind=el.dataset.spot
 c.beginPath();c.ellipse(55,92,39,5,0,0,7);fill(['#dceef6','#f9ecd4','#eee9ff'][kind])
 c.translate(55,54);c.rotate(kind==0?.1:-.15);c.translate(-55,-54)
 if(kind==0){
 shape('M26 18 L84 18 L76 84 Q55 94 34 84 Z','#e6f6ff','#80b8df')
 shape('M30 44 Q42 36 56 43 T80 41 L74 82 Q55 90 36 82Z','#91d5ff')
 shape('M31 49 Q46 60 61 50 T79 46 L74 82 Q55 90 36 82Z','#5ab7ec')
 c.beginPath();c.ellipse(55,18,29,6,0,0,7);fill('#f4fbff','#80b8df')
 shape('M34 28 L38 28 L43 78 L39 77Z','#ffffffb8')
 for(const [x,y,r] of [[60,65,3],[66,55,2],[54,74,2],[17,35,3],[91,28,4]])circle(x,y,r,'#bcdef6')
 }else if(kind==1){
 box(14,30,77,54,10,'#da8a37','#bf742b')
 c.save();c.translate(27,23);c.rotate(-.14);box(0,0,54,35,3,'#9ac096','#60956c');box(4,4,46,28,3,'#c0dcab','#80b189');circle(26,16,9,'#8cbd90');c.restore()
 box(14,39,81,50,9,'#ffc06c','#d88d36');box(68,53,32,21,5,'#ec9842','#cf802e');circle(78,63,3,'#fff2ca')
 circle(38,26,14,'#ffc24e','#e3a036');circle(38,26,10,'#ffda75','#e3a036');c.fillStyle='#ab681c';c.font='bold 15px Arial';c.fillText('₹',34,31)
 }else{
 box(49,8,14,21,4,'#9174c8');box(44,6,24,9,3,'#c2acea','#896bba')
 circle(83,31,6,'#ac94e1','#8767c1')
 circle(55,57,36,'#b098e7','#8562be');circle(55,57,30,'#faf7ff','#9b7dd2')
 c.beginPath();c.moveTo(55,57);c.arc(55,57,26,-Math.PI/2,.65);fill('#d7c7ff')
 c.strokeStyle='#685399';c.lineWidth=2.5;c.lineCap='round';c.beginPath();c.moveTo(55,35);c.lineTo(55,57);c.lineTo(72,66);c.stroke();circle(55,57,3.5,'#7556a6')
 for(let i=0;i<12;i++)circle(55+26*Math.cos(i*Math.PI/6),57+26*Math.sin(i*Math.PI/6),1.1,'#9377c7')
 }
}
// Watercolour-style miniature. The six silhouettes reflect saved progress.
function drawTree(el,stage){
 const c=el.getContext('2d'),scale=Math.min(el.width/210,el.height/182)
 c.setTransform(scale,0,0,scale,el.width/2,el.height/2+scale*65)
 let seed=1428
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function oval(x,y,rx,ry,color,a=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,a,0,Math.PI*2);c.fill()
 }
 function twig(x,y,X,Y,r,color){
  c.lineCap='round';c.lineWidth=r;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+X)*.5+4,(y+Y)/2,X,Y);c.stroke()
 }
 oval(0,-60,65,65,'#e1edcf')
 oval(34,-95,17,17,'#ffdb85')
 oval(0,4,84,12,'#bdd6ae')
 oval(-6,0,71,9,'#8fb887')
 oval(0,-2,29,6,'#698f62')
 for(let j=0;j<48;j++){
  const x=(rand()-.5)*140,y=rand()*9-4
  if(Math.abs(x)<13)continue
  twig(x,y,x-3+rand()*6,y-2-rand()*8,1.6,j%2?'#a8c975':'#51815a')
  if(j%4===1)oval(x,y-6,2.3,2.2,j%8===1?'#fffde0':'#ffc679')
 }
 if(stage<2){
  const height=stage?64:39
  twig(0,0,-4,-height,5,'#487d4a')
  function leaf(x,y,a,l,col){
   c.save();c.translate(x,y);c.rotate(a)
   c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(l*.28,-l*.64,l,0);c.quadraticCurveTo(l*.52,l*.64,0,0);c.fill()
   twig(0,0,l*.74,0,1.6,'#dcf6a4');c.restore()
  }
  leaf(-3,-height+3,-2.63,stage?38:29,'#3f8654')
  leaf(-3,-height+2,-.72,stage?47:36,'#7faa43')
  if(stage){leaf(0,-33,-.34,31,'#4c975b');leaf(1,-21,-2.78,26,'#92ba54')}
 }else{
  const size=stage===2?.68:stage===3?.86:1
  c.save();c.scale(size,size)
  function cluster(x,y,r,palette){
   oval(x,y,r*.87,r*.8,palette[0])
   for(let j=0;j<110;j++){
    const a=rand()*6.283,d=Math.sqrt(rand())*r,dx=Math.cos(a)*d,dy=Math.sin(a)*d*.84
    const tone=Math.min(3,Math.max(0,Math.floor(1.5-dy/r*1.6+rand()*1.7-.6)))
    oval(x+dx,y+dy,3+rand()*6,3+rand()*5,palette[tone],rand()*3)
   }
  }
  const deep=['#245945','#397853','#599351','#8ab859']
  const sun=['#397249','#56904b','#81b34c','#b7d568']
  cluster(-28,-78,34,deep);cluster(29,-86,35,deep);cluster(-1,-109,35,deep)
  c.fillStyle='#78533a';c.fill(new Path2D('M-14 0 Q-2 -10 -6 -46 L-11 -90 L0 -91 L5 -51 Q7 -6 14 0Z'))
  twig(-1,-17,-7,-85,3,'#b18452')
  for(const [x,y] of [[-41,-75],[39,-79],[20,-101],[-19,-106]]){
   twig(0,-33,x,y,6,'#805a39');twig(x*.7,-60,x*.48,y-8,3,'#805a39')
  }
  cluster(-40,-83,26,sun);cluster(37,-90,26,sun);cluster(2,-117,32,sun);cluster(-9,-79,24,deep)
  if(stage>=4)for(const [x,y] of [[-44,-75],[-26,-90],[-11,-72],[11,-103],[39,-87],[24,-76],[0,-123],[-14,-105],[48,-101]]){
   if(stage===4){for(let a=0;a<6;a++)oval(x+Math.cos(a)*3,y+Math.sin(a)*3,3,3,'#ffcfbb');oval(x,y,2,2,'#fff2b4')}
   else{twig(x,y,x+2,y-8,2,'#5a4d2e');oval(x,y,5.6,6.3,'#f88c36');oval(x-1,y-2,3,3,'#ffc354')}
  }
  c.restore()
 }
 for(const [x,y] of [[-64,-82],[56,-57],[-39,-118]]){
  c.fillStyle='#fff8ce';c.fill(new Path2D(`M${x} ${y-7}q1 6 5 7q-4 1 -5 7q-1 -6 -5 -7q4 -1 5 -7`))
 }
}
