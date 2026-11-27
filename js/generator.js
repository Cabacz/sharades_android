(()=>{'use strict';
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase();
const aliases=[
  [/animal|zvir|pet/,['Zvířata','Animals']],[/sport|game|hry/,['Sport','Sports']],
  [/food|jid|drink|pit/,['Jídlo','Food']],[/movie|film|fairy|pohad/,['Filmy a pohádky','Movies & Fairy Tales']],
  [/job|work|povol|prace/,['Povolání','Jobs']],[/nature|prirod/,['Příroda','Nature']],
  [/object|predmet|thing/,['Předměty','Objects']],[/action|cinnost|sloves/,['Činnosti','Actions']],
  [/music|hudb|song/,['Hudba','Music']],[/place|mist|travel|cest/,['Místa','Places']]
];
function suggest({lang='cs',topic='',count=10,exclude=[]}={}){
  const dict=window.SHARADES_WORDS[lang]||window.SHARADES_WORDS.cs,query=normalize(topic.trim());
  const all=Object.entries(dict).flatMap(([cat,words])=>words.map(word=>({word,cat})));
  let pool=query?all.filter(x=>normalize(`${x.word} ${x.cat}`).includes(query)):[];
  if(!pool.length&&query){const rule=aliases.find(([re])=>re.test(query));if(rule)pool=all.filter(x=>rule[1].includes(x.cat))}
  const exactMatch=pool.length>0;if(!pool.length)pool=all;
  const excluded=new Set(exclude.map(normalize));pool=pool.filter(x=>!excluded.has(normalize(x.word)));
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  return {words:pool.slice(0,Math.max(1,Math.min(30,Number(count)||10))),matched:exactMatch,total:all.length,categories:Object.keys(dict).length};
}
window.SHARADES_GENERATOR={suggest};
})();
