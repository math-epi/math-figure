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
