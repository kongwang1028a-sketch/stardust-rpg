/* ===== 造型：髮型、眼睛、髮色、瞳色。存成一小串字，例如 c0003410 ===== */
const HAIRS=[['knight','蓬鬆翹髮'],['archer','俐落短髮'],['spike','沖天刺髮'],['part','中分'],['slick','後梳'],['bob','鮑伯短髮'],['mage','柔順長髮'],['healer','側綁捲髮'],['pony','高馬尾'],['twin','雙馬尾'],['wave','長捲髮'],['braid','側編辮'],['bun','丸子頭']];
const EYEL=[['round','圓亮'],['sharp','銳利'],['gentle','溫柔'],['cat','貓眼'],['cool','冷酷'],['star','星星'],['smile','笑瞇'],['slim','細長']];
const HCOL=[['金','#f7c65a'],['銀白','#ece8f6'],['黑','#3b3440'],['棕','#8a5a34'],['紅','#c8452f'],['橘','#f0944a'],['粉','#f5a3bd'],['紫','#8a63c4'],['藍','#4a78c8'],['青綠','#5fb0a6'],['綠','#7fa84a']];
const ECOL=[['藍','#2a62b8'],['紫','#7440b8'],['綠','#3a8f52'],['紅','#b8323a'],['金','#c08a1e'],['棕','#7a4a22'],['青','#23909a'],['粉','#c84a86']];
const shd=(h,k,s=0)=>{const c=C3(h),o={};if(k<1){c.multiplyScalar(k);c.getHSL(o);c.setHSL((o.h+s+1)%1,Math.min(1,o.s*1.18),o.l)}else{c.getHSL(o);c.setHSL((o.h+s+1)%1,o.s*.95,clamp(o.l*k,.03,.95))}return'#'+c.getHexString()};
const hairK=h=>{const l={};C3(h).getHSL(l);const d=l.l<.3;return{hair:h,hairD:shd(h,d?.74:.80,-.015),hairK:shd(h,d?.5:.52,-.03),cap:shd(h,d?.62:.66,-.02)}};
const irisK=h=>[shd(h,.62),h,shd(h,1.5),shd(h,2.1),shd(h,.5),shd(h,.36)];
const LKD={sword:[0,0,0,0,0,0,5,5,5],mage:[6,0,0,0,1,0,5,5,5],archer:[1,0,0,0,0,0,5,5,5],thief:[1,0,0,0,1,0,5,5,5],priest:[6,0,0,0,1,0,5,5,5],monk:[1,0,0,0,0,0,5,5,5]};
/* [髮型, 眼睛, 髮色+1, 瞳色+1, 長睫毛, 不戴帽子, 眼睛高度, 眼距, 眼睛大小]；後三個 0–10、5＝預設，都是預設就不寫；0 號顏色＝職業原本的顏色 */
const lkS=a=>'c'+(a.slice(6).every(v=>v===5)?a.slice(0,6):a).map(v=>v.toString(36)).join(''),lkE=a=>a.slice(6).map(v=>v-5);
const lkP=(s,cls)=>{const m=typeof s==='string'&&/^c([0-9a-z]{6}(?:[0-9a]{3})?)$/.exec(s),a=m&&[...(m[1]+'555').slice(0,9)].map(c=>parseInt(c,36));return a&&a[0]<HAIRS.length&&a[1]<EYEL.length&&a[2]<=HCOL.length&&a[3]<=ECOL.length&&a[4]<2&&a[5]<2?a:(LKD[cls]||LKD.sword).slice()};
const lkOk=s=>typeof s==='string'&&lkS(lkP(s))===s;
function lkOpt(cls,s){const a=lkP(s,cls),b=PEOPLE[cls],K=a[2]?hairK(HCOL[a[2]-1][1]):{},face={...(b.face||{}),eye:EYEL[a[1]][0],girl:a[4],ep:lkE(a)};if(a[2])face.brow=K.hairK;if(a[3])face.iris=irisK(ECOL[a[3]-1][1]);return{K,face,nohat:a[5],hair:HAIRS[a[0]][0],hs:HAIRS[a[0]][0]==='archer'?1:0}}
