/* ---------- 多人連線 ---------- */
const PROTO=1,DEF_SERVER='';
const NET=(()=>{
  const PK='stardust-rpg-net';let cfg={server:'',room:''};try{cfg=Object.assign(cfg,JSON.parse(localStorage.getItem(PK)||'{}'))}catch(e){}
  let ws=null,on=false,id=0,host=0,tries=0,manual=false,stT=0,mT=0,lastS='',full=0,status='',wantRoom='';const peers=new Map();
  const q=new URLSearchParams(location.hash.slice(1));const inv={room:(q.get('room')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12),server:(q.get('server')||'').slice(0,200)};
  const norm=u=>{u=(u||'').trim().replace(/\/+$/,'');if(!u)return'';u=u.replace(/^http/i,'ws');if(!/^wss?:\/\//i.test(u))u=(/^(localhost|127\.|192\.168\.|10\.)/.test(u)?'ws://':'wss://')+u;return u};
  const send=o=>{if(on&&ws&&ws.readyState===1)ws.send(JSON.stringify(o))};
  const bs=x=>x?x.split('+')[0]:x,lookOf=()=>({w:bs(S.eq.weapon),a:bs(S.eq.armor),h:bs(S.eq.head),j:S.job?1:0,f:S.lk||null,g:bs(S.eq.hand),b:bs(S.eq.foot),e:bs(S.eq.ear),r:bs(S.eq.ring),s:bs(S.eq.suit)});
  const safeLook=(cls,l)=>{l=l||{};const ok=(k,t)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(ITEMS,k)&&ITEMS[k].type===t?k:null;return{weapon:ok(l.w,'weapon')||'w1'+CLASSES[cls].k,armor:ok(l.a,'armor'),head:ok(l.h,'head'),hand:ok(l.g,'hand'),foot:ok(l.b,'foot'),ear:ok(l.e,'ear'),ring:ok(l.r,'ring'),suit:ok(l.s,'suit')}};
  const num=(v,a,b)=>clamp(+v||0,a,b);
  function dress(p){if(p.k3)dropActor(p.k3);const a=K3.geared(p.cls,safeLook(p.cls,p.look),{LOD:LITE?.3:.4,scale:.375,ow:.013,det:.3,res:.5},p.look&&p.look.j?1:0,p.look&&p.look.f);p.k3=a;p.g.add(a.hero);if(a.trail)scene.add(a.trail)}
  function addPeer(d){if(!d||d.id===id||peers.has(d.id))return;const cls=Object.prototype.hasOwnProperty.call(CLASSES,d.cls)?d.cls:'sword',g=new THREE.Group();g.rotation.order='YXZ';const b=blob(.75);g.add(b);const p={id:d.id,name:String(d.name||'冒險者').slice(0,10),cls,look:d.look,lv:num(d.lv,1,99)|0,g,b,k3:null,x:0,z:43,r:0,hp:100,dead:false,seen:false,spin:0,bubT:0};dress(p);g.visible=false;scene.add(g);
    p.lbl=document.createElement('div');p.lbl.className='plbl peer';p.lbl.innerHTML='<em></em><b></b><span class="bar hp"><i></i></span>';labels.appendChild(p.lbl);p.bub=p.lbl.querySelector('em');p.bub.style.display='none';p.bar=p.lbl.querySelector('i');label(p);peers.set(p.id,p)}
  const label=p=>{p.lbl.querySelector('b').textContent=`${p.name} Lv${p.lv}`};
  function rmPeer(i){const p=peers.get(i);if(!p)return;dropActor(p.k3);scene.remove(p.g);p.lbl.remove();peers.delete(i);for(const m of mons)if(m.tgt===i)m.tgt=null}
  function clear(){for(const i of[...peers.keys()])rmPeer(i);for(const m of mons){m.nx=undefined;m.by=null;m.tgt=null;if(!m.dead&&!m.chasing)m.state='idle'}}
  function setHost(h){const was=host===id;host=h;if(host===id&&!was){full=1;for(const m of mons){m.nx=undefined;m.by=null;m.chasing=false;if(!m.dead)m.state='return'}}}
  function connect(server,room){server=norm(server)||norm(DEF_SERVER);room=(room||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12);if(!server){status='還沒填伺服器網址';ui();return}if(room.length<3){status='房間代碼至少 3 個英文或數字';ui();return}
    cfg={server,room};try{localStorage.setItem(PK,JSON.stringify(cfg))}catch(e){}manual=false;wantRoom=room;status='連線中…（免費伺服器剛睡醒時可能要等一分鐘）';ui();open()}
  function open(){close0();let s;try{s=new WebSocket(cfg.server+'/ws?room='+wantRoom)}catch(e){status='網址格式不對，或這個網頁不允許連線';ui();return}ws=s;
    s.onopen=()=>{s.send(JSON.stringify({t:'hello',v:PROTO,room:wantRoom,name:S.name,cls:S.cls,look:lookOf(),lv:S.lv}))};
    s.onmessage=e=>{if(ws!==s)return;let d;try{d=JSON.parse(e.data)}catch(x){return}try{recv(d)}catch(x){console.warn(x)}};
    s.onclose=()=>{if(ws!==s)return;const was=on;ws=null;on=false;clear();host=id=0;if(manual||!S){ui();return}if(was||tries){if(tries++<5){status='斷線了，重新連線中…';if(was)log(status,'warn');setTimeout(()=>{if(!manual&&!ws&&S)open()},1200*tries)}else{tries=0;status='連不上，已切回單人模式';log(status,'warn')}}else status='連不上伺服器，請檢查網址';ui()}}
  function close0(){if(ws){const w=ws;ws=null;w.onclose=null;w.close()}}
  function leave(){manual=true;tries=0;close0();if(on){on=false;clear();log('已離開房間')}host=id=0;status='';ui()}
  function recv(d){const p=d.id!=null?peers.get(d.id):null;switch(d.t){
    case'welcome':on=true;tries=0;id=d.id;host=d.host;status='';(d.peers||[]).forEach(addPeer);lastS='';full=1;for(const m of mons){m.by=null;m.tgt=null}log(`已加入房間 ${wantRoom}，目前 ${peers.size+1} 人`,'gold');AU.fx('join');ui();break;
    case'err':status={full:'房間滿了（最多 8 人）',ver:'遊戲版本不同，請大家重新整理網頁',name:'資料有誤'}[d.e]||'伺服器拒絕連線';manual=true;break;
    case'join':addPeer(d.p);if(d.p)log(`${String(d.p.name).slice(0,10)} 加入了`,'item');AU.fx('join');full=1;lastS='';ui();break;
    case'leave':if(p)log(`${p.name} 離開了`);rmPeer(d.id);ui();break;
    case'host':setHost(d.h);ui();break;
    case's':if(p){p.x=num(d.x,-45,45);p.z=num(d.z,-190,66);p.r=num(d.r,-7,7);p.hp=num(d.h,0,100);const L=num(d.l,1,99)|0;if(L!==p.lv){p.lv=L;label(p)}p.dead=!!d.d;p.sit=!!d.q;if(!p.seen||Math.hypot(p.g.position.x-p.x,p.g.position.z-p.z)>9){p.seen=true;p.g.position.set(p.x,0,p.z)}}break;
    case'look':if(p){p.look=d.look;dress(p)}break;
    case'c':if(p)say(p,String(d.m||'').slice(0,80));break;
    case'a':if(p)peerAct(p,d);break;
    case'm':if(host!==id&&Array.isArray(d.d))for(const e of d.d){const m=mons[e[0]];if(!m)continue;const dead=!!(e[4]&1);if(m.dead&&!dead){reviveMon(m,e[1]/10,e[2]/10)}else if(!m.dead&&dead)fell(m);m.nx=e[1]/10;m.nz=e[2]/10;if(!dead)m.hp=num(e[3],1,m.d.hp);m.nf=e[4]}break;
    case'ma':{const m=mons[d.i];if(m&&!m.dead)m.B.swing()}break;
    case'h':if(host===id){const m=mons[d.i];if(m&&!m.dead){const n=num(d.d,1,9999)|0;m.hp-=n;m.hurtT=.18;m.B.hit();(m.by||(m.by={}))[d.id]=1;fText(m.g.position,String(n),'miss',m.d.h*.8);aggro(m,d.id);if(m.hp<=0)killMon(m)}}break;
    case'k':{const m=mons[d.i];if(m){if(!m.dead)fell(m);if((d.by||[]).includes(id))reward(m)}}break;
    case'pd':{const m=mons[d.i];if(m)hurtPlayer(num(d.r,1,400),m)}break;
    case'sl':{const m=mons[d.i];if(m&&Array.isArray(d.p))slamAt(m,d.p.slice(0,12).map(e=>[num(e[0],-60,60),num(e[1],-200,70),num(e[2],1,8)]),d.k)}break}}
  function say(p,txt){if(!txt)return;const nm=p?p.name:S.name;log(`${nm}：${txt}`,'chat');const b=p?p.bub:P.bub;b.textContent=txt;b.style.display='';if(p)p.bubT=5;else P.bubT=5;if(p)AU.fx('chat')}
  function chat(txt){txt=txt.trim().slice(0,80);if(!txt||!on)return;send({t:'c',m:txt});say(null,txt)}
  function peerAct(p,d){if(!p.seen)return;const js=SKILLS[d.sk];if(js&&!d.k&&!['bash','whirl','thunder','rain'].includes(d.sk)){p.k3.swing();const q=mons[d.i];if(q&&!q.dead)face(q.g.position,p.g);allySkill(p,d);return}if(d.sk==='whirl'){p.spin=.4;ringFx(p.g.position.x,p.g.position.z,4,0xbfe3ff,.45);return}p.k3.swing();const m=mons[d.i];if(!m||m.dead)return;face(m.g.position,p.g);const c=m.g.position;
    if(d.k)shoot(d.k,m,()=>{if(d.sk==='fireball'){burst(c.x,1,c.z,0xff7a2f,14,.2);ringFx(c.x,c.z,2.5,0xff9a3c,.4)}else if(d.sk==='snipe'||d.sk==='holy')jobFx(d.sk,p.g.position,c)},p);else burst(c.x,m.d.h*.5,c.z,0xffffff,5,.08);
    if(d.sk==='thunder'){ringFx(c.x,c.z,4.5,0xffe66d,.7);for(let i=0;i<4;i++)setTimeout(()=>boltFx(c.x+rnd(-2.5,2.5),c.z+rnd(-2.5,2.5)),i*80)}if(d.sk==='rain')arrowRain(c.x,c.z,4)}
  function update(dt){if(!S)return;for(const p of peers.values()){p.g.visible=p.seen;if(!p.seen)continue;const g=p.g.position,dx=p.x-g.x,dz=p.z-g.z,l=Math.hypot(dx,dz),k=1-Math.exp(-dt*9);g.x+=dx*k;g.z+=dz*k;let dr=p.r-p.g.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));if(p.dead){p.g.rotation.set(-PI/2,2,0);g.y=.3}else{p.g.rotation.x=0;g.y=0;p.g.rotation.y+=dr*Math.min(1,dt*12);if(p.spin>0){p.spin-=dt;p.g.rotation.y+=dt*26}}
      p.b.visible=!p.dead;const vis=WORLD.seen(g,1.4,2.4);p.k3.hero.visible=vis;if(vis)p.k3.update(dt,p.dead?'dead':p.spin>0?'spin':l>.12?'run':p.sit?'sit':'idle',1,.36);if(p.bubT>0){p.bubT-=dt;if(p.bubT<=0)p.bub.style.display='none'}}
    if(P.bubT>0){P.bubT-=dt;if(P.bubT<=0)P.bub.style.display='none'}
    if(!on)return;stT+=dt;if(stT>.12){const o={t:'s',x:+P.g.position.x.toFixed(2),z:+P.g.position.z.toFixed(2),r:+(S.hp>0?P.g.rotation.y%(PI*2):0).toFixed(2),h:Math.ceil(S.hp/D.maxhp*100),l:S.lv,d:S.hp<=0?1:0,q:P.sit?1:0},j=JSON.stringify(o);if(j!==lastS||stT>1){stT=0;lastS=j;send(o)}}
    if(host===id&&peers.size){mT+=dt;if(mT>.16){mT=0;const L=[];mons.forEach((m,i)=>{const e=[i,Math.round(m.g.position.x*10),Math.round(m.g.position.z*10),Math.max(0,Math.ceil(m.hp)),(m.dead?1:0)|(m.mv?2:0)|(m.chasing||m.state==='return'?4:0)],k=e.join();if(full||k!==m.sent){m.sent=k;L.push(e)}});full=0;beat+=1;if(L.length||beat>5){beat=0;send({t:'m',d:L})}}}}
  let beat=0;
  function follow(dt){for(const m of mons){const g=m.g,pos=g.position,B=m.B;if(m.dead){fade(m,dt);continue}if(m.nx===undefined)continue;const dx=m.nx-pos.x,dz=m.nz-pos.z,l=Math.hypot(dx,dz);if(l>8){pos.x=m.nx;pos.z=m.nz}else{const k=1-Math.exp(-dt*7);pos.x+=dx*k;pos.z+=dz*k}const mv=l>.12;if(mv)g.rotation.y=Math.atan2(dx,dz);else if(m.nf&4){let b=null,bd=6;for(const f of foes()){const q=Math.hypot(f.p.x-pos.x,f.p.z-pos.z);if(q<bd){bd=q;b=f}}if(b)g.rotation.y=Math.atan2(b.p.x-pos.x,b.p.z-pos.z)}m.chasing=!!(m.nf&4);showMon(m,dt,mv)}}
  const foes=()=>{const L=[{id,me:true,p:P.g.position,ok:S.hp>0&&!inTown(P.g.position.x,P.g.position.z)}];for(const p of peers.values())if(p.seen)L.push({id:p.id,p:p.g.position,ok:!p.dead&&!inTown(p.x,p.z)});return L};
  function ui(){$('netBtn').classList.toggle('on',on);$('netBtn').textContent=on?`連線 ${peers.size+1} 人`:'連線';$('chatBtn').hidden=!on;if(!on)$('chatBox').hidden=true;if(!$('dlg').hidden&&dlgKind==='net')render()}
  function render(){dlgKind='net';$('dlgTitle').textContent='多人連線';const blocked=/claude/.test(location.hostname);const sv=inv.server||cfg.server||DEF_SERVER;
    $('dlgBody').innerHTML=on?`<p class="say">房間 <b>${esc(wantRoom)}</b>，${peers.size+1} 人在線。一起打的怪物，每個人都會拿到自己的經驗和寶物。</p><div class="der">${[{name:S.name,lv:S.lv,cls:S.cls,id,look:{j:S.job}},...peers.values()].map(p=>`<div><span>${esc(p.name)}${p.id===host?'（主機）':''}</span><b>${clsName(p.cls,p.look&&p.look.j)} Lv${p.lv}</b></div>`).join('')}</div><h3>找朋友一起玩</h3><p class="empty">把邀請連結傳給朋友，他打開後進遊戲、按「連線」就能加入。</p><div class="row2"><button class="btn primary" data-act="invite">複製邀請連結</button><button class="btn" data-act="leave">離開房間</button></div>`
      :`${blocked?'<p class="say">Claude 裡的版本不能連到外面的伺服器。想多人玩，請用 GitHub 網站版：<br><b>kongwang1028a-sketch.github.io/stardust-rpg</b></p>':''}<label class="fld">伺服器網址<input id="nSrv" value="${esc(sv)}" placeholder="例如 stardust-server.名稱.workers.dev" autocapitalize="off" autocomplete="off" spellcheck="false"></label><label class="fld">房間代碼<input id="nRoom" value="${esc(inv.room||cfg.room)}" placeholder="3 到 12 個英文或數字" maxlength="12" autocapitalize="characters" autocomplete="off"></label><p class="empty">${esc(status||'房間代碼自己取，朋友填一樣的就會在同一個房間。不連線也能單人玩。')}</p><div class="row2"><button class="btn primary" data-act="join">加入房間</button><button class="btn" data-act="rnd">隨機代碼</button></div>`;$('dlg').hidden=false}
  function act(a){if(a==='join'){const s=$('nSrv').value,r=$('nRoom').value;inv.server=inv.room='';connect(s,r)}else if(a==='rnd'){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';$('nRoom').value=Array.from({length:5},()=>A[Math.random()*A.length|0]).join('')}else if(a==='leave')leave();else if(a==='invite'){const base=location.protocol==='file:'?'https://kongwang1028a-sketch.github.io/stardust-rpg/':location.href.split('#')[0],u=base+'#'+new URLSearchParams({room:wantRoom,server:cfg.server});copyText(u,'邀請連結已複製')}}
  return{send,update,follow,foes,leave,chat,render,act,ui,lookOf,peers,get inv(){return inv},get on(){return on},get id(){return id},get host(){return!on||host===id},get size(){return peers.size},idx:m=>mons.indexOf(m)}
})();
