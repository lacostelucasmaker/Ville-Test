// Notifications. Ce fichier sert deux fois : dans la page (app.js) et en arrière-plan (sw.js).
// Rien n'est envoyé : c'est le téléphone qui lit les infos publiques, compare avec ce qu'il a déjà vu et prévient.
const NOTIFS=(()=>{
const DEPOT='https://raw.githubusercontent.com/lacostelucasmaker/Ville-Test/',VIGI=DEPOT+'donnees/vigilance.json',FRAIS=6*36e5;
// Ce cache garde les choix et les éléments déjà vus. Il ne commence pas par « voreppe- » : sw.js efface ceux-là à chaque version.
const BOITE='notifs-ville',VIDE={themes:[],mairie:false};
const sans=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// Heure et date de Paris
const paris=(d=new Date())=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,x.value]));return{iso:`${p.year}-${p.month}-${p.day}`,m:+p.hour*60+ +p.minute}};
const jour=(iso,k=0)=>{const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+k);return d.toISOString().slice(0,10)};
const jl=d=>new Date(d+'T12:00:00Z').toLocaleDateString('fr-FR',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'});
// Type d'un événement : déduit du titre, puis de la catégorie, puis du lieu. Le premier motif trouvé gagne. Les icônes sont dans app.js.
const GENRES=[
  ['cine','Cinéma',/\bcine|\bfilms?\b|avant-premiere|projection/],
  ['musique','Concert et musique',/concert|musi(que|cal|cien)|gospel|chora(le|ux)|\bchant|orchestre|\bjazz|\brock\b|recital|piano|festival stravinsky/],
  ['ceremonie','Vie municipale',/ceremonie|\bvoeux\b|commemorat|armistice|conseil municipal|reunion publique|inauguration|elections?\b|citoyen/],
  ['creatif','Loisirs créatifs',/coutur|creatif|tricot|patchwork|broderie|poterie|\bdessin|peinture|bricolage/],
  ['marche','Marché et brocante',/\bmarches? (de|du|aux|d.|artisan|noel|producteur|hebdo|nocturne)|^marche$|brocante|vide[- ]?(grenier|dressing)|\bpuces\b|braderie|\bbourse aux/],
  ['cafe','Café et repas',/\bcafes?\b|\brepas\b|\bbanquet|degustation|petit[- ]dejeuner|\bgouter|barbecue|\bbuvette/],
  ['nature','Nature et balade',/\bnature\b|randonnee|balade|jardin|\bforet|compost|\bplantes?\b|environnement|biodiversite/],
  ['sport','Sport',/\bsport|\bmatch|tournoi|\bcourse\b|\btrail\b|\bfoot|rugby|\bjudo|\btennis|\bvelo\b|cyclo|natation|\bgym|\byoga|petanque/],
  ['livre','Lecture',/lecture|\blivres?\b|\bcontes?\b|mediatheque|bibliotheque|dedicace|\bauteur|litterair|\bpoesie/],
  ['sante','Santé et solidarité',/\bsante\b|don du sang|solidari|telethon|octobre rose|prevention|depistage/],
  ['scene','Spectacle et culture',/spectacle|theatre|\bdanse|\bcirque|humour|exposition|\bexpo\b|vernissage|culturel/],
  ['fete','Fête',/\bfetes?\b|carnaval|feu d.artifice|\bbal\b|guinguette|\bnoel\b|halloween|kermesse/],
  ['gens','Rencontre',/rencontre|\bhabitants\b|\bjeux\b|\bseniors?\b|rosa parks/]],AUTRE=['autre','Événement'];
const genre=e=>{for(const x of [e.t,e.c,e.l]){const s=sans(x).replace(/œ/g,'oe').replace(/[’]/g,"'"),t=s&&GENRES.find(t=>t[2].test(s));if(t)return t}return AUTRE};
// Info flash écrite à la main dans info-flash.txt
const litF=t=>{const f={};for(const l of t.split(/\r?\n/)){const k=/^\s*(titre|texte|type|fin|lien|source)\s*:\s*(.*?)\s*$/i.exec(l);if(k)f[k[1].toLowerCase()]=k[2]}return f};
const finF=f=>/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(?:à\s*)?(\d{1,2})\s*[h:]\s*(\d{2})?)?$/i.exec(f.fin||'');
const actif=f=>{const k=finF(f),{iso,m}=paris(),j=k&&`${k[3]}-${k[2].padStart(2,0)}-${k[1].padStart(2,0)}`;return!!(f.titre&&k&&(iso<j||iso===j&&(!k[4]||m<k[4]*60+ +(k[5]||0))))};
// Niveau annoncé par une info flash titrée « Vigilance orange... », 0 sinon
const nivF=f=>{const t=sans(f.titre);return!/^vigilance/.test(t)?0:/rouge/.test(t)?4:/orange/.test(t)?3:/jaune/.test(t)?2:0};
// Notifications : l'info flash ne prévient pas une seconde fois si la vigilance officielle, relevée depuis peu, annonce le même phénomène à un niveau au moins égal
const doublon=(f,A,frais)=>{const t=sans(f.titre),n=nivF(f);
  return!!n&&frais&&A.some(a=>a.niveau>=n&&sans(a.phenomene).split(/[^a-z]+/).some(w=>w.length>3&&t.includes(w)))};

const lit=async k=>{const r=await(await caches.open(BOITE)).match(k);return r?r.json():null};
const ecrit=async(k,v)=>(await caches.open(BOITE)).put(k,new Response(JSON.stringify(v)));
const web=(u,f='json')=>fetch(u,{cache:'no-cache',signal:AbortSignal.timeout?.(15000)}).then(r=>{if(!r.ok)throw r.status;return r[f]()}).catch(()=>null);
const juste=d=>d&&/^\d{4}-\d\d-\d\d$/.test(d.releve)&&Array.isArray(d.agenda)&&Array.isArray(d.films)?d:null;
// Le plus récent entre le relevé du matin (branche contenu) et la copie livrée avec l'appli
async function contenu(){const [a,b]=(await Promise.all([web(DEPOT+'contenu/contenu.json'),web('contenu.json')])).map(juste);return a&&(!b||a.releve>=b.releve)?a:b}

// Compare les infos du moment avec ce qui a déjà été vu. Renvoie les messages à afficher et la nouvelle mémoire.
function compare(choix,vu,{d,v,f},t=Date.now()){const {iso,m}=paris(new Date(t)),N=[],M={...vu},dem=jour(iso,1);
  // Mairie : vigilance orange ou rouge, puis info flash. Un même épisode ne prévient qu'une fois, sauf s'il s'aggrave.
  const A=(Array.isArray(v?.alertes)?v.alertes:[]).filter(a=>a.niveau>1&&Date.parse(a.fin)>t),frais=t-Date.parse(v?.lu)<FRAIS;
  if(choix.mairie&&frais){const E={},neuf=[];
    for(const p of new Set(A.filter(a=>a.niveau>2).map(a=>a.phenomene))){const L=A.filter(a=>a.niveau>2&&a.phenomene===p).sort((a,b)=>Date.parse(a.debut)-Date.parse(b.debut)),n=Math.max(...L.map(a=>a.niveau)),fin=Math.max(...L.map(a=>Date.parse(a.fin))),x=vu.vigi?.[p];
      if(!x||n>x.n||Date.parse(L[0].debut)>x.fin+36e5)neuf.push({p,n,debut:Date.parse(L[0].debut)});
      E[p]={n,fin}}
    for(const n of [4,3]){const q=neuf.filter(x=>x.n===n);if(!q.length)continue;const j=paris(new Date(Math.min(...q.map(x=>x.debut)))).iso;
      N.push({tag:'vigi-'+n,t:`Vigilance ${n===4?'rouge':'orange'} en Isère`,x:`${q.map(x=>x.p).join(', ')}. ${j<=iso?'Aujourd’hui':j===dem?'Demain':'À partir du '+jl(j)}. Consignes sur vigilance.meteofrance.fr.`,h:'accueil',fort:true})}
    // Un épisode terminé reste en mémoire jusqu'à sa date de fin : une interruption du relevé ne le fait pas repartir
    for(const [p,x] of Object.entries(vu.vigi||{}))if(!E[p]&&x.fin+36e5>t)E[p]=x;
    M.vigi=E}
  if(f){const c=actif(f)?[f.titre,f.texte,f.fin].join('|'):'';if(!c)M.flash='';else if(choix.mairie&&c!==vu.flash){if(!doublon(f,A,frais))N.push({tag:'flash',t:f.titre,x:f.texte||'Info flash de la ville.',h:'accueil',fort:sans(f.type)==='alerte'});M.flash=c}}
  // Agenda : tout est noté comme vu, même hors des thèmes choisis. Cocher un thème plus tard ne déclenche donc pas une avalanche.
  if(d&&!(d.releve<vu.releve)){const veut=e=>choix.themes.includes(genre(e)[0]),ag=d.agenda.filter(e=>(e.f||e.d)>=iso),fi=d.films.filter(x=>(x.seances||[]).some(s=>s[0]>=iso)),
      cle=e=>e.id+'|'+e.d,K=[...ag.map(cle),...fi.map(x=>x.id)],deja=new Set(vu.agenda||K),neufs=ag.filter(e=>!deja.has(cle(e))&&veut(e)),films=choix.themes.includes('cine')?fi.filter(x=>!deja.has(x.id)):[];
    const ou=e=>[jl(e.d),e.h,e.l].filter(Boolean).join(', ');
    // Rappel la veille, ou le jour même si le téléphone n'a pas pu vérifier avant
    const R=ag.filter(e=>{const h=/^(\d{1,2})\s*[h:]\s*(\d{2})?/.exec(e.h||''),debut=h?h[1]*60+ +(h[2]||0):720;return veut(e)&&(e.d===dem||e.d===iso&&m<debut)}),rap=new Set(vu.rappels||[]);
    for(const e of R)if(!rap.has(cle(e)))N.push({tag:'rappel-'+e.id,t:`${e.d===iso?'Aujourd’hui':'Demain'} : ${e.t}`,x:[e.h,e.l].filter(Boolean).join(', '),h:e.id});
    const dit=new Set(R.map(cle)),annonce=neufs.filter(e=>!dit.has(cle(e)));
    if(annonce.length===1)N.push({tag:'agenda',t:'Agenda : '+annonce[0].t,x:ou(annonce[0]),h:annonce[0].id});
    else if(annonce.length)N.push({tag:'agenda',t:`Agenda : ${annonce.length} nouveaux rendez-vous`,x:annonce.slice(0,4).map(e=>e.t).join(', ')+(annonce.length>4?'…':''),h:'agenda'});
    if(films.length)N.push({tag:'films',t:films.length===1?'Au cinéma : '+films[0].t:`Au cinéma : ${films.length} nouveaux films`,x:films.length===1?'Les séances sont dans l’appli.':films.slice(0,4).map(x=>x.t).join(', ')+(films.length>4?'…':''),h:films.length===1?films[0].id:'cine'});
    M.agenda=K;M.releve=d.releve;M.rappels=[...new Set([...rap,...dit])].filter(k=>k.split('|').pop()>=iso)}
  return{N,M}}

// La nuit, tout sauf les alertes arrive sans bruit
const montre=(reg,n)=>{const {m}=paris();return reg.showNotification(n.t,{body:n.x,tag:n.tag,renotify:true,icon:'icons/toits-192.png',badge:'icons/badge-96.png',lang:'fr',silent:!n.fort&&(m<480||m>=1260),data:{h:n.h}})};
async function verifie(reg){const choix={...VIDE,...await lit('choix')};if(!choix.mairie&&!choix.themes.length)return 0;
  const [d,v,t]=await Promise.all([choix.themes.length?contenu():null,choix.mairie?web(VIGI):null,choix.mairie?web('info-flash.txt','text'):null]);
  const {N,M}=compare(choix,await lit('vu')||{},{d,v,f:t===null?null:litF(t)});
  for(const n of N)await montre(reg,n);
  await ecrit('vu',M);return N.length}
// Un verrou évite le doublon si la page et l'arrière-plan vérifient en même temps
const verifier=reg=>navigator.locks?navigator.locks.request('notifs',()=>verifie(reg)):verifie(reg);
return{GENRES,AUTRE,genre,sans,paris,jour,litF,finF,actif,nivF,compare,montre,verifier,ecrit,BOITE,VIDE}})();
