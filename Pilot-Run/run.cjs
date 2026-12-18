const {PNG}=require(process.cwd()+'/node_modules/playwright-core/lib/utilsBundle.js'),fs=require('fs')
const root='Pilot-Run/',read=p=>PNG.sync.read(fs.readFileSync(p)),blank=(width,height)=>new PNG({width,height}),save=(p,a)=>fs.writeFileSync(root+p+'.png',PNG.sync.write(a))
const idle=read(root+'idle.png'),sheet=blank(768,112)
const pal='180f22 301938 502950 79406b b86e98 12616b 00adb5 43f5e9 344050 527064 89ae86 b8dfa2 ecffcf 8f431b e78d17 ffe069 fffce4'.split(' ').map(s=>parseInt(s,16))
let a,back
function px(x,y,k){x=Math.round(x);y=Math.round(y);if(x<0||x>=96||y<0||y>=112)throw Error([x,y]);let c=pal[back?[0,0,1,2,3,1,5,6,1,8,9,10,11,1,13,14,12][k]:k];a.data.set([c>>16,c>>8&255,c&255,255],(96*y+x)*4)}
function brush(x,y,r,k){for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(i*i+j*j<=r*r+.4*r)px(x+i,y+j,k)}
function line(x,y,u,v,r,k){let n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)*1.6));for(let i=0;i<=n;i++)brush(x+(u-x)*i/n,y+(v-y)*i/n,r,k)}
function poly(k,...p){
let ys=p.filter((_,i)=>i%2)
for(let y=Math.floor(Math.min(...ys));y<=Math.ceil(Math.max(...ys));y++){
let xs=[]
for(let j=0;j<p.length;j+=2){let x=p[j],v=p[j+1],u=p[(j+2)%p.length],w=p[(j+3)%p.length]
if((v>y)!=(w>y))xs.push(x+(u-x)*(y-v)/(w-v))}
xs.sort((a,b)=>a-b)
for(let j=0;j<xs.length;j+=2)for(let x=Math.round(xs[j]);x<=Math.round(xs[j+1]);x++)px(x,y,k)}}
function local(x,y,ang){return (k,...p)=>{let q=[];for(let i=0;i<p.length;i+=2)q.push(x+p[i]*Math.cos(ang)-p[i+1]*Math.sin(ang),y+p[i]*Math.sin(ang)+p[i+1]*Math.cos(ang));poly(k,...q)}}
function armor(x,y,u,v,w){
let D=Math.hypot(u-x,v-y),P=local(x,y,Math.atan2(v-y,u-x)-Math.PI/2)
P(0,-w,0,w,-1,w+1,D*.55,3,D+2,-4,D+2,-w-1,D*.45)
P(9,1-w,0,w,0,w,D*.6,2,D+1,-3,D+1,-w,D*.45)
P(10,2-w,1,w-1,1,w,D*.45,2,D,-1,D,-w+1,D*.5)
P(11,0,1,w-1,1,w-1,D*.52,1,D,0,D*.6)
P(12,2,2,w-1,2,w-2,D*.6)
P(13,-w,0,w,-1,w,2,0,3,-w,2)
P(14,-w+2,0,w,-1,w,1,1,2)
P(15,1,0,w-1,-1,w-1,1,2,1)
}
function boot(x,y,r){
let p=local(x,y,r)
p(0,-5,-4,3,-4,5,-1,10,2,10,6,-5,6)
p(1,-4,-3,2,-3,5,0,9,2,9,5,-4,5)
p(9,-4,-3,2,-3,5,0,9,2,9,4,-4,4)
p(11,-2,-3,2,-3,4,0,9,2,8,3,-2,3)
p(12,0,-3,2,-2,5,1,2,2)
p(14,2,-2,4,-1,5,1,7,2,4,2,2,0)
p(15,3,-2,4,-1,5,1,4,1)
p(3,1,4,9,4,9,5,2,5)
}
// [knee x,y, ankle x,y, shoe pitch] through contact, compression, toe-off and flight
const legs=[[58,78,64,89,-.13],[54,83,44,90,0],[41,81,27,85,.55],[34,76,20,78,1.02],[34,78,22,77,1.23],[44,80,31,78,1.16],[56,78,43,81,.94],[59,70,53,82,.42]]
const arms=[[36,60,28,63],[35,65,30,69],[48,68,59,64],[57,63,69,55],[58,62,70,54],[57,66,68,61],[41,67,43,75],[35,57,26,60]]
function leg(i,x,y){
let [u,v,b,c,r]=legs[i]
line(x,y,u,v,5,0);line(x,y,u,v,4,1);line(x+1,y-1,u+1,v-1,3,2)
line(x+2,y-1,(x+u)/2+2,(v+y)/2-1,2,6);line(x+3,y-2,(x+u)/2+3,(v+y)/2-2,0,7)
brush(u,v,4,0);brush(u,v,3,2);brush(u+1,v-1,2,3)
armor(u,v,b,c,4);boot(b,c,r)}
function arm(i,x,y){
let [u,v,g,h]=arms[i]
line(x,y,u,v,4,0);line(x,y,u,v,3,1);line(x,y-1,u,v-1,2,2)
armor(u,v,g,h,3)
brush(g,h,4,0);brush(g,h,3,2);brush(g+1,h-1,2,3);px(g+1,h-2,4)
line(x-3,y+1,x+3,y-1,4,0);line(x-3,y,x+3,y-2,3,2);line(x-2,y-1,x+2,y-3,1,3)
line(x-4,y+3,x+3,y+1,1,14);line(x,y+1,x+4,y,0,15);px(x,y-3,4)
}
for(let i=0;i<8;i++){
a=blank(96,112)
let j=i%4,Y=[0,4,1,-3][j],X=[0,-1,0,1][j],x=44+X,y=69+Y
back=true;leg((i+4)%8,x+2,y);arm((i+4)%8,55+X,56+Y)
back=false
line(x,y,x+8,y-15,7,0);line(x,y,x+8,y-15,6,2)
line(x+3,y-1,x+10,y-12,4,5);line(x+5,y-2,x+11,y-11,3,6);line(x+7,y-4,x+12,y-11,1,7)
line(x-4,y-5,x+1,y-3,1,14);brush(x+12,y-12,3,13);brush(x+12,y-13,2,15)
leg(i,x-1,y)
arm(i,47+X,56+Y)
for(let v=28;v<56;v++)for(let u=32;u<68;u++){
let off=(96*v+u)*4
if(idle.data[off+3])a.data.set(idle.data.subarray(off,off+4),((v+Y-1)*96+u+8+X)*4)}
save('frames/pilot_run_0'+(i+1),a);PNG.bitblt(a,sheet,0,0,96,112,i*96,0)}
save('Pilot-Run',sheet)
