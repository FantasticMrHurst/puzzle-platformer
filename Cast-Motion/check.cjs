const fs=require('fs'),{PNG}=require(process.cwd()+'/node_modules/playwright-core/lib/utilsBundle.js'),meta=JSON.parse(fs.readFileSync('Cast-Motion/clips.json'))
for(const [n,clips] of Object.entries(meta.all)){
let a=PNG.sync.read(fs.readFileSync('Cast-Motion/'+n+'.png'))
for(const [m,c] of Object.entries(clips)){
let frames=[],max=0,low=144
for(let j=c.start;j<c.start+c.count;j++){
let p=new Set()
for(let y=0;y<144;y++)for(let x=0;x<160;x++){
let alpha=a.data[((Math.floor(j/8)*144+y)*a.width+j%8*160+x)*4+3]
if(alpha){p.add(y*160+x);max=Math.max(max,y);low=Math.min(low,y);if(!x||!y||x===159||y===143||alpha!==255)throw Error(m)}}
if(!p.size)throw Error(m);frames.push(p)}
let diffs=frames.map((p,i)=>{let q=frames[(i+1)%frames.length];return Math.round(100*(1-[...p].filter(v=>q.has(v)).length*2/(p.size+q.size)))})
console.log(n,m,c.count,low,max,Math.max(...diffs.slice(0,-1)),diffs.at(-1))}}
for(let n of ['pilot_E','brute_M','tinkerer_F']){
let read=k=>PNG.sync.read(fs.readFileSync('Cast-Motion/'+k+'.png')),a=read('source/'+n+'_idle'),b=read(n.split('_')[0]),diff=0
for(let y=0;y<112;y++)for(let x=0;x<96;x++)for(let j=0;j<4;j++)diff+=a.data[(y*96+x)*4+j]!==b.data[((y+30)*b.width+x+28)*4+j]
console.log(n,'idle RGBA differences',diff)}
