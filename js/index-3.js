/* Satu hari di klinik: langkah aktif mengikuti posisi gulir, panel & jam ikut berganti. */
(function(){
  "use strict";
  var steps=[].slice.call(document.querySelectorAll(".day-step"));
  if(!steps.length) return;
  var panels=[].slice.call(document.querySelectorAll(".day-screen .dp")), clock=document.getElementById("dayClock"), bar=document.getElementById("dayBar");
  var cur=-1;
  function set(i){
    if(i===cur) return; cur=i;
    steps.forEach(function(s,k){ s.classList.toggle("on",k===i); });
    panels.forEach(function(p){ p.classList.toggle("on",+p.dataset.s===i); });
    clock.textContent=steps[i].dataset.t;
    bar.style.setProperty("--p",((i+1)/steps.length).toFixed(4));
  }
  set(0);
  // Langkah aktif = yang titik tengahnya paling dekat dengan tengah layar (tidak melompat saat gulir cepat)
  var raf=0, stage=document.querySelector(".day-stage"), narrow=matchMedia("(max-width:960px)");
  function pick(){ raf=0;
    // Layar sempit: panel menempel di atas, jadi titik acuan = tengah area di bawah panel
    var top=0;
    if(narrow.matches){ var sb=stage.getBoundingClientRect(); if(sb.top<innerHeight/2) top=sb.bottom; }
    var mid=(top+innerHeight)/2, best=0, bd=Infinity;
    steps.forEach(function(s,k){ var r=s.getBoundingClientRect(), d=Math.abs(r.top+r.height/2-mid); if(d<bd){ bd=d; best=k; } });
    set(best);
  }
  function req(){ if(!raf) raf=requestAnimationFrame(pick); }
  addEventListener("scroll",req,{passive:true}); addEventListener("resize",req); pick();
})();
