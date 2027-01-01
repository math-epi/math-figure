/*! 數學圖形工具 math-figure
 * mathedu.tw @math.epi 提供　© 2026 math.epi　版權所有
 * 使用規則：可內嵌到任何網頁程式使用，但必須標示來源「mathedu.tw @math.epi 提供」（工具畫面右上方會固定顯示，請勿移除）；
 * 不得營利或商業使用，不得複製後當作自己的作品。程式碼裡標有「© math.epi」的註解請保留。
 * 第三方：KaTeX（MIT）執行時由 CDN 載入，授權聲明見 THIRD-PARTY.md。
 */
/* 各種圖：把老師填的條件變成圖元。每個函式拿到 h（共用工具）和 S（條件），回傳投影方式。
   座標都用數學單位，proj 換成公分；ox、oy 是再往旁邊挪幾公分。 */
{
const {KIND,rule,POS,mult,parse,simp,tex,ev,at2,isC,N,pgf,hasFracPow,nice,niceTex,textTex,tipSize,PT,value}=Fig;
const D=Math.PI/180, near=(a,b)=>Math.abs(a-b)<1e-7;
const words=s=>String(s||'').split(/[,，、;；\n]+/).map(t=>t.trim()).filter(Boolean);
const names=s=>String(s||'').match(/[A-Za-z]'?/g)||[];

/* ===== 坐標軸：數線、函數、圓錐曲線、向量、統計圖共用 ===== */
function axes(h,ax,o={}) {
  const S=h.S, {rd,add,pt,lab,errs,notes}=h, line=!!o.line, P0=o.path||'ax';
  let x0=rd(P0+'.x0',ax.x0).v,x1=rd(P0+'.x1',ax.x1).v,y0=0,y1=0; if(x1<=x0){errs[P0+'.x1']='要比左邊大';x1=x0+1;}
  const dx=rd(P0+'.dx',ax.dx,POS), dy=line?dx:rd(P0+'.dy',ax.dy,POS);
  if(!line){y0=rd(P0+'.y0',ax.y0).v;y1=rd(P0+'.y1',ax.y1).v;if(y1<=y0){errs[P0+'.y1']='要比下面大';y1=y0+1;}}
  const ux=S.size/(x1-x0), uy=line?1:o.hcm?o.hcm/(y1-y0):ux*(rd(P0+'.ratio',ax.ratio,rule(v=>v>=.02&&v<=50,'請填 0.02 到 50')).v), unit=[ux,uy];
  const proj=m=>[m[0]*ux,m[1]*uy], piX=/pi|π/.test(ax.dx), piY=/pi|π/.test(ax.dy||'');
  const cx=o.cx!==undefined?o.cx:Math.min(Math.max(0,x0),x1), cy=line?0:Math.min(Math.max(0,y0),y1);
  if((x1-x0)/dx.v>80)notes.push('橫軸間隔太小，先不畫刻度'); if(!line&&(y1-y0)/dy.v>80)notes.push('縱軸間隔太小，先不畫刻度');
  const tip=ax.arrow, aw=h.st('axis',{w:ax.w}).w, tl=tip==='none'?0:tipSize(aw).L*PT/ux, tlY=tip==='none'?0:tipSize(aw).L*PT/uy;
  const inX=v=>v<x1-tl*1.1&&v>x0+(ax.both?tl*1.1:-1e-9), inY=v=>v<y1-tlY*1.1&&v>y0+(ax.both?tlY*1.1:-1e-9);
  const gx=o.noX?[]:mult(x0,x1,dx.v), gy=line?[]:mult(y0,y1,dy.v);
  if(!line&&ax.grid){ gx.forEach(v=>add('grid',[pt([v,y0]),pt([v,y1])],{c:'y',w:0},{fam:'gx',light:1})); gy.forEach(v=>add('grid',[pt([x0,v]),pt([x1,v])],{c:'y',w:0},{fam:'gy',light:1})); }
  const tx=gx.filter(inX), ty=gy.filter(inY), T=.1;
  if(ax.ticks){ tx.forEach(v=>(line||Math.abs(v-cx)>1e-9)&&add('axis',[pt([v,cy],0,T),pt([v,cy],0,-T)],{w:1},{fam:'tx',tick:1})); ty.forEach(v=>Math.abs(v-cy)>1e-9&&add('axis',[pt([cx,v],-T,0),pt([cx,v],T,0)],{w:1},{fam:'ty',tick:1})); }
  add('axis',[pt([x0,cy]),pt([x1,cy])],{w:ax.w},{tip,both:ax.both}); if(!line)add('axis',[pt([cx,y0]),pt([cx,y1])],{w:ax.w},{tip,both:ax.both});
  const nx=[],ny=[],want=(A,v,t,keep)=>{const q=A.find(q=>near(q.v,v));if(q){q.keep=q.keep||keep;return;}A.push({v,tex:t,keep});};
  const A={x0,x1,y0,y1,cx,cy,ux,uy,unit,proj,tl,line,dx:dx.v,dy:dy.v,piX,piY,wantX:(v,t,k)=>v>=x0-1e-9&&v<=x1+1e-9&&want(nx,v,t,k),wantY:(v,t,k)=>v>=y0-1e-9&&v<=y1+1e-9&&want(ny,v,t,k)};
  const list=(s,p)=>String(s||'').split(/[,，、\s]+/).filter(Boolean).map(q=>{try{return value(q);}catch(e){errs[p]='有一個數字看不懂';}}).filter(Boolean);
  const skip0=v=>!line&&!o.zero&&Math.abs(v)<1e-9;
  if(ax.nums==='some'){list(ax.nx,P0+'.nx').forEach(q=>A.wantX(q.v,q.tex,1));if(!line)list(ax.ny,P0+'.ny').forEach(q=>A.wantY(q.v,q.tex,1));}
  if(ax.nums==='all'){tx.forEach(v=>skip0(v)||A.wantX(v,niceTex(v,piX)));ty.forEach(v=>skip0(v)||A.wantY(v,niceTex(v,piY)));}
  A.finish=()=>{ const side=ax.npos==='side';
    lab('nx',{tex:textTex(ax.lx),at:[pt([x1,cy])],dirs:side?['s','n']:['e','s'],gap:side?.16:.12,first:1});
    if(!line){lab('ny',{tex:textTex(ax.ly),at:[pt([cx,y1])],dirs:side?['w','e']:['n','w'],gap:side?.16:.12,first:1});
      if(ax.O!=='none'&&!o.zero&&x0<=0&&x1>=0&&y0<=0&&y1>=0)lab('O',{tex:ax.O==='0'?'0':'O',at:[pt([0,0])],dirs:ax.Opos==='sw'?['sw','se','nw','ne']:[ax.Opos],gap:.09,first:1,stay:1});}
    if(h.off('nums'))return; const c=h.st('nums').c;
    const put=(arr,y)=>arr.sort((p,q)=>p.v-q.v).forEach(q=>h.L.push({id:(y?'ty':'tx')+q.v.toFixed(5),fix:1,keep:q.keep,num:y?'y':'x',tex:q.tex,at:[y?pt([cx,q.v]):pt([q.v,cy])],c})); put(nx,0);put(ny,1); };
  return A;
}
const co=(x,y)=>'('+niceTex(x)+','+niceTex(y)+')';

/* ===== 數線：不等式解集 ===== */
/* 範圍的聯集、交集。一段是 {a,ao,b,bo,at,bt}：端點的值、空心與否、寫法；沒有端點用 ±Infinity */
const EPS=1e-9, joinS=L=>{ const r=[]; L.slice().sort((p,q)=>p.a-q.a||p.ao-q.ao).forEach(q=>{const p=r[r.length-1]; if(!p||q.a>p.b+EPS||Math.abs(q.a-p.b)<=EPS&&q.ao&&p.bo){r.push({...q});return;} if(q.b>p.b+EPS){p.b=q.b;p.bo=q.bo;p.bt=q.bt;}else if(Math.abs(q.b-p.b)<=EPS)p.bo=p.bo&&q.bo;}); return r; };
const meetS=(P,Q)=>joinS(P.flatMap(p=>Q.map(q=>{ const lo=Math.abs(p.a-q.a)<=EPS||p.a===q.a?{...p,ao:p.ao||q.ao}:p.a>q.a?p:q, hi=Math.abs(p.b-q.b)<=EPS||p.b===q.b?{...p,bo:p.bo||q.bo}:p.b<q.b?p:q; return {a:lo.a,ao:lo.ao,at:lo.at,b:hi.b,bo:hi.bo,bt:hi.bt}; }).filter(r=>r.b>r.a+EPS||Math.abs(r.b-r.a)<=EPS&&!r.ao&&!r.bo)));
const setTex=(L,x)=>L.map(r=>Math.abs(r.b-r.a)<=EPS?x+'='+r.at.tex:!r.at&&!r.bt?'\\text{所有實數}':(r.at&&r.bt?r.at.tex+(r.ao?'<':'\\le ')+x+(r.bo?'<':'\\le ')+r.bt.tex:r.at?x+(r.ao?'>':'\\ge ')+r.at.tex:x+(r.bo?'<':'\\le ')+r.bt.tex)).join('\\ \\text{或}\\ ');
const setTxt=(L,x)=>L.map(r=>{const v=q=>q.s.trim().replace(/-/g,'−');return Math.abs(r.b-r.a)<=EPS?x+' = '+v(r.at):!r.at&&!r.bt?'所有實數':r.at&&r.bt?v(r.at)+(r.ao?' < ':' ≤ ')+x+(r.bo?' < ':' ≤ ')+v(r.bt):r.at?x+(r.ao?' > ':' ≥ ')+v(r.at):x+(r.bo?' < ':' ≤ ')+v(r.bt);}).join(' 或 ');
/* 幾個不等式各畫一層，再標出交集。S.segs 每一段的 j 是第幾個不等式，沒有 j 就是第 0 個 */
function layers(h,S,A,J){ const {rd,add,dot,pt,lab,errs,st}=h, {x0,x1,tl}=A, M={eqs:false,shade:true,bold:true,ans:false,...S.meet}, fr=S.segs.some(g=>/\//.test(g.a+g.b)), gap=M.eqs?(fr?1.2:.8):.45, CC=['b','g','o','p','n','k'], x=textTex(S.ax.lx)||'x', L0=x0+(S.ax.both?tl:0), R0=x1-tl*1.3; let ok=true, far=0; const sets=[], tp=M.eqs?(fr?1.02:.6):.16, top=.45+gap*(J.length-1);
  const draw=(id,L,y,c,hd)=>L.forEach(r=>{ const one=Math.abs(r.b-r.a)<=EPS, IN=v=>v>=x0&&v<=x1, a=Math.max(isFinite(r.a)?r.a:L0,x0), b=Math.min(isFinite(r.b)?r.b:R0,x1);
    if(!one&&b>a)add(id,[pt([a,0],0,y),pt([b,0],0,y)],{c,w:3},{tip:'stealth',tipS:!isFinite(r.a),tipE:!isFinite(r.b)});
    if(IN(r.a))dot(id,pt([r.a,0],0,y),r.ao,{c,w:2},hd&&r.i!==undefined?{h:'a'+r.i}:{}); if(IN(r.b)&&!one)dot(id,pt([r.b,0],0,y),r.bo,{c,w:2},hd&&r.i!==undefined?{h:'b'+r.i}:{}); });
  const rows=J.map((j,k)=>{ const y=.45+gap*k, L=[]; S.segs.forEach((g,i)=>{ if((g.j||0)!==j)return; const q=['a','b'].map(e=>g[e].trim()===''?null:{...rd('segs.'+i+'.'+e,g[e]),s:g[e]}), [p,r]=q;
      if(errs['segs.'+i+'.a']||errs['segs.'+i+'.b'])ok=false; if(p&&r&&p.v>r.v){errs['segs.'+i+'.b']='右邊要比左邊大';ok=false;return;} if(p&&r&&p.v===r.v&&(g.ao||g.bo)){errs['segs.'+i+'.b']='兩端相同時要都包含';ok=false;return;}
      q.forEach(e=>{if(!e)return;if(e.v<x0||e.v>x1)far=1;else{if(S.drop)add('drop',[pt([e.v,0]),pt([e.v,0],0,y)],{c:'y',w:1,d:'d'});if(S.ends)A.wantX(e.v,e.tex,1);}});
      L.push({a:p?p.v:-Infinity,ao:p?g.ao:true,at:p,b:r?r.v:Infinity,bo:r?g.bo:true,bt:r,i}); }); sets.push(joinS(L)); return {j,y,L}; });
  if(far)h.notes.push('有端點超出數線範圍，請到「數線樣式」加大範圍');
  const I=ok?sets.reduce(meetS):[], vis=I.filter(r=>r.b>=x0&&r.a<=x1), cl=r=>[Math.max(isFinite(r.a)?r.a:L0,x0),Math.min(isFinite(r.b)?r.b:R0,x1)];
  if(M.shade)vis.forEach(r=>{const [a,b]=cl(r);if(b>a)h.area('msh',[[pt([a,0]),pt([b,0]),pt([b,0],0,top+tp),pt([a,0],0,top+tp)]],{c:'r',f:'l'});});
  rows.forEach(({j,y,L})=>{ const id='sg'+j,c=CC[j%6]; draw(id,L,y,c,1); if(M.eqs&&L.length){const w=L.map(cl).sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]))[0];lab(id+'l',{tex:setTex(L,x),at:[pt([(w[0]+w[1])/2,0],0,y)],dirs:['n'],gap:.1,c:st(id,{c}).c});} });
  if(M.bold)draw('meet',vis,0,'r');
  if(ok&&!h.off('meet')){ if(I.length)h.info='交集：'+setTxt(I,S.ax.lx.trim()&&!S.ax.lx.includes('\\')?S.ax.lx.trim():'x'); else h.notes.push('這幾個不等式沒有交集。');
    if(M.ans){const w=vis.length?cl(vis[0]):[x0,x1];lab('meetl',{tex:I.length?setTex(I,x):'\\text{沒有交集}',at:[pt([vis.length>1?(x0+x1)/2:(w[0]+w[1])/2,0],0,top+tp)],dirs:['n'],gap:.1,late:1,c:st('meet',{c:'r'}).c});} } }
KIND.line=(h,S)=>{ const A=axes(h,S.ax,{line:1}), {rd,add,dot,pt,errs}=h, {x0,x1,tl}=A, H=S.high?.4:0;
  const J=[...new Set(S.segs.map(g=>g.j||0))]; if(J.length>1){layers(h,S,A,J);A.finish();return A;}
  S.segs.forEach((g,i)=>{ const a0=g.a.trim()===''?null:rd('segs.'+i+'.a',g.a), b0=g.b.trim()===''?null:rd('segs.'+i+'.b',g.b);
    if(a0&&b0&&a0.v>b0.v){errs['segs.'+i+'.b']='右邊要比左邊大';return;}
    [a0,b0].forEach(q=>{if(q&&(q.v<x0||q.v>x1))h.notes.push('有端點超出數線範圍，請到「數線樣式」加大範圍');});
    const a=Math.max(a0?a0.v:x0+(S.ax.both?tl:0),x0),b=Math.min(b0?b0.v:x1-tl*1.3,x1), one=a0&&b0&&a0.v===b0.v, IN=q=>q&&q.v>=x0&&q.v<=x1;
    if(one&&(g.ao||g.bo)){errs['segs.'+i+'.b']='兩端相同時要都包含';return;}
    if(S.drop&&H)[a0,b0].forEach((q,k)=>{if(IN(q)&&!(one&&k))add('drop',[pt([q.v,0]),pt([q.v,0],0,H)],{c:'y',w:1,d:'d'});});
    if(!one&&b>a)add('seg',[pt([a,0],0,H),pt([b,0],0,H)],{c:'r',w:3},{tip:S.inf?'stealth':'none',tipS:!a0,tipE:!b0});
    if(IN(a0))dot('seg',pt([a0.v,0],0,H),g.ao,{c:'r',w:2},{h:'a'+i}); if(IN(b0)&&!one)dot('seg',pt([b0.v,0],0,H),g.bo,{c:'r',w:2},{h:'b'+i});
    if(S.ends)[a0,b0].forEach(q=>IN(q)&&A.wantX(q.v,q.tex,1)); });
  A.finish(); return A; };

/* ===== 數線：點、距離、分點 ===== */
KIND.dist=(h,S)=>{ const A=axes(h,S.ax,{line:1}), {rd,add,dot,pt,lab,errs}=h, V={};
  S.pts.forEach((q,i)=>{const v=rd('pts.'+i+'.v',q.v),n=q.n.trim()||'P'+i;V[n]=v.v;});
  if(S.ratio){const a=V[S.ra],b=V[S.rb],m=rd('m',S.m,POS),n=rd('n',S.n,POS);if(a===undefined||b===undefined)errs.ra='找不到這兩個點';else V[S.rp.trim()||'P']=(n.v*a+m.v*b)/(m.v+n.v);}
  Object.entries(V).forEach(([n,v],i)=>{ if(v<A.x0||v>A.x1){h.notes.push('有點超出數線範圍');return;} dot('p:'+n,pt([v,0]),false,{c:'r',w:2},i<S.pts.length?{h:'q'+i}:{}); if(S.vals)A.wantX(v,niceTex(v),1); lab('n:'+n,{tex:textTex(n),at:[pt([v,0])],dirs:['n'],gap:.14,first:1}); });
  const wd=w=>{const [p,q]=names(w);return Math.abs(V[p]-V[q])||0;}; const step=words(S.spans).some(w=>/frac/.test(niceTex(wd(w))))?.92:.62; words(S.spans).sort((p,q)=>wd(p)-wd(q)).forEach((w,i)=>{ const [p,q]=names(w); if(V[p]===undefined||V[q]===undefined){errs.spans='找不到 '+w;return;} const a=Math.min(V[p],V[q]),b=Math.max(V[p],V[q]),H=.85+i*step, id='s'+i;
    add(id,[pt([a,0],0,H),pt([b,0],0,H)],{c:'b',w:2},{tip:'stealth',both:true}); [a,b].forEach(v=>add('drop',[pt([v,0],0,.52),pt([v,0],0,H+.1)],{c:'y',w:1,d:'d'}));
    lab('l'+id,{tex:niceTex(b-a),at:[pt([(a+b)/2,0],0,H)],dirs:['n'],gap:.09,c:h.st(id,{c:'b'}).c}); });
  A.finish(); return A; };

/* ===== 曲線取樣：裁到範圍、在斷點斷開 ===== */
function sample(f,D0,D1,y0,y1) { const NN=600,runs=[],inr=y=>isFinite(y)&&y>=y0-1e-9&&y<=y1+1e-9; let run=null,prev=null;
  const cut=(a,b,inA)=>{let p=a,q=b;for(let k=0;k<40;k++){const m=(p+q)/2;if(inr(f(m))===inA)p=m;else q=m;}return inA?p:q;};
  if(D1>D0)for(let i=0;i<=NN;i++){ const x=D0+(D1-D0)*i/NN,y=f(x),ok=inr(y);
    if(ok){ if(!run){run=[];runs.push(run);if(prev!==null){const c=cut(prev,x,false);run.push([c,f(c)]);}} else if(Math.abs(y-run[run.length-1][1])>(y1-y0)*.6&&Math.abs(f((x+prev)/2))>1e3){run=[];runs.push(run);} run.push([x,y]); }
    else if(run){const c=cut(prev,x,true);run.push([c,f(c)]);run=null;} prev=x; }
  return runs.filter(r=>r.length>1); }
const wrapY=(r,ylab)=>r;
function curve(h,A,id,ast,a,b,d) { const f=x=>ev(ast,x), R=sample(f,a,b,A.y0,A.y1), fr=hasFracPow(ast);
  R.forEach(r=>{Fig.resetPeak();r.forEach(p=>f(p[0]));const big=Fig.peak()>8000||fr;h.add(id,r.map(p=>h.pt(p)),d,{plot:big?null:pgf(simp(ast)),dom:[r[0][0],r[r.length-1][0]]});}); return R; }
function curveLab(h,id,R,t,c,xtra=[]) { if(!R.length)return; const an=[],L=R[R.length-1],F=R[0]; for(const u of [.985,.9,.8,.65])an.push(h.pt(L[Math.floor((L.length-1)*u)])); for(const u of [.015,.1,.2,.35])an.push(h.pt(F[Math.floor((F.length-1)*u)]));
  h.lab(id,{tex:t,at:an,dirs:['e','ne','nw','w','se','sw','n','s'],c,gap:.12,late:1}); }
const slope=(f,X)=>{const e=1e-4,dl=(f(X)-f(X-e))/e,dr=(f(X+e)-f(X))/e,sl=(8*(f(X+e)-f(X-e))-(f(X+2*e)-f(X-2*e)))/(12*e);return isFinite(sl)&&Math.abs(dl-dr)<.05*(1+Math.abs(sl))?+sl.toFixed(8):null;};
const roots=(g,a,b)=>{const r=[],n=800;let p=a,gp=g(a);for(let i=1;i<=n;i++){const x=a+(b-a)*i/n,gx=g(x);if(gx===0){r.push(x);}else if(isFinite(gp)&&isFinite(gx)&&gp*gx<0){let u=p,v=x;for(let k=0;k<60;k++){const m=(u+v)/2;if(g(m)*gp>0)u=m;else v=m;}const m=(u+v)/2;if(Math.abs(g(m))<1e-6*(1+Math.abs(gp)))r.push(m);}p=x;gp=gx;}return r.filter((v,i)=>!i||v-r[i-1]>1e-6);};

/* ===== 函數圖形 ===== */
KIND.func=(h,S)=>{ const A=axes(h,S.ax), {rd,add,dot,pt,lab,st,errs,notes}=h, {x0,x1,y0,y1,cx,cy}=A;
  const asts=[]; let ids=[];
  const get=(s,p)=>{try{const a=parse(s);h['ok'+p]=a;KIND.func[p]=a;return a;}catch(e){errs[p]=e.message;return KIND.func[p]||parse('x');}};
  const inr=y=>isFinite(y)&&y>=y0-1e-9&&y<=y1+1e-9;
  if(S.ft==='piece'){ const ends=[], rows=[]; let all=[];
    S.pieces.forEach((q,i)=>{ const ast=get(q.e,'pieces.'+i+'.e'), a=q.a.trim()?rd('pieces.'+i+'.a',q.a):null, b=q.b.trim()?rd('pieces.'+i+'.b',q.b):null;
      if(a&&b&&a.v>=b.v){errs['pieces.'+i+'.b']='右邊要比左邊大';return;}
      all=all.concat(curve(h,A,'curve',ast,Math.max(x0,a?a.v:x0),Math.min(x1,b?b.v:x1),{c:'b',w:3}));
      if(a)ends.push([a.v,ev(ast,a.v),q.ao]); if(b)ends.push([b.v,ev(ast,b.v),q.bo]);
      const X='x',l=a?a.tex+(q.ao?'<':'\\le '):'',r=b?(q.bo?'<':'\\le ')+b.tex:''; rows.push(tex(simp(ast))+',&'+(a&&!b?X+(q.ao?'>':'\\ge ')+a.tex:l+X+r)); });
    ends.forEach((e,i)=>{ const same=ends.filter((q,j)=>j!==i&&near(q[0],e[0])&&Math.abs(q[1]-e[1])<1e-6); if(same.some(q=>!q[2])&&e[2])return; if(!e[2]&&same.length&&!S.join)return; if(e[2]&&same.length&&ends.indexOf(same[0])<i)return; if(e[0]>=x0&&e[0]<=x1&&inr(e[1]))dot('ends',pt([e[0],e[1]]),e[2],{c:st('curve',{c:'b'}).c,w:2}); });
    if(S.label)curveLab(h,'cl',all,'y=\\begin{cases}'+rows.join('\\\\')+'\\end{cases}',st('curve',{c:'b'}).c);
    asts.push({f:x=>{const q=S.pieces.findIndex(q=>{try{const a=q.a.trim()?value(q.a).v:-1/0,b=q.b.trim()?value(q.b).v:1/0;return(x>a||x===a&&!q.ao)&&(x<b||x===b&&!q.bo);}catch(e){return false;}});return q<0?NaN:ev(KIND.func['pieces.'+q+'.e'],x);},id:'curve',c:'b'});
  } else { const ast=get(S.expr,'expr'); let a=x0,b=x1; if(S.d0.trim())a=Math.max(x0,rd('d0',S.d0).v); if(S.d1.trim())b=Math.min(x1,rd('d1',S.d1).v);
    const R=curve(h,A,'curve',ast,a,b,{c:'b',w:3}); if(!R.length&&!errs.expr)notes.push('曲線不在目前的範圍內，請到「坐標軸」調整範圍');
    if(S.label)curveLab(h,'cl',R,'y='+tex(simp(ast)),st('curve',{c:'b'}).c); asts.push({f:x=>ev(ast,x),ast,id:'curve',c:'b'}); }
  /* 其他曲線 */
  const CC=['g','o','p'];
  S.more.forEach((q,i)=>{ if(!q.e.trim())return; const id='c'+(i+2), ast=get(q.e,'more.'+i+'.e'); const R=curve(h,A,id,ast,x0,x1,{c:CC[i],w:3}); if(q.l)curveLab(h,id+'l',R,'y='+tex(simp(ast)),st(id,{c:CC[i]}).c); asts.push({f:x=>ev(ast,x),ast,id,c:CC[i]}); });
  const f=asts[0].f, marks=[];
  const mark=(id,X,Y,o={})=>{ if(!inr(Y)||X<x0-1e-9||X>x1+1e-9||marks.some(m=>near(m[0],X)&&Math.abs(m[1]-Y)<1e-6))return; marks.push([X,Y]); dot(id,pt([X,Y]),false,{c:'k',w:2}); if(S.mco)lab(id+'l',{tex:co(+X.toFixed(9),+Y.toFixed(9)),at:[pt([X,Y])],dirs:o.dirs||['ne','nw','se','sw','n','s'],c:st(id,{}).c}); };
  if(S.cross){ let k=0; for(let i=0;i<asts.length;i++)for(let j=i+1;j<asts.length;j++)roots(x=>asts[i].f(x)-asts[j].f(x),x0,x1).slice(0,8).forEach(X=>mark('X'+k++,X,asts[i].f(X))); if(asts.length<2)notes.push('要有兩條曲線才有交點'); }
  if(S.zero)roots(f,x0,x1).slice(0,8).forEach((X,k)=>mark('Z'+k,X,0));
  if(S.ext){ const d=x=>{const e=1e-5;return(f(x+e)-f(x-e))/(2*e);}; const flat=X=>Math.abs(f(X+.02)-f(X))<1e-8||Math.abs(f(X-.02)-f(X))<1e-8, snapX=X=>{for(let q=1;q<=24;q++)if(Math.abs(X*q-Math.round(X*q))<2e-5)return Math.round(X*q)/q;for(let q=1;q<=12;q++)if(Math.abs(X/Math.PI*q-Math.round(X/Math.PI*q))<2e-5)return Math.round(X/Math.PI*q)/q*Math.PI;return X;};
    roots(d,x0,x1).filter(X=>!flat(X)).slice(0,8).forEach((X,k)=>{X=snapX(X);const up=f(X)>=f(X+.01);mark('E'+k,X,f(X),{dirs:up?['n','ne','nw','s']:['s','se','sw','n']});});
    if(S.ft==='abs'||S.ft==='abs2'){try{const c=S.c[S.ft].map(q=>value(q).v);(S.ft==='abs'?[c[1]]:[c[0],c[1]]).forEach((X,k)=>mark('V'+k,X,f(X),{dirs:['s','se','sw','n']}));}catch(e){}} }
  if(S.asy){ const c=(S.c[S.ft]||[]).map(q=>{try{return value(q).v;}catch(e){return 0;}}), v=[],w=[]; if(S.ft==='recip'){v.push(c[1]);w.push(c[2]);}if(S.ft==='exp')w.push(c[2]);if(S.ft==='log')v.push(0);if(S.ft==='tan'){const p=Math.PI/Math.abs(c[1]);for(let k=Math.ceil(x0/p-.5);(k+.5)*p<=x1;k++)v.push((k+.5)*p);}
    v.filter(q=>q>x0&&q<x1&&(!near(q,cx)||S.ft==='recip')).forEach(q=>add('asy',[pt([q,y0]),pt([q,y1])],{c:'y',w:2,d:'d'})); w.filter(q=>q>y0&&q<y1).forEach(q=>add('asy',[pt([x0,q]),pt([x1,q])],{c:'y',w:2,d:'d'})); }
  /* 塗色 */
  if(S.sh.on!=='none'){ const g=S.sh.on==='two'?(asts[1]?asts[1].f:(notes.push('要有第二條曲線才能塗兩線之間'),null)):S.sh.on==='axis'?()=>0:S.sh.on==='up'?()=>y1:()=>y0;
    const Q=g&&['two','axis'].includes(S.sh.on)?roots(x=>f(x)-g(x),x0,x1):[], many=Q.length>1, a=S.sh.a.trim()?Math.max(x0,rd('sh.a',S.sh.a).v):many?Q[0]:x0,b=S.sh.b.trim()?Math.min(x1,rd('sh.b',S.sh.b).v):many?Q[Q.length-1]:x1, cl=v=>Math.max(y0,Math.min(y1,v));
    const rs=S.sh.on==='axis'&&S.sh.rs; if(rs&&b>a){const n=rd('sh.n',S.sh.n,rule(v=>Number.isInteger(v)&&v>0&&v<=60,'請填 1 到 60 的整數')).v,w=(b-a)/n;for(let i=0;i<n;i++){const l=a+w*i,Y=Array.from({length:41},(_,k)=>f(l+w*k/40)).filter(isFinite),y=cl(rs==='l'?f(l):rs==='r'?f(l+w):rs==='m'?f(l+w/2):rs==='lo'?Math.min(...Y):Math.max(...Y));if(!isFinite(y)||Math.abs(y)<1e-9)continue;const q=[[l,0],[l+w,0],[l+w,y],[l,y]].map(p=>pt(p));h.area('sh',[q],{c:'b',f:'l'});add('rie',[...q,q[0]],{c:'b',w:1});}}
    if(g&&b>a){ const cuts=[a,...roots(x=>f(x)-g(x),a,b).filter(x=>x>a+1e-6&&x<b-1e-6),b], loops=[]; for(let i=1;i<cuts.length;i++){const u=[],l=[];const n=80;for(let k=0;k<=n;k++){const x=cuts[i-1]+(cuts[i]-cuts[i-1])*k/n,p=f(x),q=g(x);if(!isFinite(p)||!isFinite(q))continue;if((S.sh.on==='up'&&p>y1)||(S.sh.on==='down'&&p<y0))continue;u.push([x,cl(p)]);l.push([x,cl(q)]);}
        const loop=u.concat(l.reverse()).map(p=>pt(p)); if(loop.length>4&&!rs)h.area('sh',[loop],{c:'b',f:'h'}); }
      if(S.sh.v)[a,b].forEach(x=>{const p=f(x),q=g(x);if(isFinite(p)&&(S.sh.a.trim()||x!==a)&&(S.sh.b.trim()||x!==b))add('shv',[pt([x,cl(p)]),pt([x,cl(q)])],{c:'k',w:2,d:'d'});});
      const z0=v=>Math.abs(v)<1e-9&&S.ax.O!=='none'; if(S.sh.v){if(S.sh.a.trim()&&!z0(a))A.wantX(a,rd('sh.a',S.sh.a).tex,1);if(S.sh.b.trim()&&!z0(b))A.wantX(b,rd('sh.b',S.sh.b).tex,1);} } }
  /* 切線 */
  const t=S.tan;
  if(t.pt||t.line||t.proj){ const q=rd('tan.at',t.at), X=q.v, Y=f(X);
    if(!isFinite(Y))errs['tan.at']='函數在這裡沒有值'; else if(!inr(Y)||X<x0-1e-9||X>x1+1e-9)errs['tan.at']='這個點在畫面範圍外';
    else { const k=slope(f,X); if(t.line&&k===null)errs['tan.at']='這個點沒有切線';
      if(t.proj){ if(Math.abs(X)>1e-9||Math.abs(Y)>1e-9)add('proj',(near(Y,cy)||near(X,cx)?[pt([X,cy]),pt([cx,Y])]:[pt([X,cy]),pt([X,Y]),pt([cx,Y])]),{c:'k',w:2,d:'d'}); if(Math.abs(X)>1e-9)A.wantX(X,q.tex,1); if(Math.abs(Y)>1e-9)A.wantY(Y,niceTex(Y),1); }
      if(t.line&&k!==null){ let a=x0,b=x1; if(Math.abs(k)>1e-9){const u=X+(y0-Y)/k,v=X+(y1-Y)/k;a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v));}
        add('tangent',[a,b].map(x=>pt([x,Y+k*(x-X)])),{c:'r',w:2}); const eq='y='+tex(simp(parse('('+nice(k)+')*x+('+nice(Y-k*X)+')')));
        const nm=textTex(t.name.trim()), full=t.eq?(nm?nm+'\\colon ':'')+eq:nm;
        if(full)lab('tl',{tex:full,at:[.97,.03,.85,.15,.75,.25].map(u=>pt([a+(b-a)*u,Y+k*(a+(b-a)*u-X)])),dirs:['e','se','w','nw','ne','sw','s','n'],c:st('tangent',{c:'r'}).c,gap:.12,late:1}); }
      if(t.pt){ dot('P',pt([X,Y]),false,{c:'k',w:2},{h:'P'}); const full=textTex(t.P)+(t.co?'('+q.tex+','+niceTex(Y)+')':''); if(full)lab('Pl',{tex:full,c:st('P',{}).c,at:[pt([X,Y])],dirs:['nw','ne','se','sw','n','s','w','e']}); } } }
  A.finish(); return A; };

/* ===== 圓錐曲線 ===== */
KIND.conic=(h,S)=>{ const A=axes(h,S.ax), {rd,add,dot,pt,lab,st}=h, {x0,x1,y0,y1}=A, T=S.ct, H=rd('h',S.h), K=rd('k',S.k), c=[H.v,K.v], id='curve', d={c:'b',w:3};
  const IN=p=>p[0]>=x0-1e-9&&p[0]<=x1+1e-9&&p[1]>=y0-1e-9&&p[1]<=y1+1e-9, sq=(v,q)=>q.v===0?v+'^{2}':'('+v+(q.v>0?'-':'+')+tex(simp(parse(nice(Math.abs(q.v)))))+')^{2}';
  const over=(t,d)=>d==='1'?t:'\\frac{'+t+'}{'+d+'}'; const clipR=(g,a,b)=>{const R=[];let r=null;for(let i=0;i<=500;i++){const p=g(a+(b-a)*i/500);if(isFinite(p[0])&&IN(p)){if(!r)R.push(r=[]);r.push(p);}else r=null;}return R.filter(r=>r.length>1);};
  const P=(i,p,n,dirs)=>{if(!IN(p))return;dot(i,pt(p),false,{c:'k',w:2});if(n)lab(i+'l',{tex:n+(S.pco?co(...p):''),at:[pt(p)],dirs:dirs||['s','n','se','sw','ne','nw'],c:st(i).c});};
  const seg=(i,p,q,dd)=>{let t0=0,t1=1;const dx=q[0]-p[0],dy=q[1]-p[1];for(const[a,b]of[[-dx,p[0]-x0],[dx,x1-p[0]],[-dy,p[1]-y0],[dy,y1-p[1]]]){if(Math.abs(a)<1e-12){if(b<0)return;}else{const r=b/a;if(a<0)t0=Math.max(t0,r);else t1=Math.min(t1,r);}}if(t1>t0)add(i,[pt([p[0]+dx*t0,p[1]+dy*t0]),pt([p[0]+dx*t1,p[1]+dy*t1])],dd);};
  let eq='',an=[],runs=[]; const long=1e3;
  if(T==='circle'||T==='ellipse'){ const a=rd('a',S.a,POS),b=T==='circle'?a:rd('b',S.b,POS); const full=IN([c[0]-a.v,c[1]-b.v])&&IN([c[0]+a.v,c[1]+b.v]);
    if(full)h.arc(id,c,a.v,b.v,0,360,d);else{runs=clipR(t=>[c[0]+a.v*Math.cos(t),c[1]+b.v*Math.sin(t)],0,2*Math.PI);runs.forEach(r=>add(id,r.map(p=>pt(p)),d));h.notes.push('圖形超出範圍，請到「坐標軸」加大範圍');}
    an=[45,135,-45,225].map(t=>pt([c[0]+a.v*Math.cos(t*D),c[1]+b.v*Math.sin(t*D)])).filter(p=>IN(p.m));
    const den=v=>{const q=v*v;return niceTex(q);}; eq=T==='circle'?sq('x',H)+'+'+sq('y',K)+'='+den(a.v):over(sq('x',H),den(a.v))+'+'+over(sq('y',K),den(b.v))+'=1';
    if(S.ctr)P('ctr',c,H.v===0&&K.v===0&&!S.pco?'':S.cn,['se','sw','ne']);
    if(T==='circle'){ if(S.foci){add('rad',[pt(c),pt([c[0]+a.v*Math.cos(40*D),c[1]+a.v*Math.sin(40*D)])],{c:'r',w:2});lab('radl',{tex:a.tex,at:[pt([c[0]+a.v*.55*Math.cos(40*D),c[1]+a.v*.55*Math.sin(40*D)])],dirs:['nw','se'],c:st('rad',{c:'r'}).c});} }
    else { const f=Math.sqrt(Math.abs(a.v*a.v-b.v*b.v)), hz=a.v>=b.v; if(S.foci){P('F1',[c[0]+(hz?-f:0),c[1]+(hz?0:-f)],'F_1');P('F2',[c[0]+(hz?f:0),c[1]+(hz?0:f)],'F_2');}
      if(S.ver)[[a.v,0],[-a.v,0],[0,b.v],[0,-b.v]].forEach((q,i)=>P('V'+i,[c[0]+q[0],c[1]+q[1]],S.pco?' ':'',[['e'],['w'],['n','ne'],['s','se']][i].concat('ne','sw'))); if(S.box){seg('axs',[c[0]-a.v,c[1]],[c[0]+a.v,c[1]],{c:'y',w:2,d:'d'});seg('axs',[c[0],c[1]-b.v],[c[0],c[1]+b.v],{c:'y',w:2,d:'d'});} } }
  if(T==='para'){ const p=rd('p',S.p,rule(v=>v!==0,'不能是 0')).v, v=S.dir==='v', g=t=>v?[c[0]+t,c[1]+t*t/(4*p)]:[c[0]+t*t/(4*p),c[1]+t]; const w=v?Math.max(x1-c[0],c[0]-x0):Math.max(y1-c[1],c[1]-y0);
    if(v){const ast=simp(parse(`(x-(${nice(H.v)}))^2/(4*(${nice(p)}))+(${nice(K.v)})`));runs=curve(h,A,id,ast,x0,x1,d);}else{runs=clipR(g,-w,w);runs.forEach(r=>add(id,r.map(q=>pt(q)),d));}
    const four=niceTex(4*p), yk=v?(K.v===0?'y':'(y'+(K.v>0?'-':'+')+niceTex(Math.abs(K.v))+')'):(H.v===0?'x':'(x'+(H.v>0?'-':'+')+niceTex(Math.abs(H.v))+')'); eq=(v?sq('x',H):sq('y',K))+'='+(four==='1'?'':four==='-1'?'-':four)+yk;
    if(S.ver)P('V0',c,'V',v?(p>0?['s','se']:['n','ne']):(p>0?['nw','sw','w']:['ne','se','e'])); if(S.foci)P('F1',v?[c[0],c[1]+p]:[c[0]+p,c[1]],'F',['ne','e','nw','se']);
    if(S.box){v?seg('dir',[-long,c[1]-p],[long,c[1]-p],{c:'g',w:2,d:'d'}):seg('dir',[c[0]-p,-long],[c[0]-p,long],{c:'g',w:2,d:'d'});const q=v?[x1-(x1-x0)*.08,c[1]-p]:[c[0]-p,y1-(y1-y0)*.08];if(IN(q))lab('dirl',{tex:'L\\colon '+(v?'y':'x')+'='+niceTex(v?c[1]-p:c[0]-p),at:[pt(q),pt(v?[x0+(x1-x0)*.1,c[1]-p]:[c[0]-p,y0+(y1-y0)*.1])],dirs:v?['s','n']:['e','w'],c:st('dir',{c:'g'}).c});} }
  if(T==='hyper'){ const a=rd('a',S.a,POS).v,b=rd('b',S.b,POS).v,v=S.dir==='v',f=Math.hypot(a,b); const w=Math.asinh(Math.max(x1-x0,y1-y0)/Math.min(a,b)*2);
    for(const s of [1,-1]){const R=clipR(t=>v?[c[0]+b*Math.sinh(t),c[1]+s*a*Math.cosh(t)]:[c[0]+s*a*Math.cosh(t),c[1]+b*Math.sinh(t)],-w,w);runs.push(...R);R.forEach(r=>add(id,r.map(p=>pt(p)),d));}
    const m=v?a/b:b/a; if(S.box)for(const s of [1,-1])seg('asy',[c[0]-long,c[1]-s*m*long],[c[0]+long,c[1]+s*m*long],{c:'y',w:2,d:'d'});
    const X=over(sq('x',H),niceTex(v?b*b:a*a)),Y=over(sq('y',K),niceTex(v?a*a:b*b)); eq=(v?Y+'-'+X:X+'-'+Y)+'=1'; const U=(q)=>v?[c[0],c[1]+q]:[c[0]+q,c[1]];
    if(S.ver){P('V0',U(-a),S.pco?' ':'',v?['n']:['e','ne','se']);P('V1',U(a),S.pco?' ':'',v?['s']:['w','nw','sw']);} if(S.foci){P('F1',U(-f),'F_1');P('F2',U(f),'F_2');} if(S.ctr)P('ctr',c,H.v===0&&K.v===0&&!S.pco?'':S.cn,['se','sw']); }
  if(S.label){ if(an.length)lab('cl',{tex:eq,at:an,dirs:['ne','nw','se','sw','e','w'],c:st(id,{c:'b'}).c,gap:.14,late:1}); else curveLab(h,'cl',runs,eq,st(id,{c:'b'}).c); }
  A.finish(); return A; };

/* ===== 二元一次不等式的區域 ===== */
KIND.region=(h,S)=>{ const A=axes(h,S.ax), {add,dot,pt,lab,st,errs}=h, {x0,x1,y0,y1}=A; let poly=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]; const CC=['b','r','g','o','p','n'], lines=[];
  S.ineqs.forEach((s,i)=>{ if(!s.trim())return; try{ const m=s.replace(/≤|≦/g,'<=').replace(/≥|≧/g,'>=').replace(/＜/g,'<').replace(/＞/g,'>').split(/(<=|>=|<|>|=)/); if(m.length!==3)throw Error('請照 x+2y<=8 這樣打');
      const l=parse(m[0],1),r=parse(m[2],1),g=(x,y)=>at2(l,x,y)-at2(r,x,y),c=g(0,0),a=g(1,0)-c,b=g(0,1)-c; if(Math.abs(g(2,3)-(2*a+3*b+c))>1e-7||(!a&&!b))throw Error('這裡只能用一次式，例如 x+2y<=8');
      const op=m[1],sgn=op[0]==='>'?-1:1; lines.push({a,b,c,i,op,t:tex(simp(l))+(S.leq?{'<=':'\\le ','>=':'\\ge '}[op]||op:'=')+tex(simp(r))});
      if(op!=='=')poly=clip(poly,p=>sgn*(a*p[0]+b*p[1]+c)); }catch(e){errs['ineqs.'+i]=e.message;} });
  if(poly.length>2)h.area('sh',[poly.map(p=>pt(p))],{c:'y',f:'h'}); else h.notes.push('這些條件在目前範圍內沒有共同區域');
  lines.forEach(L=>{ const e=[]; if(Math.abs(L.b)>1e-9)for(const x of [x0,x1]){const y=-(L.a*x+L.c)/L.b;if(y>=y0-1e-9&&y<=y1+1e-9)e.push([x,y]);} if(Math.abs(L.a)>1e-9)for(const y of [y0,y1]){const x=-(L.b*y+L.c)/L.a;if(x>=x0-1e-9&&x<=x1+1e-9)e.push([x,y]);} const p=e[0],q=e.find(r=>Math.hypot(r[0]-p[0],r[1]-p[1])>1e-6); if(!p||!q)return;
    const id='l'+L.i,c=CC[L.i%6]; const onAx=(near(L.c,0)&&(near(L.a,0)||near(L.b,0))); if(!onAx)add(id,[pt(p),pt(q)],{c,w:2,d:L.op.length>1||L.op==='='?'s':'d'}); if(S.label&&!onAx)lab(id+'l',{tex:L.t,at:[.97,.03,.85,.15,.7].map(u=>pt([p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u])),dirs:['e','ne','se','n','w','nw','sw','s'],c:st(id,{c}).c,gap:.12,late:1}); });
  // 格子點：解裡面 x、y 都是整數的點；沒有等號的邊界不算。整塊區域都在畫面裡時全部畫，才能寫總數；伸到畫面外的，太靠近邊緣（箭頭）的不畫
  let info='',rival=null; if(S.lat&&poly.length>2){ const G=[],u=A.unit||[1,1],X=poly.map(p=>p[0]),Y=poly.map(p=>p[1]),C=lines.filter(L=>L.op!=='='),B=1e6,sg=L=>L.op[0]==='>'?-1:1, all=C.reduce((P,L)=>clip(P,p=>sg(L)*(L.a*p[0]+L.b*p[1]+L.c)),[[-B,-B],[B,-B],[B,B],[-B,B]]), fin=all.every(p=>p.every(v=>Math.abs(v)<B-1)), whole=fin&&all.every(p=>p[0]>x0-1e-7&&p[0]<x1+1e-7&&p[1]>y0-1e-7&&p[1]<y1+1e-7), mx=whole?0:.2/u[0], my=whole?0:.2/u[1];
    for(let y=Math.ceil(Math.max(y0+my/4-1e-7,Math.min(...Y)-1e-7));y<=Math.min(y1-my+1e-7,Math.max(...Y)+1e-7);y++)for(let x=Math.ceil(Math.max(x0+mx/4-1e-7,Math.min(...X)-1e-7));x<=Math.min(x1-mx+1e-7,Math.max(...X)+1e-7);x++){
      if(C.every(L=>{const v=sg(L)*(L.a*x+L.b*y+L.c);return L.op.length>1?v<1e-7:v<-1e-7;}))G.push([x||0,y||0]); if(G.length>600)break; }
    if(G.length>600)h.notes.push('格子點太多，沒有畫出來；把坐標軸的範圍改小就會出現'); else if(!h.off('lat')){ G.forEach(p=>dot('lat',pt(p),false,{c:'k',w:2})); rival=G.map(p=>pt(p)); }
    if(fin&&!whole)h.notes.push('區域有一部分在畫面外，那裡的格子點沒有畫；把坐標軸的範圍改大就會出現'); else if(!G.length)h.notes.push('這個區域裡沒有格子點'); else if(whole&&G.length<=600&&!h.off('lat'))info='格子點共 '+G.length+' 個'; }
  if(S.ver)poly.forEach((p,i)=>{ const on=lines.filter(L=>Math.abs(L.a*p[0]+L.b*p[1]+L.c)<1e-7); if(on.length<2)return; dot('v'+i,pt(p),on.some(L=>L.op==='<'||L.op==='>'),/* 不屬於解的頂點畫空心 */{c:'k',w:2}); lab('v'+i+'l',{tex:co(...p),at:[pt(p)],dirs:['ne','nw','se','sw','e','w'],...rival?{own:1,rival}:{}}); });
  A.finish(); return info?{...A,info}:A; };
const clip=(P,g)=>{const r=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length],a=g(p),b=g(q);if(a<=1e-12)r.push(p);if((a<-1e-12&&b>1e-12)||(a>1e-12&&b<-1e-12)){const t=a/(a-b);r.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}});return r.filter((p,i)=>{const q=r[(i+1)%r.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-9;});};

/* ===== 平面圖形的共用記號 ===== */
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1]], len=v=>Math.hypot(v[0],v[1]), uni=v=>{const l=len(v)||1;return [v[0]/l,v[1]/l];}, mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2], angOf=v=>Math.atan2(v[1],v[0])/D;
function plane(h,S,V,wd,extra) { // 旋轉、縮放到指定寬度
  const t=(S.rot||0)*D, R=p=>[p[0]*Math.cos(t)-p[1]*Math.sin(t),p[0]*Math.sin(t)+p[1]*Math.cos(t)]; for(const k in V)V[k]=R(V[k]); const u=S.size/wd; return {proj:m=>[m[0]*u,m[1]*u],unit:[u,u],u,R}; }
// 角記號：直角畫方塊，其他畫弧；標籤放在角平分線上
function angle(h,G,id,p,o,q,d,t,n=1) { const a=uni(sub(p,o)),b=uni(sub(q,o)),dg=Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1])))/D, B=uni([a[0]+b[0],a[1]+b[1]]);
  if(Math.abs(dg-90)<1e-4){const s=.24/G.u,P=k=>[o[0]+k[0]*s,o[1]+k[1]*s];h.add(id,[h.pt(P(a)),h.pt(P([a[0]+b[0],a[1]+b[1]])),h.pt(P(b))],{w:1,...d});if(!t)return dg;}
  else { let s=angOf(a),e=angOf(b);while(e-s>180)e-=360;while(e-s<-180)e+=360;if(e<s)[s,e]=[e,s];for(let k=0;k<n;k++){const r=((dg<35?.62:.45)+k*.09)/G.u;h.arc(id,o,r,r,s,e,{w:1,...d});} }
  if(t){const r=((dg<35?.72:.52))/G.u;h.lab(id+'l',{tex:t,inside:1,at:[1,1.5,2.1].map(z=>h.pt([o[0]+B[0]*r*z,o[1]+B[1]*r*z])),ang:Math.atan2(B[1],B[0]),gap:.05,c:h.st(id,d).c});} return dg; }
const ticks=(h,G,id,p,q,n)=>{const m=mid(p,q),v=uni(sub(q,p)),w=[-v[1],v[0]];for(let k=0;k<n;k++){const o=(k-(n-1)/2)*.09;h.add(id,[h.pt([m[0]+(v[0]*o+w[0]*.1)/G.u,m[1]+(v[1]*o+w[1]*.1)/G.u]),h.pt([m[0]+(v[0]*o-w[0]*.1)/G.u,m[1]+(v[1]*o-w[1]*.1)/G.u])],{w:2},{gm:m});}};
const chev=(h,G,id,p,q,n)=>{const m=mid(p,q),v=uni(sub(q,p)),w=[-v[1],v[0]];for(let k=0;k<n;k++){const o=(k-(n-1)/2)*.12+.05,P=(a,b)=>h.pt([m[0]+(v[0]*a+w[0]*b)/G.u,m[1]+(v[1]*a+w[1]*b)/G.u]);h.add(id,[P(o-.1,.09),P(o,0),P(o-.1,-.09)],{w:2},{gm:m});}};
const out=(p,c)=>Math.atan2(p[1]-c[1],p[0]-c[0]);
const degT=v=>{const r=Math.round(v*100)/100;return (Math.abs(v-r)<1e-6?'':'\\approx ')+r+'^{\\circ}';};

/* ===== 三角形 ===== */
KIND.tri=(h,S)=>{ const {rd,add,dot,pt,lab,errs,st}=h, an=rule(v=>v>0&&v<180,'角度要在 0 到 180 之間'), r=(k,t)=>rd(k,S[k],t).v; let a,b,c,A;
  if(S.mode==='sss'){a=r('a',POS);b=r('b',POS);c=r('c',POS);if(a+b<=c||b+c<=a||a+c<=b){errs.c='這三個邊長圍不成三角形';[a,b,c]=[5,4,3];}}
  else if(S.mode==='sas'){b=r('b',POS);c=r('c',POS);A=r('A',an)*D;a=Math.sqrt(b*b+c*c-2*b*c*Math.cos(A));}
  else {a=r('a',POS);let B=r('B',an),C=r('C',an);if(B+C>=180){errs.C='兩個角加起來要小於 180 度';B=C=60;}b=a*Math.sin(B*D)/Math.sin((B+C)*D);c=a*Math.sin(C*D)/Math.sin((B+C)*D);}
  const x=(a*a+c*c-b*b)/(2*a),y=Math.sqrt(Math.max(0,c*c-x*x)), V={A:[x,y],B:[0,0],C:[a,0]}, xs=[x,0,a]; const G=plane(h,S,V,Math.max(...xs)-Math.min(...xs)); const cen=[(V.A[0]+V.B[0]+V.C[0])/3,(V.A[1]+V.B[1]+V.C[1])/3];
  const N=S.nm, side=[['BC','B','C',a,'a'],['CA','C','A',b,'b'],['AB','A','B',c,'c']];
  if(S.fill)h.area('sh',[['A','B','C'].map(k=>pt(V[k]))],{c:'b',f:'l'});
  /* 圓與輔助線在三角形下面 */
  const op={A:['B','C'],B:['C','A'],C:['A','B']}, foot=(P,Q,R)=>{const d=sub(R,Q),t=((P[0]-Q[0])*d[0]+(P[1]-Q[1])*d[1])/(d[0]*d[0]+d[1]*d[1]);return [[Q[0]+d[0]*t,Q[1]+d[1]*t],t];};
  const s=(a+b+c)/2, area=Math.sqrt(s*(s-a)*(s-b)*(s-c));
  const w=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t], bary=(p,q,r)=>{const t=p+q+r;return [0,1].map(i=>(p*V.A[i]+q*V.B[i]+r*V.C[i])/t);};
  const ctr=(id,p,n)=>{dot(id,pt(p),false,{w:2});lab(id+'l',{tex:n,at:[pt(p)],dirs:['ne','nw','se','sw','e','w'],c:st(id).c});};
  if(S.circ){const O=bary(a*a*(b*b+c*c-a*a),b*b*(a*a+c*c-b*b),c*c*(a*a+b*b-c*c)),R=a*b*c/(4*area);h.arc('cc',O,R,R,0,360,{c:'g',w:2});ctr('ccO',O,'O');if(S.cr){add('ccr',[pt(O),pt(V.B)],{c:'g',w:2,d:'d'});lab('ccrl',{tex:'R',at:[pt(mid(O,V.B))],dirs:['nw','se','ne','sw'],c:st('ccr',{c:'g'}).c});}}
  if(S.inc){const I=bary(a,b,c),R=area/s;h.arc('ic',I,R,R,0,360,{c:'o',w:2});ctr('icI',I,'I');if(S.cr){const F=foot(I,V.B,V.C)[0];add('icr',[pt(I),pt(F)],{c:'o',w:2,d:'d'});lab('icrl',{tex:'r',at:[pt(mid(I,F))],dirs:['e','w'],c:st('icr',{c:'o'}).c});}}
  const used=[...'ABC'].map(k=>N[k]); const nextN=(...L)=>{const n=L.find(q=>!used.includes(q))||'Q';used.push(n);return n;};
  for(const [key,col,want] of [['alt','r',['H','D','E','F']],['med','b',['M','N','L']],['bis','p',['D','E','F','T']]])for(const k of 'ABC')if(S[key][k]){ const[q,r]=op[k]; let F,t=.5; if(key==='alt')[F,t]=foot(V[k],V[q],V[r]); else {const L={A:{B:c,C:b},B:{C:a,A:c},C:{A:b,B:a}}[k];t=key==='med'?.5:L[q]/(L[q]+L[r]);F=w(V[q],V[r],t);}
    const id=key+k; add(id,[pt(V[k]),pt(F)],{c:col,w:2,d:key==='alt'?'d':'s'}); if(t<-1e-6||t>1+1e-6)add(id+'x',[pt(t<0?V[q]:V[r]),pt(F)],{c:'y',w:2,d:'d'});
    if(key==='alt'&&t>-1e-6&&t<1+1e-6||key==='alt')angle(h,G,id+'r',V[k],F,Math.abs(t)<1e-6?V[r]:t<0?V[q]:t>1?V[r]:V[q],{c:'k'}); if(key==='med')for(const e of [q,r])ticks(h,G,id+'t',V[e],F,1);
    if(!(key==='alt'&&(near(t,0)||near(t,1))))lab(id+'l',{tex:nextN(...want),at:[pt(F)],ang:out(F,cen)}); }
  side.forEach(q=>add(q[0],[pt(V[q[1]]),pt(V[q[2]])],{w:3},{round:1}));
  if(S.eq){const g={};side.forEach(q=>{const k=q[3].toFixed(5);(g[k]=g[k]||[]).push(q);});let n=0;Object.values(g).filter(q=>q.length>1).forEach(q=>{n++;q.forEach(e=>ticks(h,G,'eq',V[e[1]],V[e[2]],n));});}
  const deg={A:Math.acos((b*b+c*c-a*a)/(2*b*c))/D,B:Math.acos((a*a+c*c-b*b)/(2*a*c))/D,C:Math.acos((a*a+b*b-c*c)/(2*a*b))/D};
  for(const k of 'ABC'){ const rt=Math.abs(deg[k]-90)<1e-4; if(S.ang[k]||(S.rt&&rt)){const[q,r]=op[k];angle(h,G,'an'+k,V[q],V[k],V[r],{c:'r'},S.ang[k]?(S.angt==='deg'?(rt?'':degT(deg[k])):S.angt==='th'?{A:'\\alpha',B:'\\beta',C:'\\gamma'}[k]:''):'');}
    lab(k,{tex:textTex(N[k]),at:[pt(V[k])],ang:out(V[k],cen)}); }
  if(S.side!=='none')side.forEach(q=>{const m=mid(V[q[1]],V[q[2]]);let o=uni([V[q[2]][1]-V[q[1]][1],-(V[q[2]][0]-V[q[1]][0])]);if((m[0]-cen[0])*o[0]+(m[1]-cen[1])*o[1]<0)o=[-o[0],-o[1]];lab('s'+q[4],{tex:S.side==='len'?niceTex(q[3]):q[4],at:[pt(m)],ang:Math.atan2(o[1],o[0]),gap:.08});});
  return G; };

/* ===== 四邊形、正多邊形 ===== */
KIND.quad=(h,S)=>{ const {rd,add,pt,lab,dot,st}=h, r=(k,t=POS)=>rd(k,S[k],t).v, T=S.qt; let V,ks; const an=rule(v=>v>0&&v<180,'角度要在 0 到 180 之間');
  if(T==='poly'){const n=rd('n',S.n,rule(v=>Number.isInteger(v)&&v>=3&&v<=20,'請填 3 到 20 的整數')).v,a=r('a'),R=a/2/Math.sin(Math.PI/n);V={};ks=[...'ABCDEFGHIJKLMNOPQRST'].slice(0,n);ks.forEach((k,i)=>{const t=-Math.PI/2-Math.PI/n+2*Math.PI*i/n;V[k]=[R*Math.cos(t),R*Math.sin(t)];});}
  else { const a=r('a'); let b,t; ks=['A','B','C','D'];
    if(T==='rect'){b=r('b');V={A:[0,0],B:[a,0],C:[a,b],D:[0,b]};} else if(T==='sq')V={A:[0,0],B:[a,0],C:[a,a],D:[0,a]};
    else if(T==='trap'){const c=r('c'),H=r('b');t=S.off.trim()?rd('off',S.off).v:(a-c)/2;V={A:[0,0],B:[a,0],C:[t+c,H],D:[t,H]};}
    else if(T==='kite'){b=r('b');t=r('t',an)*D/2;const c=a*Math.sin(t);if(b<=c){h.errs.b='要大於 '+(+c.toFixed(2));b=c*1.5;}V={A:[0,0],B:[c,a*Math.cos(t)*-1],C:[0,-a*Math.cos(t)-Math.sqrt(b*b-c*c)],D:[-c,-a*Math.cos(t)]};}
    else {b=T==='rhom'?a:r('b');t=r('t',an)*D;V={A:[0,0],B:[a,0],C:[a+b*Math.cos(t),b*Math.sin(t)],D:[b*Math.cos(t),b*Math.sin(t)]};} }
  const xs=ks.map(k=>V[k][0]),G=plane(h,S,V,Math.max(...xs)-Math.min(...xs)), cen=[0,1].map(i=>ks.reduce((s,k)=>s+V[k][i],0)/ks.length), n=ks.length;
  if(S.fill)h.area('sh',[ks.map(k=>pt(V[k]))],{c:'b',f:'l'});
  if(S.diag){ if(T==='poly'){for(let i=0;i<n;i++)for(let j=i+2;j<n;j++)if(!(i===0&&j===n-1))add('diag',[pt(V[ks[i]]),pt(V[ks[j]])],{c:'b',w:2});}
    else{add('diag',[pt(V.A),pt(V.C)],{c:'b',w:2});add('diag',[pt(V.B),pt(V.D)],{c:'b',w:2});const p=V.A,q=sub(V.C,V.A),u=V.B,v=sub(V.D,V.B),k=((u[0]-p[0])*v[1]-(u[1]-p[1])*v[0])/(q[0]*v[1]-q[1]*v[0]),O=[p[0]+q[0]*k,p[1]+q[1]*k];lab('diO',{tex:'O',at:[pt(O)],dirs:['s','n','e','w']});if(['sq','rhom','kite'].includes(T))angle(h,G,'dir',V.B,O,V.C,{});} }
  if(S.hgt&&['para','trap','rhom'].includes(T)){const D0=V.D,d=sub(V.B,V.A),k=((D0[0]-V.A[0])*d[0]+(D0[1]-V.A[1])*d[1])/(d[0]*d[0]+d[1]*d[1]),F=[V.A[0]+d[0]*k,V.A[1]+d[1]*k];add('hgt',[pt(D0),pt(F)],{c:'r',w:2,d:'d'});if(k<0||k>1)add('hgx',[pt(k<0?V.A:V.B),pt(F)],{c:'y',w:2,d:'d'});angle(h,G,'hgr',D0,F,k<.5?V.B:V.A,{});lab('hgl',{tex:'h',at:[pt(mid(D0,F))],dirs:['e','w'],c:st('hgt',{c:'r'}).c});}
  const E=ks.map((k,i)=>[k,ks[(i+1)%n]]); E.forEach(e=>add(e[0]+e[1],e.map(k=>pt(V[k])),{w:3},{round:1}));
  const L=E.map(e=>len(sub(V[e[1]],V[e[0]]))), g={}; if(S.eq){L.forEach((v,i)=>{const k=v.toFixed(5);(g[k]=g[k]||[]).push(i);});let m=0;Object.values(g).filter(q=>q.length>1).forEach(q=>{m++;q.forEach(i=>ticks(h,G,'eq',V[E[i][0]],V[E[i][1]],m));});}
  if(S.par&&n===4){let m=0;for(const[i,j]of[[0,2],[1,3]]){const p=sub(V[E[i][1]],V[E[i][0]]),q=sub(V[E[j][1]],V[E[j][0]]);if(Math.abs(p[0]*q[1]-p[1]*q[0])<1e-6*len(p)*len(q)){m++;const o=S.eq?.28:0,sh=(a,b)=>{const u=uni(sub(b,a));return[[a[0]+u[0]*o*2/G.u,a[1]+u[1]*o*2/G.u],b];};chev(h,G,'par',...sh(V[E[i][0]],V[E[i][1]]),m);chev(h,G,'par',...sh(V[E[j][1]],V[E[j][0]]),m);}}}
  ks.forEach((k,i)=>{const p=V[ks[(i+n-1)%n]],q=V[ks[(i+1)%n]],a=uni(sub(p,V[k])),b=uni(sub(q,V[k])),dg=Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1])))/D,rt=Math.abs(dg-90)<1e-4;if(S.ang||(S.rt&&rt))angle(h,G,'an'+k,p,V[k],q,{c:'r'},S.ang&&!rt?degT(dg):'');
    if(S.nms)lab(k,{tex:textTex(S.nm&&S.nm[k]||k),at:[pt(V[k])],ang:out(V[k],cen)}); });
  if(S.side)E.forEach((e,i)=>{ if(T==='poly'&&i&&((S.st||{})['s'+e[0]+e[1]]||{}).hide!==false)return; // 正多邊形預設只標一邊
    const m=mid(V[e[0]],V[e[1]]),v=sub(V[e[1]],V[e[0]]);let o=uni([v[1],-v[0]]);if((m[0]-cen[0])*o[0]+(m[1]-cen[1])*o[1]<0)o=[-o[0],-o[1]];lab('s'+e[0]+e[1],{tex:niceTex(L[i]),at:[pt(m)],ang:Math.atan2(o[1],o[0]),gap:S.eq||S.par?.14:.08}); });
  return G; };

/* ===== 圓、弦、切線、角 ===== */
KIND.circ=(h,S)=>{ const {rd,add,dot,pt,lab,st,errs}=h, R=rd('r',S.r,POS), r=R.v, V={}, on=[]; V[S.on]= [0,0];
  S.pts.forEach((q,i)=>{const t=rd('pts.'+i+'.t',q.t).v,n=q.n.trim();if(!n)return;V[n]=[r*Math.cos(t*D),r*Math.sin(t*D)];on.push(n);});
  const G=plane(h,{size:S.size},{},2*r), O=V[S.on], tangents=[];
  const T=words(S.tans).flatMap(names); T.forEach(k=>{if(!on.includes(k)){errs.tans='切點要在圓上：'+k;return;}tangents.push([V[k],[-V[k][1]/r,V[k][0]/r],k]);});
  if(tangents.length===2){const[[p,u],[q,v]]=tangents,det=u[0]*v[1]-u[1]*v[0];if(Math.abs(det)>.05){const k=((q[0]-p[0])*v[1]-(q[1]-p[1])*v[0])/det;V[S.tp.trim()||'P']=[p[0]+u[0]*k,p[1]+u[1]*k];}}
  if(S.fill)h.area('sh',[Array.from({length:90},(_,i)=>pt([r*Math.cos(i*4*D),r*Math.sin(i*4*D)]))],{c:'b',f:'l'});
  const PT2=tangents.length===2&&V[S.tp.trim()||'P'], ex=.28*r;
  tangents.forEach(([p,u,k])=>{ let a=-1.1*r,b=1.1*r; if(PT2){const d=(PT2[0]-p[0])*u[0]+(PT2[1]-p[1])*u[1];a=d>0?-ex:d;b=d>0?d:ex;} add('tan'+k,[pt([p[0]+u[0]*a,p[1]+u[1]*a]),pt([p[0]+u[0]*b,p[1]+u[1]*b])],{c:'r',w:2}); if(S.trt){add('tr'+k,[pt(O),pt(p)],{c:'y',w:2,d:'d'});angle(h,G,'ta'+k,O,p,[p[0]+u[0]*(PT2&&b>ex?1:-1),p[1]+u[1]*(PT2&&b>ex?1:-1)],{});} });
  words(S.segs).forEach(w=>{const n=names(w);if(n.length<2||n.some(k=>!V[k])){errs.segs='找不到點：'+w;return;}for(let i=1;i<n.length;i++)add('g'+n[i-1]+n[i],[pt(V[n[i-1]]),pt(V[n[i]])],{c:'b',w:2},{round:1});});
  h.arc('circle',O,r,r,0,360,{w:3});
  words(S.angs).forEach(w=>{const n=names(w);if(n.length!==3||n.some(k=>!V[k])){errs.angs='角要寫三個點，例如 BAC';return;}const a=uni(sub(V[n[0]],V[n[1]])),b=uni(sub(V[n[2]],V[n[1]])),dg=Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1])))/D;angle(h,G,'an'+n.join(''),V[n[0]],V[n[1]],V[n[2]],{c:'r'},S.deg&&Math.abs(dg-90)>1e-4?degT(dg):'');});
  if(S.rad){const t=35*D,q=[r*Math.cos(t),r*Math.sin(t)];add('rad',[pt(O),pt(q)],{c:'r',w:2});lab('radl',{tex:R.tex,at:[pt([q[0]*.55,q[1]*.55])],dirs:['nw','se','n','s'],c:st('rad',{c:'r'}).c});}
  if(S.ctr){dot('ctr',pt(O),false,{w:2});lab(S.on,{tex:textTex(S.on),at:[pt(O)],dirs:['s','se','sw','n','e','w']});}
  S.pts.forEach((q,i)=>{const k=q.n.trim();if(!V[k]||!on.includes(k))return;dot('p'+k,pt(V[k]),false,{w:2},{h:'t'+i});lab(k,{tex:textTex(k),at:[pt(V[k])],ang:out(V[k],O),gap:.12});}); if(PT2){const k=S.tp.trim()||'P';dot('p'+k,pt(PT2),false,{w:2});lab(k,{tex:textTex(k),at:[pt(PT2)],ang:out(PT2,O),gap:.12});}
  return G; };

/* ===== 向量 ===== */
KIND.vec=(h,S)=>{ const {rd,add,dot,pt,lab,st}=h; let A; const q=k=>rd(k,S[k]).v, u=[q('ux'),q('uy')], v=[q('vx'),q('vy')], O=[0,0], sum=[u[0]+v[0],u[1]+v[1]], dif=[u[0]-v[0],u[1]-v[1]];
  if(S.axon)A=axes(h,S.ax); else {const P=[O,u,v];if(S.op==='para'||S.op==='tri')P.push(sum);const w=Math.max(...P.map(p=>p[0]))-Math.min(...P.map(p=>p[0])),t=Math.max(...P.map(p=>p[1]))-Math.min(...P.map(p=>p[1])),s=S.size/Math.max(w,t*.8,1e-6);A={proj:m=>[m[0]*s,m[1]*s],unit:[s,s]};} const G={u:A.unit[0]};
  const vv=n=>/^[A-Z]{2}$/.test(n.trim())?'\\vv{'+n.trim()+'}':n.trim()?'\\vv{'+n.trim()+'}':'';
  const ar=(id,p,r,d,t,hh)=>{ if(len(sub(r,p))<1e-9)return; add(id,[pt(p),pt(r)],{w:2,...d},{tip:'stealth'}); if(hh)h.P.length&&h.st(id).hide||h.P.push({id,ghost:1,dot:1,pts:[pt(r)],s:h.st(id,d),h:hh}); if(t){const m=mid(p,r),o=uni([-(r[1]-p[1]),r[0]-p[0]]);lab(id+'l',{tex:t,at:[pt(m),pt([p[0]+(r[0]-p[0])*.65,p[1]+(r[1]-p[1])*.65])],ang:Math.atan2(o[1],o[0]),gap:.08,c:st(id,d).c});} };
  const nu=vv(S.un),nv=vv(S.vn);
  if(S.op==='comp'){ add('cd',[pt([u[0],0]),pt(u),pt([0,u[1]])],{c:'y',w:2,d:'d'}); ar('ux',O,[u[0],0],{c:'g'},niceTex(u[0]));ar('uy',O,[0,u[1]],{c:'o'},niceTex(u[1])); }
  if(S.op==='para'){ add('pd',[pt(u),pt(sum),pt(v)],{c:'y',w:2,d:'d'}); ar('sum',O,sum,{c:'p',w:3},nu+'+'+nv); }
  if(S.op==='tri'){ ar('v2',u,sum,{c:'r'},nv); ar('sum',O,sum,{c:'p',w:3},nu+'+'+nv); }
  if(S.op==='dif')ar('dif',v,u,{c:'p',w:3},nu+'-'+nv);
  if(S.op==='proj'){ const k=(u[0]*v[0]+u[1]*v[1])/(v[0]*v[0]+v[1]*v[1]||1),F=[v[0]*k,v[1]*k]; if(k<0||k>1)add('pj',[pt(O),pt([v[0]*k,v[1]*k])],{c:'y',w:2,d:'d'}); add('pd',[pt(u),pt(F)],{c:'y',w:2,d:'d'}); if(Math.abs(k)>1e-6)angle(h,G,'pr',u,F,O,{}); ar('pv',O,F,{c:'p',w:3},''); lab('pvl',{tex:textTex('正射影'),at:[pt(mid(O,F))],dirs:['s','se','n','e'],c:st('pv',{c:'p'}).c}); }
  ar('u',O,u,{c:'b'},nu,'u'); if(!['one','comp','tri'].includes(S.op))ar('v',O,v,{c:'r'},nv,'v');
  if(S.th&&['para','dif','proj','two'].includes(S.op))angle(h,G,'th',u,O,v,{c:'k'},'\\theta');
  if(S.vco){lab('uc',{tex:co(...u),at:[pt(u)],ang:out(u,O),c:st('u',{c:'b'}).c});if(!['one','comp','tri'].includes(S.op))lab('vc',{tex:co(...v),at:[pt(v)],ang:out(v,O),c:st('v',{c:'r'}).c});}
  if(S.axon)A.finish(); else lab('O',{tex:'O',at:[pt(O)],ang:out(O,mid(u,['one','comp','tri'].includes(S.op)?u:v))}); return A; };

/* ===== 立體：共用投影 ===== */
function view3(S,unit){ const th=(90-S.el)*D,ph=S.az*D,c=Math.cos,s=Math.sin,ex=[c(ph),-c(th)*s(ph)],ey=[s(ph),c(th)*c(ph)],ez=[0,s(th)],z=v=>Math.abs(v)<1e-9?0:v;
  return {view:[s(th)*s(ph),-s(th)*c(ph),c(th)],proj:m=>[0,1].map(i=>z(unit*(m[0]*ex[i]+m[1]*ey[i]+m[2]*ez[i]))),vecs:[ex,ey,ez].map(v=>v.map(q=>unit*q))}; }
const s3=(p,q)=>p.map((v,i)=>v-q[i]),a3=(p,q)=>p.map((v,i)=>v+q[i]),k3=(p,k)=>p.map(v=>v*k),dt=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],cr=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],l3=v=>Math.hypot(...v),w3=(p,q,t)=>a3(k3(p,1-t),k3(q,t));
/* 多面體：V 頂點、F 面（頂點名稱的清單）。面朝後的稜自動變虛線 */
function solid3(h,S,V,F,o) { const {add,pt,lab,dot,st,errs}=h, base=Object.keys(V), cen=k3(base.reduce((s,k)=>a3(s,V[k]),[0,0,0]),1/base.length), rad=Math.max(...base.map(k=>l3(s3(V[k],cen)))), unit=S.size/(2*rad), W=view3(S,unit);
  const f=F.map(ks=>{let n=cr(s3(V[ks[1]],V[ks[0]]),s3(V[ks[2]],V[ks[0]]));n=k3(n,1/l3(n));if(dt(n,s3(V[ks[0]],cen))<0)n=k3(n,-1);return {ks,n,d:dt(n,V[ks[0]]),front:dt(n,W.view)>1e-6};});
  const q=k=>({m:V[k],n:k,ox:0,oy:0}), eps=1e-6*rad, onF=(g,p)=>Math.abs(dt(g.n,p)-g.d)<eps*10, vis=(p,r)=>{const g=f.filter(g=>onF(g,p)&&onF(g,r));return g.some(e=>e.front);};
  const E=[]; f.forEach(g=>g.ks.forEach((k,i)=>{const r=g.ks[(i+1)%g.ks.length];if(!E.some(e=>e[0]===k&&e[1]===r||e[0]===r&&e[1]===k))E.push([k,r]);}));
  const edge=(e,v)=>add(e.join(''),e.map(q),{w:v?3:2,d:v?'s':'d'},{round:1,edge:1});
  const EV=E.map(e=>[e,vis(V[e[0]],V[e[1]])]); EV.filter(e=>!e[1]).forEach(e=>edge(...e));
  const extra=[]; o&&o({W,f,E,vis,q,cen,unit,rad,onF,extra});
  EV.filter(e=>e[1]).forEach(e=>edge(...e));
  const pc=W.proj(cen); base.concat(extra).forEach(k=>{const p=W.proj(V[k]);if(S.st['n:'+k]&&h.off('n:'+k))return;lab('n:'+k,{tex:textTex(k),at:[q(k)],ang:Math.atan2(p[1]-pc[1],p[0]-pc[0]),...S.pt==='octa'&&'AC'.includes(k)&&{dirs:p[0]<pc[0]?['w','sw','nw','s','n','ne','se','e']:['e','ne','se','n','s','nw','sw','w'],gap:.07}});});
  const R=unit*rad+.55; return {...W,box:[pc[0]-R,pc[1]-R,pc[0]+R,pc[1]+R],names:V,used:Object.keys(V)}; }
/* 四面體（底面正三角形） */
KIND.solid=(h,S)=>{ const {rd,add,pt,lab,st}=h, a=rd('a',S.a,POS),H=rd('h',S.h,POS),R=a.v/Math.sqrt(3), V={A:[R,0,0],B:[-R/2,a.v/2,0],C:[-R/2,-a.v/2,0],V:[0,0,H.v]}, F=[['A','B','C'],['V','A','B'],['V','B','C'],['V','C','A']];
  const G=solid3(h,S,V,F,({W,vis,q,extra})=>{ if(S.foot||S.OA){V.O=[0,0,0];extra.push('O');} if(S.OA)add('OA',[q('O'),q('A')],{c:'y',w:2,d:vis(V.O,V.A)?'s':'d'});
    if(S.foot){add('VO',[q('V'),q('O')],{c:'b',w:2,d:'d'});if(S.ra){const k=.12*Math.min(a.v,H.v);add('ra',[pt([0,0,k]),pt([k,0,k]),pt([k,0,0])],{w:1});}if(S.hl)lab('h',{tex:'h',at:[pt([0,0,H.v*.5]),pt([0,0,H.v*.62])],dirs:['e','w'],c:st('VO',{c:'b'}).c});}
    if(S.len){const m=[R/4,a.v/4,0],p=W.proj(m),c=W.proj([0,0,H.v*.35]);lab('len',{tex:a.tex,at:[pt(m)],ang:Math.atan2(p[1]-c[1],p[0]-c[0]),gap:.08});} });
  return G; };
/* 正方體、長方體、角錐、角柱，加連線、截面、兩面角 */
KIND.poly=(h,S)=>{ const {rd,add,area,pt,lab,dot,st,errs}=h, r=(k,t=POS)=>rd(k,S[k],t), T=S.pt; let V={},F=[],n,a,b,H;
  if(T==='cube'||T==='box'){a=r('a');b=T==='cube'?a:r('b');H=T==='cube'?a:r('h');const x=a.v,y=b.v,z=H.v;V={A:[x,0,0],B:[x,y,0],C:[0,y,0],D:[0,0,0],E:[x,0,z],F:[x,y,z],G:[0,y,z],H:[0,0,z]};F=['ABCD','EFGH','ABFE','BCGF','CDHG','DAEH'].map(s=>[...s]);}
  else if(T==='octa'){a=r('a');const R=a.v/Math.SQRT2;c=Math.cos(10*D),s=Math.sin(10*D);/* 轉一點，前後的頂點才不會貼著稜 */V={A:[R*c,R*s,0],B:[-R*s,R*c,0],C:[-R*c,-R*s,0],D:[R*s,-R*c,0],E:[0,0,R],F:[0,0,-R]};F=['ABE','BCE','CDE','DAE','ABF','BCF','CDF','DAF'].map(s=>[...s]);H=a;}
  else if(T==='tetra'){a=r('a');const R=a.v/Math.sqrt(3);H={v:a.v*Math.sqrt(2/3)};V={A:[0,0,H.v],B:[R,0,0],C:[-R/2,a.v/2,0],D:[-R/2,-a.v/2,0]};F=['BCD','ABC','ACD','ADB'].map(s=>[...s]);}
  else { n=r('n',rule(v=>Number.isInteger(v)&&v>=3&&v<=8,'請填 3 到 8 的整數')).v;a=r('a');H=r('h');const R=a.v/2/Math.sin(Math.PI/n),B=[...'ABCDEFGH'].slice(0,n),ps=B.map((_,i)=>{const t=2*Math.PI*i/n-(n===4?Math.PI/4:0);return[R*Math.cos(t),R*Math.sin(t)];}); B.forEach((k,i)=>V[k]=[...ps[i],0]); F=[B];
    if(T==='pyr'){V.P=[0,0,H.v];B.forEach((k,i)=>F.push([k,B[(i+1)%n],'P']));}else{const U=B.map(k=>k+"'");U.forEach((k,i)=>V[k]=[...ps[i],H.v]);F.push(U);B.forEach((k,i)=>F.push([k,B[(i+1)%n],U[(i+1)%n],U[i]]));} }
  // LaTeX 座標名稱不能有撇號，先記著原名
  return solid3(h,S,V,F,({W,f,E,vis,q,cen,rad,onF,extra})=>{
    if(T==='octa'&&/O/.test(S.segs+S.sec)&&!S.mids.some(m=>m.n.trim()==='O')){V.O=[0,0,0];extra.push('O');}
    if((T==='pyr'||T==='tetra')&&S.hgt){const tp=T==='pyr'?'P':'A';V.O=[0,0,0];extra.push('O');add('hgt',[q(tp),q('O')],{c:'b',w:2,d:'d'});const m=T==='pyr'?w3(V.A,V.B,.5):V.B,k=.12*rad,u=k3(m,k/l3(m));add('hgr',[pt([0,0,k]),pt([u[0],u[1],k]),pt(u)],{w:1});lab('hgl',{tex:'h',at:[pt([0,0,H.v*.5]),pt([0,0,H.v*.62])],dirs:['e','w'],c:st('hgt',{c:'b'}).c});}
    S.mids.forEach((m,i)=>{const nm=m.n.trim(),e=names(m.e);if(!nm&&!m.e.trim())return;if(e.length!==2||!V[e[0]]||!V[e[1]]){errs['mids.'+i+'.e']='請填兩個頂點，例如 AB';return;}const t=rd('mids.'+i+'.t',m.t,rule(v=>v>=0&&v<=1,'請填 0 到 1')).v;V[nm]=w3(V[e[0]],V[e[1]],t);extra.push(nm);});
    if(S.sec.trim()){const s=names(S.sec);if(s.length<3||s.some(k=>!V[k]))errs.sec='請填三個點，例如 '+(T==='pyr'?'PAC':'ACF');else{let nn=cr(s3(V[s[1]],V[s[0]]),s3(V[s[2]],V[s[0]]));const l=l3(nn);if(l<1e-9)errs.sec='三個點不能在同一條線上';else{nn=k3(nn,1/l);const d=dt(nn,V[s[0]]),P=[],put=p=>{if(!P.some(r=>l3(s3(r,p))<1e-6*rad))P.push(p);};E.forEach(([p,r])=>{const x=dt(nn,V[p])-d,y=dt(nn,V[r])-d;if(Math.abs(x)<1e-9)put(V[p]);if(Math.abs(y)<1e-9)put(V[r]);if(x*y<-1e-14)put(w3(V[p],V[r],x/(x-y)));});
      if(P.length>2){const c=k3(P.reduce(a3),1/P.length),u=k3(s3(P[0],c),1/l3(s3(P[0],c))),v=cr(nn,u);P.sort((p,r)=>Math.atan2(dt(s3(p,c),v),dt(s3(p,c),u))-Math.atan2(dt(s3(r,c),v),dt(s3(r,c),u)));area('sec',[P.map(p=>pt(p))],{c:'r',f:'h'});P.forEach((p,i)=>{const r=P[(i+1)%P.length];if(!E.some(e=>{const A=V[e[0]],B=V[e[1]],on=x=>l3(cr(s3(x,A),s3(B,A)))<1e-6*rad*rad;return on(p)&&on(r);}))add('sece',[pt(p),pt(r)],{c:'r',w:2,d:vis(p,r)?'s':'d'});});}else errs.sec='這個平面沒有切到圖形內部';}}}
    if(S.dih.trim()){const e=names(S.dih);const g=e.length===2?f.filter(g=>e.every(k=>V[k]&&onF(g,V[k]))):[];if(g.length!==2)errs.dih='請填一條稜的兩個端點，例如 AB';else{const A=V[e[0]],B=V[e[1]],M=w3(A,B,.5),dir=k3(s3(B,A),1/l3(s3(B,A))),R=g.map(x=>{let p=cr(x.n,dir);const c=k3(x.ks.reduce((s,k)=>a3(s,V[k]),[0,0,0]),1/x.ks.length);if(dt(p,s3(c,M))<0)p=k3(p,-1);let t=1e9;x.ks.forEach((k,i)=>{const a=V[k],b=s3(V[x.ks[(i+1)%x.ks.length]],a),nn=cr(x.n,b),den=dt(p,nn);if(Math.abs(den)>1e-9){const s=dt(s3(a,M),nn)/den;if(s>1e-6*rad)t=Math.min(t,s);}});return[p,t];});
      R.forEach(([p,t],i)=>add('dih',[pt(M),pt(a3(M,k3(p,t)))],{c:'g',w:2,d:vis(M,a3(M,k3(p,t)))?'s':'d'}));const rr=Math.min(R[0][1],R[1][1])*.28,p=R[0][0],q0=R[1][0],ang=Math.acos(Math.max(-1,Math.min(1,dt(p,q0)))),o=k3(s3(q0,k3(p,dt(p,q0))),1/(Math.sin(ang)||1)),P=Array.from({length:19},(_,i)=>a3(M,a3(k3(p,rr*Math.cos(ang*i/18)),k3(o,rr*Math.sin(ang*i/18)))));add('diha',P.map(p=>pt(p)),{c:'g',w:2});
      const mm=a3(M,a3(k3(p,rr*1.25*Math.cos(ang/2)),k3(o,rr*1.25*Math.sin(ang/2)))),a0=W.proj(M),a1=W.proj(mm);lab('dihl',{tex:S.dihv?degT(ang/D):'\\theta',at:[pt(mm)],ang:Math.atan2(a1[1]-a0[1],a1[0]-a0[0]),gap:.04,c:st('dih',{c:'g'}).c});}}
    words(S.segs).forEach(w=>{const s=w.match(/[A-Za-z]'?/g)||[];if(s.length<2||s.some(k=>!V[k])){errs.segs='找不到點：'+w;return;}for(let i=1;i<s.length;i++)add('g'+s[i-1]+s[i],[q(s[i-1]),q(s[i])],{c:'b',w:2,d:vis(V[s[i-1]],V[s[i]])?'s':'d'});});
    S.mids.forEach(m=>{const k=m.n.trim();if(V[k]&&extra.includes(k))dot('d'+k,q(k),false,{w:2});});
    if(S.len){const L=(p,t,i)=>{const m=w3(V[p[0]],V[p[1]],.5),c=W.proj(cen),x=W.proj(m);lab('len'+i,{tex:t,at:[pt(m)],ang:Math.atan2(x[1]-c[1],x[0]-c[0]),gap:.08});};L(T==='tetra'?['B','C']:['A','B'],T==='cube'?a.tex:T==='box'?b.tex:a.tex,0);if(T==='box')L(['A','D'],a.tex,1);if(T==='box')L(['B','F'],H.tex,2);if(T==='pri')L(['A',"A'"],H.tex,2);} }); };

/* ===== 圓柱、圓錐、圓台、球 ===== */
KIND.round=(h,S)=>{ const {rd,add,dot,pt,lab,st,area}=h, T=S.rt, R=rd('r',S.r,POS), r=R.v, se=Math.sin(S.el*D), ce=Math.cos(S.el*D);
  if(T==='ball'){ const u=S.size/(2*r); h.arc('body',[0,0],r,r,0,360,{w:3});
    const cir=(id,d,c)=>{ const q=Math.sqrt(r*r-d*d),cy=d*ce,k=Math.abs(ce)<1e-6?9:d*se/(q*ce); if(k>=1){h.arc(id,[0,cy],q,q*se,0,360,{c,w:2});return q;}if(k<=-1){h.arc(id,[0,cy],q,q*se,0,360,{c,w:2,d:'d'});return q;}const a=Math.asin(k)/D;h.arc(id+'h',[0,cy],q,q*se,a,180-a,{c,w:2,d:'d'});h.arc(id,[0,cy],q,q*se,180-a,360+a,{c,w:2});return q; };
    if(S.eqt)cir('eqt',0,'k'); if(S.rad){add('rad',[pt([0,0]),pt([r,0])],{c:'b',w:2,d:'d'});lab('radl',{tex:S.lt?R.tex:'R',at:[pt([r*.5,0])],dirs:['s','n'],c:st('rad',{c:'b'}).c});}
    if(S.sec){const d=rd('d',S.d,rule(v=>Math.abs(v)<r,'要小於半徑')).v,q=Math.sqrt(r*r-d*d),c=[0,d*ce];area('sech',[Array.from({length:90},(_,i)=>pt([q*Math.cos(i*4*D),c[1]+q*se*Math.sin(i*4*D)]))],{c:'r',f:'l'});cir('sec',d,'r');add('sd',[pt([0,0]),pt(c)],{c:'g',w:2,d:'d'});dot('sc',pt(c),false,{w:2});add('sr',[pt(c),pt([q,c[1]])],{c:'r',w:2,d:'d'});add('sR',[pt([0,0]),pt([q,c[1]])],{c:'b',w:2,d:'d'});if(Math.abs(c[1])*u>.5)lab('sdl',{tex:S.lt?niceTex(Math.abs(d)):'d',at:[pt([0,c[1]/2])],dirs:['w','e'],c:st('sd',{c:'g'}).c});lab('srl',{tex:S.lt?niceTex(q):'r',at:[pt([q/2,c[1]])],dirs:['n','s'],c:st('sr',{c:'r'}).c});}
    dot('ctr',pt([0,0]),false,{w:2});lab('O',{tex:'O',at:[pt([0,0])],dirs:['sw','w','s','se']}); return {proj:m=>[m[0]*u,m[1]*u],unit:[u,u]}; }
  const H=rd('h',S.h,POS), r2=T==='cyl'?r:T==='cone'?0:rd('r2',S.r2,rule(v=>v>0&&v<r,'要比下底半徑小')).v, Y=H.v*ce, u=S.size/(2*r), k=(r-r2)*se/Y, G={proj:m=>[m[0]*u,m[1]*u],unit:[u,u],u};
  if(k>=1){h.notes.push('從這個角度看不到側面，請把視角調低');h.arc('base',[0,0],r,r*se,0,360,{w:3});dot('ctr',pt([0,Y]),false,{w:2});return G;}
  const t=Math.asin(k)/D, e=(R0,y0,a)=>[R0*Math.cos(a*D),y0+R0*se*Math.sin(a*D)];
  if(se>1e-3)h.arc('baseh',[0,0],r,r*se,t,180-t,{w:2,d:'d'});
  if(S.axis){add('axs',[pt([0,0]),pt([0,Y])],{c:'b',w:2,d:'d'});lab('axl',{tex:S.lt?H.tex:'h',at:[pt([0,Y*.5]),pt([0,Y*.65])],dirs:['w','e'],c:st('axs',{c:'b'}).c});}
  if(S.rad){add('rad',[pt([0,0]),pt([r,0])],{c:'r',w:2,d:'d'});lab('radl',{tex:S.lt?R.tex:'r',at:[pt([r*.5,0])],dirs:['s','n'],c:st('rad',{c:'r'}).c});}
  if(S.axis&&S.rad)add('ra',[pt([0,.22/u]),pt([.22/u,.22/u]),pt([.22/u,0])],{w:1});
  if(se>1e-3)h.arc('base',[0,0],r,r*se,180-t,360+t,{w:3});else add('base',[pt([-r,0]),pt([r,0])],{w:3});
  for(const s of [t,180-t])add('side',[pt(e(r,0,s)),pt(r2?e(r2,Y,s):[0,Y])],{w:3},{round:1});
  if(r2){if(se>1e-3)h.arc('top',[0,Y],r2,r2*se,0,360,{w:3});else add('top',[pt([-r2,Y]),pt([r2,Y])],{w:3});}
  if(S.sl&&T!=='cyl'){const p=e(r,0,t),q=r2?e(r2,Y,t):[0,Y],o=uni([p[1]-q[1],q[0]-p[0]]);lab('sll',{tex:S.lt?niceTex(Math.hypot(H.v,r-r2)):'\\ell',at:[pt(mid(p,q))],ang:Math.atan2(Math.abs(o[1]),Math.abs(o[0]))});}
  if(S.ctr){lab('O',{tex:'O',at:[pt([0,0])],dirs:['sw','s','w']});if(T==='cone')lab('P',{tex:'P',at:[pt([0,Y])],dirs:['n']});}
  return G; };

/* ===== 空間坐標 ===== */
// 平面方程式：把 z 換成數字算兩邊的差，看是不是一次式
const planeEq=src=>{ const bad=()=>{throw Error('請打平面方程式，例如 x+2y+3z=6');}; const m=String(src).replace(/[Ａ-Ｚａ-ｚ]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/＝/g,'=').match(/^\s*(?:([A-Z]\d?'?)\s*[:：])?(.+)$/); if(!m)bad(); const t=m[2].split('='); if(t.length!==2||!t[0].trim()||!t[1].trim())bad();
  const f=(x,y,z)=>{const g=u=>at2(parse(u.replace(/z/gi,'('+z+')'),true),x,y);return g(t[0])-g(t[1]);}; let k,n; try{k=f(0,0,0);n=[f(1,0,0)-k,f(0,1,0)-k,f(0,0,1)-k];for(const p of [[2,3,5],[4,1,3]])if(!(Math.abs(f(...p)-k-dt(n,p))<1e-7*(1+Math.abs(k)+l3(n)*6)))throw 0;}catch(e){bad();}
  if(l3(n)<1e-9)bad(); return {n:n.map(v=>Math.abs(v)<1e-12?0:v),d:-k,tex:(m[1]?m[1]+':\\ ':'')+textTex(m[2])}; };
// 平面和長方體範圍的交集（依序排好的頂點）
const clipBox=(n,d,lo,hi)=>{ const P=[],C=[0,1,2,3,4,5,6,7].map(i=>[0,1,2].map(k=>i>>k&1?hi[k]:lo[k])),sz=l3(s3(hi,lo)),put=p=>{if(!P.some(r=>l3(s3(r,p))<1e-6*sz))P.push(p);}; C.forEach((p,i)=>[1,2,4].forEach(b=>{if(i&b)return;const q=C[i|b],x=dt(n,p)-d,y=dt(n,q)-d,e=1e-9*sz*l3(n);if(Math.abs(x)<e)put(p);if(Math.abs(y)<e)put(q);if(x*y<0&&Math.abs(x)>=e&&Math.abs(y)>=e)put(w3(p,q,x/(x-y)));})); return ring(P,n); };
const ring=(P,n)=>{ if(P.length<3)return P; const c=k3(P.reduce(a3),1/P.length),u=k3(s3(P[0],c),1/l3(s3(P[0],c))),v=k3(cr(n,u),1/l3(n)),a=p=>Math.atan2(dt(s3(p,c),v),dt(s3(p,c),u)); return P.sort((p,q)=>a(p)-a(q)); };
KIND.space=(h,S)=>{ const {rd,add,dot,pt,lab,st,errs}=h, V={}, L0=rd('L',S.L,POS).v; let L=L0; S.pts.forEach((p,i)=>{const n=p.n.trim();if(n)V[n]=['x','y','z'].map(k=>rd('pts.'+i+'.'+k,p[k]).v);});
  /* 平面：先算截距，決定軸要多長 */
  const PL=[], NL=[0,0,0].map(()=>S.neg?.4*L:0), XY='xyz';
  S.pl.forEach((q,i)=>{if(!q.e.trim())return;try{const g=planeEq(q.e);PL.push({...g,i:String(i),q,cut:g.n.map(v=>v&&Math.abs(g.d)>1e-9?g.d/v:null)});}catch(e){errs['pl.'+i+'.e']=e.message;}});
  PL.forEach(g=>g.cut.forEach(t=>{if(t>0)L=Math.max(L,t*1.3);})); if(L>L0+1e-9)h.notes.push('平面的截距比較大，軸已自動加長'); if(S.neg)NL.fill(.4*L);
  PL.forEach(g=>g.cut.forEach((t,k)=>{if(t<0)NL[k]=Math.max(NL[k],-t*1.15);}));
  const M=.8*L;
  PL.forEach(g=>{ if(g.cut.some(t=>t!==null)){g.pts=clipBox(g.n,g.d,g.cut.map(t=>t===null?0:Math.min(0,t)),g.cut.map(t=>t===null?M:Math.max(0,t)));}
    else {g.pts=clipBox(g.n,0,[0,0,0],[M,M,M]);if(g.pts.length<3){g.pts=clipBox(g.n,0,[-M/2,-M/2,-M/2],[M/2,M/2,M/2]);for(let k=0;k<3;k++)NL[k]=Math.max(NL[k],M*.58);}} });
  // 兩個平面的交線落在兩塊平面上的範圍
  const cross2=(g,k)=>{ const v=cr(g.n,k.n),m=dt(v,v); if(m<1e-12*dt(g.n,g.n)*dt(k.n,k.n))return null; const p0=k3(a3(k3(cr(k.n,v),g.d),k3(cr(v,g.n),k.d)),1/m); let a=-1e9,b=1e9;
    for(const z of [g,k]){const c=k3(z.pts.reduce(a3),1/z.pts.length);z.pts.forEach((p,i)=>{let n=cr(z.n,s3(z.pts[(i+1)%z.pts.length],p));if(dt(n,s3(c,p))<0)n=k3(n,-1);const x=dt(n,s3(p0,p)),y=dt(n,v);if(Math.abs(y)<1e-12){if(x<-1e-9)b=-1e9;}else if(y>0)a=Math.max(a,-x/y);else b=Math.min(b,-x/y);});}
    return b-a>1e-6?[a3(p0,k3(v,a)),a3(p0,k3(v,b))]:[]; };
  // 兩塊平面沒有碰到時，畫大到同一個範圍，交線才看得到
  if(S.plx)PL.forEach((g,i)=>PL.slice(i+1).forEach(k=>{ const c=cross2(g,k); if(!c||c.length)return; const Q=[...g.pts,...k.pts],lo=[0,1,2].map(j=>Math.min(0,...Q.map(p=>p[j]))),hi=[0,1,2].map(j=>Math.max(0,...Q.map(p=>p[j]))),sv=[g.pts,k.pts]; for(const e of [0,.35,.8]){const a=lo.map((v,j)=>v-e*(hi[j]-v)),b=hi.map((v,j)=>v+e*(v-lo[j]));const A=clipBox(g.n,g.d,a,b),B=clipBox(k.n,k.d,a,b);if(A.length>2&&B.length>2){g.pts=A;k.pts=B;const z=cross2(g,k);if(z&&z.length&&l3(s3(z[0],z[1]))>.15*l3(s3(b,a)))break;}[g.pts,k.pts]=sv;}
    if(g.pts===sv[0])h.notes.push('兩個平面的交線離得太遠，畫不下'); else [g,k].forEach(z=>z.pts.forEach(p=>p.forEach((t,j)=>{if(t<0)NL[j]=Math.max(NL[j],-t*1.1);else L=Math.max(L,t*1.1);}))); }));
  [['xy',2],['yz',0],['zx',1]].forEach(([k,j])=>{if(!S.cp[k])return;const n=[0,0,0],lo=[0,1,2].map(i=>i===j?0:-.85*NL[i]),hi=[0,1,2].map(i=>i===j?0:M);n[j]=1;PL.push({n,d:0,i:k,pts:ring([0,1,2,3].map(b=>{const p=[0,0,0],[u,v]=[0,1,2].filter(i=>i!==j);p[u]=b&1?hi[u]:lo[u];p[v]=b&2?hi[v]:lo[v];return p;}),n),cp:1,cut:[null,null,null],tex:k+'\\text{平面}',far:hi});});
  const unit=S.size/(2*Math.max(L,...NL)*.95), W=view3(S,unit), Z=[0,0,0], q=m=>pt(m); const X=[[L,0,0],[0,L,0],[0,0,L]];
  /* 被平面擋住的線段改成虛線：在平面穿過的地方和平面邊界的影子處切開 */
  const c2=(a,b)=>a[0]*b[1]-a[1]*b[0], behind=(p,g)=>{const k=dt(g.n,W.view);if(Math.abs(k)<1e-9)return false;const s=(g.d-dt(g.n,p))/k;if(s<1e-6*L)return false;const m=a3(p,k3(W.view,s));let sg=0;return g.pts.every((a,i)=>{const b=g.pts[(i+1)%g.pts.length],v=dt(g.n,cr(s3(b,a),s3(m,a)));if(Math.abs(v)<1e-9)return false;if(!sg)sg=Math.sign(v);return Math.sign(v)===sg;});};
  const split=(p,r,skip=[])=>{ const T=[0,1],G=PL.filter(g=>!skip.includes(g)); if(!G.length)return [[p,r,false]]; const a=W.proj(p),e=sub(W.proj(r),a);
    G.forEach(g=>{const x=dt(g.n,p)-g.d,y=dt(g.n,r)-g.d;if(x*y<0)T.push(x/(x-y));const Q=g.pts.map(W.proj);Q.forEach((u,i)=>{const f=sub(Q[(i+1)%Q.length],u),k=c2(e,f);if(Math.abs(k)<1e-9)return;const t=c2(sub(u,a),f)/k,w=c2(sub(u,a),e)/k;if(t>0&&t<1&&w>-1e-9&&w<1+1e-9)T.push(t);});});
    T.sort((x,y)=>x-y); const o=[]; for(let i=1;i<T.length;i++){if(T[i]-T[i-1]<1e-6)continue;const hid=G.some(g=>behind(w3(p,r,(T[i]+T[i-1])/2),g)),z=o[o.length-1];if(z&&z[2]===hid)z[1]=w3(p,r,T[i]);else o.push([w3(p,r,T[i-1]),w3(p,r,T[i]),hid]);} return o; };
  const line=(id,p,r,d,x={},skip)=>split(p,r,skip).forEach(([a,b,k],i,A)=>add(id,[q(a),q(b)],k?{...d,d:'d'}:d,i===A.length-1?x:{}));
  X.forEach((v,i)=>{if(NL[i])line('axis',k3(v,-NL[i]/L),Z,{w:1,d:'d'});line('axis',Z,v,{w:S.w},{tip:S.arrow});const p=W.proj(v);lab(['nx','ny','nz'][i],{tex:'xyz'[i],at:[q(v)],ang:Math.atan2(p[1],p[0]),first:1});});
  const tk=L>L0+1e-9?[1,2,5,10,20,50,100].find(k=>L/k<=12)||L:1;
  if(S.tick)X.forEach((v,i)=>{for(let k=tk;k<L-.3&&k<30*tk;k+=tk){const m=k3(v,k/L),p=W.proj(k3(v,1/L)),l=Math.hypot(...p);if(l*k<.01)return;const o=[-p[1]/l*.07,p[0]/l*.07];add('tick',[pt(m,o[0],o[1]),pt(m,-o[0],-o[1])],{w:1});}});
  Object.entries(V).forEach(([n,p],i)=>{ if(S.box){const[a,b,c]=p,s=[];const e=(u,v)=>{if(l3(s3(u,v))>1e-9)add('bx'+n,[q(u),q(v)],{c:'y',w:1,d:'d'});};e([a,b,0],[a,b,c]);e([a,b,0],[a,0,0]);e([a,b,0],[0,b,0]);if(S.full){e([a,0,c],p);e([0,b,c],p);e([a,0,0],[a,0,c]);e([0,b,0],[0,b,c]);e([0,0,c],[a,0,c]);e([0,0,c],[0,b,c]);}else{e([0,0,0],[a,b,0]);}}
    dot('p'+n,q(p),false,{c:'r',w:2}); lab(n,{tex:textTex(n)+(S.vco?'('+p.map(v=>niceTex(v)).join(',')+')':''),at:[q(p)],dirs:['ne','e','n','nw','se'],...PL.length?{own:1,first:1}:{},c:st('p'+n,{c:'r'}).c}); });
  let HF=null; if(S.drop.trim()&&V[S.drop.trim()]){const g=PL.find(g=>!g.cp),p=V[S.drop.trim()];if(g)HF=s3(p,k3(g.n,(dt(g.n,p)-g.d)/dt(g.n,g.n)));}
  V.O=Z; words(S.segs).forEach(w=>{const s=names(w);if(s.length<2||s.some(k=>!V[k])){errs.segs='找不到點：'+w;return;}for(let i=1;i<s.length;i++){let p=V[s[i-1]],r=V[s[i]];const e=S.lx?k3(s3(r,p),.3):Z;p=s3(p,e);r=a3(r,e);line('g'+s[i-1]+s[i],p,r,{c:'b',w:2},{tip:S.vec?'stealth':'none'});if(S.hit)PL.filter(g=>!g.cp).forEach(g=>{const x=dt(g.n,p)-g.d,y=dt(g.n,r)-g.d;if(x*y>-1e-12)return;if(HF&&l3(s3(HF,w3(p,r,x/(x-y))))<1e-6*L)return;const m=w3(p,r,x/(x-y)),id='ht'+g.i+s[i-1]+s[i];dot(id,q(m),false,{c:'k',w:2});lab(id,{tex:'('+m.map(v=>niceTex(v)).join(',')+')',at:[q(m)],dirs:['se','ne','e','s','nw','sw'],own:1,first:1});});}});
  if(S.drop.trim()&&PL.some(g=>!g.cp)){const k=S.drop.trim(),p=V[k],g=PL.find(g=>!g.cp);if(!p||k==='O'&&!p)errs.drop='找不到點：'+k;else{const n2=dt(g.n,g.n),t=(dt(g.n,p)-g.d)/n2,H=s3(p,k3(g.n,t)),l=Math.abs(t)*Math.sqrt(n2);if(l<1e-9)errs.drop='這個點就在平面上';else{line('pf',p,H,{c:'r',w:2});const c=s3(k3(g.pts.reduce(a3),1/g.pts.length),H),w=l3(c)>1e-6?k3(c,1/l3(c)):[0,0,0],b=k3(s3(p,H),1/l),s=.24/unit;if(l3(c)>1e-6)add('pfr',[q(a3(H,k3(b,s))),q(a3(H,a3(k3(b,s),k3(w,s)))),q(a3(H,k3(w,s)))],{w:1});dot('pfH',q(H),false,{w:2});lab('pfH',{tex:'H',at:[q(H)],ang:(()=>{const v=sub(W.proj(H),W.proj(p));return Math.atan2(v[1],v[0]);})(),gap:.12,first:1,stay:1});if(S.dl){const A=W.proj(p),B=W.proj(H),v=uni(sub(A,B));lab('pfl',{tex:niceTex(l),at:[q(w3(p,H,.5)),q(w3(p,H,.35)),q(w3(p,H,.65))],ang:Math.atan2(-v[0],v[1]),gap:.08,first:1,stay:1,c:st('pf',{c:'r'}).c});}}}}
  words(S.plane).forEach(w=>{const s=names(w);if(s.length<3||s.some(k=>!V[k])){errs.plane='請填三個點，例如 ABC';return;}h.area('pl',[s.map(k=>q(V[k]))],{c:'b',f:'l'});});
  const PC='bogpr'; /* 遠的先塗 */const far=g=>dt(k3(g.pts.reduce(a3),1/g.pts.length),W.view);PL.filter(g=>g.pts.length>2).sort((a,b)=>far(a)-far(b)).forEach(g=>{  const c=g.cp?'y':PC[g.i%5],id=g.i; h.area('qf'+id,[g.pts.map(q)],{c,f:'l'});
    const E=g.pts.map((p,i)=>split(p,g.pts[(i+1)%g.pts.length],[g])); if(E.every(e=>e.length===1&&!e[0][2]))add('qe'+id,g.pts.map(q),{c,w:g.cp?1:2},{closed:true}); else E.flat().forEach(([a,b,k])=>add('qe'+id,[q(a),q(b)],{c,w:g.cp?1:2,...k&&{d:'d'}}));
    const mids=g.pts.map((p,i)=>w3(p,g.pts[(i+1)%g.pts.length],.5)), ec=st('qe'+id,{c}).c;
    if(g.cp)lab('qm'+id,{tex:g.tex,at:[q(g.far),...mids.map(q)],dirs:['n','ne','nw','e','w','s','se','sw'],gap:.1,late:1,c:'k'});
    else { if(g.q.l)lab('qm'+id,{tex:g.tex,at:mids.concat(g.pts).map(q),dirs:['ne','e','nw','w','se','sw','n','s'],gap:.12,late:1,c:ec});
      if(g.q.v)g.cut.forEach((t,k)=>{if(t===null)return;const p=[0,0,0];p[k]=t;/* 兩個平面通過同一點時只標一次 */if(PL.some(z=>!z.cp&&z.q.v&&+z.i<+id&&z.cut[k]!==null&&Math.abs(z.cut[k]-t)<1e-9))return;dot('qk'+id+XY[k],q(p),false,{w:2});lab('qk'+id+XY[k],{own:1,first:1,tex:'('+p.map(v=>niceTex(v)).join(',')+')',at:[q(p)],dirs:k===2?['e','w','ne','nw']:['s','se','sw','e','w','n']});}); } });
  if(S.plx)PL.filter(g=>!g.cp).forEach((g,i,A)=>A.slice(i+1).forEach(k=>{ const c=cross2(g,k); if(c&&c.length)line('qx'+g.i+k.i,c[0],c[1],{c:'r',w:3},{},[g,k]); }));
  lab('O',{...PL.length?{own:1,first:1}:{},tex:'O',at:[q(Z)],dirs:['nw','w','sw','n','s']}); const R=L*unit+.5; return {...W,box:[-R,-R,R,R],names:{},used:[]}; };

/* ===== 統計圖 ===== */
const nums=(s,errs,p)=>String(s).split(/[,，、\s]+/).filter(Boolean).map(t=>{try{return value(t).v;}catch(e){errs[p]='有一個數字看不懂：'+t;return null;}}).filter(v=>v!==null);
const step=m=>{const p=10**Math.floor(Math.log10(m/5||1));return [1,2,5,10].map(k=>k*p).find(k=>m/k<=7)||m;};
KIND.bar=(h,S)=>{ const {add,pt,lab,area,st,errs}=h, L=words(S.labs), V=nums(S.vals,errs,'vals'), n=V.length||1, mx=Math.max(1e-9,...V,...(V.length?[]:[1])), d=S.dy.trim()?h.rd('dy',S.dy,POS).v:step(mx); if(V.some(v=>v<0))errs.vals='數值不能是負的';
  const top=Math.ceil(mx/d+.15)*d+d*.35, ax={...S.ax,x0:'0',x1:String(n+.6),y0:'0',y1:String(top),dx:'1',dy:String(d),O:'none'}, A=axes(h,ax,{noX:1,zero:1,hcm:S.hcm}); if(L.length!==V.length)errs.labs='項目有 '+L.length+' 個，數值有 '+V.length+' 個';
  V.forEach((v,i)=>{ if(v<=0)return; const x=i+.6-S.bw/2+.0,q=[[x,0],[x+S.bw,0],[x+S.bw,v],[x,v]].map(p=>pt(p)); area('bars',[q],{c:'b',f:'l'}); add('barl',q.concat([q[0]]),{c:'b',w:2}); if(S.val)lab('v'+i,{tex:niceTex(v),at:[pt([i+.6,v])],dirs:['n'],gap:.08}); });
  L.forEach((t,i)=>i<n&&lab('b'+i,{tex:textTex(t),at:[pt([i+.6,0])],dirs:['s'],gap:.14})); A.finish(); return A; };
KIND.hist=(h,S)=>{ const {rd,add,pt,lab,area,errs}=h, a=rd('a',S.a).v,w=rd('w',S.w,POS).v,V=nums(S.vals,errs,'vals'),n=V.length||1,TT=V.reduce((s,v)=>s+v,0)||1,mx=S.cum==='p'?100:S.cum?TT:Math.max(1e-9,...V),d=S.dy.trim()?rd('dy',S.dy,POS).v:S.cum==='p'?20:step(mx),top=Math.ceil(mx/d+.1)*d+d*.35, br=S.brk&&a>w*.5;
  // 起點離 0 太遠時，左邊只留一格，橫軸數字照實標
  const X=i=>i+(a===0?0:1), ax={...S.ax,x0:'0',x1:String(X(n)+.9),y0:'0',y1:String(top),dx:'1',dy:String(d),O:'none',nums:S.ax.nums,...(S.cum&&S.ax.ly==='人數'?{ly:S.cum==='p'?'累積百分比':'累積人數'}:{})}, A=axes(h,ax,{noX:1,zero:1,hcm:S.hcm});
  if(S.cum){let c=0;const q=[[X(0),0],...V.map((v,i)=>[X(i+1),(c+=v)*(S.cum==='p'?100/TT:1)])];add('pol',q.map(p=>pt(p)),{c:'b',w:2});q.forEach((p,i)=>{h.dot('pol',pt(p),false,{c:'b',w:2});if(S.val&&i)lab('v'+i,{tex:String(+p[1].toFixed(1)),at:[pt(p)],dirs:['nw','n','w','se'],gap:.08});});}
  else V.forEach((v,i)=>{ const q=[[X(i),0],[X(i+1),0],[X(i+1),v],[X(i),v]].map(p=>pt(p)); if(v<=0)return; area('bars',[q],{c:'b',f:'l'}); add('barl',q.concat([q[0]]),{c:'b',w:2}); if(S.val)lab('v'+i,{tex:niceTex(v),at:[pt([X(i)+.5,v])],dirs:['n'],gap:.08}); });
  for(let i=0;i<=n;i++)A.wantX(X(i),niceTex(+(a+i*w).toFixed(9)),1);
  if(a!==0){const z=.09;add('brk',[pt([.4,0],-.16,0),pt([.4,0],-.08,z),pt([.4,0],0,-z),pt([.4,0],.08,z),pt([.4,0],.16,0)],{w:2});}
  if(S.line&&!S.cum){const q=[[X(0)-.5,0],...V.map((v,i)=>[X(i)+.5,v]),[X(n)+.5,0]].map(p=>pt(p));add('pol',q,{c:'r',w:2});q.slice(1,-1).forEach(p=>h.dot('pol',p,false,{c:'r',w:2}));} A.finish(); return A; };
KIND.scat=(h,S)=>{ const {add,dot,pt,lab,st,errs}=h, A=axes(h,S.ax,{zero:0}), {x0,x1,y0,y1}=A; const P=String(S.data).split(/\n|;|；/).map(l=>l.trim()).filter(Boolean).map((l,i)=>{const v=l.split(/[,，、\s]+/).filter(Boolean).map(t=>{try{return value(t).v;}catch(e){return NaN;}});if(v.length!==2||v.some(isNaN)){errs.data='第 '+(i+1)+' 行要填兩個數，例如 3, 5';return null;}return v;}).filter(Boolean);
  let outN=0; P.forEach(p=>{if(p[0]<x0||p[0]>x1||p[1]<y0||p[1]>y1){outN++;return;}dot('pts',pt(p),false,{c:'b',w:2});}); if(outN)h.notes.push(outN+' 個點在範圍外，請按「範圍配合資料」');
  const n=P.length; if(n>1){ const mx=P.reduce((s,p)=>s+p[0],0)/n,my=P.reduce((s,p)=>s+p[1],0)/n,sx=P.reduce((s,p)=>s+(p[0]-mx)**2,0),sy=P.reduce((s,p)=>s+(p[1]-my)**2,0),xy=P.reduce((s,p)=>s+(p[0]-mx)*(p[1]-my),0),r=sx&&sy?xy/Math.sqrt(sx*sy):0; h.info='相關係數 r ≈ '+r.toFixed(3)+(sx?'，迴歸直線 y ≈ '+(xy/sx).toFixed(3)+'x '+(my-xy/sx*mx<0?'− ':'+ ')+Math.abs(my-xy/sx*mx).toFixed(3):'');
    if(S.reg&&sx){const k=xy/sx,b=my-k*mx,f=x=>k*x+b,e=[x0,x1];let a0=x0,b0=x1;if(Math.abs(k)>1e-12){const u=(y0-b)/k,v=(y1-b)/k;a0=Math.max(a0,Math.min(u,v));b0=Math.min(b0,Math.max(u,v));}if(b0>a0){add('reg',[pt([a0,f(a0)]),pt([b0,f(b0)])],{c:'r',w:2});if(S.eq){const g=v=>String(+v.toFixed(2));lab('regl',{tex:'y='+(g(k)==='1'?'':g(k)==='-1'?'-':g(k))+'x'+(+g(b)<0?'-'+g(-b):+g(b)>0?'+'+g(b):''),at:[.97,.85,.7,.1].map(t=>pt([a0+(b0-a0)*t,f(a0+(b0-a0)*t)])),dirs:['e','se','nw','ne','sw','n','s'],c:st('reg',{c:'r'}).c,late:1});}}}
    if(S.mean){dot('mean',pt([mx,my]),false,{c:'r',w:2});lab('meanl',{tex:'('+(+mx.toFixed(2))+','+(+my.toFixed(2))+')',at:[pt([mx,my])],dirs:['se','nw','ne','sw','e'],c:st('mean',{c:'r'}).c});} }
  A.finish(); return A; };
// 四分位數：n×k/4 是整數時取該項和下一項的平均，否則無條件進位取該項（課本的百分位數算法）
const quart=(v,k)=>{const n=v.length*k/4;return Number.isInteger(n)?(v[n-1]+v[n])/2:v[Math.ceil(n)-1];};
KIND.box=(h,S)=>{ const {add,pt,lab,dot,errs}=h, A=axes(h,S.ax,{line:1}), G=S.groups; G.forEach((g,i)=>{ let v=nums(g.d,errs,'groups.'+i+'.d').sort((a,b)=>a-b); if(v.length<4){errs['groups.'+i+'.d']=errs['groups.'+i+'.d']||'至少要 4 個數';return;}
    const q=S.five&&v.length===5?v:[v[0],quart(v,1),quart(v,2),quart(v,3),v[v.length-1]],Y=.95+(G.length-1-i)*1.15,H=.32,id='g'+i,d={c:'b',w:2}; if(q[0]<A.x0||q[4]>A.x1)h.notes.push('資料超出範圍，請到「數線樣式」加大範圍'); const L=(a,b,y1,y2)=>add(id,[pt([a,0],0,Y+y1),pt([b,0],0,Y+y2)],d);
    h.area(id+'s',[[pt([q[1],0],0,Y-H),pt([q[3],0],0,Y-H),pt([q[3],0],0,Y+H),pt([q[1],0],0,Y+H)]],{c:'b',f:'l'}); L(q[0],q[1],0,0);L(q[3],q[4],0,0);L(q[0],q[0],-H*.6,H*.6);L(q[4],q[4],-H*.6,H*.6);L(q[1],q[3],-H,-H);L(q[1],q[3],H,H);L(q[1],q[1],-H,H);L(q[3],q[3],-H,H);L(q[2],q[2],-H,H);
    if(S.val)q.forEach((x,k)=>lab(id+'v'+k,{tex:niceTex(x),at:[pt([x,0],0,Y+(k===0||k===4?H*.6:H))],dirs:['n'],gap:.07})); if(g.n.trim())lab(id+'n',{tex:textTex(g.n),at:[pt([A.x0,0],0,Y)],dirs:['w'],gap:.12});
    (h.info=(h.info?h.info+'；':'')+(g.n?g.n+'：':'')+'Q1='+nice(q[1])+'，中位數='+nice(q[2])+'，Q3='+nice(q[3])); }); A.finish(); return A; };
KIND.norm=(h,S)=>{ const {rd,add,pt,lab,area,st}=h, m=rd('mu',S.mu),s=rd('sig',S.sig,POS), M=m.v,G=s.v; const ax={...S.ax,x0:nice(M-3.7*G),x1:nice(M+3.9*G),y0:'0',y1:'1.18',dx:String(G),dy:'1',O:'none',grid:false,nums:'none',ticks:false,ly:''}; const A=axes(h,ax,{hcm:S.hcm,zero:1,cx:S.yax?Math.min(Math.max(0,M-3.7*G),M+3.9*G):M}); if(!S.yax)h.P=h.P.filter((p,i)=>{return !(p.id==='axis'&&near(p.pts[0].m[0],p.pts[1].m[0]));});
  const f=x=>Math.exp(-((x-M)**2)/(2*G*G)), sm=(a,b)=>Array.from({length:161},(_,i)=>a+(b-a)*i/160);
  if(S.lab!=='none')for(let k=-3;k<=3;k++)A.wantX(M+k*G,S.lab==='num'?niceTex(M+k*G):k===0?'\\mu':'\\mu'+(k>0?'{+}':'{-}')+(Math.abs(k)===1?'':Math.abs(k))+'\\sigma',1);
  if(S.sh){const a=S.a.trim()?rd('a',S.a).v:A.x0,b=S.b.trim()?rd('b',S.b).v:A.x1-.2*G,u=Math.max(A.x0,a),v=Math.min(A.x1-.2*G,b);if(v>u){area('sh',[[pt([u,0]),...sm(u,v).map(x=>pt([x,f(x)])),pt([v,0])]],{c:'b',f:'h'});[[S.a,u,'a'],[S.b,v,'b']].forEach(([t,x,q])=>{if(t.trim()){add('shv',[pt([x,0]),pt([x,f(x)])],{w:2});A.wantX(x,rd(q,t).tex,1);}});}else h.errs.b='右邊要比左邊大';}
  const g=parse(`exp(-((x-(${nice(M)}))/(${nice(G)}))^2/2)`); add('curve',sm(A.x0,A.x1-.2*G).map(x=>pt([x,f(x)])),{c:'b',w:3});
  if(S.lines)for(let k=-3;k<=3;k++)add(k?'sgl':'mul',[pt([M+k*G,0]),pt([M+k*G,f(M+k*G)])],{c:'y',w:k?1:2,d:'d'});
  if(S.pct)[[1,'68\\%',.5],[2,'95\\%',1.05],[3,'99.7\\%',1.6]].forEach(([k,t,o])=>{const y=-(o+.42);add('pc'+k,[pt([M-k*G,0],0,y),pt([M+k*G,0],0,y)],{c:'r',w:1},{tip:'stealth',both:true});lab('pt'+k,{tex:t,at:[pt([M,0],0,y)],dirs:['n'],gap:.03,stay:1,c:st('pc'+k,{c:'r'}).c});}); A.finish(); return A; };
/* 樹狀圖：每行一個分支，前面的 - 代表第幾層 */
KIND.tree=(h,S)=>{ const {add,pt,lab,errs,st}=h, root={k:[],d:0}, st0=[root]; String(S.data).split('\n').forEach((l,i)=>{const m=l.match(/^\s*(-*)\s*(.*?)\s*$/);if(!m[2])return;const d=m[1].length||1;if(d>st0.length){errs.data='第 '+(i+1)+' 行的「-」一次只能多一個';return;}const w=m[2].match(/^(.*?)(?:\s+(\S+))?$/),n={t:w[1],p:w[2]||'',k:[],d,i};st0.length=d;st0[d-1].k.push(n);st0.push(n);});
  let leaf=0,dep=0; const go=n=>{dep=Math.max(dep,n.d);if(!n.k.length){n.y=-(leaf++);return;}n.k.forEach(go);n.y=(n.k[0].y+n.k[n.k.length-1].y)/2;}; go(root); if(!root.k.length)errs.data='請至少填一個分支'; const gx=S.size/Math.max(1,dep),gy=+S.gap,u=[1,1],mu=p=>{try{return value(p).v;}catch(e){return null;}};
  const draw=(n,p,pr)=>n.k.forEach(c=>{ const a=[n.d*gx+(n.d?.62:0),n.y*gy],b=[c.d*gx-.12+.0,c.y*gy]; add('br',[pt(a),pt(b)],{w:2}); if(c.p)lab('p'+c.i,{tex:textTex(c.p),at:[pt([(a[0]+b[0])/2,(a[1]+b[1])/2])],ang:(b[1]>=a[1]-1e-9?1:-1)*Math.PI/2+Math.atan((b[1]-a[1])/(b[0]-a[0])),gap:.05,c:'r'}); lab('t'+c.i,{tex:textTex(c.t),at:[pt([c.d*gx-.05,c.y*gy])],dirs:['e'],gap:.02,first:1,stay:1}); const q=mu(c.p),x=pr===null||q===null?null:pr*q; if(S.prod&&!c.k.length&&x!==null)lab('e'+c.i,{tex:niceTex(x),at:[pt([dep*gx+1.1,c.y*gy])],dirs:['e'],gap:.1,c:'b',stay:1}); draw(c,b,x); }); draw(root,null,1);
  return {proj:m=>[m[0],m[1]],unit:[1,1]}; };
/* 文氏圖 */
KIND.venn=(h,S)=>{ const {add,pt,lab,area,arc}=h, three=S.n===3, r=1, d=three?.62:.6, C=three?[[-d,.36],[d,.36],[0,-.7]]:[[-d,0],[d,0]], N=[S.a,S.b,S.c], n=C.length, W=three?2.15:2.1, hh=three?2.05:1.45, G={proj:m=>[m[0]*u,m[1]*u],unit:[0,0]}, u=S.size/(2*W); G.unit=[u,u];
  const inside=p=>C.map(c=>Math.hypot(p[0]-c[0],p[1]-c[1])<r), keyOf=p=>inside(p).map(v=>+v).join('');
  // 每個圓切成弧，留下一側在區域內、另一側不在的，再接成一圈
  const loops=want=>{ const A=[]; C.forEach((c,i)=>{const cut=[];C.forEach((e,j)=>{if(i===j)return;const D0=Math.hypot(e[0]-c[0],e[1]-c[1]),a=Math.atan2(e[1]-c[1],e[0]-c[0]),w=Math.acos(D0/2/r);cut.push(a-w,a+w);});const t=cut.map(v=>(v+4*Math.PI)%(2*Math.PI)).sort((a,b)=>a-b);t.forEach((a,k)=>{const b=k+1<t.length?t[k+1]:t[0]+2*Math.PI;if(b-a<1e-9)return;const m=(a+b)/2,at=q=>[c[0]+q*Math.cos(m),c[1]+q*Math.sin(m)],I=want(keyOf(at(r-1e-4))),O=want(keyOf(at(r+1e-4)));if(I===O)return;const n=Math.max(4,Math.ceil((b-a)/.07)),P=[];for(let z=0;z<=n;z++){const x=a+(b-a)*z/n;P.push([c[0]+r*Math.cos(x),c[1]+r*Math.sin(x)]);}A.push(I?P:P.reverse());});});
    const R=[]; while(A.length){let L=A.pop();for(;;){const e=L[L.length-1],i=A.findIndex(p=>Math.hypot(p[0][0]-e[0],p[0][1]-e[1])<1e-6);if(i<0)break;L=L.concat(A.splice(i,1)[0].slice(1));}R.push(L);} return R; };
  const RG=three?{'100':[-1.0,.62],'010':[1.0,.62],'001':[0,-1.15],'110':[0,.72],'101':[-.58,-.24],'011':[.58,-.24],'111':[0,.08],'000':[1.78,-1.65]}:{'10':[-.95,0],'01':[.95,0],'11':[0,0],'00':[1.72,-1.12]}, Z='0'.repeat(n);
  const rect=[[-W,-hh],[W,-hh],[W,hh],[-W,hh]]; for(const k in RG)if(S.on[k]){const L=loops(q=>q===k);area('r'+k,(k===Z?[rect,...loops(q=>q!==Z)]:L).map(l=>l.map(p=>pt(p))),{c:'b',f:'l'});}
  if(S.U)add('U',rect.map(p=>pt(p)),{w:2},{closed:1}); C.forEach((c,i)=>arc('o'+i,c,r,r,0,360,{w:3}));
  C.forEach((c,i)=>{const t=three?[140,40,-90][i]:[125,55][i];lab('n'+i,{tex:textTex(N[i]),at:[pt([c[0]+r*Math.cos(t*D),c[1]+r*Math.sin(t*D)])],ang:t*D,stay:1,gap:.06,box:[pt([i===1?.04:i===2?-W+.06:-W+(S.U?.36:.06),-hh]),pt([i===0?-.04:W-.06,hh])]});}); if(S.U)lab('Ul',{tex:'U',at:[pt([-W,hh])],dirs:['se'],stay:1,gap:.12});
  for(const k in RG)if(S.v[k]&&S.v[k].trim())lab('v'+k,{tex:textTex(S.v[k]),at:[pt(RG[k])],dirs:['c'],stay:1}); return G; };
Fig._k={planeEq,axes,plane,angle,ticks,chev,uni,sub,len,mid,out,degT,co,view3,near,words};
}
if(typeof module!=='undefined')module.exports=Fig;
