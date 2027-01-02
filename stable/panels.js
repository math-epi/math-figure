/*! 數學圖形工具 math-figure
 * mathedu.tw @math.epi 提供　© 2026 math.epi　版權所有
 * 使用規則：可內嵌到任何網頁程式使用，但必須標示來源「mathedu.tw @math.epi 提供」（工具畫面右上方會固定顯示，請勿移除）；
 * 不得營利或商業使用，不得複製後當作自己的作品。程式碼裡標有「© math.epi」的註解請保留。
 * 第三方：KaTeX（MIT）執行時由 CDN 載入，授權聲明見 THIRD-PARTY.md。
 */
/* 每種圖的預設條件、填寫欄位、名稱與拖曳方式。畫圖的計算在 kinds.js。 */
const FIG_UI=()=>FigUI;
const FigUI = (() => {
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), clone=o=>JSON.parse(JSON.stringify(o)), num=s=>Fig.value(s).v;
/* ---------- 欄位元件（值由 app.js 填入） ---------- */
const inp=(p,cls='',ph='',lab='')=>`<input class="f ${cls}" id="f-${p.replace(/\./g,'-')}" data-p="${p}" placeholder="${ph}" ${lab?`aria-label="${lab}"`:''} autocomplete="off" spellcheck="false">`;
// 會顯示成數學式的欄位：右邊多一個小按鈕，按了開數學式編輯器
const mx=(id,h,c='')=>`<span class="mx ${c}">${h}<button type="button" class="mv" data-fx="${id}" hidden></button><button type="button" class="fx" data-fx="${id}" aria-label="開啟數學式編輯器">∑</button></span>`;
const mi=(p,cls='',ph='',lab='')=>mx('f-'+p.replace(/\./g,'-'),inp(p,cls,ph,lab),cls);
const chk=(p,t)=>`<label class="c"><input type="checkbox" id="f-${p.replace(/\./g,'-')}" data-p="${p}">${t}</label>`;
const seg=(p,os,lab)=>`<div class="seg" role="group" aria-label="${lab}" data-s="${p}">${os.map(o=>`<button data-v="${esc(o[0])}" ${o[2]?`title="${o[2]}" aria-label="${o[2]}"`:''}>${o[1]}</button>`).join('')}</div>`;
// 一個一個選要不要標：直接用「隱藏」記，和點圖上的東西再按「隱藏」是同一件事。d=1 是預設不標
const hid=(ids,t,d)=>`<label class="c"><input type="checkbox" id="h-${ids.split(' ')[0]}" data-hid="${esc(ids)}"${d?' data-off="1"':''}>${t}</label>`;
const nmv=(S,k)=>S.nm&&S.nm[k]&&!S.nm[k].includes('\\')?esc(S.nm[k]):k;
const err=(...p)=>p.map(q=>`<p class="err" data-e="${q}"></p>`).join('');
const row=(k,h)=>`<div class="r"><span class="k">${k}</span>${h}</div>`, eq=t=>`<span class="eq">${t}</span>`, note=t=>`<p class="note">${t}</p>`, fs=(t,h)=>`<fieldset><legend>${t}</legend>${h}</fieldset>`;
const area=(p,rows,ph)=>`<textarea class="f ta" id="f-${p}" data-p="${p}" rows="${rows}" placeholder="${ph||''}" spellcheck="false" aria-label="資料"></textarea>`;
const rng=(p,a,b,s,l)=>`<input type="range" id="f-${p}" data-p="${p}" min="${a}" max="${b}" step="${s}" aria-label="${l}">`;
const add=(p,t)=>`<div class="r"><button class="p" data-add="${p}">${t}</button></div>`, rm=p=>`<button class="p x2" data-rm="${p}" aria-label="刪掉這一列" title="刪掉">✕</button>`, tg=(p,on)=>`<button class="p" data-tg="${p}" aria-label="按一下切換要不要包含">${on?'&lt;':'≤'}</button>`;
const ar=t=>`<svg viewBox="0 0 44 14"><path d="M0 7H${t==='none'?44:t==='open'?42:34}" stroke="currentColor" stroke-width="1.8"/>${{stealth:'<path d="M44 7 31 2l3 5-3 5z" fill="currentColor"/>',tri:'<path d="M44 7 32 2v10z" fill="currentColor"/>',open:'<path d="M36 2l7 5-7 5" fill="none" stroke="currentColor" stroke-width="1.8"/>',none:''}[t]}</svg>`;
const ARW=()=>Object.keys(Fig.TIP).map(k=>[k,ar(k),Fig.TIP[k][0]]);
const size=(a=3,b=15)=>fs('大小',row('圖的寬度',rng('size',a,b,.2,'圖的寬度'))+row('字級',seg('fs',[[10,'10'],[12,'12'],[14,'14']],'字級')));
const view=(a=-85,b=85)=>fs('視角',row('左右轉',rng('az',0,360,1,'左右轉'))+row('上下看',rng('el',a,b,1,'上下看'))+note('也可以直接在圖上空白處拖。被擋住的稜會自動變虛線。')+'<button class="p" data-act="view">回到原本視角</button>');

/* ---------- 基本函數：名稱、係數、算式、填空樣子、[x0,x1,y0,y1,dx,dy]、切點 ---------- */
const MORE={}, EXT={}, Free0={DEF:{u:.8,nid:0,pts:[],obj:[],snap:true,gs:true,gp:false,names:true,axon:false}};
const T={
 linear:['一次函數',['2','-3'],c=>`(${c[0]})*x+(${c[1]})`,['y =',0,'x +',1],[-3.5,4.5,-4.5,4.5,1,1],'2'],
 quad:['二次函數',['1/2','0','-1'],c=>`(${c[0]})*x^2+(${c[1]})*x+(${c[2]})`,['y =',0,'x² +',1,'x +',2],[-3.5,4.5,-2.5,4.5,1,1],'2'],
 cubic:['三次函數',['1','0','-3','0'],c=>`(${c[0]})*x^3+(${c[1]})*x^2+(${c[2]})*x+(${c[3]})`,['y =',0,'x³ +',1,'x² +',2,'x +',3],[-3.5,3.5,-3.5,3.5,1,1],'-1'],
 abs:['絕對值',['1','1','-2'],c=>`(${c[0]})*abs(x-(${c[1]}))+(${c[2]})`,['y =',0,'| x −',1,'| +',2],[-3.5,5.5,-3.5,3.5,1,1],'3'],
 abs2:['兩個絕對值相加',['1','-2','0'],c=>`abs(x-(${c[0]}))+abs(x-(${c[1]}))+(${c[2]})`,['y = | x −',0,'| + | x −',1,'| +',2],[-5.5,4.5,-1.5,7.5,1,1],'2'],
 sqrt:['根號',['1','-1','0'],c=>`(${c[0]})*sqrt(x-(${c[1]}))+(${c[2]})`,['y =',0,'√(x −',1,') +',2],[-2.5,6.5,-1.5,3.5,1,1],'3'],
 recip:['反比例',['1','0','0'],c=>`(${c[0]})/(x-(${c[1]}))+(${c[2]})`,['y =',0,'/ (x −',1,') +',2],[-4.5,4.5,-4.5,4.5,1,1],'1'],
 exp:['指數函數',['1','2','0'],c=>`(${c[0]})*(${c[1]})^x+(${c[2]})`,['y =',0,'×',1,'ˣ +',2],[-3.5,3.5,-1.5,5.5,1,1],'1'],
 log:['對數函數',['1','2','0'],c=>`(${c[0]})*log_(${c[1]})(x)+(${c[2]})`,['y =',0,'× log 底',1,'(x) +',2],[-1.5,8.5,-3.5,4.5,1,1],'2'],
 sin:['正弦 sin',['1','1','0','0'],c=>`(${c[0]})*sin((${c[1]})*x+(${c[2]}))+(${c[3]})`,['y =',0,'sin(',1,'x +',2,') +',3],['-pi/2','5pi/2',-1.8,1.8,'pi/2',1],'pi/2'],
 cos:['餘弦 cos',['1','1','0','0'],c=>`(${c[0]})*cos((${c[1]})*x+(${c[2]}))+(${c[3]})`,['y =',0,'cos(',1,'x +',2,') +',3],['-pi/2','5pi/2',-1.8,1.8,'pi/2',1],'pi'],
 tan:['正切 tan',['1','1'],c=>`(${c[0]})*tan((${c[1]})*x)`,['y =',0,'tan(',1,'x )'],['-3pi/4','7pi/4',-3.5,3.5,'pi/2',1],'pi/4'],
 piece:['分段函數',[],null,[],[-3.5,5.5,-2.5,5.5,1,1],'-1'],
 custom:['自己輸入算式',[],null,[],null,'1']};
const setExpr=f=>{f.expr=f.ft==='custom'?f.custom:T[f.ft][2]?T[f.ft][2](f.c[f.ft]):f.expr;};
/* ---------- 預設條件 ---------- */
// arrow 'stealth'（燕尾）是老師指定的預設箭頭，坐標軸預設黑色
const AX={x0:'-3.5',x1:'4.5',y0:'-2.5',y1:'4.5',dx:'1',dy:'1',ratio:'1',arrow:'stealth',both:false,w:2,ticks:false,nums:'none',nx:'',ny:'',grid:true,O:'O',Opos:'sw',lx:'x',ly:'y',npos:'end'};
const LAX={...AX,ticks:true,nums:'all',grid:false}, SAX={...AX,ticks:true,nums:'all',grid:true};
const C=o=>({pos:{},txt:{},st:{},fs:12,...o});
const DEFS=()=>({
 line:C({size:8.8,meet:{shade:true,bold:true,ans:false,eqs:false},segs:[{a:'-2',ao:true,b:'3',bo:false}],high:true,drop:true,ends:true,inf:true,ax:{...LAX}}),
 dist:C({size:10,pts:[{n:'A',v:'-3'},{n:'B',v:'4'}],ratio:true,ra:'A',rb:'B',rp:'P',m:'2',n:'3',spans:'AP, PB',vals:true,ax:{...LAX,x0:'-4.5',x1:'5.5',lx:''}}),
 func:C({size:7.2,ft:'quad',c:Object.fromEntries(Object.entries(T).map(([k,v])=>[k,v[1].slice()])),custom:'x^2(x-3)/4+1',expr:'',d0:'',d1:'',label:true,
  pieces:[{e:'x+2',a:'',ao:true,b:'0',bo:true},{e:'x^2-2x+1',a:'0',ao:false,b:'3',bo:false}],join:false,more:[],cross:false,zero:false,ext:false,mco:true,asy:false,sh:{on:'none',a:'',b:'',v:true,rs:'',n:'4'},
  tan:{pt:true,line:true,proj:true,at:'2',P:'P',co:true,name:'切線 L',eq:false},ax:{...AX}}),
 conic:C({size:8.4,ct:'ellipse',h:'0',k:'0',a:'5',b:'3',p:'1',dir:'h',label:true,ctr:false,cn:'M',ver:true,foci:true,box:false,pco:true,ax:{...AX,x0:'-6.5',x1:'6.8',y0:'-4.5',y1:'4.8'}}),
 region:C({size:7.4,ineqs:['x>=0','y>=0','x+2y<=8','3x+2y<=12'],leq:true,label:false,ver:true,lat:false,ax:{...AX,x0:'-1.5',x1:'8.8',y0:'-1.5',y1:'6.8',grid:false}}),
 tri:C({size:6,mode:'sss',a:'5',b:'4',c:'3',A:'60',B:'60',C:'45',nm:{A:'A',B:'B',C:'C'},side:'len',ang:{A:false,B:false,C:false},angt:'deg',rt:true,eq:false,fill:false,circ:false,inc:false,cr:true,alt:{A:true,B:false,C:false},med:{A:false,B:false,C:false},bis:{A:false,B:false,C:false},rot:0}),
 quad:C({size:6,qt:'para',a:'5',b:'3',c:'3',t:'60',off:'',n:'6',nms:true,nm:{},side:true,ang:false,rt:true,eq:false,par:true,diag:false,hgt:false,fill:false,rot:0}),
 circ:C({size:6,r:'3',on:'O',pts:[{n:'A',t:'110'},{n:'B',t:'210'},{n:'C',t:'330'}],segs:'ABCA, BOC',tans:'',tp:'P',trt:true,angs:'BAC, BOC',deg:true,rad:false,ctr:true,fill:false}),
 vec:C({size:6.4,op:'para',ux:'4',uy:'1',vx:'1',vy:'3',un:'a',vn:'b',th:false,vco:false,axon:false,ax:{...AX,x0:'-1.5',x1:'6.5',y0:'-1.5',y1:'5.5'}}),
 solid:C({size:6.2,a:'2sqrt(3)',h:'2.8',el:20,az:115,foot:true,hl:true,ra:true,OA:true,len:false}),
 poly:C({size:6.2,pt:'cube',a:'3',b:'4',h:'3',n:'4',el:18,az:115,mids:[],segs:'',sec:'',dih:'',dihv:false,hgt:true,len:false}),
 round:C({size:4.6,rt:'cyl',r:'2',h:'4',r2:'1',d:'1',el:18,az:0,axis:true,rad:true,sl:true,ctr:true,lt:false,eqt:true,sec:true}),
 space:C({size:7,L:'5',pts:[{n:'P',x:'2',y:'3',z:'4'}],box:true,full:true,vco:true,segs:'OP',vec:false,plane:'',sv:'pts',pl:[],cp:{xy:false,yz:false,zx:false},plx:true,drop:'',dl:true,hit:false,lx:false,tick:true,neg:false,arrow:'stealth',w:2,el:20,az:115}),
 bar:C({size:8,hcm:5.2,labs:'一班, 二班, 三班, 四班',vals:'12, 18, 9, 15',dy:'',bw:.6,val:true,ax:{...SAX,lx:'班級',ly:'人數'}}),
 hist:C({size:8.4,hcm:5.2,a:'40',w:'10',vals:'3, 6, 11, 14, 8, 4',dy:'',val:true,line:false,cum:'',ax:{...SAX,lx:'分數',ly:'人數'}}),
 scat:C({size:7.6,data:'1, 2\n2, 3\n3, 5\n4, 4\n5, 6\n6, 8',reg:true,eq:true,mean:false,ax:{...SAX,x0:'-0.5',x1:'7.5',y0:'-0.5',y1:'9.5',ratio:'2/3'}}),
 box:C({size:9.6,groups:[{n:'甲班',d:'52, 58, 60, 65, 68, 70, 72, 75, 80, 92'}],five:false,val:true,ax:{...LAX,x0:'45',x1:'102',dx:'10',lx:'分數'}}),
 norm:C({size:9.4,hcm:4.2,mu:'0',sig:'1',lab:'sym',lines:true,sh:true,a:'-1',b:'1',pct:false,yax:false,ax:{...AX,lx:'x'}}),
 tree:C({size:7.4,gap:1.1,data:'- 紅 3/5\n-- 紅 2/4\n-- 白 2/4\n- 白 2/5\n-- 紅 3/4\n-- 白 1/4',prod:true}),
 free:C({...Free0.DEF,pts:[],obj:[],ax:{...AX,x0:'-4.5',x1:'5.5',y0:'-3.5',y1:'4.5'}}),
 ...Object.fromEntries(Object.entries(MORE).map(([k,f])=>[k,f()])),
 venn:C({size:7,n:2,a:'A',b:'B',c:'C',U:true,on:{},v:{}})});
/* ---------- 左邊的選單 ---------- */
const F_=k=>[T[k][0],'func:'+k];
const CAT=[['自己畫',[['自由畫圖','free']]],
 ['數線',[['不等式解集','line'],['距離與分點','dist']]],
 ['函數圖形',Object.keys(T).map(F_)],
 ['多項式',[['綜合除法','synd:one'],['連續綜合除法','synd:rep']]],
 ['平面圖形',[['三角形','tri'],['圓與切線','circ'],['平行四邊形','quad:para'],['長方形','quad:rect'],['正方形','quad:sq'],['菱形','quad:rhom'],['梯形','quad:trap'],['鳶形','quad:kite'],['正多邊形','quad:poly'],['兩圓與公切線','circ2'],['向量','vec']]],
 ['角度與測量',[['平行線與截線','trans:cut'],['平行線截線段','trans:prop'],['廣義角','unit:gen'],['單位圓','unit:cir'],['仰角','sight:one'],['兩次仰角','sight:two'],['俯角','sight:down']]],
 ['曲線與區域',[['自己輸入方程式','eq'],['圓','conic:circle'],['橢圓','conic:ellipse'],['拋物線','conic:para'],['雙曲線','conic:hyper'],['不等式區域','region']]],
 ['立體圖形',[['正四面體','poly:tetra'],['正六面體（正方體）','poly:cube'],['正八面體','poly:octa'],['四面體','solid'],['長方體','poly:box'],['角錐','poly:pyr'],['角柱','poly:pri'],['圓柱','round:cyl'],['圓錐','round:cone'],['圓台','round:frus'],['球','round:ball']]],
 ['空間坐標與平面',[['空間坐標','space:pts'],['空間中的平面','space:pl'],['三平面的關係','tri3'],['三垂線定理','pl3:perp'],['兩面角','pl3:dih'],['直線與平面的夾角','pl3:inc']]],
 ['展開圖與三視圖',[['正方體展開','net:cube'],['長方體展開','net:box'],['角柱展開','net:pri'],['角錐展開','net:pyr'],['圓柱展開','net:cyl'],['圓錐展開','net:cone'],['積木與三視圖','cubes']]],
 ['球面與透視',[['經線、緯線','globe'],['一點透視','persp:one'],['兩點透視','persp:two'],['鐵軌','persp:rail'],['電線桿','persp:pole'],['地磚','persp:floor']]],
 ['統計與機率',[['長條圖','bar'],['折線圖','lchart'],['圓餅圖','pie'],['直方圖','hist'],['散布圖','scat'],['盒狀圖','box'],['常態曲線','norm'],['樹狀圖','tree'],['文氏圖','venn']]]];
// 選單裡函數再依種類分成一列一列；按鈕用短名稱，完整名稱放在提示裡
const FGROUP=[['多項式',[['linear','一次'],['quad','二次'],['cubic','三次']]],['絕對值',[['abs','一個'],['abs2','兩個相加']]],['根號分式',[['sqrt','根號'],['recip','反比例']]],['指數對數',[['exp','指數'],['log','對數']]],['三角函數',[['sin','sin'],['cos','cos'],['tan','tan']]],['其他',[['piece','分段'],['custom','自己輸入']]]];
const VAR={func:'ft',conic:'ct',quad:'qt',poly:'pt',round:'rt',space:'sv'};
const TITLE=Object.fromEntries(CAT.flatMap(c=>c[1]).map(i=>[i[1],i[0]]));
const key=(k,S)=>VAR[k]?k+':'+S[VAR[k]]:k;
function pick(k,f,S) { // 換成同類的另一種，帶入適合的條件
  const was=S[VAR[k]]; S.pos={};S.txt={};delete S.notes; S[VAR[k]]=f;
  if(k==='func'){ const old=S.expr,t=T[f]; if(f==='custom'){try{S.custom=Fig.plain(Fig.simp(Fig.parse(old)));}catch(e){}} setExpr(S);S.d0=S.d1='';
    if(f==='custom'&&S.autoN)S.autoN=0; if(t[4]){['x0','x1','y0','y1','dx','dy'].forEach((q,i)=>S.ax[q]=String(t[4][i]));S.ax.ratio=/sin|cos/.test(f)?'3/2':'1';S.tan.at=t[5];if(/pi/.test(S.ax.dx)){if(S.ax.nums==='none'&&!S.ax.ticks){S.ax.nums='all';S.ax.ticks=true;S.autoN=1;}}else if(S.autoN){S.ax.nums='none';S.ax.ticks=false;S.autoN=0;}} const no=['linear','abs','abs2','piece'],A=no.includes(f),B=no.includes(was); if(A&&!B){Object.assign(S.tan,{pt:false,line:false,proj:false});S.ext=f!=='linear'&&f!=='piece';}else if(B&&!A){Object.assign(S.tan,{pt:true,line:true,proj:true});S.ext=false;}else if(A)S.ext=f!=='linear'&&f!=='piece'; }
  if(k==='conic'){ const R={circle:['0','0','-4.5','4.5','-4.5','4.5'],ellipse:['0','0','-6.5','6.8','-4.5','4.8'],para:['0','0','-2.5','6.5','-4.5','4.5'],hyper:['0','0','-6.5','6.8','-3.5','3.8']}[f]; [S.h,S.k,S.ax.x0,S.ax.x1,S.ax.y0,S.ax.y1]=R; S.dir='h'; S.box=f==='hyper'||f==='para'; S.ctr=f==='circle'; if(f==='circle')S.a='3'; S.pco=f!=='hyper'; if(f==='ellipse'){S.a='5';S.b='3';} if(f==='hyper'){S.a='2';S.b='1';} }
  if(k==='quad'){ Object.assign(S,{para:{a:'5',b:'3',t:'60',par:true,eq:false},rect:{a:'5',b:'3',par:false,eq:false},sq:{a:'4',eq:true,par:false},rhom:{a:'4',t:'60',eq:true,par:false},trap:{a:'6',b:'3',c:'3',off:'',par:true,eq:false},kite:{a:'3',b:'5',t:'90',eq:true,par:false},poly:{a:'2',eq:false,par:false}}[f]); }
  if(k==='poly'){ Object.assign(S,{cube:{a:'3'},tetra:{a:'3'},octa:{a:'3'},box:{a:'3',b:'5',h:'3'},pyr:{n:'4',a:'3',h:'3'},pri:{n:'3',a:'3',h:'4'}}[f],{mids:[],segs:'',sec:'',dih:''}); }
  if(FIG_UI().PICK&&FIG_UI().PICK[k])Object.assign(S,FIG_UI().PICK[k](f));
  if(k==='space')Object.assign(S,f==='pl'?{pts:[],segs:'',plane:'',L:'8',pl:[{e:'x+2y+3z=6',l:true,v:true}],tick:false}:{pts:DEFS().space.pts,segs:'OP',plane:'',L:'5',pl:[],cp:{xy:false,yz:false,zx:false},drop:'',tick:true});
  if(k==='persp')Object.assign(S,{one:{vx:'5',vy:'4',vn:'V'},two:{vx:'-6.5',vy:'4.5',vn:'V_1',ex:'0',ey:'0'},rail:{vx:'0',vy:'4',vn:'V',ax:'-3',bx:'3',gy:'0',num:'10',gap:20,far:true},pole:{vx:'4',vy:'2',vn:'V',ax:'-3',bx:'8',gy:'0',num:'6',gap:28,far:false,ph:'3.5',sd:'l'},floor:{vx:'0',vy:'4',vn:'V',ax:'-4',bx:'4',gy:'0',num:'5',gap:28}}[f]);
  if(k==='round')Object.assign(S,{cyl:{r:'2',h:'4'},cone:{r:'2',h:'4'},frus:{r:'2',r2:'1',h:'3'},ball:{r:'2',d:'1'}}[f]);
}
const num0=s=>{try{return Fig.value(s).v;}catch(e){return NaN;}};
/* ---------- 新增一列時的內容 ---------- */
const nextName=(S,L)=>[...'ABCDEFGHKMNPQRS'].find(c=>!L.some(p=>p.n===c))||'';
const TPL={ 'line.segs':S=>{const l=S.segs[S.segs.length-1];let v=0;try{v=num(l.b||l.a);}catch(e){}return{a:String(+(v+.5).toFixed(2)),ao:true,b:String(+(v+1).toFixed(2)),bo:false};}, 'dist.pts':S=>({n:nextName(S,S.pts),v:'1'}), 'func.more':S=>({e:S.more.length?'-x+1':'x+1',l:true}), 'func.pieces':S=>{const l=S.pieces[S.pieces.length-1];return{e:'1',a:l&&l.b||'3',ao:!(l&&l.bo),b:'',bo:true};}, 'region.ineqs':()=>'x-y<=2', 'circ.pts':S=>({n:nextName(S,S.pts),t:'60'}), 'poly.mids':S=>({n:['M','N','K','L'].find(c=>!S.mids.some(m=>m.n===c))||'',e:S.mids.length?'BC':'AB',t:'1/2'}), 'space.pl':S=>({e:['x+2y+3z=6','x+y=3','z=1'][S.pl.length%3],l:true,v:true}), 'space.pts':S=>({n:['P','Q','R','A','B','C'].find(c=>!S.pts.some(m=>m.n===c))||'',x:'3',y:'1',z:'2'}), 'box.groups':()=>({n:'乙班',d:'48, 55, 60, 62, 66, 70, 78, 80, 85, 88'}) };
const MAX={'func.more':3,'box.groups':4,'region.ineqs':6,'line.segs':6,'space.pl':3};
/* ---------- 右邊的條件 ---------- */
const PANEL={
 line:S=>fs('直接打不等式',`<div class="r"><input class="f w" id="quick" placeholder="-2 < x <= 3，或 |x-1| > 2" autocomplete="off" aria-label="不等式"><button class="p" id="qgo">畫出來</button></div><p class="err" id="qerr"></p>`+note('兩段用「或」隔開，例如 x &lt; -1 或 x &gt;= 2。要看交集，用「且」隔開，例如 x &gt; -2 且 x &lt;= 3。'))
  +(()=>{const J=[...new Set(S.segs.map(g=>g.j||0))],multi=J.length>1,one=(g,i)=>`<div class="r">${inp(`segs.${i}.a`,'s','無')}${tg(`segs.${i}.ao`,g.ao)}${eq(esc(S.ax.lx||'x'))}${tg(`segs.${i}.bo`,g.bo)}${inp(`segs.${i}.b`,'s','無')}${S.segs.length>1?rm('segs.'+i):''}</div>${err(`segs.${i}.a`,`segs.${i}.b`)}`, T=note('空著就是沒有限制，會畫箭頭。&lt; 是空心點，≤ 是實心點，按一下切換。'), M='<div class="r"><button class="p" data-seg="new">再加一個不等式，看交集</button></div>', full=S.segs.length>=12;
    if(!multi)return fs('或是用填的',S.segs.map(one).join('')+T+(full?'':add('segs','再加一段')+M))+fs('畫法',chk('high','解集畫高一點')+chk('drop','端點虛線')+chk('ends','標端點的數字'));
    return fs('或是用填的',J.map((j,k)=>`<div class="r"><b>第 ${k+1} 個不等式</b><button class="p x2" data-seg="-${j}" aria-label="刪掉第 ${k+1} 個不等式" title="刪掉這個不等式">✕</button></div>${S.segs.map((g,i)=>(g.j||0)===j?one(g,i).replace(/<button class="p x2" data-rm.*?<\/button>/,S.segs.filter(q=>(q.j||0)===j).length>1?'$&':''):'').join('')}${full?'':`<div class="r"><button class="p" data-seg="${j}">或，再加一段</button></div>`}`).join('<hr>')+(full||J.length>5?'':'<hr>'+M)+T)
     +fs('交集',chk('meet.shade','塗色')+chk('meet.bold','在數線上畫粗線')+chk('meet.ans','寫出交集')+'<label class="c"><input type="checkbox" id="h-mtea" data-tea="meet msh meetl">交集只印在教師版</label>')+fs('畫法',chk('meet.eqs','每一層寫出式子')+chk('drop','端點虛線')+chk('ends','標端點的數字'));})()+size(),
 dist:S=>fs('數線上的點',S.pts.map((q,i)=>`<div class="r">${mi(`pts.${i}.n`,'s','名稱')}${eq('=')}${inp(`pts.${i}.v`,'','位置')}${S.pts.length>1?rm('pts.'+i):''}</div>${err(`pts.${i}.v`)}`).join('')+add('pts','再加一點')+note('也可以在圖上拖。'))
  +fs('分點',chk('ratio','畫分點')+(S.ratio?`<div class="r">${mi('rp','s','P')}在${inp('ra','s','A')}${inp('rb','s','B')}之間</div><div class="r">比例${inp('m','s')}${eq(':')}${inp('n','s')}</div>${err('ra','m','n')}`:''))
  +fs('標示',row('標距離',inp('spans','w','例如 AB, PB'))+err('spans')+chk('vals','標點的位置'))+size(),
 func:S=>{const t=T[S.ft];return fs(t[0],(S.ft==='custom'?`<div class="r">${eq('y =')}${inp('custom','w','例如 x^2-3x+2')}</div>`+note('次方打 ^，根號打 sqrt( )，絕對值打 | |，對數打 log_2(x)，圓周率打 pi。')
   :S.ft==='piece'?S.pieces.map((q,i)=>`<div class="r">${eq('y =')}${inp(`pieces.${i}.e`,'w','算式')}${S.pieces.length>1?rm('pieces.'+i):''}</div><div class="r">當${inp(`pieces.${i}.a`,'s','無')}${tg(`pieces.${i}.ao`,q.ao)}${eq('x')}${tg(`pieces.${i}.bo`,q.bo)}${inp(`pieces.${i}.b`,'s','無')}</div>${err(`pieces.${i}.e`,`pieces.${i}.a`,`pieces.${i}.b`)}`).join('')+add('pieces','再加一段')
   :`<div class="r">${t[3].map(q=>typeof q==='number'?inp(`c.${S.ft}.${q}`,'s'):eq(q)).join('')}</div>`)+err('expr')+(S.ft==='piece'?'':`<p class="note">工具讀到的是 <span id="echo"></span></p>`)+chk('label','標出函數式')+(S.ft==='piece'?'':row('只畫一段','x 從'+inp('d0','s','頭')+'到'+inp('d1','s','尾'))+err('d0','d1')))
  +fs('其他曲線',S.more.map((q,i)=>`<div class="r">${eq('y =')}${inp(`more.${i}.e`,'w','例如 x+1')}${rm('more.'+i)}</div>${chk(`more.${i}.l`,'標函數式')}${err(`more.${i}.e`)}`).join('')+(S.more.length<3?add('more','再加一條曲線'):''))
  +fs('特別的點和線',(S.more.length?chk('cross','交點'):'')+chk('ext','頂點、極值')+chk('zero','和 x 軸的交點')+(['recip','exp','log','tan'].includes(S.ft)?chk('asy','漸近線'):'')+(S.cross||S.ext||S.zero?chk('mco','寫出坐標'):''))
  +fs('塗色',row('範圍','<select class="f" id="f-sh-on" data-p="sh.on" aria-label="塗色範圍"><option value="none">不塗</option><option value="axis">曲線和 x 軸之間</option><option value="two">第一、第二條曲線之間</option><option value="up">曲線上方</option><option value="down">曲線下方</option></select>')+(S.sh.on!=='none'?row('x 從',inp('sh.a','s','頭')+'到'+inp('sh.b','s','尾'))+err('sh.a','sh.b')+(S.sh.on==='axis'?row('切成長方形','<select class="f" id="f-sh-rs" data-p="sh.rs" aria-label="切成長方形"><option value="">不切</option><option value="lo">下和</option><option value="up">上和</option><option value="l">取左端</option><option value="r">取右端</option><option value="m">取中點</option></select>'+(S.sh.rs?inp('sh.n','s')+'個':''))+err('sh.n'):'')+chk('sh.v','兩側畫虛線並標數字')+note('點圖上的塗色區，可以改成淡色或斜線。'):''))
  +fs('切點和切線',chk('tan.line','切線')+chk('tan.pt','切點')+chk('tan.proj','投影虛線')+(S.tan.line||S.tan.pt||S.tan.proj?row('切點 x =',inp('tan.at','s')+'<span class="note" style="margin:0">也可以在圖上拖</span>')+err('tan.at'):'')+(S.tan.pt?row('切點名稱',mi('tan.P','s')+chk('tan.co','寫出坐標')):'')+(S.tan.line?row('切線名稱',mi('tan.name','w')+chk('tan.eq','寫出方程式')):''))+size();},
 conic:S=>{const c=S.ct;return fs(TITLE['conic:'+c],row(c==='para'?'頂點':'中心','('+inp('h','s')+','+inp('k','s')+')')+(c==='circle'?row('半徑',inp('a','s')):c==='para'?row('焦距 c',inp('p','s')+'<span class="note" style="margin:0">負的就開另一邊</span>'):row(c==='ellipse'?'橫向半長':'a',inp('a','s'))+row(c==='ellipse'?'縱向半長':'b',inp('b','s')))+err('h','k','a','b','p')+(c==='para'||c==='hyper'?row('方向',seg('dir',[['h','左右'],['v','上下']],'方向')):''))
  +fs('標示',chk('label','方程式')+(c!=='para'?chk('ctr','中心'):'')+(c==='circle'?chk('foci','半徑'):chk('foci','焦點')+chk('ver','頂點')+chk('box',{ellipse:'長軸、短軸',para:'準線',hyper:'漸近線'}[c]))+chk('pco','寫出坐標'))+size();},
 region:S=>fs('不等式',S.ineqs.map((q,i)=>`<div class="r">${inp(`ineqs.${i}`,'w','例如 x+2y<=8')}${S.ineqs.length>1?rm('ineqs.'+i):''}</div>${err(`ineqs.${i}`)}`).join('')+(S.ineqs.length<6?add('ineqs','再加一個'):'')+note('有等號畫實線，沒有等號畫虛線。大於等於打 &gt;=，小於等於打 &lt;=。'))+fs('標示',chk('ver','頂點坐標')+chk('label','直線旁邊寫式子')+chk('lat','標出格子點')+(S.lat?note('把解裡面 x、y 都是整數的點畫成黑點。虛線上的點不是解，不會畫。'):'')+note('點圖上的塗色區，可以改斜線方向或淡色。'))+size(),
 tri:S=>fs('三角形',row('已知',seg('mode',[['sss','三邊'],['sas','兩邊夾角'],['asa','兩角夾邊']],'已知條件'))+`<div class="r">${{sss:['a','b','c'],sas:['b','A','c'],asa:['B','a','C']}[S.mode].map(k=>eq(k)+inp(k,'s')+(/[ABC]/.test(k)?'°':'')).join('')}</div>`+err('a','b','c','A','B','C')+note('a 是 BC 邊、b 是 CA 邊、c 是 AB 邊。')+row('頂點名稱',mi('nm.A','s')+mi('nm.B','s')+mi('nm.C','s'))+row('轉一下',rng('rot',-180,180,5,'旋轉')))
  +fs('標示',row('邊上寫',seg('side',[['len','長度'],['let','a b c'],['none','不寫']],'邊的標示'))+(S.side!=='none'?row('標哪幾邊',[['BC','sa'],['CA','sb'],['AB','sc']].map(q=>hid(q[1],[...q[0]].map(k=>nmv(S,k)).join(''))).join('')):'')+row('標角',chk('ang.A','A')+chk('ang.B','B')+chk('ang.C','C'))+(S.ang.A||S.ang.B||S.ang.C?row('角上寫',seg('angt',[['deg','度數'],['th','α β γ'],['none','不寫']],'角的標示')):'')+chk('rt','直角記號')+chk('eq','等長記號')+chk('fill','塗色'))
  +fs('輔助線',[['alt','高'],['med','中線'],['bis','角平分線']].map(q=>row(q[1],[...'ABC'].map(k=>chk(q[0]+'.'+k,'從 <span data-n="nm.'+k+'"></span>')).join(''))).join('')+chk('circ','外接圓')+chk('inc','內切圓')+(S.circ||S.inc?chk('cr','畫半徑'):''))+size(),
 quad:S=>{const q=S.qt;return fs(TITLE['quad:'+q],(q==='poly'?row('幾邊形',inp('n','s')):'')+row(q==='trap'?'下底':q==='kite'?'短邊':'邊長',inp('a','s'))+(['rect','para','trap','kite'].includes(q)?row({rect:'另一邊',para:'鄰邊',trap:'高',kite:'長邊'}[q],inp('b','s')):'')+(q==='trap'?row('上底',inp('c','s'))+row('左邊縮進',inp('off','s','置中')):'')+(['para','rhom','kite'].includes(q)?row(q==='kite'?'頂角':'夾角',inp('t','s')+'°'):'')+err('n','a','b','c','t','off')+row('轉一下',rng('rot',-180,180,5,'旋轉')))
  +fs('標示',chk('nms','頂點名稱')+chk('side','邊長')+chk('ang','角度')+(S.side||S.ang?(()=>{const n=q==='poly'?Math.max(3,Math.min(20,Math.round(num0(S.n))||3)):4,K=[...'ABCDEFGHIJKLMNOPQRST'].slice(0,n);return (S.side?row('標哪幾邊',K.map((k,i)=>hid('s'+k+K[(i+1)%n],nmv(S,k)+nmv(S,K[(i+1)%n]),q==='poly'&&i)).join('')):'')+(S.ang?row('標哪幾個角',K.map(k=>hid('an'+k+' an'+k+'l',nmv(S,k))).join('')):'');})():'')+chk('rt','直角記號')+chk('eq','等長記號')+(q!=='poly'&&q!=='kite'?chk('par','平行記號'):'')+chk('diag','對角線')+(['para','trap','rhom'].includes(q)?chk('hgt','高'):'')+chk('fill','塗色')+note('點圖上的名稱可以改字。'))+size();},
 circ:S=>fs('圓',row('半徑',inp('r','s'))+err('r')+row('圓心名稱',inp('on','s'))+chk('ctr','標圓心')+chk('rad','畫半徑')+chk('fill','塗色'))
  +fs('圓上的點',S.pts.map((q,i)=>`<div class="r">${mi(`pts.${i}.n`,'s','名稱')}在${inp(`pts.${i}.t`,'s')}度${rm('pts.'+i)}</div>${err(`pts.${i}.t`)}`).join('')+add('pts','再加一點')+note('0 度在右邊，逆時針轉。也可以在圖上拖。'))
  +fs('連線和角',row('連線',inp('segs','w','例如 AB, OA'))+err('segs')+row('標角',inp('angs','w','例如 BAC'))+err('angs')+chk('deg','寫出度數')+row('切線',inp('tans','w','切點，例如 A, B'))+err('tans')+(S.tans.trim()?chk('trt','畫半徑和直角')+row('切線交點',inp('tp','s')):''))+size(),
 vec:S=>fs('向量',['u','v'].map((k,i)=>i&&['one','comp'].includes(S.op)?'':`<div class="r">${inp(k+'n','s','名稱')}${eq('= (')}${inp(k+'x','s')}${eq(',')}${inp(k+'y','s')}${eq(')')}</div>${err(k+'x',k+'y')}`).join('')+note('箭頭尖端可以在圖上拖。名稱可以打 a 或 AB。'))
  +fs('要畫什麼','<select class="f" id="f-op" data-p="op" aria-label="要畫什麼" style="width:100%"><option value="one">一個向量</option><option value="two">兩個向量</option><option value="comp">分解成水平、鉛直</option><option value="para">相加：平行四邊形</option><option value="tri">相加：頭尾相接</option><option value="dif">相減</option><option value="proj">正射影</option></select><div style="height:8px"></div>'+chk('axon','畫坐標軸')+(['two','para','dif','proj'].includes(S.op)?chk('th','夾角 θ'):'')+chk('vco','寫出坐標'))+size(),
 solid:()=>fs('底面是正三角形的四面體',row('底邊長',inp('a')+'<button class="p" data-act="reg">變成正四面體</button>')+row('高',inp('h'))+err('a','h')+chk('foot','高和垂足 O')+chk('ra','直角記號')+chk('hl','標 h')+chk('OA','連 OA')+chk('len','標底邊長'))+view()+size(),
 poly:S=>{const p=S.pt;return fs(TITLE['poly:'+p],(p==='pyr'||p==='pri'?row('底面幾邊',inp('n','s')):'')+row({cube:'稜長',tetra:'稜長',octa:'稜長',box:'長 AD',pyr:'底邊長',pri:'底邊長'}[p],inp('a','s'))+(p==='box'?row('寬 AB',inp('b','s')):'')+(['box','pyr','pri'].includes(p)?row('高',inp('h','s')):'')+err('n','a','b','h')+(p==='pyr'||p==='tetra'?chk('hgt','畫高'):'')+chk('len','標長度')+(S.len&&(p==='box'||p==='pri')?row('標哪幾條',(p==='box'?[['len0','AB'],['len1','AD'],['len2','BF']]:[['len0','AB'],['len2',"AA'"]]).map(q=>hid(...q)).join('')):''))
  +fs('稜上的點',S.mids.map((m,i)=>`<div class="r">${mi(`mids.${i}.n`,'s','名稱')}在${inp(`mids.${i}.e`,'s','AB')}的${inp(`mids.${i}.t`,'s')}${rm('mids.'+i)}</div>${err(`mids.${i}.e`,`mids.${i}.t`)}`).join('')+add('mids','加一個點')+(S.mids.length?note('1/2 是中點，1/3 是靠近前一個頂點的三等分點。'):''))
  +fs('連線、截面、兩面角',row('連線',inp('segs','w',{pyr:'例如 PM, AC',octa:'例如 EF, AC',tetra:'例如 AM'}[p]||'例如 AG, BH'))+err('segs')+row('截面過',inp('sec','w',{pyr:'三個點，例如 PAC',octa:'三個點，例如 ACE',tetra:'三個點，例如 AMD'}[p]||'三個點，例如 ACF'))+err('sec')+row('兩面角的稜',inp('dih','s',p==='pyr'?'PA':p==='tetra'?'BC':'AB')+chk('dihv','寫度數'))+err('dih'))+view()+size();},
 round:S=>{const t=S.rt;return fs(TITLE['round:'+t],row(t==='frus'?'下底半徑':'半徑',inp('r','s'))+(t==='frus'?row('上底半徑',inp('r2','s')):'')+(t!=='ball'?row('高',inp('h','s')):'')+err('r','r2','h')+(t==='ball'?chk('eqt','赤道')+chk('rad','半徑')+chk('sec','截圓')+(S.sec?row('離球心',inp('d','s'))+err('d'):''):chk('axis','高')+chk('rad','底面半徑')+(t!=='cyl'?chk('sl','斜高'):'')+chk('ctr','標圓心、頂點'))+chk('lt','寫數字（不寫 r、h）'))+fs('視角',row('上下看',rng('el',4,75,1,'上下看'))+note('也可以在圖上上下拖。'))+size(2.4,12);},
 space:S=>{const A=fs('空間中的點',S.pts.map((q,i)=>`<div class="r">${mi(`pts.${i}.n`,'s','名稱')}(${['x','y','z'].map(k=>inp(`pts.${i}.${k}`,'s3')).join(',')})${rm('pts.'+i)}</div>${err(...['x','y','z'].map(k=>`pts.${i}.${k}`))}`).join('')+add('pts',S.pts.length?'再加一點':'加一個點')),
  B=fs('平面',S.pl.map((q,i)=>`<div class="r">${inp(`pl.${i}.e`,'w','例如 x+2y+3z=6','平面方程式')}${rm('pl.'+i)}</div>${err(`pl.${i}.e`)}${chk(`pl.${i}.l`,'寫出方程式')}${chk(`pl.${i}.v`,'標和軸的交點')}`).join('<hr>')+(S.pl.length<3?add('pl',S.pl.length?'再加一個平面':'加一個平面'):'')+(S.pl.length>1?chk('plx','畫平面的交線'):'')+(S.pl.length?row('作垂線的點',inp('drop','s','P')+chk('dl','寫距離'))+err('drop')+note('從這個點作垂線到第一個平面，垂足是 H。點要先加在「空間中的點」。')+chk('hit','標連線和平面的交點'):'')+row('坐標平面',chk('cp.xy','xy')+chk('cp.yz','yz')+chk('cp.zx','zx'))+(S.pl.length?note('可以只打 x=2 或 x+y=3。前面加 E: 會寫出平面名稱。'):''));
  return (S.sv==='pl'?B+A:A+B)
  +fs('畫法',chk('box','點的投影虛線')+(S.box?chk('full','畫成長方體'):'')+chk('vco','寫出坐標')+chk('tick','刻度')+chk('neg','負的那一側')+row('連線',inp('segs','w','例如 OP, PQ'))+err('segs')+chk('vec','連線畫成向量')+chk('lx','連線延長成直線')+row('過三點塗色',inp('plane','w','例如 PQR'))+err('plane')+row('軸的長度',inp('L','s'))+err('L')+row('箭頭',seg('arrow',ARW(),'箭頭樣式')))+view()+size();},
 bar:()=>fs('資料',row('項目',inp('labs','w'))+err('labs')+row('數值',inp('vals','w'))+err('vals')+note('用逗號隔開，兩邊的個數要一樣。')+row('縱軸每格',inp('dy','s','自動'))+err('dy'))+fs('畫法',chk('val','標數值')+row('長條寬度',rng('bw',.3,1,.05,'長條寬度'))+row('圖的高度',rng('hcm',2,10,.2,'圖的高度')))+size(),
 hist:S=>fs('資料',row('從',inp('a','s')+'開始，每組'+inp('w','s'))+err('a','w')+row('各組次數',inp('vals','w'))+err('vals')+row('縱軸每格',inp('dy','s','自動'))+err('dy'))+fs('畫法',row('畫成',seg('cum',[['','直方圖'],['n','累積次數折線圖'],['p','累積百分比']],'畫成'))+chk('val','標數字')+(S.cum?'':chk('line','次數分配折線'))+row('圖的高度',rng('hcm',2,10,.2,'圖的高度')))+size(),
 scat:()=>fs('資料',note('一行一個點，例如 3, 5。可以從試算表貼上。')+area('data',7)+err('data')+'<button class="p" data-act="fit">範圍配合資料</button>')+fs('畫法',chk('reg','迴歸直線')+chk('eq','寫出方程式')+chk('mean','平均數的點'))+size(),
 box:S=>fs('資料',S.groups.map((g,i)=>`<div class="r">${mi(`groups.${i}.n`,'','名稱')}${S.groups.length>1?rm('groups.'+i):''}</div>${`<textarea class="f ta" id="f-groups-${i}-d" data-p="groups.${i}.d" rows="3" spellcheck="false" aria-label="資料"></textarea>`}${err(`groups.${i}.d`)}`).join('')+(S.groups.length<4?add('groups','再加一組比較'):'')+chk('five','我填的五個數就是最小、Q1、中位、Q3、最大')+note('四分位數用課本的百分位數算法。')+'<button class="p" data-act="fit">範圍配合資料</button>')+fs('畫法',chk('val','標五個數'))+size(4),
 norm:S=>fs('常態曲線',row('平均數 μ',inp('mu','s'))+row('標準差 σ',inp('sig','s'))+err('mu','sig')+row('橫軸寫',seg('lab',[['sym','μ、σ'],['num','數字'],['none','不寫']],'橫軸標示'))+chk('lines','標準差虛線')+chk('pct','68–95–99.7')+chk('yax','縱軸'))+fs('塗色',chk('sh','塗一段')+(S.sh?row('從',inp('a','s','最左')+'到'+inp('b','s','最右'))+err('a','b'):''))+fs('大小',row('圖的高度',rng('hcm',2,9,.2,'圖的高度')))+size(),
 tree:()=>fs('分支',note('一行一個分支，最後面寫機率。前面的 - 有幾個，就是第幾次。')+area('data',9)+err('data')+chk('prod','右邊寫出相乘的機率')+row('上下間距',rng('gap',.7,2,.05,'上下間距')))+size(3,14),
 venn:S=>{const R=S.n===3?[['100','只有 A'],['010','只有 B'],['001','只有 C'],['110','A 和 B'],['101','A 和 C'],['011','B 和 C'],['111','三個都有'],['000','都沒有']]:[['10','只有 A'],['01','只有 B'],['11','兩個都有'],['00','都沒有']];return fs('集合',row('幾個',seg('n',[[2,'2 個'],[3,'3 個']],'幾個集合'))+row('名稱',mi('a','s')+mi('b','s')+(S.n===3?mi('c','s'):''))+chk('U','宇集方框'))+fs('每一區',R.map(q=>`<div class="r"><span class="k">${q[1].replace(/[ABC]/g,c=>'<i data-n="'+c.toLowerCase()+'"></i>')}</span>${mi('v.'+q[0],'','寫什麼')}${chk('on.'+q[0],'塗色')}</div>`).join(''))+size();}
};
/* 坐標軸分頁 */
function axisPanel(k,S){ const L=['line','dist','box'].includes(k), stat=['bar','hist','norm'].includes(k), n=S.ax.nums; return (stat?'':fs('範圍',row(L?'數線':'橫軸 x',inp('ax.x0','s')+'到'+inp('ax.x1','s'))+(L?'':row('縱軸 y',inp('ax.y0','s')+'到'+inp('ax.y1','s')))+err('ax.x0','ax.x1','ax.y0','ax.y1')+(L||k==='free'?'':row('縱軸比例',seg('ax.ratio',[['1','1:1'],['1/2','1:½'],['2','1:2']],'縱軸比例')+inp('ax.ratio','s'))+err('ax.ratio')))
  +fs('間隔',row(L?'每一格':'橫軸每格',seg('ax.dx',[['1','1'],['2','2'],['1/2','½'],['pi/2','π/2']],'間隔')+inp('ax.dx','s'))+(L?'':row('縱軸每格',seg('ax.dy',[['1','1'],['2','2'],['1/2','½'],['pi/2','π/2']],'間隔')+inp('ax.dy','s')))+err('ax.dx','ax.dy')))
  +(k==='norm'?'':fs('要畫哪些',chk('ax.ticks','刻度線')+(L?'':chk('ax.grid','格線'))+row('數字',seg('ax.nums',stat?[['all','標'],['none','不標']]:[['all','每格都標'],['some','只標指定'],['none','不標']],'數字'))+(n==='some'?row(L?'標這些':'橫軸標',inp('ax.nx','w','例如 -1, 3/2, sqrt(5)'))+(L?'':row('縱軸標',inp('ax.ny','w','例如 1, 4')))+err('ax.nx','ax.ny'):'')))
  +fs('箭頭',row('樣式',seg('ax.arrow',ARW(),'箭頭樣式'))+(stat?'':row('方向',seg('ax.both',[['false','只有正向'],['true','兩端都有']],'箭頭方向')))+row('軸的粗細',seg('ax.w',[[1,'細'],[2,'中'],[3,'粗']],'粗細')))
  +fs(L||stat?'名稱':'名稱和原點',row('軸的名稱',mi('ax.lx',L||stat?'':'s')+(L||k==='norm'?'':mi('ax.ly',stat?'':'s')))+row('名稱位置',seg('ax.npos',[['end','箭頭前面'],['side','箭頭旁邊']],'名稱位置'))+(L||stat?'':row('原點',seg('ax.O',[['O','標 O'],['0','標 0'],['none','不標']],'原點'))+row('原點位置',seg('ax.Opos',[['sw','左下'],['se','右下'],['nw','左上'],['ne','右上']],'原點位置')))); }
const hasAx=(k,S)=>!!S.ax&&(k!=='vec'&&k!=='free'||S.axon);
/* ---------- 點到的東西叫什麼 ---------- */
const NAME={axis:'坐標軸',grid:'格線',seg:'解集',drop:'虛線',curve:'曲線',tangent:'切線',proj:'投影虛線',P:'點 P',VO:'高',OA:'底面線段 OA',ra:'直角記號',ends:'分段的端點',c2:'第二條曲線',c3:'第三條曲線',c4:'第四條曲線',asy:'漸近線',sh:'塗色區',shv:'塗色區的邊',axs:'軸',dir:'準線',rad:'半徑',ctr:'圓心',sec:'截面',sece:'截面的邊',dih:'兩面角',diha:'兩面角',hgt:'高',hgr:'直角記號',cc:'外接圓',ic:'內切圓',ccr:'外接圓半徑',icr:'內切圓半徑',eq:'等長記號',par:'平行記號',diag:'對角線',circle:'圓',u:'向量',v:'向量',sum:'相加的向量',dif:'相減的向量',pv:'正射影',ux:'水平分量',uy:'鉛直分量',body:'球',eqt:'赤道',sech:'截圓',base:'底面',baseh:'底面後側',top:'上底',side:'側面',tick:'刻度',pl:'平面',bars:'長條',barl:'長條的框',pol:'折線',brk:'省略記號',pts:'資料點',reg:'迴歸直線',mean:'平均數的點',sgl:'標準差虛線',mul:'平均數虛線',br:'分支',U:'宇集方框',dir2:'直角',
 nx:'橫軸名稱',ny:'縱軸名稱',nz:'z 軸名稱',O:'原點',tl:'切線名稱',cl:'函數名稱',Pl:'切點名稱',h:'高的標籤',len:'邊長',regl:'迴歸直線方程式',radl:'半徑的標籤',dirl:'準線的標籤'};
const QN={le:'引線',pf:'垂線',ht:'連線和平面的交點',qf:'平面',qe:'平面的邊',qx:'平面的交線',qk:'和軸的交點',qm:'平面方程式'};
const S0=k=>['func','conic','region','vec','scat','space'].includes(k);
function name(id,k,isLab){ if(/^note\d/.test(id))return '自己加的文字'; if(k==='space'&&QN[id.slice(0,2)])return isLab&&id[1]==='k'?'交點坐標':/[xyz]{2}$/.test(id)&&id[1]!=='x'?(isLab?'坐標平面的名稱':'坐標平面'):QN[id.slice(0,2)]; if(EXT[k]){const n=EXT[k].name(id,isLab);if(n)return n;} if(k==='solid'&&/^[ABCV]{2}$/.test(id))return '稜 '+id; if(/^t[xy]-?\d/.test(id))return '軸上的數字'; if(id==='lat')return '格子點'; if(k==='line'){if(/^sg\d+l?$/.test(id))return isLab?'不等式的式子':'不等式';if(id==='meet')return '交集';if(id==='msh')return '交集的塗色';if(id==='meetl')return '寫出的交集';} if(k==='func'&&id==='P')return '切點'; if(id==='cl'&&k!=='func')return '方程式'; if(id==='O'&&!S0(k))return '名稱 O'; if(isLab&&id==='P')return '名稱 P'; if(isLab&&/^(alt|med|bis)/.test(id))return '點的名稱'; if(k==='conic'&&/^F\d$/.test(id))return '焦點'; if(k==='conic'&&/^V\d$/.test(id))return '頂點'; if(/^g\dv\d$/.test(id)||/^g\dn$/.test(id))return '文字'; if(id==='eqth')return '赤道'; if(/^[cp]d$/.test(id)||id==='pj')return '輔助虛線'; if(NAME[id]&&!(isLab&&id.length===1&&!['O','U','h'].includes(id)))return NAME[id];
  const m=id.match(/^(n:|g|p:?|d)([A-Z]'?)([A-Z]'?)?$/); if(m)return m[1]==='g'?'連線 '+m[2]+(m[3]||''):isLab||m[1]==='n:'?'名稱 '+m[2]:'點 '+m[2];
  if(/^[A-Z]'?[A-Z]'?$/.test(id))return (['poly'].includes(k)?'稜 ':'邊 ')+id; if(/^an/.test(id))return '角'; if(/^alt/.test(id))return '高'; if(/^med/.test(id))return '中線'; if(/^bis/.test(id))return '角平分線'; if(/^tan/.test(id))return '切線'; if(/^r[01]+$/.test(id))return '這一區'; if(/^o\d/.test(id))return '圓'; if(/^g\d/.test(id))return '盒狀圖'; if(/^bx/.test(id))return '投影虛線'; if(/^l\d$/.test(id))return '直線'; if(/^s\d+$/.test(id))return '距離'; if(/^[XZEV]\d+$/.test(id)||/^v\d+$/.test(id)&&!isLab)return '點'; return isLab?'文字':'線條'; }
/* 同一類的東西：改好一個可以套用到全部 */
function group(id,F,isLab,k){ if(/^note\d/.test(id)){const r=F.L.filter(l=>l.note).map(l=>l.id);return r.length>1?r:[];} if(EXT[k])return EXT[k].group(id,F,isLab); const L=isLab?F.L:F.P, pat=[/^q[fe]\d$/,/^qk\d[xyz]$/,/^qm\d$/,/^q[fe][xyz]{2}$/,/^sg\d+l$/,/^sg\d+$/,/^n:/,/^[A-Z]'?[A-Z]'?$/,/^an[A-Z]+l$/,/^an[A-Z]+$/,/^g[A-Z]/,/^s[A-Za-z]{1,2}$/,/^[A-Z]'?$/,/^r[01]+$/,/^o\d$/,/^v\d+l?$/,/^[XZEV]\d+l$/,/^[XZEV]\d+$/,/^p\d+$/,/^t\d+$/,/^b\d+$/,/^e\d+$/,/^l\d$/,/^bx/,/^p:?[A-Z]/,/^g\dv\d$/].find(r=>r.test(id)); if(!pat)return []; const r=[...new Set(L.map(x=>x.id).filter(x=>pat.test(x)&&!/^t[xy]/.test(x)&&!['P','O','U'].includes(x)||x===id))]; return r.length>1?r:[]; }
/* 跳出的小窗裡，每種東西自己的選項 */
function extra(id,k,S){ if(/^note\d/.test(id))return ''; if(EXT[k]){const n=EXT[k].extra(id,S);if(n)return n;} const L=['line','dist','box'].includes(k), stat=['bar','hist','norm'].includes(k), W=[[1,'細'],[2,'中'],[3,'粗']];
  if(id==='axis'){ if(k==='space')return row('箭頭',seg('arrow',ARW(),'箭頭樣式'))+chk('tick','刻度'); return row('箭頭',seg('ax.arrow',ARW(),'箭頭樣式'))+(stat?'':row('方向',seg('ax.both',[['false','單邊'],['true','兩端']],'箭頭方向')))+row('粗細',seg('ax.w',W,'粗細'))+(k==='norm'?'':chk('ax.ticks','刻度線')+(L?'':chk('ax.grid','格線')))+'<button class="p" data-a="more">更多設定</button>'; }
  if(id==='grid'&&!stat)return row('橫向間隔',seg('ax.dx',[['1','1'],['2','2'],['1/2','½'],['pi/2','π/2']],'間隔'))+row('縱向間隔',seg('ax.dy',[['1','1'],['2','2'],['1/2','½'],['pi/2','π/2']],'間隔'));
  if(/^t[xy]-?\d/.test(id)&&!stat)return row('數字',seg('ax.nums',[['all','每格'],['some','指定'],['none','不標']],'數字'));
  if(id==='O'&&S.ax&&k!=='vec')return row('原點',seg('ax.O',[['O','標 O'],['0','標 0'],['none','不標']],'原點'))+row('位置',seg('ax.Opos',[['sw','左下'],['se','右下'],['nw','左上'],['ne','右上']],'原點位置'));
  if((id==='nx'||id==='ny')&&S.ax)return row('位置',seg('ax.npos',[['end','箭頭前面'],['side','箭頭旁邊']],'名稱位置'));
  if(k==='func'){ if(id==='curve')return chk('label','標出函數名稱')+chk('ext','頂點、極值'); if(id==='tangent'||id==='tl')return chk('tan.eq','寫出方程式'); if(id==='P'||id==='Pl')return chk('tan.co','寫出坐標')+chk('tan.proj','投影虛線'); if(/^[XZEV]\d/.test(id))return chk('mco','寫出坐標'); }
  if(k==='conic'&&id==='curve')return chk('label','寫出方程式')+(S.ct!=='circle'?chk('foci','焦點'):'');
  if(k==='line'&&(S.segs.some(g=>(g.j||0)!==(S.segs[0].j||0))))return /^sg/.test(id)?chk('meet.eqs','每一層寫出式子'):/^m/.test(id)?chk('meet.shade','塗色')+chk('meet.bold','粗線')+chk('meet.ans','寫出交集'):id==='drop'?chk('drop','端點虛線'):'';
  if(k==='line'&&(id==='seg'||id==='drop'))return chk('high','畫高一點')+chk('drop','端點虛線')+chk('ends','標端點的數字');
  if(k==='solid'&&id==='VO')return chk('hl','標 h')+chk('ra','直角記號'); if(k==='tri'&&/^s[abc]$/.test(id))return row('邊上寫',seg('side',[['len','長度'],['let','a b c'],['none','不寫']],'邊的標示'));
  if(k==='circ'&&/^an/.test(id))return chk('deg','寫出度數'); if((id==='bars'||id==='barl')&&k!=='box')return chk('val','標數值'); if(id==='reg'||id==='regl')return chk('eq','寫出方程式'); return ''; }
/* ---------- 在圖上拖點 ---------- */
const snap=(v,g)=>Math.round(v/g)*g;
const DRAG={
 func:(S,h,p,F)=>{const ax=S.ax,pi=/pi|π/.test(ax.dx),g=pi?Math.PI/12:num(ax.dx)/2,lo=num(ax.x0),hi=num(ax.x1),v=Math.max(Math.ceil(lo/g-1e-9)*g,Math.min(Math.floor(hi/g+1e-9)*g,snap(p[0],g)));const old=S.tan.at;S.tan.at=Fig.nice(v,pi);delete S.txt.Pl;const e=Fig.build('func',S).errs['tan.at'];if(e&&!/切線/.test(e))S.tan.at=old;},
 line:(S,h,p)=>{const ax=S.ax,g=num(ax.dx)/2,v=Math.max(num(ax.x0),Math.min(num(ax.x1),snap(p[0],g))),q=S.segs[+h.slice(1)],k=h[0],o=q[k==='a'?'b':'a'];let ok=1;if(o.trim())try{const w=num(o);ok=k==='a'?v<w:v>w;}catch(x){}if(ok)q[k]=Fig.nice(v);},
 dist:(S,h,p)=>{const ax=S.ax,g=num(ax.dx)/2;S.pts[+h.slice(1)].v=Fig.nice(Math.max(num(ax.x0),Math.min(num(ax.x1),snap(p[0],g))));},
 circ:(S,h,p)=>{S.pts[+h.slice(1)].t=String((snap(Math.atan2(p[1],p[0])*180/Math.PI,5)+360)%360);},
 vec:(S,h,p)=>{const q=[snap(p[0],.5),snap(p[1],.5)];if(!q[0]&&!q[1])return;S[h+'x']=Fig.nice(q[0]);S[h+'y']=Fig.nice(q[1]);} };
const HINT={func:'拖切點可以沿著曲線移動。',line:'拖兩個端點可以改範圍。',dist:'拖紅點可以改位置。',circ:'拖圓上的點可以換位置。',vec:'拖箭頭尖端可以改向量。',solid:'在空白處拖曳可以轉視角。',poly:'在空白處拖曳可以轉視角。',space:'在空白處拖曳可以轉視角。',round:'在空白處上下拖可以改視角。'};
const ACT={ view:(S,k)=>{const d={...DEFS()[k],...(FigUI.PICK&&FigUI.PICK[k]||(()=>0))(S[VAR[k]])};S.el=d.el??20;S.az=d.az??115;}, reg:S=>{try{S.h=Fig.nice(num(S.a)*Math.sqrt(2/3));}catch(e){}},
 fit:(S,k)=>{const f=(lo,hi)=>{const w=Math.max(hi-lo,1e-9),d=[1,2,5,10].map(m=>m*10**Math.floor(Math.log10(w/6))).find(d=>w/d<=9)||w/6,r=v=>String(+v.toPrecision(8));return[r(Math.floor(lo/d)*d-d*.5),r(Math.ceil(hi/d)*d+d*.9),r(d)];}; const N=s=>String(s).split(/[,，、\s]+/).filter(Boolean).map(t=>{try{return num(t);}catch(e){return NaN;}}).filter(v=>!isNaN(v));
  if(k==='box'){const v=S.groups.flatMap(g=>N(g.d));if(v.length)[S.ax.x0,S.ax.x1,S.ax.dx]=f(Math.min(...v),Math.max(...v));}
  else{const P=S.data.split(/\n|;|；/).map(N).filter(p=>p.length===2);if(!P.length)return;const X=P.map(p=>p[0]),Y=P.map(p=>p[1]);[S.ax.x0,S.ax.x1,S.ax.dx]=f(Math.min(...X),Math.max(...X));[S.ax.y0,S.ax.y1,S.ax.dy]=f(Math.min(...Y),Math.max(...Y));const r=(num(S.ax.x1)-num(S.ax.x0))/(num(S.ax.y1)-num(S.ax.y0))*.75;S.ax.ratio=String(+r.toPrecision(3));S.ax.ratioFit=1;} } };
return {MORE,TPL,MAX,H:{row,seg,chk,inp,mi,err,eq,note,fs,rng,esc,add,rm,size,tg,mx,ARW},EXT,T,setExpr,DEFS,CAT,VAR,TITLE,key,pick,TPL,MAX,PANEL,axisPanel,hasAx,name,group,extra,DRAG,HINT,ACT,row,seg,chk,esc,mx,FGROUP};
})();
