(function(){
  "use strict";
  // Ganti dengan nomor WhatsApp resmi Dentiva (format 62...)
  var WA_NUMBER = "6280000000000";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s,c){return (c||document).querySelector(s)}
  function $$(s,c){return [].slice.call((c||document).querySelectorAll(s))}

  /* ================= ODONTOGRAM (disederhanakan dari Tooth.jsx + OdontogramData.js) ================= */
  var CODES = {
    amf:{n:"Tambalan amalgam",t:"s",w:"#9CA3AF",sw:"■"},
    cof:{n:"Tambalan komposit",t:"s",w:"#93C5FD",sw:"//"},
    fis:{n:"Sealant pit & fisur",t:"s",w:"#6EE7B7",sw:"S"},
    car:{n:"Karies",t:"s",w:"#FCA5A5",sw:"□"},
    nvt:{n:"Gigi non-vital",t:"s",w:"#4B5563",sw:"●"},
    rct:{n:"Perawatan saluran akar",t:"s",w:"#A78BFA",sw:"⊕"},
    "cof-rct":{n:"Komposit + saluran akar",t:"s",w:"#93C5FD",sw:"●"},
    cfr:{n:"Fraktur",t:"s",w:"#FDBA74",sw:"F"},
    ano:{n:"Anomali",t:"s",w:"#FCD34D",sw:"△"},
    sou:{n:"Sehat",t:"w",w:"#D1FAE5",sw:"✓"},
    mis:{n:"Hilang (dicabut)",t:"w",w:"#FECACA",sw:"✕"},
    une:{n:"Belum erupsi",t:"w",w:"#C7D2FE",sw:"U"},
    rrx:{n:"Sisa akar",t:"w",w:"#FED7AA",sw:"⎾"},
    poc:{n:"Mahkota porselen",t:"w",w:"#F3F4F6",sw:"P"},
    fmc:{n:"Mahkota logam",t:"w",w:"#9CA3AF",sw:"M"},
    "fmc-rct":{n:"Mahkota logam + saluran akar",t:"w",w:"#9CA3AF",sw:"●"},
    "ipx-poc":{n:"Implan + mahkota porselen",t:"w",w:"#DBEAFE",sw:"⬡"}
  };
  var REND = {
    amf:{fill:"#9CA3AF"}, cof:{fill:"#DBEAFE",pat:1}, fis:{fill:"#6EE7B7"},
    car:{fill:"#FEE2E2",st:"#EF4444",sw:5}, nvt:{fill:"#4B5563"}, rct:{fill:"#C4B5FD"},
    "cof-rct":{fill:"#DBEAFE",pat:1,dot:1}, ano:{fill:"#FCD34D"}, cfr:{fill:"#FDBA74"},
    sou:{wf:"#D1FAE5",txt:"✓",tc:"#059669",ts:30}, une:{wf:"#E0E7FF",txt:"U",tc:"#4338CA",ts:30},
    mis:{wf:"#FEE2E2",x:1}, rrx:{wf:"#FFEDD5",txt:"⎾",tc:"#9A3412",ts:38},
    fmc:{wf:"#9CA3AF"}, "fmc-rct":{wf:"#9CA3AF",dot:1}, poc:{wf:"#F9FAFB",wb:"#9CA3AF",wsw:8},
    "ipx-poc":{wf:"#DBEAFE",txt:"⬡",tc:"#1D4ED8",ts:32}
  };
  var SLABEL = {M:"Mesial",D:"Distal",B:"Bukal/Labial",L:"Lingual/Palatal",O:"Oklusal",MO:"Mesio-oklusal",DO:"Disto-oklusal"};
  function q(n){return Math.floor(n/10)}
  function ttype(n){var u=n%10,Q=q(n);if(u<=3)return "incisor";if(u<=5)return Q>=5?"molar":"premolar";return "molar"}
  function isUpper(n){var Q=q(n);return Q===1||Q===2||Q===5||Q===6}
  function isPrim(n){return q(n)>=5}
  function mesR(n){var Q=q(n);return Q===1||Q===4||Q===5||Q===8}
  function surfs(n){
    var mr=mesR(n),up=isUpper(n),L=mr?"D":"M",R=mr?"M":"D",T=up?"B":"L",B=up?"L":"B",ty=ttype(n);
    if(ty==="incisor")return[[T,"0,0 100,0 50,50"],[R,"100,0 100,100 50,50"],[B,"100,100 0,100 50,50"],[L,"0,100 0,0 50,50"]];
    var s=[[T,"0,0 100,0 72,28 28,28"],[R,"100,0 100,100 72,72 72,28"],[B,"100,100 0,100 28,72 72,72"],[L,"0,100 0,0 28,28 28,72"]];
    if(ty==="premolar")s.push(["O","28,28 72,28 72,72 28,72"]);
    else{var LO=mr?"DO":"MO",RO=mr?"MO":"DO";s.push([LO,"28,28 50,28 50,72 28,72"]);s.push([RO,"50,28 72,28 72,72 50,72"])}
    return s;
  }
  function centroid(pts){var p=pts.split(" ").map(function(a){return a.split(",").map(Number)}),x=0,y=0;p.forEach(function(v){x+=v[0];y+=v[1]});return[x/p.length,y/p.length]}

  var state={}, sel=null, selSurf=null, els={};
  var SEED=[[18,null,"mis"],[16,"MO","car"],[14,"O","fis"],[24,"O","amf"],[26,"DO","cof"],[21,"M","cfr"],[36,"MO","cof-rct"],[36,"DO","cof-rct"],[46,null,"fmc-rct"],[45,"O","car"],[38,null,"une"],[48,null,"rrx"],[11,"B","cof"]];

  function toothSVG(n){
    var c=state[n]||{s:{}},w=c.w?REND[c.w]:null,pr=isPrim(n),rx=pr?8:2,stroke="#6B7280",h="";
    if(w&&w.x){
      h='<rect x="0" y="0" width="100" height="100" rx="'+rx+'" fill="'+w.wf+'" stroke="'+stroke+'" stroke-width="3"/>'+
        '<line x1="14" y1="14" x2="86" y2="86" stroke="#DC2626" stroke-width="8" stroke-linecap="round"/><line x1="86" y1="14" x2="14" y2="86" stroke="#DC2626" stroke-width="8" stroke-linecap="round"/>'+
        '<rect x="0" y="0" width="100" height="100" rx="'+rx+'" class="sf" data-k="" fill="transparent" tabindex="0" role="button" aria-label="Gigi '+n+', hilang"/>';
    }else{
      h='<rect x="0" y="0" width="100" height="100" rx="'+rx+'" fill="'+(w&&w.wf||"#fff")+'" stroke="'+(w&&w.wb||"none")+'" stroke-width="'+(w&&w.wsw||0)+'"/>';
      surfs(n).forEach(function(sd){
        var k=sd[0],code=c.s[k],r=code?REND[code]:null;
        var fill=(r&&r.fill)||(w&&w.wf)||"#fff",st=(r&&r.st)||(w&&w.wb)||stroke,sw=(r&&r.sw)||(w&&w.wsw)||2.5;
        h+='<polygon class="sf" data-k="'+k+'" points="'+sd[1]+'" fill="'+fill+'" stroke="'+st+'" stroke-width="'+sw+'" stroke-linejoin="round" tabindex="0" role="button" aria-label="Gigi '+n+' permukaan '+SLABEL[k]+(code?", "+CODES[code].n:"")+'"><title>'+SLABEL[k]+' ('+k+')</title></polygon>';
        if(r&&r.pat)h+='<polygon points="'+sd[1]+'" fill="url(#dvDiag)" pointer-events="none"/>';
        if(r&&r.dot){var cc=centroid(sd[1]);h+='<circle cx="'+cc[0]+'" cy="'+cc[1]+'" r="4.5" fill="#111827" pointer-events="none"/>'}
      });
      h+='<rect x="0" y="0" width="100" height="100" rx="'+rx+'" fill="url(#dvGloss)" pointer-events="none"/>';
      if(w&&w.txt)h+='<text x="50" y="53" text-anchor="middle" dominant-baseline="middle" font-size="'+w.ts+'" font-weight="800" fill="'+w.tc+'" pointer-events="none">'+w.txt+'</text>';
      if(w&&w.dot&&!w.txt)h+='<circle cx="50" cy="50" r="7" fill="#111827" pointer-events="none"/>';
      if(pr)h+='<circle cx="90" cy="10" r="4" fill="#818CF8" opacity=".6" pointer-events="none"/>';
    }
    return h;
  }
  function render(n){ els[n].svg.innerHTML=toothSVG(n); }

  var odo=$("#odo"),idx=0;
  $$(".row",odo).forEach(function(row){
    var list=row.dataset.row.split(",").map(Number),half=list.length/2;
    list.forEach(function(n,i){
      if(i===half){var m=document.createElement("span");m.className="mid";row.appendChild(m)}
      var tw=document.createElement("div");tw.className="tw"+(isPrim(n)?" p":"");tw.dataset.n=n;tw.style.setProperty("--i",isPrim(n)?i:idx++);
      var num=document.createElement("button");num.type="button";num.className="tnum";num.textContent=n;num.setAttribute("aria-label","Pilih seluruh gigi "+n);
      var svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","-3 -3 106 106");svg.setAttribute("class","tsvg");
      if(isUpper(n)){tw.appendChild(num);tw.appendChild(svg)}else{tw.appendChild(svg);tw.appendChild(num)}
      row.appendChild(tw);els[n]={tw:tw,svg:svg,num:num};render(n);
    });
  });

  // --- findings list ---
  var findsEl=$("#finds"),countEl=$("#findCount");
  function findings(){
    var out=[];
    Object.keys(state).map(Number).sort(function(a,b){return a-b}).forEach(function(n){
      var c=state[n];
      if(c.w)out.push({n:n,code:c.w,k:null});
      Object.keys(c.s).forEach(function(k){out.push({n:n,code:c.s[k],k:k})});
    });
    return out;
  }
  function renderFinds(){
    var f=findings();countEl.textContent=f.length+" temuan";
    if(!f.length){findsEl.innerHTML='<li class="empty">Belum ada temuan. Klik gigi untuk memberi kode.</li>';return}
    findsEl.innerHTML=f.map(function(x){
      var cd=CODES[x.code];
      return '<li><button type="button" data-n="'+x.n+'"><span class="n" style="background:'+cd.w+'33">'+x.n+'</span><span class="t">'+cd.n+'<small>'+x.code.toUpperCase()+(x.k?" · "+SLABEL[x.k]+" ("+x.k+")":" · seluruh gigi")+'</small></span></button></li>';
    }).join("");
  }
  findsEl.addEventListener("click",function(e){var b=e.target.closest("button[data-n]");if(!b)return;var n=+b.dataset.n;flash(n);els[n].tw.scrollIntoView({block:"nearest",inline:"center",behavior:reduce?"auto":"smooth"})});
  function flash(n){var t=els[n].tw;t.classList.remove("flash");void t.offsetWidth;t.classList.add("flash")}

  function apply(n,k,code){
    var c=state[n]||{w:null,s:{}};
    if(CODES[code].t==="s"){ if(!k)return; c={w:null,s:Object.assign({},c.s)}; c.s[k]=code; }
    else c={w:code,s:{}};
    state[n]=c;render(n);renderFinds();flash(n);
  }
  function clearTooth(n,k){
    var c=state[n];if(!c)return;
    if(k&&c.s[k]){delete c.s[k]}else{c.w=null;c.s={}}
    if(!c.w&&!Object.keys(c.s).length)delete state[n];
    render(n);renderFinds();
  }

  // --- popup ---
  var pop=$("#pop"),card=$(".odo-main");
  var SURF_LIST=["car","amf","cof","fis","rct","cof-rct","nvt","cfr","ano"],WHOLE_LIST=["sou","mis","une","rrx","poc","fmc","fmc-rct","ipx-poc"];
  function chip(code,cur,dis){
    var c=CODES[code];
    return '<button type="button" class="chip" data-code="'+code+'" aria-pressed="'+(cur===code)+'"'+(dis?" disabled":"")+' title="'+c.n+'"><span class="sw" style="background:'+c.w+'">'+c.sw+'</span>'+code+'</button>';
  }
  function openPop(n,k,anchor){
    if(sel&&els[sel])els[sel].tw.classList.remove("sel");
    sel=n;selSurf=k||null;els[n].tw.classList.add("sel");
    var c=state[n]||{w:null,s:{}},curS=k?c.s[k]:null,type={incisor:"Insisif/kaninus",premolar:"Premolar",molar:"Molar"}[ttype(n)]+(isPrim(n)?" · gigi susu":"");
    pop.innerHTML='<div class="pop-h"><div><b id="popTitle">'+n+'</b>'+(k?SLABEL[k]+" ("+k+")":"Seluruh gigi")+'<small>'+type+'</small></div><button type="button" class="pop-x" aria-label="Tutup"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
      '<div class="pop-b"><h5>Kondisi permukaan</h5>'+(k?"":'<p class="pop-note">Klik salah satu permukaan gigi untuk kode ini.</p>')+'<div class="chips">'+SURF_LIST.map(function(x){return chip(x,curS,!k)}).join("")+'</div>'+
      '<h5>Kondisi seluruh gigi</h5><div class="chips">'+WHOLE_LIST.map(function(x){return chip(x,c.w,false)}).join("")+'</div></div>'+
      ((curS||c.w)?'<div class="pop-f"><button type="button" class="pop-clear">Hapus kondisi '+(k&&curS?k:"gigi "+n)+'</button></div>':"");
    pop.hidden=false;
    // position
    var cr=card.getBoundingClientRect(),ar=anchor.getBoundingClientRect(),pw=pop.offsetWidth,ph=pop.offsetHeight;
    var left=ar.left-cr.left+ar.width/2-pw/2,top=ar.bottom-cr.top+10;
    if(top+ph>cr.height+60&&ar.top-cr.top-ph-10>0)top=ar.top-cr.top-ph-10;
    left=Math.max(8,Math.min(left,cr.width-pw-8));
    pop.style.left=left+"px";pop.style.top=top+"px";
    var first=$(".chip:not(:disabled)",pop);if(first&&anchor.tagName==="BUTTON")first.focus();
  }
  function closePop(){pop.hidden=true;if(sel&&els[sel]){els[sel].tw.classList.remove("sel");}sel=null;selSurf=null}
  pop.addEventListener("click",function(e){
    if(e.target.closest(".pop-x")){var n0=sel;closePop();if(n0)els[n0].num.focus();return}
    var ch=e.target.closest(".chip");if(ch&&!ch.disabled){var n=sel,k=selSurf;apply(n,k,ch.dataset.code);closePop();return}
    if(e.target.closest(".pop-clear")){clearTooth(sel,selSurf);closePop();}
  });
  odo.addEventListener("click",function(e){
    var num=e.target.closest(".tnum");
    if(num){var n=+num.closest(".tw").dataset.n;if(sel===n&&!selSurf&&!pop.hidden){closePop();return}openPop(n,null,num);return}
    var sf=e.target.closest(".sf");
    if(sf){e.stopPropagation();var n2=+sf.closest(".tw").dataset.n,k=sf.getAttribute("data-k")||null;openPop(n2,k,sf)}
  });
  odo.addEventListener("keydown",function(e){
    if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("sf")){e.preventDefault();e.target.dispatchEvent(new MouseEvent("click",{bubbles:true}))}
  });
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!pop.hidden){var n=sel;closePop();if(n)els[n].num.focus()}});
  document.addEventListener("pointerdown",function(e){if(!pop.hidden&&!pop.contains(e.target)&&!e.target.closest(".tw"))closePop()});
  $("#primToggle").addEventListener("change",function(e){odo.classList.toggle("show-prim",e.target.checked);closePop()});
  $("#odoReset").addEventListener("click",function(){closePop();Object.keys(state).forEach(function(n){delete state[n];render(+n)});renderFinds()});

  function seedAll(){SEED.forEach(function(s){apply(s[0],s[1],s[2])})}
  renderFinds();
  if(reduce){seedAll()}
  else{
    var started=false;
    var ioOdo=new IntersectionObserver(function(es){
      if(!es[0].isIntersecting||started)return;started=true;ioOdo.disconnect();
      setTimeout(function(){
        $("#scan").classList.add("go");
        SEED.forEach(function(s,i){setTimeout(function(){apply(s[0],s[1],s[2])},250+i*120)});
      },1500);
    },{threshold:.25});
    ioOdo.observe(odo);
  }

  /* ================= NAV ================= */
  var nav=$("#nav"),prog=$("#progress");
  function onScroll(){var y=scrollY,h=document.documentElement.scrollHeight-innerHeight;nav.classList.toggle("scrolled",y>10);prog.style.transform="scaleX("+(h>0?y/h:0)+")"}
  addEventListener("scroll",onScroll,{passive:true});onScroll();
  var mb=$("#menuBtn"),nl=$("#navlinks");
  mb.addEventListener("click",function(){var o=nl.classList.toggle("open");mb.setAttribute("aria-expanded",o)});
  nl.addEventListener("click",function(e){if(e.target.tagName==="A"){nl.classList.remove("open");mb.setAttribute("aria-expanded","false")}});

  /* ================= REVEAL ================= */
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.15,rootMargin:"0px 0px -40px 0px"});
  $$(".reveal,#steps").forEach(function(el){io.observe(el)});
  $$("#steps li").forEach(function(li,i){li.style.setProperty("--d",i)});

  /* ================= SATUSEHAT ================= */
  var ssFlow=$("#ssFlow"),ssDone=false;
  new IntersectionObserver(function(es){
    if(!es[0].isIntersecting||ssDone)return;ssDone=true;
    ssFlow.classList.add("run");
    var b=$$(".st-badge",ssFlow);
    b.forEach(function(x,i){
      setTimeout(function(){x.textContent="Mengirim…";x.className="st-badge sending"},reduce?0:500+i*900);
      setTimeout(function(){x.textContent="Terkirim ✓";x.className="st-badge done"},reduce?0:1300+i*900);
    });
    setTimeout(function(){ssFlow.classList.remove("run")},reduce?0:1300+b.length*900+400);
  },{threshold:.4}).observe(ssFlow);

  /* ================= FEATURE TABS ================= */
  var tabs=$$(".tab"),panels=$$(".panel"),tabsEl=$("#tabs"),
      titles=["rekam-medis","jadwal-dokter","whatsapp","pembayaran","hpp-stok","laporan"],cur=0,timer=null,visible=false;
  function animatePanel(p){
    $$(".mbar i",p).forEach(function(m){m.style.width="0";setTimeout(function(){m.style.width=m.dataset.w+"%"},500)});
    $$(".hb .track i",p).forEach(function(b,i){b.style.width="0";setTimeout(function(){b.style.width=b.dataset.w+"%"},450+i*90)});
    var t=$("#total",p);
    if(t){var target=550000,start=null;if(reduce){t.textContent="Rp550.000";return}t.textContent="Rp0";
      setTimeout(function(){requestAnimationFrame(function step(ts){if(!start)start=ts;var k=Math.min((ts-start)/1100,1),v=Math.round(target*(1-Math.pow(1-k,3))/1000)*1000;t.textContent="Rp"+v.toLocaleString("id-ID");if(k<1)requestAnimationFrame(step)})},700)}
  }
  function show(i,user){
    cur=i;
    tabs.forEach(function(t,k){t.setAttribute("aria-selected",k===i?"true":"false");t.tabIndex=k===i?0:-1});
    panels.forEach(function(p,k){if(k===i){p.classList.remove("active");void p.offsetWidth;p.classList.add("active");animatePanel(p)}else p.classList.remove("active")});
    $("#winTitle").textContent="dentiva / "+titles[i];
    var bar=$(".bar i",tabs[i]);bar.style.animation="none";void bar.offsetWidth;bar.style.animation="";
    if(user&&innerWidth<1060)tabs[i].scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"});
    schedule();
  }
  function schedule(){clearTimeout(timer);if(reduce||!visible||tabsEl.classList.contains("paused"))return;timer=setTimeout(function(){show((cur+1)%tabs.length)},8000)}
  tabs.forEach(function(t,i){
    t.addEventListener("click",function(){show(i,true)});
    t.addEventListener("keydown",function(e){var j=null;if(e.key==="ArrowDown"||e.key==="ArrowRight")j=(i+1)%tabs.length;if(e.key==="ArrowUp"||e.key==="ArrowLeft")j=(i-1+tabs.length)%tabs.length;if(j!==null){e.preventDefault();show(j,true);tabs[j].focus()}});
  });
  var showEl=$(".show");
  showEl.addEventListener("mouseenter",function(){tabsEl.classList.add("paused");clearTimeout(timer)});
  showEl.addEventListener("mouseleave",function(){tabsEl.classList.remove("paused");schedule()});
  new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(visible){if(!showEl.dataset.s){showEl.dataset.s=1;show(0)}else schedule()}else clearTimeout(timer)},{threshold:.3}).observe(showEl);
  if(reduce)tabsEl.classList.add("paused");

  /* ================= SIGNATURE ================= */
  var cv=$("#sig"),ctx=cv.getContext("2d"),drawing=false,drawn=false,last=null;
  function sizeCanvas(){var r=cv.getBoundingClientRect(),d=devicePixelRatio||1;cv.width=r.width*d;cv.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);ctx.lineWidth=2.2;ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=getComputedStyle(document.body).color;drawn=false;$("#sigHint").style.opacity=1}
  sizeCanvas();addEventListener("resize",function(){clearTimeout(sizeCanvas.t);sizeCanvas.t=setTimeout(sizeCanvas,200)});
  function pt(e){var r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
  cv.addEventListener("pointerdown",function(e){drawing=true;last=pt(e);cv.setPointerCapture(e.pointerId);$("#sigHint").style.opacity=0;$("#sigMsg").textContent=""});
  cv.addEventListener("pointermove",function(e){if(!drawing)return;var p=pt(e);ctx.beginPath();ctx.moveTo(last[0],last[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();last=p;drawn=true});
  ["pointerup","pointercancel","pointerleave"].forEach(function(ev){cv.addEventListener(ev,function(){drawing=false})});
  $("#sigClear").addEventListener("click",function(){ctx.clearRect(0,0,cv.width,cv.height);drawn=false;$("#sigHint").style.opacity=1;$("#sigMsg").textContent=""});
  $("#sigSave").addEventListener("click",function(){var m=$("#sigMsg");if(!drawn){m.style.color="var(--bad)";m.textContent="Tanda tangani dulu area di atas.";return}m.style.color="var(--ok)";m.textContent="Tersimpan sebagai PDF ✓"});

  /* ================= QUEUE TV ================= */
  var tvN=12,tvVis=false,rooms=["Ruang 1 · drg. Nadia","Ruang 2 · drg. Bima"],tvEl=$("#tv");
  function pad(x){return("0"+x).slice(-2)}
  function clock(){var d=new Date();$("#tvClock").textContent=pad(d.getHours())+"."+pad(d.getMinutes())}
  clock();setInterval(clock,30000);
  new IntersectionObserver(function(es){tvVis=es[0].isIntersecting},{threshold:.3}).observe(tvEl);
  setInterval(function(){
    if(!tvVis||reduce)return;tvN++;
    var num=$("#tvNum");num.textContent="A-"+("00"+tvN).slice(-3);num.classList.remove("flip");void num.offsetWidth;num.classList.add("flip");
    $("#tvRoom").textContent=rooms[tvN%2];
    $("#tvList").innerHTML=[1,2,3].map(function(i){return"<div>A-"+("00"+(tvN+i)).slice(-3)+"</div>"}).join("");
  },4500);

  /* ================= SEGMENTED CONTROLS ================= */
  function seg(el,onChange){
    var btns=$$("button",el),th=$(".thumb",el);
    function move(b){th.style.left=b.offsetLeft+"px";th.style.width=b.offsetWidth+"px"}
    btns.forEach(function(b,i){b.addEventListener("click",function(){btns.forEach(function(x){x.setAttribute("aria-selected",x===b?"true":"false")});move(b);onChange(i,b)});
      b.addEventListener("keydown",function(e){var j=null;if(e.key==="ArrowRight")j=(i+1)%btns.length;if(e.key==="ArrowLeft")j=(i-1+btns.length)%btns.length;if(j!==null){e.preventDefault();btns[j].click();btns[j].focus()}})});
    requestAnimationFrame(function(){move($('[aria-selected="true"]',el))});
    addEventListener("resize",function(){move($('[aria-selected="true"]',el))});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){move($('[aria-selected="true"]',el))});
  }
  var IC={
    doc:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    tooth:'<path d="M8 3c-3 0-4.5 2-4.5 5 0 3.5 1.5 6 2.2 9 .6 2.6 1.4 4 2.3 4s1.4-2 2-4.5c.4-1.4 1-2 2-2s1.6.6 2 2c.6 2.5 1.1 4.5 2 4.5s1.7-1.4 2.3-4c.7-3 2.2-5.5 2.2-9 0-3-1.5-5-4.5-5-2 0-2.5 1-4 1S10 3 8 3Z"/>',
    cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    pay:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9h10M7 13h6M15 16h2"/>',
    tv:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3Z"/>',
    team:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.3-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 5.5a3 3 0 0 1 0 5.8M18.5 14.8c1.6.9 2.6 2.6 3 5.2"/>',
    img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    pill:'<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>',
    wa:'<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12Z"/>',
    box:'<path d="M4 7l8-4 8 4v10l-8 4-8-4V7Z"/><path d="M4 7l8 4 8-4M12 11v10"/>',
    send:'<path d="M4 12h12M12 6l6 6-6 6"/><path d="M20 4v16"/>',
    cloud:'<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    palette:'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="11" cy="7" r="1"/><circle cx="16" cy="8" r="1"/>'
  };
  function svg(k){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">'+IC[k]+'</svg>'}
  var ROLES=[
    [["tooth","Odontogram & SOAP","Isi kondisi gigi, diagnosis ICD-10, dan tindakan ICD-9-CM."],["pill","E-resep & surat","Resep elektronik berkode KFA, surat rujukan, dan informed consent."],["img","Foto & radiologi","Lihat riwayat foto klinis dan rontgen pasien."],["cal","Jadwal & dasbor dokter","Pasien hari ini, riwayat kunjungan, dan profil praktik."]],
    [["user","Pendaftaran pasien","Pasien baru atau pasien lama dengan pencarian cepat."],["cal","Jadwal kunjungan","Pilih slot dokter tanpa risiko jadwal ganda."],["tv","Antrean","Panggil pasien dan tampilkan nomor di layar ruang tunggu."],["pay","Pembayaran","Terima pembayaran dan cetak kwitansi thermal."]],
    [["chart","Laporan & keuangan","Pendapatan, profitabilitas per tindakan, dan biaya operasional."],["team","Pengguna & peran","Kelola akun staf, izin akses, dan nonaktifkan akun."],["shield","Audit log","Pantau setiap aktivitas penting di klinik."],["box","Master data","Tarif tindakan, bahan, stok opname, dan pengaturan klinik."]]
  ];
  var roleList=$("#roleList");
  function showRole(i){roleList.innerHTML=ROLES[i].map(function(r,j){return'<li style="--i:'+j+'"><span class="ic">'+svg(r[0])+'</span><div><b>'+r[1]+'</b><span>'+r[2]+'</span></div></li>'}).join("")}
  showRole(0);seg($("#seg"),function(i){showRole(i)});

  var MODS=[
    ["user","Data pasien","Identitas, riwayat medis, alergi, dan alamat wilayah Indonesia."],
    ["tooth","Odontogram","Standar FDI, kode per permukaan, gigi susu, dan bridge."],
    ["doc","SOAP & ICD","127 kode ICD-10 gigi dan kode tindakan ICD-9-CM."],
    ["pill","E-resep KFA","Resep elektronik dengan kode Kamus Farmasi & Alkes, siap cetak PDF."],
    ["pen","Informed consent","Tanda tangan digital pasien, tersimpan sebagai PDF."],
    ["send","Surat rujukan","Buat dan cetak surat rujukan langsung dari rekam medis."],
    ["img","Foto & radiologi","Unggah foto klinis dan rontgen, atur kecerahan dan kontras."],
    ["cal","Jadwal dokter","Kapasitas harian, interval otomatis, anti jadwal ganda."],
    ["tv","Layar antrean","Tampilan ruang tunggu untuk Smart TV, diperbarui langsung."],
    ["wa","WhatsApp","Pengingat H-1 hari, H-1 jam, dan edukasi pasca tindakan."],
    ["pay","Kasir","Diskon, pembayaran sebagian, asuransi, kwitansi thermal 80 mm."],
    ["box","HPP & stok","BOM per tindakan, stok masuk, kartu stok, opname, FEFO."],
    ["chart","Laporan","Keuangan, profitabilitas per tindakan, dan biaya operasional."],
    ["search","Pencarian global","Temukan pasien dari halaman mana pun."],
    ["cloud","Mode offline","Draf rekam medis aman saat internet putus."],
    ["palette","Tema tampilan","Mode terang, gelap, dan beberapa pilihan palet warna."]
  ];
  $("#mods").innerHTML=MODS.map(function(m,i){return'<article class="mod reveal" style="--d:'+(i%4)+'">'+svg(m[0])+'<h3>'+m[1]+'</h3><p>'+m[2]+'</p></article>'}).join("");
  $$("#mods .reveal").forEach(function(el){io.observe(el)});

  /* ================= PRICING ================= */
  seg($("#billSeg"),function(i){
    var y=i===1;
    $$("[data-daftar]").forEach(function(a){a.href="https://app.dentiva.id/daftar?paket="+a.dataset.daftar+"&siklus="+(y?"yearly":"monthly")});
    $$(".price").forEach(function(p){var b=$("b",p);b.textContent="Rp"+(y?b.dataset.y:b.dataset.m);b.classList.remove("swap");void b.offsetWidth;b.classList.add("swap");$(".per",p).textContent=y?"/tahun":"/bulan"});
  });
  $$("[data-plan]").forEach(function(a){a.addEventListener("click",function(){$("#paketSel").value=a.dataset.plan})});


  /* ================= KALKULATOR HPP ================= */
  var PRESETS=[
    {tarif:450000,over:40000,m:[["Resin komposit",42000],["Bonding agent",9500],["Etsa asam",3000],["Anestesi lokal",12000]]},
    {tarif:350000,over:35000,m:[["Pasta profilaksis",6000],["Tip scaler (penyusutan)",8000],["Obat kumur",2500]]},
    {tarif:300000,over:30000,m:[["Anestesi lokal",12000],["Kasa steril",3000],["Jarum suntik",2500]]}
  ];
  var matsEl=$("#mats"),cT=$("#cTarif"),cO=$("#cOver");
  function rp(n){return(n<0?"−Rp":"Rp")+Math.abs(Math.round(n)).toLocaleString("id-ID")}
  function num(v){return +String(v).replace(/[^\d]/g,"")||0}
  function fmt(inp){var v=num(inp.value);inp.value=v?v.toLocaleString("id-ID"):""}
  function matRow(name,cost){
    var d=document.createElement("div");d.className="mat";
    d.innerHTML='<input class="name" aria-label="Nama bahan" placeholder="Nama bahan"><span class="money"><span>Rp</span><input class="cost" inputmode="numeric" aria-label="Biaya bahan"></span><button type="button" class="rm" aria-label="Hapus bahan"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    $(".name",d).value=name||"";var c=$(".cost",d);c.value=cost?cost.toLocaleString("id-ID"):"";
    matsEl.appendChild(d);return d;
  }
  function calc(){
    var t=num(cT.value),o=num(cO.value),b=0;
    $$(".cost",matsEl).forEach(function(i){b+=num(i.value)});
    var hpp=b+o,laba=t-hpp,m=t?laba/t*100:0;
    var L=$("#cLaba");L.textContent=rp(laba);L.classList.toggle("neg",laba<0);
    $("#cBahan").textContent=rp(b);$("#cHpp").textContent=rp(hpp);
    $("#cMargin").textContent=(t?m.toFixed(1).replace(".",","):"0")+"%";
    $("#cBulan").textContent=rp(laba*20);
    var tot=Math.max(t,hpp)||1;
    $("#sb1").style.width=(b/tot*100)+"%";$("#sb2").style.width=(o/tot*100)+"%";$("#sb3").style.width=(Math.max(laba,0)/tot*100)+"%";
  }
  function loadPreset(i){
    var p=PRESETS[i];matsEl.innerHTML="";p.m.forEach(function(m){matRow(m[0],m[1])});
    cT.value=p.tarif.toLocaleString("id-ID");cO.value=p.over.toLocaleString("id-ID");calc();
  }
  $$("#presets button").forEach(function(b){b.addEventListener("click",function(){$$("#presets button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});loadPreset(+b.dataset.p)})});
  $("#addMat").addEventListener("click",function(){var r=matRow("",0);$(".name",r).focus();calc()});
  matsEl.addEventListener("click",function(e){var b=e.target.closest(".rm");if(b){b.parentNode.remove();calc()}});
  $(".calc").addEventListener("input",function(e){if(e.target.matches(".cost,#cTarif,#cOver")){var pos=e.target.value.length;fmt(e.target)}calc()});
  loadPreset(0);

  /* Tautan lama (#kebijakan-privasi, #syarat-ketentuan) dialihkan ke halaman legal tersendiri */
  var LEGAL={"kebijakan-privasi":"/privacy-policy","syarat-ketentuan":"/terms-of-service"};
  function route(){var to=LEGAL[location.hash.slice(1)];if(to)location.replace(to)}
  addEventListener("hashchange",route);route();
  $$('[data-wa]').forEach(function(a){a.href="https://wa.me/"+WA_NUMBER;a.target="_blank";a.rel="noopener"});

  /* ================= FAQ ================= */
  $$(".qa button").forEach(function(b){b.addEventListener("click",function(){b.setAttribute("aria-expanded",b.getAttribute("aria-expanded")==="true"?"false":"true")})});

  $("#yr").textContent=new Date().getFullYear();

  /* ================= FORM ================= */
  $("#demoForm").addEventListener("submit",function(e){
    e.preventDefault();
    var f=e.target,msg=$("#formMsg");
    if(!f.nama.value.trim()||!f.klinik.value.trim()){msg.textContent="Isi nama lengkap dan nama klinik terlebih dahulu.";(f.nama.value.trim()?f.klinik:f.nama).focus();return}
    var text="Halo Dentiva, saya "+f.nama.value.trim()+" dari "+f.klinik.value.trim()+". Paket yang diminati: "+f.paket.value+". Saya ingin menjadwalkan demo.";
    msg.textContent="Membuka WhatsApp…";
    window.open("https://wa.me/"+WA_NUMBER+"?text="+encodeURIComponent(text),"_blank","noopener");
  });
})();
