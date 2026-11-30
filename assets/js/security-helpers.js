(function(){
  const CLUB_IDS=new Set(["kanto","johto","hoenn","sinnoh","unova","kalos","alola","galar","paldea"]);
  window.PPL=window.PPL||{};
  window.PPL.isValidSaveShape=function(data){
    return !!data
      &&[10,11,12,13,14,15,16,17,18,19].includes(data.schemaVersion)
      &&Array.isArray(data.clubs)
      &&data.clubs.length===9
      &&data.clubs.every(c=>c&&CLUB_IDS.has(c.id)&&Array.isArray(c.players))
      &&new Set(data.clubs.map(c=>c.id)).size===9
      &&Array.isArray(data.completed||[]);
  };
  window.PPL.jsStringArg=function(value){
    return JSON.stringify(String(value))
      .replace(/&/g,"\\u0026")
      .replace(/</g,"\\u003c")
      .replace(/>/g,"\\u003e")
      .replace(/'/g,"\\u0027")
      .replace(/"/g,"&quot;");
  };
})();
