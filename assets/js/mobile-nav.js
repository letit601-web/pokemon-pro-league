(function(){
 var icons={clubs:"🏟️",counsel:"🧑‍🏫",season:"📅",history:"📜",goat:"🏆",records:"📊",legends:"⭐",allstar:"🌟",chistory:"🏛️",analysis:"🔍",moves:"📖"};
 var short={clubs:"구단",season:"시즌",records:"기록실",analysis:"분석"};
 var $=function(q,r){return (r||document).querySelector(q)},$$=function(q,r){return Array.prototype.slice.call((r||document).querySelectorAll(q))};
 $$(".tab").forEach(function(b){var t=b.textContent.replace(/^🏆\s*/,"").trim();b.dataset.label=t;b.innerHTML='<span class="ti">'+(icons[b.dataset.tab]||"•")+'</span><span>'+t+'</span>'});
 var bar=$("#appbar"),main=["clubs","season","records","analysis"];
 main.forEach(function(k){var b=document.createElement("button");b.dataset.go=k;b.innerHTML='<span class="ti">'+icons[k]+'</span><span>'+short[k]+'</span>';bar.appendChild(b)});
 var more=document.createElement("button");more.dataset.more="1";more.innerHTML='<span class="ti">☰</span><span>더보기</span>';bar.appendChild(more);
 function active(){var a=$(".tab.active");return a?a.dataset.tab:"clubs"}
 function sync(){var k=active(),hit=false;$$("#appbar [data-go]").forEach(function(b){var on=b.dataset.go===k;b.classList.toggle("on",on);if(on)hit=true});
  more.classList.toggle("on",!hit);var lab=more.lastChild;lab.textContent=hit?"더보기":($(".tab.active")||{dataset:{}}).dataset.label||"더보기";
  more.firstChild.textContent=hit?"☰":(icons[k]||"☰")}
 function closeSheet(){document.body.classList.remove("sheet-open")}
 bar.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.dataset.more){document.body.classList.toggle("sheet-open");return}
  var t=$('.tab[data-tab="'+b.dataset.go+'"]');if(t)t.click()});
 $("#sheetBack").addEventListener("click",closeSheet);
 $(".tabs").addEventListener("click",function(e){if(e.target.closest(".tab")){closeSheet();window.scrollTo(0,0);setTimeout(sync,30);try{history.replaceState(null,"","#"+e.target.closest(".tab").dataset.tab)}catch(x){}}});
 bar.addEventListener("click",function(e){if(e.target.closest("[data-go]")){window.scrollTo(0,0);setTimeout(sync,30)}});
 new MutationObserver(sync).observe($(".tabs"),{subtree:true,attributes:true,attributeFilter:["class"]});
 var h=(location.hash||"").slice(1),bt=h&&$('.tab[data-tab="'+h+'"]');if(bt)bt.click();sync();
 var tb=$$(".top button");if(tb[0]){tb[0].setAttribute("aria-label","내보내기");tb[0].textContent="💾"}if(tb[1]){tb[1].setAttribute("aria-label","가져오기");tb[1].textContent="📂"}
 var toast=$("#appToast"),tt;window.appToast=function(m){toast.textContent=m;toast.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove("on")},2600)};
 if(window.__noPersist)setTimeout(function(){window.appToast("이 환경에서는 자동 저장이 안 돼요. 💾 내보내기로 백업하세요")},1200);
 // iPhone: 세이브 내보내기를 공유 시트(파일 앱 저장 등)로
 var oc=HTMLAnchorElement.prototype.click;
 HTMLAnchorElement.prototype.click=function(){var a=this;
  if(a.download&&a.href&&a.href.indexOf("blob:")===0&&navigator.canShare&&/iPhone|iPad|Android/i.test(navigator.userAgent)){
   fetch(a.href).then(function(r){return r.blob()}).then(function(bl){var f=new File([bl],a.download,{type:"application/json"});
    if(navigator.canShare({files:[f]}))return navigator.share({files:[f],title:a.download});oc.call(a)}).catch(function(err){if(!err||err.name!=="AbortError")oc.call(a)});return}
  oc.call(a)};
 document.addEventListener("visibilitychange",function(){if(document.hidden&&typeof save==="function")try{save()}catch(e){}});
 window.addEventListener("pagehide",function(){if(typeof save==="function")try{save()}catch(e){}});
})();
