/* ---------- 新職業與二轉技能 ---------- */
const BUFFS={guard:{name:'聖盾',t:12},haste:{name:'疾風',t:14},veil:{name:'殺意',t:12},bless:{name:'祝福',t:20},focus:{name:'氣功',t:14}};
function addBuff(id){if(!S||S.hp<=0||!BUFFS[id])return;P.bf[id]=now+BUFFS[id].t;recalc();const p=P.g.position;pillar(p.x,p.z,{guard:0xffe08a,haste:0x9dffb0,veil:0xb06aff,bless:0xfff0b0,focus:0xff9a4a}[id],1);fText(p,BUFFS[id].name,'heal',3)}
const hasBuff=id=>!!P&&P.bf&&P.bf[id]>now;
function tickBuffs(){let c=false;for(const k in P.bf)if(P.bf[k]<=now){delete P.bf[k];c=true}if(c)recalc();const h=Object.keys(P.bf).map(k=>`${BUFFS[k].name} ${Math.ceil(P.bf[k]-now)}`).join('　');if(h!==tickBuffs.h){tickBuffs.h=h;$('bfTxt').textContent=h;$('bfTxt').hidden=!h}}
const PILG=new THREE.CylinderGeometry(1,1,1,16,1,true);geo.pil=PILG;
function pillar(x,z,col,r=1,h=5,life=.7){const m=new THREE.Mesh(PILG,new THREE.MeshBasicMaterial({color:col,transparent:true,side:THREE.DoubleSide,depthWrite:false}));fx(m,life,(o,k)=>{o.position.set(x,h/2,z);o.scale.set(r*(1-k*.35),h,r*(1-k*.35));o.material.opacity=.34*(1-k)})}
function healParty(v){S.hp=Math.min(D.maxhp,S.hp+v);const p=P.g.position;fText(p,'+'+v,'heal',2.8);pillar(p.x,p.z,0x9dffb0,1);AU.fx('healing')}
/* 只有畫面效果，自己和隊友放招都用這個 */
function jobFx(id,from,c,r){const f=from;if(id==='fan'){ringFx(f.x,f.z,r,0xd8c8ff,.4);for(let i=0;i<10;i++){const a=i/10*PI*2,m=mesh(geo.arrow,0xdfe4ee);m.rotation.y=-a+PI/2;fx(m,.32,(o,k)=>o.position.set(f.x+Math.cos(a)*r*k,1,f.z+Math.sin(a)*r*k))}}
  else if(id==='quake'){ringFx(f.x,f.z,r,0xffb347,.5);ringFx(f.x,f.z,r*.6,0xfff0c0,.35);burst(f.x,.3,f.z,0xa8855a,14,.2)}
  else if(id==='holyblade'&&c){pillar(c.x,c.z,0xffe9a0,1.6,7);ringFx(c.x,c.z,r,0xffd76a,.5)}
  else if(id==='judge'&&c){ringFx(c.x,c.z,r,0xfff0b0,.7);for(let i=0;i<6;i++)setTimeout(()=>S&&pillar(c.x+rnd(-r,r)*.6,c.z+rnd(-r,r)*.6,0xfff3c0,.7,8,.5),i*70)}
  else if(id==='meteor'&&c){AU.fx('meteor');const b=mesh(geo.spark,0xff7a2f,true);b.scale.setScalar(1.1);fx(b,.55,(o,q)=>o.position.set(c.x+(1-q)*5,.6+(1-q)*14,c.z-(1-q)*5));setTimeout(()=>{if(!S)return;ringFx(c.x,c.z,r+1,0xff9a3c,.55);burst(c.x,.8,c.z,0xff7a2f,22,.28)},540)}
  else if(id==='nova'){ringFx(f.x,f.z,r,0xbfeaff,.6);ringFx(f.x,f.z,r*.7,0xffffff,.45);burst(f.x,.8,f.z,0xbfeaff,20,.18)}
  else if(id==='snipe'&&c){burst(c.x,1.2,c.z,0x9dffb0,16,.18);ringFx(c.x,c.z,1.8,0x9dffb0,.35)}
  else if(id==='shadow'&&c)for(let i=0;i<5;i++)setTimeout(()=>S&&burst(c.x+rnd(-.5,.5),rnd(.6,1.6),c.z+rnd(-.5,.5),0xb06aff,5,.13),i*80);
  else if(id==='dragon'&&c){pillar(c.x,c.z,0xff8a3a,1.2,8);ringFx(c.x,c.z,2.6,0xffb347,.5);burst(c.x,1.2,c.z,0xffd23f,16,.2)}
  else if((id==='combo'||id==='stab')&&c)burst(c.x,1,c.z,id==='combo'?0xffc46a:0xd8c8ff,8,.13);
  else if(id==='holy'&&c){burst(c.x,1,c.z,0xfff0b0,10,.16);ringFx(c.x,c.z,1.3,0xffe9a0,.35)}}
/* 影襲：0.2 秒左右滑到目標身邊，到了才出刀 */
function dashStep(dt){const h=P.dash,p=P.g.position;h.t+=dt;const k=Math.min(1,h.t/h.len),e=k*k*(3-2*k);p.x=h.x+(h.tx-h.x)*e;p.z=h.z+(h.tz-h.z)*e;P.k3.update(dt,'run',2.2,.36);if((h.n-=dt)<=0&&k<1){h.n=.045;burst(p.x,.8,p.z,0x8f7fc0,2,.13)}if(k>=1){P.dash=null;collide(p,.4);h.hit()}}
/* 出招：回傳 true 表示已處理 */
function jobSkill(id,t,sk,mult){const pp=P.g.position,phys=(m,k,o={})=>!m.dead&&dealDamage(m,D.atk*k,{skill:1,...o}),mag=(m,k)=>!m.dead&&dealDamage(m,D.matk*k,{magic:1}),later=(ms,f)=>setTimeout(()=>{if(S&&S.hp>0)f()},ms);
  switch(id){
  case'stab':{const q=t.g.position,l=dist(pp,q),k=Math.max(0,l-t.d.r-1.1)/Math.max(.01,l),go=l*k,hit=()=>{if(!S||S.hp<=0)return;P.k3.swing();if(!t.dead){face(t.g.position);jobFx(id,pp,t.g.position);phys(t,mult)}};if(go<.4)hit();else P.dash={x:pp.x,z:pp.z,tx:pp.x+(q.x-pp.x)*k,tz:pp.z+(q.z-pp.z)*k,t:0,n:0,len:clamp(go/26,.13,.26),hit};return true}
  case'fan':case'quake':jobFx(id,pp,null,sk.radius);monsIn(pp,sk.radius).forEach(m=>phys(m,mult));return true;
  case'combo':for(let i=0;i<3;i++)later(i*130,()=>{if(!t.dead){if(i)P.k3.swing();jobFx(id,pp,t.g.position);phys(t,mult/3)}});return true;
  case'dragon':jobFx(id,pp,t.g.position);phys(t,mult);return true;
  case'shadow':jobFx(id,pp,t.g.position);for(let i=0;i<5;i++)later(i*80,()=>phys(t,mult/5));return true;
  case'holy':shoot('holy',t,()=>{jobFx(id,pp,t.g.position);mag(t,mult)},P,1);return true;
  case'healing':healParty(sk.v(S.skills[id]));return true;
  case'holyblade':case'judge':case'meteor':{const c=t.g.position.clone();jobFx(id,pp,c,sk.radius);later(id==='meteor'?540:id==='judge'?260:60,()=>monsIn(c,sk.radius).forEach(m=>sk.magic?mag(m,mult):phys(m,mult)));return true}
  case'nova':jobFx(id,pp,null,sk.radius);monsIn(pp,sk.radius).forEach(m=>{mag(m,mult);if(!m.d.boss)m.slow=now+4});return true;
  case'snipe':shoot('arrow',t,()=>{jobFx(id,pp,t.g.position);phys(t,mult)},P,1);return true}
  if(sk.type==='buff'){addBuff(sk.buff);return true}return false}
/* 收到隊友的招式 */
function allySkill(p,d){const sk=SKILLS[d.sk];if(!sk)return;const f=p.g.position,m=mons[d.i],c=m&&!m.dead?m.g.position:null;jobFx(d.sk,f,c&&c.clone(),sk.radius||3);if(sk.party&&S.hp>0&&dist(f,P.g.position)<10){if(d.sk==='healing')healParty(clamp(+d.v||0,1,5000)|0);else addBuff(sk.buff)}}
const clsName=(c,j)=>j?CLASSES[c].job:CLASSES[c].name;
function promote(){S.job=1;S.skp+=2;CLASSES[S.cls].skills.slice(2).forEach(k=>{S.skills[k]=Math.max(1,S.skills[k]||0)});recalc();S.hp=D.maxhp;S.sp=D.maxsp;wearLook();setupSkillBtns();const p=P.g.position;for(let i=0;i<5;i++)setTimeout(()=>S&&pillar(p.x+rnd(-1,1)*i*.4,p.z+rnd(-1,1)*i*.4,0xffe08a,.8+i*.25,9,.9),i*140);AU.fx('lv');toast(`成為${CLASSES[S.cls].job}！`);log(`轉職成功！你現在是${CLASSES[S.cls].job}，學會了${CLASSES[S.cls].skills.slice(2).map(k=>`「${SKILLS[k].name}」`).join('和')}`,'gold');save()}
