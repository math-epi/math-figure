/*! 數學圖形工具 math-figure
 * mathedu.tw @math.epi 提供　© 2026 math.epi　版權所有
 * 使用規則：可內嵌到任何網頁程式使用，但必須標示來源「mathedu.tw @math.epi 提供」（工具畫面右上方會固定顯示，請勿移除）；
 * 不得營利或商業使用，不得複製後當作自己的作品。程式碼裡標有「© math.epi」的註解請保留。
 * 第三方：KaTeX（MIT）執行時由 CDN 載入，授權聲明見 THIRD-PARTY.md。
 */
/* 圖形核心：條件 → 一份「圖元清單」→ 同一份清單畫成畫面（SVG）和 TikZ，兩邊才會一致。
   不碰 DOM，除了 measure()（量標籤大小）由 app.js 傳進來。 */
const Fig = (() => {
  const PT = 0.0351459804; // 1pt = ? cm
  /* ---------- 算式 ---------- */
  const FN = {sin:Math.sin,cos:Math.cos,tan:Math.tan,ln:Math.log,log:Math.log10,sqrt:Math.sqrt,abs:Math.abs,exp:Math.exp};
  let allowY=false, yv=0;
  function parse(src,withY) {
    allowY=!!withY;
    let s = String(src).replace(/[−–—]/g,'-').replace(/×|·/g,'*').replace(/÷/g,'/').replace(/π/g,'pi').replace(/√/g,'sqrt')
      .replace(/½/g,'(1/2)').replace(/[（]/g,'(').replace(/[）]/g,')').replace(/[²³⁴]/g,c=>'^'+'²³⁴'.indexOf(c).toString().replace(/\d/,d=>+d+2))
      .replace(/[Ａ-Ｚａ-ｚ０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(withY?/^$/:/^\s*(y|f\(x\))\s*=/i,'').toLowerCase();
    const T = s.match(/\d+\.?\d*|\.\d+|log_|sqrt|sin|cos|tan|abs|exp|log|ln|pi|[a-z]|[-+*\/^()|]|\S/g) || [];
    let i = 0, bar = 0;
    const bad = () => { throw Error('看不懂的算式'); };
    const sum = () => { let a = term(); while (T[i]==='+'||T[i]==='-') a = {o:T[i++],a,b:term()}; return a; };
    const starts = t => t!==undefined && (/^[\d.a-z(]/.test(t) || (t==='|'&&!bar));
    const term = () => { let a = un(); for(;;){ if(T[i]==='*'||T[i]==='/') a={o:T[i++],a,b:un()}; else if(starts(T[i])) a={o:'*',a,b:pow()}; else return a; } };
    const un = () => { if(T[i]==='-'){i++;return {o:'neg',a:un()};} if(T[i]==='+'){i++;return un();} return pow(); };
    const pow = () => { const a = atom(); if(T[i]==='^'){i++;return {o:'^',a,b:T[i]==='-'?un():pow()};} return a; };
    // 沒加括號的函數引數：sin 2x、√2
    const arg = f => { if(T[i]==='('){i++;const a=sum();if(T[i++]!==')')bad();return a;}
      if(f==='sqrt')return atom(); let a=pow(); while(/^(x|pi|\d.*)$/.test(T[i]||''))a={o:'*',a,b:pow()}; return a; };
    const atom = () => { const t=T[i++]; if(t===undefined)bad();
      if(/^[\d.]/.test(t))return {o:'n',v:+t};
      if(t==='x'||t==='y'&&allowY)return {o:t}; if(t==='pi')return {o:'c',v:Math.PI,t:'\\pi',p:'pi'}; if(t==='e')return {o:'c',v:Math.E,t:'e',p:'e'};
      if(t==='('){const b=bar;bar=0;const a=sum();bar=b;if(T[i++]!==')')bad();return a;}
      if(t==='|'){bar++;const a=sum();bar--;if(T[i++]!=='|')bad();return {o:'f',f:'abs',a};}
      if(t==='log_'){const b=T[i]==='('?arg():atom();return {o:'logb',b,a:arg()};}
      if(FN[t]){ let p; if(T[i]==='^'){i++;p=atom();} const r={o:'f',f:t,a:arg(t)}; return p?{o:'^',a:r,b:p}:r; }
      bad(); };
    const r = sum(); if(i<T.length)bad(); return r;
  }
  const at2=(n,x,y)=>{yv=y;return ev(n,x);};
  let peak = 0; // 過程中出現過的最大數值，TikZ 的計算上限用
  const ev = (n,x) => { const v = ev0(n,x); if(Math.abs(v)>peak)peak=Math.abs(v); return v; };
  const ev0 = (n,x) => { switch(n.o){ case'n':case'c':return n.v; case'x':return x; case'y':return yv; case'neg':return -ev(n.a,x);
    case'+':return ev(n.a,x)+ev(n.b,x); case'-':return ev(n.a,x)-ev(n.b,x); case'*':return ev(n.a,x)*ev(n.b,x); case'/':return ev(n.a,x)/ev(n.b,x);
    case'^':return Math.pow(ev(n.a,x),ev(n.b,x)); case'logb':return Math.log(ev(n.a,x))/Math.log(ev(n.b,x)); case'f':return FN[n.f](ev(n.a,x)); } };
  const isC = n => n.o==='n'||n.o==='c'||(n.o!=='x'&&n.o!=='y'&&(!n.a||isC(n.a))&&(!n.b||isC(n.b)));
  const is = (n,v) => isC(n)&&Math.abs(ev(n,0)-v)<1e-12;
  const N = v => v<0?{o:'neg',a:{o:'n',v:-v}}:{o:'n',v};
  // 整理：去掉 0、1，負號往外提，給標籤用
  function simp(n) {
    if(!n.a)return n; const a=simp(n.a), b=n.b&&simp(n.b);
    if(n.o==='neg')return is(a,0)?N(0):a.o==='neg'?a.a:{o:'neg',a};
    if(n.o==='+'){ if(is(a,0))return b; if(is(b,0))return a; if(b.o==='neg')return {o:'-',a,b:b.a}; }
    if(n.o==='-'){ if(is(b,0))return a; if(is(a,0))return simp({o:'neg',a:b}); if(b.o==='neg')return {o:'+',a,b:b.a}; }
    if(n.o==='*'){ if(is(a,0)||is(b,0))return N(0); if(is(a,1))return b; if(is(b,1))return a; if(a.o==='neg')return simp({o:'neg',a:{o:'*',a:a.a,b}}); if(b.o==='neg')return simp({o:'neg',a:{o:'*',a,b:b.a}}); }
    if(n.o==='/'){ if(is(b,1))return a; if(a.o==='neg')return simp({o:'neg',a:{o:'/',a:a.a,b}}); if(b.o==='neg')return simp({o:'neg',a:{o:'/',a,b:b.a}}); }
    if(n.o==='^'&&is(b,1))return a;
    return {...n,a,b};
  }
  const pr = n => n.o==='+'||n.o==='-'||n.o==='neg'?1:n.o==='*'||n.o==='/'?2:n.o==='^'?3:4;
  const num = v => String(+v.toFixed(4));
  function tex(n) {
    const w = (k,l) => pr(k)<l ? '('+tex(k)+')' : tex(k);
    switch(n.o){ case'n':return num(n.v); case'c':return n.t; case'x':case'y':return n.o; case'neg':return '-'+w(n.a,2);
      case'+':return tex(n.a)+'+'+w(n.b,1+(n.b.o==='neg')); case'-':return tex(n.a)+'-'+w(n.b,2);
      case'*':{const R=w(n.b,2);return w(n.a,2)+(/^[\d]|^\\frac\{\d/.test(R)?'\\cdot ':'')+R;}
      case'/':return '\\frac{'+tex(n.a)+'}{'+tex(n.b)+'}';
      case'^':return (n.a.o==='f'&&/sin|cos|tan/.test(n.a.f)?'\\'+n.a.f+'^{'+tex(n.b)+'}'+farg(n.a.a):(pr(n.a)<4||n.a.o==='f'&&n.a.f!=='abs'?'('+tex(n.a)+')':tex(n.a))+'^{'+tex(n.b)+'}');
      case'logb':return '\\log_{'+tex(n.b)+'}'+farg(n.a);
      case'f':return n.f==='abs'?'|'+tex(n.a)+'|':n.f==='sqrt'?'\\sqrt{'+tex(n.a)+'}':n.f==='exp'?'e^{'+tex(n.a)+'}':'\\'+n.f+farg(n.a); } }
  const farg = a => pr(a)===1||a.o==='*'&&pr(a.b)===1 ? '('+tex(a)+')' : ' '+tex(a);
  // 給老師在文字框裡改的寫法
  function plain(n) {
    const w=(k,l)=>pr(k)<l?'('+plain(k)+')':plain(k);
    switch(n.o){ case'n':return num(n.v); case'c':return n.p; case'x':return 'x'; case'neg':return '-'+w(n.a,2);
      case'+':return plain(n.a)+' + '+w(n.b,1); case'-':return plain(n.a)+' - '+w(n.b,2);
      case'*':{const R=w(n.b,2);return w(n.a,2)+(/^\d/.test(R)?'*':isC(n.a)&&n.a.o==='/'?' ':'')+R;} case'/':return w(n.a,2)+'/'+w(n.b,3);
      case'^':return w(n.a,4)+'^'+w(n.b,4); case'logb':return 'log_'+w(n.b,4)+'('+plain(n.a)+')';
      case'f':return n.f==='abs'?'|'+plain(n.a)+'|':n.f+'('+plain(n.a)+')'; } }
  function pgf(n) { const p=pgf; switch(n.o){ case'n':return num(n.v); case'c':return n.p; case'x':return '(\\x)'; case'neg':return '(-'+p(n.a)+')';
      case'^':return '('+p(n.a)+')^('+p(n.b)+')'; case'logb':return '(ln('+p(n.a)+')/ln('+p(n.b)+'))';
      case'f':{const a=p(n.a);return /sin|cos|tan/.test(n.f)?n.f+'(deg('+a+'))':n.f==='log'?'log10('+a+')':n.f==='sqrt'?'sqrt(max(0,'+a+'))':n.f+'('+a+')';}
      default:return '('+p(n.a)+n.o+p(n.b)+')'; } }
  const hasFracPow = n => !!n.a&&((n.o==='^'&&!(isC(n.b)&&Number.isInteger(ev(n.b,0))&&ev(n.b,0)>=0))||hasFracPow(n.a)||(!!n.b&&hasFracPow(n.b)));
  const value = s => { const n=parse(s); if(!isC(n))throw Error('這裡要填數字'); const v=ev(n,0); if(!isFinite(v))throw Error('這裡要填數字'); return {v,tex:tex(simp(n))}; };
  // 把算出來的數字寫成老師習慣的樣子：整數、分數、根號、π
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  function frac(v,maxD){ for(let q=1;q<=maxD;q++){const p=Math.round(v*q);if(Math.abs(v*q-p)<1e-7*Math.max(1,Math.abs(v*q)))return [p,q];} return null; }
  function nice(v,pi) { // 回傳可以再讀回去的算式字串
    if(Math.abs(v)<1e-9)return '0'; const sg=v<0?'-':'', u=Math.abs(v);
    if(pi){const f=frac(u/Math.PI,12);if(f)return sg+(f[0]===1?'':f[0])+'pi'+(f[1]===1?'':'/'+f[1]);}
    const f=frac(u,24); if(f)return sg+f[0]+(f[1]===1?'':'/'+f[1]);
    const r=frac(u*u,36); if(r&&r[0]*r[1]<2000){ let k=1,m=r[0]*r[1]; for(let j=2;j*j<=m;j++)while(m%(j*j)===0){m/=j*j;k*=j;} const g=gcd(k,r[1]); const K=k/g,Q=r[1]/g; return sg+(K===1?'':K)+'sqrt('+m+')'+(Q===1?'':'/'+Q); }
    if(!pi)return nice2(sg,u); const g=frac(u/Math.PI,12); return g?nice(v,true):nice2(sg,u); }
  const nice2=(sg,u)=>{const g=frac(u/Math.PI,12);return g?sg+(g[0]===1?'':g[0])+'pi'+(g[1]===1?'':'/'+g[1]):sg+String(+u.toFixed(2));};
  const niceTex = (v,pi) => tex(simp(parse(nice(v,pi))));

  /* ---------- 老師打的標籤文字 → TeX ---------- */
  const GR = 'alpha|beta|gamma|theta|phi|pi|omega|lambda|mu|sigma|Delta';
  // 中文旁邊的空格放在 \text 外面，編 PDF 時才不會被吃掉
  const HAN='\\u2e80-\\u9fff\\uf900-\\ufaff\\uff00-\\uffef';
  const spTex=s=>s.replace(/\\text\{([^{}]*)\}/g,(m,t)=>{if(!new RegExp('['+HAN+']').test(t)||!t.trim())return m;const b=/^\s/.test(t),e=/\s$/.test(t);return (b?'\\ ':'')+'\\text{'+t.trim().replace(new RegExp('(['+HAN+'])\\s+(?=['+HAN+'])','g'),'$1}\\ \\text{')+'}'+(e?'\\ ':'');});
  // 直接打 LaTeX 的文字：中文補上 \text，沒跳脫的 $ % # 補上反斜線，不然編 PDF 時字會不見
  const rawTex=s=>spTex(s.replace(new RegExp('\\\\(?:text[a-z]*|mbox)\\{[^{}]*\\}|\\\\[^]|[$%#]| *['+HAN+']+(?: +['+HAN+']+)* *','g'),m=>m[0]==='\\'?m:/[$%#]/.test(m)?'\\'+m:'\\text{'+m+'}'));
  // 老師照 LaTeX 習慣用 $…$、\(…\) 包住算式：去掉記號，外面當文字、裡面當算式。$100 到 $200 這種金額不算
  function dollars(s) {
    const R=[]; let t='',i=0; const find=(q,k)=>{for(;k<s.length;k++){if(s.startsWith(q,k))return k;if(s[k]==='\\')k++;}return -1;};
    while(i<s.length){ const q=s.startsWith('$$',i)?['$$','$$']:s[i]==='$'?['$','$']:s.startsWith('\\(',i)?['\\(','\\)']:s.startsWith('\\[',i)?['\\[','\\]']:null;
      if(q){ const e=find(q[1],i+q[0].length), m=e<0?'':s.slice(i+q[0].length,e); if(m.trim()&&(q[0]!=='$'||m.includes('\\')||!/^\s|\s$/.test(m)&&!new RegExp('['+HAN+']').test(m)&&!/\d/.test(s[e+1]||''))){R.push([t,m.trim()]);t='';i=e+q[1].length;continue;} }
      const n=s[i]==='\\'?2:1; t+=s.slice(i,i+n); i+=n; }
    if(!R.length)return null; R.push([t,'']);
    return R.map(([a,b],k)=>(a.trim()?(k&&/^\s/.test(a)?'\\ ':'')+textTex(a)+(b&&/\s$/.test(a)?'\\ ':''):k&&b&&a?'\\ ':'')+(b?(/[\\{}]/.test(b)?rawTex(b):textTex(b)):'')).join('');
  }
  function textTex(s) {
    s=String(s).trim(); if(!s)return '';
    if(/\$|\\[([]/.test(s)){const d=dollars(s);if(d!==null)return d;}
    if(s.includes('\\'))return rawTex(s);
    s=s.replace(/[Ａ-Ｚａ-ｚ０-９＋－＝／＾＿＜＞]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/[−–]/g,'-').replace(/[{}#%&$~]/g,c=>c==='~'?' ':'\\'+c);
    const CJ='[\\u2e80-\\u9fff\\uf900-\\ufaff\\uff00-\\uffef\\u3000-\\u30ff]+';
    return s.split(new RegExp('('+CJ+')')).map((t,i)=>i%2?'\\text{'+t+'}':(i&&/^ +\S/.test(t)?'\\ ':'')+mathTex(t.trim())+(/\S +$/.test(t)||i&&/^ +$/.test(t)?'\\ ':'')).join('');
  }
  const SYM={'∩':'\\cap','∪':'\\cup','⊂':'\\subset','⊆':'\\subseteq','∈':'\\in','∉':'\\notin','∅':'\\varnothing','×':'\\times','÷':'\\div','±':'\\pm','⊥':'\\perp','≈':'\\approx','∞':'\\infty','→':'\\to'};
  function mathTex(t) {
    t=t.replace(/[²³⁴]/g,c=>'^'+('²³⁴'.indexOf(c)+2)).replace(/√/g,'sqrt').replace(/π/g,'pi').replace(/<=|≤/g,'\\le ').replace(/>=|≥/g,'\\ge ').replace(/!=|≠/g,'\\ne ').replace(/°/g,'^{\\circ}').replace(/△/g,'\\triangle ').replace(/∠/g,'\\angle ').replace(/′/g,"'").replace(/[∩∪⊂⊆∈∉∅×÷±⊥≈∞→]/g,c=>SYM[c]+' ').replace(/∥/g,'\\mathrel{/\\!/}');
    for(let k=0;k<3;k++)t=t.replace(/sqrt\(([^()]*)\)/g,'\\sqrt{$1}').replace(/\^\(([^()]*)\)/g,'^{$1}').replace(/_\(([^()]*)\)/g,'_{$1}').replace(/\(([^()]*)\)\/\(([^()]*)\)/g,'\\frac{$1}{$2}');
    t=t.replace(/sqrt(\d+|[a-z])/g,'\\sqrt{$1}').replace(/\^(-?\d+)/g,'^{$1}').replace(/_(\d+)/g,'_{$1}');
    const at='(?:\\\\sqrt\\{[^{}]*\\}|\\d+\\.?\\d*(?:\\\\sqrt\\{[^{}]*\\}|pi)?|pi|[A-Za-z])';
    t=t.replace(new RegExp('('+at+')/('+at+')','g'),'\\frac{$1}{$2}');
    t=t.replace(/(^|[^\\a-zA-Z])(sin|cos|tan|log|ln)(?![a-z])/g,'$1\\$2 ').replace(new RegExp('(^|[^\\\\a-zA-Z])('+GR+')(?![a-zA-Z])','g'),'$1\\$2 ').replace(/\*/g,'\\cdot ');
    return t.replace(/[\^_](?=\s*$)/,'');
  }

  /* ---------- 樣式 ---------- */
  const COL={k:['黑','#000000','black'],b:['藍','#0000cc','blue!80!black'],r:['紅','#cc0000','red!80!black'],g:['綠','#008000','green!50!black'],o:['橘','#e67300','orange!90!black'],p:['紫','#800080','violet'],n:['咖啡','#996633','brown!80!black'],y:['灰','#808080','black!50']};
  // 顏色可以是上面的代號，也可以是 #rrggbb
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  // 顏色只認色塊代號和 #六位數，其他一律當黑色：圖的資料可能是別人傳來的，不能原樣寫進畫面
  const okCol=c=>typeof c==='string'&&(Object.hasOwn(COL,c)||/^#[0-9a-f]{6}$/i.test(c)), hex=c=>!okCol(c)?COL.k[1]:COL[c]?COL[c][1]:c;
  const mix=(h,t,k)=>'#'+rgb(h).map((v,i)=>Math.round(v*(1-k)+rgb(t)[i]*k).toString(16).padStart(2,'0')).join('');
  const texCol=c=>{if(!okCol(c))return 'black';if(COL[c])return COL[c][2];const[r,g,b]=rgb(c);return `{rgb,255:red,${r};green,${g};blue,${b}}`;};
  const WD={1:['細',.4,'thin'],2:['中',.8,'thick'],3:['粗',1.2,'very thick'],0:['很細',.2,'very thin']};
  const DS={s:['實線',null,''],d:['虛線',[3,3],'dashed'],t:['點線',[1,2],'dash pattern=on 1pt off 2pt']};
  const TIP={stealth:['燕尾',w=>`Stealth[length=${w.L}pt,width=${w.W}pt,inset=${w.I}pt]`],tri:['實心三角',w=>`Triangle[length=${w.L}pt,width=${w.W}pt]`],
    open:['開口',w=>`Straight Barb[length=${w.B}pt,width=${w.W}pt]`],none:['無',()=>'']};
  const tipSize = w => ({1:{L:6,W:4.4,I:1.8,B:3},2:{L:7.5,W:5.4,I:2.2,B:3.6},3:{L:9,W:6.6,I:2.7,B:4.4},0:{L:6,W:4.4,I:1.8,B:3}})[w];

  /* ---------- 建圖的共用工具：每種圖（kinds.js）用這些把條件變成圖元 ---------- */
  const KIND = {}; // 名稱 → 建圖函式
  const good = {}; // 欄位填到一半時，先沿用上一個看得懂的值
  const rule=(f,msg)=>Object.assign(f,{msg}), POS=rule(v=>v>0,'要大於 0');
  const mult=(a,b,d)=>{const r=[];if(!(d>0)||(b-a)/d>80)return r;for(let i=Math.ceil(a/d-1e-9);i*d<=b+1e-9;i++)r.push(i*d);return r;};
  function helper(kind,S,o){
    const h={S,student:!!o.student,errs:{},P:[],L:[],notes:[]};
    h.off=id=>{const q=(S.st||{})[id]||{};return !!q.hide||!!(q.t&&o.student);};
    h.st=(id,d={})=>{const q=(S.st||{})[id]||{};return {c:q.c||d.c||'k',w:q.w??d.w??1,d:q.d||d.d||'s',f:q.f||d.f||'l',hide:h.off(id)};};
    h.rd=(path,s,test)=>{const k=kind+path;try{const r=value(s);if(test&&!test(r.v))throw Error(test.msg||'數字超出範圍');good[k]=r;return r;}catch(e){h.errs[path]=e.message;return good[k]||{v:1,tex:'1'};}};
    h.pt=(m,ox=0,oy=0)=>({m,ox,oy});
    h.add=(id,pts,d,x={})=>{const s=h.st(id,d);if(!s.hide)h.P.push({id,pts,s,...x});};
    h.dot=(id,p,open,d,x={})=>{const s=h.st(id,d);if(!s.hide)h.P.push({id,dot:1,open,pts:[p],s,...x});};
    // 塗色區域：loops 是一圈或多圈的頂點，多圈時中間挖空
    h.area=(id,loops,d,x={})=>{const s=h.st(id,{c:'b',f:'h',...d});loops=loops.filter(l=>l.length>2);if(!s.hide&&loops.length)h.P.push({id,area:1,loops,pts:loops.flat(),s,...x});};
    h.lab=(id,x)=>{if(h.off(id))return;const q=(S.st||{})[id]||{};let t=x.tex;if(S.txt&&S.txt[id]!==undefined)t=textTex(S.txt[id]);if(!t)return;h.L.push({gap:.1,...x,id,auto:x.tex,tex:t,c:q.c||x.c||'k'});};
    // 圓、橢圓與弧。rx、ry 是數學單位；a0、a1 是角度
    h.arc=(id,c,rx,ry,a0,a1,d,x={})=>{const n=Math.max(12,Math.ceil(Math.abs(a1-a0)/3)),p=[];for(let i=0;i<=n;i++){const t=(a0+(a1-a0)*i/n)*Math.PI/180;p.push(h.pt([c[0]+rx*Math.cos(t),c[1]+ry*Math.sin(t)]));}
      h.add(id,p,d,{ell:{c:h.pt(c),rx,ry,a0,a1,full:Math.abs(a1-a0)>359.99},...x});};
    h.val=s=>value(s); return h;
  }
  /* 老師自己加的文字 S.notes：[{id,x,y,s}]。有坐標的圖記數學坐標；統計圖記在坐標軸框裡的比例；其他記成圖寬的比例，改大小時會跟著縮放 */
  function noteRef(F,S,kind){ const z=F.proj(F.vecs?[0,0,0]:[0,0]),u=F.unit||[1,1];
    if(['bar','hist','norm','scat','box'].includes(kind)){let b=[1e9,1e9,-1e9,-1e9];F.P.filter(p=>p.id==='axis'&&!p.tick).forEach(p=>p.pts.forEach(q=>{const c=cm(F,q);b=[Math.min(b[0],c[0]),Math.min(b[1],c[1]),Math.max(b[2],c[0]),Math.max(b[3],c[1])];}));if(b[2]>b[0])return {o:[b[0],b[1]],s:[b[2]-b[0],b[3]-b[1]>1e-6?b[3]-b[1]:1],z};}
    if(S.size&&(!S.ax||S.axon===false))return {o:z,s:[S.size,S.size],z}; return {o:z,s:u,z,m:!F.vecs}; }
  function build(kind,S,o={}){ const h=helper(kind,S,o), F=KIND[kind](h,S)||{};
    if(S.notes&&S.notes.length){const R=noteRef({...h,...F},S,kind);S.notes.forEach(q=>h.lab(q.id,{tex:textTex(q.s),note:1,dirs:['c'],at:[R.m?h.pt([q.x,q.y]):h.pt(F.vecs?[0,0,0]:[0,0],R.o[0]+q.x*R.s[0]-R.z[0],R.o[1]+q.y*R.s[1]-R.z[1])]}));} const z=p=>p.id==='grid'||p.back?0:p.area?1:2; h.P.forEach((p,i)=>p.z=((p.lay||0)*3+z(p))*1e5+i); h.P.sort((a,b)=>a.z-b.z);
    const u=F.unit; const big=h.P.some(p=>p.pts.some(q=>q.m.some(v=>Math.abs(v)>3000)))||u&&(Math.min(...u)<.02||Math.max(...u)>25);
    return {...h,...F,cmOnly:!!big&&!F.vecs}; }

  /* ---------- 標籤自動找位置（單位：公分） ---------- */
  const DIR={e:[1,0],ne:[1,1],n:[0,1],nw:[-1,1],w:[-1,0],sw:[-1,-1],s:[0,-1],se:[1,-1],c:[0,0]};
  const cm=(F,p)=>{const q=F.proj(p.m);return [q[0]+p.ox,q[1]+p.oy];};
  function hits(r,a,b){ let t0=0,t1=1;const dx=b[0]-a[0],dy=b[1]-a[1]; for(const [p,q] of [[-dx,a[0]-r[0]],[dx,r[2]-a[0]],[-dy,a[1]-r[1]],[dy,r[3]-a[1]]]){ if(p===0){if(q<0)return 0;}else{const u=q/p;if(p<0){if(u>t1)return 0;if(u>t0)t0=u;}else{if(u<t0)return 0;if(u<t1)t1=u;}} } return Math.hypot(dx,dy)*(t1-t0); }
  function layout(F,S,measure,K={}) { // K：線條、箭頭放大的倍率，標籤要跟著離遠一點
    const ln=K.line||1, mk=K.mark||1, dr=.03+.07*mk, far=(ln-1)*.4*PT;
    const fs=S.fs*PT; const rects=[]; const segs=F.P.filter(p=>!p.light&&!p.back&&!p.dot&&!p.area&&!p.ghost).map(p=>({w:p.id==='axis'?(p.tick?1:2):p.id==='drop'||p.id==='proj'?1.5:4,p:(p.closed&&F.L.some(l=>l.own)?[...p.pts,p.pts[0]]:p.pts).map(q=>cm(F,q))}));
    const dots=F.P.filter(p=>p.dot&&!p.ghost).map(p=>{const c=cm(F,p.pts[0]);return [c[0]-dr,c[1]-dr,c[0]+dr,c[1]+dr];});
    if(mk>1)F.P.forEach(p=>{if(!p.tip||p.tip==='none')return;const q=p.pts.map(m=>cm(F,m)),n=q.length-1,z=tipSize(p.s.w),t=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=z.L*PT*mk/2,c=[b[0]-(b[0]-a[0])/L*k,b[1]-(b[1]-a[1])/L*k],g=z.W*PT*mk/2;dots.push([c[0]-g,c[1]-g,c[0]+g,c[1]+g]);};if(p.tipE===undefined||p.tipE)t(q[n-1],q[n]);if(p.tipS===undefined?p.both:p.tipS)t(q[1],q[0]);});
    const rect=(l,c,g=0)=>[c[0]-l.w/2-g,c[1]-l.ht/2-g,c[0]+l.w/2+g,c[1]+l.ht/2+g];
    const ov=(a,b)=>{const x=Math.min(a[2],b[2])-Math.max(a[0],b[0]),y=Math.min(a[3],b[3])-Math.max(a[1],b[1]);return x>0&&y>0?x*y:0;};
    const near=(a,b,g)=>ov([a[0]-g,a[1]-g,a[2]+g,a[3]+g],b)>0;
    F.L.forEach(l=>{const m=measure(l.tex);l.w=m.w*fs;l.h0=(m.h+m.d)*fs;l.ht=l.h0+(/\\[dt]?frac/.test(l.tex)?.45*fs:0);/* 考卷的數學字型 STIX Two 分數比畫面高約 .45 字，先留空間；h0 是畫面上的高 */});
    // 一整排的字（常態曲線的 μ±σ、統計圖的項目、三視圖的名稱）放大後會疊在一起：整排一起縮小（只給 render.js 用）
    if(K.out)for(const f of [l=>(S.sig!==undefined||S.w!==undefined&&S.vals!==undefined)&&l.fix&&l.num==='x',l=>/^b\d+$/.test(l.id)&&l.dirs&&l.dirs[0]==='s',l=>/^v[tfr]l$/.test(l.id)]){ const A=F.L.filter(f).map(l=>[cm(F,l.at[0])[0],l]).sort((a,b)=>a[0]-b[0]); let z=1; A.forEach(([x,l],i)=>{if(i)z=Math.min(z,(x-A[i-1][0])/((l.w+A[i-1][1].w)/2+.24*fs+.1));}); if(z<1&&z>0){z=Math.max(z,.5);A.forEach(([,l])=>{l.fz=z;l.w*=z;l.h0*=z;l.ht*=z;});} }
    const pins=S.pos||{};
    const put=(l,c)=>{const a=cm(F,l.at0);l.c0=c;l.off=[c[0]-a[0],c[1]-a[1]];rects.push(rect(l,c));};
    // 拖過的先放，其他標籤會讓開
    F.L.filter(l=>pins[l.id]||l.note).forEach(l=>{l.at0=l.at[0];const a=cm(F,l.at0),q=!l.note&&pins[l.id]||[0,0];l.pinned=1;put(l,[a[0]+q[0],a[1]+q[1]]);});
    // 數字：一定要的先放，擠不下的省略
    // 字放大後軸上的數字太擠：固定間隔省略，不要有的留有的不留（只給 render.js 用）
    if(K.out)for(const k of ['x','y']){const i=k==='x'?0:1,A=F.L.filter(l=>l.fix&&!l.keep&&l.num===k&&!pins[l.id]).sort((a,b)=>a.at[0].m[i]-b.at[0].m[i]);if(A.length<3)continue;
      const C=A.map(l=>cm(F,l.at[0])[i]),gap=Math.min(...C.slice(1).map((v,j)=>v-C[j])),need=Math.max(...A.map(l=>i?l.h0:l.w))+(i?.12:.3)*fs; if(gap<=0||gap>=need)continue; const V=A.map(l=>l.at[0].m[i]),d=Math.min(...V.slice(1).map((v,j)=>v-V[j])),n=[2,5,10,20,50,100].find(n=>n*gap>=need)||100;
      A.forEach((l,j)=>{const q=V[j]/d;if(Math.abs(q-Math.round(q))<1e-6?Math.round(q)%n:j%n)l.skip=1;});}
    const nums=F.L.filter(l=>l.fix&&!l.skip).sort((a,b)=>(b.keep||0)-(a.keep||0)); let dropped=0;
    const place=(l,last)=>{l.at0=l.at[0];const a=cm(F,l.at0);let c=l.num==='y'?[a[0]-.17-far-l.w/2,a[1]]:[a[0],a[1]-.19-far-l.ht/2];
      // 被曲線或虛線壓到時，換到旁邊或軸的另一側
      const over=q=>{const R=rect(l,q,.05);let v=0;for(const s of segs)for(let i=1;i<s.p.length;i++)v+=hits(R,s.p[i-1],s.p[i]);return v;};
      if(over(c)>.02){ const b=l.num==='y',g=.09,X=l.w/2+g,Y=l.ht/2+g, C=b?[[-.17-l.w/2,Y],[-.17-l.w/2,-Y],[.17+l.w/2,0],[.17+l.w/2,Y],[.17+l.w/2,-Y]]:[[-X,-Y-.06],[X,-Y-.06],[0,Y+.1],[-X,Y+.04],[X,Y+.04]];
        let bv=over(c)-.02,bc=null; C.forEach((o,k)=>{const q=[a[0]+o[0],a[1]+o[1]],R=rect(l,q);if(rects.some(z=>near(R,z,.05))||dots.some(z=>ov(R,z)))return;const v=over(q)+k*.01;if(v<bv){bv=v;bc=q;}}); if(bc){c=bc;l.moved=1;} }
      // 留足空間後放不下，就用畫面上的高度再找一次
      if(!last&&l.ht>l.h0&&(over(c)>.02||rects.some(r=>near(rect(l,c),r,.05)))){l.ht=l.h0;l.moved=0;return place(l,1);}
      if(rects.some(r=>near(rect(l,c),r,.05))){ if(!l.keep){l.skip=1;dropped++;return;} } put(l,c); }; nums.forEach(l=>place(l));
    F.dropped=dropped;
    const rest=F.L.filter(l=>!l.fix&&!l.note&&!pins[l.id]).sort((a,b)=>(b.first||0)-(a.first||0)||(a.late||0)-(b.late||0));
    // K.out：太長或壓到線的標籤可以改放在整張圖的上方或下方；只限曲線、直線的式子，點的標籤要留在點旁邊（只給 render.js 用，工作台的圖不變）
    let gb=null; if(K.out){gb=[1e9,1e9,-1e9,-1e9];F.P.forEach(p=>p.ghost||p.pts.forEach(q=>{const c=cm(F,q);gb=[Math.min(gb[0],c[0]),Math.min(gb[1],c[1]),Math.max(gb[2],c[0]),Math.max(gb[3],c[1])];}));if(gb[0]>=gb[2])gb=null;}
    // own：點擠在一起的圖，標籤要離自己的點最近，不然會看錯是哪一點
    if(K.out&&S.foci!==undefined)F.L.forEach(l=>{if(l.dirs&&l.at.length===1&&/l$/.test(l.id)&&l.id!=='radl'&&l.id!=='dirl'&&l.id!=='curvel')l.lead=1;});
    const mine=F.L.filter(l=>l.own).map(l=>[l,cm(F,l.at[0])]), dR=(R,a)=>Math.hypot(Math.max(R[0]-a[0],0,a[0]-R[2]),Math.max(R[1]-a[1],0,a[1]-R[3]));
    const seat=l=>{ let best=null,bc=1e9; const own=l.dirs?l.dirs.length:99, all=!l.dirs||l.stay||l.dirs[0]==='c'?l.dirs:[...l.dirs,...['ne','nw','se','sw','n','s','e','w'].filter(d=>!l.dirs.includes(d))]; // 後面補的方向只在原本的都會壓到線時才用
      const dl=l.dirs?all.map(d=>DIR[d]):(l.inside?[0,.3,-.3]:[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6]).map(k=>[Math.cos(l.ang+k),Math.sin(l.ang+k)]);
      l.at.forEach((p,ai)=>{const a=cm(F,p); for(const r of l.exact?[0]:l.stay?[0,.15]:[0,.12,.3,.55,.8,1.1])dl.forEach((d,di)=>{
        // 標籤的邊緣（不是中心）離點固定距離
        const u=l.dirs?d:d, n=Math.hypot(...u)||1, ux=u[0]/n, uy=u[1]/n, g=l.gap+far+r;
        const c=l.dirs?[a[0]+d[0]*(l.w/2+(d[1]?g*.6:g)),a[1]+d[1]*(l.ht/2+(d[0]?g*.6:g))]
          :(()=>{const k=Math.min(Math.abs(ux)>1e-6?(l.w/2)/Math.abs(ux):1e9,Math.abs(uy)>1e-6?(l.ht/2)/Math.abs(uy):1e9);return [a[0]+ux*(k+g),a[1]+uy*(k+g)];})();
        let cost=di*.06+ai*.25+r*1.6+(di>=own?.6:0); const R=rect(l,c,.05);
        for(const q of rects){const o=ov(R,q);if(o)cost+=30+o*40;} for(const q of dots)if(ov(R,q))cost+=12;
        for(const s of segs)for(let i=1;i<s.p.length;i++){const h=hits(R,s.p[i-1],s.p[i]);if(h)cost+=s.w*(.05+h)*(s.p.length>2?2:1.2)*2;}
        if(l.own){cost+=r*1;const d0=dR(R,a);for(const [z,b] of mine)if(z!==l&&Math.hypot(b[0]-a[0],b[1]-a[1])>1e-6&&dR(R,b)<d0+.1)cost+=9; /* rival：沒有標籤的點（格子點），也不能離它們比較近 */ if(l.rival)for(const q of l.rival){const b=cm(F,q);if(Math.hypot(b[0]-a[0],b[1]-a[1])>1e-6&&dR(R,b)<d0+.03){cost+=2;break;}}}
        if(gb&&l.at.length>2)cost+=8*Math.max(0,(Math.max(0,gb[0]-R[0])+Math.max(0,R[2]-gb[2]))/(gb[2]-gb[0])-.12);
        if(cost<bc-1e-9){bc=cost;best=[p,c];} });});
      if(gb&&l.at.length>2&&bc>2.2&&!l.stay&&!l.inside&&!l.box&&!l.first&&l.w>2.5*fs){ const a=cm(F,l.at[0]),lo=gb[0]+l.w/2,hi=gb[2]-l.w/2,X=lo>hi?[(gb[0]+gb[2])/2]:Array.from({length:13},(q,i)=>lo+(hi-lo)*i/12);
        for(const up of [1,0])for(let k=0;k<8;k++)for(const x of X){const c=[x,up?gb[3]+.12+far+l.ht/2+k*.25*fs:gb[1]-.12-far-l.ht/2-k*.25*fs],R=rect(l,c,.05);let cost=1.6+(up?0:.3)+k*.12+Math.abs(x-a[0])/(gb[2]-gb[0])*.8;
          for(const q of rects){const o=ov(R,q);if(o)cost+=30+o*40;} for(const q of dots)if(ov(R,q))cost+=12; if(cost<bc-1e-9){bc=cost;best=[l.at[0],c];}} }
      l.at0=best[0]; let c=best[1];
      // 有範圍的標籤（文氏圖的集合名稱）太長時，移回範圍裡，再往上避開線
      if(l.box){const [p,q]=l.box.map(m=>cm(F,m)),x=l.w>q[0]-p[0]?(p[0]+q[0])/2:Math.max(p[0]+l.w/2,Math.min(q[0]-l.w/2,c[0])); if(Math.abs(x-c[0])>1e-6){const hit=y=>{const R=rect(l,[x,y],.05);return segs.some(s=>s.p.some((v,i)=>i&&hits(R,s.p[i-1],v)));};let y=c[1];while(hit(y)&&y+l.ht/2+.05<q[1])y+=.03;c=[x,y];}}
      put(l,c); l.rc=rects[rects.length-1]; }; rest.forEach(seat);
    // 都放好後，每個再重找一次更好的位置
    if(mine.length)for(let k=0;k<3;k++){const O=rest.filter(l=>l.own),Q=rest.filter(l=>!l.own),out=l=>rects.splice(rects.indexOf(l.rc),1);Q.filter(l=>l.late).forEach(out);O.forEach(l=>{out(l);seat(l);});Q.forEach(l=>{if(!l.late)out(l);seat(l);});}
    F.L=F.L.filter(l=>!l.skip);
    // 還是離得遠的，畫一條細線連到自己的點
    F.P=F.P.filter(p=>p.id!=='lead'); if(!((S.st||{}).lead||{}).hide)for(const l of F.L){if(!l.own&&!l.lead||l.pinned||!l.c0)continue;const a=cm(F,l.at[0]),R=rect(l,l.c0),d=dR(R,a);if(d<.5)continue;const e=[Math.max(R[0]+.1,Math.min(R[2]-.1,a[0])),Math.max(R[1],Math.min(R[3],a[1]))],v=[e[0]-a[0],e[1]-a[1]],n=Math.hypot(...v),p=k=>({...l.at[0],ox:(l.at[0].ox||0)+v[0]/n*k,oy:(l.at[0].oy||0)+v[1]/n*k});F.P.push({id:'lead',pts:[p(.09),p(n-.05)],s:{c:'y',w:1,d:'s',...((S.st||{}).lead||{})}});}
    // 字落在斜線區裡：先在斜線上墊一塊白底，線和字再畫上去
    const HA=F.P.filter(p=>p.area&&p.s.f!=='l'&&p.s.f!=='s').map(p=>p.loops.map(l=>l.map(q=>cm(F,q))));
    const inA=(L,x,y)=>{let n=0;for(const l of L)for(let i=0,j=l.length-1;i<l.length;j=i++)if((l[i][1]>y)!==(l[j][1]>y)&&x<(l[j][0]-l[i][0])*(y-l[i][1])/(l[j][1]-l[i][1])+l[i][0])n^=1;return n;};
    F.padLay=Math.max(0,...F.P.filter(p=>p.area&&p.s.f!=='l'&&p.s.f!=='s').map(p=>p.lay||0)); F.pads=HA.length?F.L.filter(l=>{const R=rect(l,l.c0,.04);return HA.some(L=>[0,.25,.5,.75,1].some(u=>[0,.5,1].some(v=>inA(L,R[0]+(R[2]-R[0])*u,R[1]+(R[3]-R[1])*v))));}).map(l=>({l,r:rect(l,l.c0,.04)})):[];
    F.tops=F.L.filter(l=>l.bg||l.bd).map(l=>({l,r:rect(l,l.c0,l.bp??.04)})); // 有底色或外框的文字：蓋在同一層的線上面
    { let b=[1e9,1e9,-1e9,-1e9]; const inc=(x,y)=>{b=[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)];};
      F.P.forEach(p=>p.ghost||p.pts.forEach(q=>inc(...cm(F,q)))); F.L.forEach(l=>{const r=rect(l,l.c0);inc(r[0],r[1]);inc(r[2],r[3]);}); if(b[0]>b[2])b=[0,0,1,1]; F.tight=[b[0]-.25,b[1]-.25,b[2]+.25,b[3]+.25]; const T=F.tight,B=F.box; F.box=B?[Math.min(B[0],T[0]),Math.min(B[1],T[1]),Math.max(B[2],T[2]),Math.max(B[3],T[3])]:T; }
    return F;
  }

  /* 斜線：間隔固定，畫面和 TikZ 用同一組線（單位公分） */
  const HD=.2;
  function hatch(F,p){ const q=p.pts.map(v=>cm(F,v)),X=q.map(v=>v[0]),Y=q.map(v=>v[1]),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),w=x1-x0,r=[];
    const up=()=>({x0,x1,y0:0,y1:w,k0:Math.floor((y0-w)/HD),k1:Math.ceil(y1/HD)}), dn=()=>({x0,x1,y0:0,y1:-w,k0:Math.floor(y0/HD),k1:Math.ceil((y1+w)/HD)});
    if(p.s.f==='h'||p.s.f==='x')r.push(up()); if(p.s.f==='g'||p.s.f==='x')r.push(dn()); return r; }
  // 文字後面的底色和外框：bg 是 true（白）或顏色，bd 是外框的顏色
  const topC=(l,bw)=>({f:l.bg?(l.bg===true?'#ffffff':bw&&l.bg!=='#ffffff'?'#dbdbdb':hex(l.bg)):null,d:l.bd?(l.bd===true?'k':l.bd):null});
  /* ---------- 輸出 TikZ ---------- */
  function tikz(F,S,bw) {
    const n=v=>{const s=(Math.round(v*1000)/1000).toString();return s==='-0'?'0':s;}, solid=!!F.vecs, sg=v=>String(+v.toPrecision(6));
    const col=c=>bw?(c==='y'?'black!60':'black'):texCol(c), cset=c=>c[0]==='{'?'color='+c:c;
    const o=[]; const co=p=>{ if(F.cmOnly){const q=F.proj(p.m);return '('+n(q[0]+p.ox)+'cm,'+n(q[1]+p.oy)+'cm)';} const base=p.n?p.n:p.m.map(n).join(','); const a=[];if(p.ox)a.push('xshift='+n(p.ox)+'cm');if(p.oy)a.push('yshift='+n(p.oy)+'cm'); return '('+(a.length?'['+a.join(',')+']':'')+base+')'; };
    const sty=(p)=>{const s=p.s;const a=[];const c=p.light?(bw||s.c==='y'?'gray!30':COL[s.c]?COL[s.c][2]+'!35':texCol(mix(s.c,'#ffffff',.65))):col(s.c);if(c!=='black')a.push(cset(c));a.push(WD[s.w][2]);if(s.d!=='s')a.push(DS[s.d][2]);if(p.round)a.push('line join=round','line cap=round');
      if(p.tip&&p.tip!=='none'){const t='{'+TIP[p.tip][1](tipSize(s.w))+'}',e=p.tipE===undefined?true:p.tipE,b=p.tipS===undefined?p.both:p.tipS;if(e||b)a.unshift((b?(e?t.replace(/^\{/,'{'):t):'')+'-'+(e?t:''));}
      return a.join(', ');};
    const opt=['every node/.style={inner sep=0pt, font=\\fontsize{'+S.fs+'}{'+Math.round(S.fs*1.2)+'}\\selectfont}'];
    if(solid)['x','y','z'].forEach((k,i)=>opt.unshift(k+'={('+F.vecs[i].map(v=>n(v)+'cm').join(',')+')}')); else opt.unshift('x='+sg(F.unit[0])+'cm','y='+sg(F.unit[1])+'cm');
    o.push('\\begin{tikzpicture}['+opt.join(', ')+']');
    if(solid)for(const k of F.used)o.push('  \\coordinate ('+k+') at ('+F.names[k].map(n).join(',')+');');
    const done=new Set(); let padded=!(F.pads||[]).length;
    const wh=({l,r})=>{const x=(r[2]-r[0])/2,y=(r[3]-r[1])/2,q=(a,b)=>co({...l.at0,ox:l.at0.ox+l.off[0]+a,oy:l.at0.oy+l.off[1]+b});const B=[q(-x,-y),q(x,-y),q(x,y),q(-x,y)].join(' -- ')+' -- cycle;',g=topC(l,bw); if(g.f)o.push('  \\fill['+(g.f==='#ffffff'?'white':cset(bw?'black!14':texCol(g.f)))+'] '+B); if(g.d)o.push('  \\draw['+(col(g.d)==='black'?'':cset(col(g.d))+', ')+'thin] '+B);}, pads=()=>{padded=true;F.pads.forEach(({l,r})=>wh({l:{...l,bg:true,bd:null},r}));}, T=(F.tops||[]).slice(), tops=k=>{for(let i=0;i<T.length;i++)if((T[i].l.lay||0)<k)wh(T.splice(i--,1)[0]);};
    F.P.forEach(p=>{ tops(p.lay||0); if(!padded&&!p.area&&!p.light&&!p.back&&(p.lay||0)>=F.padLay)pads(); if(p.ghost)return;
      if(p.area){ const thin=l=>{const k=l.length>40?Math.max(1,Math.floor(l.length/120)):1;return l.filter((q,i)=>i%k===0||i===l.length-1);};
        const path=p.loops.map(l=>thin(l).map(co).join(' -- ')+' -- cycle').join(' '), c=p.s.c, eo=p.loops.length>1;
        const lightC=bw?'black!14':COL[c]?(c==='k'?'black!14':(c==='y'?'black!50!white!22':COL[c][2]+'!22')):texCol(mix(c,'#ffffff',.78));
        if(p.s.f==='l'){o.push('  \\fill['+(eo?'even odd rule, ':'')+cset(lightC)+'] '+path+';');return;}
        if(p.s.f==='s'){o.push('  \\fill['+(eo?'even odd rule, ':'')+cset(bw&&c!=='#ffffff'?'black!40':texCol(c))+'] '+path+';');return;}
        const H=hatch(F,p); o.push('  \\begin{scope}'+(eo?'[even odd rule]':''),'    \\clip '+path+';');
        for(const g of H)o.push('    \\foreach \\i in {'+g.k0+',...,'+g.k1+'} \\draw['+(col(c)==='black'?'':cset(col(c))+', ')+'very thin] ({'+n(g.x0)+'cm},{('+n(g.y0)+'+\\i*'+HD+')*1cm}) -- ({'+n(g.x1)+'cm},{('+n(g.y1)+'+\\i*'+HD+')*1cm});');
        o.push('  \\end{scope}'); return; }
      if(p.ell){ const e=p.ell,u=F.unit||[1,1],rx=n(e.rx*u[0]),ry=n(e.ry*u[1]),R=rx===ry?'radius='+rx+'cm':'x radius='+rx+'cm,y radius='+ry+'cm';
        o.push('  \\draw['+sty(p)+'] '+(e.full?co(e.c)+' circle['+R+']':co(p.pts[0])+' arc[start angle='+n(e.a0)+',end angle='+n(e.a1)+','+R+']')+';'); return; }
      if(p.fam&&!F.cmOnly){ if(done.has(p.fam))return; done.add(p.fam); const g=F.P.filter(q=>q.fam===p.fam), i=p.fam.endsWith('x')?0:1; const vs=g.map(q=>n(q.pts[0].m[i])).join(',');
        const c=q=>{const m=q.m.map(n);m[i]='\\t';return co({...q,m:[0,0]}).replace('0,0',m.join(','));};
        o.push('  \\foreach \\t in {'+vs+'} \\draw['+sty(p)+'] '+c(p.pts[0])+' -- '+c(p.pts[1])+';'); return; }
      if(p.dot){ o.push('  \\filldraw['+(bw?'black':cset(texCol(p.s.c)))+', '+(p.open?'fill=white, ':'')+WD[p.s.w][2]+'] '+co(p.pts[0])+' circle[radius=2pt];'); return; }
      if(p.plot&&!F.cmOnly)o.push('  \\draw['+sty(p)+'] plot[domain='+n(p.dom[0])+':'+n(p.dom[1])+', samples=120] (\\x,{'+p.plot.replace(/^\((.*)\)$/,(m,a)=>{let d=0;for(const c of a){if(c==='(')d++;if(c===')'&&--d<0)return m;}return a;})+'});');
      else if(p.pts.length>30){const k=Math.max(1,Math.floor(p.pts.length/150));o.push('  \\draw['+sty(p)+'] plot coordinates {'+p.pts.filter((q,i)=>i%k===0||i===p.pts.length-1).map(co).join(' ')+'};');}
      else o.push('  \\draw['+sty(p)+'] '+p.pts.map(co).join(' -- ')+(p.closed?' -- cycle':'')+';');
    });
    tops(1e9);
    const nd=(l,at,t)=>{const off=l.off, m={...l.at0,ox:l.at0.ox+(l.num==='y'?off[0]+l.w/2:off[0]),oy:l.at0.oy+off[1]};const c=col(l.c); const a=[];if(l.num==='y')a.push('anchor=east');if(c!=='black')a.push('text='+c);
      return '\\node'+(a.length?'['+a.join(', ')+']':'')+' at '+(at?at(m):co(m))+' {$'+(t||l.tex)+'$};';};
    if(!F.cmOnly)for(const k of ['x','y']){ const by={}; F.L.filter(l=>l.num===k&&!l.pinned&&!l.moved).forEach(l=>{const key=n(l.off[1]);(by[key]=by[key]||[]).push(l);});
      for(const g of Object.values(by)){ const simple=g.every(l=>l.tex===n(l.at0.m[k==='x'?0:1])), i=k==='x'?0:1;
        o.push('  \\foreach \\t'+(simple?'':'/\\s')+' in {'+g.map(l=>n(l.at0.m[i])+(simple?'':'/'+(/[,\/]/.test(l.tex)?'{'+l.tex+'}':l.tex))).join(',')+'} '+nd(g[0],m=>{const q=m.m.map(n);q[i]='\\t';return co({...m,m:[0,0]}).replace('0,0',q.join(','));},simple?'\\t':'\\s')); } }
    F.L.filter(l=>!l.num||F.cmOnly||l.pinned||l.moved).forEach(l=>o.push('  '+nd(l)));
    o.push('\\end{tikzpicture}'); return o.join('\n');
  }
  return {KIND,topC,okCol,at2,ev,isC,is,N,pgf,hasFracPow,resetPeak:()=>{peak=0;},peak:()=>peak,frac,niceTex,rule,POS,mult,hatch,HD,texCol,at:ev,hex,mix,parse,value,simp,tex,plain,nice,textTex,SYM,noteRef,build,layout,tikz,cm,COL,WD,DS,TIP,tipSize,PT};
})();
if(typeof module!=='undefined'){module.exports=Fig;globalThis.Fig=Fig;}
