/*! 數學圖形工具 math-figure
 * mathedu.tw @math.epi 提供　© 2026 math.epi　版權所有
 * 使用規則：可內嵌到任何網頁程式使用，但必須標示來源「mathedu.tw @math.epi 提供」（工具畫面右上方會固定顯示，請勿移除）；
 * 不得營利或商業使用，不得複製後當作自己的作品。程式碼裡標有「© math.epi」的註解請保留。
 * 第三方：KaTeX（MIT）執行時由 CDN 載入，授權聲明見 THIRD-PARTY.md。
 */
/* 數學式編輯器（mathedu.tw @math.epi 提供）：第一次用到才載入。
   MathField.open(欄位, 目前的 LaTeX, 寫回去的函式) —— 編輯器對著一個看不見的替身欄位寫，畫面重畫時不會互相干擾。 */
const MathField=(()=>{
  const CDN='https://cdn.jsdelivr.net/', ED=window.__ME_URL||CDN+'gh/math-epi/math-editor@1/math-editor.js', MJ=CDN+'npm/mathjax@4.1.3/tex-svg-nofont.js', STIX=CDN+'npm/@mathjax/mathjax-stix2-font@4.1.3';
  let px=null, box=null, cur=null, ready=null, seq=0, y0=null;
  // 編輯器會為了露出欄位把整頁往上捲，關掉後要回到原處；替身留在畫面下緣也會把頁面撐長，所以一起移開
  const rest=()=>{ if(window.MathEditor&&MathEditor.isOpen()||y0===null)return; const y=y0; y0=null; if(px){px.style.left=px.style.top='0';px.style.width=px.style.height='1px';} if(Math.abs(scrollY-y)>1)scrollTo({top:y,behavior:'instant'}); };
  const js=(u,async)=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.async=!!async;s.onload=ok;s.onerror=()=>{s.remove();no(Error(u));};document.head.append(s);});
  const load=()=>ready||(ready=(async()=>{
    window.MathEditorConfig={launcher:false,hostName:'圖形工具',docWord:'圖上',fieldWord:'欄位',where:'圖形工具裡',isField:el=>el===px,
      onInsert:()=>{const c=cur,v=px.value.replace(/\s*\n\s*/g,' ').trim();cur=null;MathEditor.close();if(c)c.fn(v);},
      onToggle:on=>{if(!on)setTimeout(()=>{rest();if(!MathEditor.isOpen()&&cur&&!cur.wait){const f=cur.back;cur=null;const e=f&&document.getElementById(f);if(e&&(!document.activeElement||document.activeElement===document.body||document.activeElement===px))e.focus({preventScroll:true});}},0);}};
    px=document.createElement('input');px.type='text';px.id='mathProxy';px.tabIndex=-1;px.setAttribute('aria-hidden','true');box=document.createElement('div');box.append(px);document.body.append(box);
    // 編輯器裡的預覽用 MathJax，設定和編輯器的試用頁相同
    if(!window.MathJax){window.MathJax={loader:{load:['[tex]/enclose','[tex]/mathtools'],paths:{'mathjax-stix2':STIX}},tex:{inlineMath:[['\\(','\\)']],displayMath:[['\\[','\\]']],processEnvironments:true,packages:{'[+]':['enclose','mathtools']},
      macros:{vv:['\\overset{\\mmlToken{mo}[stretchy="true"]{⇀}}{#1}',1],npar:'\\mathrel{\\mkern.5mu/\\mkern-7.68mu\\raise.052em{\\mmlToken{mi}[mathvariant="normal" mathsize="80%"]{⟍}}\\mkern-7.68mu/\\mkern.5mu}'}},output:{font:'mathjax-stix2',fontPath:STIX},svg:{fontCache:'none'},options:{enableMenu:false},startup:{typeset:false}};
      js(MJ,true).then(()=>window.__mjReady&&window.__mjReady()).catch(()=>{});}
    await js(ED); if(!window.MathEditor)throw Error('MathEditor');
  })().catch(e=>{ready=null;if(box)box.remove();px=box=null;throw e;}));
  const close=()=>{seq++;cur=null;if(window.MathEditor&&MathEditor.isOpen())MathEditor.close();};
  async function open(el,tex,fn){ const r=el.getBoundingClientRect(),n=++seq; await load(); if(n!==seq)return;
    cur={fn,back:el.id,wait:true}; if(MathEditor.isOpen())MathEditor.close();else y0=scrollY;
    // 寬畫面整頁不捲（左右兩欄各自捲），替身放在固定的框裡，編輯器就不會去推整頁
    const fix=innerWidth>1120; box.style.cssText=fix?'position:fixed;left:0;top:0;width:0;height:0':'';
    Object.assign(px.style,{left:r.left+(fix?0:scrollX)+'px',top:r.top+(fix?0:scrollY)+'px',width:r.width+'px',height:r.height+'px'}); px.value=tex;
    MathEditor.editRange(px,0,tex.length,tex?'正在修改這一格，按「插入並關閉」就會換到圖上。':'輸入好後按「插入並關閉」，就會放到圖上。'); cur.wait=false; }
  // 焦點在編輯器裡時，圖形工具自己的快速鍵（復原、方向鍵微調）不要動
  const busy=()=>!!(document.activeElement&&document.activeElement.closest('.mm,.mk-ov,.mm-menu'));
  return {open,close,busy};
})();
