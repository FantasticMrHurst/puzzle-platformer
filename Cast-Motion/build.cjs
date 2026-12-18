const fs=require('fs'),{PNG}=require(process.cwd()+'/node_modules/playwright-core/lib/utilsBundle.js')
let dir;const art={},read=p=>PNG.sync.read(fs.readFileSync(p)),file=k=>read('generated_images/'+fs.readdirSync('generated_images').find(f=>f.startsWith('exec-'+k)))
const blank=(width,height)=>new PNG({width,height}),save=(p,a)=>fs.writeFileSync(dir+p+'.png',PNG.sync.write(a))
function rect(a,x,y,w,h,c,alpha=255){for(let j=Math.max(0,y);j<Math.min(a.height,y+h);j++)for(let i=Math.max(0,x);i<Math.min(a.width,x+w);i++){let n=(j*a.width+i)*4;a.data[n]=c>>16;a.data[n+1]=c>>8;a.data[n+2]=c;a.data[n+3]=alpha}}
function dot(a,x,y,r,c,t=255){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(i*i+j*j<=r*r)rect(a,x+i,y+j,1,1,c,t)}
function crop(a,x,y,w,h){let b=blank(w,h);PNG.bitblt(a,b,x,y,w,h,0,0);return b}
function size(a,w,h){let b=blank(w,h)
for(let j=0;j<h;j++)for(let i=0;i<w;i++){
let r=0,g=0,v=0,z=0
for(let l=0;l<4;l++)for(let k=0;k<4;k++){
let x=Math.floor((i+(k+.5)/4)*a.width/w),y=Math.floor((j+(l+.5)/4)*a.height/h),n=(y*a.width+x)*4,t=a.data[n+3]
r+=a.data[n]*t;g+=a.data[n+1]*t;v+=a.data[n+2]*t;z+=t
}
if(z)b.data.set([r/z,g/z,v/z,z/16],(j*w+i)*4)
}return b}
const write=(n,v)=>fs.writeFileSync(dir+n+'.json',JSON.stringify(v,null,2))
function trim(a){
let x=a.width,y=a.height,r=0,b=0
for(let j=0;j<a.height;j++)for(let i=0;i<a.width;i++)if(a.data[(j*a.width+i)*4+3]>96){x=Math.min(x,i);y=Math.min(y,j);r=Math.max(r,i);b=Math.max(b,j)}
return crop(a,x,y,r-x+1,b-y+1)}
function put(a,b,x,y,flip=false){
if(typeof b==='string')b=art[b]
x=Math.round(x);y=Math.round(y)
for(let j=Math.max(0,-y);j<Math.min(a.height-y,b.height);j++)for(let i=Math.max(0,-x);i<Math.min(a.width-x,b.width);i++){
let s=(j*b.width+(flip?b.width-1-i:i))*4,d=((j+y)*a.width+x+i)*4,t=b.data[s+3]/255
if(!t)continue
let u=(1-t)*a.data[d+3]/255
for(let k=0;k<3;k++)a.data[d+k]=Math.round((a.data[d+k]*u+b.data[s+k]*t)/(t+u))
a.data[d+3]=Math.round(255*(t+u))
}}
dir='Cast-Motion/'
const W=160,H=144,F=126,C=76,pi=Math.PI
const src=['pilot_E','brute_M','tinkerer_F'].map(n=>read(dir+'source/'+n+'_idle.png'))
const pet=read(dir+'sidekick.png')
function part(img,pts){
 const p=blank(96,112)
 for(let y=0;y<112;y++)for(let x=0;x<96;x++){
 let ok=false
 for(let i=0;i<pts.length;i+=2){
 let u=pts[i],v=pts[i+1],a=pts[(i+2)%pts.length],b=pts[(i+3)%pts.length]
 if((v>y)!=(b>y)&&x<u+(a-u)*(y-v)/(b-v))ok=!ok}
 let off=(96*y+x)*4
 if(ok)p.data.set(img.data.subarray(off,off+4),off)
 }return p
}
const rigs=src.map((a,k)=>{
const cut=p=>part(a,p),box=(x,y,u,v)=>cut([x,y,u,y,u,v,x,v])
if(!k)return {
body:cut([25,20,76,20,76,57,57,57,57,69,58,73,46,73,46,62,39,62,39,55,25,55]),
arm:cut([39,60,46,61,38,80,29,80,29,64]),leg:cut([44,69,51,70,48,80,45,95,29,96,30,80,41,78]),foot:box(28,82,46,96)}
if(k===1)return{
body:cut([16,10,59,10,59,38,68,43,68,50,62,55,61,69,37,69,38,54,18,49]),
arm:cut([24,50,37,53,32,64,39,79,29,85,20,80,15,59]),
leg:cut([39,66,52,66,49,95,28,96,28,84,39,80]),foot:box(29,83,46,96),
hammer:box(60,13,91,38),pom:box(68,84,82,96)}
return{body:cut([18,23,75,23,75,60,64,62,65,75,31,76,29,64,17,62]),
arm:cut([10,57,25,59,31,83,9,88]),leg:box(28,75,47,96),foot:box(28,84,47,96)}
})
for(let r of rigs)r.leg.data.fill(0,84*96*4)
const hand=part(src[1],[22,69,38,69,38,81,23,81])
function draw(k,m,i,n){
 if(k===3){let z={idle:0,launch:8,hover:12,settle:20}[m]+i;return crop(pet,z%8*W,Math.floor(z/8)*H,W,H)}
 const a=blank(W,H),b=src[k],p=rigs[k],P=k===0,B=k===1,T=k===2
 const t=i*2*pi/n,s=Math.sin(t),f=i/(n-1),j=Math.sin(f*pi),run=m==='run',walk=['carry-run','push','pull'].includes(m),jump=m==='jump',air=jump||['fall','carry-air','wall-kick'].includes(m),wall=m==='wall-cling'||m==='wall-slide',climb=m==='climb',slam=m.startsWith('slam'),carry=m.startsWith('carry')
 function place(img,u,v,x,y,angle=0,scale=1){
 let cos=Math.cos(angle)/scale,sin=Math.sin(angle)/scale
 x=Math.round(x)+28;y=Math.round(y)+30
 for(let r=0;r<H;r++)for(let q=0;q<W;q++){
 if(img===p.leg&&r>=120)continue;let U=Math.round(u+(q-x)*cos+(r-y)*sin),V=Math.round(v-(q-x)*sin+(r-y)*cos)
 if(U<0||U>=96||V<0||V>=112)continue
 let o=(V*96+U)*4
 if(img.data[o+3])a.data.set(img.data.subarray(o,o+4),(r*W+q)*4)
 }}
 if(m==='idle'){
 let dy=[0,0,-1,-1,-1,0,0,0][i],v=[72,69,76][k]
 put(a,crop(b,0,0,96,v),28,30+dy);put(a,crop(b,0,v,96,112-v),28,30+v)
 if(dy)put(a,crop(b,0,v-1,96,1),28,30+v-1)
 return a}
 const shade=(x,y)=>{let o=(96*y+x)*4;return b.data[o]*65536+b.data[o+1]*256+b.data[o+2]}
 const ink=shade(...[[39,44],[32,32],[32,44]][k]),joint=shade(...[[45,74],[44,72],[39,80]][k])
 function rod(x,y,X,Y,r,c){
 let d=Math.ceil(Math.hypot(X-x,Y-y))+1
 for(let h=0;h<=d;h++)dot(a,28+Math.round(x+(X-x)*h/d),30+Math.round(y+(Y-y)*h/d),r,c)}
 let dy=run||walk?Math.round(2*Math.sin(t*2+.6)):jump?[5,3,0,-1,-2,-2,-1,0,1,1,2][i]:m==='land'?[3,7,6,4,2,0][i]:m==='brake'?Math.round(4*(1-f)):slam?[0,2,3,1,-2,-4,-3,4,10,11,10,7,4,0][i]:m==='brace'?4-3*i:Math.round(s)
 let lean=run?[.15,.12,.35][k]:walk?.1:m==='brake'?-.19:slam?dy*.027:wall?.12:jump?.09:0
 let x=48,y=[71,67,74][k]+dy
 const A=[59,46,55][k],pivot=[71,67,74][k],X=x+Math.round((pivot-A)*Math.sin(lean)),Y=A+dy+(run&&T?5:0)
 function leg(d){
 let phase=t*(m==='pull'?-1:1)+(d<0?pi:0),r=Math.sin(phase),q=Math.cos(phase),l=run?1:walk?.52:0
 let fx=x+d*[10,12,11][k],fy=95,angle=0
 if(l){fx=x+Math.round(l*(q*19+Math.min(r,0)*6));fy-=Math.round(l*(Math.max(-r,0)*[15,10,12][k]+3*Math.max(0,1-4*Math.abs(r))));angle=-.62*Math.max(0,-r)*l}
 if(air){let v=jump?j:.6+.3*f;fx+=d*7*v;fy-=v*(d>0?6:12);angle=-v*.36}
 if(climb)fy-=10+8*d*s
 if(wall){fx=67;fy-=d===1?12:1}
 if(m==='brake'||m==='land'||slam)fx+=d*4
 let u=[37,36,37][k],v=95,hx=x+d*6,hy=y-2
 let dx=fx-hx,dh=fy-8-hy,rot=Math.atan2(-dx,dh)+.15
 rod(hx,hy,fx,fy-7,B?7:4,joint)
 place(p.leg,u,84,fx,fy-10,Math.max(-.8,Math.min(.8,rot)),Math.min(1.24,Math.max(.65,Math.hypot(dx,dh)/(84-pivot))))
 place(p.foot,u,95,fx,fy-Math.ceil(Math.abs(angle)*9),angle)
 }
 leg(1);leg(-1)
 let theta=run?1.13+.23*Math.cos(t):jump?.38+.45*j:.15
 let ax=X+10,ay=Math.min(58,Y+14)
 if(jump){ax+=j*12;ay-=j*22}
 if(slam){theta=[.16,.12,-.1,-.42,-.65,-.67,-.2,.76,1.56,1.56,1.56,1.3,.67,.16][i];ay+=dy*.5;ax+=dy*.6;if(i>=8&&i<=10){theta=m==='slam-floor'?2.25:1.55;ax=65;ay=m==='slam-floor'?58:52}}
 if(slam&&i>=8&&i<=10&&m==="slam-floor")ay=55
 const grip=l=>[ax+Math.sin(theta)*l,ay-Math.cos(theta)*l]
 const hammer=B&&!climb&&!['push','pull','brace'].includes(m)
 function arm(d){
 let u=[42,29,22][k],v=[61,53,60][k],len=[15,24,18][k],sx=X+d*[7,15,18][k],sy=Y+3
 let gx=sx+d*4,gy=sy+len
 if(run){gx=X-d*Math.cos(t)*20;gy=Y+11+d*Math.cos(t)*7}
 if(T&&run){gx=X-39+d*7;gy=Y-7+d*8+2*s}
 if(air){gx=X+d*21;gy=Y+d*7-8*j}
 if(wall){gx=69;gy=Y+d*8}
 if(climb){gx=X+d*12;gy=Y-7+s*d*10}
 if(m==='ladder'){gx=X+d*12;gy=Y+12-28*j}
 if(m==='brace'){gx=X+d*16;gy=Y-26}
 if(m==='push'||m==='pull'){gx=75;gy=Y+7+d*5}
 if(carry){gx=72;gy=Y+14+d*4}
 if(m==='shock'){gx=X+d*(26+i%2*4);gy=Y-9+i%2*7}
 if(hammer)[gx,gy]=grip(d>0?11:-8)
 let rot=Math.atan2(sx-gx,gy-sy)-(P?.35:B?-.15:.04)
 rod(sx,sy,gx,gy,B?6:3,ink)
 place(p.arm,[36,31,21][k],[76,77,78][k],gx,gy,rot)
 }
 rod(x,y-2,X,Y+3,B?9:P?4:9,joint)
 if(!hammer)arm(1)
 place(p.body,48,A,X,Y,lean)
 if(hammer){
 const [u,v]=grip(-27),[g,h]=grip(32)
 rod(u,v,g,h,3,shade(73,69));rod(u,v,g,h,1,shade(75,69))
 place(p.pom,74,89,u,v,theta)
 place(p.hammer,74,26,g,h,theta)
 }
 if(hammer){let [u,v]=grip(11);rod(X+11,Y+6,u,v,6,shade(30,58));place(hand,31,77,u,v)}
 arm(-1)
 if(carry){rod(68,Y+15,82,Y+15,5,ink);rod(80,Y+12,80,Y+18,1,0x36ffff)}
 if(m==='shock')for(let d of [-1,1]){let z=X+d*(30+i%3);rod(z,Y-19,z-d*6,Y-8,1,0x66ffff);rod(z-d*6,Y-8,z,Y-9,1,0x66ffff);rod(z,Y-9,z-d*6,Y,1,0x66ffff)}
 return a
}
let all={},preview=blank(8*W,4*H)
for(let [k,name] of ['pilot','brute','tinkerer','sidekick'].entries()){
 let clips=k===3?{idle:8,launch:4,hover:8,settle:4}:{idle:8,run:12,brake:5,jump:11,fall:2,land:6,climb:8,...[{ 'wall-cling':2,'wall-slide':4,'wall-kick':4,ladder:8},{push:8,pull:8,brace:4,'slam-floor':14,'slam-wall':14},{'carry-idle':4,'carry-run':8,'carry-air':4,shock:8}][k]}
 let sheet=blank(W*8,H*Math.ceil(Object.values(clips).reduce((a,b)=>a+b)/8)),index=0
 all[name]={}
 for(let [m,n] of Object.entries(clips)){
 all[name][m]={start:index,count:n,ms:m==='idle'?165:m==='run'?[50,65,36][k]:m==="jump"?42:m.startsWith('slam')?52:75}
 for(let i=0;i<n;i++){
 let b=draw(k,m,i,n);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(b.data[(y*W+x)*4+3]&&(x===0||y===0||y===H-1||x===W-1))throw Error(name+m+i);put(sheet,b,index%8*W,Math.floor(index/8)*H);index++
 if((m==='run'||m==='hover')&&i%3===0)put(preview,b,Math.floor(i/3)*W,k*H)
 if(i===0&&m==='idle')put(preview,b,4*W,k*H)
 if(i===Math.floor(n/2)&&m==='jump')put(preview,b,5*W,k*H)
 if(i===0&&m==='climb')put(preview,b,6*W,k*H)
 if(i===0&&m==='land')put(preview,b,7*W,k*H)
 }}
 save(name,sheet)
}
write('clips',{width:W,height:H,anchor:[C,F],columns:8,all});save('review',preview)
