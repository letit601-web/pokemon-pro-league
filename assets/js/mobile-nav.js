(function(){
 "use strict";
 var icons={clubs:"🏟️",counsel:"🧑‍🏫",season:"📅",history:"📜",goat:"🏆",records:"📊",legends:"⭐",allstar:"🌟",chistory:"🏛️",analysis:"🔍",moves:"📖"};
 var short={clubs:"구단",season:"시즌",records:"기록실",analysis:"분석"};
 var $=function(q,r){return (r||document).querySelector(q)},$$=function(q,r){return Array.prototype.slice.call((r||document).querySelectorAll(q))};
 var tabs=$("#navigation-tabs"),tabButtons=$$(".tab",tabs);
 tabButtons.forEach(function(b){var t=b.textContent.replace(/^🏆\s*/,"").trim();b.dataset.label=t;b.innerHTML='<span class="ti" aria-hidden="true">'+(icons[b.dataset.tab]||"•")+'</span><span>'+t+'</span>'});
 var bar=$("#appbar"),main=["clubs","season","records","analysis"];
 main.forEach(function(k){var b=document.createElement("button");b.type="button";b.dataset.go=k;b.innerHTML='<span class="ti" aria-hidden="true">'+icons[k]+'</span><span>'+short[k]+'</span>';bar.appendChild(b)});
 var menuIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
 var more=document.createElement("button");more.type="button";more.dataset.more="1";more.setAttribute("aria-controls","navigation-tabs");more.setAttribute("aria-expanded","false");more.innerHTML='<span class="ti" aria-hidden="true">'+menuIcon+'</span><span>더보기</span>';bar.appendChild(more);
 function active(){var a=$(".tab.active",tabs);return a?a.dataset.tab:"clubs"}
 function sync(){
  var k=active(),hit=false;
  tabButtons.forEach(function(b){if(b.dataset.tab===k)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
  $$("[data-go]",bar).forEach(function(b){var on=b.dataset.go===k;b.classList.toggle("on",on);if(on){b.setAttribute("aria-current","page");hit=true}else b.removeAttribute("aria-current")});
  more.classList.toggle("on",!hit);var selected=$(".tab.active",tabs),label=selected&&selected.dataset.label||"더보기";
  more.lastChild.textContent=hit?"더보기":label;more.firstChild.innerHTML=hit?menuIcon:(icons[k]||menuIcon);
  more.setAttribute("aria-label",hit?"전체 메뉴":"전체 메뉴, 현재 "+label);
 }
 function focusWithoutScroll(el){if(el&&el.focus)try{el.focus({preventScroll:true})}catch(e){el.focus()}}
 function closeSheet(restoreFocus){
  var wasOpen=document.body.classList.contains("sheet-open"),focused=restoreFocus||tabs.contains(document.activeElement);
  document.body.classList.remove("sheet-open");more.setAttribute("aria-expanded","false");
  if(wasOpen&&focused&&window.innerWidth<=900)focusWithoutScroll(more);
 }
 function openSheet(){
  document.body.classList.add("sheet-open");more.setAttribute("aria-expanded","true");
  var selected=$(".tab.active",tabs)||tabButtons[0];focusWithoutScroll(selected);
  if(selected){var area=tabs.getBoundingClientRect(),item=selected.getBoundingClientRect();
   if(item.top<area.top)tabs.scrollTop-=area.top-item.top;else if(item.bottom>area.bottom)tabs.scrollTop+=item.bottom-area.bottom}
 }
 bar.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.dataset.more){if(document.body.classList.contains("sheet-open"))closeSheet(false);else openSheet();return}
  var t=tabButtons.find(function(x){return x.dataset.tab===b.dataset.go});if(t)t.click();
 });
 $("#sheetBack").addEventListener("click",function(){closeSheet(false)});
 tabs.addEventListener("click",function(e){var t=e.target.closest(".tab");if(!t)return;closeSheet(false);window.scrollTo(0,0);sync();try{history.replaceState(null,"","#"+t.dataset.tab)}catch(x){}});
 document.addEventListener("keydown",function(e){if(e.key==="Escape"&&document.body.classList.contains("sheet-open"))closeSheet(true)});
 window.addEventListener("resize",function(){if(window.innerWidth>900&&document.body.classList.contains("sheet-open"))closeSheet(false)});
 new MutationObserver(sync).observe(tabs,{subtree:true,attributes:true,attributeFilter:["class"]});
 var h=(location.hash||"").slice(1),bt=tabButtons.find(function(b){return b.dataset.tab===h});if(bt)bt.click();sync();
 var toast=$("#appToast"),tt;window.appToast=function(m){toast.textContent=m;toast.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove("on")},2600)};
 if(window.__noPersist)setTimeout(function(){window.appToast("이 환경에서는 자동 저장이 안 돼요. 내보내기로 백업하세요")},1200);
 /* 텍스트 키보드로 보이는 화면이 크게 줄었을 때만 하단 바를 숨긴다. 확대·주소창 변화와 구분한다. */
 var vv=window.visualViewport;
 function textInput(el){
  if(!el)return false;if(el.isContentEditable)return true;
  if(el.tagName==="TEXTAREA")return true;
  return el.tagName==="INPUT"&&!/^(checkbox|radio|file|button|submit|reset|range|color|date|datetime-local|time|month|week)$/i.test(el.type||"text");
 }
 function syncKeyboard(){
  var open=!!(vv&&window.innerWidth<=900&&textInput(document.activeElement)&&(vv.scale||1)<1.1&&window.innerHeight-vv.height>150);
  document.body.classList.toggle("keyboard-open",open);
 }
 if(vv&&vv.addEventListener)vv.addEventListener("resize",syncKeyboard);
 window.addEventListener("resize",syncKeyboard);
 document.addEventListener("focusin",syncKeyboard);
 document.addEventListener("focusout",function(){setTimeout(syncKeyboard,0)});
 function saveOnExit(){if(!window.__pplImportReload&&typeof save==="function")try{save()}catch(e){}}
 document.addEventListener("visibilitychange",function(){if(document.hidden)saveOnExit()});
 window.addEventListener("pagehide",saveOnExit);
})();
