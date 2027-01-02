/*! 數學圖形工具 math-figure
 * mathedu.tw @math.epi 提供　© 2026 math.epi　版權所有
 * 使用規則：可內嵌到任何網頁程式使用，但必須標示來源「mathedu.tw @math.epi 提供」（工具畫面右上方會固定顯示，請勿移除）；
 * 不得營利或商業使用，不得複製後當作自己的作品。程式碼裡標有「© math.epi」的註解請保留。
 * 第三方：KaTeX（MIT）執行時由 CDN 載入，授權聲明見 THIRD-PARTY.md。
 */
{
// 使用手冊。GUIDE_ON 改成 true，上方才會出現「使用教學」；要等手冊的網頁打得開
const GUIDE='https://math-epi.github.io/math-figure/manual.html', GUIDE_ON=false;
const $=i=>document.getElementById(i), clone=o=>JSON.parse(JSON.stringify(o)), {T,DEFS,CAT,VAR,TITLE,key,PANEL,axisPanel,hasAx,row,seg,chk,esc,setExpr,FGROUP}=FigUI;
const KEY='math-figure-demo-1', FAV='math-figure-fav-1', TURN=['solid','poly','space','round','globe','pl3','cubes','tri3'];
const DEF=()=>{const d={kind:'func',bw:false,student:false,...DEFS()};setExpr(d.func);return d;};
let doc=DEF();
// 有沒有只印在教師版的東西（blank 是綜合除法的「計算過程只印在教師版」）
const teaOf=S=>!!S.blank||Object.values(S.st).some(q=>q.t&&!q.hide);
/* ---------- 上一步 ---------- */
let past=[],next=[],lastK=null,lastT=0;
const push=k=>{const n=Date.now();if(!k||k!==lastK||n-lastT>1500){past.push(JSON.stringify(doc));if(past.length>200)past.shift();}lastK=k;lastT=n;next=[];};
const mut=(fn,k)=>{push(k);fn(doc[doc.kind]);render();};
// 改條件時，自己改過的標籤文字如果已經不符合新條件，就換回自動的文字
const autos=()=>Object.fromEntries(Fig.build(doc.kind,doc[doc.kind]).L.map(l=>[l.id,l.auto]));
const change=(fn,k)=>mut(S=>{const has=Object.keys(S.txt).length,a=has&&autos();fn(S);if(doc.kind==='func')setExpr(S);if(has){const b=autos();for(const i in S.txt)if(a[i]!==undefined&&b[i]!==undefined&&a[i]!==b[i])delete S.txt[i];}},k);
const go=(a,b)=>{if(!a.length)return;b.push(JSON.stringify(doc));doc=JSON.parse(a.pop());lastK=null;sel=null;closePop();Free.stop();render(true);};
/* ---------- 量標籤 ---------- */
const cache=new Map();
const okc=new Map(), texOk=t=>{if(!okc.has(t))okc.set(t,MathFigure.texOk(t));return okc.get(t);};
const html=MathFigure.texHtml, measure=t=>{if(!cache.has(t))cache.set(t,MathFigure.measureIn($('ms'),t));return cache.get(t);};
/* ---------- 畫面 ---------- */
let fig,view,sel=null,drag=null,tab='cond';
const css=(c,l)=>{if(l)return doc.bw||c==='y'?'#c4c4c4':Fig.mix(Fig.hex(c),'#ffffff',.65);return doc.bw?(c==='y'?'#666':'#000'):Fig.hex(c);};
function draw(){
  const S=doc[doc.kind], F=Fig.layout(Fig.build(doc.kind,S,{student:doc.student}),S,measure); fig=F;
  const el=$('stage'),W=el.clientWidth,H=el.clientHeight,b=F.box,w=b[2]-b[0],h=b[3]-b[1];
  if(!drag||!view||drag.t==='az')view={s:Math.max(4,Math.min((W-24)/w,(H-24)/h,78)),W,H,x:0,y:0},view.x=W/2-view.s*(b[0]+b[2])/2,view.y=H/2+view.s*(b[1]+b[3])/2;
  const fr=doc.kind==='free'; const s=view.s,PX=Fig.PT*s,X=v=>(view.x+v*s).toFixed(2),Y=v=>(view.y-v*s).toFixed(2); let hA='',hB='',hC='',hD=''; // 由下到上：塗色、坐標軸、線、點
  // 線條本身由 render.js 畫，這裡只加上看不見、讓滑鼠點得到的部分
  const o=(fr?Free.paper():'')+MathFigure.paint(F,{s,X,Y,css,bw:doc.bw,each:(p,g)=>{ const on=sel===p.id;
    if(p.ghost){const [x,y]=Fig.cm(F,p.pts[0]);if(p.mk)hD+=`<circle class="mkp" cx="${X(x)}" cy="${Y(y)}" r="${on?6:3}" fill="#fff" stroke="#2340b8" stroke-width="${on?2.4:1.2}" stroke-opacity="${on?1:.45}"/>`;hD+=`<circle data-id="${esc(p.id)}" data-h="${esc(p.h)}" cx="${X(x)}" cy="${Y(y)}" r="14" fill="transparent"/>`;return;}
    if(p.area){hA+=`<path data-id="${esc(p.id)}" class="ar" d="${g.d}" fill-rule="evenodd" fill="${on?'#2340b82b':'transparent'}"/>`;return;}
    if(p.dot){const {x,y}=g;if(on)hD+=`<circle cx="${X(x)}" cy="${Y(y)}" r="${5*PX}" fill="none" stroke="#2340b8" stroke-width="2"/>`;
      hD+=`<circle data-id="${esc(p.id)}" ${p.h?`data-h="${esc(p.h)}"`:''} cx="${X(x)}" cy="${Y(y)}" r="${Math.max(p.h?14:10,3*PX)}" fill="transparent"/>`;return;}
    if(on)hB+=`<${g.tag} points="${g.pts}" fill="none" stroke="#2340b8" stroke-opacity=".22" stroke-width="${g.lw+9}"/>`;
    const t=`<${g.tag} data-id="${esc(p.id)}" points="${g.pts}" fill="none" stroke="transparent" stroke-width="${p.light?7:15}"/>`; if(p.light)hA=t+hA;else if(p.id==='axis')hB=t+hB;else hC+=t; }});
  // 細的、後面的先墊底，曲線和點在上面才點得到
  $('svg').innerHTML=o+hA+hB+hC+hD+(fr?'<g id="fov">'+Free.overlay()+'</g>':'');
  const f=S.fs*Fig.PT*s;
  $('lbs').innerHTML=F.L.map(l=>{const m=measure(l.tex),x=view.x+(l.c0[0]-l.w/2)*s-m.ox*f,y=view.y-(l.c0[1]+l.h0/2)*s-m.oy*f;
    return `<div class="lb${sel===l.id?' on':''}" data-l="${esc(l.id)}" style="font-size:${f.toFixed(2)}px;transform:translate(${x.toFixed(2)}px,${y.toFixed(2)}px);color:${css(l.c)}">${html(l.tex)}</div>`;}).join('');
  el.classList.toggle('solid',TURN.includes(doc.kind)); el.classList.toggle('free',fr); el.classList.toggle('pick',fr&&Free.tool==='sel'); Free.bar(); $('reset').textContent=fr?'全部清空':'回到範例';
  $('info').innerHTML=`<span>印出來約 ${(F.tight[2]-F.tight[0]).toFixed(1)} × ${(F.tight[3]-F.tight[1]).toFixed(1)} 公分</span>`+(F.info?`<span class="val">${esc(F.info)}</span>`:'')+(F.dropped?'<span>有些數字會擠在一起，已自動省略</span>':'')+[...new Set(F.notes)].map(n=>`<span style="color:var(--hot)">${esc(n)}</span>`).join('');
  if(F.L.some(l=>!texOk(l.tex)))$('info').innerHTML+='<span style="color:var(--hot)">有文字裡的算式看不懂，印出來會不一樣，請改一下。</span>';
  if($('texon').checked)$('pre').textContent=Fig.tikz(F,S,doc.bw);
}
/* ---------- 點圖上的東西，旁邊跳出選項 ---------- */
const HUE=[['紅','#cc0000'],['橘','#e67300'],['黃','#d9a300'],['綠','#008000'],['青','#008c99'],['藍','#0000cc'],['紫','#6f2dbd'],['桃紅','#c2187f']];
const PAL=[['黑','#000000'],['深灰','#404040'],['中灰','#606060'],['灰','#808080'],['淺灰','#a6a6a6'],['淡灰','#c8c8c8'],['咖啡','#996633'],['深咖啡','#5c3a1e'],
 ...HUE,...[['深','#000000',.4],['亮','#ffffff',.35],['淡','#ffffff',.62]].flatMap(t=>HUE.map(h=>[t[0]+h[0],Fig.mix(h[1],t[1],t[2])]))];
const dashI=d=>`<svg viewBox="0 0 44 14"><path d="M0 7H44" stroke="currentColor" stroke-width="2.4" stroke-dasharray="${{s:'',d:'7 5',t:'2 4'}[d]}"/></svg>`, wI=w=>`<svg viewBox="0 0 44 14"><path d="M0 7H44" stroke="currentColor" stroke-width="${w*1.6}"/></svg>`;
const fI=f=>`<svg viewBox="0 0 32 20">${f==='l'||f==='s'?'<path d="M1 1H31V19H1z" fill="currentColor" opacity="'+(f==='s'?1:.25)+'"/>':`<path d="${f!=='g'?'M1 12 12 1M1 19 19 1M9 19 27 1M18 19 31 6M26 19 31 14':''}${f!=='h'?'M31 12 20 1M31 19 13 1M23 19 5 1M14 19 1 6M6 19 1 14':''}" stroke="currentColor" fill="none"/>`}<path d="M1 1H31V19H1z" stroke="currentColor" fill="none"/></svg>`;
const isNum=id=>/^t[xy]-?\d/.test(id), stId=id=>isNum(id)?'nums':id;
// 一條線帶著的標籤、記號，隱藏或只印在教師版時一起動
const LINK={meet:['msh','meetl'],tangent:['tl'],curve:['cl'],P:['Pl'],VO:['h','ra'],hgt:['hgl','hgr','hgx'],rad:['radl'],reg:['regl'],mean:['meanl'],dir:['dirl'],sh:['shv'],bars:['barl'],sec:['sece','sech','sd','sdl','sc','sr','srl','sR'],dih:['diha','dihl'],cc:['ccO','ccOl','ccr','ccrl'],ic:['icI','icIl','icr','icrl'],diag:['diO','dir'],axs:['axl','ra']};
const linked=id=>{const all=new Set([...fig.P,...fig.L].map(x=>x.id));return [id,...(LINK[id]||[]),...['l','r','x','t'].map(c=>id+c),...(/^s\d+$/.test(id)?['l'+id]:[])].filter((i,k,a)=>(k===0||all.has(i))&&a.indexOf(i)===k).map(stId);};
const noteOf=(S,id)=>(S.notes||[]).find(q=>q.id===id);
// 自己加的文字：先放在圖的正下方，再讓老師拖到要的位置
function addNote(){ closePop(); const k=doc.kind,S=doc[k],R=Fig.noteRef(fig,S,k),t=fig.tight,c=[(t[0]+t[2])/2,t[1]-.15],id='note'+(1+Math.max(0,...(S.notes||[]).map(q=>+q.id.slice(4)))); mut(S=>{S.notes=[...(S.notes||[]),{id,s:'文字',...atNote(R,c)}];delete S.st[id];}); pickLab(id,true); }
// 現成的圖變成自由畫圖：走「讀進 TikZ」同一條路
function toFree(){ let r=null;const T=teaOf(doc[doc.kind]); try{r=TikzIn.read(output().tikz)[0];if(!r||!r.n||!known({kind:'free',S:r.S}))r=null;}catch(e){r=null;} if(!r){hint('這張圖沒辦法改成自由畫圖。');return;}
  push();doc.kind='free';doc.free=fill('free',clone(r.S));sel=null;tab='cond';closePop();Free.reset();render(true);hint((r.miss.length?`有 ${r.miss.length} 個地方沒有轉過來，請檢查一下。`:'改成自由畫圖了，可以再加點、加線。')+(T?'「只印在教師版」的設定要重新勾。':'')+'按「上一步」可以回到原來的圖。'); }
const atNote=(R,c)=>({x:+((c[0]-R.o[0])/R.s[0]).toPrecision(5),y:+((c[1]-R.o[1])/R.s[1]).toPrecision(5)});
const killNote=id=>{sel=null;closePop();mut(S=>{S.notes=S.notes.filter(q=>q.id!==id);delete S.st[id];});};
function pickLab(id,focus){ sel=id; closePop(); const lb=[...document.querySelectorAll('.lb')].find(x=>x.dataset.l===id); if(!lb)return; const r=lb.getBoundingClientRect(); pop={left:r.left,right:r.right,top:r.top,bottom:r.bottom}; render(); if(focus&&$('ltxt')){$('ltxt').focus({preventScroll:innerWidth>600});$('ltxt').select();} }
let pop=null, popKey=''; // pop = 跳出的位置
const stg=(k,os,lab)=>`<div class="seg" role="group" aria-label="${lab}">${os.map(o=>`<button data-st="${k}:${o[0]}" title="${o[2]}" aria-label="${o[2]}">${o[1]}</button>`).join('')}</div>`;
function selbar(force){
  const k0=doc.kind,S=doc[k0],fr=k0==='free'; let l=sel&&fig.L.find(x=>x.id===sel),p=sel&&fig.P.find(x=>x.id===sel&&(!x.ghost||x.mk&&fr));
  if(sel&&!l&&!p)sel=null,pop=null; const hid=Object.keys(S.st).filter(k=>S.st[k].hide), tea=Object.keys(S.st).filter(k=>S.st[k].t&&!S.st[k].hide);
  $('sel').innerHTML='<span class="hint">'+(doc.student?`現在看到的是學生版${tea.length?'，有 '+tea.length+' 項只印在教師版。':'。點圖上的東西，可以設成只印在教師版。'}`:(fr?Free.hint():(k0==='func'&&!S.tan.pt?'':FigUI.HINT[k0]||'')+'點線條、點或文字，旁邊會跳出顏色和其他選項。'))+'</span>'+(fr||doc.student?'':'<button class="t" data-a="note">＋ 加文字</button><button class="t" data-a="tofree" title="變成一般的點和線，可以再加線、加點">改成自由畫圖</button>')+(hid.length?`<button class="t" data-a="show">顯示隱藏的 ${hid.length} 項</button>`:'');
  const box=$('pop'); if(!pop||!sel){box.hidden=true;box.textContent='';popKey='';return;}
  const nt=noteOf(S,sel), k=[k0,sel,!!S.pos[sel],doc.bw].join(); const c=l?l.c:p.s.c;
  {const b=box.querySelector('.ph b');if(b&&k===popKey)b.textContent=FigUI.name(sel,k0,!!l);}
  if(k!==popKey||force){ const fresh=box.hidden||popKey.split(',')[1]!==sel; popKey=k; const num=isNum(sel), ax=sel==='axis', W=[[1,wI(1),'細'],[2,wI(2),'中'],[3,wI(3),'粗']], line=fig.P.some(x=>x.id===sel&&!x.dot&&!x.area&&!x.ghost);
    box.innerHTML=`<div class="ph"><b>${esc(FigUI.name(sel,k0,!!l))}</b><button class="x" data-a="close" aria-label="關閉">✕</button></div>`
     +(l&&!num?FigUI.mx('ltxt',`<input class="f w tx" id="ltxt" aria-label="標籤文字" autocomplete="off" value="${esc(nt?nt.s:S.txt[sel]!==undefined?S.txt[sel]:friendly(l.tex))}">`,'w'):'')
     +(doc.bw?'<p class="note">正在看黑白印刷，先不能選顏色。</p>':`<div class="pal" role="group" aria-label="顏色">${PAL.map(q=>`<button data-c="${q[1]}" style="background:${q[1]}" title="${q[0]}" aria-label="${q[0]}"></button>`).join('')}</div><label class="oc"><input type="color" id="oc">其他顏色</label>`)
     +(p&&p.area?row('塗法',stg('f',[['l',fI('l'),'淡色'],['s',fI('s'),'實色'],['h',fI('h'),'斜線'],['g',fI('g'),'反方向斜線'],['x',fI('x'),'交叉線']],'塗法')):'')
     +(line&&!ax&&sel!=='grid'?row('粗細',stg('w',W,'粗細'))+row('線型',stg('d',[['s',dashI('s'),'實線'],['d',dashI('d'),'虛線'],['t',dashI('t'),'點線']],'線型')):'')
     +FigUI.extra(sel,k0,S)+(FigUI.group(sel,fig,!!l,k0).length?'<button class="p" data-a="all">同類的都用這個樣式</button>':'')
     +(ax||num||sel==='grid'?'':'<label class="c"><input type="checkbox" id="tea">只印在教師版</label>')
     +`<div class="pf">${l&&S.pos[sel]?'<button class="t" data-a="auto">放回自動位置</button>':''}${nt?'<button class="t" data-a="kill">刪除</button>':(num?'':'<button class="t" data-a="hide">隱藏</button>')+'<button class="t" data-a="undo1">恢復原樣</button>'}</div>`;
    box.hidden=false; showMath(); if(fresh)place(); }
  const h=Fig.hex(c).toLowerCase(); box.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===h)); if($('oc')&&document.activeElement!==$('oc'))$('oc').value=h; if($('tea'))$('tea').checked=!!(S.st[stId(sel)]||{}).t;
  if(p){const q=fig.P.find(x=>x.id===sel&&!x.dot)||p;box.querySelectorAll('[data-st]').forEach(b=>{const[k2,v]=b.dataset.st.split(':');b.setAttribute('aria-pressed',String(q.s[k2])===v);});}
}
// 放在點的東西旁邊，盡量不蓋住它；手機放在畫面下方
function place(){ const b=$('pop'); if(innerWidth<=600){b.style.left=b.style.top='';const d=pop.bottom-(innerHeight-b.offsetHeight-16);if(d>0)scrollBy(0,d);return;}
  const w=b.offsetWidth,h=b.offsetHeight,r=pop,g=14,W=innerWidth,H=innerHeight,cl=(v,a,z)=>Math.max(a,Math.min(z,v));
  // 往靠近的那一邊外側放，圖才不會被蓋住
  const s=$('stage').getBoundingClientRect(),L=r.left-g-w,R=r.right+g,lf=(r.left+r.right)/2<(s.left+s.right)/2;
  let x=lf&&L>=8?L:R,y=cl(r.top-60,8,H-h-8); if(x+w>W-8)x=L; if(x<8){x=cl(r.left,8,W-w-8);y=r.bottom+g+h<H?r.bottom+g:cl(r.top-g-h,8,H-h-8);}
  b.style.left=x+scrollX+'px';b.style.top=Math.max(8,y)+scrollY+'px'; }
const closePop=()=>{pop=null;$('pop').hidden=true;$('pop').textContent='';popKey='';};
// 點到別的地方就收起來，不擋路
addEventListener('pointerdown',e=>{if(pop&&!e.target.closest('#pop,#stage,.mm,.mk-ov,.mm-menu')){sel=null;closePop();draw();}},true);
// TeX → 老師看得懂的打法
const back=t=>{let s=t;for(let i=0;i<3;i++)s=s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,'$1/$2').replace(/\\sqrt\{([^{}]*)\}/g,'sqrt($1)').replace(/\^\{\\circ\}/g,'°').replace(/\^\{([^{}]*)\}/g,(m,a)=>a.length>1?'^('+a+')':'^'+a).replace(/_\{([^{}]*)\}/g,(m,a)=>a.length>1?'_('+a+')':'_'+a).replace(/\\text\{([^{}]*)\}/g,'$1');return s.replace(/\\colon ?/g,':').replace(/\\cdot ?/g,'*').replace(/\\approx ?/g,'≈').replace(/\\le(?![a-z]) ?/g,'≤').replace(/\\ge(?![a-z]) ?/g,'≥').replace(/\\ /g,' ').replace(/\\mathrel\{\/\\!\/\}/g,'∥').replace(/\\([a-z]+) ?/g,(m,a)=>{const k=Object.keys(Fig.SYM).find(i=>Fig.SYM[i]==='\\'+a);return k||m;}).replace(/\\/g,'');};
// 編輯器給的 LaTeX，能寫成一般打法的就寫成一般打法（A∩B、x^2），不能的才照原樣留著
const flat=t=>t.replace(/\\frac(\d)(\d)/g,'\\frac{$1}{$2}').replace(/([\^_])([A-Za-z0-9])/g,'$1{$2}').replace(/\^\\circ(?![a-z])/g,'^{\\circ}').replace(/\\emptyset/g,'\\varnothing').replace(/\\(?:rightarrow)(?![a-z])/g,'\\to').replace(/\\leq?(?![a-z])/g,'\\le').replace(/\\geq?(?![a-z])/g,'\\ge').replace(/\\neq?(?![a-z])/g,'\\ne').replace(/\^\{\\prime\}/g,"'");
const friendly=t=>{const a=flat(t),b=back(a).replace(/ +/g,' ').trim();return b&&!b.includes('\\')&&Fig.textTex(b).replace(/ /g,'')===a.replace(/ /g,'')?b:t;};
const setSt=(k,v,key)=>mut(S=>{const id=stId(sel);S.st[id]={...S.st[id],[k]:v};if(id==='bars'&&k==='c')S.st.barl={...S.st.barl,c:v};},key);
const act=e=>{const b=e.target.closest('button');if(!b)return; const a=b.dataset.a;
  if(b.dataset.c){const h=b.dataset.c,k=Object.keys(Fig.COL).find(i=>Fig.COL[i][1]===h);setSt('c',k||h);}
  else if(b.dataset.st){const[k,v]=b.dataset.st.split(':');setSt(k,k==='w'?+v:v);}
  else if(a==='close'){sel=null;closePop();render();}
  else if(a==='more'){tab='ax';sel=null;closePop();render();$('panel').scrollIntoView({block:'nearest'});}
  else if(a==='auto')mut(S=>delete S.pos[sel]);
  else if(a==='undo1')mut(S=>{const L=linked(sel),w=(S.st[sel]||{}).hide===false;delete S.st[stId(sel)];if(w)S.st[sel]={hide:false};L.forEach(i=>{if(S.st[i])delete S.st[i].t;});delete S.txt[sel];delete S.pos[sel];popKey='';});
  else if(a==='hide'){const L=linked(sel);sel=null;closePop();mut(S=>L.forEach(i=>{S.st[i]={...S.st[i],hide:true};}));}
  else if(a==='note')addNote();
  else if(a==='tofree')toFree();
  else if(a==='kill')killNote(sel);
  else if(a==='show')mut(S=>{for(const k in S.st)if(S.st[k].hide)delete S.st[k].hide;});
  else if(a==='all'){const l=fig.L.find(l=>l.id===sel),p=fig.P.find(p=>p.id===sel&&!p.dot)||fig.P.find(p=>p.id===sel),L=FigUI.group(sel,fig,!!l,doc.kind);mut(S=>{const{hide,t,...o}=S.st[sel]||{};const c=(l||{c:p&&p.s.c}).c;L.forEach(i=>{S.st[i]={...S.st[i],...o,c};});});} };
$('sel').addEventListener('click',act);$('pop').addEventListener('click',act);
$('pop').addEventListener('change',e=>{if(e.target.id==='tea'){const v=e.target.checked,L=linked(sel);if(doc.student){sel=null;closePop();}mut(S=>L.forEach(i=>{S.st[i]={...S.st[i],t:v};}));}});
$('pop').addEventListener('input',e=>{ if(e.target.id==='oc')setSt('c',e.target.value,'oc'+sel);
  if(e.target.id==='ltxt'){const v=e.target.value,id=sel;if(!v.trim())return;mut(S=>{if(own(S,id,v))return;if(id==='nx'&&S.ax)S.ax.lx=v;else if(id==='ny'&&S.ax)S.ax.ly=v;else S.txt[id]=v;},'txt'+id);}});
{ let m=null; $('pop').addEventListener('pointerdown',e=>{if(!e.target.closest('.ph')||e.target.closest('button')||innerWidth<=600)return;const b=$('pop');m=[e.clientX-b.offsetLeft,e.clientY-b.offsetTop];b.setPointerCapture(e.pointerId);e.preventDefault();});
  $('pop').addEventListener('pointermove',e=>{if(m){$('pop').style.left=e.clientX-m[0]+'px';$('pop').style.top=e.clientY-m[1]+'px';}});
  for(const t of ['pointerup','pointercancel'])$('pop').addEventListener(t,()=>{m=null;}); }
/* ---------- 選單與常用圖 ---------- */
$('cats').innerHTML='<div id="fav"></div>'+CAT.map(c=>`<div class="cg"><h2>${c[0]}</h2>${c[1][0][1].startsWith('func:')?FGROUP.map(g=>`<div class="fg" role="group" aria-label="${g[0]}"><span>${g[0]}</span>${g[1].map(q=>`<button data-go="func:${q[0]}" title="${TITLE['func:'+q[0]]}" aria-label="${TITLE['func:'+q[0]]}">${q[1]}</button>`).join('')}</div>`).join(''):`<div class="g">${c[1].map(i=>`<button data-go="${i[1]}">${i[0]}</button>`).join('')}${c[1][0][1]==='free'?'<button data-tk>讀進 TikZ</button>':''}</div>`}</div>`).join('');
const favs=()=>{try{return JSON.parse(localStorage.getItem(FAV))||[];}catch(e){return [];}};
const saveFav=L=>{try{localStorage.setItem(FAV,JSON.stringify(L));return true;}catch(e){return false;}};
const canSave=(()=>{try{localStorage.setItem(FAV+'-t','1');localStorage.removeItem(FAV+'-t');return true;}catch(e){return false;}})();
// 網頁存不了東西時（例如被放進有限制的框架），不顯示這一區
function drawFav(msg=''){ if(!canSave){$('fav').hidden=true;return;} $('fav').innerHTML=`<h2>我的常用圖</h2><div class="fv">${favs().map((q,i)=>`<div><button data-fav="${i}">${esc(q.name)}</button><button class="dl" data-del="${i}" aria-label="刪掉常用圖 ${esc(q.name)}" title="刪掉">✕</button></div>`).join('')}</div><form id="ff"><input class="f w" id="fn" placeholder="取個名字" aria-label="常用圖的名稱" autocomplete="off" maxlength="20"><button class="p">存起來</button></form><p class="note" role="status">${msg||(favs().length?'':'目前這張圖可以存起來，下次直接點出來改。')}</p>`; }
$('cats').addEventListener('submit',e=>{e.preventDefault();const S=doc[doc.kind],n=$('fn').value.trim()||TITLE[key(doc.kind,S)],L=favs();L.push({name:n,kind:doc.kind,S:clone(S)});drawFav(saveFav(L)?'已存「'+esc(n)+'」':'這個瀏覽器不讓網頁存東西，沒有存成');});
let gone=null;
$('cats').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return; const D=b.dataset;
  if(D.del){const L=favs();gone=L.splice(+D.del,1)[0];saveFav(L);drawFav('已刪掉「'+esc(gone.name)+'」 <button class="p" data-back="1">放回來</button>');return;}
  if(D.back){const L=favs();L.push(gone);saveFav(L);drawFav();return;}
  if(D.fav){const q=favs()[+D.fav];if(!q)return;if(!known(q)){drawFav('「'+esc(q.name)+'」是用比較新的版本畫的，這一版打不開。');return;}push();doc.kind=q.kind;doc[q.kind]=fill(q.kind,q.S);} else if(D.go){const [k,f]=D.go.split(':');push();doc.kind=k;if(f&&f!==doc[k][VAR[k]])FigUI.pick(k,f,doc[k]);} else return;
  sel=null;tab='cond';closePop();Free.reset();if(innerWidth<=1120)$('cat').open=false;render(true);});
/* ---------- 右邊的條件 ---------- */
const get=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o), set=(o,p,v)=>{const k=p.split('.'),l=k.pop();k.reduce((a,q)=>a[q],o)[l]=v;};
let panelH='';
function panel(){ const k=doc.kind,S=doc[k],A=hasAx(k,S); if(!A)tab='cond';
  const h=(A?`<div class="tabs" role="tablist"><button role="tab" data-tab="cond" aria-selected="${tab==='cond'}">條件</button><button role="tab" data-tab="ax" aria-selected="${tab==='ax'}">${['line','dist','box'].includes(k)?'數線樣式':'坐標軸'}</button></div>`:'')+(tab==='ax'?axisPanel(k,S):PANEL[k](S));
  if(h===panelH)return; panelH=h; const a=document.activeElement,id=a&&$('panel').contains(a)&&a.id; let r=null;try{r=id&&[a.selectionStart,a.selectionEnd];}catch(e){}
  $('panel').innerHTML=h; if(id&&$(id)){$(id).focus({preventScroll:true});if(r&&r[0]!=null)try{sync1(S,$(id));$(id).setSelectionRange(...r);}catch(e){}} }
const sync1=(S,e)=>{const v=get(S,e.dataset.p);if(e.type==='checkbox')e.checked=!!v;else{const t=v==null?'':String(v);if(e.value!==t)e.value=t;}};
function sync(){
  const S=doc[doc.kind]; panel();
  const all=q=>[...$('panel').querySelectorAll(q),...$('pop').querySelectorAll(q)];
  all('[data-p]').forEach(e=>{sync1(S,e);e.setAttribute('aria-invalid',!!fig.errs[e.dataset.p==='custom'?'expr':e.dataset.p]);});
  all('[data-hid]').forEach(e=>{const h=(S.st[e.dataset.hid.split(' ')[0]]||{}).hide;e.checked=e.dataset.off?h===false:!h;});
  all('[data-tea]').forEach(e=>{e.checked=!!(S.st[e.dataset.tea.split(' ')[0]]||{}).t;});
  all('[data-e]').forEach(e=>{e.textContent=fig.errs[e.dataset.e]||'';});
  all('[data-n]').forEach(e=>{e.textContent=get(S,e.dataset.n);});
  all('[data-s]').forEach(g=>{let v=get(S,g.dataset.s);if(/\.bg$/.test(g.dataset.s))v=v===true?'#ffffff':v||'';v=String(v);g.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));});
  if($('echo')){try{$('echo').innerHTML=html('y='+Fig.tex(Fig.simp(Fig.parse(S.expr))));}catch(e){$('echo').textContent='（還沒打完）';}}
  showMath();
  document.querySelectorAll('[data-go]').forEach(b=>b.setAttribute('aria-current',b.dataset.go===key(doc.kind,S)));
  $('undo').disabled=!past.length;$('redo').disabled=!next.length;$('bw').setAttribute('aria-pressed',doc.bw);$('stu').setAttribute('aria-pressed',doc.student);
}
/* ---------- 數學式欄位：打不出來的式子直接顯示成數學式，點它就能再改 ---------- */
function showMath(){ document.querySelectorAll('.mx').forEach(w=>{const i=w.querySelector('input'),v=w.querySelector('.mv'),x=w.querySelector('.fx'),on=i.value.includes('\\')&&document.activeElement!==i;
  if(v.hidden===on){v.hidden=!on;w.classList.toggle('on',on);i.tabIndex=on?-1:0;x.textContent=on?'✕':'∑';x.setAttribute('aria-label',on?'清掉這個數學式':'開啟數學式編輯器');}
  if(on&&v.dataset.t!==i.value){v.dataset.t=i.value;v.innerHTML=html(i.value);v.setAttribute('aria-label','修改這個數學式');} }); glow(); }
/* ∑ 的提示：還沒用過編輯器時，第一個 ∑ 慢慢發亮；點進哪一格，那一格的 ∑ 就亮起來。提示文字馬上出現，不等瀏覽器內建的 title */
const FXU='math-figure-fx-used'; let fxUsed=false; try{fxUsed=!!localStorage.getItem(FXU);}catch(e){}
function glow(){ const a=document.activeElement,f=a&&a.matches&&a.matches('.mx input')?a.parentNode:null,L=[...document.querySelectorAll('.mx:not(.on)')],first=fxUsed?null:f||L.find(w=>w.closest('#pop'))||L[0]; L.forEach(w=>{const x=w.querySelector('.fx');x.classList.toggle('lit',w===f);x.classList.toggle('pulse',w===first);}); }
let tipOf=null; function tip(b,t){ const e=$('fxtip'); tipOf=b||null; if(!b){e.hidden=true;return;} e.textContent=t||b.getAttribute('aria-label'); e.hidden=false; const r=b.getBoundingClientRect(),w=e.offsetWidth,h=e.offsetHeight,x=Math.max(6,Math.min(innerWidth-w-6,r.left+r.width/2-w/2)),up=r.top-h-9>=4; e.style.left=x+'px';e.style.top=(up?r.top-h-9:r.bottom+9)+'px';e.classList.toggle('dn',!up);e.style.setProperty('--ax',r.left+r.width/2-x+'px'); }
const fxOf=e=>e.target.closest&&e.target.closest('.mx [data-fx]');
document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const b=fxOf(e);if(b)tip(b);else if(tipOf&&!(document.activeElement&&tipOf.parentNode===document.activeElement.parentNode))tip();});
document.addEventListener('focusin',e=>{const b=fxOf(e);if(b){if(b.matches(':focus-visible'))tip(b);}else if(e.target.matches('.mx input')&&!fxUsed&&!e.target.value.includes('\\'))tip(e.target.parentNode.querySelector('.fx'),'按 ∑ 開啟數學式編輯器');else tip();});
document.addEventListener('focusout',()=>tip());document.addEventListener('input',()=>tip());for(const t of ['scroll','resize'])addEventListener(t,()=>{if(!tipOf)return;const r=tipOf.getBoundingClientRect();if(!tipOf.isConnected||r.bottom<0||r.top>innerHeight)tip();else tip(tipOf,$('fxtip').textContent);},true);document.addEventListener('keydown',e=>{if(e.key==='Escape')tip();});
const hint=t=>{$('sel').innerHTML='<span class="hint" style="color:var(--hot)">'+t+'</span>';};
function openMath(id){ const el=$(id);if(!el)return; tip(); if(!fxUsed){fxUsed=true;try{localStorage.setItem(FXU,'1');}catch(e){}glow();} const p=el.dataset.p,k=doc.kind,lid=sel,v=el.value;
  const put=s=>{ if(doc.kind!==k)return; if(k==='free'&&/^pts\.\d+\.n$/.test(p))return change(S=>{Free.rename(S,p,s);}); if(id==='ltxt')return setTxt(lid,s); const q=p.split('.');q.pop();if(q.length&&get(doc[k],q.join('.'))==null)return; change(S=>set(S,p,s)); };
  MathField.open(el.closest('.mx'),v.trim()?Fig.textTex(v):'',t=>{ if(!MathFigure.texOk(t)){hint('這個式子圖上畫不出來，沒有放進去。請換個寫法再試。');return;} put(friendly(t)); showMath(); })
   .catch(()=>hint('數學式編輯器載入不了，請檢查網路後再按一次。')); }
const own=(S,id,v)=>{const q=noteOf(S,id);if(q){q.s=v;return true;}const x=FigUI.EXT[doc.kind];return !!(x&&x.txt(S,id,v));};
function setTxt(id,v){ if(noteOf(doc[doc.kind],id))mut(S=>own(S,id,v.trim()?v:'文字')); else if(FigUI.EXT[doc.kind]&&Free.base(id))mut(S=>own(S,id,v)); else if(v.trim())mut(S=>{if(id==='nx'&&S.ax)S.ax.lx=v;else if(id==='ny'&&S.ax)S.ax.ly=v;else S.txt[id]=v;}); else mut(S=>{if(id==='nx'&&S.ax)S.ax.lx='x';else if(id==='ny'&&S.ax)S.ax.ly='y';else delete S.txt[id];}); if(sel===id)selbar(true); }
document.addEventListener('click',e=>{const b=e.target.closest('[data-fx]');if(!b)return;const id=b.dataset.fx,el=$(id);if(b.classList.contains('fx')&&b.parentNode.classList.contains('on')){MathField.close();if(id==='ltxt')setTxt(sel,'');else change(S=>set(S,el.dataset.p,''));showMath();if($(id))$(id).focus();}else openMath(id);});
document.addEventListener('focusin',e=>{if(e.target.closest('.mx'))showMath();});document.addEventListener('focusout',e=>{if(e.target.closest&&e.target.closest('.mx'))setTimeout(showMath,0);});
// 和考卷、講義一樣，在欄位裡按 Alt+M（Mac 是 Option+M）也會開
addEventListener('keydown',e=>{if(!e.altKey||e.ctrlKey||e.metaKey||e.code!=='KeyM'||MathField.busy())return;e.preventDefault();e.stopImmediatePropagation();const i=document.activeElement;if(i&&i.closest('.mx')&&!e.repeat)openMath(i.closest('.mx').querySelector('input').id);},true);
function render(f){if(f)MathField.close();draw();selbar(f);sync();if(!embed)try{localStorage.setItem(KEY,JSON.stringify(doc));}catch(e){}}
for(const R of [$('panel'),$('pop')])R.addEventListener('input',e=>{const p=e.target.dataset.p;if(!p)return;const v=e.target.type==='checkbox'?e.target.checked:e.target.type==='range'?+e.target.value:e.target.value;change(S=>{if(doc.kind!=='free'||!Free.rename(S,p,v))set(S,p,v);},p);});
$('panel').addEventListener('change',e=>{const D=e.target.dataset;if(D.tea){const v=e.target.checked;mut(S=>D.tea.split(' ').forEach(i=>{S.st[i]={...S.st[i],t:v};}));return;}if(!D.hid)return;const on=e.target.checked;mut(S=>D.hid.split(' ').forEach(i=>{S.st[i]={...S.st[i]};if(on&&!D.off)delete S.st[i].hide;else S.st[i].hide=!on;}));});
$('panel').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='quick')$('qgo').click();});
for(const R of [$('panel'),$('pop')])R.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const g=b.closest('[data-s]'),D=b.dataset;
  if(D.tab){tab=D.tab;sync();}
  else if(g){const p=g.dataset.s,old=get(doc[doc.kind],p);const v=typeof old==='number'?+D.v:typeof old==='boolean'&&!/\.bg$/.test(p)?D.v==='true':D.v;change(S=>{set(S,p,v);if(p==='ax.Opos')delete S.pos.O;if(p==='ax.npos'){delete S.pos.nx;delete S.pos.ny;}if(p==='ax.w'&&S.st.axis)delete S.st.axis.w;if(p==='mode')keepTri(S,v);});}
  else if(D.tg)change(S=>set(S,D.tg,!get(S,D.tg)));
  else if(D.rm)change(S=>{const k=D.rm.split('.'),i=+k.pop();get(S,k.join('.')).splice(i,1);});
  else if(D.seg)change(S=>{ const L=S.segs,jo=g=>g.j||0; if(D.seg[0]==='-'){const j=+D.seg.slice(1);S.segs=L.filter(g=>jo(g)!==j);return;}
    if(D.seg!=='new'){const j=+D.seg,g=FigUI.TPL['line.segs']({segs:L.filter(q=>jo(q)===j)});if(j)g.j=j;L.splice(L.map(jo).lastIndexOf(j)+1,0,g);return;}
    // 新的不等式從第一段的中間開始往右，一加上去就看得到交集
    const v=t=>{try{return t.trim()?Fig.value(t).v:null;}catch(e){return null;}},a=v(L[0].a),b=v(L[0].b),m=a!==null&&b!==null?(b-a>=1.5?Math.round((a+b)/2):(a+b)/2):a!==null?a+1:b!==null?b-1:0; L.push({a:Fig.nice(+m.toFixed(4)),ao:true,b:'',bo:true,j:1+Math.max(...L.map(jo))}); fitLine(S); });
  else if(D.add)change(S=>{const L=get(S,D.add),k=doc.kind+'.'+D.add;if(L.length<(FigUI.MAX[k]||12))L.push(FigUI.TPL[k](S));});
  else if(D.act)change(S=>FigUI.ACT[D.act](S,doc.kind));
  else if(b.id==='qgo'){try{const r=$('quick').value.split(/且|\band\b|;|；/).flatMap((t,j)=>ineq(t).map(g=>j?{...g,j}:g));if(r.length>12)throw Error('太多段了，請少打幾個');change(S=>{S.segs=r;fitLine(S);S.pos={};});$('qerr').textContent='';}catch(x){$('qerr').textContent=x.message;}}});
// 換「已知條件」時，三角形保持原來的樣子
function keepTri(S,to){ const V=k=>{try{return Fig.value(S[k]).v;}catch(e){return NaN;}},P=fig.P.filter(p=>['BC','CA','AB'].includes(p.id)); if(P.length<3)return; const L=id=>{const p=P.find(q=>q.id===id).pts.map(q=>q.m);return Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);},a=L('BC'),b=L('CA'),c=L('AB'),A=(x,y,z)=>Math.acos((y*y+z*z-x*x)/(2*y*z))*180/Math.PI,s=(k,v)=>{const o=V(k);if(!(Math.abs(o-v)<1e-6))S[k]=/[ABC]/.test(k)?String(+v.toFixed(2)):Fig.nice(+v.toFixed(9));}; s('a',a);s('b',b);s('c',c);s('A',A(a,b,c));s('B',A(b,a,c));s('C',A(c,a,b)); }
/* 直接打不等式 */
function ineq(s){ const out=[]; const bad=()=>{throw Error('看不懂，請照 -2 < x <= 3 這樣打');}; const V=t=>{Fig.value(t);return t.trim();};
  s=s.replace(/≤|≦|＜=|=</g,'<=').replace(/≥|≧|＞=|=>/g,'>=').replace(/＜/g,'<').replace(/＞/g,'>').replace(/[−–]/g,'-').trim(); if(!s)bad();
  for(const q of s.split(/或|\bor\b|,|，|、/)){ const p=q.split(/(<=|>=|<|>)/).map(t=>t.trim()); if(p.length!==3&&p.length!==5)bad();
    const ab=p.length===3&&p[0].match(/^\|\s*x\s*(?:([-+])\s*([^|]+))?\|$/i);
    if(ab){const c=ab[1]?Fig.value(ab[2]).v*(ab[1]==='-'?1:-1):0,r=Fig.value(p[2]).v,eq=p[1].length===2;if(r<=0)throw Error('絕對值的右邊要大於 0');const a=Fig.nice(c-r),b=Fig.nice(c+r);
      if(p[1][0]==='<')out.push({a,ao:!eq,b,bo:!eq});else out.push({a:'',ao:true,b:a,bo:!eq},{a:b,ao:!eq,b:'',bo:true});continue;}
    const g={a:'',ao:true,b:'',bo:true}, isx=t=>/^x$/i.test(t); const put=(op,v,left)=>{const less=(op[0]==='<')!==left;if(less){g.b=V(v);g.bo=op.length===1;}else{g.a=V(v);g.ao=op.length===1;}};
    if(p.length===3){if(isx(p[0]))put(p[1],p[2],false);else if(isx(p[2]))put(p[1],p[0],true);else bad();}
    else{if(!isx(p[2])||p[1][0]!==p[3][0])bad();put(p[1],p[0],true);put(p[3],p[4],false);if(Fig.value(g.a).v>Fig.value(g.b).v)throw Error('兩邊的大小相反了');}
    out.push(g); }
  return out; }
function fitLine(S){const v=S.segs.flatMap(g=>[g.a,g.b]).filter(Boolean).map(t=>Fig.value(t).v);let a=Fig.value(S.ax.x0).v,b=Fig.value(S.ax.x1).v;const lo=Math.min(...v),hi=Math.max(...v);if(lo>=a+.5&&hi<=b-1)return;
  const span=Math.max(hi-lo,4),d=[1,2,5,10,20,50,100,200,500,1000].find(k=>(span+4*k)/k<=16)||Math.ceil(span/10);S.ax.dx=String(d);S.ax.x0=String(Math.floor(lo/d)*d-1.5*d);S.ax.x1=String(Math.ceil(hi/d)*d+1.5*d);}
/* ---------- 圖上的操作 ---------- */
const st=$('stage');
const xy=e=>{const r=st.getBoundingClientRect();return [(e.clientX-r.left-view.x)/view.s,(view.y-(e.clientY-r.top))/view.s];};
st.addEventListener('pointerdown',e=>{ if(e.button)return; let t=e.target;
  if(doc.kind==='free'&&Free.tool!=='sel'){ if(drag)return; if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur(); sel=null;closePop(); drag={t:'tool',pid:e.pointerId}; e.preventDefault(); Free.down(e); return; } const near=t.closest('.lb')&&document.elementsFromPoint(e.clientX,e.clientY).find(q=>{if(!q.dataset.h)return false;const r=q.getBoundingClientRect();return Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2)<10;}); if(near)t=near; // 文字蓋到可以拖的點時，先給點
  const lb=t.closest('.lb'),h=t.dataset.h,id=t.dataset.id; const p=xy(e),S=doc[doc.kind]; if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
  if(lb){const l=fig.L.find(x=>x.id===lb.dataset.l);drag={t:'lb',id:l.id,p,c0:l.c0};}
  else if(doc.kind==='free'&&Free.grab(id,h,e))drag={t:'free',h,id}; else if(h&&FigUI.DRAG[doc.kind])drag={t:'h',h,id,p}; else if(TURN.includes(doc.kind))drag={t:'az',id,x:e.clientX,y:e.clientY,az:S.az,el:S.el}; else drag={t:'click',id};
  drag.cx=e.clientX;drag.cy=e.clientY;drag.pid=e.pointerId;drag.snap=JSON.stringify(doc); if(drag.t!=='click')e.preventDefault(); });
addEventListener('pointermove',e=>{ if(doc.kind==='free'&&Free.tool!=='sel'&&(drag?drag.t==='tool'&&drag.pid===e.pointerId:e.target.closest&&e.target.closest('#stage'))){Free.move(e);return;} if(!drag||e.pointerId!==drag.pid||drag.t==='click')return; if(!drag.moved){if(Math.hypot(e.clientX-drag.cx,e.clientY-drag.cy)<4)return;drag.moved=1;closePop();}
  const S=doc[doc.kind],p=xy(e);
  if(drag.t==='lb'){ // 位置記成「離第一個錨點多遠」，改條件時會跟著走
    const l=fig.L.find(x=>x.id===drag.id);if(!l)return;const nt=noteOf(S,drag.id);if(nt)Object.assign(nt,atNote(Fig.noteRef(fig,S,doc.kind),[drag.c0[0]+p[0]-drag.p[0],drag.c0[1]+p[1]-drag.p[1]]));const a=Fig.cm(fig,l.at[0]);if(!nt)S.pos[drag.id]=[drag.c0[0]+p[0]-drag.p[0]-a[0],drag.c0[1]+p[1]-drag.p[1]-a[1]].map(v=>+v.toFixed(3));sel=drag.id;}
  else if(drag.t==='az'){const rd=doc.kind==='round',lo=rd?4:-85,hi=rd?75:85;if(!rd)S.az=Math.round((((drag.az-(e.clientX-drag.x)*.5)%360)+360)%360);S.el=Math.round(Math.max(lo,Math.min(hi,drag.el+(e.clientY-drag.y)*.4)));}
  else if(drag.t==='free')Free.pull(e);
  else { try{FigUI.DRAG[doc.kind](S,drag.h,[p[0]/fig.unit[0],p[1]/fig.unit[1]]);}catch(x){} }
  render(); });
const end=e=>{ if(!drag||e.pointerId!==drag.pid)return; const d=drag;drag=null; if(d.t==='tool'){Free.up(e);return;} if(d.t==='free'){render();Free.drop();} if(d.moved){past.push(d.snap);next=[];lastK=null;} else if(e.type==='pointerup'){sel=d.id||null;closePop();if(sel){const lb=d.t==='lb'&&[...document.querySelectorAll('.lb')].find(x=>x.dataset.l===sel);const b=lb?lb.getBoundingClientRect():{left:e.clientX-8,right:e.clientX+8,top:e.clientY-8,bottom:e.clientY+8};pop={left:b.left,right:b.right,top:b.top,bottom:b.bottom};}} else return; render(); };
addEventListener('pointerup',end);addEventListener('pointercancel',end);
st.addEventListener('dblclick',e=>{if(e.target.closest('.lb')&&$('ltxt')){$('ltxt').focus();$('ltxt').select();}});
addEventListener('keydown',e=>{ if(MathField.busy())return; const ae=document.activeElement, inF=/INPUT|SELECT|TEXTAREA/.test(ae.tagName)&&ae.type!=='checkbox'&&ae.type!=='range';
  if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){e.preventDefault();e.key.toLowerCase()==='y'||e.shiftKey?go(next,past):go(past,next);return;}
  if(doc.kind==='free'&&!inF){if((e.key==='Delete'||e.key==='Backspace')&&sel){e.preventDefault();Free.del(sel);return;}if(e.key==='Enter'&&Free.busy){Free.done();return;}if(e.key==='Escape'&&!sel&&Free.cancel())return;}
  if(!inF&&(e.key==='Delete'||e.key==='Backspace')&&sel&&noteOf(doc[doc.kind],sel)){e.preventDefault();killNote(sel);return;}
  if(e.key==='Escape'&&sel){sel=null;closePop();render();return;}
  if(inF||!sel)return; const l=fig.L.find(x=>x.id===sel),k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
  if(k&&l&&ae.type!=='range'){e.preventDefault();const a=Fig.cm(fig,l.at[0]);mut(S=>{const q=noteOf(S,sel);if(q)Object.assign(q,atNote(Fig.noteRef(fig,S,doc.kind),[l.c0[0]+k[0]*.05,l.c0[1]+k[1]*.05]));else S.pos[sel]=[l.c0[0]+k[0]*.05-a[0],l.c0[1]+k[1]*.05-a[1]].map(v=>+v.toFixed(3));},'nudge'+sel);} });
$('undo').onclick=()=>go(past,next);$('redo').onclick=()=>go(next,past);$('bw').onclick=()=>{push();doc.bw=!doc.bw;closePop();sel=null;render();};$('stu').onclick=()=>{push();doc.student=!doc.student;closePop();sel=null;render();};
$('reset').onclick=()=>{push();const k=doc.kind,v=VAR[k]&&doc[k][VAR[k]];doc[k]=DEF()[k];if(v&&v!==doc[k][VAR[k]])FigUI.pick(k,v,doc[k]);sel=null;closePop();render(true);};
$('texon').onchange=e=>{$('code').hidden=!e.target.checked;draw();};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('pre').textContent);$('copied').textContent='已複製';}catch(e){const r=document.createRange();r.selectNodeContents($('pre'));getSelection().removeAllRanges();getSelection().addRange(r);let ok=false;try{ok=document.execCommand('copy');}catch(x){}if(ok)getSelection().removeAllRanges();$('copied').textContent=ok?'已複製':'請按 Ctrl+C 或 ⌘C 複製';}setTimeout(()=>$('copied').textContent='',4000);};
/* ---------- 自由畫圖 ---------- */
Free.attach({on:()=>doc.kind==='free',S:()=>doc.free,view:()=>view,fig:()=>fig,xy,esc,mut:fn=>{if(doc.kind==='free')mut(fn);},redraw:()=>render(),say:t=>{hint(esc(t));},
 select:(id,focus)=>{sel=id;closePop();if(!id)return;const lb=[...document.querySelectorAll('.lb')].find(x=>x.dataset.l===id),h=[...document.querySelectorAll('#svg [data-id]')].filter(x=>x.dataset.id===id||Free.base(x.dataset.id)===id).pop(),r=(lb||h||st).getBoundingClientRect();if(!lb&&h)sel=h.dataset.id;pop={left:r.left,right:r.right,top:r.top,bottom:r.bottom};render();if(focus&&$('ltxt')){$('ltxt').focus();$('ltxt').select();}}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-tool],[data-free],[data-reg],[data-pick],[data-kill],[data-tpk],[data-whole]');if(!b||doc.kind!=='free')return;const D=b.dataset; if(D.tool)Free.pick(D.tool);else if(D.reg)Free.setReg(+D.reg);else if(D.tpk)Free.setTp(...D.tpk.split(':'));else if(D.whole)Free.whole(D.whole,$('twv').value);else if(D.pick)FreeSel(D.pick);else if(D.kill)Free.del(D.kill);else if(D.free==='done')Free.done();else if(D.free==='esc')Free.cancel();else if(D.free==='del')Free.del(sel);else if(D.free==='bake'){Free.bakeSel(sel);popKey='';selbar();sync();}});
const FreeSel=id=>{Free.pick('sel');const lb=[...document.querySelectorAll('.lb')].find(x=>x.dataset.l===id||x.dataset.l===id+'l');const h=[...document.querySelectorAll('#svg [data-id]')].find(x=>x.dataset.id===id||Free.base(x.dataset.id)===id);if(!lb&&!h)return;sel=h?h.dataset.id:lb.dataset.l;const r=(h||lb).getBoundingClientRect();pop={left:r.left,right:r.right,top:r.top,bottom:r.bottom};closePop2();render();};
const closePop2=()=>{$('pop').hidden=true;popKey='';};
document.addEventListener('change',e=>{const q=e.target.dataset&&e.target.dataset.q;if(q){Free.setq(q,e.target.value);popKey='';selbar();sync();}});
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.tp)Free.setTp(e.target.dataset.tp,e.target.value);});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&(e.target.dataset.q||e.target.dataset.tp))e.target.blur();if(e.key==='Enter'&&e.target.id==='twv')Free.whole('rot',e.target.value);});
st.addEventListener('pointerleave',()=>{if(doc.kind==='free'&&!drag&&!Free.busy)Free.leave();});
/* ---------- 存起來的條件：舊檔缺的欄位補上預設值 ---------- */
const fill=MathFigure.fill;
// 比較新的版本才有的圖種或畫法，這一版打不開
const known=q=>{ try{ const k=q.kind; if(!PANEL[k]||!DEFS()[k])return false; if(!q.S)return true; const S=fill(k,q.S); if(VAR[k]&&!TITLE[key(k,S)])return false;
  // 選項的值要是介面上選得到的；數字、是非不查
  const t=document.createElement('template'), no=(p,L)=>{const v=get(S,p);return typeof v==='string'&&v!==''&&!L.includes(v)&&!isN(v);}, isN=v=>{try{Fig.value(v);return true;}catch(e){return false;}};
  t.innerHTML=PANEL[k](S)+(hasAx(k,S)?axisPanel(k,S):'');
  for(const g of t.content.querySelectorAll('[data-s]'))if(no(g.dataset.s,[...g.querySelectorAll('[data-v]')].map(b=>b.dataset.v)))return false;
  for(const g of t.content.querySelectorAll('select[data-p]'))if(no(g.dataset.p,[...g.options].map(b=>b.value)))return false;
  if(k==='free'&&!Free.known(S))return false;
  for(const i in S.st){const z=S.st[i];if(z.d&&!Fig.DS[z.d]||z.w!==undefined&&!Fig.WD[z.w]||z.f&&!'lhgxs'.includes(z.f)||z.c&&!Fig.COL[z.c]&&!/^#[0-9a-f]{6}$/i.test(z.c))return false;}
  Fig.build(k,S); return true; }catch(e){return false;} };
const load=s=>{const d=DEF();for(const k in d)if(s[k]!==undefined)d[k]=typeof d[k]==='object'?fill(k,s[k]):s[k];if(!PANEL[d.kind])d.kind='func';return d;};
/* ---------- 給考卷、講義工作台用：放在 iframe 裡，用訊息傳條件（說明見 介面說明.md） ---------- */
let embed=null, stuck=false; // stuck：收到打不開的圖，只能按取消，不會把原圖換掉
if(GUIDE_ON){$('guide').href=GUIDE;$('guide').hidden=false;}
const output=()=>{const k=doc.kind,S=doc[k],tk=student=>Fig.tikz(Fig.layout(Fig.build(k,S,{student}),S,measure),S,false),t=tk(false),hasT=teaOf(S),b=Fig.layout(Fig.build(k,S),S,measure).tight;
  return {type:'math-figure:save',version:1,title:TITLE[key(k,S)],data:{version:1,kind:k,S:clone(S)},tikz:t,tikzStudent:hasT?tk(true):t,libs:['arrows.meta'],widthCm:+(b[2]-b[0]).toFixed(2),heightCm:+(b[3]-b[1]).toFixed(2)};};
if(parent!==window)addEventListener('message',e=>{ const m=e.data; if(e.source!==parent||!m||m.type!=='math-figure:open')return; embed={origin:e.origin}; past=[];next=[];sel=null;closePop();
  stuck=!!m.data&&!known(m.data); document.body.classList.toggle('stuck',stuck); $('old').hidden=!stuck; if(stuck){MathField.close();$('done').hidden=true;$('cancel').hidden=false;return;}
  if(m.data){doc=DEF();doc.kind=m.data.kind;doc[doc.kind]=fill(doc.kind,m.data.S);} $('done').textContent=m.label||'放進去';$('done').hidden=$('cancel').hidden=false; render(true); });
const send=m=>embed&&parent.postMessage(m,embed.origin==='null'?'*':embed.origin);
$('done').onclick=()=>{if(stuck)return;if(doc.kind==='free'&&!fig.P.length&&!fig.L.length){hint('還沒有畫東西。');return;}Free.stop();const n=Object.values(fig.errs).filter(Boolean);if(n.length&&$('done').dataset.sure!=='1'){$('done').dataset.sure='1';$('sel').innerHTML='<span class="hint" style="color:var(--hot)">有條件還沒填對：'+esc(n[0])+'。再按一次就照現在的圖放進去。</span>';return;}$('done').dataset.sure='';send(output());};
$('cancel').onclick=()=>send({type:'math-figure:cancel'});
/* ---------- 開頁：接回上次畫到一半的圖 ---------- */
const start=d=>{ let s=d&&d.doc; if(!s&&!embed)try{s=JSON.parse(localStorage.getItem(KEY));}catch(e){} if(d&&d.past)past=d.past; $('cat').open=innerWidth>1120; drawFav();
  try{if(s&&s.kind)doc=load(s);render(true);}catch(e){doc=DEF();render(true);} if(parent!==window)parent.postMessage({type:'math-figure:ready'},'*'); };
addEventListener('resize',()=>{closePop();if(innerWidth>1120)$('cat').open=true;});
const ro=new ResizeObserver(()=>{if(fig)draw();});
const hot=window.claude&&window.claude.hot; if(hot&&hot.snapshot)hot.snapshot(()=>({doc,past:past.slice(-30)}));
if(hot&&hot.ready)hot.ready(start);else start(hot&&hot.data);
ro.observe(st);
if(document.fonts)document.fonts.addEventListener('loadingdone',()=>{cache.clear();if(!drag)draw();});
/* ---------- 讀進 TikZ：貼上 → 先看預覽和沒讀到的地方 → 放進自由畫圖 ---------- */
{ const dlg=$('tk'),T0=$('tkt'),W=()=>Math.max(200,Math.min(338,$('tkr').clientWidth-28)); let R=[],tm=0;
  const li=(L,c)=>L.length?'<ul>'+L.slice(0,12).map(t=>'<li>'+esc(t)+'</li>').join('')+(L.length>12?`<li>還有 ${L.length-12} 個</li>`:'')+'</ul>':'';
  const show=()=>{ const s=T0.value; if(!s.trim()){R=[];$('tkr').innerHTML='';return;} try{R=TikzIn.read(s);}catch(e){R=[];$('tkr').innerHTML='<p class="tkf no" style="display:block">程式碼的括號沒有成對，可能沒有貼完整。請從 \\begin{tikzpicture} 貼到 \\end{tikzpicture}。</p>';return;}
    if(!R.length){$('tkr').innerHTML='<p class="tkf no" style="display:block">這裡面找不到 TikZ 的圖。程式碼裡要有 \\begin{tikzpicture}。</p>';return;}
    $('tkr').innerHTML=R.map((r,i)=>{ let v='',ok=r.n>0; if(ok)try{v=MathFigure.render({kind:'free',S:r.S},{width:W(),height:250}).html;if(!known({kind:'free',S:r.S}))throw 0;}catch(e){ok=false;v='';} r.ok=ok; const t=R.length>1?'第 '+(i+1)+' 張圖':'讀到的圖';
      return `<div class="tkf"><div class="tkv">${v||'<span class="note">沒有畫出東西</span>'}</div><div><h3>${t}</h3>${r.miss.length?`<p class="no">有 ${r.miss.length} 個地方讀不懂，${ok?'圖上沒有畫出來：':'所以畫不出來：'}</p>${li(r.miss)}`:ok?'<p>程式碼都讀到了。</p>':'<p>這段程式碼裡沒有線條、圖形或文字，可能沒有貼完整。</p>'}${ok&&r.soft.length?'<p>會跟原本有點不同：</p>'+li(r.soft):''}${ok?`<button class="go" data-tku="${i}">${r.miss.length?'先用這張，缺的自己補畫':'用這張圖'}</button>`:''}</div></div>`; }).join(''); };
  const open=()=>{closePop();if(doc.kind==='free')Free.stop();$('tkp').textContent=TikzIn.ASK;$('tkd').textContent='';dlg.showModal();show();T0.focus();};
  document.addEventListener('click',e=>{ if(e.target.closest('[data-tk]')){open();return;} const u=e.target.closest('[data-tku]'); if(!u)return; const r=R[+u.dataset.tku]; if(!r||!r.ok)return; push(); doc.kind='free'; doc.free=fill('free',clone(r.S)); sel=null; tab='cond'; Free.reset(); dlg.close(); render(true); hint('圖放進來了。點線條、點或文字就能改，拖點可以移動。按「上一步」會回到原來的圖。'); });
  T0.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(show,250);}); $('tkx').onclick=()=>dlg.close(); dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
  $('tkc').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(TikzIn.ASK);}catch(x){ok=false;const r=document.createRange();r.selectNodeContents($('tkp'));getSelection().removeAllRanges();getSelection().addRange(r);try{ok=document.execCommand('copy');}catch(y){}}$('tkd').textContent=ok?'已複製':'請按 Ctrl+C（Mac 是 ⌘C）複製';}; }
/* ---------- 輸出圖檔 ---------- */
{ const dlg=$('xp'),O={v:'t',bg:'w',dpi:'300',bw:false}; let D=null,no=0,name='';
  const say=(t,bad)=>{$('xps').textContent=t;$('xps').classList.toggle('no',!!bad);};
  const make=async()=>{ const me=++no,S=doc[doc.kind]; D=null; say('準備中…'); dlg.querySelectorAll('[data-x]').forEach(b=>b.disabled=b.dataset.x!=='tex');
    dlg.querySelectorAll('[data-xo]').forEach(b=>{const [k,v]=b.dataset.xo.split(':');b.setAttribute('aria-pressed',String(O[k])===v);});
    try{ await MathFigure.ready(); const F=Fig.layout(Fig.build(doc.kind,S,{student:O.v==='s'}),S,measure), d=await FigOut.draw(F,{bw:O.bw,clear:O.bg==='c',measure,fs:S.fs}); if(me!==no)return; D=d; $('xpv').innerHTML=d.svg; $('xpv').classList.toggle('ck',O.bg==='c'); $('xpi').textContent=`印出來 ${d.w.toFixed(1)} × ${d.h.toFixed(1)} 公分`; say(''); dlg.querySelectorAll('[data-x]').forEach(b=>b.disabled=false); }
    catch(e){ if(me===no)say('數學字型載入不了，請檢查網路後關掉再開一次。.tex 檔還是可以下載。',1); } };
  const open=()=>{ if(doc.kind==='free'&&!fig.P.some(p=>!p.ghost)&&!fig.L.length){hint('還沒有畫東西。');return;} closePop();sel=null;if(doc.kind==='free')Free.stop();render(); const S=doc[doc.kind],T=teaOf(S); O.v=doc.student&&T?'s':'t';O.bw=doc.bw;$('xpr').hidden=!T; const t=TITLE[key(doc.kind,S)]; if(t!==name){name=t;$('xpn').value=t;} $('xpv').innerHTML='';$('xpi').textContent=''; const E=Object.values(fig.errs).filter(Boolean);$('xpe').textContent=E.length?'有條件還沒填對：'+E[0]+'。輸出的是現在畫面上的圖。':''; dlg.showModal();make(); };
  const fn=x=>FigOut.file($('xpn').value||name,x);
  dlg.addEventListener('click',async e=>{ if(e.target===dlg){dlg.close();return;} const b=e.target.closest('button');if(!b)return; if(b.dataset.xo){const [k,v]=b.dataset.xo.split(':');O[k]=k==='bw'?v==='true':v;if(k==='dpi')dlg.querySelectorAll('[data-xo^=dpi]').forEach(q=>q.setAttribute('aria-pressed',q===b));else make();return;}
    const x=b.dataset.x;if(!x)return; try{
      if(x==='tex'){const S=doc[doc.kind],F=Fig.layout(Fig.build(doc.kind,S,{student:O.v==='s'}),S,measure);FigOut.save(new Blob([FigOut.tex(Fig.tikz(F,S,O.bw))],{type:'text/x-tex;charset=utf-8'}),fn('tex'));say('已下載 '+fn('tex'));}
      else if(x==='svg'){FigOut.save(new Blob([D.svg],{type:'image/svg+xml'}),fn('svg'));say('已下載 '+fn('svg'));}
      else if(x==='png'){const d=D;say('畫圖中…');FigOut.save(await FigOut.png(d,+O.dpi),fn('png'));say('已下載 '+fn('png'));}
      else if(x==='copy'){ if(!navigator.clipboard||typeof ClipboardItem==='undefined')throw 0; await navigator.clipboard.write([new ClipboardItem({'image/png':FigOut.png(D,+O.dpi)})]);say('已複製，到 Word 或其他軟體按貼上就可以。'); } }
    catch(q){say(x==='copy'?'這個瀏覽器不能直接複製圖片，請改用「下載 PNG」。':'沒有做出來，請再試一次。',1);} });
  $('xpx').onclick=()=>dlg.close(); $('out').onclick=open; $('out').hidden=parent!==window; }
window._t={known,get doc(){return doc;},set doc(v){doc=v;render(true);},get fig(){return fig;},get view(){return view;},Fig,DEF,DEFS,setExpr,pick:FigUI.pick,render,output,load};
}
