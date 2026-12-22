(function(){
  "use strict";
  /* ============ RILIS ============
     Saat merilis versi baru: unggah installer ke Storage server Dentiva (bucket "downloads", api.dentiva.id)
     dengan nama asli hasil build, lalu ganti VERSION di bawah. */
  var VERSION = "1.12.0";
  var BASE = "https://api.dentiva.id/storage/v1/object/public/downloads/";
  var FILES = {
    windows: "Dentiva_" + VERSION + "_x64-setup.exe",
    mac: "Dentiva_" + VERSION + "_universal.dmg"
  };
  var NAMES = { windows: "Windows", mac: "macOS" };

  function $(s,c){return (c||document).querySelector(s)}
  function $$(s,c){return [].slice.call((c||document).querySelectorAll(s))}
  function url(os){return BASE + FILES[os] + "?download=" + encodeURIComponent(FILES[os])}

  var ua = navigator.userAgent || "";
  var os = /Mac/i.test(ua) && !/iPhone|iPad/i.test(ua) ? "mac" : (/Windows/i.test(ua) ? "windows" : null);
  var other = os === "mac" ? "windows" : "mac";

  $$("[data-version]").forEach(function(el){el.textContent = VERSION});
  $$("[data-dl]").forEach(function(a){a.href = url(a.getAttribute("data-dl"))});

  if (os) {
    $("#dlPrimary").href = url(os);
    $("#dlPrimaryLabel").textContent = "Unduh untuk " + NAMES[os];
    $("#dlSecondary").href = url(other);
    $("#dlSecondaryLabel").textContent = "Unduh untuk " + NAMES[other];
    $("#dlCta").href = url(os);
    var card = $('.plat[data-os="' + os + '"]');
    card.classList.add("mine");
    var tag = document.createElement("span");
    tag.className = "tag"; tag.textContent = "Direkomendasikan untuk perangkat Anda";
    card.prepend(tag);
    if (os === "mac") card.parentNode.prepend(card);
  }

  // Ukuran & tanggal berkas dibaca langsung dari server unduhan
  Object.keys(FILES).forEach(function(k){
    fetch(BASE + FILES[k], {method:"HEAD"}).then(function(r){
      if (!r.ok) return;
      var size = +r.headers.get("content-length");
      var mod = r.headers.get("last-modified");
      var parts = ["Versi " + VERSION];
      if (size) parts.push((size/1048576).toFixed(1).replace(".", ",") + " MB");
      if (mod) parts.push(new Date(mod).toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"}));
      $('[data-info="' + k + '"]').textContent = parts.join(" · ");
      if (k === os) $("#dlMeta").textContent = parts.slice(0,2).join(" · ") + " · " + (os === "mac" ? "macOS 11 ke atas" : "Windows 10 & 11");
    }).catch(function(){});
  });

  /* nav */
  var nav=$("#nav"),prog=$("#progress");
  function onScroll(){var y=scrollY,h=document.documentElement.scrollHeight-innerHeight;nav.classList.toggle("scrolled",y>10);prog.style.transform="scaleX("+(h>0?y/h:0)+")"}
  addEventListener("scroll",onScroll,{passive:true});onScroll();
  var mb=$("#menuBtn"),nl=$("#navlinks");
  mb.addEventListener("click",function(){var o=nl.classList.toggle("open");mb.setAttribute("aria-expanded",o)});
  nl.addEventListener("click",function(e){if(e.target.tagName==="A"){nl.classList.remove("open");mb.setAttribute("aria-expanded","false")}});

  /* reveal */
  if ("IntersectionObserver" in window) {
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12,rootMargin:"0px 0px -40px 0px"});
    $$(".reveal").forEach(function(el){io.observe(el)});
  } else { $$(".reveal").forEach(function(el){el.classList.add("in")}); }

  /* FAQ */
  $$(".qa button").forEach(function(b){b.addEventListener("click",function(){b.setAttribute("aria-expanded",b.getAttribute("aria-expanded")==="true"?"false":"true")})});

  $("#yr").textContent=new Date().getFullYear();
})();
