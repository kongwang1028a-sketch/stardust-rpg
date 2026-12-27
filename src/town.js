/* ---------- 任務 ---------- */
const NPCN={heal:'莉娜',shop:'老馬',weap:'凱爾',armo:'蘿莎',smith:'巴隆',guild:'艾琳',capt:'葛蘭',schol:'伊文',mia:'米亞',sage:'奧菲',barb:'芙蕾'};
/* kill＝打倒怪物，item＝收集道具；after＝要先完成的任務；give 裡 X1 這種代號會換成自己職業的武器 */
const QUESTS=[
 {id:'g1',npc:'capt',lv:1,name:'草原的蘑菇',kill:'shroom',n:8,gold:80,exp:.9,give:{potion:5},
  say:['「新來的冒險者？來得正好。」葛蘭把劍插回鞘裡，指了指村門外。','「這幾天蘑菇仔越長越多，連送牛奶的馬車都不敢過。牠們不兇，但是擋路。」','「幫我清掉八隻，讓我看看你的身手。」'],
  doing:'「出了北門就看得到蘑菇仔。別走太遠，前面的刺刺蝟會扎人。」',done:'「乾淨俐落！送牛奶的老伯剛才還跟我說謝謝呢。這些藥水你拿著。」'},
 {id:'g2',npc:'capt',lv:4,after:['g1'],name:'路上的刺',kill:'hog',n:10,gold:200,exp:.8,give:{potion:8},
  say:['「昨晚有個商人一拐一拐地走進村子，鞋底扎滿了刺。」','「刺刺蝟平常躲在草叢裡，最近卻成群跑到大路上，好像在躲什麼東西。」','「先把路清出來，十隻就好。原因我再慢慢查。」'],
  doing:'「刺刺蝟就在草原北邊的路上。小心腳下。」',done:'「路通了。不過你也注意到了吧？牠們全都是從北邊逃過來的。」'},
 {id:'g3',npc:'capt',lv:8,after:['g2'],name:'會走路的石頭',kill:'rock',n:10,gold:480,exp:.7,give:{hipotion:3,ore:3},
  say:['「我派人去碎石丘陵查看，結果他說石頭會走路。我本來以為他喝醉了。」','「直到我親眼看見一顆石頭站起來，朝我揮拳。」','「丘陵的地底下有東西在作怪。去打倒十隻小石怪，別讓牠們靠近村子。」'],
  doing:'「過了草原往北就是碎石丘陵。石怪動作慢，但拳頭很重。」',done:'「石頭裡有綠色的光……這種光，我只在森林的古老祭壇看過。」'},
 {id:'g4',npc:'capt',lv:12,after:['g3'],name:'森林的狼嚎',kill:'wolf',n:12,gold:900,exp:.65,give:{hipotion:5,bluepot:5},
  say:['「聽見了嗎？每到半夜，灰狼森林就傳來狼嚎，一夜比一夜近。」','「祭壇的力量讓狼群變得狂暴。牠們會主動攻擊，千萬別被包圍。」','「打倒十二隻，替我們開出一條通往祭壇的路。」'],
  doing:'「灰狼會主動撲上來。一次引一隻，血不夠就先退。」',done:'「你身上的傷我都看在眼裡。村子欠你一次，冒險者。」'},
 {id:'g5',npc:'capt',lv:16,after:['g4'],name:'古樹巨人',kill:'boss',n:1,gold:2500,exp:.6,give:{xpotion:3,ore:6},
  say:['葛蘭攤開一張舊地圖，手指停在森林深處。','「古樹巨人。守護祭壇的精靈，本來沉睡了幾百年。現在牠醒了，而且認不出誰是朋友。」','「牠舉手的時候，地上會出現紅圈，立刻跑開。這一戰，拜託你了。」'],
  doing:'「祭壇在灰狼森林的深處。準備好足夠的藥水再去。」',done:'「森林安靜下來了……牠總算可以好好睡一覺。北邊的結界也消失了，但冷風正從那裡吹進來。」'},
 {id:'g6',npc:'capt',lv:22,after:['g5'],name:'雪原的角',kill:'bunny',n:12,gold:2200,exp:.55,give:{hipotion:8,ore:4},
  say:['「結界一開，雪原的雪角兔就跑了過來。別看牠們可愛，那根角能撞斷木門。」','「先替我們的偵查隊清出一個營地吧，十二隻。」'],
  doing:'「打倒古樹巨人後，祭壇往北就是霜晶雪原。」',done:'「營地搭好了。偵查隊回報說，雪原再過去，天空是紅的。」'},
 {id:'g7',npc:'capt',lv:29,after:['g6'],name:'紅色的天空',kill:'magma',n:12,gold:4200,exp:.5,give:{xpotion:4,ore:6},
  say:['「火山醒了。熔岩怪正一隻一隻從裂縫裡爬出來。」','「老兵們說，上次天空變紅，是巨龍現身的前兆。」','「在牠完全醒來之前，盡量削弱牠的爪牙。」'],
  doing:'「熔岩火山在雪原的北邊。記得多帶黃金藥水。」',done:'「你聽見那聲低吼了嗎？我們沒有多少時間了。」'},
 {id:'g8',npc:'capt',lv:38,after:['g7'],name:'巨龍之夜',kill:'dragon',n:1,gold:20000,exp:.5,give:{xpotion:10,ore:15},
  say:['葛蘭沒有說話，只是把自己的徽章放進你手裡。','「這枚徽章跟了我二十年。帶著它，你就代表整個星屑鎮。」','「熔岩巨龍就在火山最深處的巢穴。活著回來，這是命令。」'],
  doing:'「巨龍會砸地，也會降下火雨。看到紅圈就跑，不要貪刀。」',done:'全村的人都擠在門口。葛蘭向你敬了一個禮：「歡迎回家，星屑大陸的英雄。」'},
 {id:'e1',npc:'schol',lv:2,name:'會發光的孢子',item:'spore',n:8,gold:120,exp:.7,give:{bluepot:3},
  say:['「等等、等等！你鞋子上沾到的，該不會是蘑菇孢子吧？」伊文推了推眼鏡。','「書上說，這種孢子到了夜裡會發光。如果能提煉出來，村子就不用再買燈油了！」','「請幫我帶八份回來，越新鮮越好。」'],
  doing:'「蘑菇仔身上就有孢子。請不要打噴嚏，會飛走的。」',done:'「太好了！……咦，它們怎麼在我的筆記本上長出來了？沒關係，這也是重大發現！」'},
 {id:'e2',npc:'schol',lv:9,after:['e1'],name:'石頭裡的光',item:'stone',n:8,gold:520,exp:.6,give:{ore:4,bluepot:4},
  say:['伊文的桌上堆滿了石頭，每一顆都貼著小紙條。','「你看，這些石頭的光會一閃一閃的，節奏跟心跳一模一樣！」','「我需要八個發光石塊來做比對。這也許能解釋怪物為什麼變多。」'],
  doing:'「碎石丘陵的小石怪身上有發光石塊。」',done:'「果然！光的節奏全都指向森林的祭壇。我得趕快告訴葛蘭隊長！」'},
 {id:'e3',npc:'schol',lv:25,after:['e2'],name:'不會融化的冰',item:'iceshard',n:8,gold:2800,exp:.5,give:{xpotion:3,ore:5},
  say:['「我把冰晶放在爐子上煮了一整天，你猜怎麼樣？它把水凍住了！」','「不融冰晶裡藏著古代的魔力。也許，它就是壓制火山的關鍵。」','「冰霜幽靈身上有這種冰晶。請帶八個給我，路上小心。」'],
  doing:'「冰霜幽靈在雪原的北半邊，牠們會主動靠近你。」',done:'「好冰！哈啾……有了這些，我就能算出火山的封印是怎麼運作的了。」'},
 {id:'e4',npc:'schol',lv:33,after:['e3'],name:'火山的心跳',item:'magcore',n:10,gold:5200,exp:.45,give:{xpotion:5,ore:8},
  say:['伊文的眼鏡上全是煙灰，看起來好幾天沒睡了。','「封印正在減弱。我需要熔岩核心，才能知道還剩下多少時間。」','「十個。拜託你了，這次不是為了研究，是為了大家。」'],
  doing:'「熔岩怪的身體裡就有熔岩核心。別用手直接拿！」',done:'「……我算出來了。巨龍很快就會完全醒來。請把這些帶去，準備好面對牠。」'},
 {id:'m1',npc:'mia',lv:3,name:'給小布的針',item:'spike',n:5,gold:100,exp:.6,give:{cap:1},
  say:['米亞抱著一隻耳朵脫線的布娃娃，眼眶紅紅的。','「小布受傷了。奶奶說要縫起來，可是家裡的針斷掉了……」','「刺刺蝟的針可以縫嗎？我想要五根！因為小布的傷口很大。」'],
  doing:'「小布說牠會乖乖等你。」',done:'「縫好了！小布說謝謝你！這頂草帽是我自己編的，送給你。」'},
 {id:'m2',npc:'mia',lv:13,after:['m1'],name:'奶奶的披肩',item:'pelt',n:6,gold:800,exp:.5,give:{hipotion:5},
  say:['「奶奶晚上一直咳嗽，她說沒事，可是我知道她很冷。」','「我存了好久的錢，可是買不起披肩……」米亞攤開手，裡面是三枚銅板。','「如果有六張灰狼毛皮，我可以自己縫！我已經很會縫了！」'],
  doing:'「大野狼很可怕，你不要受傷喔。」',done:'「奶奶說，這是她收過最溫暖的禮物。她要我把這些藥水給你，說你比較需要。」'},
 {id:'m3',npc:'mia',lv:22,after:['m2'],name:'雪做的朋友',item:'snowfur',n:6,gold:1800,exp:.5,give:{bunnyhat:1},
  say:['「你去過下雪的地方嗎？我從來沒看過雪。」','「小布說牠想要一個新朋友，白白的、軟軟的，跟雪一樣！」','「可以幫我帶六團雪兔絨毛嗎？我們會等你！」'],
  doing:'「雪是什麼味道呀？你可以幫我嚐一口嗎？」',done:'「你看！牠叫小雪！剩下的絨毛我做成帽子了，你戴起來一定很好看！」'},
 {id:'j1',npc:'sage',lv:30,job:1,name:'星光的試煉',kill:'wisp',n:12,gold:3000,exp:.3,give:{xpotion:3},
  say:['奧菲閉著眼睛，手杖頂端的寶石卻慢慢亮了起來。','「你走過森林、踏過雪原，身上的光已經和剛來時不一樣了。」','「要成為{職}，得先過最後一關。雪原的冰霜幽靈會映出人心裡的害怕。」','「去打倒十二隻，再回來見我。那時候，你就知道自己夠不夠格了。」'],
  doing:'「冰霜幽靈在霜晶雪原的北半邊。害怕也沒關係，往前走就好。」',done:'「很好，你的眼神沒有動搖。」奧菲舉起手杖，星光落在你的肩上。「從今天起，你就是{職}。」'},
 {id:'k1',npc:'smith',lv:5,name:'好鋼要用火來煉',item:'ore',n:2,gold:150,exp:.6,give:{ore:6},
  say:['巴隆放下錘子，打量著你的武器，搖了搖頭。','「這把傢伙底子不差，就是沒睡醒。讓我敲一敲，它會更鋒利。」','「小石怪身上有星鐵礦，我這裡也有賣。拿兩個來，我教你什麼叫精煉。」'],
  doing:'「丘陵的小石怪偶爾會掉星鐵礦。等不及的話，跟我買也行。」',done:'「聽這個聲音，好鐵！這六個你拿去，現在就試試精煉。敲到 +4 之前，保證不會失敗。」'},
 {id:'w1',npc:'weap',lv:10,name:'斷掉的長槍',kill:'rock',n:15,gold:600,exp:.6,give:{X1:1},
  say:['凱爾從箱子裡拿出一把斷成兩截的長槍。','「我最得意的作品，捅石怪一下就斷了。氣得我三天吃不下飯。」','「幫我出一口氣，打倒十五隻小石怪。我用新的配方打一把武器給你！」'],
  doing:'「要打石怪，記得瞄準縫隙。」',done:'「痛快！來，這把是你的了。這次我加了星鐵，保證不會斷。」'},
 {id:'a1',npc:'armo',lv:14,name:'防得住狼牙嗎',kill:'wolf',n:10,gold:700,exp:.5,give:{armor1b:1},
  say:['「你的衣服破了三個洞。」蘿莎連頭都沒抬，「左邊袖子，兩個。背後，一個。」','「灰狼的牙齒專挑接縫咬。我改良了鎖子甲，想知道它擋不擋得住。」','「去跟十隻灰狼打一架，然後告訴我牠們都咬哪裡。」'],
  doing:'「活著回來才算數。」',done:'「都咬手臂啊……我知道了。這件鎖子甲已經補強過，拿去穿吧。別再弄破了。」'}
];
/* 公會的討伐委託，可以一直重複接 */
for(const id in MONS){const m=MONS[id];if(!m.boss)QUESTS.push({id:'b_'+id,npc:'guild',lv:Math.max(1,m.lv-3),rep:1,name:`討伐${m.name}`,kill:id,n:15,gold:m.lv*28+40,expN:Math.round(m.exp*7),give:m.lv>=8?{ore:m.lv>20?2:1}:{potion:2},
  say:[`艾琳翻開委託簿：「這張是${m.name}的討伐單，要打倒 15 隻。」`,'「回來找我蓋章就能領報酬。同一張單子可以重複接，不用跟別人搶。」'],doing:'「加油！回來記得找我蓋章喔。」',done:'「確認完成，蓋章！這是你的報酬，辛苦了。」'})}
const QM=Object.fromEntries(QUESTS.map(q=>[q.id,q]));
const HELLO={barb:'「想換個心情嗎？坐下來，交給我！」',sage:'「星星會替每個人指路。等你準備好了，就來找我。」',capt:'「村子的大門由我守著。有事快說。」',schol:'「嗯？喔，不好意思，我剛才在算星星的距離。」',mia:'「你好！這是小布，牠在跟你打招呼。」',guild:'「歡迎來到冒險者公會！想接討伐委託嗎？」',weap:'「好武器會挑主人。來看看哪一把在叫你？」',armo:'「命只有一條，穿好一點。」',smith:'「要精煉就把武器放上來。爐子正熱著！」',shop:'「要買點什麼嗎？怪物掉的雜物我也收喔。」'};
const QS={
  st(q){if(S.q.a[q.id]!=null)return this.num(q)>=q.n?'ready':'doing';if(S.q.d[q.id]&&!q.rep)return'done';return S.lv>=q.lv&&(q.after||[]).every(k=>S.q.d[k])?'new':'lock'},
  num(q){return q.kill?Math.min(q.n,S.q.a[q.id]||0):Math.min(q.n,count(q.item))},
  goal:q=>q.kill?`打倒${MONS[q.kill].name}`:`收集${ITEMS[q.item].name}`,
  exp:q=>q.expN||Math.round(need(q.lv)*q.exp),
  item:k=>k[0]==='X'?'x'+k[1]+CLASSES[S.cls].k:k,
  pay(q){return`${q.gold.toLocaleString()} 金、${this.exp(q).toLocaleString()} 經驗`+Object.entries(q.give||{}).map(([k,n])=>`、${ITEMS[this.item(k)].name} ×${n}`).join('')+(q.job?`、轉職成${CLASSES[S.cls].job}`:'')},
  active(){return QUESTS.filter(q=>S.q.a[q.id]!=null)},
  of(npc){let L=QUESTS.filter(q=>q.npc===npc).map(q=>[q,this.st(q)]).filter(e=>e[1]!=='lock'&&e[1]!=='done');if(npc==='guild')L=L.filter(([q,s])=>s!=='new'||q.lv<=S.lv).sort((a,b)=>b[0].lv-a[0].lv).filter(([q,s],i)=>s!=='new'||i<5);return L.sort((a,b)=>'ready new doing'.indexOf(a[1])-'ready new doing'.indexOf(b[1]))},
  kill(id){for(const q of this.active())if(q.kill===id&&S.q.a[q.id]<q.n)S.q.a[q.id]++},
  take(q){S.q.a[q.id]=0;delete S.q.r;AU.fx('join');log(`接下任務「${q.name}」`,'gold');save()},
  finish(q){if(this.st(q)!=='ready')return false;if(q.item)removeItem(q.item,q.n);delete S.q.a[q.id];S.q.d[q.id]=(S.q.d[q.id]||0)+1;S.gold+=q.gold;for(const k in q.give||{})addItem(this.item(k),q.give[k]);AU.fx('quest');toast('任務完成！');log(`完成「${q.name}」，得到 ${this.pay(q)}`,'gold');gainExp(this.exp(q),null);save();if(q.job&&!S.job){$('dlg').hidden=true;promote()}return true},
  /* 每秒看幾次：更新左上角進度與村民頭上的記號 */
  seen:{},last:'',tick(){const A=this.active();for(const q of A){const r=this.num(q)>=q.n,k=this.seen[q.id];if(r&&k===false){log(`「${q.name}」的目標達成了，回去找${NPCN[q.npc]}吧`,'gold');AU.fx('join')}this.seen[q.id]=r}
    const h=A.slice(0,3).map(q=>{const n=this.num(q),r=n>=q.n;return`<div class="${r?'ok':''}"><b>${q.name}</b><span>${r?`找${NPCN[q.npc]}回報`:`${q.kill?MONS[q.kill].name:ITEMS[q.item].name} ${n}/${q.n}`}</span></div>`}).join('')+(A.length>3?`<em>還有 ${A.length-3} 個</em>`:'');if(h!==this.last){this.last=h;$('qtrk').innerHTML=h;$('qtrk').hidden=!h}
    for(const n of npcs){let b='';for(const q of QUESTS){if(q.npc!==n.kind)continue;const s=this.st(q);if(s==='ready'){b='？';break}if(s==='new'&&!q.rep)b='！'}if(b!==n.badge){n.badge=b;n.lbl.innerHTML=(b?`<i class="${b==='？'?'rd':''}">${b}</i>`:'')+esc(n.name);n.mark.visible=!!b;n.mark.material=M(b==='？'?0x6dff8a:0xffd23f,true)}}
    $('qDot').hidden=!A.some(q=>this.num(q)>=q.n)}
};
let tk2=null;
/* 村民對話視窗上方的任務清單 */
function questRows(npc){const L=QS.of(npc);return L.length?`<div class="ql">${L.map(([q,s])=>`<button data-q="${q.id}" class="${s}"><i>${{new:'！',ready:'？',doing:'…'}[s]}</i><span><b>${q.name}</b><small>${QS.goal(q)} ${s==='new'?`×${q.n}`:`${QS.num(q)}/${q.n}`}</small></span><em>${{new:'看看',ready:'回報',doing:'進行中'}[s]}</em></button>`).join('')}</div>`:''}
function renderTalk(){const n=tk2.npc,m=npcs.find(e=>e.kind===n);$('dlgTitle').textContent=m.name;if(!tk2.q){const r=questRows(n);$('dlgBody').innerHTML=`<p class="say">${HELLO[n]}</p>${r||`<p class="empty">${n==='guild'?'目前沒有適合你的委託。':QUESTS.some(q=>q.npc===n&&QS.st(q)==='lock')?`等你更強一點，${NPCN[n]}還有事想拜託你。`:'目前沒有任務。'}</p>`}`;return}
  const q=QM[tk2.q],s=tk2.st,pg=s==='new'?q.say:[s==='ready'?q.done:q.doing],i=tk2.i,end=i>=pg.length-1;
  $('dlgBody').innerHTML=`<h3>${q.name}${pg.length>1?`<small class="pg">${i+1}/${pg.length}</small>`:''}</h3><p class="say big">${pg[i].replace('{職}',CLASSES[S.cls].job)}</p>${end?`<div class="goal"><div><span>目標</span><b>${QS.goal(q)} ${s==='new'?`×${q.n}`:`${QS.num(q)}/${q.n}`}</b></div><div><span>報酬</span><b>${QS.pay(q)}</b></div></div>`:''}<div class="row2">${!end?'<button class="btn primary" data-act="next">繼續</button><button class="btn" data-act="skip">跳過</button>':s==='new'?'<button class="btn primary" data-act="take">接受任務</button><button class="btn" data-act="back">先不要</button>':s==='ready'?'<button class="btn primary" data-act="fin">領取報酬</button>':'<button class="btn" data-act="back">知道了</button>'}</div>`}
function talkAct(d){if(d.q){const q=QM[d.q],st=q&&QS.st(q);if(!q||st==='lock'||st==='done')return;tk2={npc:q.npc,q:q.id,i:0,st};dlgKind='talk';renderTalk();return}
  const q=tk2&&QM[tk2.q];if(d.act==='next')tk2.i++;else if(d.act==='skip')tk2.i=q.say.length-1;else{if(d.act==='take'&&QS.st(q)==='new'){QS.take(q);if(tk2.npc!=='guild'){$('dlg').hidden=true;QS.tick();return}}else if(d.act==='fin'){QS.finish(q);if(q.job){QS.tick();return}}QS.tick();openNpc(npcs.find(e=>e.kind===tk2.npc));return}renderTalk()}
function questTab(){const A=QS.active(),N=npcs.filter(n=>QUESTS.some(q=>q.npc===n.kind&&!q.rep&&QS.st(q)==='new')),dn=QUESTS.filter(q=>!q.rep&&S.q.d[q.id]).length;
  return(A.length?A.map(q=>{const n=QS.num(q),r=n>=q.n;return`<div class="skr"><div><b>${q.name}</b><span class="lv">${n}/${q.n}</span><p>${r?`目標達成，回去找${NPCN[q.npc]}領報酬。`:QS.goal(q)}<br>報酬：${QS.pay(q)}</p><span class="bar xp"><i style="width:${n/q.n*100}%"></i></span></div><div class="acts2">${r?`<button class="btn primary" data-go="${q.npc}">去找${NPCN[q.npc]}</button>`:`<button class="btn primary" data-hunt="${q.id}">自動打</button>`}<button class="btn" data-drop="${q.id}">放棄</button></div></div>`}).join(''):'<p class="empty">還沒有接任務。村民頭上有「！」就是有事想拜託你。</p>')
   +(N.length?`<h3>有新任務的村民</h3><div class="row2">${N.map(n=>`<button class="btn" data-go="${n.kind}">${n.name}</button>`).join('')}</div>`:'')+`<p class="empty">已完成 ${dn} / ${QUESTS.filter(q=>!q.rep).length} 個劇情任務。公會的討伐委託可以一直重複接。</p>`}

/* ---------- 武器店、防具店、鐵匠 ---------- */
const STOCK={shop:()=>['potion','hipotion','xpotion','bluepot','wing','ear1','ear2','ear3','ear4','ring1','ring2','ring3','ring4'],weap:k=>['w1','x1','w2','x2','y1','x3'].map(e=>e+k),armo:()=>['cloth','armor1','armor1b','armor2','armor2b','cap','cap2','catear','flower','ribbon','goggle','helm','glove1','glove2','glove3','glove4','shoe1','shoe2','shoe3','shoe5'],smith:()=>['ore']};
const RATE=[1,1,1,1,.8,.65,.5,.4,.3,.2],ORES=r=>1+Math.floor(r/3),REFG=it=>Math.round(clamp(it.price0*.06,40,900));
const refCost=it=>REFG(it)*((it.rf||0)+1);
let refMsg='';
function renderSmith(){dlgKind='smith';$('dlgTitle').textContent='鐵匠 巴隆';const L=[...REFI.filter(s=>S.eq[s]).map(s=>[S.eq[s],s]),...S.inv.filter(e=>REFI.includes(ITEMS[e.id].type)).map(e=>[e.id,''])];
  $('dlgBody').innerHTML=questRows('smith')+`<p class="say">${refMsg||HELLO.smith}</p><div class="goldline"><span class="coin"></span>${S.gold.toLocaleString()} 金幣<span class="oreN">星鐵礦 ×${count('ore')}</span></div><div class="row2" style="margin-bottom:6px"><button class="btn" data-ore="1" ${S.gold>=ITEMS.ore.price?'':'disabled'}>買星鐵礦（${ITEMS.ore.price} 金）</button><button class="btn" data-ore="10" ${S.gold>=ITEMS.ore.price*10?'':'disabled'}>×10</button></div>`+
   L.map(([id,s])=>{const it=ITEMS[id],r=it.rf||0,nx=ITEMS[it.base+'+'+(r+1)],g=refCost(it),o=ORES(r),a=it.type!=='weapon'?'防禦':it.atk?'攻擊':'魔攻',v=e=>e.type!=='weapon'?e.def:e.atk||e.matk;return`<div class="it rf"><span class="ic" style="background:${hex(it.col)}"></span><div><b>${it.name}<em>${s?'裝備中':''}</em></b><small>${nx?`${a} ${v(it)} → <u>${v(nx)}</u>・成功率 ${Math.round(RATE[r]*100)}%<br>${g.toLocaleString()} 金、星鐵礦 ×${o}`:`${a} ${v(it)}・已經是最高 +10`}</small></div><div class="acts">${nx?`<button class="btn primary" data-ref="${id}" data-slot="${s}" ${S.gold>=g&&count('ore')>=o?'':'disabled'}>精煉</button>`:''}</div></div>`}).join('')+`<p class="empty">+4 以前一定成功。之後失敗的話會退 1 級，裝備不會壞掉，也不會低於 +4。</p>`}
function smithAct(d){if(d.ore){const n=+d.ore,c=ITEMS.ore.price*n;if(S.gold<c)return;S.gold-=c;addItem('ore',n);AU.fx('coin');refMsg='「好眼光，這批成色不錯。」'}
  else if(d.ref){const id=d.ref,it=ITEMS[id],r=it.rf||0,nx=it.base+'+'+(r+1),g=refCost(it),o=ORES(r);if(!ITEMS[nx]||S.gold<g||count('ore')<o||(d.slot?S.eq[d.slot]!==id:!count(id)))return;S.gold-=g;removeItem('ore',o);const ok=Math.random()<RATE[r],to=ok?nx:it.base+'+'+Math.max(4,r-1);
    if(d.slot)S.eq[d.slot]=to;else{removeItem(id);addItem(to)}recalc();const p=P.g.position;AU.fx(ok?'refine':'fail');burst(p.x,1.2,p.z,ok?0xffd23f:0x8a8f9c,ok?18:8,.14);refMsg=ok?`「成了！」巴隆舉起<b>${ITEMS[to].name}</b>，${ITEMS[to].type==='weapon'?'刃口':'表面'}閃著光。`:to===id?`「可惜，火候差了一點。」${it.name}沒有變化。`:`「嘖，敲歪了。」${it.name}退回了 <b>${ITEMS[to].name}</b>。`;log(ok?`精煉成功：${ITEMS[to].name}`:`精煉失敗：${ITEMS[to].name}`,ok?'gold':'warn')}
  else return;renderSmith();save()}

/* ---------- 自動打怪 ---------- */
const BOT=(()=>{let on=false,left=0,done=0,q=null,skip=new Map(),hpT=0,mark=null,mT=0,mH=0,warned=false,idle=0;
  const DEF={mon:'any',n:30,hp:40,heal:'pot',skill:1,loot:1},cfg=()=>S.auto=Object.assign({},DEF,S.auto||{});
  const need1=q=>q.kill||Object.keys(MONS).find(k=>MONS[k].drops.some(e=>e[0]===q.item));
  const hasPot=()=>count('potion')+count('hipotion')+count('xpotion')>0;
  function start(qid){const c=cfg();if(S.hp<=0)return;q=qid?QM[qid]:null;if(!q&&c.mon==='quest'){q=QS.active().find(e=>QS.num(e)<e.n)||null;if(!q){log('目前沒有還沒完成的任務，先去接一個吧','warn');return}}
    on=true;done=0;left=q?0:c.n;skip.clear();mark=null;warned=false;idle=0;P.target=P.pending=P.dest=P.npcGo=null;for(const o of document.querySelectorAll('.ov'))o.hidden=true;AU.fx('join');log(q?`開始自動打怪：${q.name}`:`開始自動打怪${left?`，打 ${left} 隻`:''}`,'gold');ui()}
  function stop(msg,cls='gold'){if(!on)return;on=false;q=null;if(P){P.target=P.pending=null}if(msg){log(msg,cls);AU.fx('join')}ui()}
  const chasers=()=>mons.filter(m=>!m.dead&&m.chasing&&(m.tgt==null||m.tgt===NET.id)&&dist(P.g.position,m.g.position)<9);
  const okMon=m=>{if(m.dead||(skip.get(m)||0)>now)return false;if(m.g.position.z<GATEZ&&!S.boss)return false;if(inTown(m.g.position.x,m.g.position.z))return false;const w=q?need1(q):cfg().mon;return w==='any'?!m.d.boss&&m.d.lv<=S.lv+4:m.id===w};
  function tick(dt){if(!on)return;if(S.hp<=0){stop('你倒下了，自動打怪已停止','warn');return}
    const c=cfg(),pos=P.g.position,ch=chasers(),pc=S.hp/D.maxhp*100;hpT-=dt;
    if(q&&(S.q.a[q.id]==null||QS.num(q)>=q.n)){stop(`任務目標達成！回去找${NPCN[q.npc]}吧`);return}
    const full=left&&done>=left,bag=()=>{let b=null,bd=14;if(c.loot&&!ch.length)for(const d of drops){if((d.no||0)>2)continue;const l=Math.hypot(d.x-pos.x,d.z-pos.z);if(l<bd){bd=l;b=d}}return b};
    if(full&&!ch.length&&!P.dest&&!bag()){stop(`打完 ${done} 隻了，自動打怪結束`);return}
    if(P.sit){if(ch.length||(S.hp>=D.maxhp*.95&&S.sp>=D.maxsp*.5))P.sit=false;else return}
    if(pc<Math.max(c.hp,60)&&c.skill){const i=CLASSES[S.cls].skills.findIndex(k=>SKILLS[k].type==='heal'),k=CLASSES[S.cls].skills[i],l=k&&S.skills[k];if(l&&!(P.cds[k]>0)&&S.sp>=SKILLS[k].sp+l-1)useSkill(i)}
    if(pc<c.hp){if(c.heal==='pot'&&hasPot()){if(hpT<=0){usePot('hp');hpT=.8}}
      else{if(c.heal==='pot'&&!warned){warned=true;log('藥水喝完了，改成坐下休息','warn')}if(!ch.length){P.target=P.pending=P.dest=P.npcGo=null;P.sit=true;return}}}
    if(P.npcGo||P.pending||P.dest)return;
    const t=P.target;if(t&&!t.dead){
      if(mark!==t||t.hp<mH){mark=t;mH=t.hp;mT=0}else if((mT+=dt)>12){skip.set(t,now+15);P.target=null;return}
      if(c.skill){const k=CLASSES[S.cls].skills,near=dist(pos,t.g.position),pw=Math.max(D.atk,D.matk);
        for(const i of[3,2,1,0]){const s=SKILLS[k[i]],l=S.skills[k[i]]||0;if(!l||(s.job&&!S.job)||P.cds[k[i]]>0||S.sp<s.sp+l-1)continue;
          if(s.type==='heal'){if(pc<72){useSkill(i);return}continue}
          if(s.type==='buff'){if(!hasBuff(s.buff)&&near<12&&(t.d.boss||t.hp>pw*3)){useSkill(i);return}continue}
          if(near>(s.range||s.radius)+3)continue;
          if(s.type==='self'){if(near<s.radius&&(t.d.boss||monsIn(pos,s.radius*.9).length>=2)){useSkill(i);return}continue}
          if(s.type==='area'){if(t.d.boss||monsIn(t.g.position,s.radius*.9).length>=2||(i===2&&t.hp>pw*3)){useSkill(i);return}continue}
          if(t.hp>pw*(i===2?2.2:.5)){useSkill(i);return}}}return}
    {const b=bag();if(b){b.no=(b.no||0)+1;P.dest=new THREE.Vector3(b.x,0,b.z);return}}if(full&&!ch.length)return;
    let b=null,bd=1e9;for(const m of ch.length?ch:mons){if(!ch.length&&!okMon(m))continue;const l=dist(pos,m.g.position);if(l<bd){bd=l;b=m}}
    if(b){P.target=b;mark=null;idle=0;return}
    const w=q?need1(q):c.mon,sp=SPAWN[w];if(sp&&sp[2]<GATEZ&&!S.boss){stop(`要先打倒古樹巨人，才能到${MONS[w].name}那裡`,'warn');return}
    idle+=dt;if(sp&&idle>1&&Math.abs(pos.z-(sp[1]+sp[2])/2)>12){idle=0;P.dest=new THREE.Vector3(pathX((sp[1]+sp[2])/2),0,(sp[1]+sp[2])/2)}else if(pc<90&&idle>1.5)P.sit=true}
  function ui(){const b=$('autoBtn');b.classList.toggle('on',on);b.querySelector('em').textContent=on?(q?`${QS.num(q)}/${q.n}`:left?`${done}/${left}`:`${done} 隻`):'設定'}
  function render(){dlgKind='auto';const c=cfg();$('dlgTitle').textContent='自動打怪';const A=QS.active().filter(e=>QS.num(e)<e.n),chip=(k,v,t)=>`<button class="chip${String(c[k])===String(v)?' on':''}" data-set="${k}" data-v="${v}">${t}</button>`;
    $('dlgBody').innerHTML=`<h3>打什麼</h3><label class="fld"><select id="aMon"><option value="any">附近的怪（避開首領和太強的）</option>${A.length?`<option value="quest">目前任務：${A[0].name}</option>`:''}${Object.keys(MONS).filter(k=>S.boss||SPAWN[k][2]>GATEZ).map(k=>`<option value="${k}">${MONS[k].name}　Lv${MONS[k].lv}${MONS[k].boss?'（首領）':''}</option>`).join('')}</select></label>
     <h3>打幾隻</h3><div class="chips">${[10,30,50,100].map(n=>chip('n',n,n)).join('')}${chip('n',0,'不限')}<label class="num">自訂<input id="aN" type="number" inputmode="numeric" min="1" max="9999" value="${c.n||''}" placeholder="數量"></label></div>
     <h3>血量低於 <b id="aHpV">${c.hp}%</b> 時</h3><label class="rng one"><input type="range" id="aHp" min="10" max="90" step="5" value="${c.hp}"></label><div class="chips">${chip('heal','pot','喝藥水')}${chip('heal','sit','坐下回血')}</div><p class="empty">${c.heal==='pot'?`身上有 ${count('potion')+count('hipotion')+count('xpotion')} 瓶 HP 藥水。喝完會改成坐下休息。`:'先打完身邊的怪再坐下，回到 95% 就繼續。被打時會站起來。'}</p>
     <div class="chips">${`<button class="chip${c.skill?' on':''}" data-set="skill" data-v="${c.skill?0:1}">自動放技能</button><button class="chip${c.loot?' on':''}" data-set="loot" data-v="${c.loot?0:1}">自動撿東西</button>`}</div>
     <div class="row2" style="margin-top:14px"><button class="btn primary wide" data-act="go">開始</button></div>`;const s=$('aMon');s.value=c.mon;if(!s.value||s.selectedIndex<0){s.value='any'}s.onchange=()=>{cfg();S.auto.mon=s.value;save()};c.mon=s.value;
    $('aHp').oninput=e=>{S.auto.hp=+e.target.value;$('aHpV').textContent=e.target.value+'%'};$('aN').oninput=e=>{const v=Math.floor(+e.target.value);S.auto.n=v>0?Math.min(9999,v):0;document.querySelectorAll('#dlgBody [data-set="n"]').forEach(b=>b.classList.toggle('on',+b.dataset.v===S.auto.n))};$('dlg').hidden=false}
  function act(d){const c=cfg();if(d.set){c[d.set]=d.set==='heal'?(d.v==='sit'?'sit':'pot'):Math.max(0,+d.v||0);save();const y=$('dlgBody').scrollTop;render();$('dlgBody').scrollTop=y}else if(d.act==='go'){save();start()}}
  return{tick,render,act,start,stop,ui,kill(){if(on){done++;ui()}},toggle(){on?stop('自動打怪已停止'):render()},quick(){on?stop('自動打怪已停止'):start()},get on(){return on}}})();
function toggleSit(){if(!S||S.hp<=0)return;if(P.sit){P.sit=false;return}if(P.target||mons.some(m=>!m.dead&&m.chasing&&(m.tgt==null||m.tgt===NET.id)&&dist(P.g.position,m.g.position)<6)){log('旁邊有怪物，現在不能坐下','warn');return}P.dest=P.npcGo=P.pending=null;P.sit=true;log('坐下休息，HP 和 SP 會回得比較快','heal')}
