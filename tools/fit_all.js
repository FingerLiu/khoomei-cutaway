const fs=require("fs");const K=new Function(fs.readFileSync(__dirname+"/../core.js","utf8")+";return {areaFn,tract};")();
const {areaFn,tract}=K;
const BASE={base:3.2,phar:0,cav:0,cavPos:10,cavW:2,epi:0.8,cpPos:7,cpA:3.2,coPos:13.2,coA:3.2,frontA:3.2,lip:2.6};
function formants(a,step=10){const out=[];let p1=0,p2=0;for(let f=150;f<=4000;f+=step){const m=tract(a,f).mag;if(p1>p2&&p1>m)out.push(f-step);p2=p1;p1=m;}return out;}
const ART={
 low:{phar:-0.7,cpPos:5.5,cpA:1.0,cav:1.3,cavPos:12,cavW:2.6,coA:4,frontA:4,lip:3.4},
 ae:{phar:-0.3,cpPos:6,cpA:2.5,cav:0.6,cavPos:12.5,coPos:12.6,coA:2.5,frontA:3.5,lip:3.4},
 i:{phar:1.0,cpPos:6.5,cpA:5,cav:0,coPos:12.6,coA:0.4,frontA:1.2,lip:1.8},
 I:{phar:0.7,cpPos:6.5,cpA:4.5,cav:0,coPos:12.6,coA:0.8,frontA:1.6,lip:2.2},
 e:{phar:0.5,cpPos:6.5,cpA:4,coPos:12.6,coA:1.2,frontA:2,lip:2.4},
 E:{phar:0.0,cpPos:6.5,cpA:3.5,coPos:12.6,coA:1.8,frontA:2.6,lip:3.0},
 u:{phar:0.8,cpPos:8.5,cpA:0.5,cav:0.3,cavPos:12.5,coA:3.2,frontA:3,lip:0.3},
 U:{phar:0.5,cpPos:8.3,cpA:0.9,cav:0.3,cavPos:12.5,coA:3.2,frontA:3,lip:0.7},
 o:{phar:-0.3,cpPos:6.5,cpA:0.6,cav:1.2,cavPos:12.5,cavW:2.4,coA:3.2,frontA:3.2,lip:0.7},
 O:{phar:-0.4,cpPos:6.2,cpA:0.6,cav:1.3,cavPos:12.5,cavW:2.4,coA:3.4,frontA:3.4,lip:1.2},
 uu:{phar:1.2,cav:-0.7,cavPos:10.4,cavW:2,cpPos:8.44,cpA:1.6,coA:2.1,frontA:2.2,lip:1.2},
 gamma:{phar:0,cpPos:7.8,cpA:1.0,cav:0.3,cavPos:12,coA:3.2,frontA:3.2,lip:2.2},
 y:{phar:1.0,cpPos:6.5,cpA:5,cav:0,coPos:12.6,coA:0.4,frontA:1.2,lip:0.4},
 oe:{phar:0.5,cpPos:6.5,cpA:4,coPos:12.6,coA:1.2,frontA:2,lip:0.6},
 A:{phar:-0.4,cpPos:6,cpA:1.2,cav:0.6,cavPos:12,cavW:2.4,coA:3.4,frontA:3.4,lip:2.8}};
const SETS={
 zh:{a:['low',[800,1250,2600]],o:['o',[500,800,2500]],e:['gamma',[500,1150,2500]],i:['i',[290,2300,3000]],u:['u',[340,680,2400]],v:['y',[290,2000,2300]]},
 en:{i:['i',[270,2290,3010]],I:['I',[390,1990,2550]],E:['E',[530,1840,2480]],ae:['ae',[660,1720,2410]],A:['low',[730,1090,2440]],O:['O',[570,840,2410]],U:['U',[440,1020,2240]],u:['u',[300,870,2240]],V:['A',[640,1190,2390]]},
 tyv:{a:['low',[700,1250,2500]],e:['e',[450,1900,2550]],y:['uu',[350,1400,2400]],i:['i',[290,2250,2950]],o:['o',[480,850,2500]],oe:['oe',[430,1500,2300]],u:['u',[330,750,2300]],ue:['y',[290,1850,2250]]}};
const LIM={phar:[-0.75,1.3],cav:[-0.75,1.8],cavPos:[9.5,13],cavW:[1.5,3],cpPos:[5.5,8.5],cpA:[0.25,7],coPos:[12.4,14.2],coA:[0.25,4],frontA:[0.8,4],lip:[0.25,3.4]};
const keys=Object.keys(LIM);
function err(p,t){const F=formants(areaFn(p));if(F.length<3)return 9;return ((F[0]-t[0])/t[0])**2*2+((F[1]-t[1])/t[1])**2*2+((F[2]-t[2])/t[2])**2*0.3;}
let rs=987;const rnd=()=>{rs=(rs*1664525+1013904223)%4294967296;return rs/4294967296;};
const OUT={};
for(const L in SETS){OUT[L]={};for(const v in SETS[L]){const [art,T]=SETS[L][v];let p={...BASE,...ART[art]};const p0={...p};let e=err(p,T)+0;
 for(let it=0;it<900;it++){const q={...p};const k=keys[Math.floor(rnd()*keys.length)];const span=(LIM[k][1]-LIM[k][0])*0.12*(1-it/900+0.05);
  q[k]=Math.min(LIM[k][1],Math.max(LIM[k][0],q[k]+(rnd()*2-1)*span));let reg=0;for(const kk of keys)reg+=((q[kk]-p0[kk])/(LIM[kk][1]-LIM[kk][0]))**2;
  const e2=err(q,T)+0.02*reg;if(e2<e){p=q;e=e2;}}
 const o={};for(const k of keys)o[k]=+p[k].toFixed(2);OUT[L][v]=o;console.log(L,v,'->',formants(areaFn(p),5).slice(0,3).join('/'),'target',T.join('/'));}}
fs.writeFileSync(''+__dirname+'/../vowels_all.json',JSON.stringify(OUT));
