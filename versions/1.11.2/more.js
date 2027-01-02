/*! 數學圖形工具 math-figure
 * mathedu.tw @math.epi 提供　© 2026 math.epi　版權所有
 * 使用規則：可內嵌到任何網頁程式使用，但必須標示來源「mathedu.tw @math.epi 提供」（工具畫面右上方會固定顯示，請勿移除）；
 * 不得營利或商業使用，不得複製後當作自己的作品。程式碼裡標有「© math.epi」的註解請保留。
 * 第三方：KaTeX（MIT）執行時由 CDN 載入，授權聲明見 THIRD-PARTY.md。
 */
/* 球面經緯線、透視圖、用方程式畫的曲線。畫圖計算和右邊的欄位都在這裡。 */
{
const {KIND,rule,POS,parse,simp,tex,at2,nice,textTex}=Fig, {axes,uni,co}=Fig._k, {row,seg,chk,inp,mi,err,eq,note,fs,rng,add,rm,size}=FigUI.H, D=Math.PI/180;
const lerp=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t), G2=u=>({unit:[u,u],proj:m=>[m[0]*u,m[1]*u],u});

/* ===== 球面上的經線、緯線 ===== */
const deg=(lim,msg)=>rule(v=>v>=0&&v<=lim,msg);
const pos3=(lon,lat)=>[Math.cos(lat*D)*Math.cos(lon*D),Math.cos(lat*D)*Math.sin(lon*D),Math.sin(lat*D)];
const dirT=(S,v,d)=>{const n=nice(v)==='0'?'0':String(+v.toFixed(2)),z=v===0||d==='E'&&v===180;return S.lf==='num'||z?n+'^{\\circ}':S.lf==='en'?n+'^{\\circ}\\mathrm{'+d+'}':'\\text{'+{N:'北緯',S:'南緯',E:'東經',W:'西經'}[d]+'}'+n+'^{\\circ}';};
KIND.globe=(h,S)=>{ const {rd,pt,lab,dot,st}=h, u=S.size/2.1, a=S.az*D, e=S.el*D, R=[-Math.sin(a),Math.cos(a),0], U=[-Math.sin(e)*Math.cos(a),-Math.sin(e)*Math.sin(a),Math.cos(e)], N=[Math.cos(e)*Math.cos(a),Math.cos(e)*Math.sin(a),Math.sin(e)];
  const dt=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2], P=p=>[dt(p,R),dt(p,U)], vis=p=>dt(p,N)>=-1e-9;
  // 球面上的線：看得到的畫實線，轉到後面的畫虛線
  const run=(id,f,t0,t1,s,n=60)=>{ const parts=[];let cur=null,pv=null,pt0=null; for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,p=f(t),v=vis(p); if(pv!==null&&v!==pv){let lo=pt0,hi=t;for(let k=0;k<30;k++){const m=(lo+hi)/2;vis(f(m))===pv?lo=m:hi=m;}const q=P(f(lo));cur.L.push(q);parts.push(cur);cur={v,L:[q]};} if(!cur)cur={v,L:[]};cur.L.push(P(p));pv=v;pt0=t;} parts.push(cur);
    const F=parts.filter(q=>q.v),B=parts.filter(q=>!q.v), join=L=>{if(L.length>1){const x=L[0],y=L[L.length-1],p=x.L[0],q=y.L[y.L.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])<1e-6)return [{v:x.v,L:[...y.L,...x.L.slice(1)]},...L.slice(1,-1)];}return L;};
    join(F).forEach(q=>h.add(id,q.L.map(m=>pt(m)),s)); if(S.back!=='none')join(B).forEach(q=>{const k=h.P.length;h.add(id,q.L.map(m=>pt(m)),s);if(h.P.length>k&&h.P[k].s.d==='s')h.P[k].s.d='d';}); };
  h.arc('body',[0,0],1,1,0,360,{w:2});
  const V=(s,lim,p)=>rd(p,s,deg(lim,lim===90?'緯度請填 0 到 90':'經度請填 0 到 180')).v;
  const merid=(id,l,s)=>run(id,t=>pos3(l,t),-90,90,s), paral=(id,b,s)=>run(id,t=>pos3(t,b),0,360,s,120);
  if(+S.net){const n=+S.net;for(let l=0;l<360;l+=n)merid('net',l,{c:'y',w:1});for(let b=n;b<90;b+=n){paral('net',b,{c:'y',w:1});paral('net',-b,{c:'y',w:1});}}
  if(S.eqt)paral('eqt',0,{w:2});
  const side=(p,g=0)=>P(p)[0]>=-1e-6?['e','ne','se','w']:['w','nw','sw','e'];
  if(S.eqt&&S.eql)lab('eql',{tex:'\\text{赤道}',at:[pt([1,0]),pt([-1,0])],dirs:['e','w'],gap:.12,late:1});
  S.lats.forEach((q,i)=>{const b=V(q.v,90,'lats.'+i+'.v')*(q.d==='S'?-1:1);paral('la'+i,b,{c:'b',w:2});if(q.l){ // 名稱寫在緯線碰到球的邊緣的地方
      const x=Math.cos(b*D),y=Math.sin(b*D)*Math.cos(e),k=Math.abs(Math.cos(e))<1e-6?9:Math.tan(b*D)*Math.tan(e),w=Math.abs(k)<1?Math.asin(k)/D:0,p=[x*Math.cos(w*D),y+x*Math.sin(e)*Math.sin(w*D)];
      lab('la'+i+'l',{tex:dirT(S,Math.abs(b),q.d),at:[pt(p),pt([-p[0],p[1]])],dirs:b<0?['e','se','ne','w']:['e','ne','se','w'],gap:.12,c:st('la'+i,{c:'b'}).c});} });
  const mark=(id,l,c)=>{const v=((l%360)+360)%360,L=[-6,-14,-24,8,16,28,-40,42].map(b=>pos3(l,b)).filter(vis),M=(L.length?L:[pos3(l,0)]).map(p=>pt(P(p)));lab(id+'l',{tex:dirT(S,v>180?360-v:v,v>180?'W':'E'),at:M,dirs:['e','w','se','sw','ne','nw'],gap:.1,c,late:1});};
  S.lons.forEach((q,i)=>{const l=V(q.v,180,'lons.'+i+'.v')*(q.d==='W'?-1:1);merid('lo'+i,l,{c:'r',w:2});if(q.l)mark('lo'+i,l,st('lo'+i,{c:'r'}).c);});
  const X={N:[0,0,1],S:[0,0,-1],O:[0,0,0]};
  if(S.axis){ const c=Math.cos(e),t=1.3, top=S.el>=0; const seg3=(z0,z1,d)=>Math.abs(z1-z0)*Math.abs(c)>1e-3&&h.add('axs',[pt([0,z0*c]),pt([0,z1*c])],{w:1,d:d?'d':'s'}); // 靠近我們的極點在球面上看得到，另一頭要穿出球的輪廓才看得到
    const out=Math.min(t,1/Math.max(.01,Math.abs(c))); if(top){seg3(1,t);seg3(-1,1,1);seg3(-out,-1,1);seg3(-t,-out);}else{seg3(-t,-1);seg3(-1,1,1);seg3(1,out,1);seg3(out,t);} }
  if(S.pole){ for(const k of ['N','S']){if(!vis(X[k])&&S.back==='none')continue;dot(k,pt(P(X[k])),!vis(X[k]),{w:2});lab('n:'+k,{tex:S.lf==='zh'?(k==='N'?'\\text{北極}\\ N':'\\text{南極}\\ S'):k,at:[pt(P(X[k]))],dirs:k==='N'?['ne','nw','e','w']:['se','sw','e','w'],gap:.12});} }
  let needO=S.ctr; const eqp={};
  S.pts.forEach((q,i)=>{ const l=V(q.lo,180,'pts.'+i+'.lo')*(q.ld==='W'?-1:1),b=V(q.la,90,'pts.'+i+'.la')*(q.bd==='S'?-1:1),p=pos3(l,b),n=q.n.trim(); if(n)X[n]=p; q.g===undefined||q.g?0:0;
    if(q.g){merid('gm'+i,l,{c:'r',w:1});if(Math.abs(b)>1e-9&&Math.abs(b)<90)paral('gl'+i,b,{c:'b',w:1});}
    if(q.a){ needO=1; const A=[1,0,0],Q=pos3(l,0),O=[0,0,0],line=(id,x,y,s)=>h.add(id,[pt(P(x)),pt(P(y))],s); if(!S.lons.some(z=>{try{return Fig.value(z.v).v===0;}catch(e){return 0;}}))merid('gm0',0,{c:'r',w:1});
      if(Math.abs(l)>1e-9){line('OA',O,A,{w:1,d:'d'});eqp.A=A;} line('OQ'+i,O,Q,{w:1,d:'d'});line('OP'+i,O,p,{c:'g',w:2,d:'d'}); eqp['Q'+(S.pts.filter(z=>z.a).length>1?i+1:'')]=Q;
      const arc3=(id,f,t0,t1,t,c)=>{if(Math.abs(t1-t0)<1e-9)return;const L=[];for(let k=0;k<=24;k++)L.push(pt(P(f(t0+(t1-t0)*k/24).map(v=>v*.3))));h.add(id,L,{c,w:1});const m=P(f((t0+t1)/2)),d=Math.hypot(...m)||1;lab(id+'l',{tex:t,inside:1,at:[.32,.42,.55].map(k=>pt([m[0]*k,m[1]*k])),ang:Math.atan2(m[1],m[0]),gap:.05,c:st(id,{c}).c});};
      arc3('alo'+i,t=>pos3(t,0),0,l,textTex(q.lt||'')||+Math.abs(l).toFixed(2)+'^{\\circ}','r'); arc3('ala'+i,t=>pos3(l,t),0,b,textTex(q.bt||'')||+Math.abs(b).toFixed(2)+'^{\\circ}','b'); } });
  Object.assign(X,Object.fromEntries(Object.entries(eqp).filter(([k])=>!X[k])));
  if(S.arcs.trim())S.arcs.split(/[,，、;；\s]+/).filter(Boolean).forEach((w,i)=>{ const m=w.match(/[A-Z]\d?'*/g)||[],p=X[m[0]],q=X[m[1]]; if(m.length!==2||!p||!q){h.errs.arcs='「'+w+'」裡有還沒放的點';return;} if(m.includes('O')){h.add('ar'+i,[pt(P(p)),pt(P(q))],{c:'g',w:2,d:'d'});return;}
      const c=Math.max(-1,Math.min(1,dt(p,q))),T=Math.acos(c); if(Math.PI-T<1e-6){h.errs.arcs='「'+w+'」在球的兩端，最短的路不只一條';return;} if(T>1e-6)run('ar'+i,t=>{const s=Math.sin(T);return p.map((v,k)=>(Math.sin((1-t)*T)*v+Math.sin(t*T)*q[k])/s);},0,1,{c:'o',w:3}); });
  if(needO){dot('O',pt([0,0]),false,{w:2});lab('n:O',{tex:'O',at:[pt([0,0])],dirs:['sw','w','nw','s','se']});}
  Object.entries(eqp).forEach(([k,p])=>{dot(k,pt(P(p)),false,{w:2});lab('n:'+k,{tex:k.length>1?k[0]+'_{'+k.slice(1)+'}':k,at:[pt(P(p))],dirs:['s','se','sw','e','w']});});
  S.pts.forEach((q,i)=>{const n=q.n.trim(),l=V(q.lo,180,'pts.'+i+'.lo')*(q.ld==='W'?-1:1),b=V(q.la,90,'pts.'+i+'.la')*(q.bd==='S'?-1:1),p=pos3(l,b);dot('p'+i,pt(P(p)),false,{w:2});if(n)lab('n:p'+i,{tex:textTex(n)+(q.t?`(${dirT(S,Math.abs(b),b<0?'S':'N')},${dirT(S,Math.abs(l),l<0?'W':'E')})`:''),at:[pt(P(p))],dirs:P(p)[0]<0?['nw','w','n','ne','sw','e']:['ne','e','n','nw','se','w']});});
  return G2(u); };

/* ===== 透視圖 ===== */
KIND.persp=(h,S)=>{ const {rd,add,pt,lab,dot,st,area}=h, u=S.u, T=S.vt, n=(k,t)=>rd(k,S.get?0:k.split('.').reduce((a,b)=>a[b],S),t).v, V=[n('vx'),n('vy')], xs=[], X=p=>{xs.push(p[0]);return p;}, L=(id,p,q,s,x)=>add(id,[pt(X(p)),pt(X(q))],s,x), aux={c:'y',w:1,d:'d'};
  const nm=(s,ps,cen)=>{const L=(String(s||'').match(/[A-Za-z]\d*'*/g)||[]);ps.forEach((p,i)=>{if(L[i]&&p)lab('n:'+L[i],{tex:L[i].replace(/(\d+)/,'_{$1}'),at:[pt(p)],ang:Math.atan2(p[1]-cen[1],p[0]-cen[0]),gap:.08});});};
  const hid=(id,p,q,s={w:2})=>S.hid==='n'?0:L(id,p,q,{...s,...(S.hid==='d'?{d:'d',w:1}:{})},{round:1}), sol=(id,p,q)=>L(id,p,q,{w:2},{round:1});
  if(T==='one'){ S.boxes.forEach((b,i)=>{ const x=n(`boxes.${i}.x`),y=n(`boxes.${i}.y`),w=n(`boxes.${i}.w`,POS),k=n(`boxes.${i}.h`,POS),t=b.t/100,F=[[x,y],[x+w,y],[x+w,y+k],[x,y+k]],B=F.map(p=>lerp(p,V,t)); const o='b'+i, vis=[V[1]<y-1e-9,V[0]>x+w+1e-9,V[1]>y+k+1e-9,V[0]<x-1e-9]; // 下、右、上、左 四個側面看不看得到
      if(S.fill)area(o+'s',[F.map(p=>pt(p))],{c:'b',f:'l'}); if(S.aux)F.forEach((p,j)=>L(o+'a',B[j],V,aux));
      for(let j=0;j<4;j++){const k2=(j+1)%4,ok=vis[j];(ok?sol:hid)(o+'k'+j,B[j],B[k2]);const a=vis[j]||vis[(j+3)%4];(a?sol:hid)(o+'d'+j,F[j],B[j]);}
      F.forEach((p,j)=>sol(o+'f'+j,p,F[(j+1)%4])); const c=lerp(lerp(F[0],F[2],.5),lerp(B[0],B[2],.5),.5); nm(b.n,[...F,...B],c); dot(o+'h',pt(F[0]),false,{},{h:'b'+i,ghost:1,mk:1,id:o+'h'}); dot(o+'t',pt(B[2]),false,{},{h:'t'+i,ghost:1,mk:1}); dot(o+'c',pt(F[2]),false,{},{h:'c'+i,ghost:1,mk:1}); }); }
  else if(T==='two'){ const W=[n('wx'),V[1]],x=n('ex'),y=n('ey'),k=n('eh',POS),a=S.t1/100,b=S.t2/100,p=[x,y],q=[x,y+k],l=[lerp(p,V,a),lerp(q,V,a)],r=[lerp(p,W,b),lerp(q,W,b)],X2=(a,b,c,d)=>{const u1=[b[0]-a[0],b[1]-a[1]],v=[d[0]-c[0],d[1]-c[1]],z=u1[0]*v[1]-u1[1]*v[0],t=((c[0]-a[0])*v[1]-(c[1]-a[1])*v[0])/z;return [a[0]+u1[0]*t,a[1]+u1[1]*t];};
    if(!(V[0]<x&&W[0]>x))h.errs.ex='最近的稜要放在兩個消失點中間'; const m=[X2(l[0],W,r[0],V),X2(l[1],W,r[1],V)],top=V[1]>y+k+1e-9,bot=V[1]<y-1e-9, okm=m.every(z=>z.every(isFinite));
    if(S.fill)area('s',[[q,l[1],l[0],p].map(z=>pt(z))],{c:'b',f:'l'}); if(S.aux){for(const j of [0,1]){L('a',l[j],V,aux);L('a',r[j],W,aux);if(okm&&(j?top:bot)){L('a2',m[j],W,aux);L('a2',m[j],V,aux);}}}
    if(okm){(top?sol:hid)('k0',l[1],m[1]);(top?sol:hid)('k1',r[1],m[1]);(bot?sol:hid)('k2',l[0],m[0]);(bot?sol:hid)('k3',r[0],m[0]);hid('k4',m[0],m[1]);}
    sol('e',p,q);sol('e1',l[0],l[1]);sol('e2',r[0],r[1]);sol('d0',p,l[0]);sol('d1',q,l[1]);sol('d2',p,r[0]);sol('d3',q,r[1]);
    const c=okm?lerp(p,m[1],.5):lerp(p,q,.5); nm(S.nm2,[p,r[0],m[0],l[0],q,r[1],m[1],l[1]],c); [['e0',p,'e'],['e9',q,'eh'],['tl',l[1],'t1'],['tr',r[1],'t2']].forEach(z=>dot('h'+z[0],pt(z[1]),false,{},{h:z[2],ghost:1,mk:1}));
    X(W);dot('W',pt(W),false,{c:'r',w:2},{h:'W'});if(S.vn2.trim())lab('n:W',{tex:textTex(S.vn2),at:[pt(W)],dirs:['n','ne','e','s'],c:st('W',{c:'r'}).c}); }
  else { const y=n('gy'),A=[n('ax'),y],B=[n('bx'),y],N=Math.max(1,Math.min(30,Math.round(n('num',rule(v=>v>=1&&v<=30,'請填 1 到 30'))))),t=S.gap/100,dl=t/(1-t),f=k=>k*dl/(1+k*dl),l=k=>lerp(A,V,f(k)),r=k=>lerp(B,V,f(k));
    if(Math.abs(V[1]-y)<.05)h.errs.gy='要比地平線低一點';
    const far=S.far?1:f(N), sg=T==='pole'?S.sd:'b';
    if(T==='floor'){const m=Math.max(1,Math.min(20,Math.round(n('col',rule(v=>v>=1&&v<=20,'請填 1 到 20')))));if(S.fill)for(let i=0;i<m;i++)for(let k=0;k<N;k++)if((i+k)%2===0){const a=lerp(A,B,i/m),b=lerp(A,B,(i+1)/m);area('ck',[[lerp(a,V,f(k)),lerp(b,V,f(k)),lerp(b,V,f(k+1)),lerp(a,V,f(k+1))].map(z=>pt(z))],{c:'y',f:'l'});}
      for(let i=0;i<=m;i++){const a=lerp(A,B,i/m);L('rl',a,lerp(a,V,f(N)),{w:2});if(S.aux)L('a',lerp(a,V,f(N)),V,aux);} for(let k=0;k<=N;k++)L('tie',l(k),r(k),{w:k===0||k===N?2:1}); }
    else { if(sg!=='r'){L('rl',A,lerp(A,V,far),{w:T==='rail'?3:1});if(S.aux&&!S.far)L('a',l(N),V,aux);} if(sg!=='l'){L('rl',B,lerp(B,V,far),{w:T==='rail'?3:1});if(S.aux&&!S.far)L('a',r(N),V,aux);}
      if(T==='rail'){ if(S.tie)for(let k=0;k<=N;k++){const o=S.ov/100,a=l(k),b=r(k),w=b[0]-a[0];L('tie',[a[0]-w*o,a[1]],[b[0]+w*o,b[1]],{w:2});} }
      else { const H=n('ph',POS);for(const [z,g] of [['l',l],['r',r]])if(sg==='b'||sg===z){for(let k=0;k<=N;k++){const p=g(k),q=[p[0],p[1]+H*(1-f(k))];L('pl'+k,p,q,{w:k<2?3:k<4?2:1});}const g0=g(0),q=[g0[0],g0[1]+H];if(S.aux)L('a',q,V,aux);if(z===(sg==='r'?'r':'l'))dot('hp',pt(q),false,{},{h:'ph',ghost:1,mk:1});} } }
    if(S.dia){ // 等間隔的作圖法：中線＋對角線
      if(T==='pole'){const H=n('ph',POS),g=sg==='r'?r:l,z=k=>[g(k)[0],g(k)[1]+H*(1-f(k))],m=k=>lerp(g(k),z(k),.5);L('mid',m(0),V,{c:'g',w:1,d:'d'});for(let k=0;k+2<=N;k++)L('dia',z(k),g(k+2),{c:'o',w:1,d:'d'});}
      else {L('mid',lerp(A,B,.5),V,{c:'g',w:1,d:'d'});for(let k=0;k+2<=N;k++)L('dia',l(k),r(k+2),{c:'o',w:1,d:'d'});} }
    const Q=s=>String(s||'').match(/[A-Za-z]\d*'*/g)||[]; if(sg!=='r')Q(S.ln).slice(0,N+1).forEach((s,k)=>{dot('pa'+k,pt(l(k)),false,{w:1});lab('n:'+s,{tex:s.replace(/(\d+)/,'_{$1}'),at:[pt(l(k))],dirs:['w','nw','sw']});}); if(sg!=='l')Q(S.rn).slice(0,N+1).forEach((s,k)=>{dot('pb'+k,pt(r(k)),false,{w:1});lab('n:'+s,{tex:s.replace(/(\d+)/,'_{$1}'),at:[pt(r(k))],dirs:['e','ne','se']});});
    [['A',A],['B',B]].forEach(z=>dot('h'+z[0],pt(z[1]),false,{},{h:z[0],ghost:1,mk:1})); dot('hg',pt(sg==='r'?r(1):l(1)),false,{},{h:'gap',ghost:1,mk:1}); }
  X(V); if(S.hor){const a=Math.min(...xs)-.6,b=Math.max(...xs)+.6;add('hor',[pt([a,V[1]]),pt([b,V[1]])],{c:'g',w:1});if(S.horn)lab('horl',{tex:'\\text{地平線}',at:[pt([b,V[1]]),pt([a,V[1]])],dirs:['e','w'],gap:.1,c:st('hor',{c:'g'}).c});}
  dot('V',pt(V),false,{c:'r',w:2},{h:'V'}); if(S.vn.trim())lab('n:V',{tex:textTex(S.vn),at:[pt(V)],dirs:['n','ne','nw','e','w','s'],c:st('V',{c:'r'}).c});
  return G2(u); };

/* ===== 用方程式畫曲線 ===== */
const sw=s=>String(s).replace(/θ|theta/g,'t').replace(/(^|[^a-z])t(?=(?:sin|cos|tan|sqrt|log|ln|abs|pi)|[^a-z]|$)/gi,'$1x'), tv=(s,v)=>s.replace(/(^|[^\\a-z])x(?![a-z])/g,(m,a)=>a+v);
const norm=s=>s.replace(/≤|≦/g,'<=').replace(/≥|≧/g,'>=').replace(/＜/g,'<').replace(/＞/g,'>').replace(/＝/g,'=');
// 標記方格：把 F=0 的位置連成線；box 有值時，範圍外當成負的，圍成可以塗色的區域
function trace(F,x0,x1,y0,y1,shut){ const n=140,m=Math.max(40,Math.min(280,Math.round(n*(y1-y0)/(x1-x0)))),dx=(x1-x0)/n,dy=(y1-y0)/m,V=[]; for(let i=0;i<=n;i++){V.push([]);for(let j=0;j<=m;j++){let v=F(x0+i*dx,y0+j*dy);if(shut&&(i===0||j===0||i===n||j===m))v=v>=0?-1e-9:v;V[i].push(v);}}
  const pc=new Map(),edge=(i,j,d)=>{const k=i+','+j+','+d;if(pc.has(k))return pc.get(k);let a=[x0+i*dx,y0+j*dy],b=d?[a[0],a[1]+dy]:[a[0]+dx,a[1]],fa=V[i][j],fb=d?V[i][j+1]:V[i+1][j],r=null;if(isFinite(fa)&&isFinite(fb)&&(fa>=0)!==(fb>=0)){const M=Math.max(Math.abs(fa),Math.abs(fb));let p=a,q=b,s=fa>=0,z=0;for(let c=0;c<40;c++){const o=[(p[0]+q[0])/2,(p[1]+q[1])/2];z=F(o[0],o[1]);if(!isFinite(z))break;(z>=0)===s?p=o:q=o;}if(shut||isFinite(z)&&Math.abs(z)<=M*1.01+1e-12&&Math.abs(z)<Math.max(1e-6,M*.2))r={k,p:[(p[0]+q[0])/2,(p[1]+q[1])/2]};}pc.set(k,r);return r;};
  const nb=new Map(),con=(a,b)=>{if(!a||!b)return;for(const [p,q] of [[a,b],[b,a]]){if(!nb.has(p.k))nb.set(p.k,{p,L:[]});nb.get(p.k).L.push(q.k);}};
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const E=[edge(i,j,0),edge(i+1,j,1),edge(i,j+1,0),edge(i,j,1)],Q=E.filter(Boolean);if(Q.length===2)con(Q[0],Q[1]);else if(Q.length===4){const c=F(x0+(i+.5)*dx,y0+(j+.5)*dy)>=0;if(c===(V[i][j]>=0)){con(E[0],E[1]);con(E[2],E[3]);}else{con(E[0],E[3]);con(E[1],E[2]);}}}
  const used=new Set(),out=[],go=k=>{const L=[];let cur=k,prev=null;while(cur&&!used.has(cur)){used.add(cur);const z=nb.get(cur);L.push(z.p.p);const nx=z.L.find(q=>!used.has(q));prev=cur;cur=nx;}return {L,end:prev};};
  for(const [k,z] of nb)if(z.L.length===1&&!used.has(k))out.push(go(k).L); for(const [k] of nb)if(!used.has(k)){const {L,end}=go(k);if(L.length>2&&nb.get(end).L.includes(k))L.push(L[0]);out.push(L);} return out.filter(L=>L.length>1); }
// 直的地方少留幾個點，轉角保留
function thin(L,e,u){ const keep=new Set([0,L.length-1]),S=[[0,L.length-1]]; if(L.length>3&&Math.hypot(L[0][0]-L[L.length-1][0],L[0][1]-L[L.length-1][1])<1e-9){let b=0,k=0;L.forEach((p,i)=>{const d=Math.hypot((p[0]-L[0][0])*u[0],(p[1]-L[0][1])*u[1]);if(d>b){b=d;k=i;}});keep.add(k);S.length=0;S.push([0,k],[k,L.length-1]);}
  while(S.length){const [a,b]=S.pop();let m=0,k=-1;const p=L[a],q=L[b],dx=(q[0]-p[0])*u[0],dy=(q[1]-p[1])*u[1],l=Math.hypot(dx,dy)||1e-9;for(let i=a+1;i<b;i++){const d=Math.abs((L[i][0]-p[0])*u[0]*dy-(L[i][1]-p[1])*u[1]*dx)/l;if(d>m){m=d;k=i;}}if(m>e){keep.add(k);S.push([a,k],[k,b]);}} return L.filter((_,i)=>keep.has(i)); }
KIND.eq=(h,S)=>{ const A=axes(h,S.ax),{pt,lab,errs,st,area,rd,dot}=h,{x0,x1,y0,y1,unit}=A,CC=['b','r','g','o','p','n']; const inb=p=>p[0]>=x0-1e-9&&p[0]<=x1+1e-9&&p[1]>=y0-1e-9&&p[1]<=y1+1e-9;
  S.items.forEach((q,i)=>{ const id='c'+i,p='items.'+i+'.',c=CC[i%6]; let R=[],T='',d='s'; try{
      if(q.t==='im'){ if(!q.e.trim())return; const m=norm(q.e).split(/(<=|>=|<|>|=)/); if(m.length!==3)throw Error('請寫成等式，例如 x^2+y^2=4'); const l=parse(m[0],1),r=parse(m[2],1),op=m[1],sg=op[0]==='<'?-1:1,F=(x,y)=>sg*(at2(l,x,y)-at2(r,x,y)); if(op==='<'||op==='>')d='d';
        R=trace(F,x0,x1,y0,y1); T=tex(simp(l))+({'<=':'\\le ','>=':'\\ge '}[op]||op)+tex(simp(r)); if(op!=='='){const K=trace(F,x0,x1,y0,y1,1).map(L=>thin(L,.006,unit)).filter(L=>L.length>3);if(K.length)area(id+'f',K.map(L=>L.slice(0,-1).map(z=>pt(z))),{c,f:'l'});}
        if(!R.length&&op==='=')errs[p+'e']='在目前的範圍裡畫不到，請調整坐標軸範圍或檢查式子'; }
      else { const fld=q.t==='pa'?['x','y']:['r'],E=fld.map(k=>{try{return parse(sw(q[k]));}catch(e){errs[p+k]=e.message;return null;}}); const a=rd(p+'a',q.a).v,b=rd(p+'b',q.b).v; if(E.includes(null))return; if(!(b>a)){errs[p+'b']='要比前面大';return;}
        const N=Math.min(2400,Math.max(400,Math.ceil((b-a)*60))),f=t=>{if(q.t==='pa')return E.map(e=>Fig.at(e,t));const r=Fig.at(E[0],t);return [r*Math.cos(t),r*Math.sin(t)];}; let cur=[],pr=null; for(let k=0;k<=N;k++){const t=a+(b-a)*k/N,v=f(t),ok=v.every(isFinite)&&inb(v);if(ok){if(!cur.length&&pr&&k){let lo=t-(b-a)/N,hi=t;for(let z=0;z<30;z++){const o=(lo+hi)/2,w=f(o);w.every(isFinite)&&inb(w)?hi=o:lo=o;}cur.push(f(hi));}cur.push(v);}else if(cur.length){let lo=t-(b-a)/N,hi=t;for(let z=0;z<30;z++){const o=(lo+hi)/2,w=f(o);w.every(isFinite)&&inb(w)?lo=o:hi=o;}cur.push(f(lo));R.push(cur);cur=[];}pr=v;} if(cur.length>1)R.push(cur);
        T=q.t==='pa'?'\\left\\{\\begin{array}{l}x='+tv(tex(simp(E[0])),'t')+'\\\\y='+tv(tex(simp(E[1])),'t')+'\\end{array}\\right.':'r='+tv(tex(simp(E[0])),'\\theta '); if(!R.length)errs[p+fld[0]]='在目前的範圍裡畫不到，請調整坐標軸範圍'; }
    }catch(e){errs[p+(q.t==='pa'?'x':q.t==='po'?'r':'e')]=e.message;return;}
    R=R.map(L=>thin(L,.004,unit)); R.forEach(L=>h.add(id,L.map(z=>pt(z)),{c,w:3,d},{round:d==='s'}));
    if(q.l&&R.length){const all=R.slice().sort((a,b)=>b.length-a.length)[0],pk=f=>all.reduce((a,b)=>f(b)>f(a)?b:a),s=[pk(z=>z[0]+z[1]),pk(z=>z[0]),pk(z=>z[1]),pk(z=>z[1]-z[0]),pk(z=>z[0]-z[1]),pk(z=>-z[1]),pk(z=>-z[0])];lab(id+'l',{tex:T,at:s.map(z=>pt(z)),dirs:['ne','e','n','se','nw','s','w','sw'],gap:.12,late:1,c:st(id,{c}).c});} });
  S.pts.forEach((q,i)=>{const x=rd(`pts.${i}.x`,q.x),y=rd(`pts.${i}.y`,q.y);dot('p'+i,pt([x.v,y.v]),false,{w:2});const n=textTex(q.n||''),t=n+(q.c?'('+x.tex+','+y.tex+')':'');if(t)lab('n:p'+i,{tex:t,at:[pt([x.v,y.v])],dirs:['ne','nw','se','sw','n','s']});});
  A.finish(); return A; };

/* ---------- 預設條件 ---------- */
const AX=FigUI.DEFS().conic.ax, C=o=>({pos:{},txt:{},st:{},fs:12,...o});
Object.assign(FigUI.MORE,{
 globe:()=>C({size:6,az:50,el:20,lf:'zh',back:'dash',eqt:true,eql:true,axis:true,pole:true,ctr:true,net:'0',lats:[],lons:[{v:'0',d:'E',l:true}],pts:[{n:'P',lo:'60',ld:'E',la:'40',bd:'N',g:true,a:true,t:false,lt:'',bt:''}],arcs:''}),
 persp:()=>C({vt:'one',u:.8,vx:'5',vy:'4',vn:'V',hor:true,horn:true,aux:true,hid:'d',fill:false,boxes:[{x:'-3',y:'0',w:'3',h:'2',t:40,n:'ABCD'}],wx:'6.5',vn2:'V_2',ex:'0',ey:'0',eh:'2.5',t1:40,t2:35,nm2:'',gy:'0',ax:'-3',bx:'3',num:'6',gap:30,far:true,tie:true,ov:15,col:'4',ph:'3',sd:'l',dia:false,ln:'',rn:''}),
 eq:()=>C({size:7.2,items:[{t:'im',e:'x^2+y^2=4',x:'3cos(t)',y:'2sin(t)',r:'2+2cos(θ)',a:'0',b:'2pi',l:true}],pts:[],ax:{...AX,x0:'-3.5',x1:'4.5',y0:'-3.5',y1:'3.8'}}) });
Object.assign(FigUI.VAR,{persp:'vt'});
/* ---------- 右邊的欄位 ---------- */
const NS=(p,a,b)=>seg(p,[[a,{N:'北緯',E:'東經'}[a]],[b,{S:'南緯',W:'西經'}[b]]],'方向'), vp=(t='消失點')=>row(t,mi('vn','s','V')+'('+inp('vx','s')+','+inp('vy','s')+')')+err('vx','vy');
Object.assign(FigUI.PANEL,{
 globe:S=>fs('球面上的點',S.pts.map((q,i)=>`<div class="r">${mi(`pts.${i}.n`,'s','名稱')}<button class="p x2" data-rm="pts.${i}" aria-label="刪掉這個點" title="刪掉">✕</button></div>${row('經度',NS(`pts.${i}.ld`,'E','W')+inp(`pts.${i}.lo`,'s')+'°')}${row('緯度',NS(`pts.${i}.bd`,'N','S')+inp(`pts.${i}.la`,'s')+'°')}${err(`pts.${i}.lo`,`pts.${i}.la`)}${chk(`pts.${i}.g`,'畫這點的經線、緯線')}${chk(`pts.${i}.a`,'標經度角、緯度角')}${chk(`pts.${i}.t`,'寫出經緯度')}${q.a?row('角上改寫',mi(`pts.${i}.lt`,'s','經度')+mi(`pts.${i}.bt`,'s','緯度')):''}`).join('<hr>')+add('pts','再加一點')+note('0° 經線和赤道的交點是 A，P 投影到赤道上的點是 Q。'))
  +fs('連線',row('球面上',inp('arcs','w','例如 PQ, AP'))+err('arcs')+note('兩點之間沿著球面最短的路（大圓弧）。N、S 是南北極，OP 會畫直的半徑。'))
  +fs('緯線',S.lats.map((q,i)=>`<div class="r">${NS(`lats.${i}.d`,'N','S')}${inp(`lats.${i}.v`,'s')}°${rm('lats.'+i)}</div>${chk(`lats.${i}.l`,'寫名稱')}${err(`lats.${i}.v`)}`).join('')+add('lats','加一條緯線'))
  +fs('經線',S.lons.map((q,i)=>`<div class="r">${NS(`lons.${i}.d`,'E','W')}${inp(`lons.${i}.v`,'s')}°${rm('lons.'+i)}</div>${chk(`lons.${i}.l`,'寫名稱')}${err(`lons.${i}.v`)}`).join('')+add('lons','加一條經線'))
  +fs('球',chk('eqt','赤道')+(S.eqt?chk('eql','寫「赤道」'):'')+chk('axis','地軸')+chk('pole','南北極')+chk('ctr','球心 O')+row('經緯網',seg('net',[['0','不畫'],['30','每 30°'],['45','每 45°']],'經緯網'))+row('背面的線',seg('back',[['dash','虛線'],['none','不畫']],'背面的線'))+row('寫法',seg('lf',[['zh','北緯 30°'],['en','30°N'],['num','30°']],'經緯度的寫法')))
  +fs('視角',row('左右轉',rng('az',0,360,1,'左右轉'))+row('上下看',rng('el',-85,85,1,'上下看'))+note('也可以直接在圖上拖。'))+size(3,12),
 persp:S=>{ const t=S.vt, end=fs('畫法',chk('hor','地平線')+(S.hor?chk('horn','寫「地平線」'):'')+chk('aux','連到消失點的輔助線')+(t==='one'||t==='two'?row('被擋住的',seg('hid',[['d','虛線'],['n','不畫'],['s','實線']],'被擋住的線'))+chk('fill',t==='one'?'正面塗色':'左面塗色'):t==='floor'?chk('fill','黑白相間'):'')+row('放大縮小',rng('u',.3,1.6,.05,'放大縮小'))+row('字級',seg('fs',[[10,'10'],[12,'12'],[14,'14']],'字級')));
  if(t==='one')return fs('消失點',vp('名稱、位置')+note('圖上的消失點和藍色小圓點都可以拖。'))+fs('長方體',S.boxes.map((b,i)=>`${S.boxes.length>1?`<div class="r"><b>第 ${i+1} 個</b>${rm('boxes.'+i)}</div>`:''}${row('正面','寬'+inp(`boxes.${i}.w`,'s')+'高'+inp(`boxes.${i}.h`,'s'))}${row('左下角','('+inp(`boxes.${i}.x`,'s')+','+inp(`boxes.${i}.y`,'s')+')')}${row('往後多深',rng(`boxes.${i}.t`,5,95,1,'往後多深'))}${row('頂點名稱',inp(`boxes.${i}.n`,'w','ABCD 或 ABCDEFGH'))}${err(...'whxy'.split('').map(k=>`boxes.${i}.${k}`))}`).join('<hr>')+add('boxes','再加一個，共用消失點')+note('名稱從正面左下角開始，逆時針；前四個是正面，後四個是後面。消失點放在正面裡、「被擋住的」選實線，就變成房間。'))+end;
  if(t==='two')return fs('兩個消失點',vp('左邊')+row('右邊',mi('vn2','s','名稱')+'橫的位置'+inp('wx','s'))+err('wx')+note('兩個消失點在同一條地平線上，拖一個，另一個的高度會跟著。'))+fs('長方體',row('最近的稜','('+inp('ex','s')+','+inp('ey','s')+')')+row('高',inp('eh','s'))+err('ex','ey','eh')+row('左邊多深',rng('t1',5,90,1,'左邊多深'))+row('右邊多深',rng('t2',5,90,1,'右邊多深'))+row('頂點名稱',inp('nm2','w','例如 ABCDEFGH'))+note('名稱從最近的下面那點開始，往右繞一圈，再到上面。'))+end;
  return fs('消失點',vp('名稱、位置')+note('圖上的消失點和藍色小圓點都可以拖。'))+fs({rail:'鐵軌',pole:'電線桿、路樹',floor:'地磚'}[t],row('最前面','左'+inp('ax','s')+'右'+inp('bx','s'))+row('高低',inp('gy','s'))+err('ax','bx','gy')+row(t==='floor'?'往後幾排':'往後幾格',inp('num','s'))+err('num')+(t==='floor'?row('一排幾塊',inp('col','s'))+err('col'):'')+row('第一格多深',rng('gap',5,70,1,'第一格多深'))+(t==='rail'?chk('tie','枕木')+chk('far','畫到消失點')+(S.tie?row('枕木超出',rng('ov',0,40,1,'枕木超出')):''):'')+(t==='pole'?row('高',inp('ph','s'))+err('ph')+row('畫在',seg('sd',[['l','左邊'],['r','右邊'],['b','兩邊']],'畫在'))+chk('far','底線畫到消失點'):'')+chk('dia','畫等間隔的作圖線')+note('後面每一格是照實際等距離算出來的，越遠越密。'))+fs('點的名稱',row('左邊',inp('ln','w','例如 A, B, C, D'))+row('右邊',inp('rn','w'))+note('從最前面往後排。'))+end; },
 eq:S=>fs('曲線',S.items.map((q,i)=>`<div class="r">${seg(`items.${i}.t`,[['im','x、y 的式子'],['pa','參數式'],['po','極坐標']],'式子的種類')}${S.items.length>1?rm('items.'+i):''}</div>${q.t==='im'?`<div class="r">${inp(`items.${i}.e`,'w','例如 x^2+y^2=4')}</div>${err(`items.${i}.e`)}`:q.t==='pa'?`<div class="r">${eq('x =')}${inp(`items.${i}.x`,'w')}</div>${err(`items.${i}.x`)}<div class="r">${eq('y =')}${inp(`items.${i}.y`,'w')}</div>${err(`items.${i}.y`)}`:`<div class="r">${eq('r =')}${inp(`items.${i}.r`,'w')}</div>${err(`items.${i}.r`)}`}${q.t==='im'?'':row((q.t==='pa'?'t':'θ')+' 從',inp(`items.${i}.a`,'s')+'到'+inp(`items.${i}.b`,'s'))+err(`items.${i}.a`,`items.${i}.b`)}${chk(`items.${i}.l`,'標出式子')}`).join('<hr>')+(S.items.length<6?add('items','再加一條曲線'):'')+note('平方打 ^2，根號打 sqrt( )，圓周率打 pi。參數用 t，角度用 θ 或 t。等號改成 &lt;= 或 &gt;= 會塗滿那一邊。'))
  +fs('從常見的曲線挑',`<div class="g">${SAMPLE.map((q,i)=>`<button class="p" data-act="eq${i}">${q[0]}</button>`).join('')}</div>`+note('會換掉最後一條曲線，並把範圍調到剛好。'))
  +fs('標點',S.pts.map((q,i)=>`<div class="r fr">${mi(`pts.${i}.n`,'s','名稱')}(${inp(`pts.${i}.x`,'s')},${inp(`pts.${i}.y`,'s')})${rm('pts.'+i)}</div>${chk(`pts.${i}.c`,'寫出坐標')}${err(`pts.${i}.x`,`pts.${i}.y`)}`).join('')+add('pts','加一個點'))+size() });
const SAMPLE=[['圓',{t:'im',e:'(x-1)^2+(y-1)^2=4'},[-2.5,4.5,-2.5,4.5]],['斜的橢圓',{t:'im',e:'x^2-xy+y^2=4'},[-3.5,4,-3.5,3.8]],['絕對值菱形',{t:'im',e:'|x|+|y|=2'},[-3.5,4,-3,3.5]],['兩條直線',{t:'im',e:'x^2-y^2=0'},[-3.5,4,-3,3.5]],['橢圓參數式',{t:'pa',x:'3cos(t)',y:'2sin(t)',a:'0',b:'2pi'},[-4,4.8,-3,3.6]],['擺線',{t:'pa',x:'t-sin(t)',y:'1-cos(t)',a:'0',b:'4pi'},[-1,13.5,-1,3.5]],['星形線',{t:'pa',x:'3cos(t)^3',y:'3sin(t)^3',a:'0',b:'2pi'},[-4,4.5,-3.8,4]],['心形線',{t:'po',r:'2+2cos(θ)',a:'0',b:'2pi'},[-2,5.2,-3.5,3.8]],['三瓣玫瑰',{t:'po',r:'3sin(3θ)',a:'0',b:'pi'},[-3.8,4.2,-3.8,3.2]],['四瓣玫瑰',{t:'po',r:'3sin(2θ)',a:'0',b:'2pi'},[-3.5,4,-3.5,3.8]],['螺線',{t:'po',r:'θ/2',a:'0',b:'6pi'},[-10,11,-9.5,10]]];
SAMPLE.forEach((q,i)=>{FigUI.ACT['eq'+i]=S=>{Object.assign(S.items[S.items.length-1],q[1]);[S.ax.x0,S.ax.x1,S.ax.y0,S.ax.y1]=q[2].map(String);S.ax.dx=S.ax.dy=q[2][1]-q[2][0]>16?'2':'1';delete S.txt['c'+(S.items.length-1)+'l'];};});
/* ---------- 新增一列、拖曳、名稱 ---------- */
const nx=(L,s)=>[...s].find(c=>!L.some(p=>p.n===c))||'';
Object.assign(FigUI.TPL,{'globe.lats':()=>({v:'30',d:'N',l:true}),'globe.lons':()=>({v:'90',d:'E',l:true}),'globe.pts':S=>({n:nx(S.pts,'PRTUVW'),lo:'20',ld:'E',la:'50',bd:'N',g:true,a:false,t:false,lt:'',bt:''}),'persp.boxes':S=>{const n=S.boxes.length,b=S.boxes[n-1],o={...b,n:''},f=(p,q,v)=>String(+(2*num(S[v])-num(b[p])-num(b[q])).toFixed(2));if(n%2)o.x=f('x','w','vx');else o.y=f('y','h','vy');return o;},'eq.items':()=>({t:'im',e:'y=x',x:'t',y:'t^2',r:'2',a:'0',b:'2pi',l:true}),'eq.pts':S=>({n:nx(S.pts,'PQRABC'),x:'1',y:'1',c:true})});
Object.assign(FigUI.MAX,{'globe.lats':8,'globe.lons':8,'globe.pts':5,'persp.boxes':4,'eq.items':6});
const g=v=>String(+(Math.round(v*4)/4).toFixed(2)), num=s=>{try{return Fig.value(s).v;}catch(e){return 0;}}, cl=(v,a,b)=>Math.round(Math.max(a,Math.min(b,v)));
FigUI.DRAG.persp=(S,h,p)=>{ const V=[num(S.vx),num(S.vy)],W=[num(S.wx),V[1]],pr=(a,b)=>{const v=[b[0]-a[0],b[1]-a[1]];return ((p[0]-a[0])*v[0]+(p[1]-a[1])*v[1])/(v[0]**2+v[1]**2)*100;}; if(h==='V'){S.vx=g(p[0]);S.vy=g(p[1]);} else if(h==='W'){S.wx=g(p[0]);S.vy=g(p[1]);} else if(S.vt==='one'){const b=S.boxes[+h[1]],x=num(b.x),y=num(b.y);if(h[0]==='b'){b.x=g(p[0]);b.y=g(p[1]);}else if(h[0]==='c'){b.w=g(Math.max(.25,p[0]-x));b.h=g(Math.max(.25,p[1]-y));}else b.t=cl(pr([x+num(b.w),y+num(b.h)],V),5,95);}
  else if(h==='e'){S.ex=g(p[0]);S.ey=g(p[1]);} else if(h==='eh')S.eh=g(Math.max(.25,p[1]-num(S.ey))); else if(h==='t1'||h==='t2')S[h]=cl(pr([num(S.ex),num(S.ey)+num(S.eh)],h==='t1'?V:W),5,90);
  else if(h==='A'||h==='B'){S[h==='A'?'ax':'bx']=g(p[0]);S.gy=g(Math.min(p[1],V[1]-.5));} else if(h==='ph')S.ph=g(Math.max(.25,p[1]-num(S.gy))); else if(h==='gap')S.gap=cl(pr([num(S.vt==='pole'&&S.sd==='r'?S.bx:S.ax),num(S.gy)],V),5,70); };
Object.assign(FigUI.HINT,{globe:'在圖上拖曳可以轉動球。',persp:'消失點和藍色小圓點都可以拖。'});
const nmG=[[/^la\d/,'緯線'],[/^lo\d|^gm/,'經線'],[/^gl/,'緯線'],[/^net/,'經緯網'],[/^eq[tl]/,'赤道'],[/^axs/,'地軸'],[/^alo/,'經度角'],[/^ala/,'緯度角'],[/^ar\d/,'球面上的連線'],[/^OP|^OQ|^OA/,'半徑'],[/^body/,'球'],[/^n:/,'名稱'],[/^(p\d|[NSOAQ])/,'點']], nmP=[[/^hor/,'地平線'],[/^n:/,'名稱'],[/^[VW]$/,'消失點'],[/^(b\d)?a2?$/,'輔助線'],[/^rl/,'往後的線'],[/^tie/,'橫線'],[/^pl/,'桿子'],[/^mid|^dia/,'作圖線'],[/^ck|s$/,'塗色'],[/^p[ab]/,'點']], nmE=[[/^c\df/,'塗色區'],[/^c\dl/,'方程式'],[/^c\d/,'曲線'],[/^n:/,'點的名稱'],[/^p\d/,'點']];
const grp=(id,F,isLab)=>{const k=id.replace(/\d+/g,'#'),n=x=>x.replace(/\d+/g,'#'),P=k.startsWith('n:')?x=>x.startsWith('n:'):x=>n(x)===k,L=[...new Set((isLab?F.L:F.P).filter(x=>!x.ghost).map(x=>x.id))].filter(P);return L.length>1?L:[];};
for(const [k,T] of [['globe',nmG],['persp',nmP],['eq',nmE]])FigUI.EXT[k]={name:id=>(T.find(q=>q[0].test(id))||[])[1]||(k==='persp'?'稜':null),extra:()=>'',group:grp,txt:()=>false};
}

/* ================================================================
   平行線與截線、兩圓、廣義角與單位圓、仰角俯角、空間中的線與面、展開圖、積木、圓餅圖、折線圖
   ================================================================ */
{
const {KIND,rule,POS,value,nice,niceTex,textTex}=Fig, {uni,sub,len,mid,angle,chev,out,degT,co,view3,axes}=Fig._k, {row,seg,chk,inp,mi,err,eq,note,fs,rng,add,rm,size}=FigUI.H, D=Math.PI/180;
const flat=u=>({unit:[u,u],proj:m=>[m[0]*u,m[1]*u],u}), pl=(p,v,k=1)=>[p[0]+v[0]*k,p[1]+v[1]*k], dir=a=>[Math.cos(a*D),Math.sin(a*D)], cross=(p,u,q,v)=>{const c=u[0]*v[1]-u[1]*v[0];return pl(p,u,((q[0]-p[0])*v[1]-(q[1]-p[1])*v[0])/c);};
const list=s=>String(s||'').split(/[,，、]/).map(t=>t.trim()), nm=(s,i)=>textTex(list(s)[i]||'');
const DG=(a,b,msg)=>rule(v=>v>a&&v<b,msg||`要在 ${a} 到 ${b} 之間`), INT=(a,b)=>rule(v=>Number.isInteger(v)&&v>=a&&v<=b,`請填 ${a} 到 ${b} 的整數`);
// 線段旁邊的字
const along=(h,id,t,a,b,side,c)=>{if(!t)return;const v=uni(sub(b,a)),w=[-v[1]*side,v[0]*side];h.lab(id,{tex:t,at:[h.pt(mid(a,b)),h.pt(pl(a,sub(b,a),.4)),h.pt(pl(a,sub(b,a),.6))],ang:Math.atan2(w[1],w[0]),gap:.09,c});};

/* ===== 平行線與截線 ===== */
KIND.trans=(h,S)=>{ const {rd,add,pt,lab,dot,st}=h, u=S.size/7, G=flat(u), T=rd('t',S.t,DG(10,170)).v;
  if(S.tv==='cut'){ const g=rd('gap',S.gap,POS).v, n=+S.n, tl=rd('tl',S.tl,DG(-40,40)).v, v=dir(T), X=[]; for(let i=0;i<n;i++){const o=cross([0,0],v,[0,-g*i],dir(i?tl:0)),w=dir(i?tl:0);X.push([o,w]);}
    const c=mid(X[0][0],X[n-1][0]); const E=X.map(([o,w])=>[cross([c[0]-3,0],[0,1],o,w),cross([c[0]+3,0],[0,1],o,w)]);
    E.forEach((e,i)=>{add('p'+i,e.map(q=>pt(q)),{w:2});if(S.par&&Math.abs(tl)<1e-9)chev(h,G,'par',pl(e[0],sub(e[1],e[0]),.8),e[1],1);lab('pn'+i,{tex:nm(S.ln,i),at:[pt(e[1])],dirs:['e','ne','se'],gap:.1,first:1});});
    const a=pl(X[0][0],v,.95),b=pl(X[n-1][0],v,-.95); add('m',[pt(b),pt(a)],{c:'b',w:2}); lab('mn',{tex:textTex(S.mn),at:[pt(a)],dirs:T<90?['ne','n','e']:['nw','n','w'],gap:.07,first:1,c:st('m',{c:'b'}).c});
    X.forEach(([o,w],i)=>{const W=k=>pl(o,k),R=[[v,[-w[0],-w[1]]],[w,v],[[-w[0],-w[1]],[-v[0],-v[1]]],[[-v[0],-v[1]],w]]; R.forEach(([p,q],k)=>{const id=i*4+k+1,B=uni([p[0]+q[0],p[1]+q[1]]),hot=list(S.angs).includes(String(id)),dg=Math.acos(Math.max(-1,Math.min(1,p[0]*q[0]+p[1]*q[1])))/D;
      if(hot)angle(h,G,'an'+id,W(p),o,W(q),{c:'r'}); if(S.num){const r=(dg<50?.62:dg<75?.46:.36)+(hot?.24:0);lab('q'+id,{tex:String(id),at:[pt(pl(o,B,r/u))],dirs:['c'],stay:1,first:1,c:hot?st('an'+id,{c:'r'}).c:'k'});}});});
    return G; }
  const t2=rd('t2',S.t2,DG(10,170)).v, d=list(S.d).filter(Boolean).map((q,i)=>{try{const v=value(q).v;if(!(v>0))throw 0;return v;}catch(e){h.errs.d='請填幾個大於 0 的數，例如 3, 2';return 1;}}); if(d.length<1)d.push(1); d.length=Math.min(d.length,4);
  const s=3.4/d.reduce((a,b)=>a+b,0), Y=[0]; d.forEach(q=>Y.push(Y[Y.length-1]-q*s)); const A=Y.map(y=>cross([0,Y[Y.length-1]/2],dir(T),[0,y],[1,0])), g=rd('gap',S.gap).v, B=Y.map(y=>cross([g,Y[Y.length-1]/2],dir(t2),[0,y],[1,0])), xs=[...A,...B].map(p=>p[0]), x0=Math.min(...xs)-.9, x1=Math.max(...xs)+.9;
  Y.forEach((y,i)=>{add('p'+i,[pt([x0,y]),pt([x1,y])],{w:2});if(S.par)chev(h,G,'par',[x1-.75,y],[x1,y],1);lab('pn'+i,{tex:nm(S.ln,i),at:[pt([x1,y])],dirs:['e'],gap:.1,first:1});});
  [[A,'m',S.mn,'A',S.na,S.s1,1],[B,'n',S.mn2,'B',S.nb,S.s2,-1]].forEach(([P,id,t,k,names,L,sd])=>{const v=uni(sub(P[0],P[P.length-1])),a=pl(P[0],v,.7),b=pl(P[P.length-1],v,-.7);add(id,[pt(b),pt(a)],{c:'b',w:2});lab(id+'n',{tex:textTex(t),at:[pt(a)],dirs:['n','ne','nw'],gap:.07,first:1,c:st(id,{c:'b'}).c});
    P.forEach((p,i)=>{if(!list(names)[i])return;dot(k+i,pt(p),false,{w:2});lab(k+i,{tex:nm(names,i),at:[pt(p)],dirs:sd>0?['nw','sw','ne','se']:['ne','se','nw','sw'],gap:.1});}); d.forEach((q,i)=>along(h,id+'s'+i,nm(L,i),P[i+1],P[i],sd));});
  return G; };

/* ===== 兩圓 ===== */
KIND.circ2=(h,S)=>{ const {rd,add,pt,lab,dot,st,notes}=h, R=rd('r1',S.r1,POS),Q=rd('r2',S.r2,POS),DD=rd('d',S.d,rule(v=>v>=0,'不能是負的')), a=R.v,b=Q.v,d=DD.v, x0=Math.min(-a,d-b),x1=Math.max(a,d+b), u=S.size/(x1-x0), G=flat(u), O=[0,0],P=[d,0], eps=1e-6;
  h.arc('c1',O,a,a,0,360,{w:3}); h.arc('c2',P,b,b,0,360,{w:3});
  const rel=d>a+b+eps?'外離':Math.abs(d-a-b)<=eps?'外切':d<eps&&Math.abs(a-b)<eps?'重合':d>Math.abs(a-b)+eps?'相交':Math.abs(d-Math.abs(a-b))<=eps?'內切':d<eps?'同心圓':'內離';
  const tan=(id,c,sg,names)=>[1,-1].forEach((k,i)=>{const s=(a-sg*b)/d;if(!(d>0)||Math.abs(s)>1+1e-9)return;const n=[s,k*Math.sqrt(Math.max(0,1-s*s))],A=pl(O,n,a),B=pl(P,n,sg*b);if(len(sub(B,A))<1e-6){if(i)return;const v=[-n[1],n[0]],l=.8*Math.max(a,b);add(id+0,[pt(pl(A,v,-l)),pt(pl(A,v,l))],{c,w:2});if(S.tn){dot(id+'A0',pt(A),false,{w:2});lab(id+'A0',{tex:names[0],at:[pt(A)],dirs:['ne','se','nw','sw']});}return;}
    const v=uni(sub(B,A)),l=.18*Math.max(a,b);add(id+i,[pt(pl(A,v,-l)),pt(pl(B,v,l))],{c,w:2}); if(S.rad){add('rt',[pt(O),pt(A)],{c:'y',w:2,d:'d'});add('rt',[pt(P),pt(B)],{c:'y',w:2,d:'d'});angle(h,G,'ra',O,A,B,{});angle(h,G,'ra',P,B,A,{});} if(S.tn)[[A,O,names[i*2]],[B,P,names[i*2+1]]].forEach(([p,o,t],j)=>{dot(id+'AB'[j]+i,pt(p),false,{w:2});lab(id+'AB'[j]+i,{tex:t,at:[pt(p)],ang:out(p,o),gap:.12});});});
  const N=S.ext?'ABCD':'',M=[...'ABCDEFGH'].filter(c=>!N.includes(c)); if(S.ext)tan('te','r',1,'ABCD'); if(S.inn)tan('ti','g',-1,M);
  if(S.line)add('oo',[pt(O),pt(P)],{c:'b',w:2}); if(S.len&&d>0)along(h,'ool',DD.tex,O,P,-1,st('oo',{c:'b'}).c);
  if(S.rr){const q=pl(O,dir(125),a),w=pl(P,dir(55),b);add('r1',[pt(O),pt(q)],{c:'b',w:2});add('r2',[pt(P),pt(w)],{c:'b',w:2});along(h,'r1l',R.tex,O,q,-1,st('r1',{c:'b'}).c);along(h,'r2l',Q.tex,P,w,1,st('r2',{c:'b'}).c);}
  if(S.cho&&d>0&&!(S.tn&&(S.ext&&rel==='內切'||S.inn&&rel==='外切'))&&(rel==='相交'||rel==='外切'||rel==='內切')){const x=(d*d+a*a-b*b)/2/d,y=Math.sqrt(Math.max(0,a*a-x*x)),L=y<1e-6?[[x,0]]:[[x,y],[x,-y]];if(L[1])add('ch',L.map(p=>pt(p)),{c:'o',w:2});L.forEach((p,i)=>{dot('X'+i,pt(p),false,{w:2});lab('X'+i,{tex:'PQ'[i],at:[pt(p)],dirs:i?['s','se','sw']:['n','ne','nw'],gap:.12});});}
  if(S.ctr)[[O,S.n1,'o1',['w','sw','s','nw']],[P,S.n2,'o2',['e','se','s','ne']]].forEach(([p,t,id,ds])=>{dot(id,pt(p),false,{w:2});lab(id,{tex:textTex(t),at:[pt(p)],dirs:ds});});
  if(S.ext&&d<Math.abs(a-b)-eps||S.inn&&d<a+b-eps)notes.push('兩圓'+rel+'，'+(S.ext&&d<Math.abs(a-b)-eps?'沒有公切線':'沒有內公切線')); return {...G,info:'兩圓'+rel}; };

/* ===== 廣義角、單位圓 ===== */
KIND.unit=(h,S)=>{ const {rd,add,pt,lab,dot,st}=h, cir=S.uv==='cir', L=cir?1.38:1.3, u=S.size/(2*L), G=flat(u), t=rd('t',S.t,rule(v=>Math.abs(v)<=1440,'請填 -1440 到 1440')), e=dir(t.v), O=[0,0], P=cir?e:pl(O,e,1), X=Math.abs(e[0])<1e-9?0:e[0], Y=Math.abs(e[1])<1e-9?0:e[1];
  add('axis',[pt([-L,0]),pt([L,0])],{w:2},{tip:S.arrow}); add('axis',[pt([0,-L]),pt([0,L])],{w:2},{tip:S.arrow}); lab('nx',{tex:'x',at:[pt([L,0])],dirs:['e','s'],first:1,gap:.12}); lab('ny',{tex:'y',at:[pt([0,L])],dirs:['n','w'],first:1,gap:.12}); lab('O',{tex:'O',at:[pt(O)],dirs:Y>0||X>0&&!Y?['sw','se']:X<0?['se','ne','nw']:['nw','sw'],gap:.09,first:1});
  if(cir){h.arc('cir',O,1,1,0,360,{w:2}); if(S.one)[[[1,0],'(1,0)','se'],[[0,1],'(0,1)','ne'],[[-1,0],'(-1,0)','sw'],[[0,-1],'(0,-1)','se']].forEach(([p,s,d],i)=>{if(len(sub(p,P))<.05)return;dot('k'+i,pt(p),false,{w:1});lab('k'+i,{tex:s,at:[pt(p)],dirs:[d,'ne','nw','sw','se'],gap:.07});});}
  if(S.proj&&(cir||S.co)){ if(cir){add('cs',[pt(O),pt([X,0])],{c:'g',w:3});add('sn',[pt([X,0]),pt(P)],{c:'r',w:3});if(X)along(h,'csl',S.ll?'\\cos\\theta':'',O,[X,0],(X>0?1:-1)*(Y>0?-1:1),st('cs',{c:'g'}).c);if(Y)along(h,'snl',S.ll?'\\sin\\theta':'',[X,0],P,(Y>0?1:-1)*(X>0?-1:1),st('sn',{c:'r'}).c);} else {add('pj',[pt([X,0]),pt(P),pt([0,Y])],{c:'y',w:2,d:'d'});} if(X&&Y)angle(h,G,'ra',O,[X,0],P,{}); }
  if(cir&&S.tan&&Math.abs(X)>.02){const T=[1,Y/X];if(Math.abs(T[1])<2.6){add('tl',[pt(X>0?O:P),pt(T)],{c:'y',w:1,d:'d'});add('tn',[pt([1,0]),pt(T)],{c:'o',w:3});if(Y){along(h,'tnl',S.ll?'\\tan\\theta':'',[1,0],T,T[1]>0?-1:1,st('tn',{c:'o'}).c);dot('T',pt(T),false,{w:2});}}else h.notes.push('tan 太大，畫不下');}
  add('ray',[pt(O),pt(cir?P:pl(O,e,1.22))],{c:'b',w:3},cir?{}:{tip:'stealth'}); if(!cir)add('ray0',[pt(O),pt([.98*L,0])],{c:'b',w:3},{});
  if(S.arc&&Math.abs(t.v)>.5){const n=Math.max(8,Math.ceil(Math.abs(t.v)/5)),r0=(Math.abs(t.v)<35?.62:.42)/u,r1=.13/u,R=k=>r0+r1*Math.abs(t.v)*k/360,Q=[];for(let i=0;i<=n;i++)Q.push(pt(pl(O,dir(t.v*i/n),R(i/n))));add('rot',Q,{c:'r',w:1},{tip:S.ra?'stealth':'none',tipE:true,tipS:false});
    const w=Math.abs(t.v)>360?t.v*.5%360:t.v*.5,b=S.deg?niceTex(t.v)+'^{\\circ}':textTex(S.th),k=R(Math.abs(t.v)>360?1:.6)+.06/u;lab('rotl',{tex:b,inside:1,at:[1,1.3,1.7].map(z=>pt(pl(O,dir(w),k*z))),ang:w*D,gap:.05,c:st('rot',{c:'r'}).c});}
  if(S.ref&&Math.abs(t.v)<90)h.notes.push('這個角和參考角一樣大，不用另外畫'); else if(S.ref&&X&&Y){const b=X>0?(Y>0?0:360):180;const g=Math.abs(Math.atan(Y/X))/D,tight=g<20,k=(g<40?1.12:.86)/u,m=dir((b||0)+(X*Y>0?g/2:-g/2));angle(h,G,'ref',P,O,[X>0?1:-1,0],{c:'p'},S.refl&&tight?degT(g):'');if(S.refl&&!tight)lab('refl',{tex:degT(g),at:[pt(pl(O,m,k))],dirs:['c'],stay:1,first:1,c:st('ref',{c:'p'}).c});}
  if(S.p){dot('P',pt(P),false,{c:'k',w:2});const T=cir?(S.cv?'('+niceTex(X)+','+niceTex(Y)+')':S.co?'(\\cos\\theta,\\sin\\theta)':''):S.co?'(x,y)':'';lab('P',{tex:textTex(S.pn)+T,at:[pt(P)],dirs:X>=0?(Y>=0?['ne','e','n','se']:['se','e','s','ne']):(Y>=0?['nw','w','n','sw']:['sw','w','s','nw']),gap:.12});} if(!cir&&S.co&&S.p)along(h,'rl','r',O,P,X*Y>=0?1:-1,st('ray',{c:'b'}).c);
  return {...G,info:cir?'cos = '+nice(X)+'，sin = '+nice(Y):t.v<0||t.v>=360?'同界角 '+nice(((t.v%360)+360)%360)+'°':''}; };

/* ===== 仰角、俯角 ===== */
KIND.sight=(h,S)=>{ const {rd,add,pt,lab,dot,st}=h, T=S.sv, H=3, A=rd('a',S.a,DG(5,85)).v, two=T==='two'||T==='down'&&S.two, B=two?rd('b',S.b,DG(5,85)).v:A; const lo=Math.min(A,B),hi=Math.max(A,B); if(two&&Math.abs(A-B)<.5)h.errs.b='兩個角度要不一樣';
  const ey=T!=='down'&&S.eye?.45:0, xa=-(H-ey)/Math.tan(lo*D), xb=-(H-ey)/Math.tan(hi*D), W=-xa+1, u=Math.min(S.size/W,9/H), G=flat(u), P=[0,H],Q=[0,0],a=[xa,ey],b=[xb,ey], g=xa-.5;
  add('gd',[pt([g,0]),pt([.6,0])],{w:2}); add('tw',[pt(Q),pt(P)],{w:3}); const see=(p,id)=>add(id,[pt(p),pt(P)],{c:'b',w:2});
  see(a,'s1'); if(two)see(b,'s2'); if(ey){add('eh',[pt([xa,0]),pt(a)],{w:3});if(two)add('eh',[pt([xb,0]),pt(b)],{w:3});add('ey',[pt(a),pt([0,ey])],{c:'y',w:2,d:'d'});}
  const lt=v=>S.deg?degT(v):'', f=[0,ey];
  if(T==='down'){const w=[xa*.8,H];add('hz',[pt(P),pt(w)],{c:'y',w:2,d:'d'});angle(h,G,'an1',w,P,a,{c:'r'},S.deg?degT(lo):'\\alpha');if(two){angle(h,{...G,u:u*.5},'an2',w,P,b,{c:'g'});const m=180+(hi+lo)/2,z=(hi<35?1.24:.9)/u;lab('an2l',{tex:S.deg?degT(hi):'\\beta',inside:1,at:[1.06,1.3,1.6].map(k=>pt(pl(P,dir(m),z*k))),ang:m*D,gap:.05,c:st('an2',{c:'g'}).c});};}
  else{angle(h,G,'an1',f,a,P,{c:'r'},S.deg?degT(lo):'\\alpha');if(two)angle(h,G,'an2',f,b,P,{c:'g'},S.deg?degT(hi):'\\beta');}
  angle(h,G,'ra',P,Q,a[1]?[xa,0]:a,{}); const N=list(S.nm), q=(i,id,p,ds)=>{if(!N[i])return;dot(id,pt(p),false,{w:2});lab(id,{tex:textTex(N[i]),at:[pt(p)],dirs:ds,gap:.1});};
  q(0,'P',P,['ne','n','e']);q(1,'Q',Q,['se','s','e']);q(2,'A',a,ey?['nw','w','n']:['sw','s','w']);if(two)q(3,'B',b,ey?['nw','n','ne']:['s','sw','se']);
  along(h,'hl',textTex(S.th),Q,P,-1); along(h,'d1',textTex(S.d1),[xa,0],two?[xb,0]:Q,-1); if(two)along(h,'d2',textTex(S.d2),[xb,0],Q,-1); return G; };

/* ===== 空間中的線與面（不用坐標） ===== */
const v3={a:(p,q,k=1)=>p.map((v,i)=>v+q[i]*k),s:(p,q)=>p.map((v,i)=>v-q[i]),l:p=>Math.hypot(...p),d:(p,q)=>p.reduce((s,v,i)=>s+v*q[i],0)}, u3=p=>{const l=v3.l(p);return p.map(v=>v/l);};
KIND.pl3=(h,S)=>{ const {rd,add,area,pt,lab,dot,st}=h, u=S.size/6.2, V=view3(S,1), W=p=>V.proj(p), G=flat(u), q=p=>pt(W(p)), O=[0,0,0], N=list(S.nm), L=(id,i,p,ds,x={})=>N[i]&&lab(id,{tex:textTex(N[i]),at:[q(p)],dirs:ds,gap:.1,...x}), pp=(id,i,p,ds)=>{dot(id,q(p),false,{w:2});L(id,i,p,ds);};
  const ra=(id,o,a,b)=>{const s=.24,x=u3(v3.s(a,o)),y=u3(v3.s(b,o));add(id,[q(v3.a(o,x,s)),q(v3.a(v3.a(o,x,s),y,s)),q(v3.a(o,y,s))],{w:1});};
  const pg=(id,Q,c,n,cs=[0,1,2,3])=>{area(id+'f',[Q.map(q)],{c,f:'l'});add(id,Q.map(q),{c,w:2},{closed:true});if(n){const w=Q.map(W),i=cs.reduce((a,b)=>w[b][0]-w[b][1]*.3>w[a][0]-w[a][1]*.3?b:a),k=w[i],s1=uni(sub(w[(i+1)%4],k)),s2=uni(sub(w[(i+3)%4],k)),bs=uni([s1[0]+s2[0],s1[1]+s2[1]]),sn=Math.max(.2,Math.abs(s1[0]*bs[1]-s1[1]*bs[0])),L0=len(sub(w[(i+2)%4],k))*.4;lab(id+'n',{tex:textTex(n),at:[pt(pl(k,bs,Math.min(L0,.27/u/sn)))],dirs:['c'],stay:1,first:1,c:st(id,{c}).c});}};
  const below=V.view[2]<0, sl=(id,t,a,b,c)=>{if(!t)return;const p=W(a),r=W(b),m=mid(p,r),v=uni(sub(r,p));lab(id,{tex:textTex(t),at:[pt(m),pt(pl(p,sub(r,p),.6)),pt(pl(p,sub(r,p),.4))],ang:Math.atan2(v[0],-v[1])*(1),gap:.09,c});};
  if(S.pv==='perp'){ const H=2.6,P=[0,0,H],Q=O,R=[1.9,0,0],A=[1.9,2,0]; pg('E',[[-1.3,-2.1,0],[2.8,-2.1,0],[2.8,2.6,0],[-1.3,2.6,0]],'b',S.en); add('L',[q([1.9,-1.9,0]),q([1.9,2.4,0])],{w:2}); lab('Ln',{tex:textTex(S.lnm),at:[q([1.9,-1.9,0])],dirs:['w','nw','sw','e'],gap:.09});
    add('PQ',[q(P),q(Q)],{c:'r',w:2}); add('QR',[q(Q),q(R)],{c:'g',w:2}); add('PR',[q(P),q(R)],{c:'p',w:2}); ra('r1',Q,P,R); ra('r2',R,Q,A); ra('r3',R,P,A); if(S.pa){add('PA',[q(P),q(A)],{w:2});add('QA',[q(Q),q(A)],{w:2,d:'d'});}
    pp('P',0,P,['n','ne','nw']);pp('Q',1,Q,['nw','w','sw','ne']);pp('R',2,R,['s','sw','se','w']);if(S.pa)pp('A',3,A,['se','s','e']); const T=list(S.len);sl('PQl',T[0],Q,P,st('PQ',{c:'r'}).c);sl('QRl',T[1],Q,R,st('QR',{c:'g'}).c);sl('PRl',T[2],P,R,st('PR',{c:'p'}).c); }
  else if(S.pv==='dih'){ const f=rd('t',S.t,DG(10,175)).v, e=[Math.cos(f*D),0,Math.sin(f*D)], w=2.6, y=2, far=[[1.3,0,0],e.map(v=>v*1.3)].map(p=>v3.d(p,V.view)); const E=()=>pg('E',[[0,-y,0],[w,-y,0],[w,y,0],[0,y,0]],'b',S.en,[1,2]), F=()=>pg('F',[[0,-y,0],e.map((v,i)=>v*w+(i===1?-y:0)),e.map((v,i)=>v*w+(i===1?y:0)),[0,y,0]],'g',S.fn,[1,2]); if(far[0]<far[1]){E();F();}else{F();E();}
    const A=[1.7,0,0],B=e.map(v=>v*1.7); add('ed',[q([0,-y,0]),q([0,y,0])],{w:3}); add('OA',[q(O),q(A)],{c:'r',w:2}); add('OB',[q(O),q(B)],{c:'r',w:2}); if(S.r){ra('r1',O,A,[0,1,0]);ra('r2',O,B,[0,1,0]);} add('an',Array.from({length:21},(_,i)=>q([.55*Math.cos(f*D*i/20),0,.55*Math.sin(f*D*i/20)])),{c:'r',w:1});
    const m=[Math.cos(f*D/2),0,Math.sin(f*D/2)];lab('anl',{tex:S.deg?degT(f):'\\theta',inside:1,at:[.62,.85,1.1].map(k=>q(m.map(v=>v*k))),ang:out(W(m),[0,0]),gap:.03,c:st('an',{c:'r'}).c}); pp('O',0,O,['sw','w','s','nw']);pp('A',1,A,['s','se','e','sw']);pp('B',2,B,['n','nw','ne','w']); }
  else { const f=rd('t',S.t,DG(10,85)).v, l=3, P=[-1.4+l*Math.cos(f*D),0,l*Math.sin(f*D)],A=[-1.4,0,0],Q=[P[0],0,0],B=[-1.4-.9*Math.cos(f*D),0,-.9*Math.sin(f*D)],T=v3.a(P,v3.s(P,A),.18); pg('E',[[-2.5,-1.9,0],[2.5,-1.9,0],[2.5,1.9,0],[-2.5,1.9,0]],'b',S.en);
    if(S.th3)add('PA',[q(B),q(A)],{c:'r',w:2,d:below?'s':'d'}); add('PA',[q(A),q(S.th3?T:P)],{c:'r',w:2}); add('PQ',[q(P),q(Q)],{w:2,d:'d'}); add('AQ',[q(A),q(Q)],{c:'g',w:2}); ra('r1',Q,P,A); add('an',Array.from({length:17},(_,i)=>q([-1.4+.6*Math.cos(f*D*i/16),0,.6*Math.sin(f*D*i/16)])),{c:'r',w:1}); const m=[Math.cos(f*D/2),0,Math.sin(f*D/2)];lab('anl',{tex:S.deg?degT(f):'\\theta',inside:1,at:[.68,.95].map(k=>q(v3.a(A,m,k))),ang:out(W(m),[0,0]),gap:.03,c:st('an',{c:'r'}).c});
    if(S.th3)lab('Ln',{tex:textTex(S.lnm),at:[q(T)],dirs:['ne','n','nw','e'],gap:.08,c:st('PA',{c:'r'}).c}); pp('P',0,P,['ne','e','nw','n']);pp('Q',1,Q,['se','s','e','sw']);pp('A',2,A,['w','sw','s','nw']); const t=list(S.len);sl('PQl',t[0],Q,P);sl('AQl',t[1],A,Q,st('AQ',{c:'g'}).c);sl('PAl',t[2],P,A,st('PA',{c:'r'}).c); }
  return G; };

/* ===== 展開圖：外框實線、摺線虛線 ===== */
KIND.net=(h,S)=>{ const {rd,add,area,pt,lab,dot,st}=h, T=S.nv, F=[], c0=[0,0], LB=[]; const r=(k,t=POS)=>rd(k,S[k],t);
  const reg=(a,b,n)=>{const P=[a,b],e=360/n;let v=sub(b,a);for(let i=2;i<n;i++){v=[v[0]*Math.cos(e*D)-v[1]*Math.sin(e*D),v[0]*Math.sin(e*D)+v[1]*Math.cos(e*D)];P.push(pl(P[i-1],v));}return P;}; let arcs=[];
  if(['cube','box','pri'].includes(T)){ const a=r('a'),b=T==='box'?r('b'):a,H=T==='cube'?a:r('h'),n=T==='pri'?r('n',INT(3,8)).v:4, w=T==='box'?[b.v,a.v,b.v,a.v]:Array(n).fill(a.v); let x=0;const X=w.map(q=>{const p=x;x+=q;return p;}); w.forEach((q,i)=>F.push([[X[i],0],[X[i]+q,0],[X[i]+q,H.v],[X[i],H.v]])); const k=1,A=X[k],B=X[k]+w[k];
    if(T==='pri'&&n!==4){F.push(reg([A,H.v],[B,H.v],n).map(p=>[p[0],p[1]]));F.push(reg([B,0],[A,0],n));} else {F.push([[A,H.v],[B,H.v],[B,H.v+w[0]],[A,H.v+w[0]]]);F.push([[A,0],[B,0],[B,-w[0]],[A,-w[0]]]);}
    LB.push(['la',a.tex,[A,H.v],[A,H.v],0]); LB.pop(); const e=n-1; LB.push(['lh',H.tex,[x,0],[x,H.v],-1]); LB.push(['la',(T==='box'?a:a).tex,[X[e],0],[X[e]+w[e],0],-1]); if(T==='box')LB.push(['lb',b.tex,[X[0],0],[X[0]+w[0],0],-1]); if(T==='cube')LB.shift(); }
  else if(T==='pyr'){ const a=r('a').v,n=r('n',INT(3,8)).v,ap=a/2/Math.tan(Math.PI/n),R=a/2/Math.sin(Math.PI/n),H=r('l',rule(v=>v>ap,'斜高要比 '+ap.toFixed(2)+' 大，才摺得起來')).v,o=-90-180/n,B=Array.from({length:n},(_,i)=>pl(c0,dir(o+360*i/n),R)); F.push(B); B.forEach((p,i)=>{const q=B[(i+1)%n],m=mid(p,q);F.push([q,p,pl(m,uni(m),H)]);});
    const m=mid(B[0],B[1]),t=pl(m,uni(m),H);LB.push(['la',rd('a',S.a,POS).tex,B[0],B[1],1]);if(S.len){add('sl',[pt(m),pt(t)],{c:'r',w:2,d:'d'});angle(h,{u:1/.9},'ra',B[1],m,t,{});}LB.push(['ll',rd('l',S.l).tex,m,t,-1,'r']); }
  else if(T==='cyl'){ const R=r('r'),H=r('h'),w=2*Math.PI*R.v,x=w*.5; F.push([[0,0],[w,0],[w,H.v],[0,H.v]]); arcs=[['b1',[x,H.v+R.v],R.v,0,360],['b2',[x,-R.v],R.v,0,360]]; LB.push(['lh',H.tex,[0,0],[0,H.v],1],['lw',S.dn?niceTex(2*Math.PI*R.v,true):'2\\pi r',[w*.72,0],[w,0],-1]); if(S.len){add('rd',[pt([x,H.v+R.v]),pt([x+R.v,H.v+R.v])],{c:'r',w:2});dot('rc',pt([x,H.v+R.v]),false,{w:2});} LB.push(['lr',S.dn?R.tex:'r',[x,H.v+R.v],[x+R.v,H.v+R.v],1,'r']); }
  else { const R=r('r'),l=r('l',rule(v=>v>R.v,'母線要比半徑長')),t=360*R.v/l.v,s=-90-t/2; arcs=[['sec',c0,l.v,s,s+t],['b1',[0,-l.v-R.v],R.v,0,360]]; const A=pl(c0,dir(s),l.v),B=pl(c0,dir(s+t),l.v); add('ed',[pt(A),pt(c0),pt(B)],{w:3},{round:1}); LB.push(['ll',S.dn?l.tex:'\\ell',A,c0,1]); if(S.len){add('rd',[pt([0,-l.v-R.v]),pt([R.v,-l.v-R.v])],{c:'r',w:2});dot('rc',pt([0,-l.v-R.v]),false,{w:2});} LB.push(['lr',S.dn?R.tex:'r',[0,-l.v-R.v],[R.v,-l.v-R.v],1,'r']); if(S.ang)h.T={s,t,A,B}; }
  const E=[]; F.forEach(f=>f.forEach((p,i)=>{const q=f[(i+1)%f.length],e=E.find(e=>len(sub(e[0],q))+len(sub(e[1],p))<1e-6||len(sub(e[0],p))+len(sub(e[1],q))<1e-6);if(e)e[2]=1;else E.push([p,q,0]);}));
  const all=[...F.flat(),...arcs.flatMap(a=>Array.from({length:25},(_,i)=>pl(a[1],dir(a[3]+(a[4]-a[3])*i/24),a[2]))),...(T==='cone'?[c0]:[])], X=all.map(p=>p[0]), u=S.size/(Math.max(...X)-Math.min(...X)), G=flat(u);
  if(S.fill)F.forEach(f=>area('ff',[f.map(p=>pt(p))],{c:'b',f:'l'})); if(S.fill)arcs.forEach(a=>area('ff',[[...(a[4]-a[3]<359?[pt(a[1])]:[]),...Array.from({length:73},(_,i)=>pt(pl(a[1],dir(a[3]+(a[4]-a[3])*i/72),a[2])))]],{c:'b',f:'l'}));
  E.filter(e=>e[2]).forEach(e=>add('fd',[pt(e[0]),pt(e[1])],{w:2,d:'d'})); E.filter(e=>!e[2]).forEach(e=>add('ed',[pt(e[0]),pt(e[1])],{w:3},{round:1})); arcs.forEach(a=>h.arc(a[0],a[1],a[2],a[2],a[3],a[4],{w:3}));
  if(S.len)LB.forEach(([id,t,a,b,s,c])=>along(h,id,t,a,b,s,c)); if(h.T){const {s,t}=h.T,r0=(t<40?.62:.45)/u;h.arc('an',c0,r0,r0,s,s+t,{c:'r',w:1});lab('anl',{tex:S.dn?degT(t):'\\theta',inside:1,at:[1.1,1.5,2].map(k=>pt([0,-r0*k])),ang:-Math.PI/2,gap:.05,c:st('an',{c:'r'}).c});}
  return {...G,info:T==='cone'?'扇形圓心角 '+(+(360*r('r').v/r('l').v).toFixed(2))+'°':''}; };

/* ===== 積木與三視圖 ===== */
KIND.cubes=(h,S)=>{ const {add,area,pt,lab,errs}=h, M=String(S.d).split('\n').map(l=>l.trim()).filter(Boolean).map((l,i)=>(/[\s,，]/.test(l)?l.split(/[\s,，]+/):[...l]).map(t=>{const v=+t;if(!Number.isInteger(v)||v<0||v>8){errs.d='第 '+(i+1)+' 行請填 0 到 8 的整數';return 0;}return v;})).slice(0,8); if(!M.length)M.push([1]); const nx=Math.min(8,Math.max(...M.map(r=>r.length))),ny=M.length,H=(x,y)=>x<0||y<0||x>=nx||y>=ny?0:(M[ny-1-y][x]||0),mz=Math.max(1,...M.flat());
  const V=view3(S,1), W=V.proj, vw=V.view, ax=S.s3?1:0; const C=[];for(let x=0;x<nx;x++)for(let y=0;y<ny;y++)if(H(x,y))C.push([x,y,H(x,y)]);
  const hid=p=>{const o=v3.a(p,vw,1e-4);return C.some(([x,y,z])=>{let a=0,b=1e9;for(const [i,l,g] of [[0,x,x+1],[1,y,y+1],[2,0,z]]){if(Math.abs(vw[i])<1e-9){if(o[i]<=l+1e-7||o[i]>=g-1e-7)return false;continue;}const t0=(l-o[i])/vw[i],t1=(g-o[i])/vw[i];a=Math.max(a,Math.min(t0,t1));b=Math.min(b,Math.max(t0,t1));}return b-a>1e-5;});};
  const E=new Map(), face=(o,a,b)=>[[o,a],[v3.a(o,b),a],[o,b],[v3.a(o,a),b]].forEach(([p,d])=>E.set(p.join()+'|'+d.join(),[p,d])), X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  C.forEach(([x,y,z])=>{for(let k=0;k<z;k++){if(vw[0]>1e-6?k>=H(x+1,y):k>=H(x-1,y))if(Math.abs(vw[0])>1e-6)face([vw[0]>0?x+1:x,y,k],Y,Z);if(vw[1]>0?k>=H(x,y+1):k>=H(x,y-1))if(Math.abs(vw[1])>1e-6)face([x,vw[1]>0?y+1:y,k],X,Z);}if(vw[2]>1e-6)face([x,y,z],X,Y);if(vw[2]<-1e-6)face([x,y,0],X,Y);});
  // 同一條線上看得到的小段接起來，畫的線才不會太碎
  const L=new Map(); [...E.values()].forEach(([p,d])=>{const i=d.indexOf(1),k=i+'|'+p.map((v,j)=>j===i?'':v).join();if(!L.has(k))L.set(k,{i,p,s:[]});for(let j=0;j<12;j++){const a=v3.a(p,d,(j+.5)/12);if(!hid(a))L.get(k).s.push(p[i]*12+j);}}); const seg3=[];
  L.forEach(({i,p,s})=>{s=[...new Set(s)].sort((a,b)=>a-b);let a=null;s.forEach((v,j)=>{if(a===null)a=v;if(s[j+1]!==v+1){const q=[...p],r=[...p];q[i]=a/12;r[i]=(v+1)/12;seg3.push([q,r]);a=null;}});});
  let x1=-1e9,x0=1e9,y0=1e9,y1=-1e9; const pts=[];seg3.forEach(e=>e.forEach(p=>{const q=W(p);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);})); if(!C.length){errs.d='至少要有一個積木';x0=y0=0;x1=y1=1;}
  const VW=[['vt','上視圖',nx,ny,(x,y)=>H(x,y)>0,S.top],['vf','前視圖',nx,mz,(x,y)=>{for(let j=0;j<ny;j++)if(H(x,j)>y)return true;},S.front],['vr','右視圖',ny,mz,(x,y)=>{for(let j=0;j<nx;j++)if(H(j,x)>y)return true;},S.right]].filter(v=>v[5]); const gp=1.1, tw=(S.s3?x1-x0+(VW.length?gp:0):0)+VW.reduce((s,v)=>s+v[2]+gp,0)-(VW.length?gp:0), u=S.size/Math.max(1,tw), G=flat(u);
  if(S.s3){ seg3.forEach(e=>add('cb',e.map(p=>{const q=W(p);return pt([q[0]-x0,q[1]-y0]);}),{w:2},{round:1})); if(S.fr){const a=W([nx/2,-.25,0]),b=W([nx/2,-1.15,0]);add('fr',[pt([b[0]-x0,b[1]-y0]),pt([a[0]-x0,a[1]-y0])],{c:'r',w:2},{tip:'stealth'});lab('frl',{tex:'\\text{前面}',at:[pt([b[0]-x0,b[1]-y0])],dirs:['s','sw','w'],c:h.st('fr',{c:'r'}).c});} }
  let x=S.s3?x1-x0+gp:0; VW.forEach(([id,t,w,k,on])=>{const e=new Map();for(let i=0;i<w;i++)for(let j=0;j<k;j++)if(on(i,j)){if(S.fill)area(id+'f',[[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(p=>pt([x+p[0],p[1]]))],{c:'b',f:'l'});[[i,j,1,0],[i,j+1,1,0],[i,j,0,1],[i+1,j,0,1]].forEach(q=>e.set(q.join(),q));} e.forEach(([a,b,c,d])=>add(id,[pt([x+a,b]),pt([x+a+c,b+d])],{w:2},{round:1})); if(S.tx)lab(id+'l',{tex:'\\text{'+t+'}',at:[pt([x+w/2,0])],dirs:['s'],gap:.18});x+=w+gp;});
  return {...G,info:'共 '+M.flat().reduce((a,b)=>a+b,0)+' 個積木'}; };

/* ===== 圓餅圖、折線圖 ===== */
const nums=(s,errs,p)=>list(s).filter(Boolean).map(t=>{try{return value(t).v;}catch(e){errs[p]='有一個數字看不懂：'+t;return 0;}}), CY='brgopny';
KIND.pie=(h,S)=>{ const {add,area,pt,lab,errs}=h, L=list(S.labs).filter(Boolean), V=nums(S.vals,errs,'vals'), sum=V.reduce((a,b)=>a+b,0), u=S.size/2, G=flat(u); if(V.some(v=>v<0)||!(sum>0)){errs.vals='要填大於 0 的數';return {...G,box:[-1,-1,1,1]};} if(L.length!==V.length)errs.labs='項目有 '+L.length+' 個，數值有 '+V.length+' 個';
  let a=90; V.forEach((v,i)=>{ if(!v)return; const w=v/sum*360,b=a-w,A=Array.from({length:Math.max(3,Math.ceil(w/3))+1},(_,k,)=>dir(a-w*k/Math.max(3,Math.ceil(w/3)))); if(S.fill)area('s'+i,[(w>359.9?A:[[0,0],...A]).map(p=>pt(p))],{c:CY[i%7],f:'l'}); if(w<359.9)add('ln',[pt([0,0]),pt(dir(a))],{w:2});
    const m=(a+b)/2,pct=+(v/sum*100).toFixed(1),B=[S.name&&textTex(L[i]||''),S.pct&&pct+'\\%',S.val&&niceTex(v),S.deg&&+w.toFixed(1)+'^{\\circ}'].filter(Boolean),n=B.length,big=w>(n>2?50:34)&&(w>170||2*.62*u*Math.sin(w*D/2)>(S.name?[...(L[i]||'')].reduce((s,c)=>s+(c>'\u2e80'?.44:.24),0):.8)*(S.fs||12)/12+.12),k=big?(w>200?.35:.62):1.0,p=pl([0,0],dir(m),k); if(big)B.forEach((t,j)=>lab('t'+i+'n'+j,{tex:t,at:[pt(p,0,((n-1)/2-j)*.48)],dirs:['c'],stay:1,first:1})); else if(n)lab('t'+i+'n0',{tex:B.join('\\ '),at:[pt(p)],ang:m*D,gap:.12}); a=b; });
  h.arc('cir',[0,0],1,1,0,360,{w:2}); return G; };
KIND.lchart=(h,S)=>{ const {rd,add,pt,lab,dot,st,errs}=h, L=list(S.labs).filter(Boolean), Q=S.ser.map((q,i)=>nums(q.v,errs,'ser.'+i+'.v')), n=Math.max(1,L.length,...Q.map(q=>q.length)), mx=Math.max(1e-9,...Q.flat()), base=S.y0.trim()?rd('y0',S.y0).v:0, p10=10**Math.floor(Math.log10((mx-base)/5||1)), d=S.dy.trim()?rd('dy',S.dy,POS).v:[1,2,5,10].map(k=>k*p10).find(k=>(mx-base)/k<=7)||mx, top=base+Math.ceil((mx-base)/d+.1)*d+d*.35; if(Q.flat().some(v=>v<base))errs.y0='要比所有數值小';
  const A=axes(h,{...S.ax,x0:'0',x1:String(n+.6),y0:String(base),y1:String(top),dx:'1',dy:String(d),O:'none'},{noX:1,zero:1,hcm:S.hcm}); Q.forEach((q,i)=>{const c='brg'[i%3];if(q.length!==L.length)errs['ser.'+i+'.v']=errs['ser.'+i+'.v']||'項目有 '+L.length+' 個，這裡有 '+q.length+' 個';add('l'+i,q.map((v,k)=>pt([k+.6,v])),{c,w:2,d:'sdt'[i%3]});q.forEach((v,k)=>{dot('d'+i,pt([k+.6,v]),i===1,{c,w:2});if(S.val)lab('v'+i+'n'+k,{tex:niceTex(v),at:[pt([k+.6,v])],dirs:['n','s','ne','se','nw'],gap:.08,c:st('l'+i,{c}).c});});if(S.ser.length>1&&q.length)lab('n'+i,{tex:textTex(S.ser[i].n),at:[pt([q.length-.4,q[q.length-1]])],dirs:['e','ne','se'],gap:.14,c:st('l'+i,{c}).c});});
  L.forEach((t,i)=>lab('b'+i,{tex:textTex(t),at:[pt([i+.6,base])],dirs:['s'],gap:.14})); if(base){const z=.09;add('brk',[pt([0,base],-.0,.12),pt([0,base],-z,.18),pt([0,base],z,.28),pt([0,base],0,.34)],{w:2});} A.finish(); return A; };

/* ---------- 預設條件 ---------- */
const C=o=>({pos:{},txt:{},st:{},fs:12,...o}), D0=FigUI.DEFS();
Object.assign(FigUI.MORE,{
 trans:()=>C({size:6.4,tv:'cut',t:'60',tl:'0',n:2,gap:'1.9',ln:'L_1, L_2, L_3',mn:'M',mn2:'N',num:true,par:true,angs:'',t2:'105',d:'3, 2',na:'A, B, C',nb:'D, E, F',s1:'3, 2',s2:'4.5, x'}),
 circ2:()=>C({size:8,r1:'3',r2:'2',d:'7',n1:'O_1',n2:'O_2',ctr:true,line:true,len:false,ext:true,inn:false,rad:true,tn:true,rr:false,cho:true}),
 unit:()=>C({size:5.6,uv:'gen',t:'150',th:'θ',deg:false,arc:true,ra:true,p:true,pn:'P',co:true,cv:false,proj:true,ll:true,tan:false,ref:false,refl:true,one:false,arrow:'stealth'}),
 sight:()=>C({size:7,sv:'one',a:'35',b:'60',two:false,deg:true,eye:false,nm:'P, Q, A, B',th:'h',d1:'',d2:''}),
 pl3:()=>C({size:7,pv:'perp',az:28,el:24,nm:'P, Q, R, A',en:'E',fn:'F',lnm:'L',len:'',pa:false,t:'60',deg:false,r:true,th3:true}),
 net:()=>C({size:8,nv:'cube',a:'3',b:'4',h:'5',n:'3',r:'1',l:'4',len:true,dn:false,ang:true,fill:false}),
 cubes:()=>C({size:11,d:'3 2 1\n2 1 0\n1 0 0',s3:true,top:true,front:true,right:true,tx:true,fr:true,fill:false,az:32,el:26}),
 pie:()=>C({size:5.4,labs:'步行, 公車, 捷運, 腳踏車',vals:'10, 14, 12, 4',name:true,pct:true,deg:false,val:false,fill:true}),
 lchart:()=>C({size:8,hcm:5,labs:'一月, 二月, 三月, 四月, 五月',ser:[{n:'甲',v:'12, 15, 11, 18, 21'}],dy:'',y0:'',val:true,ax:{...D0.bar.ax,lx:'月份',ly:'數量'}}) });
Object.assign(FigUI.VAR,{trans:'tv',unit:'uv',sight:'sv',pl3:'pv',net:'nv'});
FigUI.PICK={ trans:f=>({cut:{gap:'1.9',t:'60'},prop:{gap:'2.6',t:'70',t2:'105'}})[f], unit:f=>({gen:{t:'150',co:true,tan:false},cir:{t:'50',co:true}})[f], sight:f=>({one:{a:'35',d1:'',d2:''},two:{a:'30',b:'55',d1:'100',d2:'x'},down:{a:'35',b:'60',two:false,d1:'',d2:''}})[f],
 pl3:f=>({perp:{nm:'P, Q, R, A',az:28,el:24},dih:{nm:'O, A, B',t:'60',az:28,el:22},inc:{nm:'P, Q, A',t:'45',az:20,el:22}})[f], net:f=>({cube:{a:'3',size:8},box:{a:'3',b:'4',h:'2',size:9},pri:{n:'3',a:'3',h:'5',size:7},pyr:{n:'4',a:'3',l:'4',size:7},cyl:{r:'1',h:'4',size:7},cone:{r:'1',l:'4',size:5}})[f] };
/* ---------- 右邊的欄位 ---------- */
const vw3=()=>fs('視角',row('左右轉',rng('az',0,360,1,'左右轉'))+row('上下看',rng('el',-85,85,1,'上下看'))+note('也可以直接在圖上空白處拖。')+'<button class="p" data-act="view">回到原本視角</button>');
Object.assign(FigUI.PANEL,{
 trans:S=>S.tv==='cut'?fs('平行線與截線',row('幾條線',seg('n',[[2,'2 條'],[3,'3 條']],'幾條線'))+row('截線角度',inp('t','s')+'°')+err('t')+row('相隔',inp('gap','s'))+err('gap')+row('下面的線轉',inp('tl','s')+'°')+err('tl')+note('填 0 就是平行。'))+fs('標示',chk('num','角的編號')+chk('par','平行記號')+row('畫弧線的角',inp('angs','w','例如 1, 5'))+row('直線名稱',inp('ln','w'))+row('截線名稱',mi('mn','s'))+note('點圖上的編號，可以改成別的字，例如 α 或 70°。'))+size()
  :fs('平行線截線段',row('間隔的比',inp('d','w','例如 3, 2'))+err('d')+row('左邊截線',inp('t','s')+'°')+row('右邊截線',inp('t2','s')+'°')+row('兩條相隔',inp('gap','s'))+err('t','t2','gap'))+fs('標示',row('左邊的點',inp('na','w'))+row('右邊的點',inp('nb','w'))+row('左邊線段寫',inp('s1','w','例如 3, 2'))+row('右邊線段寫',inp('s2','w','例如 4.5, x'))+note('由上往下，用逗號隔開，空著就不寫。')+chk('par','平行記號')+row('平行線名稱',inp('ln','w'))+row('截線名稱',mi('mn','s')+mi('mn2','s')))+size(),
 circ2:()=>fs('兩個圓',row('左圓半徑',inp('r1','s'))+row('右圓半徑',inp('r2','s'))+row('連心線長',inp('d','s'))+err('r1','r2','d')+note('外離、外切、相交、內切、內離會自動判斷，寫在圖的下方。'))+fs('公切線',chk('ext','外公切線')+chk('inn','內公切線')+chk('rad','連到切點的半徑和直角')+chk('tn','切點名稱'))+fs('標示',chk('ctr','圓心')+row('圓心名稱',mi('n1','s')+mi('n2','s'))+chk('line','連心線')+chk('len','連心線長')+chk('rr','兩圓半徑')+chk('cho','交點和公弦（有碰到時）'))+size(),
 unit:S=>{const c=S.uv==='cir';return fs(c?'單位圓':'廣義角',row('角度',inp('t','s')+'°')+err('t')+note('可以填負的，或超過 360 度，箭頭會照著繞圈。')+chk('arc','旋轉的弧線')+chk('ra','弧線加箭頭')+chk('deg','寫度數')+(S.deg?'':row('角的名稱',mi('th','s')))+chk('ref','參考角')+(S.ref?chk('refl','寫參考角度數'):''))+fs('標示',chk('p',c?'圓上的點':'終邊上的點')+row('點的名稱',mi('pn','s'))+chk('co',c?'寫 (cos θ, sin θ)':'寫 (x, y) 和 r')+(c?chk('cv','寫出坐標的值'):'')+chk('proj',c?'sin、cos 線段':'投影虛線')+(c?chk('tan','tan 線段')+chk('ll','線段旁寫 sin、cos、tan')+chk('one','標 (1, 0) 等四個點'):'')+row('箭頭',seg('arrow',Object.keys(Fig.TIP).map(k=>[k,Fig.TIP[k][0]]),'箭頭樣式')))+size();},
 sight:S=>{const t=S.sv;return fs({one:'仰角',two:'兩次仰角',down:'俯角'}[t],row(t==='two'?'遠的仰角':t==='down'?'俯角':'仰角',inp('a','s')+'°')+err('a')+(t==='down'?chk('two','再看另一個點'):'')+(t==='two'||t==='down'&&S.two?row(t==='two'?'近的仰角':'另一個俯角',inp('b','s')+'°')+err('b'):'')+(t!=='down'?chk('eye','從眼睛的高度看'):''))+fs('標示',chk('deg','寫度數（不勾就寫 α、β）')+row('高寫',mi('th','s'))+row(t==='two'||S.two&&t==='down'?'兩點距離寫':'距離寫',mi('d1','s'))+(t==='two'||S.two&&t==='down'?row('近的距離寫',mi('d2','s')):'')+row('點的名稱',inp('nm','w'))+note('依序是頂端、底部、觀測點，用逗號隔開。'))+size();},
 pl3:S=>{const t=S.pv;return fs({perp:'三垂線定理',dih:'兩面角',inc:'直線與平面的夾角'}[t],(t==='perp'?chk('pa','直線上再取一點連線'):row('角度',inp('t','s')+'°')+err('t')+chk('deg','寫度數（不勾就寫 θ）'))+(t==='dih'?chk('r','直角記號'):'')+(t==='inc'?chk('th3','直線穿過平面'):''))+fs('名稱',row('點',inp('nm','w'))+note({perp:'依序是平面外的點、垂足、直線上的點。',dih:'依序是稜上的點、兩個面上的點。',inc:'依序是線上的點、垂足、和平面的交點。'}[t])+row('平面',mi('en','s')+(t==='dih'?mi('fn','s'):''))+(t==='dih'?'':row('直線',mi('lnm','s'))+row('線段寫',inp('len','w','例如 3, 4, 5'))+note({perp:'依序是 PQ、QR、PR，空著就不寫。',inc:'依序是 PQ、AQ、PA，空著就不寫。'}[t])))+vw3()+size();},
 net:S=>{const t=S.nv;return fs(FigUI.TITLE['net:'+t],(['pri','pyr'].includes(t)?row('底面幾邊',inp('n','s')):'')+(['cyl','cone'].includes(t)?row('底面半徑',inp('r','s')):row({cube:'稜長',box:'長',pri:'底邊長',pyr:'底邊長'}[t],inp('a','s')))+(t==='box'?row('寬',inp('b','s')):'')+(['box','pri','cyl'].includes(t)?row('高',inp('h','s')):'')+(['pyr','cone'].includes(t)?row(t==='pyr'?'側面斜高':'母線長',inp('l','s')):'')+err('n','a','b','h','r','l'))+fs('標示',chk('len','標長度')+(['cyl','cone'].includes(t)?chk('dn','寫數字（不寫 r、ℓ）'):'')+(t==='cone'?chk('ang','扇形圓心角'):'')+chk('fill','塗色')+note('虛線是摺線。'))+size(3,16);},
 cubes:()=>fs('積木',FigUI.H.note('照著從上面看的樣子，填每一格疊幾個。最下面一行是最前面。')+'<textarea class="f ta" id="f-d" data-p="d" rows="4" spellcheck="false" aria-label="每一格疊幾個"></textarea>'+err('d'))+fs('要畫什麼',chk('s3','立體圖')+chk('top','上視圖')+chk('front','前視圖')+chk('right','右視圖')+chk('tx','寫視圖名稱')+chk('fr','標「前面」')+chk('fill','視圖塗色'))+vw3()+size(3,16),
 pie:()=>fs('資料',row('項目',inp('labs','w'))+err('labs')+row('數值',inp('vals','w'))+err('vals')+note('用逗號隔開。填人數或百分比都可以，會自動換算。'))+fs('標示',chk('name','項目名稱')+chk('pct','百分比')+chk('val','數值')+chk('deg','圓心角')+chk('fill','塗色')+note('點圖上的一塊，可以改顏色或斜線。'))+size(2.4,12),
 lchart:S=>fs('資料',row('項目',inp('labs','w'))+S.ser.map((q,i)=>`<div class="r">${mi(`ser.${i}.n`,'s','名稱')}${inp(`ser.${i}.v`,'w','例如 12, 15, 11')}${S.ser.length>1?rm('ser.'+i):''}</div>${err(`ser.${i}.v`)}`).join('')+(S.ser.length<3?add('ser','再加一條折線'):'')+note('用逗號隔開，個數要和項目一樣。')+row('縱軸從',inp('y0','s','0'))+err('y0')+row('縱軸每格',inp('dy','s','自動'))+err('dy'))+fs('畫法',chk('val','標數值')+row('圖的高度',rng('hcm',2,10,.2,'圖的高度')))+size() });
Object.assign(FigUI.TPL,{'lchart.ser':S=>({n:['甲','乙','丙'].find(c=>!S.ser.some(q=>q.n===c))||'',v:list(S.ser[0].v).map((t,i)=>{const v=+t;return isNaN(v)?t:String(+(v*(i%2?.7:.85)).toFixed(0));}).join(', ')})}); FigUI.MAX['lchart.ser']=3;
Object.assign(FigUI.HINT,{pl3:'在空白處拖曳可以轉視角。',cubes:'在空白處拖曳可以轉視角。',trans:'點角的編號可以改字。'});
/* ---------- 點到的東西叫什麼 ---------- */
const TN={ trans:[[/^p\d/,'平行線'],[/^pn/,'直線名稱'],[/^[mn]n$/,'截線名稱'],[/^[mn]s/,'線段長'],[/^[mn]$/,'截線'],[/^par/,'平行記號'],[/^an/,'角'],[/^q/,'角的編號'],[/^[AB]\d/,'點']],
 circ2:[[/^c[12]/,'圓'],[/^t[ei]\d/,'公切線'],[/^t[ei][AB]/,'切點'],[/^rt|^r[12]$/,'半徑'],[/^r[12]l/,'半徑長'],[/^ra/,'直角記號'],[/^ool/,'連心線長'],[/^oo/,'連心線'],[/^ch/,'公弦'],[/^X/,'交點'],[/^o\d/,'圓心']],
 unit:[[/^axis/,'坐標軸'],[/^n[xy]/,'軸的名稱'],[/^cir/,'單位圓'],[/^cs/,'cos 線段'],[/^sn/,'sin 線段'],[/^tn/,'tan 線段'],[/^tl|^pj/,'輔助虛線'],[/^ray0/,'始邊'],[/^ray/,'終邊'],[/^rot/,'旋轉的角'],[/^ref/,'參考角'],[/^ra/,'直角記號'],[/^rl/,'r'],[/^k\d|^P|^T/,'點'],[/^O/,'原點']],
 sight:[[/^gd/,'地面'],[/^tw/,'高'],[/^s\d/,'視線'],[/^eh/,'眼睛的高度'],[/^ey|^hz/,'水平虛線'],[/^an/,'角'],[/^ra/,'直角記號'],[/^hl|^d\d/,'長度'],[/^[PQAB]/,'點']],
 pl3:[[/^[EF]f?$/,'平面'],[/^[EF]n/,'平面名稱'],[/^Ln/,'直線名稱'],[/^L/,'直線'],[/^ed/,'稜'],[/^an/,'角'],[/^r\d/,'直角記號'],[/^[A-Z]{2}l/,'線段長'],[/^[A-Z]{2}/,'線段'],[/^[A-Z]/,'點']],
 net:[[/^fd/,'摺線'],[/^ed|^b\d|^sec/,'外框'],[/^ff/,'塗色'],[/^an/,'圓心角'],[/^rd/,'半徑'],[/^rc/,'圓心'],[/^sl/,'斜高'],[/^ra/,'直角記號'],[/^l/,'長度']],
 cubes:[[/^cb/,'積木'],[/^fr/,'前面的箭頭'],[/^v.f/,'視圖塗色'],[/^v.l/,'視圖名稱'],[/^v/,'視圖']], pie:[[/^s\d/,'這一塊'],[/^ln|^cir/,'圓餅的線'],[/^t/,'文字']],
 lchart:[[/^axis/,'坐標軸'],[/^grid/,'格線'],[/^l\d/,'折線'],[/^d\d/,'資料點'],[/^v/,'數值'],[/^n\d/,'折線名稱'],[/^b\d/,'項目'],[/^brk/,'省略記號']] };
const grp=(id,F,isLab)=>{const n=x=>x.replace(/\d+/g,'#'),L=[...new Set((isLab?F.L:F.P).filter(x=>!x.ghost).map(x=>x.id))].filter(x=>/\d/.test(id)?n(x)===n(id):0);return L.length>1?L:[];};
for(const k in TN)FigUI.EXT[k]={name:id=>(TN[k].find(q=>q[0].test(id))||[])[1]||null,extra:()=>'',group:grp,txt:()=>false};
}

/* ================================================================
   三平面的關係：三元一次聯立方程式的八種情形
   ================================================================ */
{
const {KIND}=Fig, {uni,sub,len,mid,view3,planeEq}=Fig._k, {row,seg,chk,inp,mi,err,note,fs,rng,size}=FigUI.H, {textTex,niceTex,nice}=Fig, D=Math.PI/180;
const A=(p,q,k=1)=>p.map((v,i)=>v+q[i]*k), dt=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2], cr=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]], ln=p=>Math.hypot(...p), mul=(p,k)=>p.map(v=>v*k), un=p=>mul(p,1/ln(p));
// 每一種：名稱、解的情形、小圖示（側面看的樣子）、平面 [中心, 半邊, 半邊, 是第幾個方程式]
const HZ=(z,w,a=2.1,b=1.75)=>[[0,0,z],[a,0,0],[0,b,0],w], TL=(x,z,t,l,w)=>[[x,0,z],[l*Math.cos(t*D),0,l*Math.sin(t*D)],[0,1.75,0],w];
const PR=[[0,-.56,0],[-.485,.28,60],[.485,.28,-60]].map(([x,z,t],i)=>TL(x,z,t,2,[i]));
const REL={
 same:['三平面重合','無限多組解','M4 13H40',[HZ(0,[0,1,2])]],
 two:['兩平面重合，與第三平面平行','無解','M4 8H40M4 5.5H40M4 19H40',[HZ(-.8,[2]),HZ(.8,[0,1])]],
 twox:['兩平面重合，與第三平面交於一線','無限多組解','M4 12H40M4 14.5H40M14 23L30 3',[HZ(0,[0,1]),TL(-.55,0,62,1.9,[2])]],
 par:['三平面互相平行','無解','M4 5H40M4 13H40M4 21H40',[HZ(-1.25,[2]),HZ(0,[1]),HZ(1.25,[0])]],
 parx:['兩平面平行，與第三平面各交於一線','無解','M4 8H40M4 18H40M12 24L32 2',[HZ(.8,[0]),HZ(-.8,[1]),TL(0,0,62,2,[2])]],
 line:['三平面交於一線','無限多組解','M4 13H40M13 24L31 2M13 2L31 24',[TL(0,0,0,2.1,[0]),TL(0,0,60,2,[1]),TL(0,0,-60,2,[2])]],
 prism:['三平面兩兩交於一線，三線平行','無解','M5 20H39M10 25L27 1M34 25L17 1',PR],
 point:['三平面交於一點','恰有一組解','M4 17L24 23L40 15L20 9ZM22 1V25',[HZ(0,[0],1.8,1.8),[[0,0,0],[1.8,0,0],[0,0,1.6],[1]],[[0,0,0],[0,1.8,0],[0,0,1.6],[2]]]] };
// 三個方程式是哪一種；回傳種類和第幾個方程式畫在哪個位置
const judge=g=>{ const n=g.map(q=>un(q.n)), d=g.map(q=>q.d/ln(q.n)), P=[[0,1,2],[0,2,1],[1,2,0]].map(([i,j,k])=>{const c=dt(n[i],n[j]),par=ln(cr(n[i],n[j]))<1e-9;return {i,j,k,par,same:par&&Math.abs(d[i]-Math.sign(c)*d[j])<1e-9*(1+Math.abs(d[i]))};}), pp=P.filter(q=>q.par), ss=P.filter(q=>q.same);
  if(pp.length===3){if(ss.length===3)return {t:'same',m:[0,1,2]};if(ss.length)return {t:'two',m:[ss[0].i,ss[0].j,ss[0].k]};const o=[0,1,2].map(i=>[i,Math.sign(dt(n[0],n[i]))*d[i]]).sort((a,b)=>b[1]-a[1]).map(q=>q[0]);return {t:'par',m:o};}
  if(pp.length){const q=pp[0];return {t:q.same?'twox':'parx',m:[q.i,q.j,q.k]};}
  const det=dt(n[0],cr(n[1],n[2])), num=A(A(mul(cr(n[1],n[2]),d[0]),cr(n[2],n[0]),d[1]),cr(n[0],n[1]),d[2]); if(Math.abs(det)>1e-9)return {t:'point',m:[0,1,2],x:mul(num,1/det)};
  return {t:ln(num)<1e-9*(1+Math.max(...d.map(Math.abs)))?'line':'prism',m:[0,1,2]}; };
KIND.tri3=(h,S)=>{ const {add,area,pt,lab,dot,st,errs}=h, u=S.size/5.6, V=view3(S,1), W=V.proj, q=p=>{const c=W(p);return pt(c);}, vw=V.view; let t=REL[S.rt]?S.rt:'point', m=[0,1,2], x=null;
  if(S.by==='eq'){const g=S.eqs.map((e,i)=>{try{return planeEq(e);}catch(z){errs['eqs.'+i]=z.message;return null;}});if(g.every(Boolean)){const r=judge(g);t=r.t;m=r.m;x=r.x;}}
  const [nm,sol,,Q0]=REL[t], CL='bog', PL=Q0.map(([c,a,b,w])=>{const n=un(cr(a,b));return {c,a,b,n,d:dt(n,c),pts:[A(A(c,a,-1),b,-1),A(A(c,a),b,-1),A(A(c,a),b),A(A(c,a,-1),b)],w:w.map(i=>m[i]).sort(),k:m[w[0]]};});
  // 前後順序：沿著其他平面切開，由遠到近塗
  const cut=(P,g)=>{const f=[],b=[];P.forEach((p,i)=>{const r=P[(i+1)%P.length],s=dt(g.n,p)-g.d,e=dt(g.n,r)-g.d;if(s>=-1e-9)f.push(p);if(s<=1e-9)b.push(p);if(s*e<0&&Math.abs(s)>1e-9&&Math.abs(e)>1e-9){const y=A(p,A(r,p,-1),s/(s-e));f.push(y);b.push(y);}});return [f,b];};
  const paint=L=>{ if(!L.length)return; const [N,...R]=L,F=[],B=[]; R.forEach(z=>{const [f,b]=cut(z.P,N.g),big=P=>P.length>2&&P.some(p=>Math.abs(dt(N.g.n,p)-N.g.d)>1e-6);if(big(f))F.push({...z,P:f});if(big(b))B.push({...z,P:b});}); const s=dt(N.g.n,vw)>0; paint(s?B:F);
    const c=mul(N.P.reduce((a,p)=>A(a,p)),1/N.P.length); if(S.fill)area('pf'+N.g.k,[N.P.map(p=>{const v=A(p,c,-1),l=ln(v)||1;return q(A(c,v,1+(N.P===N.g.pts?0:.012/l)));})],{c:CL[N.g.k],f:'l'},{solid:1}); paint(s?F:B); };
  paint(PL.map(g=>({g,P:g.pts})));
  const inn=(p,g)=>{const v=A(p,g.c,-1);return Math.abs(dt(v,g.a))/dt(g.a,g.a)<1-1e-7&&Math.abs(dt(v,g.b))/dt(g.b,g.b)<1-1e-7;}, hid=(p,skip)=>PL.some(g=>{if(skip.includes(g))return false;const k=dt(g.n,vw);if(Math.abs(k)<1e-9)return false;const s=(g.d-dt(g.n,p))/k;return s>1e-6&&inn(A(p,vw,s),g);});
  const line=(id,a,b,d,skip)=>{const v=A(b,a,-1),N=160,at=z=>A(a,v,z),H=z=>hid(at(z),skip);let z0=0,s=H(.5/N);const out=(z1,k)=>{if(z1-z0>1e-4)add(id,[q(at(z0)),q(at(z1))],k?{...d,d:'d'}:d,{round:1});z0=z1;};for(let i=1;i<N;i++){const k=H((i+.5)/N);if(k!==s){let lo=(i-.5)/N,hi=(i+.5)/N;for(let j=0;j<20;j++){const c=(lo+hi)/2;if(H(c)===s)lo=c;else hi=c;}out(lo,s);s=k;}}out(1,s);};
  PL.forEach(g=>g.pts.forEach((p,i)=>line('pe'+g.k,p,g.pts[(i+1)%4],{c:CL[g.k],w:2},[g])));
  // 交線
  const X=[]; PL.forEach((g,i)=>PL.slice(i+1).forEach(k=>{const v=cr(g.n,k.n),mm=dt(v,v);if(mm<1e-9)return;const p=mul(A(mul(cr(k.n,v),g.d),cr(v,g.n),k.d),1/mm);let lo=-1e9,hi=1e9;[g,k].forEach(z=>[z.a,z.b].forEach(e=>{const l=dt(e,e),s=dt(v,e)/l,c=dt(A(p,z.c,-1),e)/l;if(Math.abs(s)<1e-9)return;const y=[(-1-c)/s,(1-c)/s].sort((a,b)=>a-b);lo=Math.max(lo,y[0]);hi=Math.min(hi,y[1]);}));if(hi-lo<1e-6)return;const a=A(p,v,lo),b=A(p,v,hi);const s=X.find(z=>ln(A(z.a,a,-1))+ln(A(z.b,b,-1))<1e-6||ln(A(z.a,b,-1))+ln(A(z.b,a,-1))<1e-6);if(s)s.g.push(g,k);else X.push({a,b,g:[g,k]});}));
  if(S.cr)X.forEach((l,i)=>line('px'+i,l.a,l.b,{c:'r',w:3},l.g));
  // 平面名稱放在看得到的角落裡面
  if(S.nmon){ const seg2=(a,b,c,d)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0;}, E=PL.flatMap(g=>g.pts.map((p,i)=>[W(p),W(g.pts[(i+1)%4])])), Z=(S.fs||12)/12;
    PL.forEach(g=>{ const N=g.w.map(i=>textTex(S.nm[i]||'')).filter(Boolean); if(!N.length)return; const hw=((t==='prism'?.26:.27)+.5*(N.length-1))*Z/u, hh=(t==='prism'?.195:.23)*Z/u; let best=null;
      for(let i=1;i<40;i++)for(let j=1;j<40;j++){const y=i/20-1,z=j/20-1,p=A(A(g.c,g.a,y),g.b,z),C=W(p),R=[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(o=>[C[0]+o[0],C[1]+o[1]]); let c=0;
        for(const [a,b] of [...E,...X.map(l=>[W(l.a),W(l.b)])]){if(R.some((r,k)=>seg2(r,R[(k+1)%4],a,b)))c+=3;} if(hid(p,[g]))c+=9; c-=C[0]*.25+Math.max(Math.abs(y),Math.abs(z))*.5+Math.min(Math.abs(y),Math.abs(z))*.5; if(!best||c<best[0])best=[c,C];}
      lab('pn'+g.k,{tex:N.join('='),at:[pt(best[1])],dirs:['c'],stay:1,first:1,c:st('pe'+g.k,{c:CL[g.k]}).c}); }); }
  if(S.ln&&S.cr&&t!=='point'){const N=String(S.lnm).split(/[,，、]/).map(z=>z.trim());X.forEach((l,i)=>{const n=X.length===1?(N[0]||'').replace(/_1$/,''):N[i];if(!n)return;const [a,b]=W(l.a)[1]<W(l.b)[1]?[l.a,l.b]:[l.b,l.a];lab('pl'+i,{tex:textTex(n),at:[.5,.36,.64,.22,.78,.1,.9].map(k=>q(A(a,A(b,a,-1),k))),ang:(()=>{const v=sub(W(b),W(a)),w=[-v[1],v[0]];return Math.atan2(w[1],w[0])+(w[1]<0?Math.PI:0);})(),inside:1,gap:.07,first:1,c:st('px'+i,{c:'r'}).c});});}
  if(t==='point'&&S.pt){dot('P',q([0,0,0]),false,{w:2});lab('P',{tex:textTex(S.pn)+(x&&S.pco?'('+x.map(v=>niceTex(Math.abs(v)<1e-9?0:v)).join(',')+')':''),at:[q([0,0,0]),...(x&&S.pco?[[-1,1],[1,1],[-1,-1],[1,-1]].map(d=>pt(W([0,0,0]),d[0]*S.size*.31,d[1]*S.size*.17)):[])],...(x&&S.pco?{own:1}:{}),dirs:['ne','nw','se','sw','e','w']});}
  return {unit:[u,u],proj:p=>[p[0]*u,p[1]*u],info:nm+'：'+sol+(x?'（'+x.map(v=>nice(Math.abs(v)<1e-9?0:v)).join(', ')+'）':'')}; };
Object.assign(FigUI.MORE,{tri3:()=>({pos:{},txt:{},st:{},fs:12,size:7,by:'pick',rt:'point',eqs:['x+y+z=6','x-y+z=2','2x+y-z=1'],nm:['E_1','E_2','E_3'],nmon:true,fill:true,cr:true,ln:false,lnm:'L_1, L_2, L_3',pt:true,pn:'P',pco:false,az:40,el:22})});
const ic=d=>`<svg viewBox="0 0 44 26" style="width:44px;height:26px;display:block;margin:0 auto 2px" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="${d}"/></svg>`;
FigUI.REL3=REL;
FigUI.PANEL.tri3=S=>fs('哪一種關係',row('用',seg('by',[['pick','直接選'],['eq','填方程式']],'用什麼決定'))+(S.by==='eq'?[0,1,2].map(i=>row('第 '+(i+1)+' 個',inp('eqs.'+i,'w','例如 x+2y+3z=6'))+err('eqs.'+i)).join('')+note('會自動判斷是哪一種，寫在圖的下方。圖是示意圖，不是照比例畫。'):seg('rt',Object.keys(REL).map(k=>[k,ic(REL[k][2])+REL[k][0]]),'哪一種關係').replace('class="seg"','class="seg rel"')))
  +fs('標示',chk('nmon','平面名稱')+row('三個平面',mi('nm.0','s')+mi('nm.1','s')+mi('nm.2','s'))+chk('fill','塗色')+chk('cr','畫出交線')+chk('ln','交線名稱')+(S.ln?row('交線名稱',inp('lnm','w'))+note('用逗號隔開。只有一條交線時，寫成 L。'):'')+chk('pt','交點')+row('交點名稱',mi('pn','s'))+(S.by==='eq'?chk('pco','寫交點坐標'):''))
  +fs('視角',row('左右轉',rng('az',0,360,1,'左右轉'))+row('上下看',rng('el',-85,85,1,'上下看'))+note('也可以直接在圖上空白處拖。')+'<button class="p" data-act="view">回到原本視角</button>')+size();
FigUI.HINT.tri3='在空白處拖曳可以轉視角。';
const NM=[[/^pf|^pe/,'平面'],[/^px/,'交線'],[/^pl/,'交線名稱'],[/^pn/,'平面名稱'],[/^P/,'交點']];
FigUI.EXT.tri3={name:id=>id==='lead'?'引線':(NM.find(q=>q[0].test(id))||[])[1]||null,extra:()=>'',group:(id,F,isLab)=>{const n=x=>x.replace(/\d+/g,'#'),L=[...new Set((isLab?F.L:F.P).map(x=>x.id))].filter(x=>/\d/.test(id)&&n(x)===n(id));return L.length>1?L:[];},txt:()=>false};
}

/* ================================================================
   綜合除法：填係數和除數，中間的數字自動算（用分數精確計算）
   ================================================================ */
{
const {KIND,parse,PT}=Fig, {row,seg,chk,inp,err,note,fs,rng}=FigUI.H;
/* ---------- 分數 [分子, 分母]，分母恆正 ---------- */
const g0=(a,b)=>{a=a<0n?-a:a;while(b)[a,b]=[b,a%b];return a;}, Q=(p,q=1n)=>{if(q===0n)throw Error('不能除以 0');if(q<0n){p=-p;q=-q;}const g=g0(p,q)||1n;return [p/g,q/g];};
const plus=(a,b)=>Q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]), times=(a,b)=>Q(a[0]*b[0],a[1]*b[1]), over=(a,b)=>Q(a[0]*b[1],a[1]*b[0]), neg=a=>[-a[0],a[1]], Z=Q(0n), ONE=Q(1n), is0=a=>a[0]===0n;
const dec=v=>{const m=String(v).match(/^(\d*)\.?(\d*)$/);if(!m)throw Error('數字太大或太小');return Q(BigInt(m[1]+m[2]),10n**BigInt(m[2].length));};
/* 算式 → 多項式（由低次到高次的係數） */
const MAXD=8, trim=p=>{while(p.length>1&&is0(p[p.length-1]))p.pop();if(p.length>MAXD+1)throw Error('最多到 '+MAXD+' 次');return p;};
const padd=(a,b)=>trim(Array.from({length:Math.max(a.length,b.length)},(q,i)=>plus(a[i]||Z,b[i]||Z))), pmul=(a,b)=>{const r=Array(a.length+b.length-1).fill(Z);a.forEach((x,i)=>b.forEach((y,j)=>{r[i+j]=plus(r[i+j],times(x,y));}));return trim(r);};
const only=()=>{throw Error('只能填整數、分數或小數');};
function poly(n){ switch(n.o){ case'n':return [dec(n.v)]; case'x':return [Z,ONE]; case'neg':return poly(n.a).map(neg); case'+':return padd(poly(n.a),poly(n.b)); case'-':return padd(poly(n.a),poly(n.b).map(neg)); case'*':return pmul(poly(n.a),poly(n.b));
  case'/':{const d=poly(n.b);if(d.length>1)only();return poly(n.a).map(v=>over(v,d[0]));}
  case'^':{const e=poly(n.b);if(e.length>1||e[0][1]!==1n||e[0][0]<0n)only();if(e[0][0]>BigInt(MAXD))throw Error('最多到 '+MAXD+' 次');let r=[ONE];const a=poly(n.a);for(let i=0n;i<e[0][0];i++)r=pmul(r,a);return r;} default:only(); } }
const nz=s=>String(s).replace(/[＋－／＾．]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)), rd=s=>poly(parse(nz(s)));
const rat=s=>{const p=rd(s);if(p.length>1)only();return p[0];}, hasX=s=>/[xXｘＸ]/.test(s), list=s=>String(s).split(/[,，、;；]/).map(t=>t.trim());
// 被除式：打係數或打整個多項式都可以，回傳由高次到低次
const coefs=s=>{ s=nz(s).trim(); if(!s)throw Error('請填係數'); if(hasX(s))return rd(s).reverse(); let L=list(s); if(L.length===1)L=s.split(/\s+/); while(L.length&&!L[L.length-1])L.pop(); if(L.some(t=>!t))throw Error('有一項是空的，缺的項要填 0'); if(L.length>MAXD+1)throw Error('最多到 '+MAXD+' 次'); return L.map(rat); };
// 除式 ax+c 或除數 b；填除數時，a 用分母（1/2 就是 2x−1）
const divisor=s=>{ if(!String(s).trim())throw Error('請填除數'); if(!hasX(s)){const b=rat(s);return {b,a:Q(b[1])};} const p=rd(s); if(p.length!==2)throw Error('除式要是一次式'); return {b:over(neg(p[0]),p[1]),a:p[1]}; };
/* ---------- 寫法 ---------- */
const abs=a=>a[0]<0n?neg(a):a, fin=q=>{while(q%2n===0n)q/=2n;while(q%5n===0n)q/=5n;return q===1n;};
const plain=(a,d)=>{const s=a[0]<0n?'−':'',u=abs(a);if(u[1]===1n)return s+u[0];if(d&&fin(u[1])){let k=1,t=10n;while(t%u[1])t*=10n,k++;const z=String(u[0]*t/u[1]).padStart(k+1,'0');return s+z.slice(0,-k)+'.'+z.slice(-k);}return s+u[0]+'/'+u[1];};
const texQ=(a,d)=>{const t=plain(abs(a),d),s=a[0]<0n?'-':'',m=t.split('/');return s+(m[1]?'\\dfrac{'+m[0]+'}{'+m[1]+'}':t);};
const sup=n=>n<2?'':String(n).replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
// 由高次到低次的係數 → 文字，v 是變數的寫法
const say=(C,v='x',d)=>{const n=C.length-1;let o='';C.forEach((c,i)=>{const e=n-i;if(is0(c))return;let t=plain(abs(c),d);if(e){if(t==='1')t='';else if(t.includes('/'))t='('+t+')';t+=v+sup(e);}o+=o?(c[0]<0n?' − ':' + ')+t:(c[0]<0n?'−':'')+t;});return o||'0';};
/* ---------- 排版：單位是公分，間距用字級的倍數，放大字級時一起放大 ---------- */
// 寬度用字數估，考卷的字型和畫面都放得下；分數的高度照考卷的字型留
const wid=t=>{const m=t.match(/^(-?)(?:\\dfrac\{(.*)\}\{(.*)\}|(.*))$/),k=s=>[...s].reduce((a,c)=>a+(c==='.'?.28:.5),0);return [m[1]?.78:0,m[2]?Math.max(k(m[2]),k(m[3]))+.24:k(m[4])];}, half=t=>/frac/.test(t)?1.2:.36;
KIND.synd=(h,S)=>{ const {add,pt,lab,errs}=h, em=S.fs*PT, G={proj:m=>[m[0],m[1]],unit:[1,1]}, rep=S.sy==='rep', good=(p,f,d)=>{try{return f();}catch(e){errs[p]=e.message;return d;}};
  const C=good('c',()=>{const c=coefs(S.c);if(c.length<2)throw Error('至少要一次式，例如 1, -2');if(is0(c[0]))throw Error('最高次的係數不能是 0');return c;},null); if(!C)return {...G,box:[-2,-1,2,1]};
  const dc=(S.c+S.d+(rep?S.ds:S.a)).includes('.'), deg=C.length-1, T=a=>texQ(a,dc); let D;
  if(rep&&S.diff)D=good('ds',()=>{const L=list(S.ds).filter(Boolean);if(!L.length)throw Error('請填除數');if(L.length>deg)throw Error(deg+' 次式最多除 '+deg+' 次');return L.map(t=>divisor(t).b);},[ONE]);
  else{ const b=good('d',()=>divisor(S.d),{b:ONE,a:ONE}); let n=1; if(rep)n=good('n',()=>{const v=rat(S.n);if(v[1]!==1n||v[0]<1n)throw Error('次數要填 1 以上的整數');if(v[0]>BigInt(deg))throw Error(deg+' 次式最多除 '+deg+' 次');return Number(v[0]);},deg); D=Array(n).fill(b.b); D.a=b.a; }
  const qa=!rep&&S.q?good('a',()=>{const a=S.a.trim()?rat(S.a):D.a;if(is0(a))throw Error('不能除以 0');return a;},ONE):ONE, doQ=!rep&&S.q&&!(qa[0]===1n&&qa[1]===1n);
  // 計算：每一次的乘積列、相加列
  const st=[]; let cur=C; D.forEach(b=>{const s=[cur[0]],p=[];for(let i=1;i<cur.length;i++){p.push(times(s[i-1],b));s.push(plus(cur[i],p[i-1]));}st.push({p,s});cur=s.slice(0,-1);}); const quo=cur, fq=doQ?quo.map(v=>over(v,qa)):quo;
  // 每一欄的寬度：數字對齊，負號掛在左邊
  const TC=C.map(T), rows=st.map(r=>({p:r.p.map(T),s:r.s.map(T)})), TQ=doQ?fq.map(T):[], kx=+S.cw, ky=+S.rh;
  // 學生版留空時，欄寬、列高、方框都只看題目給的數，不能看答案，不然會透露答案的長短；每格留「負號加兩位數」
  const bk=!!S.blank, hid=bk&&h.student, room=[.78,1], tall=bk?([...TC,...D.map(T)].some(t=>/frac/.test(t))?.8:.5):0;
  const W=TC.map((t,i)=>{const L=[t,...(hid?[]:[TQ[i],...rows.flatMap(r=>[r.s[i],i?r.p[i-1]:0])])].filter(Boolean).map(wid);if(bk)L.push(room);return [Math.max(...L.map(w=>w[0]+w[1]/2)),Math.max(...L.map(w=>w[1]/2))];}), step=Math.max(...W.slice(1).map((w,i)=>W[i][1]+w[0]))+.8*kx, X=W.map((w,i)=>({c:i*step,l:i*step-w[0],r:i*step+w[1]})), x=X[deg].r;
  const P=(a,b)=>pt([a*em,b*em]), put=(id,t,c,y)=>S.blank&&h.student&&!/^[cd]\d/.test(id)||lab(id,{tex:t,at:[P(c-wid(t)[0]/2,y)],dirs:['c'],stay:1,exact:1}), H=L=>Math.max(tall,...(hid?[]:L.map(half)));
  const LX=x+.7, mark=(k,y)=>{const t=T(D[k]),w=wid(t),a=half(t),cx=LX+.45+w[0]+w[1]/2;add('dv'+k,[P(LX,y+Math.max(a,.36)+.2),P(LX,y-a-.3),P(cx+w[1]/2+.4,y-a-.3)],{w:1});put('d'+k,t,cx,y);};
  let y=0, hh=Math.max(tall,...TC.map(half)); TC.forEach((t,i)=>put('c'+i,t,X[i].c,y)); mark(0,y);
  rows.forEach((r,k)=>{ const e=r.s.length-1, hp=H(r.p), hs=H(r.s); y-=hh+.72*ky+hp; r.p.forEach((t,i)=>put('p'+k+'n'+(i+1),t,X[i+1].c,y)); y-=hp+.42*ky; add('ln'+k,[P(X[0].l-.25,y),P(X[e].r+.3,y)],{w:1}); y-=Math.max(.4*ky,S.box?.5:.3)+hs;
    r.s.forEach((t,i)=>put(i===e?'r'+k:'s'+k+'n'+i,t,X[i].c,y)); if(S.box){const t=r.s[e],w=hid?room:wid(t),v=(hid?tall:half(t))+.28,z=X[e].c;add('r'+k+'x',[P(z-w[1]/2-w[0]-.28,y-v),P(z+w[1]/2+.28,y-v),P(z+w[1]/2+.28,y+v),P(z-w[1]/2-w[0]-.28,y+v)],{w:1},{closed:1});}
    hh=hs; if(k+1<rows.length&&(S.diff||S.every))mark(k+1,y); });
  let low=y-hh, left=X[0].l;
  if(doQ){ const t=T(qa),w=hid?room:wid(t),e=deg-1,hs=H(rows[0].s.slice(0,-1)),vx=X[0].l-.5,b=y-hs-.42*ky; add('qv',[P(vx,y+hs+.12),P(vx,b),P(X[e].r+.25,b)],{w:1}); put('qa',t,vx-.42-w[1]/2,y); const hq=H(TQ); TQ.forEach((t,i)=>put('q'+i,t,X[i].c,b-.42*ky-hq)); low=b-.42*ky-2*hq; left=vx-.42-w[1]-w[0]; }
  // 最左下角放一個看不見的小點，印出來才會留下書寫的空間
  if(bk)h.area('room',[[P(left,low),P(left+.02,low),P(left,low+.02)]],{c:'#ffffff',f:'s'});
  const lin=b=>'(x'+(is0(b)?'':(b[0]<0n?' + ':' − ')+plain(abs(b),dc))+')', same=rep&&!S.diff, R=st.map(r=>r.s[r.s.length-1]);
  if(!Object.keys(errs).length){ if(!rep)G.info='除以 '+say(doQ?[qa,neg(times(D[0],qa))]:[ONE,neg(D[0])],'x',dc)+'：商式 '+say(fq,'x',dc)+'，餘式 '+plain(R[0],dc);
    else if(same&&D.length===deg){G.info='f(x) = '+say([quo[0],...R.slice().reverse()],is0(D[0])?'x':lin(D[0]),dc); if(deg===3)G.info+=is0(R[2])?'，對稱中心 ('+plain(D[0],dc)+', '+plain(R[0],dc)+')':'（要找對稱中心，除數填 '+plain(over(neg(C[1]),times(Q(3n),C[0])),dc).replace('−','-')+'）';}
    else G.info='餘式依序是 '+R.map(r=>plain(r,dc)).join('、')+'，最後的商式 '+say(quo,'x',dc); }
  return G; };
const DEF={one:{c:'2, 3, -4, 5',d:'1/2'},rep:{c:'1, -3, 5, -1',d:'1'}};
Object.assign(FigUI.MORE,{synd:()=>({pos:{},txt:{},st:{},fs:12,sy:'one',...DEF.one,q:true,a:'',box:true,n:'3',diff:false,ds:'1, -2',every:false,blank:false,cw:1,rh:1})});
FigUI.VAR.synd='sy'; FigUI.PICK.synd=f=>({...DEF[f]});
FigUI.PANEL.synd=S=>{const r=S.sy==='rep'; return fs(r?'連續綜合除法':'綜合除法',row('被除式',inp('c','w','例如 1, -3, 5, -1','被除式的係數'))+err('c')+note('由高次填到低次，用逗號隔開，缺的項填 0。也可以直接打 x^3-3x^2+5x-1。')
   +(r&&S.diff?row('依序除以',inp('ds','w','例如 1, -2','依序的除數'))+err('ds')+note('除以 x − 1 填 1，除以 x + 2 填 -2。'):row('除數',inp('d','w','例如 1/2','除數'))+err('d')+note(r?'除以 x − 1 就填 1。':'除以 2x − 1，填 1/2 或直接打 2x-1 都可以。'))
   +(r?(S.diff?'':row('連除',inp('n','s','','連除幾次')+'次')+err('n'))+chk('diff','每次除不同的數')+(S.diff?'':chk('every','每次都寫出除數')):chk('q','商式再除以 x 的係數')+(S.q?row('除以',inp('a','s','自動','商式再除以'))+err('a')+note('空著會自動判斷，例如除以 2x − 1 就是 2。是 1 的時候不用再除，不會多出一列。'):'')))
  +fs('畫法',chk('box','餘式加方框')+chk('blank','計算過程只印在教師版')+(S.blank?note('學生版只留係數、除數和框線，中間讓學生自己算。按上面的「看學生版」可以先看樣子。'):'')+row('左右間距',rng('cw',.5,3,.1,'左右間距'))+row('上下間距',rng('rh',.6,3,.1,'上下間距'))+row('字級',seg('fs',[[10,'10'],[12,'12'],[14,'14']],'字級')));};
FigUI.HINT.synd='點數字可以改成別的字，例如 a；要整張留給學生算，勾右邊的「計算過程只印在教師版」。';
const N=[[/^c\d/,'係數'],[/^p\d/,'乘出來的數'],[/^s\d/,'相加的數'],[/^r\dx/,'餘式的方框'],[/^r\d/,'餘式'],[/^dv/,'除數的框線'],[/^d\d/,'除數'],[/^ln/,'橫線'],[/^qv/,'再除一次的框線'],[/^qa/,'再除的數'],[/^q\d/,'除完的商式']];
FigUI.EXT.synd={name:id=>(N.find(q=>q[0].test(id))||[])[1]||null,extra:()=>'',txt:()=>false,group:(id,F,isLab)=>{const q=N.find(q=>q[0].test(id));if(!q)return [];const L=[...new Set((isLab?F.L:F.P).map(x=>x.id))].filter(i=>N.find(z=>z[0].test(i))===q);return L.length>1?L:[];}};
}
