/*! 數學圖形工具 math-figure
 * mathedu.tw @math.epi 提供　© 2026 math.epi　版權所有
 * 使用規則：可內嵌到任何網頁程式使用，但必須標示來源「mathedu.tw @math.epi 提供」（工具畫面右上方會固定顯示，請勿移除）；
 * 不得營利或商業使用，不得複製後當作自己的作品。程式碼裡標有「© math.epi」的註解請保留。
 * 第三方：KaTeX（MIT）執行時由 CDN 載入，授權聲明見 THIRD-PARTY.md。
 */
/* 不打開介面也能畫圖：MathFigure.render(data, 選項)。介面（app.js）也用這裡的 paint 畫線條，兩邊才會一致。
   只需要 figure、kinds、panels、more、free、render 六個檔；量標籤大小時需要網頁上有 KaTeX，或自己傳 measure。用法見 介面說明.md */
const MathFigure=(()=>{
const {setExpr,DEFS,PANEL,TITLE,key}=FigUI, clone=o=>JSON.parse(JSON.stringify(o)), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);

/* ---------- 存起來的條件：舊檔缺的欄位補上預設值 ---------- */
function fill(k,S){ const d=DEFS()[k],o={...d,...clone(S)}; for(const q of ['ax','tan','sh','c','nm','ang','alt','med','bis','on','v','meet'])if(d[q]&&typeof d[q]==='object')o[q]={...d[q],...o[q]};
  if(k==='solid')for(const m of ['pos','txt','st'])for(const i of 'VABCO')if(o[m][i]!==undefined){o[m]['n:'+i]=o[m][i];delete o[m][i];}
  if(k==='func')setExpr(o); return o; }

/* ---------- 算式 ---------- */
// 只輸出 HTML：附帶的 MathML 遇到 \\mkern 會被瀏覽器解析錯，後面的標籤全部消失
const MACROS={'\\vv':'\\overrightarrow{#1}','\\npar':'\\mathrel{\\rlap{/\\!/}\\kern.16em\\raisebox{.05em}{$\\scriptstyle\\diagdown$}\\kern.165em}'};
const kx=(t,m)=>{try{return katex.renderToString('{'+t+'}',{throwOnError:true,output:'html',macros:{...MACROS,...m},strict:false,trust:false});}catch(e){return null;}};
const html=(t,m)=>typeof katex!=='undefined'&&kx(t,m)||'<span class="katex"><i>'+esc(t.replace(/\\text\{([^}]*)\}/g,'$1').replace(/[\\{}]/g,''))+'</i></span>';
// 量標籤：單位是字級的倍數。box 是字級 100px 的隱藏元素
function measureIn(box,t,m){ box.innerHTML='<span style="display:inline-block">'+html(t,m)+'</span>'; const o=box.firstChild.getBoundingClientRect(), bs=[...box.querySelectorAll('.base,.katex-base')]/* KaTeX 0.19 起改名 */; let r;
  if(bs.length){const q=bs.map(b=>b.getBoundingClientRect()),S=[...box.querySelectorAll('.base>.strut,.katex-base>.katex-strut')].map(b=>b.getBoundingClientRect()),s={top:Math.min(...S.map(b=>b.top)),height:Math.max(...S.map(b=>b.bottom))-Math.min(...S.map(b=>b.top))};r={w:(Math.max(...q.map(b=>b.right))-q[0].left)/100,h:s.height/100,d:0,ox:(q[0].left-o.left)/100,oy:(s.top-o.top)/100};}
  else r={w:o.width/100,h:.7,d:.2,ox:0,oy:.15}; box.textContent=''; return r; }

/* ---------- 線條、塗色、點 ----------
   v：s 每公分幾 px，X、Y 換成畫面座標，css(顏色,淡色) 顏色；
   line、mark 線條與箭頭（點）的倍率；bg 白底的顏色，'none' 是挖空；alpha 淡色塗色改用透明度；each 每畫一個就通知一次 */
let uid=0;
function paint(F,v){ const {s,X,Y,css,line=1,mark=line,bg='#fff',alpha,each}=v, PX=Fig.PT*s, pre=v.pre||'cp', cut=bg==='none'; let o='', holes='', rings='', nm=0, padded=false;
  // 挖空：把前面畫好的蓋上遮罩，圖卡的底色就透得出來
  const flush=()=>{ if(holes){const [x,y,w,h]=v.rect,id=pre+'m'+nm++,a=`x="${x}" y="${y}" width="${w}" height="${h}"`;o=`<mask id="${id}" maskUnits="userSpaceOnUse" ${a}><rect ${a} fill="#fff"/>${holes}</mask><g mask="url(#${id})">${o}</g>`;holes='';} o+=rings;rings=''; };
  const box=(r,a)=>`<rect x="${X(r[0])}" y="${Y(r[3])}" width="${(r[2]-r[0])*s}" height="${(r[3]-r[1])*s}" ${a}/>`;
  const pads=()=>{padded=true;(F.pads||[]).forEach(({r})=>{const q=box(r,`fill="${cut?'#000':bg}"`);if(cut)holes+=q;else o+=q;});if(cut)flush();};
  const T=(F.tops||[]).slice(), tops=k=>{for(let i=0;i<T.length;i++){if((T[i].l.lay||0)>=k)continue;const {l,r}=T.splice(i--,1)[0],g=Fig.topC(l,v.bw);if(g.f==='#ffffff'){if(cut){holes+=box(r,'fill="#000"');flush();}else o+=box(r,`fill="${bg}"`);}else if(g.f)o+=box(r,`fill="${g.f}"`);if(g.d)o+=box(r,`fill="none" stroke="${css(g.d)}" stroke-width="${.4*PX*line}"`);}};
  F.P.forEach((p,pi)=>{ if(T.length&&p.lay){if(rings)flush();tops(p.lay);} if(!padded&&!p.area&&!p.light&&!p.back&&(p.lay||0)>=(F.padLay||0))pads(); const c=css(p.s.c,p.light), lw=Fig.WD[p.s.w][1]*PX*line;
    if(p.ghost){each&&each(p);return;}
    if(!(p.dot&&p.open)&&rings)flush();
    if(p.area){ const d=p.loops.map(l=>'M'+l.map(m=>{const q=Fig.cm(F,m);return X(q[0])+' '+Y(q[1]);}).join('L')+'Z').join('');
      if(p.s.f==='l')o+=`<path d="${d}" fill-rule="evenodd" ${alpha&&!p.solid?`fill="${css(p.s.c)}" fill-opacity="${p.s.c==='k'?.14:.22}"`:`fill="${v.bw||p.s.c==='k'?'#dbdbdb':Fig.mix(Fig.hex(p.s.c),'#ffffff',.78)}"`}/>`;
      else if(p.s.f==='s')o+=`<path d="${d}" fill-rule="evenodd" fill="${v.bw&&p.s.c!=='#ffffff'?'#999':Fig.hex(p.s.c)}"/>`;
      else{ let q='';for(const g of Fig.hatch(F,p))for(let k=g.k0;k<=g.k1;k++)q+=`M${X(g.x0)} ${Y(g.y0+k*Fig.HD)}L${X(g.x1)} ${Y(g.y1+k*Fig.HD)}`;
        o+=`<clipPath id="${pre}${pi}"><path d="${d}" clip-rule="evenodd"/></clipPath><path d="${q}" clip-path="url(#${pre}${pi})" stroke="${css(p.s.c)}" stroke-width="${.2*PX*line}" fill="none"/>`; }
      each&&each(p,{d}); return; }
    const q=p.pts.map(m=>Fig.cm(F,m));
    if(p.dot){const [x,y]=q[0],a=`cx="${X(x)}" cy="${Y(y)}" r="${2*PX*mark}"`,k=p.open&&cut,t=`<circle ${a} fill="${k?'none':p.open?bg:css(p.s.c)}" stroke="${css(p.s.c)}" stroke-width="${lw}"/>`;
      if(k){holes+=`<circle ${a} fill="#000"/>`;rings+=t;}else o+=t;
      each&&each(p,{x,y});return;}
    const e=p.tip&&p.tip!=='none'&&(p.tipE===undefined||p.tipE), b0=p.tip&&p.tip!=='none'&&(p.tipS===undefined?p.both:p.tipS), z=Fig.tipSize(p.s.w);
    const tip=(a,t)=>{ // t 是箭頭尖端
      const L=Math.hypot(t[0]-a[0],t[1]-a[1])||1,u=[(t[0]-a[0])/L,(t[1]-a[1])/L],k=Fig.PT*mark,at=(l,w)=>X(t[0]-u[0]*l*k-u[1]*w*k)+','+Y(t[1]-u[1]*l*k+u[0]*w*k);
      if(p.tip==='open'){o+=`<polyline points="${at(z.B,z.W/2)} ${at(.7*Fig.WD[p.s.w][1],0)} ${at(z.B,-z.W/2)}" fill="none" stroke="${c}" stroke-width="${lw}"/>`;return [t[0]-u[0]*k,t[1]-u[1]*k];}
      o+=`<polygon points="${at(0,0)} ${at(z.L,z.W/2)} ${p.tip==='stealth'?at(z.L-z.I,0):''} ${at(z.L,-z.W/2)}" fill="${c}"/>`;const cutL=(z.L-(p.tip==='stealth'?z.I:0)-.3)*k;return [t[0]-u[0]*cutL,t[1]-u[1]*cutL];};
    const pp=q.slice(),n=q.length-1; if(e)pp[n]=tip(q[n-1],q[n]); if(b0)pp[0]=tip(q[1],q[0]);
    const tag=p.closed||p.ell&&p.ell.full?'polygon':'polyline', pts=pp.map(w=>X(w[0])+','+Y(w[1])).join(' '), da=Fig.DS[p.s.d][1];
    o+=`<${tag} points="${pts}" fill="none" stroke="${c}" stroke-width="${lw}" ${da?`stroke-dasharray="${da.map(w=>w*PX*line)}"`:''} ${p.round?'stroke-linecap="round" stroke-linejoin="round"':''}/>`;
    each&&each(p,{tag,pts,lw}); });
  flush(); tops(1e9); return o; }

/* ---------- 給別的網頁用 ---------- */
const cache=new Map(); let box=null;
// 放進別人的網頁時，那邊對 svg、span 的樣式不要影響到圖（老師選的顏色寫在 style 裡，照樣有效）
const CSS='.mfig{position:relative;display:inline-block;text-align:left;text-indent:0;letter-spacing:normal;word-spacing:0}.mfig>svg{position:absolute!important;left:0;top:0;margin:0!important;max-width:none!important;max-height:none!important}'
  +'.mfig>span{position:absolute!important;left:0;top:0;margin:0!important;padding:0!important;white-space:nowrap;line-height:1.2!important;transform-origin:0 0}.mfig .katex{font-size:1em!important;line-height:1.2!important}'
  +'.mfig .katex,.mfig .katex :not([style*="color"]){color:inherit!important}.mfig .katex svg{display:block!important;position:absolute!important;width:100%!important;height:inherit!important;max-width:none!important;max-height:none!important;margin:0!important;fill:currentColor!important;stroke:currentColor!important;stroke-width:1!important}.mfig .katex svg path{fill:currentColor!important;stroke:none!important}'
  +'.mfig .katex .cjk_fallback{font-family:"Noto Serif TC","Songti TC","PMingLiU",serif}';
function measure(t,m){ const id=t+'\n'+JSON.stringify({...MACROS,...m}); if(cache.has(id))return cache.get(id); if(typeof document==='undefined')throw Error('這裡沒有網頁可以量字，請傳 measure');
  if(!box||!box.isConnected){const w=document.createElement('div');w.className='mfig';w.setAttribute('aria-hidden','true');w.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden';w.innerHTML='<style>'+CSS+'</style><div style="font-size:100px;line-height:1.2;white-space:nowrap"></div>';document.body.append(w);box=w.lastChild;}
  const r=measureIn(box,t,m); cache.set(id,r); return r; }
// 字型載好再畫，標籤才會量得準
async function ready(){ if(typeof document!=='undefined'&&document.fonts)await Promise.all(['400 20px KaTeX_Main','italic 400 20px KaTeX_Math','400 20px KaTeX_Size1','400 20px KaTeX_Size2','400 20px KaTeX_AMS'].map(f=>document.fonts.load(f).catch(()=>{}))); cache.clear(); }

// 等長、平行的記號跟著線條放大，線變粗才不會黏在一起（gm 是記號的中心）
const grow=(F,k)=>{if(k!==1)F.P.forEach(p=>{if(!p.gm)return;const c=F.proj(p.gm);p.pts=p.pts.map(q=>{const a=Fig.cm(F,q);return {m:p.gm,ox:(a[0]-c[0])*k,oy:(a[1]-c[1])*k};});});return F;};
function render(data,opt={}){
  if(!data||!PANEL[data.kind])throw Error('不認得的圖形資料');
  opt=Object.fromEntries(Object.entries(opt).filter(q=>q[1]!==undefined&&q[1]!==null));
  const O={student:false,bw:false,line:1,ink:null,bg:'#fff',minScale:.7,...opt}, kind=data.kind, S=fill(kind,data.S||{}), ms=O.measure?t=>O.measure(t,{...MACROS,...O.macros}):t=>measure(t,O.macros), line=+O.line||1, mark=+O.mark||(1+line)/2, cut=O.bg==='none'||O.bg==='transparent';
  const pad=O.pad===undefined?Math.max(.25,.12*mark):null;
  // 每公分 s px 時的版面；字級給 px 時，換回公分去排
  const lay=(s,px=O.fontSize)=>{ const Z={...S,fs:px?px/(Fig.PT*s):S.fs*(+O.fontScale||1)}, F=Fig.layout(grow(Fig.build(kind,Z,{student:O.student}),mark),Z,ms,{line,mark,out:1}), g=(pad===null?O.pad/s:pad)-.25, t=F.tight; F.fs=Z.fs; F.b=[t[0]-g,t[1]-g,t[2]+g,t[3]+g]; return F; };
  const over=(F,s)=>(O.width&&(F.b[2]-F.b[0])*s>O.width+.01)||(O.height&&(F.b[3]-F.b[1])*s>O.height+.01);
  const fit=px=>{ // 放得進去的最大倍率
    if(!px&&pad!==null){const F=lay(1,0);return Math.min(O.width?O.width/(F.b[2]-F.b[0]):1e9,O.height?O.height/(F.b[3]-F.b[1]):1e9);}
    let a=1,b=2000;for(let i=0;i<16;i++){const m=Math.sqrt(a*b);if(over(lay(m,px),m))b=m;else a=m;} return a; };
  let s=+O.scale||96/2.54, F, px=O.fontSize;
  if(!O.scale&&(O.width||O.height)){ s=fit(px);
    // 字太大、圖被擠小時，改小字級，圖至少保留「不固定字級」時的 minScale 倍
    if(px){const s0=fit(0),lo=s0*Math.min(1,O.minScale),own=S.fs*Fig.PT*s0; if(s<lo){let a=Math.min(px,own*.5),b=px;for(let i=0;i<9;i++){const m=(a+b)/2;if(over(lay(lo,m),lo))b=m;else a=m;} px=a; s=over(lay(lo,px),lo)?fit(px):lo;}} }
  F=lay(s,px);
  const b=F.b, w=(b[2]-b[0])*s, h=(b[3]-b[1])*s, W=Math.ceil(w-.01), H=Math.ceil(h-.01), dx=(W-w)/2-b[0]*s, dy=(H-h)/2+b[3]*s, ink=O.ink||'#000000';
  const css=(c,l)=>{const C=c==='k'?ink:O.bw?(c==='y'?'#666666':ink):Fig.hex(c);return l?(O.bw||c==='y'?'#c4c4c4':Fig.mix(C,'#ffffff',.65)):C;};
  const body=paint(F,{s,X:v=>(dx+v*s).toFixed(2),Y:v=>(dy-v*s).toFixed(2),css,line,mark,bg:cut?'none':O.bg,alpha:cut||!!O.ink||O.bg!=='#fff',bw:O.bw,pre:'mf'+(++uid)+'-',rect:[0,0,W,H]});
  const f=F.fs*Fig.PT*s, labels=F.L.map(l=>{const m=ms(l.tex),fz=f*(l.fz||1);return {id:l.id,tex:l.tex,x:dx+l.c0[0]*s,y:dy-l.c0[1]*s,w:l.w*s,h:l.h0*s,left:dx+(l.c0[0]-l.w/2)*s-(m.ox||0)*fz,top:dy-(l.c0[1]+l.h0/2)*s-(m.oy||0)*fz,size:fz,color:css(l.c)};});
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${cut||O.bg==='#fff'&&!opt.bg?'':`<rect width="${W}" height="${H}" fill="${esc(O.bg)}"/>`}${body}</svg>`;
  return {svg,labels,width:W,height:H,fontSize:f,scale:s,title:TITLE[key(kind,S)],errors:Object.values(F.errs).filter(Boolean),dropped:F.dropped,
    get html(){return `<div class="mfig" style="width:${W}px;height:${H}px"><style>${CSS}</style>${svg}${labels.map(l=>`<span style="font-size:${l.size.toFixed(2)}px;transform:translate(${l.left.toFixed(2)}px,${l.top.toFixed(2)}px);color:${l.color}">${html(l.tex,O.macros)}</span>`).join('')}</div>`;}};
}
return {render,ready,fill,paint,texHtml:html,texOk:t=>typeof katex==='undefined'||kx(t)!==null,measureIn,macros:MACROS};
})();
if(typeof window!=='undefined')window.MathFigure=MathFigure;
