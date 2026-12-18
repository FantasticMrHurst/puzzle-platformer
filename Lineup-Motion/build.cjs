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
dir='Lineup-Motion/'
const source=n=>read('Lineup-Dialogue/1/art/'+n+'.png')
function pixel(a,w,h){
 let b=size(a,w,h)
 for(let i=0;i<b.data.length;i+=4){
 b.data[i+3]=b.data[i+3]>110?255:0
 for(let k=0;k<3;k++)b.data[i+k]=Math.min(255,Math.round(b.data[i+k]/17)*17)}
 return b
}
function head(n,X,Y,W,H,w,h,poly){
 let a=source(n),s=a.width/240,b=crop(a,Math.round(X*s),Math.round(Y*s),Math.round(W*s),Math.round(H*s))
 for(let j=0;j<b.height;j++)for(let i=0;i<b.width;i++){
 let x=i/s+X,y=j/s+Y,inside=false
 for(let m=0;m<poly.length;m++){
 let [u,v]=poly[m],[r,t]=poly[(m+1)%poly.length]
 if((v>y)!=(t>y)&&x<u+(r-u)*(y-v)/(t-v))inside=!inside}
 if(!inside)b.data[(j*b.width+i)*4+3]=0}
 return pixel(b,w,h)
}
const heads=[head('pilot-listen',0,0,225,194,30,26,[[0,0],[225,0],[225,180],[163,194],[72,177],[0,160]]),head('brute-question',75,0,108,100,28,26,[[75,0],[183,0],[183,85],[142,98],[85,92],[75,68]]),head('tinkerer-wave',61,0,169,111,43,28,[[61,0],[230,0],[230,62],[177,74],[148,109],[85,109],[77,65],[61,54]])]
const pet=['rest','launch','awake'].map((n,i)=>pixel(source('sidekick-'+n),[23,26,22][i],[34,38,36][i]))
let a
const ink=0x19152c,gold=0xffb73c,light=0xffefad,cyan=0x4fffff
const hues=[[0x2c1d43,0x58356d,0x9060a2],[0x62142f,0xb32337,0xf24b41],[0xab3914,0xfb7417,0xffbe45]],mint=[0x508483,0xa3d7b4,0xe2ffd0],skin=[0x434164,0x727ea2,0xa7b6cf],cream=[0x926040,0xe3b478,0xffedc6],dark=[0x241c33,0x453347,0x77515c]
function ball(x,y,w,h,col){
 for(let j=-h;j<=h;j++){let t=Math.round(w*Math.sqrt(1-j*j/(h*h)));rect(a,Math.round(x)-t,Math.round(y)+j,t*2+1,1,col)}
}
function orb(x,y,w,h,p){ball(x,y,w+1,h+1,ink);ball(x,y,w,h,p[0]);ball(x+1,y-1,w-1,h-1,p[1]);ball(x+1,y-h+2,Math.max(1,w-3),1,p[2])}
function line(x,y,u,v,r,c){
 let steps=Math.ceil(Math.hypot(u-x,v-y))+1
 for(let j=0;j<=steps;j++)dot(a,Math.round(x+(u-x)*j/steps),Math.round(y+(v-y)*j/steps),r,c)
}
function tube(x,y,u,v,r,p){
 line(x,y,u,v,r+1,ink);line(x,y,u,v,r,p[0]);line(x+1,y-1,u+1,v-1,r-1,p[1]);line(x+1,y-r+1,u+1,v-r+1,0,p[2])
}
const W=160,H=144,F=126,C=76,pi=Math.PI
function draw(k,m,i,n){
 a=blank(W,H)
 let t=i/n*2*pi,f=i/(n-1),s=Math.sin(t),c=Math.cos(t),idle=m==='idle',run=m==='run',jump=m==='jump',land=m==='land',brake=m==='brake',climb=m==='climb',wall=m.startsWith('wall'),carry=m.startsWith('carry'),walk=['push','pull','carry-run'].includes(m),slam=m.startsWith('slam'),push=['push','pull','brace'].includes(m),B=k===1,T=k===2,P=!B&&!T
 if(k===3){
 let j=idle?0:m==='hover'?2:m==='launch'?[0,1,2,2][i]:[2,2,1,0][i],p=pet[j]
 let z=idle?Math.round((1-s)/2):m==='hover'?16+Math.round(s*2):Math.round(16*(m==='launch'?f:1-f))
 put(a,p,C-p.width/2,F-p.height-z,true);return a}
 let pal=hues[k],glove=[hues[0],skin,cream][k],boot=[mint,dark,cream][k],stride=run?1:walk?.53:0
 let squash=land?[3,8,7,4,2,0][i]:brake?Math.round(5*(1-f)):jump?[5,3,0,-1,-2,-1,0,1,1,2,2][i]:0
 if(m==="wall-cling")squash=i;if(m==="brace")squash=5-i*3; if(m==="wall-kick")squash=-i;if(m==="wall-slide")squash=Math.round(s*2); if(m==="carry-idle")squash=Math.round(s);let swing=slam?[0,-.25,-.66,-1.16,-1.52,-1.52,-.8,.12,.83,.9,.87,.48,.2,0][i]:0
 let dip=slam?[0,2,4,1,-3,-4,-1,5,12,13,12,9,4,0][i]:0
 let y=F-[30,32,26][k]+squash+dip+(idle?Math.round(s):stride?Math.round((T?1.5:2.5)*Math.sin(2*t+.7)):0)
 let x=C+(m==="wall-kick"?-3*i:brake?-5:push?3:wall?4:0),lean=run?[7,5,15][k]:push?7:brake?-6:slam?Math.round(dip*.7):jump?3:0
 let X=x+lean,Y=y-[17,21,13][k]+(run&&T?4:0),ang=run||walk?t:0
 function leg(d){
 let phase=(m==="pull"?-ang:ang)+(d<0?pi:0),q=Math.cos(phase),r=Math.sin(phase)
 let foot=x+d*(B?11:7),fy=F-(B?8:6),kx=foot+2,ky=(y+fy)/2
 if(stride){
 foot=x+stride*(q*(B?21:19)+Math.min(0,r)*6);fy-=stride*(Math.max(0,-r)*[13,9,11][k]+Math.max(0,Math.abs(q)-.8)*15)
 kx=x+stride*(q*10+Math.max(0,-r)*10+4);ky=(y+fy)/2-stride*Math.max(0,q)*6
 }else if(jump||m==='fall'||m==='wall-kick'||m==='carry-air'){
 let h=jump?Math.sin(pi*f):m==="wall-kick"?1-f*.7:.7+.1*f
 foot+=d*8*h;fy-=h*(d>0?6:12);kx=foot+7;ky=(y+fy)/2-h*7
 }else if(climb){fy-=10+9*s*d;kx=foot+d*4;ky=fy-7}
 else if(wall){foot=C+17;fy-=d>0?14:0;kx=foot-9;ky=fy-9}
 else if(brake||push||land||slam){foot+=d*6;kx=foot+3;ky=Math.min(y+6,fy-7)}
 tube(x+d*5,y,kx,ky,B?7:4,T?dark:B?dark:pal)
 tube(kx,ky,foot,fy,B?6:4,boot)
 orb(foot+2,fy,B?9:6,4,boot)
 line(foot-(B?6:4),fy+4,foot+(B?10:8),fy+4,1,ink)
 if(!B)ball(kx,ky,2,2,gold)
 }
 let hammer
 if(B&&!push&&!climb&&!wall){
 let ax=X+1,ay=Y+12,theta=-.43
 if(run){theta=-.24+.32*c;ay+=3*s}
 if(jump){ax+=Math.sin(pi*f)*10;ay-=Math.sin(pi*f)*31;theta=-.35-.2*Math.sin(pi*f)}
 if(slam){theta=swing-.43;ay+=dip*.6;if(i>=8&&i<=10){theta=m==='slam-floor'?.73:0;ay=m==='slam-floor'?F-37:Y+3;ax=C+11}}
 let v=[Math.cos(theta),Math.sin(theta)]
 hammer=l=>[ax+l*v[0],ay+l*v[1]]
 }
 function arm(d){
 let u=X+d*(B?13:T?15:7),v=Y+2,g=u+d*3,h=v+(B?23:T?14:19),e=u+d*3,l=v+10
 if(hammer){[g,h]=hammer(d>0?-9:13);e=u+d*3;l=h+5}
 else if(m==="brace"){g=X+d*13;h=Y-29;e=u+d*7;l=Y-9}
 else if(push||carry){g=C+(push?31:23);h=Y+(push?5:12)+d*4;e=(g+u)/2;l=h+4}
 else if(climb){g=C+d*11;h=Y-9+s*d*12;e=g+d*4;l=h+10}
 else if(wall){g=C+22;h=Y+d*9;e=g-10;l=h+6}
 else if(m==='ladder'){g=X+d*11;h=Y+10-24*Math.sin(pi*f);l=h+7}
 else if(m==='shock'){g=X+d*(19+i%2*4);h=Y-10+i%2*7;e=g;l=Y+3}
 else if(run&&T){g=X-37+d*5;h=Y-7+d*10+2*s;e=(g+u)/2;l=(v+h)/2+2}
 else if(run){g=X-d*c*20;h=Y+9+d*c*9;e=u-d*c*11;l=Y+13}
 else if(jump||m==='fall'||brake){g=X+d*19;h=Y+d*7-(jump?Math.sin(pi*f)*11:1);e=u+d*7;l=h+5}
 if(m==="wall-kick"){g=X-13*d;h=Y+10*d;e=X-10*d;l=Y+6}let z=B?6:3
 tube(u,v,e,l,z,B?skin:T?dark:pal);tube(e,l,g,h,z,B?skin:T?cream:mint)
 orb(u,v,B?9:T?7:5,B?7:4,pal);ball(u,v+4,B?8:4,1,gold)
 orb(g,h,B?6:T?5:3,B?5:4,glove)
 }
 leg(1);arm(1);leg(-1)
 orb(x,y,B?13:T?12:7,6,dark)
 tube(x,y-3,X,Y,B?12:T?11:7,pal)
 orb(X,Y+4,B?16:T?15:8,B?10:7,pal)
 if(P)ball(X+2,Y+9,4,5,0x20ccc8)
 ball(X+5,Y+4,3,3,gold);ball(X+5,Y+4,1,2,cyan)
 let hd=heads[k],hx=X+(T&&run?3:1),hy=Y-(T?21:23)
 if(climb){orb(hx,hy+12,T?19:12,12,T?pal:B?dark:mint);ball(hx,hy+15,8,2,gold)}
 else put(a,hd,hx-hd.width/2,hy,B||T)
 if(hammer){
 let [u,v]=hammer(-25),[g,h]=hammer(34)
 tube(u,v,g,h,2,dark)
 tube(g-10,h,g+10,h,10,pal);for(let z of [-10,10])tube(g+z,h-9,g+z,h+9,3,[0xa04b20,gold,light]);rect(a,Math.round(g)-4,Math.round(h)-9,9,19,gold);rect(a,Math.round(g)-3,Math.round(h)-7,7,15,ink);rect(a,Math.round(g)-2,Math.round(h)-6,5,13,cyan)
 arm(1)}
 arm(-1)
 if(carry){tube(C+20,Y+12,C+31,Y+12,5,dark);rect(a,C+27,Math.round(Y)+8,4,9,cyan)}
 if(m==='shock')for(let j of [-1,1]){let u=X+j*(26+i%3);line(u,Y-20,u-j*5,Y-10,1,cyan);line(u-j*5,Y-10,u,Y-11,1,cyan);line(u,Y-11,u-j*6,Y,1,cyan)}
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
