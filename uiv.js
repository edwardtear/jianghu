/* 江湖一生 · visual polish: a glyph for every kind of activity, quieter cards while a decision is waiting, the chronicle's
   purchases gathered into one line, coloured accents on good and bad news, a seal that fits any name, people cards
   that keep name and gender on one line, and the shop's repeated quality note said once. Display only. */
'use strict';
const CAT_GLYPH={season:'季',jh:'侠',train:'武',sect:'门',org:'府',work:'工',money:'财',spend:'用',fun:'乐',casino:'赌',crime:'黑',med:'医',jail:'囚',opp:'缘'};
const UQ_NOTE=['买到手的品质随机：粗制到神品，数值上下浮动，好的还带词条','Quality is rolled when you buy: crude to peerless, numbers vary, better pieces carry extra lines'];
addEventListener('load',()=>{
  /* activities: glyphs on the section heads, and no wall of 「先做决定」 while a decision waits */
  if(typeof actsHTML==='function'){const a0=actsHTML;actsHTML=function(){let h=a0.apply(this,arguments);const s=S,Z=zh();
    ACT_CATS.forEach(([cat,name])=>{const g=CAT_GLYPH[cat]||[...tr(name)][0];h=h.split(`<h4>${tr(name)}</h4>`).join(`<h4 class="ghead"><span class="gicon c-${cat}">${g}</span>${tr(name)}</h4>`)});
    if(s&&s.queue&&s.queue.length){const w=Z?'先做决定':'Decide first';h=h.split(`>${w}</span>`).join('></span>');
      h=h.replace(/<p class="result">([^<]*)<\/p>/,`<div class="pending"><span>$1</span><button class="btn main" data-close>${Z?'去做决定':'Go and decide'}</button></div>`);h=`<div class="blocked">${h}</div>`}
    return h}}
  /* every other sheet: the same section heads, with a glyph where the kind is clear */
  const HG={'兵器':'兵','护甲':'甲','靴子':'靴','护腕':'腕','衣饰':'衣','头饰':'盔','暗器':'暗','饰物':'饰','杂物':'器','坐骑':'骑','房产':'宅','产业':'业','丹药':'药','宠物':'宠','秘籍':'书','纪念':'念',
    'Weapons':'兵','Armour':'甲','Boots':'靴','Bracers':'腕','Hidden weapons':'暗','Charms':'饰','Mounts':'骑','Houses':'宅','Businesses':'业','Medicine':'药','Pets':'宠','Manuals':'书',
    '家人':'家','师门':'师','情缘':'情','朋友':'友','相识':'识','仇敌':'仇','徒弟':'徒','其他':'他','故人':'故','Family':'家','Your sect':'师','Love':'情','Friends':'友','Acquaintances':'识','Enemies':'仇','Others':'他'};
  const heads=h=>h.replace(/<div class="grp"><h4>([^<(]+?)(\s*<span class="muted">[^<]*<\/span>)?<\/h4>/g,(m,lab,cnt)=>{const k=lab.trim(),g=HG[k];return`<div class="grp"><h4 class="ghead">${g?`<span class="gicon c-${/[家师情友徒]/.test(g)?'season':/[仇故他识]/.test(g)?'crime':/[药宅业饰]/.test(g)?'money':'train'}">${g}</span>`:''}${k}${cnt||''}</h4>`});
  ['ownHTML','peopleHTML'].forEach(n=>{const f=globalThis[n];if(typeof f!=='function')return;globalThis[n]=function(){return heads(f.apply(this,arguments))}});
  /* the shop: the quality note once, not on every card */
  if(typeof shopHTML==='function'){const s0=shopHTML;shopHTML=function(){let h=s0.apply(this,arguments);const Z=zh(),n=UQ_NOTE[Z?0:1];if(!h.includes(n))return h;
    h=h.split(`<li>${n}</li>`).join('').split(` · ${n}`).join('').split(`${n} · `).join('').split(n).join('');
    const i=h.indexOf('<div class="grp">');const note=`<p class="shopnote">${Z?'⚒ 兵器护具买到手的品质随机：粗制到神品，数值上下浮动，好的还带词条。':'⚒ Weapons and armour are rolled when you buy: crude to peerless, numbers vary, the best carry extra lines.'}</p>`;
    return i<0?note+h:h.slice(0,i)+note+h.slice(i)}}
  /* the seal: four characters sit in a 2×2 grid, three or fewer in a column */
  if(typeof sideHTML==='function'){const h0=sideHTML;sideHTML=function(s){const h=h0.apply(this,arguments);return h.replace(/<div class="seal" aria-hidden="true">([^<]*)<\/div>/,(m,t)=>{const c=[...t];
    return c.length===4?`<div class="seal s4" aria-hidden="true">${c.map(x=>`<i>${x}</i>`).join('')}</div>`:m})}}
  /* the chronicle: a run of purchases becomes one line */
  if(typeof renderChron==='function'){const r0=renderChron;renderChron=function(){r0.apply(this,arguments);try{mergeBuys()}catch(e){}}}
  try{update(false)}catch(e){}});
const BUY_ZH=/^你花([\d,]+)两买下了(.+?)。$/,BUY_EN=/^You buy (.+?) for ([\d,]+) taels\.$/;
function mergeBuys(){const boxes=new Set([...document.querySelectorAll('#chron p')].filter(p=>BUY_ZH.test(p.textContent)||BUY_EN.test(p.textContent)).map(p=>p.parentElement));boxes.forEach(yl=>{const ps=[...yl.querySelectorAll(':scope>p')];let run=[];
  const flush=()=>{if(run.length>=3){const zhx=BUY_ZH.test(run[0].textContent);let tot=0;const cnt=new Map();
      run.forEach(p=>{const t=p.textContent,m=zhx?t.match(BUY_ZH):t.match(BUY_EN);const v=+(zhx?m[1]:m[2]).replace(/,/g,''),n=zhx?m[2]:m[1];tot+=v;cnt.set(n,(cnt.get(n)||0)+1)});
      const list=[...cnt].map(([n,k])=>k>1?(zhx?`${n}×${k}`:`${n} ×${k}`):n).join(zhx?'、':', ');
      run[0].className='buyline';run[0].textContent=zhx?`🛒 你买下了：${list}（共${tot.toLocaleString()}两）`:`🛒 You bought: ${list} (${tot.toLocaleString()} taels in all)`;run.slice(1).forEach(p=>p.remove())}run=[]};
  ps.forEach(p=>{const t=p.textContent;if(BUY_ZH.test(t)||BUY_EN.test(t))run.push(p);else flush()});flush()})}
