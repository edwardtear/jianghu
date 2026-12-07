/* 江湖一生 · the 武学 sheet: every art you know with its level and progress, and which ones you take into a fight */
'use strict';
const TIER_NM=[T('Common','寻常武学'),T('Intermediate','中乘武学'),T('Advanced','上乘武学'),T('Supreme','绝世武学')];
const CAT_NOTE={qing:T('Speed and dodging; better arts also move first, counter after a dodge, or move twice. One at a time.','提升身法与闪避；越高明的轻功，越能抢先出手、闪后反击，甚至多动一次。只能用一门。'),nei:T('Inner force and qi, plus a passive; one at a time.','提升内力与真气，另带一项被动；只能用一门。'),wai:T('Your attacks; up to three. Each suits a weapon: wield it and the technique is 15% stronger.','出手的招式，最多三门。各有合用的兵器，手持对路兵器，招式威力加一成半。'),anqi:T('Thrown weapons; one at a time. Also makes your pouch of hidden weapons hit harder.','飞镖、飞刀之类的手法，只能用一门。也让你暗器袋里的暗器打得更准更狠。')};
/* the passive an inner or lightness art adds, and the weapon an outer art wants */
function artExtra(s,a){if(typeof artCat!=='function'||typeof artWeapon!=='function')return'';const c=artCat(a),Z=zh(),t=a.tier||0,l=artLv(a);let h='';
  if(c==='nei'){const k=neiPasKey(a),P=NEI_PAS[k],v=neiPasVal(k,t,l);h+=`<span class="artpas">${Z?'被动':'Passive'}：${tr(P.n)}（${tr(P.d)}，${pctTxt(k,Math.min(v,{huti:.35,baidu:.95,sheng:.05}[k]||v))}）</span>`}
  if(c==='qing')h+=`<span class="artpas">${Z?'被动':'Passive'}：${tr(qingTxt(t,l))}</span>`;
  const w=artWeapon(a);if(w&&w!=='anqi'){const ok=artFits(s,a);h+=`<span class="artwpn${ok?' ok':''}">${Z?'宜用':'Best with'}：${tr(weaponName(w))}${ok?(Z?' · 已持，招式威力+15%':' · in hand, technique +15%'):''}</span>`}
  if(typeof artMilestones==='function'){const m=artMilestones(a);h+=`<span class="artms">${[[5,m[0]],[10,m[1]]].map(([n,x])=>`<span class="${l>=n?'on':''}">${Z?(n===5?'五成':'十成')+'火候：':'Mastery '+n+': '}${tr(x)}</span>`).join('')}</span>`}
  return h}
function artsSheetHTML(){const s=S,Z=zh(),use=combatArts(s),auto=!Array.isArray(s.loadout);
  if(!(s.arts||[]).length)return`<p class="muted">${Z?'还没学会任何武功。':'You have not learned any arts yet.'}</p>`;
  let h=`<p class="muted" style="margin:0 0 8px;font-size:14px">${Z?`出战武学 <b style="color:var(--ink)">${use.length} / 6</b>：轻功一门、内功一门、外功三门、暗器一门。只有出战的武学会在练功和打斗中长进；没出战的照样算进功力。`:`Fighting arts: <b style="color:var(--ink)">${use.length} / 6</b>: one lightness art, one inner art, three outer arts, one hidden-weapon art. Only fighting arts improve from training and fights; the rest still count toward your power.`}</p>`;
  {const kn=youFighter(s).skills.find(x=>x.innate);if(kn)h+=`<p class="muted" style="margin:0 0 8px;font-size:13px">${Z?`另有<b style="color:var(--ink)">天赋招式「${tr(SK[kn.id].n)}」</b>：来自你的名字，每场自动会用，不占这六个位置，也不会升级。`:`You also have a <b style="color:var(--ink)">natural knack, ${tr(SK[kn.id].n)}</b>: it comes from your name, is used in every fight on its own, takes none of these six slots and does not level up.`}</p>`}
  h+=`<p class="muted" style="margin:0 0 10px;font-size:13px">${auto?(Z?'现在是自动：每类都用最强的。点「出战」或「撤下」就改成你自己挑。':'Currently automatic: the strongest of each kind. Tap Fight or Bench to choose yourself.'):(Z?'由你挑选。':'Chosen by you.')} ${auto?'':`<button class="chip" data-artauto>${Z?'改回自动':'Back to automatic'}</button>`}</p>`;
  const card=a=>{const lv=artLv(a),on=use.includes(a),need=artNeed(a),pct=lv>=10?100:Math.round((a.xp||0)/need*100),c=artCat(a);
    const full=use.filter(x=>artCat(x)===c).length>=ART_CAT_SLOTS[c];const fit=a.sect&&a.sect===s.sect,ek=typeof effSk==='function'?effSk(a):a.sk,sk=ek&&SK[ek];
    const btn=!a.sk?'':on?`<button class="chip on" data-artoff="${esc(a.cn)}">${Z?'出战中 · 撤下':'Fighting · bench'}</button>`:`<button class="chip" data-arton="${esc(a.cn)}"${full?' disabled':''}>${full?(Z?'此类已满':'Kind full'):(Z?'出战':'Fight')}</button>`;
    return`<div class="rowb artrow${on?' on':''}" style="cursor:default"><span class="main"><b>${artName(a)} <span class="pill">${tr(ART_LV[lv])}</span></b>
      <span>${tr(TIER_NM[a.tier||0])}${sk?' · '+(Z?'招式：':'technique: ')+tr(sk.n):''}${fit?(Z?' · 本门武学，练得更快':' · your sect’s art, learns faster'):''}</span>
      ${sk&&SKD[ek]?`<span class="muted" style="font-size:12.5px">${tr(SKD[ek])}</span>`:''}${artExtra(s,a)}
      <span class="artbar" title="${pct}%"><i style="width:${pct}%"></i></span><span class="muted" style="font-size:12px">${lv>=10?(Z?'已臻十成火候，登峰造极':'Fully mastered'):(Z?`距下一成 ${pct}%`:`${pct}% to the next level`)}</span></span>
      <span class="side">${btn}</span></div>`};
  ['qing','nei','wai','anqi'].forEach(c=>{const list=(s.arts||[]).filter(a=>artCat(a)===c).sort((a,b)=>(use.includes(b)-use.includes(a))||((b.tier||0)-(a.tier||0))||(artLv(b)-artLv(a)));
    const n=use.filter(x=>artCat(x)===c).length;
    h+=`<div class="grp"><h4>${tr(ART_CAT_N[c])} <span class="muted">${n} / ${ART_CAT_SLOTS[c]}</span> <span class="muted" style="font-weight:400;font-size:12px">· ${tr(CAT_NOTE[c])}</span></h4>${list.length?`<div class="rows">${list.map(card).join('')}</div>`:`<p class="muted" style="font-size:13px;margin:2px 0 8px">${Z?'还没有。':'None yet.'}</p>`}</div>`});
  h+=`<p class="muted" style="margin-top:10px;font-size:12.5px">${Z?`长进快慢看根骨（${s.t.root}）和悟性（${s.t.wit}），本门武学快三成，品阶越高越慢。练功长外功，打坐长内功。`:`How fast you improve depends on Bones (${s.t.root}) and Insight (${s.t.wit}); your own sect’s arts are 30% faster; higher tiers are slower. Practice trains outer arts best, meditation inner arts.`}</p>`;
  return h}
(()=>{const rs=renderSheet;renderSheet=function(){if(SHEET&&SHEET.kind==='arts'){$('veil').innerHTML=sheetFrame(zh()?'武学':'Martial arts',artsSheetHTML());return}rs()}})();
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||!S)return;
  if(t.dataset.artsheet!=null){openSheet('arts');return}
  if(!SHEET||SHEET.kind!=='arts')return;
  const keep=()=>{const b=$('veil').querySelector('.sh-body'),y=b?b.scrollTop:0;store.set(slotKey(),S);renderSheet();update(false);const b2=$('veil').querySelector('.sh-body');if(b2)b2.scrollTop=y};
  if(t.dataset.arton){if(!Array.isArray(S.loadout))S.loadout=combatArts(S).map(a=>a.cn);const art=S.arts.find(x=>x.cn===t.dataset.arton);if(art&&!S.loadout.includes(art.cn)){const c=artCat(art);const n=combatArts(S).filter(x=>artCat(x)===c).length;if(n<ART_CAT_SLOTS[c])S.loadout.push(art.cn)}keep();return}
  if(t.dataset.artoff){if(!Array.isArray(S.loadout))S.loadout=combatArts(S).map(a=>a.cn);S.loadout=S.loadout.filter(x=>x!==t.dataset.artoff);keep();return}
  if(t.dataset.artauto!=null){delete S.loadout;keep();return}});
/* a way in: from the fighting stats and from the list of arts */
(()=>{const f0=fightHTML;fightHTML=function(s){const h=f0.apply(this,arguments);if(!h||!s.arts||!s.arts.length)return h;
  const i=h.indexOf('<div class="ftech">');const b=`<button class="chip artbtn" data-artsheet>${zh()?`⚔ 武学与出战（${combatArts(s).length}/${artSlots(s)}）`:`⚔ Arts & loadout (${combatArts(s).length}/${artSlots(s)})`}</button>`;
  return i<0?h+b:h.slice(0,i)+b+h.slice(i)}})();
/* your nemesis: how deep the grudge runs, and why, on their page */
(()=>{const ph=personHTML;personHTML=function(id){let h=ph(id);const s=S,p=person(s,id);if(!p||!p.nem||!s.nem||s.nem.pid!==p.id)return h;const m=s.nem,Z=zh(),w=WHY[m.why]||WHY.enemy;
  const box=`<div class="grp nembox"><h4>${Z?'宿敌':'Nemesis'}</h4><div class="bar"><div class="row"><span>${Z?'恨意':'Grudge'}</span><b>${m.heat}/100</b></div><div class="track"><div class="fill f-hp" style="width:${m.heat}%"></div></div></div>
   <p style="margin:6px 0 0;font-size:14px">${Z?`起因：${w.zh}。${s.age>m.at?`${cnNum(m.at)}岁那年结下，至今${cnNum(s.age-m.at)}年。`:'今年结下的。'}`:`Why: ${w.en}. ${s.age>m.at?`It began when you were ${m.at}, ${s.age-m.at} years ago.`:'It began this year.'}`}</p>
   <p class="muted" style="margin:4px 0 0;font-size:13px">${Z?`交手：你赢${cnNum(m.beat)}次，输${cnNum(m.lost)}次。恨意越深，对方越会走极端；化解的机会也会出现。`:`Clashes: you won ${m.beat}, lost ${m.lost}. The deeper the grudge, the further they will go; chances to end it will come too.`}</p></div>`;
  const i=h.indexOf('<div class="rows" style="margin-top:12px">');return i<0?h+box:h.slice(0,i)+box+h.slice(i)}})();
/* a sect war under way shows at the top of the People sheet */
(()=>{const ph=peopleHTML;peopleHTML=function(){let h=ph();const s=S,w=s&&s.swar;if(!w||!SECTS[w.a]||!SECTS[w.b]||(SHEET&&SHEET.tab==='dead'))return h;const Z=zh(),mine=s.sect===w.a||s.sect===w.b,yrs=Math.max(1,s.age-(w.at??w.since??w.start??s.age)+1)||1;
  const b=`<p class="warnrow" style="margin:0 0 10px">⚔ ${Z?`${SECTS[w.a].cn}与${SECTS[w.b].cn}交战中，第${cnNum(yrs)}年${mine?'。你的门派正在打仗。':'。'}`:`${SECTS[w.a].en} and ${SECTS[w.b].en} are at war, year ${yrs}.${mine?' Your sect is fighting.':''}`}</p>`;
  const m=h.match(/^<div class="tabs">[\s\S]*?<\/div>/);return m?m[0]+b+h.slice(m[0].length):b+h}})();
