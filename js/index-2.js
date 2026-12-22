/* Hero sinematik: navigasi gelap, mockup rekam medis dengan odontogram ASLI Dentiva (geometri & kode warna
   dari Tooth.jsx / OdontogramData.js), SOAP yang terketik, kemiringan mengikuti kursor, angka naik. */
(function(){
  "use strict";
  var hx=document.getElementById("beranda");
  if(!hx) return;
  var nav=document.getElementById("nav");
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

  function navState(){ nav.classList.toggle("on-dark", hx.getBoundingClientRect().bottom>nav.offsetHeight+24); }
  addEventListener("scroll",navState,{passive:true}); navState();

  // ── geometri & warna gigi (sama dengan demo odontogram & aplikasi) ──
  var REND={ amf:{fill:"#9CA3AF"}, cof:{fill:"#DBEAFE",pat:1}, car:{fill:"#FEE2E2",st:"#EF4444",sw:6},
             mis:{wf:"#FEE2E2",x:1}, fmc:{wf:"#9CA3AF"} };
  var NAMA={ amf:"Tambalan amalgam", cof:"Tambalan komposit", car:"Karies", mis:"Hilang (dicabut)", fmc:"Mahkota logam" };
  var SL={M:"Mesial",D:"Distal",B:"Bukal",L:"Lingual",O:"Oklusal",MO:"Mesio-oklusal",DO:"Disto-oklusal"};
  function q(n){return Math.floor(n/10)}
  function ttype(n){var u=n%10;if(u<=3)return "incisor";if(u<=5)return "premolar";return "molar"}
  function isUpper(n){var Q=q(n);return Q===1||Q===2}
  function mesR(n){var Q=q(n);return Q===1||Q===4}
  function surfs(n){
    var mr=mesR(n),up=isUpper(n),L=mr?"D":"M",R=mr?"M":"D",T=up?"B":"L",B=up?"L":"B",ty=ttype(n);
    if(ty==="incisor")return[[T,"0,0 100,0 50,50"],[R,"100,0 100,100 50,50"],[B,"100,100 0,100 50,50"],[L,"0,100 0,0 50,50"]];
    var s=[[T,"0,0 100,0 72,28 28,28"],[R,"100,0 100,100 72,72 72,28"],[B,"100,100 0,100 28,72 72,72"],[L,"0,100 0,0 28,28 28,72"]];
    if(ty==="premolar")s.push(["O","28,28 72,28 72,72 28,72"]);
    else{var LO=mr?"DO":"MO",RO=mr?"MO":"DO";s.push([LO,"28,28 50,28 50,72 28,72"]);s.push([RO,"50,28 72,28 72,72 50,72"])}
    return s;
  }
  var state={}, el={};
  function svg(n){
    var c=state[n]||{s:{}},w=c.w?REND[c.w]:null,h;
    if(w&&w.x) return '<rect x="0" y="0" width="100" height="100" rx="2" fill="'+w.wf+'" stroke="#6B7280" stroke-width="3"/><line x1="14" y1="14" x2="86" y2="86" stroke="#DC2626" stroke-width="9" stroke-linecap="round"/><line x1="86" y1="14" x2="14" y2="86" stroke="#DC2626" stroke-width="9" stroke-linecap="round"/>';
    h='<rect x="0" y="0" width="100" height="100" rx="2" fill="'+(w&&w.wf||"#fff")+'"/>';
    surfs(n).forEach(function(sd){
      var r=c.s[sd[0]]?REND[c.s[sd[0]]]:null;
      h+='<polygon points="'+sd[1]+'" fill="'+((r&&r.fill)||(w&&w.wf)||"#fff")+'" stroke="'+((r&&r.st)||"#6B7280")+'" stroke-width="'+((r&&r.sw)||3)+'" stroke-linejoin="round"/>';
      if(r&&r.pat) h+='<polygon points="'+sd[1]+'" fill="url(#dvDiag)"/>';
    });
    return h+'<rect x="0" y="0" width="100" height="100" rx="2" fill="url(#dvGloss)"/>';
  }
  function draw(n,pulse){
    el[n].s.innerHTML=svg(n);
    if(pulse&&!reduce){ el[n].w.classList.remove("hit"); void el[n].w.offsetWidth; el[n].w.classList.add("hit"); }
  }
  function row(box,list,up){
    list.forEach(function(n,i){
      var w=document.createElement("div"); w.className="ht"+(i===8?" mid":"");
      var s=document.createElementNS("http://www.w3.org/2000/svg","svg"); s.setAttribute("viewBox","-3 -3 106 106");
      var b=document.createElement("b"); b.textContent=n;
      if(up){ w.appendChild(b); w.appendChild(s); } else { w.appendChild(s); w.appendChild(b); }
      box.appendChild(w); el[n]={w:w,s:s}; draw(n);
    });
  }
  row(document.getElementById("hxUp"),[18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28],true);
  row(document.getElementById("hxLo"),[48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38],false);

  var st=document.getElementById("hxSt"), cnt=document.getElementById("hxCnt"), finds=document.getElementById("hxFinds"),
      icd=document.getElementById("hxIcd"), total=document.getElementById("hxTotal"),
      soap=[].slice.call(hx.querySelectorAll(".hx-soap p")), chips=[].slice.call(hx.querySelectorAll(".hx-chip")), found=[];
  var SW={amf:"#9CA3AF",cof:"#93C5FD",car:"#FCA5A5",mis:"#FECACA",fmc:"#9CA3AF"};
  function listFinds(){
    cnt.textContent=found.length+" temuan";
    finds.innerHTML=found.slice(-3).reverse().map(function(f,i){
      return '<li'+(i===0?' class="new"':'')+'><i style="background:'+SW[f.c]+'"></i><b>'+f.n+'</b><span>'+NAMA[f.c]+(f.k?' · '+SL[f.k]:'')+'</span></li>';
    }).join("");
  }
  function code(n,k,c){
    if(!state[n]) state[n]={s:{}};
    if(k) state[n].s[k]=c; else state[n].w=c;
    var ex=found.filter(function(f){return f.n===n&&f.k===k})[0];
    if(ex) ex.c=c; else found.push({n:n,k:k,c:c});
    if(ex){ found.splice(found.indexOf(ex),1); found.push(ex); }
    draw(n,true); listFinds();
  }
  function type(p){
    var t=p.dataset.t;
    if(reduce){ p.textContent=t; return; }
    var i=0; p.classList.add("typing");
    (function f(){ i+=2; p.textContent=t.slice(0,i); if(i<t.length) p._tm=setTimeout(f,22); else p.classList.remove("typing"); })();
  }
  function chip(i){ chips[i].classList.add("on"); }
  function rupiah(v){ return "Rp "+Math.round(v).toLocaleString("id-ID"); }
  function countTo(el,to,ms,fmt){
    if(reduce){ el.innerHTML=fmt(to); return; }
    var t0=performance.now(); (function f(t){ var p=Math.min(1,(t-t0)/ms), e=1-Math.pow(1-p,3); el.innerHTML=fmt(to*e); if(p<1) requestAnimationFrame(f); })(t0);
  }
  function reset(){
    state={}; found=[]; Object.keys(el).forEach(function(n){ draw(+n); }); listFinds();
    soap.forEach(function(p){ clearTimeout(p._tm); p.textContent=""; p.classList.remove("typing"); });
    chips.forEach(function(c){ c.classList.remove("on"); }); icd.classList.remove("on");
    st.textContent="Pemeriksaan"; st.classList.remove("done"); total.textContent="Rp 0";
  }
  var STEPS=[
    reset,
    function(){ code(18,null,"mis"); },
    function(){ code(16,"DO","amf"); },
    function(){ code(26,null,"fmc"); },
    function(){ code(46,"MO","cof"); },
    function(){ code(36,"MO","car"); },
    function(){ type(soap[0]); },
    function(){ type(soap[1]); },
    function(){ type(soap[2]); icd.classList.add("on"); st.textContent="Diagnosis"; },
    function(){ type(soap[3]); },
    null,
    function(){ code(36,"MO","cof"); st.textContent="Selesai"; st.classList.add("done"); chip(0); },
    function(){ countTo(total,450000,900,rupiah); chip(2); },
    function(){ chip(3); },
    function(){ chip(1); },
    null,null,null,null
  ];
  if(reduce){ STEPS.forEach(function(f,i){ if(f&&i) f(); }); }
  else{
    var i=0, timer=null, vis=false;
    function tick(){ var f=STEPS[i]; f&&f(); i=(i+1)%STEPS.length; timer=setTimeout(tick,i===1?600:(i>=7&&i<=11?1500:1000)); }
    function run(on){ if(on&&!timer) tick(); if(!on&&timer){ clearTimeout(timer); timer=null; } }
    new IntersectionObserver(function(es){ vis=es[0].isIntersecting; run(vis&&!document.hidden); },{threshold:.2}).observe(hx);
    document.addEventListener("visibilitychange",function(){ run(vis&&!document.hidden); });
  }

  // ── kemiringan mengikuti kursor + sorotan ──
  var app=document.getElementById("hxApp"), spot=hx.querySelector(".hx-spot");
  if(!reduce && matchMedia("(pointer: fine)").matches){
    var raf=0;
    hx.addEventListener("pointermove",function(e){
      if(raf) return; raf=requestAnimationFrame(function(){ raf=0;
        var b=hx.getBoundingClientRect(), px=(e.clientX-b.left)/b.width, py=(e.clientY-b.top)/b.height;
        app.style.setProperty("--ry",((px-.5)*12-5).toFixed(2)+"deg"); app.style.setProperty("--rx",((.5-py)*8+3).toFixed(2)+"deg");
        spot.style.setProperty("--sx",(px*100).toFixed(1)+"%"); spot.style.setProperty("--sy",(py*100).toFixed(1)+"%");
      });
    });
    hx.addEventListener("pointerleave",function(){ app.style.removeProperty("--ry"); app.style.removeProperty("--rx"); });
  }

  // ── angka fakta ──
  var stats=[].slice.call(document.querySelectorAll("#hxStats b[data-to]"));
  new IntersectionObserver(function(es,o){ if(!es[0].isIntersecting) return; o.disconnect();
    stats.forEach(function(b){ var to=+b.dataset.to, suf=b.dataset.suf;
      countTo(b,to,1400,function(v){ return Math.round(v)+(suf?"<sup>"+suf+"</sup>":""); });
    });
  },{threshold:.4}).observe(document.getElementById("hxStats"));
})();
