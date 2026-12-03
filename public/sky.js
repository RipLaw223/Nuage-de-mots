(function(){
var cv=document.getElementById("sky"),ctx=cv.getContext("2d"),W=0,H=0,dpr=1,stars=[],shoots=[],nextShoot=0;
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var patterns=[
{p:[[0,.5],[.2,.35],[.42,.42],[.6,.2],[.8,.28],[1,.1]],l:[[0,1],[1,2],[2,3],[3,4],[4,5]],at:[.1,.2]},
{p:[[0,.2],[.18,.8],[.4,.4],[.62,.85],[.85,.25]],l:[[0,1],[1,2],[2,3],[3,4]],at:[.84,.22]},
{p:[[.1,0],[.5,.1],[.9,0],[.25,.5],[.5,.55],[.75,.5],[.05,1],[.95,1]],l:[[0,1],[1,2],[1,4],[3,4],[4,5],[0,3],[2,5],[3,6],[5,7]],at:[.16,.74]},
{p:[[0,.6],[.3,.2],[.55,.7],[.8,.3],[1,.8]],l:[[0,1],[1,2],[2,3],[3,4]],at:[.82,.78]}
];
var cons=[];
function size(){
dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
var n=Math.round(W*H/5500);stars=[];
for(var i=0;i<n;i++)stars.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.3+.25,a:Math.random()*.6+.25,s:Math.random()*2+.6,o:Math.random()*6.28});
var sc=Math.min(W,H)*.2;
cons=patterns.map(function(c){
var ox=c.at[0]*W-sc/2,oy=c.at[1]*H-sc/2;
return {pts:c.p.map(function(q){return {x:ox+q[0]*sc*1.3,y:oy+q[1]*sc,o:Math.random()*6.28};}),l:c.l};});
}
function spawn(){
var a=Math.random()*.5+.2,sp=Math.random()*5+8;
shoots.push({x:Math.random()*W*.9-W*.1,y:Math.random()*H*.45,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:0,max:Math.random()*30+45});
}
function frame(t){
ctx.clearRect(0,0,W,H);
var tw=reduce?0:1;
for(var i=0;i<stars.length;i++){var s=stars[i],al=s.a*(1-.35*tw*(.5+.5*Math.sin(t/1000*s.s+s.o)));
ctx.fillStyle="rgba(235,232,255,"+al.toFixed(3)+")";ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.283);ctx.fill();}
ctx.lineWidth=1;
cons.forEach(function(c){
ctx.strokeStyle="rgba(170,160,255,.22)";ctx.beginPath();
c.l.forEach(function(e){ctx.moveTo(c.pts[e[0]].x,c.pts[e[0]].y);ctx.lineTo(c.pts[e[1]].x,c.pts[e[1]].y);});ctx.stroke();
c.pts.forEach(function(p){var al=.65+.3*tw*Math.sin(t/900+p.o);
var g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,9);g.addColorStop(0,"rgba(220,214,255,"+al.toFixed(3)+")");g.addColorStop(1,"rgba(160,140,255,0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,9,0,6.283);ctx.fill();
ctx.fillStyle="rgba(255,255,255,"+al.toFixed(3)+")";ctx.beginPath();ctx.arc(p.x,p.y,1.8,0,6.283);ctx.fill();});
});
if(!reduce){
if(t>nextShoot){spawn();nextShoot=t+Math.random()*5000+3500;}
shoots=shoots.filter(function(s){return s.life<s.max;});
shoots.forEach(function(s){
s.x+=s.vx;s.y+=s.vy;s.life++;
var f=1-s.life/s.max,len=70,mag=Math.hypot(s.vx,s.vy),tx=s.x-s.vx/mag*len,ty=s.y-s.vy/mag*len;
var g=ctx.createLinearGradient(s.x,s.y,tx,ty);g.addColorStop(0,"rgba(255,255,255,"+(.9*f).toFixed(3)+")");g.addColorStop(1,"rgba(160,140,255,0)");
ctx.strokeStyle=g;ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(tx,ty);ctx.stroke();
});
}
if(!reduce&&!document.hidden)requestAnimationFrame(frame);
}
size();addEventListener("resize",function(){size();if(reduce)frame(0);});
if(reduce)frame(0);else{requestAnimationFrame(frame);
document.addEventListener("visibilitychange",function(){if(!document.hidden)requestAnimationFrame(frame);});}
})();
