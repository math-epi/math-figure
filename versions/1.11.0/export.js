/*! 數學圖形工具 math-figure
 * mathedu.tw @math.epi 提供　© 2026 math.epi　版權所有
 * 使用規則：可內嵌到任何網頁程式使用，但必須標示來源「mathedu.tw @math.epi 提供」（工具畫面右上方會固定顯示，請勿移除）；
 * 不得營利或商業使用，不得複製後當作自己的作品。程式碼裡標有「© math.epi」的註解請保留。
 * 第三方：KaTeX（MIT）執行時由 CDN 載入，授權聲明見 THIRD-PARTY.md。
 */
/* 輸出圖檔：把排好的圖變成 SVG、PNG。算式的字從 KaTeX 的字型檔取出外框，變成線條，放進別的軟體才不會跑掉；
   中文字在 SVG 裡是一般文字（用電腦裡的明體），在 PNG 裡已經畫成圖。 */
const FigOut=(()=>{
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]), n2=v=>String(+v.toFixed(2));
const CJK='"Noto Serif TC","Noto Serif CJK TC","Songti TC","PMingLiU","新細明體",serif';

/* ---------- 讀 TrueType 字型的外框 ---------- */
function ttf(buf){ const d=new DataView(buf),T={},u16=o=>d.getUint16(o),i16=o=>d.getInt16(o),u32=o=>d.getUint32(o); for(let i=0,k=u16(4);i<k;i++){const o=12+i*16;T[String.fromCharCode(d.getUint8(o),d.getUint8(o+1),d.getUint8(o+2),d.getUint8(o+3))]=u32(o+8);}
  const upem=u16(T.head+18),lng=i16(T.head+50),loca=g=>T.glyf+(lng?u32(T.loca+g*4):u16(T.loca+g*2)*2),map=new Map();
  for(let i=0,k=u16(T.cmap+2);i<k;i++){ const o=T.cmap+u32(T.cmap+4+i*8+4),f=u16(o),pid=u16(T.cmap+4+i*8); if(pid===1)continue;
    if(f===4){const n=u16(o+6)/2;for(let j=0;j<n;j++){const e=u16(o+14+j*2),s=u16(o+16+n*2+j*2),dl=u16(o+16+n*4+j*2),ro=o+16+n*6+j*2,r=u16(ro);for(let c=s;c<=e&&c<65535;c++){let g=r?u16(ro+r+(c-s)*2):c;if(r&&!g)continue;g=(g+dl)&65535;if(g)map.set(c,g);}}}
    else if(f===12)for(let j=0,n=u32(o+12);j<n;j++){const q=o+16+j*12,s=u32(q),e=u32(q+4),g=u32(q+8);for(let c=s;c<=e;c++)map.set(c,g+c-s);} }
  const outline=(g,dep=0)=>{ let o=loca(g);if(o===loca(g+1)||dep>5)return []; const nc=i16(o);o+=10;
    if(nc<0){const R=[];for(let more=1;more;){const fl=u16(o),gi=u16(o+2);o+=4;let x,y,a=1,b=0,c=0,e=1;if(fl&1){x=i16(o);y=i16(o+2);o+=4;}else{x=d.getInt8(o);y=d.getInt8(o+1);o+=2;}const F=()=>{const v=i16(o)/16384;o+=2;return v;};if(fl&8)a=e=F();else if(fl&64){a=F();e=F();}else if(fl&128){a=F();b=F();c=F();e=F();}outline(gi,dep+1).forEach(l=>R.push(l.map(p=>[a*p[0]+c*p[1]+x,b*p[0]+e*p[1]+y,p[2]])));more=fl&32;}return R;}
    const E=[];for(let i=0;i<nc;i++,o+=2)E.push(u16(o));o+=2+u16(o);const N=nc?E[nc-1]+1:0,F=[];while(F.length<N){const f=d.getUint8(o++);F.push(f);if(f&8)for(let r=d.getUint8(o++);r>0;r--)F.push(f);}
    const co=(s,m)=>{let v=0;return F.map(f=>{if(f&s){const q=d.getUint8(o++);v+=f&m?q:-q;}else if(!(f&m)){v+=i16(o);o+=2;}return v;});},X=co(2,16),Y=co(4,32);let a=0;return E.map(e=>{const l=[];for(let i=a;i<=e;i++)l.push([X[i],Y[i],F[i]&1]);a=e+1;return l;}); };
  const C=new Map(); return {has:c=>map.has(c),path(c,x,y,size){ const g=map.get(c);if(!C.has(g))C.set(g,outline(g));const k=size/upem,P=p=>n2(x+p[0]*k)+' '+n2(y-p[1]*k),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,1];
    return C.get(g).filter(l=>l.length>1).map(l=>{let i=l.findIndex(p=>p[2]),q=i<0?[mid(l[l.length-1],l[0]),...l]:[...l.slice(i),...l.slice(0,i)];q=[...q,q[0]];let s='M'+P(q[0]);for(let j=1;j<q.length;j++){if(q[j][2])s+='L'+P(q[j]);else{const z=q[j+1][2]?q[++j]:mid(q[j],q[j+1]),h=q[j][2]?q[j-1]:q[j];s+='Q'+P(h)+' '+P(z);}}return s+'Z';}).join('');}}; }
const fonts=new Map(), dir=()=>{const l=[...document.querySelectorAll('link[rel=stylesheet]')].find(l=>/katex/i.test(l.href));return l?l.href.replace(/[^/]*$/,'')+'fonts/':'';};
function font(cs){ const m=/KaTeX_(\w+)/.exec(cs.fontFamily);if(!m)return null; const B=+cs.fontWeight>=600,I=cs.fontStyle==='italic',f=m[1],v={Main:B&&I?'BoldItalic':B?'Bold':I?'Italic':'Regular',Math:B?'BoldItalic':'Italic',SansSerif:B?'Bold':I?'Italic':'Regular',Caligraphic:B?'Bold':'Regular',Fraktur:B?'Bold':'Regular'}[f]||'Regular'; return 'KaTeX_'+f+'-'+v; }
const load=name=>{if(!fonts.has(name))fonts.set(name,fetch(dir()+name+'.ttf').then(r=>{if(!r.ok)throw Error(name);return r.arrayBuffer();}).then(ttf).catch(e=>{fonts.delete(name);throw e;}));return fonts.get(name);};

/* ---------- 一段算式拆成字、線、根號 ---------- */
const Z=200, ctx=()=>ctx.c||(ctx.c=document.createElement('canvas').getContext('2d'));
async function pieces(tex){ const box=document.createElement('div');box.className='lb';box.setAttribute('aria-hidden','true');box.style.cssText=`left:-99999px;top:0;color:#010203;pointer-events:none;font-size:${Z}px`;document.body.append(box); box.innerHTML='<span style="display:inline-block">'+MathFigure.texHtml(tex)+'</span>'; const o=box.firstChild.getBoundingClientRect(),base=getComputedStyle(box).color,T=[],R=[],rel=r=>[(r.left-o.left)/Z,(r.top-o.top)/Z,r.width/Z,r.height/Z];
  const walk=(e,clip)=>{ const cs=getComputedStyle(e);if(cs.display==='none')return; const r=e.getBoundingClientRect(),col=cs.color===base?null:cs.color,vis=cs.visibility!=='hidden'&&!/rgba\(.*, 0\)$/.test(cs.color);
    if(e.tagName.toLowerCase()==='svg'){ if(!vis)return; const vb=(e.getAttribute('viewBox')||'').split(/[ ,]+/).map(Number),pa=e.getAttribute('preserveAspectRatio')||'xMidYMid meet';const [x,y,w,h]=rel(r);
      for(const q of e.children){ if(q.tagName==='path'&&vb.length===4){let sx=w/vb[2],sy=h/vb[3],X=x,Y=y;if(!/none/.test(pa)){const k=/slice/.test(pa)?Math.max(sx,sy):Math.min(sx,sy);X+=(w-vb[2]*k)*(/xMax/.test(pa)?1:/xMid/.test(pa)?.5:0);Y+=(h-vb[3]*k)*(/YMax/.test(pa)?1:/YMid/.test(pa)?.5:0);sx=sy=k;}R.push({d:q.getAttribute('d'),m:[sx,sy,X-vb[0]*sx,Y-vb[1]*sy],clip:clip||[x,y,w,h],col});}
        else if(q.tagName==='line'){const g=(a,l)=>{const v=q.getAttribute(a)||'0';return /%$/.test(v)?parseFloat(v)/100*l:parseFloat(v)*(/em$/.test(v)?1:1/Z);};R.push({l:[x+g('x1',w),y+g('y1',h),x+g('x2',w),y+g('y2',h)],w:parseFloat(getComputedStyle(q).strokeWidth)/Z||.046,col});} } return; }
    if(vis){const b=s=>cs['border'+s+'Style']==='none'?0:parseFloat(cs['border'+s+'Width'])/Z,[x,y,w,h]=rel(r),t=b('Top'),m=b('Bottom'),l=b('Left'),g=b('Right');if(t)R.push({r:[x,y,w,t],col});if(m)R.push({r:[x,y+h-m,w,m],col});if(l)R.push({r:[x,y,l,h],col});if(g)R.push({r:[x+w-g,y,g,h],col});}
    const c2=cs.overflowX==='hidden'||cs.overflow==='hidden'?rel(r):clip;
    for(const q of e.childNodes){ if(q.nodeType===1)walk(q,c2); else if(q.nodeType===3&&vis){ const size=parseFloat(cs.fontSize),c=ctx();c.font=`${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;const M=c.measureText('x'),t=q.data;let run=null;
        for(let i=0;i<t.length;){const cp=t.codePointAt(i),k=cp>65535?2:1,ch=t.slice(i,i+k),rg=document.createRange();rg.setStart(q,i);rg.setEnd(q,i+k);i+=k;if(/[\s\u200b-\u200f\u2060-\u2064\ufeff]/.test(ch)){run=null;continue;}const b=rg.getBoundingClientRect(),A=M.fontBoundingBoxAscent,H=A+M.fontBoundingBoxDescent;T.push({ch,cp,x:(b.left-o.left)/Z,y:(b.top-o.top+(H?A/H*b.height:b.height*.8))/Z,w:b.width/Z,size:size/Z,font:font(cs),bold:+cs.fontWeight>=600,col});} } } };
  walk(box.firstChild,null); box.remove();
  for(const t of T)t.f=t.font&&await load(t.font); return {T,R}; }

/* ---------- 整張圖 ---------- */
// F 是排好的圖；o：bw 黑白、clear 透明底、measure 量標籤、fs 字級
async function draw(F,o){ const s=100,pad=.1,t=F.tight,b=[t[0]-pad,t[1]-pad,t[2]+pad,t[3]+pad],W=(b[2]-b[0])*s,H=(b[3]-b[1])*s,X=v=>((v-b[0])*s).toFixed(2),Y=v=>((b[3]-v)*s).toFixed(2);
  const css=(c,l)=>{if(l)return o.bw||c==='y'?'#c4c4c4':Fig.mix(Fig.hex(c),'#ffffff',.65);return o.bw?(c==='y'?'#666666':'#000000'):Fig.hex(c);};
  let g=MathFigure.paint(F,{s,X,Y,css,bw:o.bw,bg:o.clear?'none':'#fff',alpha:o.clear,pre:'fx',rect:[0,0,W,H]}).replace(/stroke-dasharray="([^"]*)"/g,(m,a)=>`stroke-dasharray="${a.split(',').map(v=>n2(+v)).join(' ')}"`); const f=o.fs*Fig.PT*s,words=[];let nc=0;
  for(const l of F.L){ const m=o.measure(l.tex),x0=+X(l.c0[0]-l.w/2)-m.ox*f,y0=+Y(l.c0[1]+l.h0/2)-m.oy*f,col=css(l.c),P=await pieces(l.tex),C=c=>!c||o.bw?col:c; const by={};
    for(const r of P.R){ if(r.r){const h=Math.max(r.r[3]*f,.1),w=Math.max(r.r[2]*f,.1);g+=`<rect x="${n2(x0+r.r[0]*f)}" y="${n2(y0+r.r[1]*f)}" width="${n2(w)}" height="${n2(h)}" fill="${C(r.col)}"/>`;} else if(r.l)g+=`<path d="M${n2(x0+r.l[0]*f)} ${n2(y0+r.l[1]*f)}L${n2(x0+r.l[2]*f)} ${n2(y0+r.l[3]*f)}" stroke="${C(r.col)}" stroke-width="${n2(r.w*f)}"/>`;
      else {const id='fk'+nc++,q=r.clip;g+=`<clipPath id="${id}"><rect x="${n2(x0+q[0]*f)}" y="${n2(y0+q[1]*f)}" width="${n2(q[2]*f)}" height="${n2(q[3]*f)}"/></clipPath><g clip-path="url(#${id})"><path transform="translate(${n2(x0+r.m[2]*f)} ${n2(y0+r.m[3]*f)}) scale(${(r.m[0]*f).toFixed(6)} ${(r.m[1]*f).toFixed(6)})" d="${r.d.replace(/\s+/g,' ')}" fill="${C(r.col)}"/></g>`;} }
    let run=null; for(const c of P.T){ const x=x0+c.x*f,y=y0+c.y*f,z=c.size*f,cc=C(c.col); if(c.f&&c.f.has(c.cp)){by[cc]=(by[cc]||'')+c.f.path(c.cp,x,y,z);run=null;} else if(run&&run.c===cc&&run.b===c.bold&&Math.abs(run.y-y)<.5&&Math.abs(run.e-x)<z*.05&&Math.abs(run.z-z)<.01){run.t+=c.ch;run.e=x+c.w*f;} else words.push(run={t:c.ch,x,y,z,c:cc,b:c.bold,e:x+c.w*f}); }
    for(const c in by)g+=`<path d="${by[c]}" fill="${c}"/>`; }
  const txt=words.map(w=>`<text x="${n2(w.x)}" y="${n2(w.y)}" font-size="${n2(w.z)}" ${w.b?'font-weight="700" ':''}font-family="${esc(CJK.replace(/"/g,"'"))}" fill="${w.c}">${esc(w.t)}</text>`).join('');
  const wrap=(a,body)=>`<svg xmlns="http://www.w3.org/2000/svg" ${a} viewBox="0 0 ${n2(W)} ${n2(H)}">${o.clear?'':`<rect width="${n2(W)}" height="${n2(H)}" fill="#ffffff"/>`}${body}</svg>`;
  return {w:W/s,h:H/s,words,svg:wrap(`width="${n2(W/s)}cm" height="${n2(H/s)}cm"`,g+txt),bare:(w,h)=>wrap(`width="${w}" height="${h}"`,g)}; }

/* ---------- PNG：寫進解析度，放進 Word 才會是真正的大小 ---------- */
const crc=a=>{let c=-1;for(const b of a){c^=b;for(let k=0;k<8;k++)c=c&1?c>>>1^0xedb88320:c>>>1;}return ~c>>>0;};
function withDpi(buf,dpi){ const a=new Uint8Array(buf),c=new Uint8Array(21),v=new DataView(c.buffer),m=Math.round(dpi/.0254);v.setUint32(0,9);c.set([112,72,89,115],4);v.setUint32(8,m);v.setUint32(12,m);c[16]=1;v.setUint32(17,crc(c.subarray(4,17)));const r=new Uint8Array(a.length+21);r.set(a.subarray(0,33));r.set(c,33);r.set(a.subarray(33),54);return r; }
async function png(D,dpi){ let d=dpi; const lim=8000/Math.max(D.w,D.h)*2.54; if(d>lim)d=Math.floor(lim); const w=Math.max(1,Math.round(D.w/2.54*d)),h=Math.max(1,Math.round(D.h/2.54*d)),k=w/(D.w*100),url=URL.createObjectURL(new Blob([D.bare(w,h)],{type:'image/svg+xml'}));
  try{ const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>no(Error('圖畫不出來'));im.src=url;}); const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(im,0,0,w,h);
    for(const q of D.words){const f=`${q.b?700:400} ${q.z*k}px ${CJK}`;try{await document.fonts.load(f,q.t);}catch(e){}x.font=f;x.fillStyle=q.c;x.fillText(q.t,q.x*k,q.y*k);}
    const b=await new Promise(ok=>c.toBlob(ok,'image/png'));if(!b)throw Error('圖太大');return new Blob([withDpi(await b.arrayBuffer(),d)],{type:'image/png'}); }finally{URL.revokeObjectURL(url);} }

/* ---------- 可以直接編譯的 .tex ---------- */
const tex=(t,zh=/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(t))=>['% 數學圖形工具 mathedu.tw @math.epi 提供',zh?'% 圖裡有中文，請用 XeLaTeX 編譯':'% 用 XeLaTeX、LuaLaTeX 或 pdfLaTeX 都可以編譯','\\documentclass[border=2mm]{standalone}','\\usepackage{amsmath,amssymb}','\\usepackage{tikz}','\\usetikzlibrary{arrows.meta}',
  ...(zh?['\\usepackage{xeCJK}','\\IfFontExistsTF{Noto Serif CJK TC}{\\setCJKmainfont{Noto Serif CJK TC}}{%','  \\IfFontExistsTF{PMingLiU}{\\setCJKmainfont{PMingLiU}}{%','  \\IfFontExistsTF{Songti TC}{\\setCJKmainfont{Songti TC}}{}}}']:[]),
  ...(/\\vv(?![a-zA-Z])/.test(t)?['\\providecommand{\\vv}[1]{\\overrightarrow{#1}}']:[]),...(/\\npar(?![a-zA-Z])/.test(t)?['\\providecommand{\\npar}{\\mathrel{\\rlap{$/\\!/$}\\kern.16em\\raisebox{.05em}{$\\scriptstyle\\diagdown$}\\kern.165em}}']:[]),'\\begin{document}',t,'\\end{document}',''].join('\n');
const file=(s,ext)=>(String(s).replace(/[\\/:*?"<>|\u0000-\u001f]/g,' ').replace(/\s+/g,' ').replace(/^[. ]+|[. ]+$/g,'').slice(0,60)||'圖形')+'.'+ext;
const save=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2e4);};
return {draw,png,tex,file,save};
})();
