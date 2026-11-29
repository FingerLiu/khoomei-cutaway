const fs=require("fs");const K=new Function(fs.readFileSync(__dirname+"/../core.js","utf8")+";return {areaFn,tract,dB,focusScore,refine,LIP_R,CP_R,sourceSpectrum,N,DX};")();
const {areaFn,tract,dB,focusScore,refine,LIP_R,CP_R}=K;
const BASE={base:3.2,phar:0,cav:0,cavPos:10,cavW:2,epi:0.8,cpPos:7,cpA:3.2,coPos:13.2,coA:3.2,frontA:3.2,lip:2.6};
const P={
  vowel:{...BASE},
  khoomei:{...BASE,epi:0.5,coA:0.3,frontA:3,cav:0.7,cavPos:12.0,cavW:1.0},
  sygyt:{...BASE,epi:0.5,coA:0.04,frontA:2,cav:0.9,cavPos:12.0,cavW:1.0},
  kargyraa:{...BASE,epi:0.55,phar:-0.6,cav:0.9,cavPos:11.5,cavW:2.4,lip:1.5}
};
function formants(a){const out=[];let p1=0,p2=0;for(let f=100;f<=5000;f+=5){const m=tract(a,f).mag;if(p1>p2&&p1>m)out.push([f-5,Math.round(dB(p1))]);p2=p1;p1=m;}return out;}
for(const k in P)console.log(k,formants(areaFn(P[k])).slice(0,5).map(x=>x.join('/')).join('  '));
function global(p,ft,f0){let best=null;for(let i=0;i<20;i++)for(let j=0;j<22;j++){const lip=LIP_R[0]*Math.pow(LIP_R[1]/LIP_R[0],i/19),cpA=CP_R[0]*Math.pow(CP_R[1]/CP_R[0],j/21);const s=focusScore({...p,lip,cpA},ft,f0);if(!best||s>best.s)best={lip,cpA,s};}return refine(p,ft,f0,best.lip,best.cpA,0.08,4);}
const TAB={};
for(const k of ['sygyt','khoomei']){const p=P[k],f0=150;const rows={};const start=global(p,1350,f0);rows[1350]=start;
  let cur=start;for(let ft=1400;ft<=2000;ft+=50){cur=refine(p,ft,f0,cur.lip,cur.cpA,0.07,5);rows[ft]=cur;}
  cur=start;for(let ft=1300;ft>=800;ft-=50){cur=refine(p,ft,f0,cur.lip,cur.cpA,0.07,5);rows[ft]=cur;}
  TAB[k]=Object.keys(rows).map(Number).sort((a,b)=>a-b).map(ft=>[ft,+rows[ft].lip.toFixed(3),+rows[ft].cpA.toFixed(3)]);
  for(const [ft,lip,cpA] of TAB[k]){const a=areaFn({...p,lip,cpA});const g=dB(tract(a,ft).mag),n=Math.max(dB(tract(a,ft-150).mag),dB(tract(a,ft+150).mag));if(ft%150==0)console.log(' ',k,ft,'lip',lip,'cpA',cpA,'gain',g.toFixed(1),'Δ1',(g-n).toFixed(1),formants(a).slice(0,4).map(x=>x.join('/')).join(' '));}
}
fs.writeFileSync(__dirname+"/../tables.json",JSON.stringify(TAB));
