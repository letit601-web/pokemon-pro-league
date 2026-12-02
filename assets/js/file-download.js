/* 저장 파일 내보내기: iOS 공유 시트를 실제 버튼 동작 안에서 열고, 지원하지 않으면 일반 다운로드를 쓴다. */
(function(root){
 "use strict";
 function download(blob,name){
  var url=root.URL.createObjectURL(blob),link=document.createElement("a");
  link.href=url;link.download=name;link.style.display="none";document.body.appendChild(link);
  try{link.click()}finally{
   if(link.parentNode)link.parentNode.removeChild(link);
   /* Safari가 파일을 읽기 전에 URL을 해제하지 않는다. */
   root.setTimeout(function(){root.URL.revokeObjectURL(url)},60000);
  }
 }
 function saveFile(blob,name){
  var nav=root.navigator||{},ua=nav.userAgent||"";
  var mobile=/iPhone|iPad|iPod|Android/i.test(ua)||(/Macintosh/i.test(ua)&&nav.maxTouchPoints>1);
  if(mobile&&typeof root.File==="function"&&typeof nav.share==="function"&&typeof nav.canShare==="function"){
   try{
    var file=new root.File([blob],name,{type:blob.type||"application/octet-stream"}),files=[file];
    if(nav.canShare({files:files})){
     /* fetch 등 비동기 작업보다 먼저 호출해 Safari의 사용자 제스처를 보존한다. */
     return Promise.resolve(nav.share({files:files,title:name})).then(function(){return "shared"},function(err){
      if(err&&err.name==="AbortError")return "cancelled";
      download(blob,name);return "downloaded";
     });
    }
   }catch(e){
    if(e&&e.name==="AbortError")return Promise.resolve("cancelled");
    /* 공유 미지원 또는 즉시 실패 시 다운로드 */
   }
  }
  download(blob,name);return Promise.resolve("downloaded");
 }
 root.PPL_SAVE_FILE=saveFile;
})(window);
