/*! 數學圖形工具 math-figure
 * mathedu.tw @math.epi 提供　© 2026 math.epi　版權所有
 * 使用規則：可內嵌到任何網頁程式使用，但必須標示來源「mathedu.tw @math.epi 提供」（工具畫面右上方會固定顯示，請勿移除）；
 * 不得營利或商業使用，不得複製後當作自己的作品。程式碼裡標有「© math.epi」的註解請保留。
 * 第三方：KaTeX（MIT）執行時由 CDN 載入，授權聲明見 THIRD-PARTY.md。
 */
/* 自由畫圖：用工具列放點、線、圓、記號，拖點時有關係的東西會跟著動。
   資料：S.pts 是點（by 有值時由別的東西決定位置），S.obj 是畫在上面的東西。座標單位是格子。 */
const Free=(()=>{
const {KIND,value,textTex}=Fig, {uni,sub,len,mid,ticks,chev,axes}=Fig._k, D=Math.PI/180;
const add2=(p,v,k=1)=>[p[0]+v[0]*k,p[1]+v[1]*k], dot2=(a,b)=>a[0]*b[0]+a[1]*b[1], crs=(a,b)=>a[0]*b[1]-a[1]*b[0], dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]), r2=v=>String(+(+v).toFixed(2)), ang=v=>(Math.atan2(v[1],v[0])/D+360)%360;
const num=s=>{try{return value(s).v;}catch(e){return 0;}};
const W=7,H=4.5; // 畫布的一半大小（格）

/* ---------- 算出每個點、每條線的位置 ---------- */
function solve(S,rd){
  const P={},G={},busy={},pt=Object.fromEntries(S.pts.map((p,i)=>[p.id,[p,i]])),ob=Object.fromEntries(S.obj.map(o=>[o.id,o]));
  const at=id=>{ if(id in P)return P[id]; const e=pt[id]; if(!e||busy[id])return null; busy[id]=1; const [p,i]=e; let v=null; const b=p.by;
    if(!b)v=rd?[rd('pts.'+i+'.x',p.x).v,rd('pts.'+i+'.y',p.y).v]:[num(p.x),num(p.y)];
    else { const A=b.p&&at(b.p); switch(b.t){
      case'mid':{const q=at(b.a),r=at(b.b);v=q&&r&&mid(q,r);break;}
      case'add':{const a=at(b.a),q=at(b.b),r=at(b.c);v=a&&q&&r&&[q[0]+r[0]-a[0],q[1]+r[1]-a[1]];break;}
      case'xy':{const q=at(b.x),r=at(b.y);v=q&&r&&[q[0],r[1]];break;}
      case'sym':{const c=at(b.c);v=A&&c&&[2*c[0]-A[0],2*c[1]-A[1]];break;}
      case'foot':case'ref':{const g=geo(b.o);if(A&&g&&g.k==='L'){const f=foot(A,g);v=b.t==='foot'?f:[2*f[0]-A[0],2*f[1]-A[1]];}break;}
      case'vec':{const g=geo(b.o);if(A&&g&&g.k==='L')v=add2(A,sub(g.b,g.a),b.s);break;}
      case'pj':{const o=ob[b.o],q=o&&o.p.map(at);if(A&&q&&q.every(Boolean))v=[A[0],q[0][1]+(q[3][1]-q[0][1])*b.u];break;}
      case'cir':{const c=at(b.c),a=at(b.a);if(c&&a){const r=dist(c,a);v=[c[0]+r*Math.cos(b.w*D),c[1]+r*Math.sin(b.w*D)];}break;}
      case'fab':{const q=at(b.a),r=at(b.b);v=A&&q&&r&&dist(q,r)>1e-9&&foot(A,{a:q,b:r});break;}
      case'cc':{const [x,y,z]=[at(b.a),at(b.b),at(b.c)];if(x&&y&&z){const d=2*crs(sub(y,x),sub(z,x));if(Math.abs(d)>1e-9){const p=sub(y,x),q=sub(z,x),P=dot2(p,p),Q=dot2(q,q);v=[x[0]+(q[1]*P-p[1]*Q)/d,x[1]+(p[0]*Q-q[0]*P)/d];}}break;}
      case'ic':{const [x,y,z]=[at(b.a),at(b.b),at(b.c)];if(x&&y&&z&&Math.abs(crs(sub(y,x),sub(z,x)))>1e-9){const i=dist(y,z),j=dist(z,x),k=dist(x,y),m=i+j+k;v=[0,1].map(n=>(i*x[n]+j*y[n]+k*z[n])/m);}break;}
      case'reg':{const x=at(b.a),y=at(b.b);if(x&&y){let q=x,w=sub(y,x);const c=Math.cos(360/b.n*D),s=Math.sin(360/b.n*D);for(let i=0;i<b.k;i++){q=add2(q,w);w=[w[0]*c-w[1]*s,w[0]*s+w[1]*c];}v=q;}break;}
      case'tan':{const g=geo(b.o);if(A&&g&&g.k==='C'){const d=dist(A,g.c);if(d>g.r+1e-9){const w=ang(sub(A,g.c)),f=Math.acos(g.r/d)/D;v=along(g,w+(b.k?-f:f));}}break;}
      case'tdir':{const g=geo(b.o);if(A&&g&&g.k==='C'){const w=uni(sub(A,g.c));v=add2(A,[-w[1],w[0]],b.s);}break;}
      case'bis':{const c=at(b.c),q=c&&angOf({at,geo},{o:b.c,a:b.r1,b:b.r2});if(q){const w=(q.s+q.e)/2*D;v=[c[0]+b.s*Math.cos(w),c[1]+b.s*Math.sin(w)];}break;}
      case'on':{const g=geo(b.o);v=g&&along(g,b.u);break;}
      case'nrm':{const q=at(b.a),r=at(b.b);if(A&&q&&r&&dist(q,r)>1e-9){const w=uni(sub(r,q));v=add2(A,[-w[1],w[0]],b.s);}break;}
      case'div':{const q=at(b.a),r=at(b.b),m=num(b.m),n=num(b.n);v=q&&r&&m+n>1e-9&&add2(q,sub(r,q),m/(m+n));break;}
      case'rot':{const c=at(b.c);v=A&&c&&turn(A,c,num(b.w));break;}
      case'dil':{const c=at(b.c);v=A&&c&&add2(c,sub(A,c),num(b.m));break;}
      case'tc':{const g=b.g.map(geo),L=g.every(Boolean)&&touch(g,b.s,b.r===undefined?null:num(b.r));v=L&&L[b.k]&&L[b.k].c||null;break;}
      case'tp':{const g=geo(b.o);if(A&&g)v=touchAt(g,A,b.f);break;}
      case'int':{const g=geo(b.a),q=geo(b.b),L=g&&q&&meet(g,q);v=L&&L[b.k]||null;break;} } }
    busy[id]=0; if(v&&!v.every(isFinite))v=null; return P[id]=v; };
  const geo=key=>{ if(key in G)return G[key]; const [oid,e]=key.split('.'),o=ob[oid]; let g=null; if(o){
    if(o.t==='seg'){const a=at(o.a),b=at(o.b);if(a&&b&&dist(a,b)>1e-9){const x=num(o.ex)/dist(a,b);g={k:'L',a,b,lo:o.k==='line'?-x:0,hi:o.k==='seg'?1:1+x};}}
    else if(o.t==='poly'){const n=o.p.length,i=+e,a=at(o.p[i]),b=at(o.p[(i+1)%n]);if(e!==undefined&&a&&b&&dist(a,b)>1e-9)g={k:'L',a,b,lo:0,hi:1};}
    else if(o.t==='circ'){const c=at(o.c),r=o.p?c&&at(o.p)&&dist(c,at(o.p)):rad(o);if(c&&r>0)g={k:'C',c,r};}
    else if(o.t==='arc'){const c=at(o.c),a=at(o.a),b=at(o.b);if(c&&a&&b&&dist(a,c)>1e-9&&dist(b,c)>1e-9){let s=ang(sub(a,c)),z=ang(sub(b,c));const w=o.v&&at(o.v);if(w?(ang(sub(w,c))-s+360)%360>(z-s+360)%360:o.fl)[s,z]=[z,s];if(z<=s+1e-9)z+=360;g={k:'C',c,r:dist(a,c),s,e:z};}}
    else if(o.t==='eli'){const c=at(o.c),x=num(o.rx),y=num(o.ry),t=num(o.rot)*D;if(c&&x>0&&y>0)g={k:'P',q:Array.from({length:121},(_,i)=>{const u=x*Math.cos(i*3*D),v=y*Math.sin(i*3*D);return [c[0]+u*Math.cos(t)-v*Math.sin(t),c[1]+u*Math.sin(t)+v*Math.cos(t)];})};}
    else if(o.t==='fn'){const L=fnPts(o).flat();if(L.length>1)g={k:'P',q:L};}
    else if(o.t==='spl'){const q=o.p.map(at);if(q.length>1&&q.every(Boolean))g={k:'P',q:smooth(q,o.cl)};} }
    if(g)g.key=key; return G[key]=g; };
  const rad=o=>rd?rd('obj.'+S.obj.indexOf(o)+'.r',o.r,Fig.rule(v=>v>0,'要大於 0')).v:num(o.r);
  const keys=S.obj.flatMap(o=>o.t==='poly'?o.p.map((_,i)=>o.id+'.'+i):['seg','circ','arc','eli','spl'].includes(o.t)?[o.id]:[]);
  return {at,geo,keys,ob,pt};
}
// 照式子畫的曲線：k 是 [橫放大,直放大,右移,上移]；中間斷開的（分母是 0、tan）分成幾段
const fnPts=o=>{ let f;try{f=Fig.parse(o.s);}catch(e){return [];} const a=num(o.lo),b=num(o.hi),K=o.k||[1,1,0,0],N=240,R=[];let r=[],p0=null; if(!(b>a))return []; for(let i=0;i<=N;i++){const x=a+(b-a)*i/N,y=Fig.at(f,x),p=[K[0]*x+K[2],K[1]*y+K[3]];if(!isFinite(y)||Math.abs(p[1])>60){if(r.length>1)R.push(r);r=[];p0=null;continue;}if(p0&&Math.abs(p[1]-p0[1])>12){if(r.length>1)R.push(r);r=[];}r.push(p);p0=p;} if(r.length>1)R.push(r);return R; };
const turn=(p,c,w)=>{const v=sub(p,c),x=Math.cos(w*D),y=Math.sin(w*D);return [c[0]+v[0]*x-v[1]*y,c[1]+v[0]*y+v[1]*x];};
// 相切圓：g 是兩個（另外給半徑 r）或三個線、圓，sg 是每一個的相切方式 [f,e]：直線是在哪一側，圓是外切 [1,1]、在裡面 [1,-1]、包住它 [-1,1]
function touch(g,sg,r){ const X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],M=[],Q=[];
  g.forEach((q,i)=>{const [f,e]=sg[i];if(q.k==='L'){const u=uni(sub(q.b,q.a)),n=[-u[1],u[0]];M.push([n[0],n[1],-e,-dot2(n,q.a)]);}else if(q.k==='C')Q.push([-2*q.c[0],-2*q.c[1],-2*f*e*q.r,dot2(q.c,q.c)-q.r*q.r]);});
  if(M.length+Q.length!==g.length)return []; if(r!==null)M.push([0,0,1,-r]); Q.slice(1).forEach(q=>M.push(q.map((v,i)=>v-Q[0][i])));
  const ok=p=>p.every(isFinite)&&p[2]>1e-6&&g.every((q,i)=>q.k==='L'||sg[i][0]*q.r+sg[i][1]*p[2]>-1e-9);
  const [a,b,c]=M; if(!b)return []; const n=X(a,b),N=d3(n,n); if(N<1e-12)return []; const P=X(b,n).map((v,i)=>(-a[3]*v-b[3]*X(n,a)[i])/N); let T=[];
  if(!Q.length){const k=d3(c,n);if(Math.abs(k)<1e-9)return [];T=[-(d3(c,P)+c[3])/k];}
  else {const q=Q[0],A=n[0]**2+n[1]**2-n[2]**2,B=2*(P[0]*n[0]+P[1]*n[1]-P[2]*n[2])+d3(q,n),C=P[0]**2+P[1]**2-P[2]**2+d3(q,P)+q[3],z=Math.max(n[0]**2+n[1]**2,n[2]**2);
    if(Math.abs(A)<1e-9*z){if(Math.abs(B)>1e-12)T=[-C/B];}else {const t=B*B-4*A*C;if(t>=-1e-9*(B*B+Math.abs(4*A*C)+1e-9)){const w=Math.sqrt(Math.max(0,t));T=[(-B-w)/(2*A),(-B+w)/(2*A)];}}}
  return T.map(t=>P.map((v,i)=>v+n[i]*t)).map(p=>ok(p)?{c:[p[0],p[1]],r:p[2]}:null); }
const touchAt=(g,c,f)=>{if(g.k==='L')return foot(c,g);if(g.k!=='C'||dist(c,g.c)<1e-9)return null;return add2(g.c,uni(sub(c,g.c)),f*g.r);};
// 依點的位置挑最接近的那一個相切圓
function bestTouch(R,D,r){ const g=D.map(d=>R.geo(d.tg));if(!g.every(Boolean))return null; let b=null; const S0=g.map(q=>q.k==='L'?[[1,1],[1,-1]]:[[1,1],[1,-1],[-1,1]]);
  const go=(i,s)=>{if(i<g.length){S0[i].forEach(x=>go(i+1,[...s,x]));return;}touch(g,s,r).forEach((q,k)=>{if(!q)return;let e=0;g.forEach((h,j)=>{const t=touchAt(h,q.c,s[j][0]);if(!t){e+=1e6;return;}e+=dist(t,[D[j].x,D[j].y])+(near(h,t).d>1e-6?near(h,t).d+.5:0);});if(!b||e<b.e-1e-9)b={e,k,s,c:q.c,r:q.r};});}; go(0,[]); return b&&b.e<1e5?b:null; }
const unit=t=>{const m=/^(.*?)\s*(mm|cm|km|m)(\^?2|²)?$/.exec(t);return m&&!t.includes('\\')?textTex(m[1])+(m[1]?'\\,':'')+'\\mathrm{'+m[2]+'}'+(m[3]?'^{2}':''):textTex(t);}; // 14 cm 的單位要用正體
const degF=v=>{const r=Math.round(v);return Math.abs(v-r)<.02?r+'^{\\circ}':'\\approx '+v.toFixed(1)+'^{\\circ}';};
const foot=(p,g)=>{const v=sub(g.b,g.a);return add2(g.a,v,dot2(sub(p,g.a),v)/dot2(v,v));};
const along=(g,u)=>g.k==='L'?add2(g.a,sub(g.b,g.a),u):g.k==='C'?[g.c[0]+g.r*Math.cos(u*D),g.c[1]+g.r*Math.sin(u*D)]:(()=>{const n=g.q.length-1,i=Math.max(0,Math.min(n-1,Math.floor(u)));return add2(g.q[i],sub(g.q[i+1],g.q[i]),Math.max(0,Math.min(1,u-i)));})();
const smooth=(q,cl)=>{const n=q.length,g=i=>cl?q[(i+n)%n]:i<0?add2(q[0],sub(q[0],q[1])):i>=n?add2(q[n-1],sub(q[n-1],q[n-2])):q[i],r=[],m=cl?n:n-1; for(let i=0;i<m;i++){const [a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];for(let j=0;j<16;j++){const t=j/16,f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);r.push([f(0),f(1)]);}} r.push(cl?q[0]:q[n-1]);return r;};
// 弧上記號的範圍：整段弧，或圓上兩點之間（逆時針）
const arcOf=(R,o,g)=>{ if(!o.a)return g.s===undefined?null:[g.s,g.e]; const a=R.at(o.a),b=R.at(o.b); if(!a||!b)return null; const s=ang(sub(a,g.c));let e=ang(sub(b,g.c));while(e<=s+1e-6)e+=360;return [s,e]; };
const arcPiece=p=>{ const s=S(),R=solve(s),T=tolU(16);let b=null;for(const k of R.keys){const g=R.geo(k);if(!g||g.k!=='C')continue;const n=near(g,p);if(n.d<T&&(!b||n.d<b.d))b={d:n.d,g,k,u:n.u};} if(!b)return null; const on=s.pts.filter(q=>!q.tx).map(q=>({q,v:R.at(q.id)})).filter(q=>q.v&&Math.abs(dist(q.v,b.g.c)-b.g.r)<1e-3).map(q=>({id:q.q.id,t:ang(sub(q.v,b.g.c))})).sort((x,y)=>x.t-y.t).filter((q,i,A)=>!i||q.t-A[i-1].t>.01);
  if(on.length>1){const u=(b.u%360+360)%360;let i=on.findIndex(q=>q.t>u);if(i<0)i=0;const B=on[i],A=on[(i-1+on.length)%on.length];const r={t:'arc',g:b.k,a:A.id,b:B.id};const z=arcOf(R,r,b.g);if(b.g.s===undefined||[z[0]+.01,z[1]-.01].every(t=>{while(t<b.g.s-1e-6)t+=360;while(t>b.g.s+360)t-=360;return t<=b.g.e+1e-6;}))return {...r,d:b.d,z,G:b.g};}
  return b.g.s===undefined?null:{g:b.k,d:b.d,z:[b.g.s,b.g.e],G:b.g}; };
// 離 p 最近的位置：{u,p,d}
function near(g,p){ if(g.k==='L'){const v=sub(g.b,g.a),u=Math.max(g.lo,Math.min(g.hi,dot2(sub(p,g.a),v)/dot2(v,v))),q=along(g,u);return {u,p:q,d:dist(p,q)};}
  if(g.k==='C'){let u=ang(sub(p,g.c));if(g.s!==undefined){while(u<g.s)u+=360;if(u>g.e)u=u-g.e<g.s+360-u?g.e:g.s;}const q=along(g,u);return {u,p:q,d:dist(p,q)};}
  let b={d:1e9};for(let i=1;i<g.q.length;i++){const a=g.q[i-1],v=sub(g.q[i],a),l=dot2(v,v)||1,t=Math.max(0,Math.min(1,dot2(sub(p,a),v)/l)),q=add2(a,v,t),d=dist(p,q);if(d<b.d)b={u:i-1+t,p:q,d};} return b; }
// 兩條線的交點，順序固定，拖動時同一個交點才不會跳到另一個
function meet(g,h){ if(g.k==='L'&&h.k==='L'){const u=sub(g.b,g.a),v=sub(h.b,h.a),c=crs(u,v);if(Math.abs(c)<1e-9*len(u)*len(v))return [];return [add2(g.a,u,crs(sub(h.a,g.a),v)/c)];}
  if(g.k==='L'&&h.k==='C'){const u=uni(sub(g.b,g.a)),f=foot(h.c,g),q=h.r*h.r-dist(f,h.c)**2;if(q<-1e-9)return [];const s=Math.sqrt(Math.max(0,q));return [add2(f,u,-s),add2(f,u,s)];}
  if(g.k==='C'&&h.k==='L')return meet(h,g);
  if(g.k==='C'&&h.k==='C'){const d=dist(g.c,h.c);if(d<1e-9)return [];const a=(d*d+g.r**2-h.r**2)/(2*d),q=g.r**2-a*a;if(q<-1e-9)return [];const v=uni(sub(h.c,g.c)),m=add2(g.c,v,a),s=Math.sqrt(Math.max(0,q));return [add2(m,[-v[1],v[0]],s),add2(m,[v[1],-v[0]],s)];}
  if(g.k!=='P')return meet(h,g); const r=[]; for(let i=1;i<g.q.length;i++){const a=g.q[i-1],b=g.q[i];if(dist(a,b)<1e-9)continue;const e={k:'L',a,b,lo:0,hi:1};
    if(h.k==='P'){for(let j=1;j<h.q.length;j++){const f={k:'L',a:h.q[j-1],b:h.q[j],lo:0,hi:1};if(dist(f.a,f.b)<1e-9)continue;const p=meet(e,f)[0];if(p&&has(e,p)&&has(f,p))r.push(p);}}
    else meet(e,h).forEach(p=>has(e,p)&&!r.some(q=>dist(p,q)<1e-6)&&r.push(p));} return r; }
const has=(g,p,e=1e-6)=>{const n=near(g,p);return n.d<=e;};
const inside=(q,p)=>{let c=0;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i][1]>p[1])!==(q[j][1]>p[1])&&p[0]<(q[j][0]-q[i][0])*(p[1]-q[i][1])/(q[j][1]-q[i][1])+q[i][0])c^=1;return !!c;};
const planes=(S,R)=>S.obj.filter(o=>o.pl).map(o=>({o,q:o.p.map(R.at)})).filter(x=>x.q.every(Boolean));
// 線段有一端在平面上時，落在平面範圍裡的那一段：[從哪裡, 到哪裡]
function cut(S,R,o){ const a=R.at(o.a),b=R.at(o.b); if(o.k!=='seg'||!a||!b)return null; for(const {q} of planes(S,R)){const A=inside(q,a),B=inside(q,b);if(!A&&!B)continue;if(A&&B)return [0,1];
    let u=null;const e={k:'L',a,b,lo:0,hi:1};q.forEach((p,i)=>{const f={k:'L',a:p,b:q[(i+1)%q.length],lo:0,hi:1},m=meet(e,f)[0];if(m&&has(e,m)&&has(f,m))u=near(e,m).u;});if(u!==null)return A?[0,u]:[u,1];} return null; }
// 塗色：p 所在、被線圍起來的那一塊，回傳外圈和中間的洞；沒有圍起來就回傳 null
function face(S,R,p){ if(!R.net)R.net=net(S,R); const inn=R.net.filter(l=>l.a>1e-6&&inside(l.q,p)).sort((a,b)=>a.a-b.a)[0]; if(!inn)return null;
  let H=R.net.filter(l=>l.a<-1e-6&&l.c!==inn.c&&!inside(l.q,p)&&inside(inn.q,l.q[0])); H=H.filter(h=>!H.some(k=>k!==h&&k.c!==h.c&&inside(k.q,h.q[0]))); return [inn.q,...H.map(h=>h.q)]; }
// 把所有線在交點切開，再沿著每一塊的邊走一圈
function net(S,R){ const G=R.keys.map(k=>R.geo(k)).filter(Boolean); S.obj.forEach(o=>{const z=o.t==='arc'&&R.geo(o.id);if(!z)return;const a=along(z,z.s),b=along(z,z.e);if(o.m==='sec')G.push({k:'L',a:z.c,b:a,lo:0,hi:1},{k:'L',a:z.c,b,lo:0,hi:1});if(o.m==='cho')G.push({k:'L',a,b,lo:0,hi:1});});
  const X=G.map(()=>[]),end=g=>g.k==='L'?[along(g,g.lo),along(g,g.hi)]:g.k==='C'?g.s===undefined?[]:[along(g,g.s),along(g,g.e)]:[g.q[0],g.q[g.q.length-1]], put=(i,q)=>{const n=near(G[i],q);if(n.d<.012)X[i].push([n.u,q]);};
  G.forEach((a,i)=>{ if(a.k==='L')end(a).forEach(q=>put(i,q)); G.forEach((b,j)=>{ if(i===j)return; end(b).forEach(q=>{const n=near(a,q);if(n.d<.012)X[i].push([n.u,q]);}); if(j<i)return;
      let M=meet(a,b); if(!M.length&&(a.k==='C'||b.k==='C')&&a.k!=='P'&&b.k!=='P'){ // 差一點點沒碰到的相切也算
        const [c,l]=a.k==='C'?[a,b]:[b,a];if(l.k==='L'){const f=foot(c.c,l);if(Math.abs(dist(f,c.c)-c.r)<.012)M=[f];}else{const d=dist(a.c,b.c);if(d>1e-6&&Math.min(Math.abs(d-a.r-b.r),Math.abs(d-Math.abs(a.r-b.r)))<.012){const v=uni(sub(b.c,a.c));M=[add2(a.c,v,d<b.r?-a.r:a.r)];}} }
      if(M.length===2&&dist(M[0],M[1])<.03&&a.k!=='P'&&b.k!=='P')M=[mid(M[0],M[1])];
      M.forEach(q=>{if(near(a,q).d<.012&&near(b,q).d<.012){put(i,q);put(j,q);}}); }); });
  const V=[],hash=new Map(),vid=q=>{const x=Math.round(q[0]*50),y=Math.round(q[1]*50);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const k of hash.get((x+i)+','+(y+j))||[])if(dist(V[k],q)<.012)return k;V.push(q);const h=x+','+y;if(!hash.has(h))hash.set(h,[]);hash.get(h).push(V.length-1);return V.length-1;}, E=new Set();
  X.forEach(L=>L.forEach(e=>{e[2]=vid(e[1]);}));
  G.forEach((g,i)=>{ const L=X[i]; if(g.k==='C'){const s=g.s===undefined?0:g.s,e=g.s===undefined?360:g.e,n=Math.max(8,Math.ceil((e-s)/3));for(let k=0;k<=n;k++){const u=s+(e-s)*k/n;if(!L.some(x=>Math.min(Math.abs(x[0]-u),g.s===undefined?360-Math.abs(x[0]-u):1e9)*D*g.r<.03))L.push([u,along(g,u)]);}} else if(g.k==='P')g.q.forEach((q,k)=>{if(!L.some(x=>dist(x[1],q)<.02))L.push([k,q]);});
    L.sort((a,b)=>a[0]-b[0]); const I=L.map(x=>x[2]===undefined?vid(x[1]):x[2]); if(g.k==='C'&&g.s===undefined||g.k==='P'&&dist(g.q[0],g.q[g.q.length-1])<1e-6)I.push(I[0]); for(let k=1;k<I.length;k++)if(I[k]!==I[k-1]){E.add(I[k-1]+'>'+I[k]);E.add(I[k]+'>'+I[k-1]);} });
  const N=V.map(()=>[]);E.forEach(e=>{const [a,b]=e.split('>').map(Number);N[a].push(b);}); N.forEach((L,a)=>{L.forEach((b,i)=>L[i]=[b,Math.atan2(V[b][1]-V[a][1],V[b][0]-V[a][0])]);L.sort((x,y)=>x[1]-y[1]);});
  const C=V.map(()=>-1);let c=0;V.forEach((_,i)=>{if(C[i]>=0)return;const st=[i];C[i]=c;while(st.length)for(const [b] of N[st.pop()])if(C[b]<0){C[b]=c;st.push(b);}c++;});
  const seen=new Set(),out=[]; E.forEach(e0=>{if(seen.has(e0))return;let [a,b]=e0.split('>').map(Number);const L=[];for(let k=0;k<1e5&&!seen.has(a+'>'+b);k++){seen.add(a+'>'+b);L.push(a);const n=N[b],i=n.findIndex(x=>x[0]===a),z=n[(i+n.length-1)%n.length][0];a=b;b=z;}
    const q=trim(L).map(i=>V[i]);let s=0;q.forEach((p,i)=>{s+=crs(p,q[(i+1)%q.length])/2;});if(q.length>2)out.push({q,a:s,c:C[L[0]]});}); return out; }
// 走進死路又走回來的線不算邊
const trim=L=>{for(let go=1;go&&L.length>2;){go=0;for(let i=0;i<L.length;i++)if(L[i]===L[(i+2)%L.length]){const j=(i+1)%L.length,k=(i+2)%L.length;L=L.filter((_,m)=>m!==j&&m!==k);go=1;break;}}return L;};
// 塗色的位置跟著附近的點走，圖被拖動時才會留在同一塊
function anchor(S,R,p){ const L=S.pts.filter(q=>!q.tx&&R.at(q.id)).map(q=>({id:q.id,p:R.at(q.id)})).sort((a,b)=>dist(a.p,p)-dist(b.p,p)).slice(0,8); let b=null; for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)for(let k=j+1;k<L.length;k++){const [x,y,z]=[L[i],L[j],L[k]],u=sub(y.p,x.p),v=sub(z.p,x.p),d=crs(u,v);if(Math.abs(d)<.2)continue;const w=sub(p,x.p),s=crs(w,v)/d,t=crs(u,w)/d,c=Math.abs(s)+Math.abs(t)+Math.abs(1-s-t);if(!b||c<b.c-1e-6)b={c,q:[x.id,y.id,z.id],w:[s,t]};}
  if(b)return {q:b.q,w:b.w}; if(L.length>1&&dist(L[0].p,L[1].p)>1e-6){const u=sub(L[1].p,L[0].p),w=sub(p,L[0].p),l=dot2(u,u);return {q:[L[0].id,L[1].id],w:[dot2(w,u)/l,crs(u,w)/l]};} return L.length?{q:[L[0].id],w:sub(p,L[0].p)}:{q:[],w:p}; }
function seed(R,o){ const q=o.q.map(R.at); if(!q.every(Boolean))return null; if(q.length===3)return add2(add2(q[0],sub(q[1],q[0]),o.w[0]),sub(q[2],q[0]),o.w[1]); if(q.length===2){const u=sub(q[1],q[0]);return add2(add2(q[0],u,o.w[0]),[-u[1],u[0]],o.w[1]);} return q.length?add2(q[0],o.w):o.w; }
const same=(f,g)=>!!f&&!!g&&f[0].length===g[0].length&&dist(f[0][0],g[0][0])<1e-6;
// 角的兩邊：線上的方向
const ray=(R,r)=>{const g=R.geo(r.g);return g&&g.k==='L'?uni(sub(g.b,g.a)).map(v=>v*r.s):null;};
function angOf(R,o){ const v=R.at(o.o),a=ray(R,o.a),b=ray(R,o.b); if(!v||!a||!b)return null; let s=ang(a),e=ang(b); if(e<s-1e-9)e+=360; if(e-s>360)e-=360; if(!o.big&&e-s>180+1e-9){const t=s;s=e-360;e=t;} return {v,a,b,s,e,w:e-s}; }

/* ---------- 畫成圖 ---------- */
KIND.free=(h,S)=>{ const {add,dot,pt,lab,area,st}=h, u=S.u, R=solve(S,h.rd); let G={unit:[u,u],proj:m=>[m[0]*u,m[1]*u],box:[-W*u,-H*u,W*u,H*u]};
  if(S.axon){const ax={...S.ax,ratio:'1'};let w=9;try{w=value(ax.x1).v-value(ax.x0).v;}catch(e){} h.S={...S,ax,size:Math.max(1,w)*u};const A=axes(h,ax);h.S=S;A.finish();G=A;}
  const g={u}, ends=[]; const link={}; const nb=(a,b)=>{(link[a]=link[a]||[]).push(R.at(b));(link[b]=link[b]||[]).push(R.at(a));};
  const all=S.pts.map(p=>R.at(p.id)).filter(Boolean), cen=all.length?all.reduce((s,p)=>add2(s,p,1/all.length),[0,0]):[0,0];
  if(S.gp&&!S.axon&&all.length){const X=all.map(p=>p[0]),Y=all.map(p=>p[1]),a=Math.floor(Math.min(...X))-1,b=Math.ceil(Math.max(...X))+1,c=Math.floor(Math.min(...Y))-1,d=Math.ceil(Math.max(...Y))+1;for(let x=a;x<=b;x++)add('grid',[pt([x,c]),pt([x,d])],{c:'y',w:0},{fam:'gx',light:1});for(let y=c;y<=d;y++)add('grid',[pt([a,y]),pt([b,y])],{c:'y',w:0},{fam:'gy',light:1});}
  let lost=0; S.obj.forEach(o=>{if(o.t!=='fill')return;const p=seed(R,o),f=p&&face(S,R,p);if(f)area(o.id+'f',f.map(l=>l.map(q=>pt(q))),{c:'b',f:'l'});else lost++;});
  S.obj.forEach(o=>{ const id=o.id, q=o.p&&Array.isArray(o.p)?o.p.map(R.at):null, z=R.geo(id);
    if(o.t==='seg'){ if(!z){lost++;return;} nb(o.a,o.b); const A=along(z,z.lo),B=along(z,z.hi),k=o.ar&&o.k==='seg'?{tip:'stealth',tipE:true,tipS:o.ar===2}:{}, c=o.hp&&o.hp!=='s'&&cut(S,R,o);
      if(c){ const M=[pt(along(z,c[0])),pt(along(z,c[1]))]; if(c[0]>1e-6)add(id,[pt(z.a),M[0]],{w:2},{...k,tipE:false}); if(c[1]<1-1e-6)add(id,[M[1],pt(z.b)],{w:2},{...k,tipS:false}); if(o.hp==='d'){const n=h.P.length;add(id,M,{w:2});if(h.P.length>n&&h.P[n].s.d==='s')h.P[n].s.d='d';} }
      else add(id,[pt(A),pt(B)],{w:2},k);
      if(o.n){const v=uni(sub(B,A)),r=v[0]>1e-6||Math.abs(v[0])<1e-6&&v[1]>0,e=r?B:A;lab(id+'n',{tex:textTex(o.n),at:[pt(e),pt(along(z,r?z.hi*.9+z.lo*.1:z.lo*.9+z.hi*.1))],ang:Math.atan2(v[1],v[0])+(r?0:Math.PI),gap:.12,c:st(id).c});} }
    else if(o.t==='poly'){ if(!q.every(Boolean)){lost++;return;} if(o.f)area(id+'f',[q.map(p=>pt(p))],{c:o.pl?'b':'y',f:'l'}); q.forEach((p,i)=>{const j=(i+1)%q.length;nb(o.p[i],o.p[j]);add(id+'e'+i,[pt(p),pt(q[j])],{w:2},{round:1});});
      if(o.pl&&o.n){ // 平面的名稱：右邊的邊上一條小弧線
        const p=add2(q[1],sub(q[2],q[1]),.8),v=i=>[pt([p[0]-.36/u,p[1]-.13/u]),pt([p[0]-.2/u,p[1]+.02/u]),pt([p[0],p[1]+.08/u]),pt([p[0]+.36/u,p[1]+.06/u])][i];const s=smooth([0,1,2,3].map(i=>v(i).m)).filter((_,i)=>i%4===0);add(id+'w',s.map(m=>pt(m)),{w:1});lab(id+'n',{tex:textTex(o.n),at:[pt([p[0]+.36/u,p[1]+.06/u])],dirs:['e'],stay:1,gap:.08,first:1,c:st(id+'e1').c}); } }
    else if(o.t==='circ'){ if(!z){lost++;return;} if(o.f)area(id+'f',[Array.from({length:90},(_,i)=>pt(along(z,i*4)))],{c:'y',f:'l'}); h.arc(id,z.c,z.r,z.r,0,360,{w:2}); }
    else if(o.t==='arc'){ if(!z){lost++;return;} const L=[];for(let i=0;i<=60;i++)L.push(pt(along(z,z.s+(z.e-z.s)*i/60)));const m=o.m||'arc'; if(o.f&&m!=='arc')area(id+'f',[m==='sec'?[pt(z.c),...L]:L],{c:'y',f:'l'}); h.arc(id,z.c,z.r,z.r,z.s,z.e,{w:2}); if(m==='sec')add(id+'e0',[L[0],pt(z.c),L[60]],{w:2},{round:1}); if(m==='cho')add(id+'e0',[L[0],L[60]],{w:2}); }
    else if(o.t==='eli'||o.t==='spl'){ if(!z){lost++;return;} if(o.f&&(o.t==='eli'||o.cl))area(id+'f',[z.q.map(p=>pt(p))],{c:'y',f:'l'}); if(o.t==='eli'&&!num(o.rot))h.arc(id,R.at(o.c),num(o.rx),num(o.ry),0,360,{w:2}); else add(id,z.q.map(p=>pt(p)),{w:2},{round:!o.ar,...(o.ar&&!o.cl?{tip:'stealth',tipE:true,tipS:o.ar===2}:{})}); }
    else if(o.t==='ang'){ const a=angOf(R,o); if(!a){lost++;return;} const big=a.w<35?.62:.45;
      if(o.sq){const s=.24/u;add(id,[pt(add2(a.v,a.a,s)),pt(add2(add2(a.v,a.a,s),a.b,s)),pt(add2(a.v,a.b,s))],{w:1});}
      else { for(let k=0;k<(o.m||1);k++){const r=(big+k*.09)*(o.r||1)/u;h.arc(id,a.v,r,r,a.s,a.e,{w:1});}
        const t=o.dg?degF(a.w):textTex(o.s||''); if(t){const w=(a.s+a.e)/2*D,r=(big*(o.r||1)+((o.m||1)-1)*.09+.05)/u;lab(id+'l',{tex:t,inside:1,at:[1,1.4,2].map(k=>pt([a.v[0]+Math.cos(w)*r*k,a.v[1]+Math.sin(w)*r*k])),ang:w,gap:.05,c:st(id).c});} } }
    else if(o.t==='fn'){ const L=fnPts(o); if(!L.length){lost++;return;} L.forEach((q,i)=>{const E=i===L.length-1&&(o.ar===1||o.ar===2),B=!i&&o.ar>1;add(id,q.map(p=>pt(p)),{w:2},{round:!o.ar,...(E||B?{tip:'stealth',tipE:E,tipS:B}:{})});}); }
    else if(o.t==='grid'){ const a=R.at(o.a),b=R.at(o.b),s=num(o.s),z=o.o||[0,0]; if(!a||!b||!(s>0)){lost++;return;} const lo=[0,1].map(i=>Math.min(a[i],b[i])),hi=[0,1].map(i=>Math.max(a[i],b[i])),st1=i=>{const L=[];for(let k=Math.ceil((lo[i]-z[i])/s-1e-6);L.length<200&&z[i]+k*s<=hi[i]+1e-6;k++)L.push(z[i]+k*s);return L;}; st1(0).forEach(x=>add(id,[pt([x,lo[1]]),pt([x,hi[1]])],{c:'y',w:0},{back:1}));st1(1).forEach(y=>add(id,[pt([lo[0],y]),pt([hi[0],y])],{c:'y',w:0},{back:1})); }
    else if(o.t==='pat'){ const a=R.at(o.a); if(!a){lost++;return;} const L=o.q.map(l=>l.map(q=>pt(add2(a,q)))); if(o.f)area(id+'f',L,{c:'y',f:'l'}); L.forEach(l=>add(id,o.cl?[...l,l[0]]:l,{w:2},{round:!o.ar,...(o.ar&&!o.cl?{tip:'stealth',tipE:true,tipS:o.ar===2}:{})})); }
    else if(o.t==='tick'&&o.arc){ const g0=R.geo(o.g),r=g0&&g0.k==='C'&&arcOf(R,o,g0); if(!r){lost++;return;} const m=(r[0]+r[1])/2; for(let k=0;k<(o.m||1);k++){const t=m+(k-((o.m||1)-1)/2)*(.09/u/g0.r)/D,v=[Math.cos(t*D),Math.sin(t*D)];add(id,[pt(add2(g0.c,v,g0.r+.1/u)),pt(add2(g0.c,v,g0.r-.1/u))],{w:2},{gm:along(g0,m)});} }
    else if(o.t==='tick'||o.t==='chev'||o.t==='len'){ const a=R.at(o.a),b=R.at(o.b); if(!a||!b||dist(a,b)<1e-9){lost++;return;}
      if(o.t!=='len')(o.t==='tick'?ticks:chev)(h,g,id,a,b,o.m); else {let m=mid(a,b),v=uni(sub(b,a));let w=[-v[1],v[0]];const own=o.g&&R.ob[o.g.split('.')[0]],Q=own&&own.t==='poly'?own.p.map(R.at).filter(Boolean):[],ce=Q.length?Q.reduce((s,p)=>add2(s,p,1/Q.length),[0,0]):cen;if(dot2(w,sub(m,ce))<-1e-9)w=[-w[0],-w[1]];if(o.sd)w=[-w[0],-w[1]];const k=o.k||'n',off=(+o.of||.4)/u;if(k==='dim'){add(id,[pt(add2(a,w,off)),pt(add2(b,w,off))],{w:1},{tip:'stealth',tipE:true,tipS:true});m=add2(m,w,off);}else if(k==='cur'){const L=Array.from({length:25},(_,i)=>add2(add2(a,sub(b,a),i/24),w,off*4*(i/24)*(1-i/24)));add(id,L.map(q=>pt(q)),{w:1,d:'d'});m=add2(m,w,off);}lab(id+'l',{tex:unit(o.s||r2(dist(a,b))),at:k==='n'?[pt(m),pt(add2(a,sub(b,a),.4)),pt(add2(a,sub(b,a),.6))]:[pt(m)],ang:Math.atan2(w[1],w[0]),gap:.09});} }
    else if(o.t==='text'){ const p=R.at(o.a);if(p)lab(id,{tex:(o.sm?'\\scriptstyle ':'')+unit(o.s||'文字'),bg:o.bg,bd:o.bd,...(o.bg||o.bd?{bp:o.bp??(o.bd||o.bg!==true?.1:.04)}:{}),exact:!!o.an,at:[pt(p)],...(o.an?{dirs:[o.an],gap:+o.g||0}:{dirs:['c']}),stay:1,first:1}); }
  });
  S.pts.forEach(p=>{ const v=R.at(p.id); if(!v){lost++;return;} if(p.tx)return; const d=p.d||'none'; if(d==='none'||h.off(p.id))h.P.push({id:p.id,ghost:1,mk:1,dot:1,h:p.id,pts:[pt(v)],s:st(p.id)}); else dot(p.id,pt(v),d==='open',{c:'k',w:2},{h:p.id});
    if(p.n){ const L=(link[p.id]||[]).filter(Boolean).map(q=>uni(sub(q,v))), s=L.reduce((a,b)=>add2(a,b),[0,0]), A={e:[1,0],ne:[.7,.7],n:[0,1],nw:[-.7,.7],w:[-1,0],sw:[-.7,-.7],s:[0,-1],se:[.7,-.7]}; const D8=['ne','n','nw','e','w','se','s','sw']; const D9=len(s)<.05?D8:D8.slice().sort((a,b)=>dot2(A[a],s)-dot2(A[b],s));
      lab('n:'+p.id,{tex:(p.sm?'\\scriptstyle ':'')+textTex(p.n),bg:p.bg,bd:p.bd,...(p.bg||p.bd?{bp:p.bp??(p.bd||p.bg!==true?.1:.04)}:{}),exact:!!p.an,at:[pt(v)],...(p.an?{dirs:[p.an],stay:1,first:1,gap:+p.g||0}:{dirs:D9,gap:d==='none'?.07:.1}),c:st(p.id).c}); } });
  // 讀進來的圖照原本的先後順序疊：z 是第幾層，沒有寫的（後來才畫的）放最上層
  const mz=Math.max(0,...S.obj.map(o=>o.z||0),...S.pts.map(p=>p.z||0)); if(mz){const Z=new Map([...S.obj,...S.pts].map(o=>[o.id,o])),lay=i=>{const o=Z.get(base(i));return o?(/^n:/.test(i)&&o.lz!==undefined?o.lz:o.z)??mz:mz;};h.P.forEach(p=>p.lay=lay(p.id));h.L.forEach(l=>l.lay=lay(l.id));}
  if(lost)h.notes.push('有些東西目前沒有位置（例如兩條線現在不相交），拖回來就會出現');
  return G; };

/* ---------- 工具列 ---------- */
const I=d=>`<svg viewBox="0 0 28 22" aria-hidden="true">${d}</svg>`, L=(d,x='')=>`<path d="${d}" ${x}/>`, O=(x,y,r=2.2)=>`<circle cx="${x}" cy="${y}" r="${r}" class="d"/>`;
const TOOL={
 sel:['選取',I(L('M9 3 20 12 14.5 12.8 17.5 18.6 15 19.8 12.2 14 9 17.5Z','class="d"')),0,'拖點可以移動，點線、點或文字會跳出選項。按 Delete 刪掉選到的東西。'],
 pt:['點',I(O(14,11,3.4)),1,'點一下放一個點。靠近線、交點、中點時會自動吸過去。'],
 seg:['線段',I(L('M5 17 23 5')+O(5,17)+O(23,5)),2,'點起點，再點終點；也可以按住直接拖過去。'],
 line:['直線',I(L('M2 19 26 3')+O(9,14.3)+O(19,7.7)),2,'點兩個位置，直線會通過這兩點並往外延長。'],
 vec:['向量',I(L('M5 17 21 6.3')+L('M24 4.3 16.6 5.6 20 10.7Z','class="d"')),2,'點起點，再點箭頭要指到的位置。'],
 circ:['圓',I('<circle cx="14" cy="11" r="8.5"/>'+O(14,11,1.8)),2,'先點圓心，再點圓要通過的位置。'],
 semi:['半圓',I(L('M3 17A11 11 0 0 1 25 17Z')),2,'點直徑的兩端，從左點到右會凸向上面。畫反了就點它，選「換成另一邊」。'],
 arc:['弧',I(L('M22 17A15 15 0 0 0 9 3')+O(7,18,1.8)+O(22,17)+O(9,3)),3,'依序點圓心、弧的起點、弧的終點（逆時針）。之後可以改成扇形或弓形。'],
 eli:['橢圓',I('<ellipse cx="14" cy="11" rx="11.5" ry="7"/>'),2,'先點中心，再往外點，決定寬和高。'],
 poly:['多邊形',I(L('M6 18 3 8 15 3 25 10 20 19Z')),99,'一個一個點頂點，最後點回第一個點就完成。'],
 rect:['長方形',I(L('M4 4H24V18H4Z')),2,'點一個角，再點對面的角。'],
 reg:['正多邊形',I(L('M14 2 22.5 7V15L14 20 5.5 15V7Z')),2,'先選幾邊形，再點一條邊的兩端。'],
 spl:['曲線',I(L('M3 16C8 0 13 3 15 11S22 20 25 5')),99,'一個一個點曲線要通過的位置。點回第一個點會封閉；按「完成」就停在最後一點。'],
 plane:['平面',I(L('M2 18 8 5H26L20 18Z')),2,'從一個角拖到對面的角，會畫出表示平面的平行四邊形。'],
 perp:['垂線',I(L('M2 17H26M13 3V17M13 13H17V17')+O(13,3)),2,'先點一個點，再點一條線或一個平面，會畫出垂線和垂足。'],
 par:['平行線',I(L('M3 13 21 3M7 20 25 10')+O(15,15.5)),2,'先點一個點，再點一條線，會畫出通過那一點的平行線。'],
 sym:['對稱點',I(L('M14 1V21','stroke-dasharray="3 2.4"')+L('M5 11H23')+O(5,11)+O(23,11)),2,'先點一個點，再點一條線、一個平面或另一個點，會畫出對稱點。'],
 tan:['切線',I('<circle cx="10" cy="13" r="7"/>'+L('M4 2.5 26 9')),2,'先點一個點，再點一個圓。點在圓外會畫兩條切線，點在圓上會畫一條。'],
 pbis:['中垂線',I(L('M3 16H25')+L('M14 2V21','class="h"')+O(3,16)+O(25,16)),2,'點一段線，就畫出它的中垂線；沒有線的時候，點兩個點也可以。'],
 div:['分點',I(L('M2 17 26 5')+O(2,17,1.8)+O(26,5,1.8)+O(10,13,2.8)),1,'點一段線，會照比例放一個點。點靠近哪一端，就從哪一端算起。'],
 bis:['分角線',I(L('M25 20H4L20 3')+L('M4 20 25 11','class="h"')),1,'在兩條線夾的地方點一下，就畫出角平分線。'],
 cr:['定半徑圓',I('<circle cx="14" cy="11" r="8.5"/>'+O(14,11,1.8)+L('M14 11H22.5','class="h"')),1,'先填半徑，再點圓心。'],
 arc3:['三點弧',I(L('M4 17A12 12 0 0 1 24 17')+O(4,17)+O(14,5.6)+O(24,17)),3,'依序點弧的起點、中間經過的點、終點。'],
 tc:['相切圓',I(L('M2 20H26M3 21 14 2')+'<circle cx="15.5" cy="12.5" r="7.2" class="h"/>'),3,'依序點三個線或圓，點在大約會相切的位置。'],
 cc:['三點圓',I('<circle cx="14" cy="11" r="9.5"/>'+L('M5.5 15 11 2 23 14Z')),3,'點三個點，畫出通過這三點的圓；點三角形的三個頂點，就是外接圓。'],
 ic:['內切圓',I(L('M2 20 12 2 26 20Z')+'<circle cx="13" cy="14.5" r="5"/>'),3,'點三角形的三個頂點，畫出內切圓。'],
 mref:['翻轉',I(L('M14 1V21','stroke-dasharray="3 2.4"')+L('M10 5V17L3 17Z')+L('M18 5V17L25 17Z','class="h"')),2,'先點一個圖形，再點對稱軸，會畫出翻過去的圖形。'],
 mrot:['旋轉',I(L('M5 20 15 20 5 13Z')+L('M24 15A11 11 0 0 0 11 4','class="h"')+L('M14.5 1 10.5 4.2 15 7','class="h"')),2,'先點一個圖形，再點旋轉的中心。'],
 mtr:['平移',I(L('M3 19 11 19 7 11Z')+L('M17 11 25 11 21 3Z','class="h"')+L('M10 11 15 7')),3,'先點一個圖形，再點移動的起點和終點。'],
 mdil:['縮放',I(L('M3 19H11V13H3Z')+L('M3 19H24V4H3Z','class="h"')),2,'先點一個圖形，再點縮放的中心。'],
 mid:['中點',I(L('M3 17 25 5')+O(14,11,2.8)),1,'點一段線，會在正中間放一個點。'],
 right:['直角',I(L('M5 2V19H25')+L('M5 12H12V19','class="h"')),1,'在兩條線夾的地方點一下，就標上直角。'],
 ang:['角度',I(L('M24 19H4L18 3')+L('M14 19A10 10 0 0 0 10.6 11.5','class="h"')),1,'在兩條線夾的地方點一下，就標上弧線；點弧線可以寫度數。'],
 tick:['等長',I(L('M2 11H26')+L('M12 6V16M16 6V16','class="h"')),1,'點一段線或弧就加一撇，再點一次變兩撇、三撇。圓上要先放兩個點。'],
 chev:['平行記號',I(L('M2 11H26')+L('M10 5 16 11 10 17','class="h"')),1,'點一段線就加一個箭號，再點一次變兩個。'],
 len:['長度',I(L('M3 17H25')+'<text x="14" y="13">5</text>'),1,'點一段線就寫上長度，點那個數字可以改成別的字。'],
 fill:['塗色',I(L('M4 19V8L14 3 24 8V19Z')+L('M4 19V8L14 3V19Z','class="h" style="fill:currentColor;fill-opacity:.35"')),1,'在線圍起來的地方點一下就塗色，再點一次取消。點塗色的地方可以換顏色或斜線。'],
 text:['文字',I('<text x="14" y="18" style="font-size:19px">T</text>'),1,'點一下要放文字的位置，再打字。'] };
const ROWS=[[['','sel'],['記號','right','ang','tick','chev','len'],['','fill','text']],[['畫','pt','seg','line','vec','poly','rect','reg','spl','plane']],[['圓','circ','cr','cc','ic','tc','arc','arc3','semi','eli']],[['作圖','perp','par','pbis','mid','div','bis','tan','sym'],['變換','mref','mrot','mtr','mdil']]];
// 工具要用的數字：半徑、比例、角度、倍數，和要不要整張圖一起變
const TP={r:'1',m:'1',n:'2',k:0,w:'60',s:'2',tr:'',all:0}, MV=['mref','mrot','mtr','mdil'], isMv=()=>MV.includes(tool), need=()=>tool==='tc'&&TP.tr.trim()?2:TOOL[tool][2]-(isMv()&&TP.all?1:0);
const ti=(k,l)=>`<input class="f s tpi" data-tp="${k}" value="${api.esc(TP[k])}" aria-label="${l}" autocomplete="off">`, tb=(k,v,t)=>`<button class="t" data-tpk="${k}:${v}" aria-pressed="${TP[k]===v}">${t}</button>`;
let regN=4, api, tool='sel', pend=[], cur=null, press=null, focusTxt=false;
const S=()=>api.S();
function bar(){ const e=document.getElementById('tools'),on=api.on(); e.hidden=!on; if(!on)return; if(!e.firstChild)e.innerHTML=ROWS.map(r=>`<div class="tr">${r.map(g=>`<div class="tg" role="group" aria-label="${g[0]||'工具'}">${g[0]?`<span>${g[0]}</span>`:''}${g.slice(1).map(k=>`<button data-tool="${k}" title="${TOOL[k][3]}">${TOOL[k][1]}<b>${TOOL[k][0]}</b></button>`).join('')}</div>`).join('')}</div>`).join('');
  e.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool)); }
function hint(){ const n=pend.length,t=TOOL[tool]; let s=t[3]; if(n&&tool==='perp')s='再點一條線或一個平面。'; else if(n&&tool==='par')s='再點一條線。'; else if(n&&tool==='sym')s='再點一條線、一個平面或另一個點。'; else if(n&&tool==='arc')s=n===1?'再點弧的起點。':'再點弧的終點。'; else if(n&&t[2]===2)s={circ:'再點圓要通過的位置。',eli:'再點一下決定寬和高。',vec:'再點箭頭指到的位置。'}[tool]||'再點終點。';
  if(tool==='reg')s='<span class="rn">'+[3,4,5,6,8].map(k=>`<button class="t" data-reg="${k}" aria-pressed="${k===regN}">${k===4?'正方':k===3?'正三角':'正'+'　　　　　五六七八'[k]}形</button>`).join('')+'</span> '+(n?'再點這條邊的另一端。':'點一條邊的兩端。'); if(n&&tool==='tan')s='再點一個圓。'; if(n&&(tool==='cc'||tool==='ic'))s=`再點${3-n}個點。`;
  if(tool==='cr')s='半徑 '+ti('r','半徑')+' 格，點圓心的位置。'; if(tool==='div')s='<span class="rn">'+tb('k',0,'照比例')+[3,4,5,6].map(k=>tb('k',k,'　　　三四五六'[k]+'等分')).join('')+'</span> '+(TP.k?'點一段線。':ti('m','比的前項')+'：'+ti('n','比的後項')+' 點一段線，從靠近的那一端算起。');
  if(tool==='pbis'&&n)s='再點另一個點。'; if(tool==='arc3'&&n)s=n===1?'再點弧中間經過的點。':'再點弧的終點。';
  if(tool==='tc')s=(n?`再點 ${need()-n} 個線或圓。`:'依序點三個線或圓，點在大約會相切的位置。')+' 已經知道半徑時，填半徑 '+ti('tr','半徑')+' 就只要點兩個。';
  if(isMv()){ const z=n+(TP.all?1:0),q={mref:'對稱軸（一條線）',mrot:'旋轉的中心',mtr:z>1?'終點':'起點',mdil:'縮放的中心'}[tool]; s='<span class="rn">'+tb('all',0,'一個圖形')+tb('all',1,'整張圖')+'</span> '+(tool==='mrot'?'轉 '+ti('w','角度')+'°（順時針填負的） ':tool==='mdil'?ti('s','倍數')+' 倍 ':'')+(z?(n?'再點':'點')+q+'。':'先點要變的圖形，再點'+q+'。'); }
  if(tool==='sel'&&!S().obj.length&&!S().pts.length)s='從上面選一個工具，在白紙上點就能開始畫。';
  return s+(n&&t[2]===99?` <button class="t" data-free="done">完成</button>`:'')+(n?' <button class="t" data-free="esc">取消這一筆</button>':''); }
const pick=t=>{tool=t;pend=[];cur=null;api.select(null);api.redraw();};

/* ---------- 吸附 ---------- */
const tolU=px=>px/(api.view().s*api.fig().unit[0]);
function snap(p,o={}){ // 回傳 {x,y,pid|by,say}
  const s=S(), R=solve(s), skip=o.skip||(()=>false), T=tolU(o.touch?18:11), mk=(q,x)=>({x:q[0],y:q[1],...x});
  if(o.raw)return mk(p,{});
  const cand=(L,m)=>{let b=null;for(const q of L){const d=dist(q.p,p);if(d<=m&&(!b||d<b.d))b={...q,d};}return b;};
  if(tool!=='sel'&&(tool==='poly'||tool==='spl')&&pend.length>2&&dist([pend[0].x,pend[0].y],p)<T*1.2)return {...pend[0],close:1,say:'點這裡就封閉完成'};
  let b=cand(s.pts.filter(q=>!q.tx&&!skip(q.id)&&R.at(q.id)).map(q=>({p:R.at(q.id),id:q.id})),T*1.15); if(b)return mk(b.p,{pid:b.id,say:s.pts.find(q=>q.id===b.id).n?'點 '+s.pts.find(q=>q.id===b.id).n:'這個點'});
  b=cand(pend.filter(q=>!q.pk).map(q=>({p:[q.x,q.y],q})),T);if(b)return {...b.q,say:''};
  if(o.free!==2){ const g=R.keys.map(k=>R.geo(k)).filter(k=>k&&!skip(k.key)).map(k=>({k,n:near(k,p)})).filter(x=>x.n.d<T*1.3);
    const X=[];g.forEach((a,i)=>g.slice(i+1).forEach(c=>meet(a.k,c.k).forEach((q,k)=>{if(has(a.k,q,1e-4)&&has(c.k,q,1e-4))X.push({p:q,by:ord(a.k,c.k,q,k)});}))); b=cand(X,T); if(b)return mk(b.p,{by:b.by,say:'交點'});
    b=cand(g.filter(a=>a.k.k==='L'&&s.obj.find(z=>z.id===a.k.key.split('.')[0]&&(z.k||'seg')==='seg')).map(a=>({p:mid(a.k.a,a.k.b),key:a.k.key})),T*.9); if(b)return mk(b.p,{by:midOf(s,b.key),say:'中點'});
    if(g.length){g.sort((a,c)=>a.n.d-c.n.d);const a=g[0];if(s.snap){const q=grid(a.n.p);if(q&&dist(q,p)<T&&has(a.k,q,1e-6))a.n=near(a.k,q);}return mk(a.n.p,{by:{t:'on',o:a.k.key,u:+a.n.u.toFixed(5)},say:'在線上'});} }
  if(!s.snap)return mk(p.map(v=>+v.toFixed(2)),{});
  const G=grid(p); if(G&&dist(G,p)<T)return mk(G,{say:''});
  // 和前一點（或相連的點）對齊成水平、鉛直
  const q=p.slice(),A=o.align||(pend.length&&!pend[pend.length-1].pk?[[pend[pend.length-1].x,pend[pend.length-1].y]]:[]); let say=''; for(const a of A){if(Math.abs(p[1]-a[1])<T*.7){q[1]=a[1];say='水平';}if(Math.abs(p[0]-a[0])<T*.7){q[0]=a[0];say=say?'水平、鉛直':'鉛直';}}
  return mk([say.includes('鉛')?q[0]:+q[0].toFixed(2),say.includes('水')?q[1]:+q[1].toFixed(2)],{say}); }
const ord=(a,b,q)=>{const L=meet(a,b);let k=0;L.forEach((p,i)=>{if(dist(p,q)<dist(L[k],q))k=i;});return {t:'int',a:a.key,b:b.key,k};};
const grid=p=>p.map(v=>Math.round(v*2)/2);
const ends=(s,key)=>{const [i,e]=key.split('.'),o=s.obj.find(x=>x.id===i);return e===undefined?[o.a,o.b]:[o.p[+e],o.p[(+e+1)%o.p.length]];};
const midOf=(s,key)=>{const [a,b]=ends(s,key);return {t:'mid',a,b};};
// 點到的那一小段線（兩個點之間）：{a,b,g,pa,pb}
function piece(p){ const s=S(),R=solve(s),T=tolU(16);let b=null; for(const k of R.keys){const g=R.geo(k);if(!g||g.k!=='L')continue;const n=near(g,p);if(n.d<T&&(!b||n.d<b.n.d))b={g,n};} if(!b)return null;
  const L=s.pts.filter(q=>!q.tx&&R.at(q.id)&&has(b.g,R.at(q.id),.01)).map(q=>({id:q.id,u:near(b.g,R.at(q.id)).u})).sort((x,y)=>x.u-y.u).filter((x,i,A)=>!i||x.u-A[i-1].u>1e-4); if(L.length<2)return null;
  let i=L.findIndex(x=>x.u>b.n.u);i=i<0?L.length-1:Math.max(1,i); const a=L[i-1],c=L[i]; return {g:b.g.key,a:a.id,b:c.id,pa:R.at(a.id),pb:R.at(c.id)}; }
// 點到的角：最近的頂點，和夾住滑鼠的兩條線
function corner(p,sq){ const s=S(),R=solve(s),T=tolU(75),G=R.keys.map(k=>R.geo(k)).filter(g=>g&&g.k==='L'),V=[]; s.pts.forEach(q=>{const v=!q.tx&&R.at(q.id);if(v&&dist(v,p)<T)V.push({v,pid:q.id});});
  G.forEach((a,i)=>G.slice(i+1).forEach(b=>meet(a,b).forEach((q,k)=>{if(dist(q,p)<T&&has(a,q,1e-4)&&has(b,q,1e-4)&&!V.some(x=>dist(x.v,q)<1e-3))V.push({v:q,by:ord(a,b,q)});}))); V.sort((a,b)=>dist(a.v,p)-dist(b.v,p));
  for(const x of V){ const r=[]; for(const g of G){if(!has(g,x.v,1e-3))continue;const n=near(g,x.v).u,l=dist(g.a,g.b);for(const d of [1,-1])if((d>0?g.hi-n:n-g.lo)*l>.05){const t=ang(sub(g.b,g.a).map(v=>v*d));if(!r.some(z=>Math.abs(((z.t-t+540)%360)-180)<.01))r.push({t,g:g.key,s:d});}}
    if(r.length<2)continue; r.sort((a,b)=>a.t-b.t); const w=ang(sub(p,x.v)); const C=r.map((a,i)=>({a,b:r[(i+1)%r.length]})).map(c=>({...c,w:(c.b.t-c.a.t+360)%360||360}));
    let c=C.find(c=>(w-c.a.t+360)%360<=c.w); if(dist(p,x.v)<tolU(6)&&sq)c=C.slice().sort((a,b)=>Math.abs(a.w-90)-Math.abs(b.w-90))[0];
    // 只有兩條線、又點在外側時，標裡面那個角
    if(!c||c.w>180+1e-6)c=C.filter(c=>c.w<=180+1e-6).sort((a,b)=>a.w-b.w)[0]; if(!c||Math.abs(c.w-180)<1e-6)continue;
    return {...x,a:{g:c.a.g,s:c.a.s},b:{g:c.b.g,s:c.b.s},ta:c.a.t,w:c.w}; } return null; }
// 第二下要點的線、平面或點
function target(p){ const s=S(),R=solve(s),T=tolU(16),me=pend[0]&&pend[0].pid; if(tool==='sym'){const q=s.pts.filter(q=>!q.tx&&q.id!==me&&R.at(q.id)&&(q.n||q.d!=='none')).map(q=>({q,d:dist(R.at(q.id),p)})).sort((a,b)=>a.d-b.d)[0];if(q&&q.d<T)return {pid:q.q.id,p:R.at(q.q.id)};}
  if(tool==='tc'){let b=null;for(const k of R.keys){const g=R.geo(k);if(!g||g.k==='P'||pend.some(d=>d.tg===k))continue;const n=near(g,p);if(n.d<T&&(!b||n.d<b.n.d-1e-6))b={n,g:k,G:g};}return b&&{d:{x:b.n.p[0],y:b.n.p[1],tg:b.g},hl:b.G.k==='L'?[along(b.G,b.G.lo),along(b.G,b.G.hi)]:Array.from({length:61},(_,i)=>along(b.G,b.G.s===undefined?i*6:b.G.s+(b.G.e-b.G.s)*i/60))};}
  if(tool==='tan'){let b=null;for(const k of R.keys){const g=R.geo(k);if(!g||g.k!=='C')continue;const n=near(g,p);if(n.d<T&&(!b||n.d<b.d))b={d:n.d,g:k,q:Array.from({length:61},(_,i)=>along(g,g.s===undefined?i*6:g.s+(g.e-g.s)*i/60))};}return b;}
  let b=null;for(const k of R.keys){const g=R.geo(k),o=R.ob[k.split('.')[0]];if(!g||g.k!=='L'||tool!=='par'&&tool!=='mref'&&o.pl)continue;const n=near(g,p);if(n.d<T&&(!b||n.d<b.d))b={d:n.d,g:k,q:[along(g,g.lo),along(g,g.hi)]};} if(b)return b;
  if(tool!=='par'&&tool!=='mref')for(const x of planes(s,R).reverse())if(inside(x.q,p)||x.q.some((a,i)=>near({k:'L',a,b:x.q[(i+1)%4],lo:0,hi:1},p).d<T))return {pl:x.o.id,q:[...x.q,x.q[0]]}; return null; }

// 要變換的圖形：點到的線或點在裡面的那一個
const CAN=o=>['seg','circ','arc','spl','eli'].includes(o.t)||o.t==='poly'&&!o.pl;
function shape(p){ const s=S(),R=solve(s),T=tolU(16);let b=null; for(const k of R.keys){const o=R.ob[k.split('.')[0]],g=R.geo(k);if(!g||!CAN(o))continue;const d=near(g,p).d;if(d<T&&(!b||d<b.d))b={d,o};}
  if(!b){let a=1e9;s.obj.forEach(o=>{if(!CAN(o)||o.t==='seg'||o.t==='spl'&&!o.cl)return;const q=outline(R,o)[0];if(!q||!inside(q,p))return;const z=Math.abs(q.reduce((m,v,i)=>m+crs(v,q[(i+1)%q.length]),0));if(z<a){a=z;b={o};}});}
  return b&&{d:{x:p[0],y:p[1],pk:b.o.id},hls:outline(R,b.o)}; }
function outline(R,o){ if(o.t==='poly'){const q=o.p.map(R.at);return q.every(Boolean)?[[...q,q[0]]]:[];} const g=R.geo(o.id);if(!g)return []; return [g.k==='L'?[along(g,g.lo),along(g,g.hi)]:g.k==='P'?g.q:Array.from({length:61},(_,i)=>along(g,g.s===undefined?i*6:g.s+(g.e-g.s)*i/60))]; }

/* ---------- 把點好的位置變成圖 ---------- */
const nid=(s,c)=>c+(s.nid=(s.nid||0)+1);
// 圖上已經用掉的名稱：點、直線、平面都算，自動取名才不會重複
const used=s=>new Set([...s.pts,...s.obj].map(o=>(o.n||'').trim()));
const prime=(s,n)=>{const u=used(s);if(n&&s.names)while(u.has(n))n+="'";return n;};
const nextN=(s,want)=>{if(!s.names)return '';const u=used(s);for(const c of [...(want||''),...'ABCDEFGHIJKMNPQRSTUVWXYZ'])if(!u.has(c))return c;return '';};
const nextO=(s,L)=>{if(!s.names)return '';const u=used(s);for(const c of L)if(!u.has(c))return c;for(let i=1;i<100;i++)if(!u.has(L[0]+'_'+i))return L[0]+'_'+i;return '';};
function mkPt(s,d,o={}){ if(d.pid)return d.pid; const e=(s._new||[]).find(x=>dist(x.p,[d.x,d.y])<1e-6);if(e)return e.id; const id=nid(s,'p'); const p={id,n:o.n!==undefined?o.n:nextN(s,o.want),x:String(+d.x.toFixed(4)),y:String(+d.y.toFixed(4)),d:o.d||'none'}; if(d.by)p.by=d.by; if(o.auto!==0)p.auto=1; if(o.tx)p.tx=1; s.pts.push(p);(s._new=s._new||[]).push({id,p:[d.x,d.y]});return id; }
const flatWarn=(D,t)=>{if(t!=='cc'&&t!=='arc3'&&t!=='ic')return '';const [a,b,c]=D.map(d=>[d.x,d.y]);return Math.abs(crs(sub(b,a),sub(c,a)))<1e-6*(1+dist(a,b)*dist(a,c))?'三個點在同一條直線上，畫不出來。請再點一次。':'';};
const BADN={r:'半徑要填大於 0 的數',mn:'比例要填 0 或正數，而且不能兩個都是 0',w:'旋轉的角度看不懂，請填數字',s:'倍數要填不是 0 的數',tr:'半徑要填大於 0 的數'};
const tpBad=()=>{const v=k=>{try{return value(TP[k]).v;}catch(e){return NaN;}};return tool==='cr'&&!(v('r')>0)?BADN.r:tool==='div'&&!TP.k&&!(v('m')>=0&&v('n')>=0&&v('m')+v('n')>0)?BADN.mn:tool==='mrot'&&!isFinite(v('w'))?BADN.w:tool==='mdil'&&!(Math.abs(v('s'))>1e-9)?BADN.s:tool==='tc'&&TP.tr.trim()&&!(v('tr')>0)?BADN.tr:'';};
/* 翻轉、旋轉、平移、縮放：照原來的圖形再畫一份，點都跟著原來的點 */
function copyObj(s,ids,by,same,o1){ const R=solve(s),M={},K={},src=s.obj.filter(o=>ids.includes(o.id)),flip=o1.flip; const cp=i=>{ if(M[i])return M[i]; if(same(i))return M[i]=i; const p=s.pts.find(q=>q.id===i),b=by(i); const e=s.pts.find(q=>q.by&&Object.keys(b).every(k=>q.by[k]===b[k])); if(e)return M[i]=e.id; const q={id:nid(s,'p'),n:p.n&&s.names?prime(s,p.n+"'"):'',x:'0',y:'0',d:p.d,by:b,auto:1}; for(const k of ['sm','z','lz'])if(p[k]!==undefined)q[k]=p[k]; s.pts.push(q); if(s.st[i])s.st[q.id]=clone(s.st[i]); return M[i]=q.id; };
  const key=k=>{const [o,e]=k.split('.');return K[o]&&K[o]+(e===undefined?'':'.'+e);};
  const add=o=>{const q=clone(o);q.id=nid(s,'o');K[o.id]=q.id;s.obj.push(q);for(const k in s.st)if(base(k)===o.id)s.st[k.replace(o.id,q.id)]=clone(s.st[k]);return q;};
  src.forEach(o=>{ const q=add(o); if(Array.isArray(o.p))q.p=o.p.map(cp);else if(o.p)q.p=cp(o.p); for(const k of ['a','b','c','v'])if(typeof o[k]==='string')q[k]=cp(o[k]); if(o.t==='seg'||o.pl)q.n=o.n&&prime(s,o.n+"'"); if(o.t==='arc'&&flip)q.fl=o.fl?0:1; if(o.t==='circ'&&!o.p&&o1.k!==1)q.r=r2(num(o.r)*Math.abs(o1.k)); if(o.t==='eli'){q.rx=r2(num(o.rx)*Math.abs(o1.k));q.ry=r2(num(o.ry)*Math.abs(o1.k));q.rot=r2(((flip?2*o1.w-num(o.rot):num(o.rot)+o1.w)%180+270)%180-90);} });
  // 直角、角度、等長、平行的記號，兩邊都有變過來的才一起變
  s.obj.slice().forEach(o=>{ if(Object.values(K).includes(o.id))return; if(o.t==='ang'){const a=key(o.a.g),b=key(o.b.g);if(!a||!b)return;const q=add(o);q.o=cp(o.o);q.a={...o.a,g:a};q.b={...o.b,g:b};if(o.big&&flip)[q.a,q.b]=[q.b,q.a];} else if(o.t==='tick'||o.t==='chev'){const g=o.g&&key(o.g);if(!g)return;const q=add(o);q.g=g;if(o.a){q.a=cp(o.a);q.b=cp(o.b);if(o.arc&&flip)[q.a,q.b]=[q.b,q.a];}} }); return Object.values(K); }
const clone=o=>JSON.parse(JSON.stringify(o));
function commit(D,x){ const t=tool,ext=tpBad()||flatWarn(D,t); if(ext){pend=[];api.redraw();api.say(ext);return;} let pickId=null,warn=''; api.mut(s=>{ s._new=[]; const P=(d,o)=>mkPt(s,d,o), put=o=>{const q={id:nid(s,'o'),...o};s.obj.push(q);return q.id;}, seg=(a,b,o={})=>put({t:'seg',a,b,k:'seg',ex:'1',ar:0,hp:'s',n:'',...o}), nm=i=>(s.pts.find(q=>q.id===i)||{}).n||'', dt=i=>(s.pts.find(q=>q.id===i)||{}).d||'none';
    // 垂線和對稱點：同一點已經有垂足、對稱點、線段或記號時沿用，不再多畫一份
    const P1=(d,o={})=>{const b=d.by,e=s.pts.find(q=>q.by&&['t','p','o','c'].every(k=>q.by[k]===b[k]));if(!e)return P(d,o);if(!e.n)e.n=o.n!==undefined?o.n:nextN(s,o.want);if(e.d==='none'&&o.d)e.d=o.d;return e.id;},
      S1=(a,b)=>{const e=s.obj.find(q=>q.t==='seg'&&q.k==='seg'&&(q.a===a&&q.b===b||q.a===b&&q.b===a));return e?e.id:seg(a,b);}, sg=(z,a)=>s.obj.find(q=>q.id===z).a===a?-1:1, far=(i,k=0)=>({x:1e6+k,y:1e6,by:i}),
      sq1=(p,f,z,g)=>s.obj.some(q=>q.t==='ang'&&q.sq&&q.o===f&&[q.a,q.b].some(r=>r&&r.g===z))||put({t:'ang',sq:1,o:f,a:{g:z,s:sg(z,p)},b:{g,s:1}}), tk1=(g,a,b)=>s.obj.some(q=>q.t==='tick'&&q.g===g)||put({t:'tick',g,a,b,m:2});
    if(t==='pt'){ if(D[0].pid){const q=s.pts.find(q=>q.id===D[0].pid);if(q.d==='none')q.d='dot';if(!q.n)q.n=nextN(s);q.auto=0;}else P(D[0],{d:'dot',auto:0}); }
    else if(t==='seg'||t==='vec')seg(P(D[0]),P(D[1]),{ar:t==='vec'?1:0});
    else if(t==='line')seg(P(D[0],{n:''}),P(D[1],{n:''}),{k:'line',n:nextO(s,'LMN')});
    else if(t==='circ'){const c=P(D[0],{want:'O',d:s.names?'dot':'none'}),d=D[1];put(d.pid||d.by?{t:'circ',c,p:P(d,{n:d.pid?undefined:''}),r:''}:{t:'circ',c,r:r2(dist([D[0].x,D[0].y],[d.x,d.y]))});}
    else if(t==='eli')put({t:'eli',c:P(D[0],{want:'O',d:s.names?'dot':'none'}),rx:r2(Math.max(.2,Math.abs(D[1].x-D[0].x))),ry:r2(Math.max(.2,Math.abs(D[1].y-D[0].y))),rot:'0'});
    else if(t==='arc'){const c=P(D[0],{want:'O',d:s.names?'dot':'none'}),a=P(D[1]),b=D[2].pid||P({x:D[2].x,y:D[2].y,by:{t:'cir',c,a,w:+ang(sub([D[2].x,D[2].y],[D[0].x,D[0].y])).toFixed(2)}});put({t:'arc',c,a,b,m:'arc'});}
    else if(t==='semi'){const a=P(D[0]),b=P(D[1]),c=P({x:1e6,y:1e6,by:{t:'mid',a,b}},{n:''});put({t:'arc',c,a:b,b:a,m:'cho'});}
    else if(t==='reg'){const a=P(D[0]),b=P(D[1]),L=[a,b];for(let k=2;k<regN;k++)L.push(P({x:1e6+k,y:1e6,by:{t:'reg',a,b,k,n:regN}}));put({t:'poly',p:L,rg:regN});}
    else if(t==='cc'||t==='ic'){const nu=D.every(d=>!d.pid),[a,b,c]=D.map(d=>P(d)),o=P({x:1e6,y:1e6,by:{t,a,b,c}},{d:'dot',want:t==='cc'?'O':'I'});put({t:'circ',c:o,p:t==='cc'?a:P({x:1e6+1,y:1e6,by:{t:'fab',p:o,a,b}},{n:''}),r:''});if(nu)put({t:'poly',p:[a,b,c]});}
    else if(t==='tan'){const p=P(D[0],{d:'dot'}),R=solve(s),g=R.geo(x.g),v=R.at(p),l=dist(v,g.c);if(Math.abs(l-g.r)<.02)seg(p,P({x:1e6,y:1e6,by:{t:'tdir',p,o:x.g,s:2}},{n:''}),{k:'line',ex:'2.5'});else if(l>g.r)for(const k of [0,1])seg(p,P({x:1e6+k,y:1e6,by:{t:'tan',p,o:x.g,k}},{d:'dot'}));else warn='這個點在圓裡面，沒有切線。';}
    else if(t==='bis'){const c=x.pid||P({x:x.v[0],y:x.v[1],by:x.by},{n:''});seg(c,P({x:1e6,y:1e6,by:{t:'bis',c,r1:x.a,r2:x.b,s:2.5}},{n:''}));}
    else if(t==='fill'){const R=solve(s),L=s.obj.filter(o=>o.t==='fill'&&(z=>z&&face(s,R,x.at)&&same(face(s,R,z),face(s,R,x.at)))(seed(R,o)));if(L.length)L.forEach(o=>drop(s,o.id));else {const o={id:nid(s,'o'),t:'fill',...anchor(s,R,x.at)};s.obj.push(o);}}
    else if(t==='rect'){const a=P(D[0]),bn=nextN(s);const b0=nid(s,'p');s.pts.push({id:b0,n:bn,x:'0',y:'0',d:'none',auto:1});const c=P(D[1]);s.pts.find(q=>q.id===b0).by={t:'xy',x:c,y:a};const d=P({x:D[0].x,y:D[1].y,by:{t:'xy',x:a,y:c}});put({t:'poly',p:[a,b0,c,d]});}
    else if(t==='plane'){const x0=Math.min(D[0].x,D[1].x),x1=Math.max(D[0].x,D[1].x),y0=Math.min(D[0].y,D[1].y),y1=Math.max(D[0].y,D[1].y),k=Math.min((y1-y0)*.6,(x1-x0)*.35),o={n:''};const a=P({x:x0,y:y0},o),b=P({x:x1-k,y:y0},o),d=P({x:x0+k,y:y1},o),c=P({x:x1,y:y1,by:{t:'add',a,b,c:d}},o);put({t:'poly',p:[a,b,c,d],pl:1,n:nextO(s,'EFG')});}
    else if(t==='poly')put({t:'poly',p:D.map(d=>P(d))});
    else if(t==='spl')put({t:'spl',p:D.map(d=>P(d,{n:d.pid?undefined:''})),cl:x?1:0});
    else if(t==='perp'){const p=P(D[0],{d:'dot'}); const R=x.g&&solve(s),g=x.g&&R.geo(x.g);
      if(g&&dist(foot(R.at(p),g),R.at(p))<1e-4){ // 點就在線上：畫出通過這一點的垂線
        const [a,b]=ends(s,x.g),z=seg(P(far({t:'nrm',p,a,b,s:-2},1),{n:''}),P(far({t:'nrm',p,a,b,s:2},2),{n:''}),{k:'line',ex:'0.5'});put({t:'ang',sq:1,o:p,a:{g:x.g,s:1},b:{g:z,s:1}});}
      else if(x.g){const f=P1({x:1e6,y:1e6,by:{t:'foot',p,o:x.g}},{want:'H'});sq1(p,f,S1(p,f),x.g);}else{const f=P1({x:1e6,y:1e6,by:{t:'pj',p,o:x.pl,u:.45}},{d:'dot',n:prime(s,nm(p)&&nm(p)+"'")});S1(p,f);}}
    else if(t==='par'){const p=P(D[0],{d:'dot'}),q=P({x:1e6,y:1e6,by:{t:'vec',p,o:x.g,s:1}},{n:''});seg(p,q,{k:'line'});}
    else if(t==='sym'){const p=P(D[0],{d:'dot'}),n=nm(p),d=dt(p);
      if(x.g){const f=P1(far({t:'foot',p,o:x.g},0),{n:''}),q=P1(far({t:'ref',p,o:x.g},1),{n:n&&n+"'",d}),z=S1(p,f),y=S1(f,q);sq1(p,f,z,x.g);tk1(z,p,f);tk1(y,f,q);}
      else if(x.pl){const f=P1(far({t:'pj',p,o:x.pl,u:.45},0),{n:n&&n+"'",d:'dot'}),q=P1(far({t:'sym',p,c:f},1),{n:n&&n+"''",d});S1(p,f);S1(f,q);}
      else {const q=P1(far({t:'sym',p,c:x.pid},0),{n:n&&n+"'",d});S1(p,x.pid);S1(x.pid,q);}}
    else if(t==='pbis'){ const a=x?x.a:P(D[0],{d:'dot'}),b=x?x.b:P(D[1],{d:'dot'}),e=s.pts.find(q=>q.by&&q.by.t==='mid'&&(q.by.a===a&&q.by.b===b||q.by.a===b&&q.by.b===a)),m=e?e.id:P(far({t:'mid',a,b}),{n:''}),z=seg(P(far({t:'nrm',p:m,a,b,s:-2},1),{n:''}),P(far({t:'nrm',p:m,a,b,s:2},2),{n:''}),{k:'line',ex:'0.5'});
      const R=solve(s),g=x?x.g:R.keys.find(k=>{const q=R.geo(k);return q&&q.k==='L'&&k!==z&&has(q,R.at(a),1e-4)&&has(q,R.at(b),1e-4);}); if(g){put({t:'ang',sq:1,o:m,a:{g,s:1},b:{g:z,s:1},m:1,s:'',dg:false}); if(!s.obj.some(q=>q.t==='tick'&&[q.a,q.b].includes(m)))for(const [i,j] of [[a,m],[m,b]])put({t:'tick',g,a:i,b:j,m:1,s:''});} }
    else if(t==='div'){ const q=x.near?[x.b,x.a]:[x.a,x.b],N=TP.k||0; for(let i=1;i<(N||2);i++)P(far({t:'div',a:q[0],b:q[1],m:N?String(i):TP.m,n:N?String(N-i):TP.n},i),{d:'dot',auto:0}); }
    else if(t==='cr')put({t:'circ',c:P(D[0],{want:'O',d:s.names?'dot':'none'}),r:TP.r.trim()});
    else if(t==='arc3'){const [a,v,b]=D.map(d=>P(d)),c=P(far({t:'cc',a,b:v,c:b}),{n:''}),R=solve(s),C=R.at(c),w=i=>ang(sub(R.at(i),C));put({t:'arc',c,a,b,v,m:'arc',fl:(w(v)-w(a)+360)%360>(w(b)-w(a)+360)%360?1:0});}
    else if(t==='tc'){const R=solve(s),r=TP.tr.trim(),q=bestTouch(R,D,r?num(r):null); if(!q)warn='這幾個沒有共同相切的圓，請換個位置或半徑再試。'; else {const c=P(far({t:'tc',g:D.map(d=>d.tg),s:q.s,k:q.k,...(r?{r}:{})}),{want:'O',d:s.names?'dot':'none'}),T=D.map((d,i)=>P(far({t:'tp',p:c,o:d.tg,f:q.s[i][0]},i+1),{n:'',auto:i?0:1}));put({t:'circ',c,p:T[0],r:''});}}
    else if(MV.includes(t)){ const ids=TP.all?s.obj.filter(CAN).map(o=>o.id):[D.shift().pk]; if(!ids.length){warn='圖上還沒有可以變的圖形。';delete s._new;return;} const R0=solve(s);
      if(t==='mref'){const E=ends(s,x.g),g=R0.geo(x.g);copyObj(s,ids.filter(i=>i!==x.g),i=>({t:'ref',p:i,o:x.g}),i=>E.includes(i)||(q=>q&&q.by&&['foot','on'].includes(q.by.t)&&q.by.o===x.g)(s.pts.find(q=>q.id===i)),{flip:1,k:1,w:ang(sub(g.b,g.a))});}
      else if(t==='mtr'){const a=P(D[0],{n:D[0].pid?undefined:''}),b=P(D[1],{n:D[1].pid?undefined:''});copyObj(s,ids,i=>({t:'add',a,b,c:i}),()=>false,{k:1,w:0});}
      else {const c=P(D[0],{want:'O',d:'dot'}),rt=t==='mrot';copyObj(s,ids,i=>rt?{t:'rot',p:i,c,w:TP.w.trim()}:{t:'dil',p:i,c,m:TP.s.trim()},i=>i===c,rt?{k:1,w:num(TP.w)}:{k:num(TP.s),w:0});} }
    else if(t==='mid')P({x:1e6,y:1e6,by:{t:'mid',a:x.a,b:x.b}},{d:'dot',auto:0,want:'M'});
    else if(t==='right'||t==='ang'){const o=x.pid||P({x:x.v[0],y:x.v[1],by:x.by},{n:''}),same=s.obj.find(q=>q.t==='ang'&&q.o===o&&[[q.a,q.b],[q.b,q.a]].some(z=>z[0].g===x.a.g&&z[0].s===x.a.s&&z[1].g===x.b.g&&z[1].s===x.b.s));if(same){if(!!same.sq===(t==='right'))drop(s,same.id);else same.sq=t==='right'?1:0;}else put({t:'ang',sq:t==='right'?1:0,o,a:x.a,b:x.b,m:1,s:'',dg:false});}
    else if(t==='tick'||t==='chev'||t==='len'){const e=s.obj.find(q=>q.t===t&&!!q.arc===!!x.arc&&(!x.arc||q.g===x.g)&&(q.a===x.a&&q.b===x.b||!x.arc&&q.a===x.b&&q.b===x.a));if(!e)put({t,...(x.arc?{arc:1}:{}),g:x.g,a:x.a,b:x.b,m:1,s:'',...(t==='len'?{k:'n',of:.4}:{})});else if(t==='len'||e.m>=3)drop(s,e.id);else e.m++;}
    else if(t==='text'){const a=P({x:D[0].x,y:D[0].y},{n:'',tx:1});pickId=put({t:'text',a,s:''});}
    delete s._new; }); pend=[]; if(pickId){tool='sel';api.redraw();api.select(pickId,true);} else api.redraw(); if(warn)api.say(warn); }

/* ---------- 刪除 ---------- */
const keysOf=o=>[o.g,o.a&&o.a.g,o.b&&o.b.g].filter(Boolean), ptsOf=o=>[...(Array.isArray(o.p)?o.p:[o.p]),o.c,o.v,typeof o.a==='string'&&o.a,typeof o.b==='string'&&o.b,typeof o.o==='string'&&o.o,...(o.t==='fill'?o.q:[])].filter(Boolean), byPts=b=>b?[b.p,b.x,b.y,b.c,...(b.t!=='int'?[b.a,b.b]:[])].filter(Boolean):[], byKeys=b=>b?[b.o,...(b.t==='int'?[b.a,b.b]:b.t==='bis'?[b.r1.g,b.r2.g]:b.t==='tc'?b.g:[])].filter(Boolean):[];
function bake(s,R,p){const v=R.at(p.id);if(v){p.x=r2(v[0]);p.y=r2(v[1]);}else if(p.x==='1000000'){p.x='0';p.y='0';}delete p.by;}
function drop(s,id){ const R=solve(s); if(id[0]==='o'){ const o=s.obj.find(q=>q.id===id);if(!o)return; s.obj=s.obj.filter(q=>q!==o); s.pts.forEach(p=>{if(byKeys(p.by).some(k=>k.split('.')[0]===id))bake(s,R,p);}); s.obj.filter(q=>keysOf(q).some(k=>k.split('.')[0]===id)).forEach(q=>drop(s,q.id));
    // 跟著這個東西一起生出來、現在沒人用的點也拿掉
    for(let again=1;again;){again=0;const used=new Set([...s.obj.filter(o=>o.t!=='fill').flatMap(ptsOf),...s.pts.flatMap(p=>byPts(p.by))]);const n=s.pts.filter(p=>!(p.auto&&!used.has(p.id)));if(n.length<s.pts.length){const G=solve(s),ids=new Set(n.map(p=>p.id)),F=s.obj.filter(o=>o.t==='fill'&&o.q.some(q=>!ids.has(q))).map(o=>[o,seed(G,o)]);s.pts=n;F.forEach(([o,p])=>{if(p)Object.assign(o,anchor(s,solve(s),p));});again=1;}} { const G=solve(s); s.obj=s.obj.filter(o=>{if(o.t!=='fill')return true;const p=seed(G,o);return p&&face(s,G,p);}); } }
  else { s.pts.forEach(p=>{if(byPts(p.by).includes(id))bake(s,R,p);}); const F=s.obj.filter(o=>o.t==='fill'&&o.q.includes(id)).map(o=>[o,seed(R,o)]); const L=s.obj.filter(o=>o.t!=='fill'&&ptsOf(o).includes(id)); s.pts=s.pts.filter(p=>p.id!==id); F.forEach(([o,p])=>{if(p)Object.assign(o,anchor(s,solve(s),p));});
    for(const o of L){ if((o.t==='poly'||o.t==='spl')&&!o.pl&&o.p.length>(o.t==='poly'?3:2)){ const gone=o.p.length-1; o.p=o.p.filter(q=>q!==id); s.pts.forEach(p=>{if(byKeys(p.by).some(k=>k.split('.')[0]===o.id))bake(s,R,p);}); s.obj.filter(q=>keysOf(q).some(k=>k.split('.')[0]===o.id)).forEach(q=>drop(s,q.id)); } else drop(s,o.id); } } }
const base=id=>(/^(?:n:)?([po]\d+)/.exec(id)||[])[1];
function del(id){ const b=base(id||'');if(!b)return false; api.select(null);api.mut(s=>drop(s,b));return true; }

/* ---------- 滑鼠 ---------- */
const raw=e=>{const p=api.xy(e),u=api.fig().unit;return [p[0]/u[0],p[1]/u[1]];}, opt=e=>({raw:e.altKey,touch:e.pointerType==='touch'});
const over=(p,o)=>{ // 目前滑鼠在哪裡會畫出什麼
  if(tool==='pbis'&&!pend.length){const d=snap(p,o),x=!d.pid&&piece(p);return x?{x,hl:[x.pa,x.pb]}:{d};}
  if(tool==='tc')return target(p);
  if(isMv()&&!TP.all&&!pend.length)return shape(p);
  if(tool==='mref'){const x=target(p);return x?{x,hl:x.q}:null;}
  if(['tick','chev','len','mid','div'].includes(tool)){const x=piece(p);if(x){x.near=dist(p,x.pb)<dist(p,x.pa);return {x,hl:[x.pa,x.pb]};}const y=tool==='tick'&&arcPiece(p);return y?{x:{arc:1,g:y.g,a:y.a,b:y.b},hl:Array.from({length:25},(_,i)=>along(y.G,y.z[0]+(y.z[1]-y.z[0])*i/24))}:null;}
  if(tool==='fill'){const s=S(),f=face(s,solve(s),p);return f?{x:{at:p},area:f}:null;}
  if(['right','ang','bis'].includes(tool)){const x=corner(p,tool==='right');return x?{x}:null;}
  if(pend.length&&['perp','par','sym','tan'].includes(tool)){const x=target(p);return x?{x,hl:x.q||[x.p]}:null;}
  return {d:snap(p,{...o,free:tool==='text'||tool==='plane'?2:0})}; };
function down(e){ const p=raw(e); press={at:[e.clientX,e.clientY],had:pend.length}; cur=over(p,opt(e)); const n=need(); if(n>1&&!pend.length&&cur&&cur.d){pend.push(cur.d);api.redraw();} else ghost(); }
function move(e){ cur=over(raw(e),opt(e)); if(press&&!press.moved&&Math.hypot(e.clientX-press.at[0],e.clientY-press.at[1])>8)press.moved=1; ghost(); }
function up(e){ const q=press;press=null;if(!q||e.type!=='pointerup'){if(q&&!q.had)pend=[];cur=null;ghost();return;} cur=over(raw(e),opt(e)); const n=need(); const miss=()=>{api.say({tick:'請點在線上。',chev:'請點在線上。',len:'請點在線上。',mid:'請點在線上。',div:'請點在線上。',tc:'請點在線或圓上。',mref:pend.length||TP.all?'請點在一條線上，當作對稱軸。':'請點在要變的圖形上。',mrot:'請點在要變的圖形上。',mtr:'請點在要變的圖形上。',mdil:'請點在要變的圖形上。',fill:'這裡沒有被線圍起來，塗不了。請先讓線接在一起。',tan:'第二下要點在一個圓上。',bis:'請點在兩條線夾的地方，靠近頂點一點。',right:'請點在兩條線夾的地方，靠近頂點一點。',ang:'請點在兩條線夾的地方，靠近頂點一點。',perp:'第二下要點在一條線或一個平面上。',par:'第二下要點在一條線上。',sym:'第二下要點在一條線、一個平面或另一個點上。'}[tool]||'');};
  if(n===1){if(!cur)return miss();commit(cur.d?[cur.d]:[],cur.x);return;}
  if(!pend.length){if(!cur)miss();else if(cur.x)commit([],cur.x);return;} // 一下就完成的（例如點線段畫中垂線）
  if(!q.had&&!q.moved)return; // 第一下只是點，等下一點
  if(!cur){if(q.had||q.moved)miss();return;}
  if(cur.x){commit(pend,cur.x);return;}
  const d=cur.d; if(d.close){commit(pend,1);return;} const l=pend[pend.length-1]; if(!l.pk&&dist([l.x,l.y],[d.x,d.y])<.05)return; pend.push(d); if(pend.length===n)commit(pend);else api.redraw(); }
function done(){ if(tool==='poly'&&pend.length>2||tool==='spl'&&pend.length>1)commit(pend,0); else cancel(); }
function cancel(){ if(pend.length){pend=[];cur=null;api.redraw();return true;} if(tool!=='sel'){pick('sel');return true;} return false; }
function ghost(){ const e=document.getElementById('fov');if(e)e.innerHTML=overlay(); }
function overlay(){ if(!api.on())return ''; const v=api.view(),F=api.fig(),u=F.unit[0]*v.s,X=p=>(v.x+p[0]*u).toFixed(1)+' '+(v.y-p[1]*u).toFixed(1),C='#2340b8'; let o=''; const ln=(L,x='')=>L.length>1?`<path d="M${L.map(X).join('L')}" fill="none" stroke="${C}" stroke-width="2" ${x}/>`:'', ci=(p,r,x)=>`<circle cx="${v.x+p[0]*u}" cy="${v.y-p[1]*u}" r="${r}" ${x}/>`, P=pend.filter(d=>!d.pk).map(d=>[d.x,d.y]); pend.forEach(d=>{if(!d.pk)return;const o1=S().obj.find(q=>q.id===d.pk);if(o1)outline(solve(S()),o1).forEach(l=>o+=ln(l,'stroke-opacity=".35" style="stroke-width:7"'));});
  P.forEach(p=>o+=ci(p,4,`fill="${C}"`)); if(!cur)return o+(P.length>1&&tool!=='tc'?ln(P):''); const d=cur.d,q=d&&[d.x,d.y],a=P[0], dash='stroke-dasharray="6 4"';
  if(cur.area)o+=`<path d="${cur.area.map(l=>'M'+l.map(X).join('L')+'Z').join('')}" fill-rule="evenodd" fill="${C}" fill-opacity=".2"/>`;
  if(cur.hls)cur.hls.forEach(l=>o+=ln(l,'stroke-opacity=".35" style="stroke-width:9"'));
  if(tool==='tc'&&d&&!tpBad()&&pend.length===need()-1&&!pend.some(z=>z.tg===d.tg)){const r=TP.tr.trim(),z=bestTouch(solve(S()),[...pend,d],r?num(r):null);if(z)o+=ci(z.c,z.r*u,`fill="none" stroke="${C}" stroke-width="2" ${dash}`);}
  if(tool==='cr'&&q&&num(TP.r)>0)o+=ci(q,num(TP.r)*u,`fill="none" stroke="${C}" stroke-width="2" ${dash}`);
  if(tool==='div'&&cur.x){const g=cur.x.near?[cur.x.pb,cur.x.pa]:[cur.x.pa,cur.x.pb],N=TP.k,w=N?Array.from({length:N-1},(_,i)=>(i+1)/N):[num(TP.m)/(num(TP.m)+num(TP.n))];w.forEach(k=>{if(isFinite(k))o+=ci(add2(g[0],sub(g[1],g[0]),k),5,`fill="${C}"`);});}
  if(cur.hl)o+=cur.hl.length>1?ln(cur.hl,'stroke-opacity=".35" style="stroke-width:9"'):ci(cur.hl[0],11,`fill="${C}" fill-opacity=".25"`);
  if(cur.x&&['right','ang','bis'].includes(tool)){const x=cur.x,r=(tool==='right'?.24:.45)/F.unit[0]*1.15,at=(t,k=1)=>[x.v[0]+Math.cos(t*D)*r*k,x.v[1]+Math.sin(t*D)*r*k];if(tool==='right'){const m=at(x.ta),n=at(x.ta+x.w);o+=ln([m,[m[0]+n[0]-x.v[0],m[1]+n[1]-x.v[1]],n],'style="stroke-width:4"');}else o+=ln(Array.from({length:21},(_,i)=>at(x.ta+x.w*i/20)),'style="stroke-width:4"');}
  if(q&&!d.pk){ if(a&&tool!=='sel'&&tool!=='tc'){ if(tool==='arc3'&&P[1]&&Math.abs(crs(sub(P[1],a),sub(q,a)))>1e-6){const z=[a,P[1],q],e=sub(z[1],a),h=sub(q,a),d2=2*crs(e,h),p1=dot2(e,e),p2=dot2(h,h),c=[a[0]+(h[1]*p1-e[1]*p2)/d2,a[1]+(e[0]*p2-h[0]*p1)/d2],r=dist(a,c),w=z.map(k=>ang(sub(k,c))),m=(w[2]-w[0]+360)%360,k=(w[1]-w[0]+360)%360<m?m:m-360;o+=ln(Array.from({length:61},(_,i)=>[c[0]+r*Math.cos((w[0]+k*i/60)*D),c[1]+r*Math.sin((w[0]+k*i/60)*D)]),dash);}
      else if(tool==='circ'){o+=ci(a,dist(a,q)*u,`fill="none" stroke="${C}" stroke-width="2" ${dash}`);}
      else if(tool==='eli')o+=`<ellipse cx="${v.x+a[0]*u}" cy="${v.y-a[1]*u}" rx="${Math.abs(q[0]-a[0])*u}" ry="${Math.abs(q[1]-a[1])*u}" fill="none" stroke="${C}" stroke-width="2" ${dash}/>`;
      else if(tool==='semi'){const m=mid(a,q),r=dist(a,m),w=ang(sub(a,m));if(r>1e-6)o+=ln([...Array.from({length:31},(_,i)=>[m[0]+r*Math.cos((w-i*6)*D),m[1]+r*Math.sin((w-i*6)*D)]),a],dash);}
      else if(tool==='reg'){const L=[a];let w=sub(q,a);for(let i=0;i<regN;i++){L.push(add2(L[i],w));const c=360/regN*D;w=[w[0]*Math.cos(c)-w[1]*Math.sin(c),w[0]*Math.sin(c)+w[1]*Math.cos(c)];}o+=ln(L,dash);}
      else if(tool==='rect')o+=ln([a,[q[0],a[1]],q,[a[0],q[1]],a],dash); else if(tool==='plane'){const x0=Math.min(a[0],q[0]),x1=Math.max(a[0],q[0]),y0=Math.min(a[1],q[1]),y1=Math.max(a[1],q[1]),k=Math.min((y1-y0)*.6,(x1-x0)*.35);o+=ln([[x0,y0],[x1-k,y0],[x1,y1],[x0+k,y1],[x0,y0]],dash);}
      else if(tool==='arc'&&P[1]){const r=dist(a,P[1]),s=ang(sub(P[1],a));let z=ang(sub(q,a));if(z<=s)z+=360;o+=ln(Array.from({length:41},(_,i)=>[a[0]+r*Math.cos((s+(z-s)*i/40)*D),a[1]+r*Math.sin((s+(z-s)*i/40)*D)]),dash);}
      else if(tool==='spl')o+=ln(smooth([...P,...(dist(q,P[P.length-1])>1e-6?[q]:[])].concat(P.length<2&&dist(q,P[0])<1e-6?[add2(q,[1e-3,0])]:[])),dash); else o+=ln([...P,q],dash); }
    o+=ci(q,d.pid||d.by?9:4,d.pid||d.by?`fill="none" stroke="${C}" stroke-width="2.5"`:`fill="${C}" fill-opacity=".55"`); if(d.say)o+=`<text x="${v.x+q[0]*u+14}" y="${v.y-q[1]*u-12}" font-size="14" font-weight="500" fill="${C}" stroke="#fff" stroke-width="4" paint-order="stroke">${api.esc(d.say)}</text>`; }
  return o; }
// 畫圖用的淡格子，只在畫面上，不會印出來
function paper(){ const s=S(),v=api.view(),F=api.fig(); if(!s.gs||s.axon)return ''; const u=F.unit[0]*v.s,W0=v.W,H0=v.H; let d='';for(let i=Math.ceil(-v.x/u);v.x+i*u<W0;i++)d+=`M${(v.x+i*u).toFixed(1)} 0V${H0}`;for(let i=Math.ceil((v.y-H0)/u);v.y-i*u>0;i++)d+=`M0 ${(v.y-i*u).toFixed(1)}H${W0}`;return `<path d="${d}" stroke="#dfe7f5" stroke-width="1" fill="none"/>`; }

/* 選取工具：拖點或整條線 */
let hold=null;
function grab(id,h,e){ const b=h||base(id||'');if(!b)return false; const s=S(),R=solve(s),p=raw(e); if(b[0]==='p')hold={id:b,p}; else {const o=s.obj.find(q=>q.id===b);if(!o||['ang','tick','chev','len','fill'].includes(o.t))return false; const L=[...new Set(ptsOf(o))].flatMap(i=>roots(s,i)); hold={o:b,p,edge:o.t==='circ'&&!o.p||o.t==='eli',L:[...new Set(L)].map(i=>[i,R.at(i)])};} hold.S0=null; return true; }
const roots=(s,i)=>{const q=s.pts.find(p=>p.id===i);return !q?[]:!q.by?[i]:['cir','on','tdir','bis'].includes(q.by.t)?[]:byPts(q.by).flatMap(k=>roots(s,k));};
const deps=(s,id)=>{ // 會跟著這個點動的點和線
  const P=new Set([id]),K=new Set();for(let n=-1;n!==P.size+K.size;){n=P.size+K.size;s.obj.forEach(o=>{if(ptsOf(o).some(i=>P.has(i)))K.add(o.id);});s.pts.forEach(p=>{if(byPts(p.by).some(i=>P.has(i))||byKeys(p.by).some(k=>K.has(k.split('.')[0])))P.add(p.id);});} return i=>P.has(i)||K.has(i.split('.')[0]); };
const put=(p,v)=>{p.x=r2(v[0]);p.y=r2(v[1]);};
function pull(e){ const s=S(),p=raw(e),R=solve(s); if(hold.o){ const o=s.obj.find(q=>q.id===hold.o); if(hold.edge&&o.t==='circ'){const c=R.at(o.c);let r=dist(c,p);if(s.snap&&Math.abs(r-Math.round(r*2)/2)<tolU(8))r=Math.round(r*2)/2;o.r=r2(Math.max(.1,r));return;} if(hold.edge){const c=R.at(o.c),t=-num(o.rot)*D,w=sub(p,c),q=[Math.abs(w[0]*Math.cos(t)-w[1]*Math.sin(t)),Math.abs(w[0]*Math.sin(t)+w[1]*Math.cos(t))],a=num(o.rx),b=num(o.ry);if(!hold.ax)hold.ax=q[0]/a>q[1]/b?'rx':'ry';const f=hold.ax==='rx'?q[0]:q[1];o[hold.ax]=r2(Math.max(.1,s.snap&&Math.abs(f-Math.round(f*2)/2)<tolU(8)?Math.round(f*2)/2:f));return;}
    let v=sub(p,hold.p); if(s.snap&&!e.altKey&&hold.L.length){const a=add2(hold.L[0][1],v),g=grid(a);if(dist(a,g)<tolU(11))v=sub(g,hold.L[0][1]);} hold.L.forEach(([i,a])=>put(s.pts.find(q=>q.id===i),add2(a,v))); if(!hold.L.length)hold.no=1; return; }
  const q=s.pts.find(q=>q.id===hold.id),b=q.by, sk=deps(s,q.id);
  if(!b){ const al=s.obj.flatMap(o=>o.t==='seg'?(o.a===q.id?[o.b]:o.b===q.id?[o.a]:[]):Array.isArray(o.p)&&o.p.includes(q.id)?[o.p[(o.p.indexOf(q.id)+1)%o.p.length],o.p[(o.p.indexOf(q.id)+o.p.length-1)%o.p.length]]:[]).map(R.at).filter(Boolean); const d=snap(p,{...opt(e),skip:sk,align:al,free:2}); cur={d}; put(q,[d.x,d.y]); return; }
  if(b.t==='on'){const g=R.geo(b.o);if(g)b.u=+near(g,p).u.toFixed(5);} else if(b.t==='cir'){const c=R.at(b.c);let w=ang(sub(p,c));if(s.snap&&Math.abs(w-Math.round(w/15)*15)<3)w=Math.round(w/15)*15;b.w=+w.toFixed(2);}
  else if(b.t==='tdir'){const g=R.geo(b.o),a=R.at(b.p),w=uni(sub(a,g.c)),k=dot2(sub(p,a),[-w[1],w[0]]);if(Math.abs(k)>.1)b.s=+k.toFixed(2);}
  else if(b.t==='bis'){const c=R.at(b.c),w=uni(sub(R.at(q.id),c)),k=dot2(sub(p,c),w);b.s=+Math.max(.2,k).toFixed(2);}
  else if(b.t==='nrm'){const a=R.at(b.p),w=uni(sub(R.at(b.b),R.at(b.a))),k=dot2(sub(p,a),[-w[1],w[0]]);if(Math.abs(k)>.1)b.s=+k.toFixed(2);}
  else if(b.t==='vec'){const g=R.geo(b.o),a=R.at(b.p),v=sub(g.b,g.a);let k=dot2(sub(p,a),v)/dot2(v,v);if(s.snap&&Math.abs(k-Math.round(k))*len(v)<tolU(11))k=Math.round(k);if(Math.abs(k)>.05)b.s=+k.toFixed(4);}
  else if(b.t==='pj'){const o=s.obj.find(z=>z.id===b.o),y0=R.at(o.p[0])[1],y1=R.at(o.p[3])[1];b.u=+Math.max(.05,Math.min(.95,(p[1]-y0)/(y1-y0))).toFixed(3);}
  else if(b.t==='xy'){const x=s.pts.find(z=>z.id===b.x),y=s.pts.find(z=>z.id===b.y),d=snap(p,{...opt(e),skip:sk,free:2});if(!x.by)x.x=r2(d.x);if(!y.by)y.y=r2(d.y);if(x.by&&y.by)hold.no=1;}
  else if(b.t==='add'){const y=s.pts.find(z=>z.id===b.b),z=s.pts.find(k=>k.id===b.c),w=sub(snap2(p,s),R.at(q.id));if(!y.by)put(y,[R.at(y.id)[0]+w[0],R.at(y.id)[1]]);if(!z.by)put(z,[R.at(z.id)[0],R.at(z.id)[1]+w[1]]);}
  else hold.no=1; }
const snap2=(p,s)=>{const g=grid(p);return s.snap&&dist(g,p)<tolU(11)?g:p;};
function drop2(){ if(!hold)return; const n=hold&&hold.no,q=hold&&hold.id&&S().pts.find(z=>z.id===hold.id); hold=null;cur=null; if(n)api.say(q?`「${q.n||'這個點'}」是${WHAT[q.by.t]||'由別的東西決定的'}，會自己跟著動，不能單獨拖。`:'這個東西的點都有固定的關係，請改拖其他的點。'); }
const WHAT={mid:'中點',int:'交點',foot:'垂足',ref:'對稱點',sym:'對稱點',on:'線上的點',vec:'平行線上的點',pj:'平面上的投影點',xy:'長方形的角',add:'平行四邊形的角',cir:'弧上的點',fab:'切點',cc:'外心',ic:'內心',reg:'正多邊形的頂點',tan:'切點',tdir:'切線上的點',bis:'角平分線上的點',nrm:'垂線上的點',div:'分點',tc:'圓心',tp:'切點',rot:'旋轉後的點',dil:'縮放後的點'};

/* ---------- 名稱、跳出的選項、右邊的條件 ---------- */
const {row,seg,chk,inp,mi,err,eq,note,fs,rng,esc}=FigUI.H;
const nm=(s,i)=>(s.pts.find(p=>p.id===i)||{}).n||'';
function label(s,o){ const ab=nm(s,o.a)+nm(s,o.b); switch(o.t){case'seg':return (o.ar?'向量':{seg:'線段',ray:'射線',line:'直線'}[o.k])+(o.n?' '+o.n:ab?' '+ab:'');case'poly':return o.pl?'平面 '+(o.n||''):(o.p.length===3?'三角形 ':(o.p.length>8?'多':'四五六七八'[o.p.length-4])+'邊形 ')+o.p.map(i=>nm(s,i)).join('');case'circ':return '圓 '+nm(s,o.c);case'arc':return {arc:'弧',sec:'扇形',cho:'弓形'}[o.m||'arc']+(ab?' '+ab:'');case'eli':return '橢圓';case'spl':return '曲線';case'ang':return o.sq?'直角記號':'角度記號';case'tick':return '等長記號'+(ab?' '+ab:'');case'chev':return '平行記號'+(ab?' '+ab:'');case'len':return '長度'+(ab?' '+ab:'');case'fill':return '塗色';case'fn':return '曲線 y = '+o.s;case'grid':return '格線';case'pat':return o.f?'塗色區':'曲線';case'text':return '文字「'+(o.s||'文字')+'」';} return '圖形'; }
function name(id,isLab){ const s=S(),b=base(id); if(!b)return null; if(b[0]==='p'){const p=s.pts.find(q=>q.id===b);return p?(isLab?'名稱 ':p.by?WHAT[p.by.t]+' ':'點 ')+(p.n||''):null;} const o=s.obj.find(q=>q.id===b); if(!o)return null; if(isLab&&/n$/.test(id))return '名稱'; if(isLab)return o.t==='ang'?'角度的字':o.t==='len'?'長度的字':'文字'; const m=id.match(/e(\d+)$/); if(m&&o.t==='poly')return (nm(s,o.p[+m[1]])&&nm(s,o.p[(+m[1]+1)%o.p.length])?'邊 '+nm(s,o.p[+m[1]])+nm(s,o.p[(+m[1]+1)%o.p.length]):label(s,o)+'的邊'); if(/f$/.test(id))return label(s,o)+' 塗色'; return label(s,o); }
const qi=(q,v,l)=>`<input class="f s" data-q="${q}" id="q-${q.replace(/\W/g,'-')}" value="${esc(v)}" aria-label="${l}" autocomplete="off">`;
// 旋轉、縮放出來的圖形，改一次數字就整個一起變
const tfRow=(s,L)=>{const q=L.map(i=>s.pts.find(z=>z.id===i)).find(z=>z&&z.by&&(z.by.t==='rot'||z.by.t==='dil'));return !q?'':q.by.t==='rot'?row('轉幾度',qi('tfw:'+q.id,q.by.w,'旋轉的角度')+'°'):row('放大幾倍',qi('tfm:'+q.id,q.by.m,'倍數'));};
function extra(id){ const s=S(),b=base(id),R=solve(s); if(!b)return ''; const del='<button class="p" data-free="del">刪除</button>';
  if(b[0]==='p'){ const i=s.pts.findIndex(q=>q.id===b),p=s.pts[i]; if(!p)return ''; return (id===b?row('名稱',mi(`pts.${i}.n`,'w','不寫')):'')+(p.by?`<p class="note">這是${WHAT[p.by.t]}，會跟著一起動。<button class="p" data-free="bake">改成可以自由拖</button></p>`+(p.by.t==='div'?row('比',inp(`pts.${i}.by.m`,'s')+'：'+inp(`pts.${i}.by.n`,'s')):'')+tfRow(s,[b]):row('位置','('+inp(`pts.${i}.x`,'s')+','+inp(`pts.${i}.y`,'s')+')')+err(`pts.${i}.x`,`pts.${i}.y`))+(id===b?'':chk(`pts.${i}.sm`,'小字'))+row('樣子',seg(`pts.${i}.d`,[['dot','實心'],['open','空心'],['none','不畫']],'點的樣子'))+del; }
  const i=s.obj.findIndex(q=>q.id===b),o=s.obj[i]; if(!o)return ''; const p='obj.'+i+'.'; let r='';
  const fill=(o.t==='poly'||o.t==='circ'||o.t==='eli'||o.t==='arc'&&o.m!=='arc'||o.t==='spl'&&o.cl)?chk(p+'f','塗色'):'';
  if(o.t==='seg'){ const a=R.at(o.a),c=R.at(o.b),fr=[o.a,o.b].some(k=>!(s.pts.find(q=>q.id===k)||{by:1}).by); if(!/n$/.test(id))r+=row('名稱',mi(p+'n','w','不寫')); r+=row('種類',seg(p+'k',[['seg','線段'],['ray','射線'],['line','直線']],'種類')); if(o.k!=='seg')r+=row('超出',rng(p+'ex',.2,6,.1,'超出點多長')); else r+=row('箭頭',seg(p+'ar',[[0,'無'],[1,'一端'],[2,'兩端']],'箭頭')); if(a&&c&&fr)r+=row('長度',qi('len:'+b,r2(dist(a,c)),'長度')+'方向'+qi('dir:'+b,r2(ang(sub(c,a))),'方向')+'°'); if(cut(s,R,o))r+=row('平面上',seg(p+'hp',[['s','照畫'],['d','虛線'],['n','不畫']],'落在平面範圍裡的那一段')); }
  r+=tfRow(s,ptsOf(o)); const tc=o.t==='circ'?s.pts.findIndex(q=>q.id===o.c&&q.by&&q.by.t==='tc'):-1;
  if(tc>=0)r+=s.pts[tc].by.r===undefined?note('這個圓會一直和點過的線、圓相切。'):row('半徑',inp(`pts.${tc}.by.r`,'s'));
  else if(o.t==='circ')r+=o.p?note('圓會通過指定的點，拖那一點就能改大小。'):row('半徑',inp(p+'r','s'))+err(p+'r');
  if(o.t==='eli')r+=row('半長','橫'+inp(p+'rx','s')+'直'+inp(p+'ry','s'))+row('轉',rng(p+'rot',-90,90,1,'旋轉'));
  if(o.t==='arc')r+=row('種類',seg(p+'m',[['arc','弧'],['sec','扇形'],['cho','弓形']],'種類'))+(o.v?'':chk(p+'fl','換成另一邊'));
  if(o.t==='spl'&&!o.cl)r+=row('箭頭',seg(p+'ar',[[0,'無'],[1,'一端'],[2,'兩端']],'箭頭')); if(o.t==='len')r+=row('標法',seg(p+'k',[['n','只寫字'],['dim','雙箭頭'],['cur','弧線']],'標法'))+(o.k&&o.k!=='n'?row('離線多遠',rng(p+'of',.2,2,.1,'離線多遠')):'')+chk(p+'sd','換到另一側');
  if(o.t==='text')r+=chk(p+'sm','小字')+row('底色',seg(p+'bg',[['','無'],...[['#ffffff','白'],['#fff3a6','黃'],['#dbe5ff','藍'],['#ffdcdc','紅'],['#d9f2dc','綠'],...(typeof o.bg==='string'&&o.bg&&!BGS.includes(o.bg)?[[o.bg,'原本的顏色']]:[])].map(([c,t])=>[c,c?`<i class="bgc" style="background:${esc(c)}"></i>`:t,c?t:''])],'底色'))+chk(p+'bd','加外框');
  if(o.t==='fn')r+=row('y =',inp(p+'s','w'))+row('x 從',inp(p+'lo','s')+'到'+inp(p+'hi','s'))+row('箭頭',seg(p+'ar',[[0,'無'],[1,'一端'],[2,'兩端']],'箭頭')); if(o.t==='grid')r+=row('一格',inp(p+'s','s')); if(o.t==='pat'&&!o.f&&!o.cl)r+=row('箭頭',seg(p+'ar',[[0,'無'],[1,'一端'],[2,'兩端']],'箭頭'));
  if(o.pl&&!/n$/.test(id))r+=row('名稱',mi(p+'n','w','不寫'));
  if(o.t==='ang'){ const a=angOf(R,o); if(!/l$/.test(id)&&!o.sq)r+=row('弧線',seg(p+'m',[[1,'一條'],[2,'兩條'],[3,'三條']],'弧線'))+row('弧的大小',rng(p+'r',.6,3,.1,'弧的大小')); if(!o.sq)r+=chk(p+'dg','寫度數')+(o.dg||/l$/.test(id)?'':row('寫別的',mi(p+'s','w','例如 theta')))+chk(p+'big','標大於 180° 的那一邊'); if(a&&!o.big)r+=row('角度',qi('ang:'+b,r2(a.w),'角度')+'° <span class="note" style="margin:0">改數字，線會跟著轉</span>'); }
  if(o.t==='tick'||o.t==='chev')r+=row('幾條',seg(p+'m',[[1,'一'],[2,'兩'],[3,'三']],'幾條'));
  return r+fill+del; }
// 用數字改長度、方向、角度
function setq(q,v){ let n;try{n=value(v).v;}catch(e){api.say(e.message);return;} const [k,id]=q.split(':'); let bad=''; api.mut(s=>{ const o=s.obj.find(z=>z.id===id),R=solve(s),free=i=>{const z=s.pts.find(p=>p.id===i);return z&&!z.by&&z;}, P4=(p,v)=>{p.x=String(+v[0].toFixed(4));p.y=String(+v[1].toFixed(4));};
    if(k==='tfw'||k==='tfm'){const q=s.pts.find(z=>z.id===id),f=k==='tfw'?'w':'m';if(!q||!q.by)return;if(k==='tfm'&&Math.abs(n)<1e-9){bad='倍數不能是 0';return;}const b={...q.by};s.pts.forEach(z=>{if(z.by&&z.by.t===b.t&&z.by.c===b.c&&z.by[f]===b[f])z.by[f]=v.trim();});return;}
    if(k==='len'||k==='dir'){ const a=R.at(o.a),b=R.at(o.b),m=free(o.b)||free(o.a),B=m&&m.id===o.b; if(!m||k==='len'&&!(n>0)){bad='長度要大於 0';return;} const l=k==='len'?n:dist(a,b),w=k==='dir'?n*D:Math.atan2(b[1]-a[1],b[0]-a[0]),d=[Math.cos(w)*l,Math.sin(w)*l];P4(m,B?add2(a,d):add2(b,d,-1)); }
    if(k==='ang'){ const a=angOf(R,o); if(!(n>0&&n<=180)){bad='角度請填 0 到 180';return;} const tip=r=>{const [i,e]=r.g.split('.'),z=s.obj.find(q=>q.id===i),E=e===undefined?[z.a,z.b]:[z.p[+e],z.p[(+e+1)%z.p.length]],f=r.s>0?E[1]:E[0],near0=r.s>0?E[0]:E[1];return near0===o.o||dist(R.at(near0),a.v)<1e-6?free(f):null;};
      const second=Math.abs(ang(a.b)-(a.e%360))<.01, A=second?o.a:o.b,B=second?o.b:o.a; let m=tip(B),t=a.s+n; if(!m){m=tip(A);t=a.e-n;} if(!m){bad='這個角的兩邊都有固定的關係，請改用拖的。';return;} const l=dist(R.at(m.id),a.v);P4(m,[a.v[0]+l*Math.cos(t*D),a.v[1]+l*Math.sin(t*D)]); } }); if(bad)api.say(bad); }
// 改名稱時，撇號的點（A'、A''）跟著改
function rename(s,i,v,old){ const p=s.pts[i]; if(old)for(const k of ["'","''"])s.pts.forEach(q=>{if(q!==p&&q.by&&q.n===old+k)q.n=v+k;}); p.n=v; }
function txt(s,id,v){ const b=base(id);if(!b)return false; if(b[0]==='p'){const i=s.pts.findIndex(q=>q.id===b);rename(s,i,v,s.pts[i].n);return true;} const o=s.obj.find(q=>q.id===b); if(!o)return false; if(/n$/.test(id))o.n=v; else {o.s=v;if(o.t==='ang')o.dg=false;} return true; }
function group(id,F,isLab){ const s=S(),b=base(id); if(!b)return []; if(b[0]==='p')return isLab?F.L.map(l=>l.id).filter(i=>/^n:/.test(i)):s.pts.filter(p=>p.d!=='none').map(p=>p.id); const o=s.obj.find(q=>q.id===b),suf=id.slice(b.length).replace(/\d+/,''),L=[...new Set((isLab?F.L:F.P).map(x=>x.id))].filter(i=>{const c=base(i);return c&&i.slice(c.length).replace(/\d+/,'')===suf&&(s.obj.find(q=>q.id===c)||{}).t===o.t;}); return L.length>1?L:[]; }
const PANEL=s=>{ const R=solve(s), T=s.pts.filter(p=>!p.tx&&(!p.im||p.n||p.d!=='none')); return fs('畫的時候',chk('snap','吸到格子')+chk('gs','畫面上顯示格子')+chk('names','自動取名 A、B、C')+note('格子只在畫面上，不會印出來。'))
  +fs('點',(T.length?'':note('還沒有點。'))+T.map(p=>{const i=s.pts.indexOf(p),v=R.at(p.id);return `<div class="r fr">${mi(`pts.${i}.n`,'s','名稱')}${p.by?`<button class="lk" data-pick="${p.id}">${WHAT[p.by.t]}${v?` (${r2(v[0])}, ${r2(v[1])})`:''}</button>`:`(${inp(`pts.${i}.x`,'s')},${inp(`pts.${i}.y`,'s')})`}<button class="p x2" data-kill="${p.id}" aria-label="刪掉這個點" title="刪掉">✕</button></div>${p.by?'':err(`pts.${i}.x`,`pts.${i}.y`)}`;}).join(''))
  +(s.obj.length?fs('線和圖形',s.obj.map((o,i)=>{const a=o.t==='seg'&&R.at(o.a),b=a&&R.at(o.b);return `<div class="r fr"><button class="lk" data-pick="${o.id}">${esc(label(s,o))}</button>${a&&b&&[o.a,o.b].some(k=>!s.pts.find(q=>q.id===k).by)?'長'+qi('len:'+o.id,r2(dist(a,b)),'長度'):o.t==='circ'&&!o.p?'半徑'+inp('obj.'+i+'.r','s'):''}<button class="p x2" data-kill="${o.id}" aria-label="刪掉${esc(label(s,o))}" title="刪掉">✕</button></div>${o.t==='circ'&&!o.p?err('obj.'+i+'.r'):''}`;}).join('')):'')
  +(s.obj.length||T.length?fs('整張圖',`<div class="r"><span class="k">旋轉</span><input class="f s" id="twv" value="${esc(TW)}" aria-label="整張圖旋轉的角度" autocomplete="off">°<button class="p" data-whole="rot">轉</button></div><div class="r"><span class="k">翻面</span><button class="p" data-whole="lr">左右翻</button><button class="p" data-whole="ud">上下翻</button></div>`):'')
  +fs('印出來',chk('gp','印出格子')+chk('axon','畫坐標軸')+row('放大縮小',rng('u',.4,1.6,.05,'放大縮小'))+row('字級',seg('fs',[[10,'10'],[12,'12'],[14,'14']],'字級'))); };
FigUI.PANEL.free=PANEL;
FigUI.EXT.free={name,extra,group,txt};
/* 整張圖原地旋轉、翻面：自由的點換位置，其他的照關係跟著動；關係在翻面後對不上的，就固定在該在的位置 */
let TW='90';
function whole(kind,w){ let bad=''; const s0=S(); if(kind==='rot'&&s0.obj.some(o=>o.t==='fn'||o.t==='grid')){api.say('圖裡有函數曲線或格線，不能旋轉。');return;} if(!isFinite(w)){api.say('旋轉的角度看不懂，請填數字。');return;}
  api.mut(s=>{ const R=solve(s),A=s.pts.map(p=>R.at(p.id)).filter(Boolean); if(!A.length)return; const lo=[0,1].map(i=>Math.min(...A.map(p=>p[i]))),hi=[0,1].map(i=>Math.max(...A.map(p=>p[i]))),c=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2],rot=kind==='rot',lr=kind==='lr';
    const F=p=>rot?turn(p,c,w):lr?[2*c[0]-p[0],p[1]]:[p[0],2*c[1]-p[1]], V=v=>sub(F(add2(c,v)),c), fx=v=>String(+v.toFixed(4));
    const to=Object.fromEntries(s.pts.map(p=>[p.id,R.at(p.id)&&F(R.at(p.id))])), fills=s.obj.filter(o=>o.t==='fill').map(o=>[o,seed(R,o)]);
    s.pts.forEach(p=>{const b=p.by; if(!b){p.x=fx(to[p.id][0]);p.y=fx(to[p.id][1]);} else if(!rot){if(b.t==='rot')b.w=fx(-num(b.w));if(['nrm','tdir'].includes(b.t))b.s=-b.s;if(b.t==='tan')b.k=b.k?0:1;if(b.t==='tc')b.s=b.s.map((q,i)=>{const g=R.geo(b.g[i]);return g&&g.k==='L'?[q[0],-q[1]]:q;});}
      if(b&&b.t==='cir')b.w=+ang(V([Math.cos(b.w*D),Math.sin(b.w*D)])).toFixed(2); if(b&&b.t==='on'){const g=R.geo(b.o);if(g&&g.k==='C')b.u=+ang(V([Math.cos(b.u*D),Math.sin(b.u*D)])).toFixed(4);} if(p.an)p.an=dirOf(V(DIR[p.an]||[0,0]))||p.an;});
    s.obj.forEach(o=>{ if(o.t==='eli')o.rot=fx(((rot?num(o.rot)+w:-num(o.rot))%180+270)%180-90); if(o.t==='pat')o.q=o.q.map(l=>l.map(V)); if(o.t==='text'&&o.an)o.an=dirOf(V(DIR[o.an]||[0,0]))||o.an;
      if(!rot){ if(o.t==='arc'&&!o.v)o.fl=o.fl?0:1; if(o.t==='ang'&&o.big||o.t==='tick'&&o.arc&&o.a)[o.a,o.b]=[o.b,o.a]; if(o.t==='fn'){const k=o.k||[1,1,0,0];o.k=lr?[-k[0],k[1],2*c[0]-k[2],k[3]]:[k[0],-k[1],k[2],2*c[1]-k[3]];} if(o.t==='grid'){const z=F(o.o||[0,0]);o.o=z;} } });
    for(const id in s.pos){const v=V(s.pos[id]);s.pos[id]=v.map(q=>+q.toFixed(3));}
    // 對不上的點固定下來；一次只處理最前面的，後面的可能就對了
    for(let g=0;g<=s.pts.length;g++){const N=solve(s),off=i=>!!to[i]&&(!N.at(i)||dist(N.at(i),to[i])>.02),dep=p=>[...byPts(p.by),...byKeys(p.by).flatMap(k=>{const o=s.obj.find(q=>q.id===k.split('.')[0]);return o?ptsOf(o):[];})],B=s.pts.filter(p=>p.by&&off(p.id)),p=B.find(p=>!dep(p).some(off))||B[0];if(!p)break;
      if(['int','tc'].includes(p.by.t)){const k0=p.by.k,z=[0,1].find(k=>{p.by.k=k;const q=solve(s).at(p.id);return q&&dist(q,to[p.id])<.02;});if(z!==undefined)continue;p.by.k=k0;} delete p.by;p.x=fx(to[p.id][0]);p.y=fx(to[p.id][1]);}
    fills.forEach(([o,p])=>{if(p){const q=anchor(s,solve(s),F(p));o.q=q.q;o.w=q.w;}});
  }); }
const DIR={e:[1,0],ne:[.7,.7],n:[0,1],nw:[-.7,.7],w:[-1,0],sw:[-.7,-.7],s:[0,-1],se:[.7,-.7]}, dirOf=v=>len(v)<.1?null:Object.keys(DIR)[Math.round(ang(v)/45)%8];
// 這一版認得的圖形種類和畫法（比較新的版本畫的圖可能有沒看過的）
const BGS=['#ffffff','#fff3a6','#dbe5ff','#ffdcdc','#d9f2dc'];
const BY='mid,add,xy,sym,foot,ref,vec,pj,cir,fab,cc,ic,reg,tan,tdir,bis,on,int,nrm,div,rot,dil,tc,tp'.split(','), OB={seg:{k:['seg','ray','line'],hp:['s','d','n']},poly:{},circ:{},arc:{m:['arc','sec','cho']},eli:{},spl:{},ang:{},tick:{},chev:{},len:{k:['n','dim','cur']},text:{},fill:{},fn:{},grid:{},pat:{}};
const okBg=v=>v===undefined||v===null||v===''||typeof v==='boolean'||/^#[0-9a-f]{6}$/i.test(v), okBd=v=>v===undefined||v===null||v===''||typeof v==='boolean'||Fig.okCol(v), okN=v=>v===undefined||v===null||typeof v==='number'&&isFinite(v);
const known=s=>[['p',s.pts],['o',s.obj]].every(([c,L])=>L.every(o=>new RegExp('^'+c+'\\d+$').test(o.id)&&okBg(o.bg)&&okBd(o.bd)&&[o.z,o.lz,o.bp].every(okN)))&&s.pts.every(p=>(!p.by||BY.includes(p.by.t)&&(p.by.t!=='tc'||Array.isArray(p.by.g)&&Array.isArray(p.by.s)&&p.by.s.length===p.by.g.length))&&(!p.d||['dot','open','none'].includes(p.d)))&&s.obj.every(o=>OB[o.t]&&Object.entries(OB[o.t]).every(([k,L])=>o[k]===undefined||o[k]===''||L.includes(o[k])));
return {known,smooth,TOOL,attach:a=>{api=a;},bar,hint,pick,down,move,up,done,cancel,overlay,paper,ghost,grab,pull,drop:drop2,del,setq,base,solve,bakeSel:id=>api.mut(s=>{const p=s.pts.find(q=>q.id===base(id));if(p)bake(s,solve(s),p);}),get tool(){return tool;},setReg(k){regN=k;pend=[];cur=null;api.redraw();},setTp(k,v){if(typeof TP[k]==='number'){TP[k]=+v;pend=[];cur=null;api.redraw();}else {const a=k==='tr'&&!TP.tr.trim()!==!v.trim();TP[k]=v;if(a)pend=[];ghost();}},whole(k,v){TW=v||TW;let w=NaN;try{w=value(TW).v;}catch(e){}whole(k,w);},leave(){cur=null;ghost();},stop(){pend=[];cur=null;},get busy(){return pend.length>0;},reset(){tool='sel';pend=[];cur=null;press=null;},
 rename:(s,path,v)=>{const m=/^pts\.(\d+)\.n$/.exec(path);if(m){rename(s,+m[1],v,s.pts[+m[1]].n);return true;}return false;}};
})();
