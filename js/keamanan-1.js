(function(){
  "use strict";
  var nav=document.getElementById("nav"), hero=document.querySelector(".sx-hero");
  function st(){ nav.classList.toggle("on-dark", hero.getBoundingClientRect().bottom>nav.offsetHeight+24); }
  addEventListener("scroll",st,{passive:true}); st();
  var cards=[].slice.call(document.querySelectorAll(".sx-card"));
  if(!("IntersectionObserver" in window)){ cards.forEach(function(c){c.classList.add("in")}); return; }
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }); },{threshold:.15});
  cards.forEach(function(c){ io.observe(c); });
})();
