/* Offline illustrations for every built-in word. The paired dictionaries use
   the same ordering in each language, so each word receives the same artwork. */
(()=>{'use strict';
const art={
  'Zvířata':['🐕','🐈','🐘','🦒','🐧','🦘','🐒','🦁','🐢','🐬','🐓','🐍','🐊','🐝','🕷️','🦊','🐻','🐇','🦉','🐸','🐎','🐖','🐿️','🦅'],
  'Povolání':['👨‍🍳','🧑‍🚒','🧑‍⚕️','🧑‍🏫','👮','🧑‍✈️','💇','🧱','🤡','📷','🎤','💃','🦷','👩‍🌾','🪄','👨‍🚀','🏋️','💻','📮','🕵️'],
  Sport:['⚽','🏒','🎾','🏊','🚴','⛷️','🥊','🏀','🛹','🏃','🤸','🎳','🏐','🏹','🧘','🚲'],
  'Filmy a pohádky':['👠','🟢','🕷️','⚡','❄️','🦇','🏴‍☠️','🤠','👾','🦸','🍩','🐠','🦁','🍎'],
  Předměty:['🪥','☂️','🧹','🎸','📱','⏰','🧳','🚲','📷','👓','🧺','✂️','🛠️','☕','🛏️','🔭'],
  Činnosti:['🪥','🍳','😴','💃','🎤','🚗','👟','🎣','📸','🌱','🧹','🎨','⚔️','🎂','🔑','🧊'],
  Jídlo:['🍕','🍝','🥞','🍦','🍔','🍣','🥟','🍎','🍿','🎂','🍋','🌶️','🌽','🌭'],
  Příroda:['⛈️','🌬️','🌈','🌋','💦','🌊','🏔️','🌎','⛺','🌳','🌷','🍄'],
  Hudba:['🎸','🎹','🥁','🎤','🎻','🎙️','🎼','🎼','🎺','🎧','👏','🪩'],
  Místa:['🏖️','⛰️','✈️','🏰','🦒','🚉','🏫','🏥','🎬','🎪','🚀','📚']
};
const enCategory={'Animals':'Zvířata','Jobs':'Povolání','Sports':'Sport','Movies & Fairy Tales':'Filmy a pohádky','Objects':'Předměty','Actions':'Činnosti','Food':'Jídlo','Nature':'Příroda','Music':'Hudba','Places':'Místa'};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const imageFor=(lang,category,word)=>{const key=lang==='en'?enCategory[category]:category;const words=(window.SHARADES_WORDS[lang]||{})[category]||[];const i=words.indexOf(word);const emoji=(art[key]||[])[i]||'✨';const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#34d8ff"/><stop offset="1" stop-color="#704dff"/></linearGradient><radialGradient id="r"><stop stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="320" height="220" rx="28" fill="#09244a"/><rect x="8" y="8" width="304" height="204" rx="23" fill="url(#g)" opacity=".4"/><circle cx="160" cy="100" r="94" fill="url(#r)"/><circle cx="258" cy="42" r="4" fill="#ffe66d"/><circle cx="54" cy="57" r="3" fill="#fff"/><text x="160" y="143" text-anchor="middle" font-size="112" font-family="sans-serif">${esc(emoji)}</text><path d="M27 183h266" stroke="#ffffff" stroke-opacity=".25" stroke-width="2"/></svg>`;return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;};
window.SHARADES_CARD_ART={imageFor,art};
})();
