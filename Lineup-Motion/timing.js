function stage(ms){
 const t=ms%5400
 const move=t>=800&&t<3900
 return ['pilot','brute','tinkerer','sidekick'].map((name,j)=>{
 let clip='idle',elapsed=t
 if(j===3){
 if(t>=800&&t<1100){clip='launch';elapsed=t-800}
 else if(t>=1100&&t<4120){clip='hover';elapsed=t-1100}
 else if(t>=4120&&t<4420){clip='settle';elapsed=t-4120}
 }else if(move){clip='run';elapsed=t-800}
 else if(t>=3900&&t<4275){clip='brake';elapsed=t-3900}
 let dx=Math.min(1,Math.max(0,(t-800-(j===3?220:0))/3100))*144
 return [name,clip,elapsed,[68,238,440,377][j]+Math.round(dx),119]
 })
}
