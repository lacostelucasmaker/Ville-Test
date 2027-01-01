{
const $=i=>document.getElementById(i),VILLE='https://www.voreppe.fr',CONTACT=VILLE+'/nous-contacter';
const CARTE='https://claude.ai/artifact/8JVaSx62yjMNAZWNJaSYCr';
// Nom de l'appli : « Ma Place » suivi de la commune. Il se règle à un seul endroit, "name" dans manifest.webmanifest.
let NOM='Ma Place',ecran='';const majTitre=()=>{document.title=(ecran?ecran+' | ':'')+NOM+', prototype'};
fetch('manifest.webmanifest').then(r=>{if(!r.ok)throw 0;return r.json()}).then(m=>{NOM=m.name;$('commune').textContent=$('i-commune').textContent=NOM.replace(/^Ma Place\s*/,'');majTitre()}).catch(()=>{});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const {sans,paris,jour,genre,finF,actif}=NOTIFS; // notifs.js, partagé avec l'arrière-plan
const ico=p=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ext='target="_blank" rel="noopener"',tel=t=>'tel:'+t.replace(/[\s.]/g,'');
const JOURS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
const I={accueil:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',agenda:'<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>',carte:'<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',services:'<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>',signaler:'<path d="M12 4 2.500 20h19zM12 10v4M12 17v.1"/>',tel:'<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',film:'<path d="M3 5h18v14H3zM8 5v14M16 5v14M3 12h18"/>',bac:'<path d="M5 7h14l-1.500 13h-11zM3 7h18M9 7V4h6v3"/>',lieu:'<path d="M12 21s7-6.500 7-11.500a7 7 0 0 0-14 0C5 14.500 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',gens:'<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500"/>',compte:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>',commerce:'<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM9 20v-6h6v6"/>',alerte:'<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>'};
const VUES={accueil:'Accueil',commerces:'Commerces',agenda:'Agenda',carte:'Carte',services:'Infos',signaler:'Signaler'};
// Un raccourci peut viser une partie précise d'une vue
const AUTRES={compte:'Mon compte',commercant:'Espace commerçant',service:'Espace des services'};
const DANS={numeros:'services',cine:'agenda',qr:'commerces',signalements:'signaler',reponses:'signaler'};
$('nav').innerHTML=Object.entries(VUES).map(([k,n])=>`<a href="#${k}"><span class="pic">${ico(I[k==='commerces'?'commerce':k])}</span>${n}</a>`).join('');$('lien-compte').innerHTML=ico(I.compte);
$('rapides').innerHTML=[['signaler','signaler','Signaler un problème'],['numeros','tel','Numéros utiles'],['r-demarches','services','Démarches'],['p-dechets','bac','Déchets et tri'],['cine','film','Séances de cinéma'],['r-lieux','lieu','Lieux et équipements'],['associations','gens','Associations'],['p-recevoir-les-alertes','alerte','Recevoir les alertes']]
  .map(([h,i,t])=>`<a href="#${h}">${ico(I[i])}${t}</a>`).join('');

// Paysage animé : un bouton l'arrête, le choix est retenu. Rien ne bouge si l'appareil demande moins d'animations.
let fige=false;try{fige=localStorage.getItem('voreppe-fige')==='1'}catch{}
const majP=()=>{document.body.classList.toggle('fige',fige);$('pause').setAttribute('aria-pressed',fige);$('pause').innerHTML=ico(fige?'<path d="M8 5l11 7-11 7z"/>':'<path d="M8 5v14M16 5v14"/>')};majP();
$('pause').onclick=()=>{fige=!fige;majP();try{localStorage.setItem('voreppe-fige',fige?1:0)}catch{}};

$('revoir').onclick=()=>{$('contenu').scrollTop=0;intro()};

// Hors écran, le paysage s'arrête pour économiser la batterie
const vue=new IntersectionObserver(([e])=>document.body.classList.toggle('cache',!e.isIntersecting));vue.observe(document.querySelector('.hero'));
// Jour ou nuit selon le soleil à Voreppe. Un bouton permet de changer, jusqu'au lendemain.
function soleil(d=new Date()){const R=Math.PI/180,n=Math.floor((d-Date.UTC(d.getUTCFullYear(),0,0))/864e5),b=R*(360/365)*(n-81),
  eq=9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b),dec=R*23.45*Math.sin(b),lat=R*45.2975,
  H=Math.acos((Math.sin(-.833*R)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec)))/R*4,midi=720-4*5.6378-eq,m=d.getUTCHours()*60+d.getUTCMinutes();
  return m>=midi-H&&m<midi+H}
const cejour=()=>new Date().toDateString();let ton='';try{const [t,j]=(localStorage.getItem('voreppe-ton')||'').split('|');if(j===cejour())ton=t}catch{}
function majT(){const jour=ton?ton==='jour':soleil();document.body.style.colorScheme=jour?'light':'dark';document.body.classList.toggle('nuit',!jour);
  const t=jour?'Nuit':'Jour';if($('ton').dataset.t!==t){$('ton').dataset.t=t;$('ton').innerHTML=ico(jour?'<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700"/>')+t;$('ton').setAttribute('aria-label',jour?'Nuit : passer en affichage de nuit':'Jour : passer en affichage de jour')}}
majT();setInterval(majT,60000);
$('ton').onclick=()=>{ton=document.body.classList.contains('nuit')?'jour':'nuit';majT();try{localStorage.setItem('voreppe-ton',ton+'|'+cejour())}catch{}};

// Vœux 2027 : du 1er janvier 0 h au 4 janvier 0 h, heure de Paris (23 h UTC la veille). Aperçu hors dates : ajouter ?apercu=voeux à l'adresse.
const VOEUX=[Date.UTC(2026,11,31,23),Date.UTC(2027,0,3,23)],apercuV=new URLSearchParams(location.search).get('apercu')==='voeux';let minV=0;
function voeux(){clearTimeout(minV);const t=Date.now(),on=apercuV||t>=VOEUX[0]&&t<VOEUX[1],suite=VOEUX.find(x=>x>t);
  if(suite&&!apercuV)minV=setTimeout(voeux,Math.min(suite-t+50,36e5));
  if(on===!!$('voeux'))return;
  if(!on){['voeux','feux','confettis'].forEach(i=>$(i)?.remove());return}
  const C=['#FFD23F','#FF5C8A','#6FDC96','#5CC8FF','#FF9A4D','#C79BFF'],svg=document.querySelector('.hero>svg');
  document.querySelector('.titre h1').insertAdjacentHTML('afterend','<p id="voeux">Bonne année 2027 !</p>');
  const rayons=(n,r1,r2,k)=>Array.from({length:n},(_,i)=>{const x=(i+k)*2*Math.PI/n,p=r=>(r*Math.cos(x)).toFixed(1)+' '+(r*Math.sin(x)).toFixed(1);return'M'+p(r1)+'L'+p(r2)}).join('');
  svg.querySelector('.para').insertAdjacentHTML('beforebegin','<g id="feux" fill="none" stroke-linecap="round">'+[[700,235,1],[470,270,.8],[590,205,.7],[790,215,.8],[230,190,1],[960,120,1.1],[1090,220,.8]].map(([x,y,s],i)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="feu" style="--a:${(-i*1.37).toFixed(2)}s;--d:${3.4+i%3*.5}s"><path stroke="${C[i%6]}" stroke-width="3.5" d="${rayons(14,34,62,0)}"/><path stroke="${C[(i+2)%6]}" stroke-width="3" d="${rayons(10,14,30,.5)}"/></g></g>`).join('')+'</g>');
  svg.insertAdjacentHTML('beforeend','<g id="confettis">'+Array.from({length:60},(_,i)=>`<g transform="translate(${i*20+i*7%13} 0)"><rect class="conf" x="-4" y="-3" width="${7+i%3}" height="${5+i%2*4}" rx="1" fill="${C[i%6]}" style="--a:${(-(i*2.63%9)).toFixed(2)}s;--d:${6+i%5*.8}s;--r:${i%2?540:-420}deg"/></g>`).join('')+'</g>')}
voeux();document.addEventListener('visibilitychange',()=>{if(!document.hidden)voeux()});

// Heure et date de Paris, jours fériés compris
const sem=iso=>(new Date(iso+'T12:00:00Z').getUTCDay()+6)%7;
const fmt=(iso,o)=>new Date(iso+'T12:00:00Z').toLocaleDateString('fr-FR',{timeZone:'UTC',...o});
function ferie(iso){const y=+iso.slice(0,4),a=y%19,b=y/100|0,c=y%100,h=(19*a+b-(b/4|0)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c/4|0)-h-c%4)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114,
  pq=`${y}-${String(n/31|0).padStart(2,0)}-${String(n%31+1).padStart(2,0)}`;
  return['01-01','05-01','05-08','07-14','08-15','11-01','11-11','12-25'].includes(iso.slice(5))||[1,39,50].some(k=>jour(pq,k)===iso)}
const mn=t=>{const [h,m]=t.split(':');return h*60+ +m},hh=t=>t.replace(':','h').replace('h00','h');
function etat(H,d){const {iso,m}=paris(d),pl=x=>ferie(x)?[]:H[sem(x)].map(s=>s.split('-'));
  for(const [a,b] of pl(iso)){if(m>=mn(a)&&m<mn(b))return[true,`Mairie ouverte jusqu’à ${hh(b)}`];if(m<mn(a))return[false,`Mairie fermée, ouvre à ${hh(a)}`]}
  for(let k=1;k<9;k++){const x=jour(iso,k),p=pl(x);if(p.length)return[false,`Mairie fermée, rouvre ${k===1?'demain':fmt(x,{weekday:'long'})} à ${hh(p[0][0])}`]}
  return[false,'Mairie fermée']}

// Contenu repris du site : on ne garde que des balises simples, et les numéros de téléphone deviennent des liens
const BAL=new Set('P UL OL LI H3 H4 STRONG EM SUP BR A TABLE TR TD TH'.split(' '));
const TEL=/(?<![\d ])0\d(?:[ .]?\d\d){4}(?![\d])|\b0 8\d\d \d{3} \d{3}\b/g;
function net(h){const f=document.createDocumentFragment();
  const go=(de,vers,lien)=>{for(const n of de.childNodes){
    if(n.nodeType===3){let i=0;const t=n.data;if(!lien)for(const m of t.matchAll(TEL)){vers.append(t.slice(i,m.index));const a=document.createElement('a');a.href=tel(m[0].replace(/\./g,''));a.textContent=m[0];vers.append(a);i=m.index+m[0].length}vers.append(t.slice(i));continue}
    if(n.nodeType!==1)continue;
    if(!BAL.has(n.tagName)){go(n,vers,lien);continue}
    const e=document.createElement(n.tagName);
    if(n.tagName==='A'){const u=n.getAttribute('href')||'';if(!/^(https?:|mailto:|tel:|#p-)/.test(u)){go(n,vers,lien);continue}e.setAttribute('href',u);if(/^http/.test(u)){e.target='_blank';e.rel='noopener'}}
    go(n,e,lien||n.tagName==='A');
    if(n.tagName==='A'&&/\.pdf($|\?)/i.test(n.getAttribute('href'))&&!/pdf/i.test(e.textContent))e.append(' (PDF)');
    vers.append(e)}};
  go(new DOMParser().parseFromString(h,'text/html').body,f);return f}
const brut=h=>new DOMParser().parseFromString(h.replace(/<\/(p|li|h3|h4|td)>|<br>/g,' $&'),'text/html').body.textContent.replace(/\s+/g,' ').trim();

// Icône animée au toucher : la classe est retirée puis remise pour rejouer l'animation à chaque fois
$('nav').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;a.classList.remove('joue');void a.offsetWidth;a.classList.add('joue')});
// Navigation
let D=null,carteLue=false,index=[],ouvrir=null;const PAR={};
// Dans Claude, la carte publiée est affichée en direct. Ailleurs, l'appli sert sa propre copie, dans carte/
async function carte(){if(carteLue)return;carteLue=true;
  if(!window.claude){const f=document.createElement('iframe');f.src='carte/index.html';f.title='Carte de Voreppe';f.allow='clipboard-write';$('carte').replaceChildren(f);return}
  try{const embed=await window.claude.use?.('embed');
    if(embed?.render)await embed.render($('carte'),{server:'Artifacts',tool:'render_artifact',input:{slug:CARTE},editable:false})}catch(e){console.warn('Carte non intégrée',e)}}
// Position de lecture gardée quand on revient en arrière
const lu={};let ici=location.hash;
function va(){lu[ici]=$('contenu').scrollTop;const avant=ici;ici=location.hash;
  const h=ici.slice(1),sous=/^(p|r|c)-|^associations$/.test(h)&&D,v=sous?'page':DANS[h]||(VUES[h]||AUTRES[h]?h:'accueil');
  const p=PAR[h],onglet=v==='commercant'||h.startsWith('c-')?'commerces':v==='service'?'signaler':v!=='page'?v:['agenda','films'].includes(p?.k)?'agenda':'services';
  for(const k of [...Object.keys(VUES),...Object.keys(AUTRES),'page'])$('v-'+k).hidden=k!==v;
  for(const a of [...$('nav').children,$('lien-compte')]){const on=a.hash==='#'+onglet;on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
  if(v==='carte')carte();
  if(v==='compte')compte();
  if(v==='accueil'){bonjour();vitrine()}
  if(v==='commerces'){commerces();if(h==='qr'&&$('qr'))$('qr').open=true}
  pastille();
  if(v==='commercant'){client=null;commercant()}
  if(h!=='signaler')neufS();
  if(v==='signaler'){$('mon-ad').hidden=!moi().ad;ongletS(h)}
  if(v==='service')espaceS();
  $('retour').hash=h.startsWith('c-')?'commerces':'services';
  if(v==='page')page(h,avant);
  ecran=h==='signalements'?'Mes signalements':h==='reponses'?'Réponses de la ville':v==='page'?$('page').querySelector('h1')?.textContent||'Page':v==='compte'?'Mon compte':VUES[v]||AUTRES[v];majTitre();
  if(DANS[h]&&$(h))$(h).scrollIntoView();else if(ouvrir!==null&&$('s'+ouvrir)){$('s'+ouvrir).open=true;$('s'+ouvrir).scrollIntoView()}else $('contenu').scrollTop=retour?lu[ici]||0:0;
  ouvrir=null;retour=false}
let retour=false;addEventListener('popstate',()=>{retour=!clic;clic=false});let clic=false;
addEventListener('click',e=>{if(e.target.closest?.('a[href^="#"]')){clic=true;const s=e.target.closest('[data-s]');ouvrir=s?+s.dataset.s:null;setTimeout(()=>clic=false,300)}},true);
$('retour').onclick=e=>{if(pile>0){e.preventDefault();clic=false;history.back()}};let pile=0;
addEventListener('hashchange',()=>{pile+=retour?-1:1;va();if(!retour&&!DANS[location.hash.slice(1)])$('contenu').focus({preventScroll:true})});

const rang=(h,t,s,x='')=>`<li><a href="#${h}"${x}><span>${esc(t)}${s?`<small>${esc(s)}</small>`:''}</span></a></li>`;
const long=d=>fmt(d,{day:'numeric',month:'long',year:'numeric'}),jl=d=>fmt(d,{weekday:'long',day:'numeric',month:'long'});
// Icône de chaque type d'événement. Le type est déduit dans notifs.js, sinon icône neutre.
const ICONES={autre:I.agenda,
  cine:I.film,
  musique:'<path d="M9 18V5l11-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>',
  ceremonie:'<path d="M3 9.500 12 4l9 5.500zM5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/>',
  creatif:'<circle cx="6" cy="6" r="2.500"/><circle cx="6" cy="18" r="2.500"/><path d="M8 7.500 20 18M8 16.500 20 6"/>',
  marche:'<path d="M5 8h14l1 13H4zM9 11V7a3 3 0 0 1 6 0v4"/>',
  cafe:'<path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h2a2.500 2.500 0 0 1 0 5h-2M8 3v3M12 3v3"/>',
  nature:'<path d="M5 19C4 9 10 4 20 4c0 10-5 16-14 14M4 21c2-6 6-9 11-12"/>',
  sport:'<circle cx="12" cy="12" r="9"/><path d="m12 8 4 3-1.500 4.500h-5L8 11zM12 3v5M20.500 9.500 16 11M17.500 19l-3-3.500M6.500 19l3-3.500M3.500 9.500 8 11"/>',
  livre:'<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>',
  sante:'<path d="M12 20S3.500 15 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 6-8.500 11-8.500 11z"/>',
  scene:'<path d="M5 4c4.500 1.500 9.500 1.500 14 0v8c0 5-3 8-7 9-4-1-7-4-7-9zM8.500 9.500h2M13.500 9.500h2M8.500 14c2 2 5 2 7 0"/>',
  fete:'<path d="M4 20 9 8l7 7zM14 4v3M20 10h-3M19 5l-3 3M9.500 3.500v.1M20.500 14.500v.1"/>',
  gens:I.gens};
const imageE=e=>{const [k,n]=genre(e);return`<span class="genre g-${k}" role="img" aria-label="${n}" title="${n}">${ico(ICONES[k])}</span>`};
function dates(L){return L.map(e=>`<li><a href="#${e.id}"><time datetime="${esc(e.d)}">${fmt(e.d,{weekday:'short'})}<strong>${+e.d.slice(8)}</strong>${fmt(e.d,{month:'short'})}</time><div><b>${esc(e.t)}</b><span>${e.f?`Jusqu’au ${fmt(e.f,{day:'numeric',month:'long'})}, `:''}${esc([e.h,e.l].filter(Boolean).join(', '))}</span></div>${imageE(e)}</a></li>`).join('')}
const avenir=()=>{const {iso,m}=paris(),L=[];for(const f of D.films)for(const [d,h,v] of f.seances)if(d>iso||d===iso&&mn(h.replace('h',':'))>=m)L.push({d,h,v,f});return L.sort((a,b)=>(a.d+a.h).localeCompare(b.d+b.h))};
const seances=(L,jour)=>L.map(s=>`<li><a href="#${s.f.id}"><time>${esc(hh(s.h.replace('h',':')))}</time><span>${esc(jour===2?jl(s.d):s.f.t)}<small>${jour===1?jl(s.d)+(s.v?', ':''):''}${esc(s.v)}</small></span></a></li>`).join('');

// Une page du site, un thème ou l'annuaire
function page(h){const P=$('page');P.onclick=P.onchange=null;
  if(h.startsWith('c-'))return fiche(P,h.slice(2));
  if(h==='associations')return assos(P);
  if(h.startsWith('r-')){const r=h.slice(2),L=D.pages.filter(p=>p.r===r).sort((a,b)=>(b.u==='/vos-demarches')-(a.u==='/vos-demarches'));if(!L.length)return perdu(P);
    P.innerHTML=`<h1>${esc(D.rubriques[r])}</h1><ul class="liste">${L.map(p=>p.u==='/vos-demarches'?p.s.map((s,i)=>s.t?rang(p.id,s.t,'',` data-s="${i}"`):'').join(''):rang(p.id,p.t,p.ad||p.s.filter(s=>s.t).map(s=>s.t).slice(0,3).join(', '))).join('')}</ul>`;return}
  const p=PAR[h];if(!p)return perdu(P);
  const itin=p.geo?`https://www.openstreetmap.org/directions?to=${p.geo[0]}%2C${p.geo[1]}`:'';
  P.innerHTML=`<h1>${esc(p.t)}</h1>${etoile(p.id,p.t)}`
   +(p.k==='actus'&&p.d?`<p class="pt">Publié le ${long(p.d)}</p>`:'')
   +(p.k==='agenda'?`<div class="infos genre-l">${imageE(p)}<div><p>${esc(jl(p.d))}${p.f?' au '+esc(jl(p.f)):''}${p.h?', '+esc(p.h):''}</p>${p.l||p.ad?`<p>${esc([p.l,p.ad].filter(Boolean).join(', '))}</p>`:''}</div></div>`:'')
   +(p.k!=='agenda'&&(p.ad||p.tel||itin)?`<div class="infos">${p.ad?`<p>${esc(p.ad)}</p>`:''}<div class="acts">${p.tel?`<a class="btn" href="${esc(tel(p.tel))}">Appeler le ${esc(p.tel)}</a>`:''}${itin?`<a class="btn" href="${itin}" ${ext}>Itinéraire</a>`:''}</div></div>`:'')
   +p.s.map((s,i)=>s.t?`<details id="s${i}"><summary><span>${esc(s.t)}</span></summary><div class="texte" data-i="${i}"></div></details>`:`<div class="texte" data-i="${i}"></div>`).join('')
   +(p.seances?`<h2>Séances</h2><ul class="seances">${seances(avenir().filter(x=>x.f===p),2)||'<li><p>Plus de séance annoncée.</p></li>'}</ul>`:'')
   +`<div class="acts" style="margin-top:22px">${p.form?`<a class="btn plein" href="${esc(VILLE+p.u)}" ${ext}>Remplir le formulaire sur voreppe.fr</a>`:''}<a class="btn" href="${esc(VILLE+p.u)}" ${ext}>Voir la page d’origine</a></div><p class="pt">Source : voreppe.fr, page lue le ${long(D.releve)}.</p>`;
  for(const e of P.querySelectorAll('[data-i]'))e.append(net(p.s[e.dataset.i].h))}
const perdu=P=>{P.innerHTML='<h1>Page introuvable</h1><p>Elle a peut-être été retirée du site de la ville.</p><a class="btn" href="#services">Voir toutes les infos</a>'};
function assos(P){const C=[...new Set(D.assos.map(a=>a.c))].sort((a,b)=>a.localeCompare(b,'fr'));let c='';
  P.innerHTML=`<h1>Associations</h1><input class="filtre" id="qa" type="search" placeholder="Judo, chorale, jardin…" aria-label="Chercher une association" autocomplete="off"><div class="puces" id="ca" role="group" aria-label="Filtrer par catégorie"></div><p class="pt" id="na" role="status"></p><div id="la"></div>`;
  const maj=()=>{const m=mots($('qa').value),L=D.assos.filter(a=>(!c||a.c===c)&&m.every(w=>sans([a.t,a.p,a.c].join(' ')).includes(w)));
    $('ca').innerHTML=['',...C].map(x=>`<button type="button" data-c="${esc(x)}" aria-pressed="${x===c}">${esc(x||'Toutes')}</button>`).join('');
    $('na').textContent=L.length?`${L.length} association${L.length>1?'s':''}. Le contact est sur la fiche de la ville.`:'Aucune association trouvée.';
    $('la').innerHTML=L.map(a=>`<div class="asso"><b>${esc(a.t)}</b><small>${esc(a.c)}</small>${a.p?`<p>${esc(a.p)}</p>`:''}<a href="${esc(a.u)}" ${ext}>Fiche et contact</a>${/^https?:/.test(a.w)?`<a href="${esc(a.w)}" ${ext}>Site de l’association</a>`:''}${etoile(a.u,a.t)}</div>`).join('')};
  $('ca').onclick=e=>{const b=e.target.closest('button');if(b){c=b.dataset.c;maj();[...$('ca').children].find(x=>x.dataset.c===c).focus()}};$('qa').oninput=maj;if(voulu){$('qa').value=voulu;voulu=''}maj()}
let voulu='';

// Recherche dans toute l'appli : le titre compte plus que le texte
const VIDE=new Set('le la les un une des du de et a au aux en pour par sur mon ma mes son sa l d'.split(' '));
const mots=q=>{const L=sans(q).split(/[^a-z0-9]+/).filter(Boolean),u=L.filter(w=>!VIDE.has(w));return(u.length?u:L).map(w=>w.length>4?w.replace(/s$/,''):w)};
function indexe(){index.push({t:'Mes commerçants',s:'Démonstration',h:'commerces',a:' mes commercants',b:' commerce commerces boutique magasin fidelite carte promotion'},{t:'Mes signalements',s:'Démonstration',h:'signalements',a:' mes signalements',b:' signaler signalement probleme voirie proprete'},{t:'Réponses de la ville',s:'Signalements, démonstration',h:'reponses',a:' reponses de la ville',b:' signalement reponse mairie service'});const aj=(t,s,h,x,i)=>index.push({t,s,h,i,a:' '+sans(t),b:' '+sans(x)});
  for(const p of D.pages)p.s.forEach((s,i)=>aj(s.t||p.t,s.t?p.t:D.rubriques[p.r],p.id,(p.k2||'')+' '+(s.t?p.t+' ':'')+(p.ad||'')+' '+brut(s.h),s.t?i:null)),p.s.length||aj(p.t,D.rubriques[p.r],p.id,p.ad||'',null);
  const auj=paris().iso;
  for(const a of D.actus)aj(a.t,'Actualité'+(a.d?', '+long(a.d):''),a.id,a.s.map(s=>brut(s.h)).join(' '),null);
  for(const e of D.agenda)if((e.f||e.d)>=auj)aj(e.t,'Agenda, '+jl(e.d),e.id,e.s.map(s=>brut(s.h)).join(' ')+' '+(e.l||''),null);
  for(const f of D.films)if(f.seances.some(s=>s[0]>=auj))aj(f.t,'Cinéma Le Cap',f.id,'film '+f.s.map(s=>brut(s.h)).join(' '),null);
  for(const a of D.assos)index.push({t:a.t,s:'Association, '+a.c,h:'associations',as:a.t,a:' '+sans(a.t),b:' association '+sans(a.p+' '+a.c)})}
function cherche(){const m=mots($('q').value),on=m.length>0;$('res').hidden=!on;$('tout').hidden=on;if(!on){$('rien').textContent='';return}
  const N=D.numeros.filter(n=>m.every(w=>(' '+sans(n.n+' '+(n.i||''))).includes(' '+w)));
  const L=index.map(x=>{let n=0;for(const w of m){const k=x.a.includes(' '+w)?12:x.a.includes(w)?6:x.b.includes(' '+w)?2:x.b.includes(w)&&w.length>3?1:0;if(!k)return null;n+=k}return{x,n}}).filter(Boolean).sort((a,b)=>b.n-a.n);
  $('res').innerHTML=N.map(n=>`<li><a href="${esc(tel(n.t))}"><span>${esc(n.n)}<small>Appeler le ${esc(n.t)}</small></span></a></li>`).join('')+L.slice(0,40).map(({x})=>rang(x.h,x.t,x.s,(x.i!=null?` data-s="${x.i}"`:'')+(x.as?` data-as="${esc(x.as)}"`:''))).join('');
  const t=N.length+L.length;$('rien').textContent=t?`${t} résultat${t>1?'s':''}${L.length>40?', les 40 premiers sont affichés':''}`:'Rien trouvé. Essayez un autre mot, ou appelez la mairie au 04 76 50 47 47.'}
$('res').addEventListener('click',e=>{voulu=e.target.closest('[data-as]')?.dataset.as||''});

function demarre(d){D=d;const auj=paris().iso;
  for(const k of ['pages','actus','agenda','films'])for(const p of D[k])PAR[p.id]=Object.assign(p,{k2:p.k,k});
  $('releve').textContent=long(D.releve)+(!window.claude&&Date.parse(auj)-Date.parse(D.releve)>1.5*864e5?' (mise à jour en retard)':'');
  if(D.mairie){const majE=()=>{const [o,t]=etat(D.mairie);if($('etat').textContent!==t)$('etat').textContent=t;$('etat').classList.toggle('ok',o)};majE();setInterval(majE,30000)}else $('etat').hidden=$('bm').hidden=true;
  $('actus').innerHTML=D.actus.map(a=>rang(a.id,a.t,[a.x,a.d&&long(a.d)].filter(Boolean).join('. '))).join('');
  // Agenda et cinéma
  const A=D.agenda.filter(e=>(e.f||e.d)>=auj),vide=`<li><p>Aucun rendez-vous à venir dans ce relevé. <a href="${VILLE}/agenda" ${ext}>Voir l’agenda sur voreppe.fr</a></p></li>`;
  $('proch').innerHTML=dates(A.slice(0,4))||vide;
  let cat='';const cats=['',...new Set(A.map(e=>e.c||'Autres'))];
  const majA=()=>{$('cats').innerHTML=cats.map(c=>`<button type="button" data-c="${esc(c)}" aria-pressed="${c===cat}">${esc(c||'Tout')}</button>`).join('');$('agenda').innerHTML=dates(A.filter(e=>!cat||(e.c||'Autres')===cat))||vide};majA();
  $('cats').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.c;majA();[...$('cats').children][cats.indexOf(cat)].focus()}};
  const S=avenir(),J=[...new Set(S.map(s=>s.d))].slice(0,10);let jr=J[0];const rienC='<li><p>Aucune séance à venir dans ce relevé.</p></li>';
  $('cine0').innerHTML=seances(S.slice(0,3),1)||rienC;
  const majC=()=>{$('jours').innerHTML=J.map(j=>`<button type="button" data-j="${j}" aria-pressed="${j===jr}">${j===auj?'Aujourd’hui':fmt(j,{weekday:'short',day:'numeric',month:'short'})}</button>`).join('');$('seances').innerHTML=seances(S.filter(s=>s.d===jr))||rienC};majC();
  $('jours').onclick=e=>{const b=e.target.closest('button');if(b){jr=b.dataset.j;majC();[...$('jours').children][J.indexOf(jr)].focus()}};
  // Infos
  const nb=r=>D.pages.filter(p=>p.r===r);
  $('themes').innerHTML=Object.entries(D.rubriques).filter(([r])=>nb(r).length).map(([r,t])=>rang('r-'+r,t,nb(r).slice(0,3).map(p=>p.t).join(', '))).join('')+rang('associations','Associations',`${D.assos.length} associations, par catégorie`)+rang('commerces','Mes commerçants','Fidélité et promotions, en démonstration');
  $('urg').innerHTML=D.numeros.filter(x=>x.g).map(x=>`<a href="${esc(tel(x.t))}"><strong>${esc(x.t)}</strong>${esc(x.n)}</a>`).join('');
  $('tels').innerHTML=D.numeros.filter(x=>!x.g).map(x=>`<li><a href="${esc(tel(x.t))}"><span>${esc(x.n)}${x.i?`<small>${esc(x.i)}</small>`:''}</span><strong>${esc(x.t)}</strong></a></li>`).join('');
  indexe();$('q').oninput=cherche;
  $('ch-accueil').onsubmit=e=>{e.preventDefault();$('q').value=$('q0').value;cherche();clic=true;location.hash='services'};
  if(D.mairie)$('hor').innerHTML=D.mairie.map((p,i)=>`<div${i===sem(auj)?' class="auj"':''}><dt>${JOURS[i]}</dt><dd>${i===sem(auj)&&ferie(auj)?'Fermée, jour férié':p.map(s=>s.split('-').map(hh).join(' à ')).join(', ')||'Fermée'}</dd></div>`).join('');
  signal(D.signal);va()}

// Info flash : lue dans info-flash.txt, modifiable à la main. Sans titre, sans date de fin lisible ou une fois la date passée, rien ne s'affiche.
let infoF=null;
function flash(){const f=infoF||{},k=finF(f),B=$('flash'),on=actif(f);
  if(f.titre&&!k)console.warn('Info flash masquée : date de fin illisible');
  const al=sans(f.type)==='alerte',t=on?`${ico(al?I.signaler:I.alerte)}<div><small>Info flash</small><h2>${esc(f.titre)}</h2>${f.texte?`<p>${esc(f.texte)}</p>`:''}${/^https?:\/\//i.test(f.lien||'')?`<a href="${esc(f.lien)}" ${ext}>En savoir plus</a>`:''}${f.source?`<small class="src">Source : ${esc(f.source)}</small>`:''}</div>`:'';
  B.classList.toggle('al',al);B.hidden=!on;if(B.dataset.t!==t){B.dataset.t=t;B.innerHTML=t}}
const lireF=()=>fetch('info-flash.txt',{cache:'no-cache'}).then(r=>r.ok?r.text():'').then(t=>{infoF=NOTIFS.litF(t)}).catch(()=>{infoF??={}}).then(()=>meteo());
lireF();setInterval(flash,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)lireF()});

// Météo : prévisions Open-Meteo, vigilance officielle relevée par le robot du dépôt (.github/workflows/vigilance.yml).
// Dans Claude, aucun appel extérieur n'est possible : l'appli lit une copie datée, meteo-copie.json.
const PREV='https://api.open-meteo.com/v1/forecast?latitude=45.2975&longitude=5.6378&timezone=Europe%2FParis&forecast_days=6&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m,is_day&hourly=temperature_2m,weather_code,precipitation_probability,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,precipitation_probability_max,wind_gusts_10m_max';
const VIGI='https://raw.githubusercontent.com/lacostelucasmaker/Ville-Test/donnees/vigilance.json',OFFI='https://vigilance.meteofrance.fr/fr/isere';
const NIV={2:'jaune',3:'orange',4:'rouge'},H=36e5,FRAIS=6*H;
const nuee='<path d="M7 17a4 4 0 0 1-.5-8A6 6 0 0 1 18 8.500a4.300 4.300 0 0 1-.5 8.500z"/>',haut='<path d="M7 14a4 4 0 0 1-.5-8A6 6 0 0 1 18 5.500a4.300 4.300 0 0 1-.5 8.500z"/>';
const TEMPS={soleil:'<circle cx="12" cy="12" r="4.500"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300 19 19M19 5l-1.700 1.700M6.700 17.300 5 19"/>',lune:'<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
  voile:'<path d="M8 6.500a4 4 0 0 1 7-1M9 1.500v1M3.500 5l.8.6M15 2.500l-.6.8"/><path d="M7 19a4 4 0 0 1-.5-8A6 6 0 0 1 18 10.500a4.300 4.300 0 0 1-.5 8.500z"/>',nuage:nuee,brume:haut+'<path d="M4 18h16M7 21.500h10"/>',
  pluie:haut+'<path d="m8 17-1 4M12.500 17l-1 4M17 17l-1 4"/>',neige:haut+'<path d="M8 18h.01M12 18h.01M16 18h.01M10 21.500h.01M14 21.500h.01" stroke-width="3"/>',orage:haut+'<path d="m13 13-3 4.500h4L11 22"/>'};
// Codes météo de l'OMM
function ciel(c,j=1){const L=[[0,j?'soleil':'lune',j?'Ensoleillé':'Ciel dégagé'],[1,j?'soleil':'lune','Peu nuageux'],[2,'voile','Partiellement nuageux'],[3,'nuage','Couvert'],[48,'brume','Brouillard'],[55,'pluie','Bruine'],[57,'pluie','Bruine verglaçante'],[61,'pluie','Pluie faible'],[63,'pluie','Pluie'],[65,'pluie','Forte pluie'],[67,'pluie','Pluie verglaçante'],[71,'neige','Neige faible'],[73,'neige','Neige'],[75,'neige','Forte neige'],[77,'neige','Neige en grains'],[82,'pluie','Averses'],[86,'neige','Averses de neige'],[99,'orage','Orage']];
  const x=typeof c==='number'&&L.find(l=>c<=l[0]);return x?{i:TEMPS[x[1]],k:x[1],t:x[2]}:{i:TEMPS.nuage,k:'nuage',t:'Temps non précisé'}}
let MT={};if(!window.claude)try{MT=JSON.parse(localStorage.getItem('voreppe-meteo'))||{}}catch{}
const deg=x=>typeof x==='number'?`${Math.round(x)||0}°`.replace('-','−'):'?',nb=x=>String(Math.round(x*10)/10).replace('.',',');
const quand=d=>{const {iso,m}=paris(new Date(d)),a=paris().iso,h=`${m/60|0}h${m%60?String(m%60).padStart(2,0):''}`;return`${iso===a?'aujourd’hui':iso===jour(a,1)?'demain':iso===jour(a,-1)?'hier':fmt(iso,{weekday:'long',day:'numeric',month:'long'})} à ${h}`};
const alertes=()=>(MT.v?.alertes||[]).filter(a=>NIV[a.niveau]&&Date.parse(a.fin)>Date.now()).sort((a,b)=>b.niveau-a.niveau||Date.parse(a.debut)-Date.parse(b.debut)||(a.phenomene==='Avalanches')-(b.phenomene==='Avalanches'));
const vFrais=()=>Date.now()-Date.parse(MT.v?.lu)<FRAIS;
// Le flux donne des journées, pas l'heure exacte du début : on n'affiche donc que les jours
const jourV=d=>{const a=paris().iso;return d===a?'aujourd’hui':d===jour(a,1)?'demain':fmt(d,{weekday:'long',day:'numeric',month:'long'})};
const periode=a=>{const t=paris().iso,d=paris(new Date(a.debut)).iso,f=paris(new Date(Date.parse(a.fin)-1)).iso,x=d<t?t:d,y=jourV(x);return y[0].toUpperCase()+y.slice(1)+(f>x?` et jusqu’à ${jourV(f)} inclus`:'')};
function meteo(){const A=alertes(),p=MT.p,h=p?.hourly,vu=`Relevé ${quand(MT.v?.lu||0)}`,ok=vFrais();
  // Bandeau : la vigilance avalanches jaune concerne la montagne, elle reste dans la fenêtre météo
  // Une info flash « Vigilance... » en cours remplace le bandeau, sauf si la vigilance officielle est à un niveau plus grave
  const B=$('vigi'),nf=!infoF?9:actif(infoF)?NOTIFS.nivF(infoF):0,b=A.filter(a=>a.niveau>nf).filter(a=>a.niveau>2||a.phenomene!=='Avalanches'),n=b[0]?.niveau,q=b.filter(a=>a.niveau===n&&a.debut===b[0].debut);
  const t=n?`${ico(I.signaler)}<span><b>Vigilance ${NIV[n]} en Isère : ${esc([...new Set(q.map(a=>a.phenomene.toLowerCase()))].join(', '))}</b><small>${esc(periode(q[0]))}. ${ok?vu:'À vérifier, r'+vu.slice(1)}.</small></span>`:'';
  B.hidden=!n;B.className='vigi n'+(n||'');if(B.dataset.t!==t){B.dataset.t=t;B.innerHTML=t}
  flash();
  // Bouton de l'accueil : température seulement si la prévision a moins de 3 heures
  const c=p?.current,now=Date.now()-MT.pl<3*H&&c,x=now&&ciel(c.weather_code,c.is_day);
  $('meteo').innerHTML=(x?`<span class="t-${x.k}">${ico(x.i)}</span><b>${deg(c.temperature_2m)}</b>${x.t}`:ico(TEMPS.voile)+'Météo')+(A[0]?`<i class="pt-v n${A[0].niveau}"></i><span class="inv">, vigilance ${NIV[A[0].niveau]}</span>`:'');
  paysage(now);
  // Fenêtre
  let o='<h3>Vigilance officielle, Isère</h3>';
  if(!MT.v)o+='<p>La vigilance n’a pas pu être lue. Consultez le site officiel.</p>';
  else{if(!ok)o+=`<p><b>À vérifier : dernier relevé ${esc(quand(MT.v.lu))}.</b></p>`;
    o+=A.length?`<ul class="vigis">${[...new Set(A.map(a=>a.niveau+periode(a)))].map(k=>{const g=A.filter(a=>a.niveau+periode(a)===k),t=[...new Set(g.map(a=>a.phenomene.toLowerCase()))].join(', ');return`<li class="n${g[0].niveau}"><b>${esc(periode(g[0]))} : vigilance ${NIV[g[0].niveau]}</b><span>${esc(t[0].toUpperCase()+t.slice(1))}</span></li>`}).join('')}</ul>`:ok?'<p>Aucune vigilance jaune, orange ou rouge.</p>':'';
    if(ok)o+=`<p class="pt">${esc(vu)}. Heures précises sur le site officiel.</p>`}
  o+=`<a class="btn" href="${OFFI}" ${ext}>Voir la vigilance Météo-France</a>`;
  const {iso,m}=paris(),heure=`${iso}T${String(m/60|0).padStart(2,0)}:00`,D0=p?.daily,di=D0?D0.time.indexOf(iso):-1;
  if(di<0)o+='<h3>Prévisions</h3><p>Prévisions indisponibles pour le moment. Vérifiez votre connexion.</p>';
  else{const detail=i=>[D0.snowfall_sum[i]>=.1?`Neige ${nb(D0.snowfall_sum[i])} cm`:'',D0.precipitation_sum[i]>=.1?`${D0.snowfall_sum[i]>=.1?'précipitations':'Pluie'} ${nb(D0.precipitation_sum[i])} mm`:'Sans pluie',D0.wind_gusts_10m_max[i]>=40?`rafales ${Math.round(D0.wind_gusts_10m_max[i])} km/h`:''].filter(Boolean).join(', ');
    const y=x||ciel(D0.weather_code[di]);
    o+=`<h3>Aujourd’hui</h3><div class="auj-m"><span class="t-${y.k}">${ico(y.i)}</span>${x?`<strong>${deg(c.temperature_2m)}</strong>`:''}<div><b>${y.t}</b><span>${deg(D0.temperature_2m_min[di])} à ${deg(D0.temperature_2m_max[di])}${x?`, ressenti ${deg(c.apparent_temperature)}`:''}</span><span>${detail(di)}</span></div></div>`;
    const k=h.time.findIndex(t=>t>=heure);
    if(k>=0)o+=`<ol class="heures" tabindex="0" aria-label="Prochaines heures">${h.time.slice(k,k+24).map((t,j)=>{const z=ciel(h.weather_code[k+j],h.is_day[k+j]),r=h.precipitation_probability[k+j];return`<li><span>${+t.slice(11,13)}h</span><span class="t-${z.k}" role="img" aria-label="${z.t}" title="${z.t}">${ico(z.i)}</span><b>${deg(h.temperature_2m[k+j])}</b><small>${r>=10?`${r} %`:''}</small></li>`}).join('')}</ol><p class="pt">Le pourcentage est le risque de pluie ou de neige.</p>`;
    const S=D0.time.map((d,i)=>i).filter(i=>i>di);
    if(S.length)o+=`<h3>Jours suivants</h3><ul class="jours-m">${S.map(i=>{const z=ciel(D0.weather_code[i]);return`<li><b>${D0.time[i]===jour(iso,1)?'Demain':fmt(D0.time[i],{weekday:'long',day:'numeric'})}</b><span class="t-${z.k}">${ico(z.i)}</span><span>${z.t}<small>${detail(i)}</small></span><strong>${deg(D0.temperature_2m_min[i])} / ${deg(D0.temperature_2m_max[i])}</strong></li>`}).join('')}</ul>`;
    o+=`<p class="pt">Prévisions ${window.claude?'copiées':'reçues'} ${esc(quand(MT.pl))}.</p>`}
  const F=$('m-corps');if(F.dataset.t!==o){const g=F.querySelector('.heures')?.scrollLeft||0;F.dataset.t=o;F.innerHTML=o;const l=F.querySelector('.heures');if(l)l.scrollLeft=g}}
// Paysage selon le temps qu'il fait à Voreppe (prévision, pas la vigilance de l'Isère). Sans relevé de moins de 3 heures, il reste neutre.
// Aperçu : dans la fenêtre météo, ou ?apercu=soleil, nuages, couvert, brouillard, pluie, neige, orage ou vent à la fin de l'adresse.
const APERCUS={soleil:['Ciel clair',0],nuages:['Nuages',2],couvert:['Couvert',3],brouillard:['Brouillard',45],pluie:['Pluie',63],neige:['Neige',73],orage:['Orage',95],vent:['Vent',1,70]};
let essai=new URLSearchParams(location.search).get('apercu');if(!Object.hasOwn(APERCUS,essai))essai=null;
{const svg=document.querySelector('.hero>svg'),seme=(n,g,f)=>{const r=()=>(g=g*16807%2147483647)/2147483647;return Array.from({length:n},()=>{const x=r()*1400-100|0,y=r()*600|0;return f(x,y-600)+f(x,y)}).join('')};
  // Plafond bas : deux bandes de nuages au bord arrondi. Ciel voilé : trois nuages de plus, dont un devant le soleil
  const bande=(y,L)=>`M1400-40V${y}`+L.map((w,i)=>`a${w*.56|0} ${w*.5|0} 0 0 1-${w} ${i%2?14:-14}`).join('')+'V-40z',nuage='M10 40a18 18 0 0 1 14-29 30 30 0 0 1 56-4 22 22 0 0 1 34 14 14 14 0 0 1 2 27H22a14 14 0 0 1-12-8z';
  svg.querySelector('.n2').insertAdjacentHTML('afterend',`<g class="voiles">${[[735,92,1.05],[380,40,1.3],[960,70,1.5],[90,120,1.2],[520,178,.8]].map(([x,y,s])=>`<path transform="translate(${x} ${y}) scale(${s})" d="${nuage}"/>`).join('')}</g><g class="plafond"><path opacity=".55" d="${bande(112,[190,240,170,260,210,180,230,200])}"/><path d="${bande(62,[230,170,250,190,220,260,180,210])}"/></g>`);
  svg.querySelector('.para').insertAdjacentHTML('beforebegin','<path class="eclair" transform="translate(95 95)" fill="#FFF3B0" d="M702 120 660 206h26l-22 66 62-88h-28l30-64z"/>');
  // Deux copies l'une sur l'autre : la couche descend de 600 et recommence sans saut
  const couche=(k,i,n,f)=>`<g class="chute ${k} l${i}"><path d="${seme(n,i*7919+n,f)}"/></g>`,goutte=(x,y)=>`M${x} ${y}l-3 17`,flocon=(x,y)=>`M${x} ${y}h0`;
  svg.insertAdjacentHTML('beforeend','<g class="brumes">'+[[150,.55],[300,.75],[430,.6]].map(([y,o],i)=>`<path class="nappe b${i}" opacity="${o}" fill="url(#brume)" d="M-200 ${y}h1600v170H-200z"/>`).join('')+'</g>'+[1,2,3].map(i=>couche('goutte',i,70,goutte)+couche('flocon',i,120,flocon)).join('')+[[210,0],[330,-2.2],[270,-4.1],[400,-5.3]].map(([y,a])=>`<path class="souffle" style="--a:${a}s" d="M0 ${y}h120q26 0 26-16t-16-14q-13 1-12 13M30 ${y+16}h150"/>`).join('')+'<path class="lueur" fill="#fff" d="M0 0h1200v600H0z"/>');
  svg.querySelector('defs').insertAdjacentHTML('beforeend','<linearGradient id="brume" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--br)" stop-opacity="0"/><stop offset=".5" stop-color="var(--br)"/><stop offset="1" stop-color="var(--br)" stop-opacity="0"/></linearGradient>');
  ['#E8483F','#F4B942','#2F7FC1','#2FA866','#8A5BC7'].forEach((c,i)=>svg.querySelectorAll('.va .p:not(.court) .corps')[i]?.insertAdjacentHTML('beforeend',`<g class="parapluie"><path d="M5-22V-56" stroke="#33302B" stroke-width="1.6"/><path fill="${c}" d="M-13-46Q-11-58 4-59 19-58 21-46 16-49 10-46 4-49-2-46-8-49-13-46z"/></g>`));
  $('m-temps').innerHTML=[['','Temps réel'],...Object.entries(APERCUS).map(([k,v])=>[k,v[0]])].map(([k,t])=>`<button type="button" data-k="${k}">${t}</button>`).join('')}
function paysage(c){const e=APERCUS[essai],code=e?e[1]:c?.weather_code,k=typeof code==='number'?ciel(code).k:'',h=document.querySelector('.hero').dataset;
  h.temps=k==='soleil'?'clair':k;h.force=[65,67,75,82,86].includes(code)?3:[51,56,61,66,71,77,80,85].includes(code)?1:2;h.vent=(e?e[2]:c?.wind_gusts_10m)>=50?1:0;
  $('m-reel').hidden=!e;if(e){$('m-reel').innerHTML=`Aperçu : ${e[0].toLowerCase()}${ico('<path d="M6 6l12 12M18 6 6 18"/>')}`;$('m-reel').setAttribute('aria-label',`Aperçu : ${e[0].toLowerCase()}. Revenir au temps réel`)}
  for(const b of $('m-temps').children)b.setAttribute('aria-pressed',b.dataset.k===(essai||''))}
$('m-temps').onclick=e=>{const b=e.target.closest('button');if(!b)return;essai=b.dataset.k||null;meteo();$('m-fen').close();document.querySelector('main').scrollTop=0};
$('m-reel').onclick=()=>{essai=null;meteo();$('meteo').focus()};
const lit=u=>fetch(u,{cache:'no-cache',signal:AbortSignal.timeout?.(15000)}).then(r=>{if(!r.ok)throw r.status;return r.json()});
let enCours=0;
async function lireM(){if(Date.now()-enCours<6e4)return;enCours=Date.now();
  if(window.claude)await lit('meteo-copie.json').then(x=>{MT=x}).catch(()=>{});
  else{await Promise.all([Date.now()-MT.pl<15*6e4||lit(PREV).then(p=>{if(p.daily&&p.hourly&&p.current){MT.p=p;MT.pl=Date.now()}}),lit(VIGI).then(v=>{if(Array.isArray(v.alertes)&&Date.parse(v.lu))MT.v=v})].map(q=>Promise.resolve(q).catch(e=>console.warn('Météo non rafraîchie',e))));
    // Prévisions du robot en secours, si elles sont plus récentes que celles du téléphone
    const v=MT.v;if(v?.p?.daily&&v.p.hourly&&v.p.current&&!(MT.pl>=v.pl)){MT.p=v.p;MT.pl=v.pl}
    try{localStorage.setItem('voreppe-meteo',JSON.stringify(MT))}catch{}}
  meteo()}
$('meteo').onclick=$('vigi').onclick=()=>{meteo();$('m-fen').showModal();$('m-fen').scrollTop=0;lireM()};
$('m-ferme').onclick=()=>$('m-fen').close();$('m-fen').onclick=e=>{if(e.target===$('m-fen'))$('m-fen').close()};
meteo();lireM();setInterval(()=>{if(document.hidden)return;meteo();if(Date.now()-enCours>15*6e4)lireM()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){meteo();lireM()}});

// Mon compte : tout reste dans la mémoire de l'appareil, rien n'est envoyé
const CLE='voreppe-compte';
function moi(){let m={};try{m=JSON.parse(localStorage.getItem(CLE))||{}}catch{}return{nom:String(m.nom||''),ad:String(m.ad||''),fav:Array.isArray(m.fav)?m.fav:[],sig:Array.isArray(m.sig)?m.sig:[]}}
const garder=m=>{try{localStorage.setItem(CLE,JSON.stringify(m));return true}catch{return false}};
const PLEIN='Impossible d’enregistrer sur cet appareil. La navigation privée peut en être la cause.';
const ETOILE='<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1.100 5.900-5.300-2.900-5.300 2.900 1.100-5.900L3.500 9.700l5.900-.8z"/>';
const favori=id=>moi().fav.some(f=>f.id===id);
function bascule(id,t){const m=moi(),i=m.fav.findIndex(f=>f.id===id);i<0?m.fav.push({id,t}):m.fav.splice(i,1);return garder(m)}
const etoile=(id,t)=>{const on=favori(id);return`<button type="button" class="etoile" data-fav="${esc(id)}" data-t="${esc(t)}" aria-pressed="${on}" aria-label="Favori : ${esc(t)}">${ico(ETOILE)}<span>${on?'Dans mes favoris':'Ajouter à mes favoris'}</span></button>`};
addEventListener('click',e=>{const b=e.target.closest?.('[data-fav]');if(!b)return;
  if(!bascule(b.dataset.fav,b.dataset.t)){b.querySelector('span').textContent=PLEIN;return}
  const on=favori(b.dataset.fav);b.setAttribute('aria-pressed',on);b.querySelector('span').textContent=on?'Dans mes favoris':'Ajouter à mes favoris';bonjour()});
// Un favori retrouve sa page, sa prochaine date, ou signale qu'il a disparu du site
function suivi(f){const auj=paris().iso;
  if(f.id.startsWith('http'))return D.assos.some(a=>a.u===f.id)?{...f,h:'associations',x:'Association',as:f.t}:{...f,x:'N’est plus sur le site de la ville'};
  const p=PAR[f.id];if(!p)return{...f,x:'N’est plus sur le site de la ville'};
  const o={...f,t:p.t,h:p.id};
  if(p.k==='agenda')return(p.f||p.d)>=auj?{...o,d:p.d<auj?auj:p.d,x:p.d<auj?'En cours, jusqu’au '+long(p.f):[jl(p.d),p.h].filter(Boolean).join(', ')}:{...o,x:'Passé, '+long(p.f||p.d)};
  if(p.k==='films'){const s=avenir().find(x=>x.f===p);return s?{...o,d:s.d,x:`Prochaine séance ${jl(s.d)} à ${hh(s.h.replace('h',':'))}`}:{...o,x:'Plus de séance annoncée'}}
  return{...o,x:p.k==='actus'?'Actualité':D.rubriques[p.r]}}
const suivis=()=>moi().fav.map(suivi).sort((a,b)=>(a.d||'9').localeCompare(b.d||'9'));
function bonjour(){const m=moi(),p=D&&suivis().find(f=>f.d);$('bonjour').hidden=!m.nom&&!p;
  $('bonjour').innerHTML=`${ico(I.compte)}<span>${m.nom?'Bonjour '+esc(m.nom):'Mon compte'}<small>${p?esc(p.t+' : '+p.x):'Ouvrir mon espace'}</small></span>`}
// Les vrais comptes en ligne : adresse relevée sur le site de la ville, sinon la page qui en parle
const COMPTES=[['Espace Famille','Cantine, périscolaire, petite enfance','espacefamille.','p-inscriptions-restauration-scolaire-periscolaire'],['Médiathèque','Réseau de lecture du Pays Voironnais','biblio-paysvoironnais.','p-les-equipements-mediatheque-stravinsky'],['École de musique','Inscriptions et réinscriptions','imuse-saiga','p-les-equipements-ecole-de-musique'],['Guichet d’urbanisme','Déposer et suivre un dossier de travaux','gnau','p-urbanisme']];
function comptes(){return COMPTES.map(([t,s,cle,id])=>{const p=PAR[id];if(!p)return'';
  const u=p.s.flatMap(x=>[...new DOMParser().parseFromString(x.h,'text/html').querySelectorAll('a[href^="https://"]')].map(a=>a.href)).find(u=>new URL(u).hostname.includes(cle));
  return`<li><a ${u?`href="${esc(u)}" ${ext}`:`href="#${id}"`}><span>${esc(t)}<small>${esc(s)}</small></span></a></li>`}).join('')}
function compte(dit=''){const m=moi(),F=D?suivis():[];
  $('salut').textContent=m.nom?`Bonjour ${m.nom}`:'Mon compte';
  $('dit-compte').textContent=dit;$('nom').value=m.nom;$('ad').value=m.ad;
  $('favs').innerHTML=F.map(f=>`<li><${f.h?`a href="#${esc(f.h)}"${f.as?` data-as="${esc(f.as)}"`:''}`:'div'}>${{agenda:imageE,films:()=>imageE({c:'Cinéma'})}[PAR[f.h]?.k]?.(PAR[f.h])||''}<span>${esc(f.t)}<small>${esc(f.x)}</small></span></${f.h?'a':'div'}><button type="button" class="oter" data-oter="${esc(f.id)}" aria-label="Retirer ${esc(f.t)}">Retirer</button></li>`).join('')||'<li><p class="pt">Rien pour l’instant. Ouvrez un rendez-vous, un film, une association ou une page d’infos, puis touchez l’étoile.</p></li>';
  const S=sigs().filter(s=>s.moi);
  $('sigs').innerHTML=S.map(s=>carteS(s)).join('')+m.sig.map((s,i)=>`<details><summary><span>${esc(s.t)}<small>Préparé le ${esc(long(s.d))}</small></span></summary><pre>${esc(s.x)}</pre><div class="acts"><button type="button" class="btn" data-copie="${i}">Copier</button><button type="button" class="btn" data-jette="${i}">Supprimer</button></div></details>`).join('')||(S.length?'':'<p class="pt">Aucun. Vos signalements et leurs réponses apparaîtront ici.</p>');
  $('enligne').innerHTML=D?comptes():'';notifs();$('sur').hidden=true;$('efface').hidden=false}
const redit=t=>{compte(t);bonjour();$('dit-compte').focus()};
$('v-compte').addEventListener('click',async e=>{const b=e.target.closest('button,[data-as]');if(!b)return;const m=moi(),k=b.dataset;
  if(k.as)voulu=k.as;
  else if(k.oter){m.fav=m.fav.filter(f=>f.id!==k.oter);redit(garder(m)?'Favori retiré.':PLEIN)}
  else if(k.jette){m.sig.splice(+k.jette,1);redit(garder(m)?'Signalement supprimé.':PLEIN)}
  else if(k.copie){try{await navigator.clipboard.writeText(m.sig[+k.copie].x);b.textContent='Copié'}catch{b.textContent='Copie impossible'}}
  else if(b.id==='efface'){b.hidden=true;$('sur').hidden=false;$('non').focus()}
  else if(b.id==='non'){$('sur').hidden=true;$('efface').hidden=false;$('efface').focus()}
  else if(b.id==='oui'){let ok=true;try{localStorage.removeItem(CLE);localStorage.removeItem('voreppe-signal');localStorage.removeItem(CLEC);localStorage.removeItem(CLES);localStorage.removeItem(CLEN);ranger();pastille()}catch{ok=false}$('sig').reset();$('photo').onchange?.();neufS();redit(ok?'Votre espace est effacé de cet appareil.':PLEIN)}});
$('infos-moi').onsubmit=e=>{e.preventDefault();const m=moi();m.nom=$('nom').value.trim();m.ad=$('ad').value.trim();redit(garder(m)?'Enregistré sur cet appareil.':PLEIN)};

// Notifications : les choix vivent dans la page, une copie sert à l'arrière-plan (notifs.js). Rien n'est coché d'avance.
const CLEN='voreppe-notifs',ORDRE=['cine','scene','musique'];
const choixN=()=>{let c={};try{c=JSON.parse(localStorage.getItem(CLEN))||{}}catch{}return{themes:Array.isArray(c.themes)?c.themes:[],mairie:c.mairie===true}};
const regN=()=>window.claude||!('serviceWorker' in navigator)?Promise.resolve(null):navigator.serviceWorker.getRegistration().then(r=>r&&navigator.serviceWorker.ready).catch(()=>null);
const possible=()=>!window.claude&&'serviceWorker' in navigator&&'Notification' in window;
// Réveil en arrière-plan : Chrome sur Android, appli installée. C'est le téléphone qui décide du moment.
let reveil=false;
async function ranger(){const c=choixN(),on=c.mairie||c.themes.length>0;reveil=false;if(!possible())return;
  try{if(on)await NOTIFS.ecrit('choix',c);else await caches.delete(NOTIFS.BOITE);
    const g=await regN();if(!g?.periodicSync)return;
    if(!on){if((await g.periodicSync.getTags()).includes('notifs'))await g.periodicSync.unregister('notifs');return}
    if(Notification.permission==='granted'&&(await navigator.permissions.query({name:'periodic-background-sync'})).state==='granted'){await g.periodicSync.register('notifs',{minInterval:12*36e5});reveil=true}
  }catch(e){console.warn('Réveil en arrière-plan indisponible',e)}}
let vuN=0;const verifN=async force=>{if(!possible()||Notification.permission!=='granted'||!force&&Date.now()-vuN<6e5)return;vuN=Date.now();try{const g=await regN();if(g)await NOTIFS.verifier(g)}catch(e){console.warn('Notifications non vérifiées',e)}};
function etatN(){const ios=/iPhone|iPad/.test(navigator.userAgent);
  $('n-etat').textContent=window.claude?'Dans cette version, vos choix sont gardés mais aucune notification ne part. Elles fonctionnent dans l’appli installée sur le téléphone.'
    :!possible()?(ios?'Sur iPhone, installez d’abord l’appli : Partager, puis « Sur l’écran d’accueil ».':'Ce navigateur ne permet pas les notifications.')
    :Notification.permission==='denied'?'Les notifications sont bloquées pour cette appli. Autorisez-les dans les réglages du téléphone ou du navigateur, puis revenez ici.'
    :Notification.permission!=='granted'?'Votre téléphone demandera l’autorisation au premier choix.'
    :reveil?'Notifications autorisées. Appli fermée, le téléphone vérifie de temps en temps, sans horaire garanti.'
    :'Notifications autorisées. Pour l’instant, la vérification se fait à l’ouverture de l’appli.'+(matchMedia('(display-mode: standalone)').matches?'':' Installez l’appli pour que le téléphone puisse vérifier aussi quand elle est fermée.');
  $('n-essai').hidden=!possible()||Notification.permission!=='granted'}
function notifs(){const c=choixN(),m=com(),T=[...NOTIFS.GENRES].sort((a,b)=>(ORDRE.indexOf(a[0])+1||9)-(ORDRE.indexOf(b[0])+1||9)).concat([['autre','Autres rendez-vous']]);
  $('n-mairie').checked=c.mairie;
  $('n-themes').innerHTML=T.map(([k,n])=>`<label><input type="checkbox" data-theme="${k}"${c.themes.includes(k)?' checked':''}>${n}</label>`).join('');
  $('n-bons').innerHTML=BOUT.map(b=>`<label><input type="checkbox" data-bon="${b.id}"${accepte(m,b.id,'promo')?' checked':''}>${esc(b.t)}</label>`).join('');
  etatN();ranger().then(etatN)}
$('v-notifs').onchange=async e=>{const x=e.target,k=x.dataset,on=x.checked,dit=t=>$('n-dit').textContent=t;
  if(on&&possible()&&Notification.permission==='default')await Notification.requestPermission();
  if(on&&possible()&&Notification.permission!=='granted'){x.checked=false;etatN();return dit('Choix non enregistré : les notifications ne sont pas autorisées.')}
  let ok;
  if(k.bon){const m=com();m.accord[k.bon]={...m.accord[k.bon],promo:on};ok=gardeC(m)}
  else{const c=choixN();if(k.theme)c.themes=on?[...new Set([...c.themes,k.theme])]:c.themes.filter(t=>t!==k.theme);else c.mairie=on;
    try{localStorage.setItem(CLEN,JSON.stringify(c));ok=true}catch{ok=false}}
  if(!ok){x.checked=!on;return dit(PLEIN)}
  dit(on?'C’est noté. Décochez pour ne plus rien recevoir.':'C’est noté. Vous ne recevrez plus ces notifications.');
  await ranger();etatN();if(on&&!k.bon)verifN(true)};
$('n-essai').onclick=async()=>{const g=await regN();try{if(!g)throw 0;await NOTIFS.montre(g,{tag:'essai',t:'Notification d’essai',x:`Les notifications de ${NOM} fonctionnent sur ce téléphone.`,h:'compte',fort:true});$('n-dit').textContent='Notification envoyée. Regardez en haut de votre écran.'}catch{$('n-dit').textContent='Envoi impossible. Fermez puis rouvrez l’appli, et recommencez.'}};
ranger().then(()=>verifN());document.addEventListener('visibilitychange',()=>{if(!document.hidden){verifN();if(!$('v-compte').hidden)ranger().then(etatN)}});

// QR code version 2, correction M, masque 0 : 26 caractères au plus. Assez pour un numéro de carte.
function qr(txt){const N=25,M=[],F=[];for(let y=0;y<N;y++){M.push(Array(N).fill(0));F.push(Array(N).fill(0))}
  const mets=(x,y,v)=>{if(x>=0&&y>=0&&x<N&&y<N){M[y][x]=v?1:0;F[y][x]=1}};
  for(let i=0;i<N;i++){mets(6,i,i%2===0);mets(i,6,i%2===0)}
  for(const [a,b] of [[3,3],[N-4,3],[3,N-4]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const d=Math.max(Math.abs(x),Math.abs(y));mets(a+x,b+y,d!==2&&d!==4)}
  for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)mets(18+x,18+y,Math.max(Math.abs(x),Math.abs(y))!==1);
  const f=i=>0x5412>>i&1;for(let i=0;i<6;i++)mets(8,i,f(i));mets(8,7,f(6));mets(8,8,f(7));mets(7,8,f(8));for(let i=9;i<15;i++)mets(14-i,8,f(i));
  for(let i=0;i<8;i++)mets(N-1-i,8,f(i));for(let i=8;i<15;i++)mets(8,N-15+i,f(i));mets(8,N-8,1);
  const o=[...new TextEncoder().encode(txt)].slice(0,26),bits=('0100'+[o.length,...o].map(v=>v.toString(2).padStart(8,0)).join('')+'0000').slice(0,224).padEnd(Math.ceil((4+8+o.length*8+4)/8)*8,0),D=bits.match(/.{8}/g).map(b=>parseInt(b,2));
  for(let k=0;D.length<28;k++)D.push(k%2?17:236);
  const mul=(a,b)=>{let z=0;for(let i=7;i>=0;i--){z=z<<1^(z>>7)*285;z^=(b>>i&1)*a}return z};
  let g=[1],w=1;for(let i=0;i<16;i++){const n=[...g,0];g.forEach((v,j)=>n[j+1]^=mul(v,w));g=n;w=mul(w,2)}
  const R=Array(16).fill(0);for(const v of D){const k=v^R.shift();R.push(0);for(let j=0;j<16;j++)R[j]^=mul(g[j+1],k)}
  const T=[...D,...R];let i=0;for(let d=N-1;d>0;d-=2){if(d===6)d=5;for(let v=0;v<N;v++)for(let j=0;j<2;j++){const x=d-j,y=(d+1&2)===0?N-1-v:v;if(!F[y][x]){const b=i<352?T[i>>3]>>7-(i&7)&1:0;M[y][x]=b^((x+y)%2===0);i++}}}
  return M}
const dessinQR=t=>{const M=qr(t);return`<svg viewBox="-4 -4 33 33" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff" d="M-4-4h33v33H-4z"/><path fill="#000" d="${M.flatMap((l,y)=>l.map((v,x)=>v?`M${x} ${y}h1v1h-1z`:'')).join('')}"/></svg>`};
// Numéro au hasard, renouvelé chaque minute, sans aucune donnée personnelle. Il ne vaut rien : c'est une démonstration.
let numero='';const tire=()=>{numero='VOREPPE DEMO '+[...crypto.getRandomValues(new Uint8Array(4))].map(v=>v.toString(16).padStart(2,0)).join('').toUpperCase()};tire();
setInterval(()=>{tire();for(const e of document.querySelectorAll('.qr'))e.innerHTML=interieurQR()},60000);
const interieurQR=()=>`${dessinQR(numero)}<b>${numero.slice(8)}</b>`,blocQR=()=>`<div class="qr" role="img" aria-label="QR code de ma carte">${interieurQR()}</div>`;

// Mes commerçants : démonstration. Commerces fictifs, tout reste sur l'appareil, rien n'est envoyé.
const CLEC='voreppe-commerces';
// Montants en centimes. taux : part de l'achat créditée, en %. max : plafond de la cagnotte par client. min : achat minimum.
const BOUT=[
  {id:'boulangerie',t:'Boulangerie Exemple',c:'Alimentation',r:{on:true,taux:5,min:500,max:1000,offres:[{t:'Une baguette offerte',v:100},{t:'Une tarte offerte',v:800}]}},
  {id:'librairie',t:'Librairie Exemple',c:'Livres et loisirs',r:{on:true,taux:5,min:1000,max:2000,offres:[{t:'Un carnet offert',v:500}]}},
  {id:'coiffure',t:'Salon de coiffure Exemple',c:'Beauté',r:{on:true,taux:10,min:2000,max:1500,offres:[{t:'Un soin offert',v:1000}]}},
  {id:'fleuriste',t:'Fleuriste Exemple',c:'Fleurs et jardin',r:{on:false,taux:5,min:1000,max:1000,offres:[{t:'Un bouquet offert',v:1000}]}}];
const TYPES={promo:'Promotion',info:'Info pratique'},boutique=id=>BOUT.find(b=>b.id===id);
const DEPART=[{id:'ex1',c:'boulangerie',k:'promo',t:'Exemple : trois croissants pour le prix de deux',x:'Le samedi matin, en boutique.',d:'',fin:''}];
// Une seule carte pour l'habitant, une cagnotte par commerce : ce qui est gagné chez l'un se dépense chez lui.
// carte : null sans carte, sinon pots (cagnotte par commerce) et mvts (derniers mouvements). accord : choix par commerce, absent veut dire non. pubs : fiche du commerce. recus : messages de l'habitant.
function com(){let m={};try{m=JSON.parse(localStorage.getItem(CLEC))||{}}catch{}
  const o=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},l=(x,d)=>Array.isArray(x)?x:d;
  return{carte:o(m.carte).pots?{pots:o(m.carte.pots),mvts:l(m.carte.mvts,[]).filter(x=>boutique(x?.c))}:null,accord:o(m.accord),regles:o(m.regles),pubs:l(m.pubs,DEPART.slice()),recus:l(m.recus,[]),gere:boutique(m.gere)?m.gere:BOUT[0].id}}
const gardeC=m=>{try{localStorage.setItem(CLEC,JSON.stringify(m));pastille();return true}catch{return false}};
const regle=(m,id)=>({...boutique(id).r,...m.regles[id]});
const pubs=(m,id)=>m.pubs.filter(p=>p.c===id&&(!p.fin||p.fin>=paris().iso));
const accepte=(m,id,k)=>m.accord[id]?.[k]===true;
const DEMO='<div class="infos demo"><p>Démonstration, commerces fictifs.</p>Rien n’est envoyé. Tout reste sur cet appareil.</div>';
const pc=n=>n.toLocaleString('fr-FR')+' %',eur=c=>(c/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'}),pot=(m,id)=>+m.carte?.pots[id]||0;
const REGLE='Une seule carte pour tous les partenaires. Dedans, chaque commerce a sa propre cagnotte : ce que vous gagnez chez lui se dépense chez lui.';
const PRENDRE=`<p>${REGLE}</p><button type="button" class="btn plein" data-act="prendre">Prendre la carte commune</button><p class="pt">Prendre la carte ne vous abonne à aucun message.</p>`;
// Boutons de caisse : le minimum du commerce, puis les paliers au-dessus
const paliers=x=>[...new Set([x.min,500,1000,2000,5000])].filter(v=>v>=x.min).sort((a,b)=>a-b);
const court=c=>c%100?eur(c):c/100+' €';
const dispo=(m,id)=>regle(m,id).offres.filter(o=>o.v<=pot(m,id));
const jauge=(m,id)=>{const x=regle(m,id),p=pot(m,id);return`<span class="jauge" aria-hidden="true"><i style="width:${Math.min(100,p/x.max*100)}%"></i></span>`};
const offres=(m,id,txt)=>regle(m,id).offres.map((o,i)=>`<li><span>${esc(o.t)}<small>${eur(o.v)} de cagnotte</small></span>${txt(o,i)}</li>`).join('');
// Les mêmes gestes servent à l'habitant et au commerçant. v : achat en centimes, ou rang de l'offre
function geste(m,act,id,v){
  if(act==='prendre'){m.carte={pots:{},mvts:[]};return'Carte ajoutée. Elle est valable chez tous les partenaires.'}
  if(act==='rendre'){m.carte=null;return'Carte et cagnottes supprimées. Vos choix de messages n’ont pas changé.'}
  if(!m.carte)return'';const x=regle(m,id),p=pot(m,id),b=boutique(id).t,note=(t,n)=>{m.carte.pots[id]=p+n;m.carte.mvts.unshift({c:id,d:paris().iso,t,n});m.carte.mvts.length=Math.min(20,m.carte.mvts.length)};
  if(act==='achat'){if(v<x.min)return`Achat minimum : ${eur(x.min)}.`;const g=Math.max(0,Math.min(Math.round(v*x.taux/100),x.max-p));if(!g)return p>=x.max?`Plafond de ${eur(x.max)} atteint. Utilisez la cagnotte pour gagner à nouveau.`:'Achat trop petit pour créditer la cagnotte.';
    note(`Achat, palier ${court(v)}`,g);return`${eur(g)} ajoutés à la cagnotte ${b}.`+(p+g>=x.max?' Plafond atteint.':'')}
  if(act==='offre'){const o=x.offres[v];if(!o||o.v>p)return'Cagnotte insuffisante pour cette offre.';note(o.t,-o.v);return`${o.t}. Il reste ${eur(p-o.v)} dans la cagnotte ${b}.`}
  return''}
function vitrine(){const m=com(),n=m.recus.filter(x=>!x.lu).length,p=m.pubs.find(p=>p.k==='promo'&&boutique(p.c)&&(!p.fin||p.fin>=paris().iso)),
  k=m.carte?BOUT.filter(b=>regle(m,b.id).on).reduce((s,b)=>s+dispo(m,b.id).length,0):0;
  $('vitrine').innerHTML=`<h2>${ico(I.commerce)}Mes commerçants</h2><p>${n?`${n} nouveau${n>1?'x':''} message${n>1?'s':''} de vos commerces.`:k?`${k} offre${k>1?'s':''} disponible${k>1?'s':''} sur votre carte.`:m.carte?'Votre carte commune est prête.':'Une seule carte de fidélité, une cagnotte chez chaque commerce.'}</p>
   <div class="acts"><a class="btn clair" href="#${m.carte?'qr':'commerces'}">${m.carte?'Mon QR code':'Découvrir la carte'}</a>${m.carte?'<a class="btn" href="#commerces">Voir les commerces</a>':''}</div>
   ${p?`<a class="promo" href="#c-${esc(p.c)}"><small>Promotion, ${esc(boutique(p.c).t)}</small>${esc(p.t)}</a>`:''}<small>Démonstration, commerces fictifs.</small>`}
// Point orange sur l'onglet quand un message attend
function pastille(){const a=$('nav').querySelector('[href="#commerces"]'),n=com().recus.some(x=>!x.lu);a.classList.toggle('point',n);n?a.setAttribute('aria-label','Commerces, nouveau message'):a.removeAttribute('aria-label')}
const message=p=>`<b>${esc(p.t)}</b>${p.x?`<p>${esc(p.x)}</p>`:''}<small>${esc([TYPES[p.k],p.d&&'publiée le '+long(p.d),p.fin&&'jusqu’au '+long(p.fin)].filter(Boolean).join(', '))}</small>`;

// Côté habitant : la liste
function commerces(dit=''){const m=com(),V=$('v-commerces').firstElementChild;
  V.innerHTML=`<h1>Mes commerçants</h1><p class="dit" role="status" tabindex="-1">${esc(dit)}</p>${DEMO}<h2>Ma carte de fidélité</h2>`
   +(m.carte?`<div class="fid"><p>Ma carte commune</p><ul>${BOUT.filter(b=>regle(m,b.id).on||pot(m,b.id)).map(b=>{const x=regle(m,b.id),k=dispo(m,b.id).length;return`<li><a href="#c-${b.id}"><span>${esc(b.t)}</span><strong>${eur(pot(m,b.id))}</strong>${jauge(m,b.id)}<small>${!x.on?'Ne participe plus':k?`${k} offre${k>1?'s':''} disponible${k>1?'s':''}`:`Plafond ${eur(x.max)}`}</small></a></li>`}).join('')}</ul></div><details class="montre" id="qr"><summary><span>Montrer mon QR code</span></summary>${blocQR()}<p class="pt">À présenter en caisse. Il ne contient qu’un numéro, sans votre nom, et change chaque minute. Ici, il ne sert qu’à la démonstration.</p></details><p class="pt">Chaque cagnotte se dépense dans son commerce.</p>`
     +(m.carte.mvts.length?`<details><summary><span>Derniers mouvements</span></summary><ul class="passages">${m.carte.mvts.map(x=>`<li>${esc(boutique(x.c).t)}, ${esc(long(x.d))}<small>${esc(x.t)} : ${x.n>0?'+':'−'}${eur(Math.abs(x.n))}</small></li>`).join('')}</ul></details>`:'')+'<div class="acts" style="margin-top:14px"><button type="button" class="btn" data-act="rendre">Supprimer ma carte</button></div>':PRENDRE)
   +`<h2>Mes messages</h2>${m.recus.map(p=>`<div class="asso${p.lu?'':' neuf'}"><small>${p.lu?'':'Nouveau. '}${esc(boutique(p.c)?.t)}</small>${message(p)}<div class="acts"><a class="btn" href="#c-${esc(p.c)}">Voir le commerce</a><button type="button" class="btn" data-act="jeter" data-id="${esc(p.id)}">Supprimer</button></div></div>`).join('')||'<p class="pt">Aucun message. Vous n’en recevez que des commerces que vous avez acceptés, sur leur fiche.</p>'}`
   +`<h2>Commerces partenaires</h2><ul class="liste">${BOUT.map(b=>{const n=pubs(m,b.id).filter(p=>p.k==='promo').length;return rang('c-'+b.id,b.t,[b.c,regle(m,b.id).on?'carte commune':'hors carte commune',n&&`${n} promotion${n>1?'s':''}`].filter(Boolean).join(', '))}).join('')}</ul>`
   +`<p class="pt pro">Vous êtes commerçant ? <a href="#commercant">Ouvrir l’espace commerçant</a></p>`;
  if(m.recus.some(p=>!p.lu)){m.recus.forEach(p=>p.lu=true);gardeC(m)}}

// Côté habitant : la fiche d'un commerce
function fiche(P,id,dit=''){const b=boutique(id);if(!b)return perdu(P);
  const m=com(),r=regle(m,id),L=pubs(m,id);
  P.innerHTML=`<h1>${esc(b.t)}</h1><p class="dit" role="status" tabindex="-1">${esc(dit)}</p>${DEMO}<h2>Ma cagnotte ici</h2>`
   +(!r.on?'<p class="pt">Ce commerce ne participe pas à la carte commune en ce moment.</p>'
    :`<p>${esc(b.t)} crédite ${pc(r.taux)} dès ${court(r.min)} d’achat, jusqu’à ${eur(r.max)} de cagnotte.</p>`+(!m.carte?PRENDRE
     :`<div class="fid"><p>${eur(pot(m,id))}</p>${jauge(m,id)}<small>Plafond ${eur(r.max)}. Utilisable uniquement ici.</small></div>
      <p class="pt">En caisse, vous montrez votre QR code et le commerçant le scanne. Pour essayer, passez de l’autre côté du comptoir.</p><div class="acts"><button type="button" class="btn plein" data-act="comptoir">Passer en caisse</button><a class="btn" href="#commerces">Voir ma carte</a></div>`)
     +`<h2>Ses offres</h2><ul class="offres">${offres(m,id,(o,i)=>!m.carte?'':pot(m,id)>=o.v?'<em>Disponible en caisse</em>':`<em>Encore ${eur(o.v-pot(m,id))}</em>`)||'<li>Aucune offre pour l’instant.</li>'}</ul>`)
   +`<h2>Recevoir ses messages</h2><p class="pt" id="aide-ac">Rien n’est coché d’avance. Vous pouvez changer d’avis à tout moment.</p>`
   +[['promo','Ses promotions'],['info','Ses infos pratiques','Fermeture, horaires, nouveautés']].map(([k,t,s])=>`<label class="choix"><input type="checkbox" data-accord="${k}" aria-describedby="aide-ac"${accepte(m,id,k)?' checked':''}><span>${t}${s?`<small>${s}</small>`:''}</span></label>`).join('')
   +`<h2>En ce moment</h2>${L.map(p=>`<div class="asso">${message(p)}</div>`).join('')||'<p class="pt">Aucune publication.</p>'}`;
  const redit=t=>{fiche(P,id,t);P.querySelector('.dit').focus()};
  P.onclick=e=>{const k=e.target.closest('[data-act]')?.dataset;if(!k)return;const m=com();if(k.act==='comptoir'){m.gere=id;client=null;gardeC(m);clic=true;location.hash='commercant';return}const t=geste(m,k.act,id,+k.v);redit(gardeC(m)?t:PLEIN)};
  P.onchange=e=>{const k=e.target.dataset.accord;if(!k)return;const m=com(),on=e.target.checked;m.accord[id]={...m.accord[id],[k]:on};const ok=gardeC(m);if(!ok)e.target.checked=!on;
    P.querySelector('.dit').textContent='';$('aide-ac').textContent=!ok?PLEIN:on?'C’est noté. Décochez pour ne plus rien recevoir.':'C’est noté. Vous ne recevrez plus ces messages.'}}
$('v-commerces').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const m=com();let t='Message supprimé.';if(b.dataset.act==='jeter')m.recus=m.recus.filter(p=>p.id!==b.dataset.id);else t=geste(m,b.dataset.act);commerces(gardeC(m)?t:PLEIN);$('v-commerces').querySelector('.dit').focus()});

// Côté commerçant : pas de fausse connexion, on choisit le commerce à essayer. client : commerce où la carte vient d'être scannée
let client=null;
function commercant(dit=''){const m=com(),id=m.gere,r=regle(m,id),L=m.pubs.filter(p=>p.c===id),V=$('v-commercant').firstElementChild;
  V.innerHTML=`<a class="retour" href="#commerces">Mes commerçants</a><h1>Espace commerçant</h1><p class="dit" role="status" tabindex="-1">${esc(dit)}</p>${DEMO}
   <label for="gere">Commerce à essayer</label><select id="gere">${BOUT.map(b=>`<option value="${b.id}"${b.id===id?' selected':''}>${esc(b.t)}</option>`).join('')}</select><p class="pt">Dans la version réelle, chaque commerçant se connectera et ne verra que son commerce.</p>
   <h2>En caisse</h2>${!r.on?'<p class="pt">Participez à la carte commune pour créditer un achat.</p>':!m.carte?'<p class="pt">L’habitant de cet appareil n’a pas encore la carte. Prenez-la dans « Mes commerçants » pour essayer.</p>'
    :client===id?`<div class="fid"><p>${eur(pot(m,id))}</p>${jauge(m,id)}<small>Client reconnu. Plafond ${eur(r.max)}.</small></div>${dispo(m,id).length?`<p>Offres que ce client peut utiliser :</p><div class="acts">${r.offres.map((o,i)=>o.v<=pot(m,id)?`<button type="button" class="btn" data-act="offre" data-v="${i}">Remettre : ${esc(o.t)}</button>`:'').join('')}</div>`:'<p class="pt">Aucune offre disponible avec cette cagnotte.</p>'}<button type="button" class="btn plein" data-act="suivant">Client suivant</button>`
    :`<form id="f-caisse" novalidate><fieldset><legend>1. Palier atteint par l’achat</legend><div class="puces">${paliers(r).map(v=>`<label><input type="radio" name="v" value="${v}">${court(v)}</label>`).join('')}<label><input type="radio" name="v" value="0">Offre seule</label></div></fieldset><p class="pt">Touchez le plus haut palier atteint, sans dépasser le montant payé. Sous ${court(r.min)}, pas de scan.</p><p class="etape">2. QR code du client</p><p class="err" role="alert"></p><button class="btn plein">Simuler le scan</button></form><div class="viseur" id="viseur" hidden>${blocQR()}<p>Scan en cours</p></div>`}
   <h2>Publier</h2><form id="f-pub" novalidate><div class="puces" role="group" aria-label="Type de message">${Object.entries(TYPES).map(([k,t],i)=>`<label><input type="radio" name="k" value="${k}"${i?'':' checked'}>${t}</label>`).join('')}</div>
    <label for="p-t">Titre</label><input id="p-t" maxlength="60" autocomplete="off"><label for="p-x">Détail (facultatif)</label><textarea id="p-x" rows="3" maxlength="240"></textarea>
    <label for="p-fin">Dernier jour (facultatif)</label><input id="p-fin" type="date" min="${paris().iso}"><p class="err" role="alert"></p><button class="btn plein">Publier</button><p class="pt">La publication s’affiche sur votre fiche. Seuls les habitants qui ont accepté la reçoivent en message.</p></form>
   <h2>Mes publications</h2>${L.map(p=>`<div class="asso">${message(p)}${p.fin&&p.fin<paris().iso?'<p class="pt">Terminée, plus affichée.</p>':''}<div class="acts"><button type="button" class="btn" data-act="retirer" data-id="${esc(p.id)}">Retirer de ma fiche</button></div></div>`).join('')||'<p class="pt">Aucune publication.</p>'}
   <h2>Ma cagnotte fidélité</h2><p class="pt">L’habitant a une seule carte pour tous les partenaires. Votre cagnotte ne se dépense que chez vous, et c’est vous qui la financez.</p><form id="f-fid" novalidate><label class="choix"><input type="checkbox" id="r-on"${r.on?' checked':''}><span>Participer à la carte commune</span></label>
    <label for="r-taux">Part de l’achat créditée, en %</label><input id="r-taux" type="number" inputmode="decimal" min="0.5" max="50" step="0.5" value="${r.taux}"><label for="r-min">Achat minimum, en €</label><input id="r-min" type="number" inputmode="decimal" min="1" max="500" step="0.01" value="${r.min/100}"><label for="r-max">Plafond de cagnotte par client, en €</label><input id="r-max" type="number" inputmode="decimal" min="1" max="500" step="0.01" value="${r.max/100}"><p class="err" role="alert"></p><button class="btn plein">Enregistrer</button></form>
   <h2>Mes offres</h2><ul class="offres">${offres(m,id,(o,i)=>`<button type="button" class="btn" data-act="oter-offre" data-v="${i}" aria-label="Retirer : ${esc(o.t)}">Retirer</button>`)||'<li>Aucune offre.</li>'}</ul>
   <form id="f-off" novalidate><label for="o-t">Nouvelle offre</label><input id="o-t" maxlength="60" autocomplete="off"><label for="o-v">Cagnotte nécessaire, en €</label><input id="o-v" type="number" inputmode="decimal" min="0.5" step="0.01"><p class="err" role="alert"></p><button class="btn plein">Ajouter l’offre</button></form>
   <div class="acts" style="margin-top:22px"><a class="btn" href="#c-${id}">Voir ma fiche côté habitant</a></div>
   <h2>Recommencer</h2><p class="pt">Efface la carte, les choix, les réglages et les publications de la démonstration sur cet appareil.</p><button type="button" class="btn" data-act="zero">Remettre à zéro</button>`;
  const redit=t=>{commercant(t);V.querySelector('.dit').focus();V.querySelector('.dit').scrollIntoView({block:'center'})},faute=(f,t,c)=>{f.querySelector('.err').textContent=t;c.focus()};
  $('gere').onchange=e=>{const m=com();m.gere=e.target.value;client=null;if(gardeC(m)){commercant();$('gere').focus()}else redit(PLEIN)};
  $('f-pub').onsubmit=e=>{e.preventDefault();const f=e.target,t=$('p-t').value.trim(),fin=$('p-fin').value,k=f.elements.k.value,m=com();
    if(!t)return faute(f,'Donnez un titre.',$('p-t'));if($('p-fin').validity.badInput||fin&&fin<paris().iso)return faute(f,'Le dernier jour doit être aujourd’hui ou plus tard.',$('p-fin'));
    const p={id:Date.now().toString(36),c:id,k,t,x:$('p-x').value.trim(),d:paris().iso,fin},oui=accepte(m,id,k);m.pubs.unshift(p);if(oui)m.recus.unshift({...p,lu:false});const ok=gardeC(m);
    if(ok&&oui&&possible()&&Notification.permission==='granted')regN().then(g=>g&&NOTIFS.montre(g,{tag:'bon-'+p.id,t:`${boutique(id).t} : ${t}`,x:['Démonstration, commerce fictif.',p.x].filter(Boolean).join(' '),h:'commerces'})).catch(()=>{});
    redit(ok?'Publié sur votre fiche. '+(oui?'L’habitant de cet appareil a accepté : il trouve le message dans « Mes commerçants ».':'L’habitant de cet appareil n’a pas accepté ce type de message : il ne reçoit rien.'):PLEIN)};
  const regler=(x,t)=>{const m=com();m.regles[id]={...regle(m,id),...x};redit(gardeC(m)?t:PLEIN)},cents=i=>Math.round($(i).valueAsNumber*100);
  $('f-fid').onsubmit=e=>{e.preventDefault();const f=e.target,taux=$('r-taux').valueAsNumber,min=cents('r-min'),max=cents('r-max'),haut=Math.max(0,...r.offres.map(o=>o.v));
    if(!(taux>=.5&&taux<=50))return faute(f,'Choisissez entre 0,5 et 50 %.',$('r-taux'));if(!(min>=100&&min<=50000))return faute(f,'Choisissez un minimum entre 1 et 500 €.',$('r-min'));if(!(max>=100&&max<=50000))return faute(f,'Choisissez un plafond entre 1 et 500 €.',$('r-max'));
    if(max<haut)return faute(f,`Une de vos offres demande ${eur(haut)}. Relevez le plafond ou retirez l’offre.`,$('r-max'));
    regler({on:$('r-on').checked,taux,min,max},'Cagnotte enregistrée.')};
  $('f-off').onsubmit=e=>{e.preventDefault();const f=e.target,t=$('o-t').value.trim(),v=cents('o-v');if(!t)return faute(f,'Décrivez l’offre.',$('o-t'));if(!(v>=50&&v<=r.max))return faute(f,`Choisissez entre ${eur(50)} et votre plafond de ${eur(r.max)}.`,$('o-v'));
    regler({offres:[...r.offres,{t,v}].sort((a,b)=>a.v-b.v)},'Offre ajoutée.')};
  if($('f-caisse'))$('f-caisse').onsubmit=e=>{e.preventDefault();const f=e.target,x=f.elements.v.value;if(!x)return faute(f,'Touchez d’abord un palier.',f.elements.v[0]);
    f.hidden=true;const z=$('viseur');z.hidden=false;z.scrollIntoView({block:'center'});
    setTimeout(()=>{if(!z.isConnected||$('v-commercant').hidden)return;const m=com();client=id;const t=+x?geste(m,'achat',id,+x):'Client reconnu.';redit(gardeC(m)?t:PLEIN)},1200)};
  V.onclick=e=>{const b=e.target.closest('[data-act]'),a=b?.dataset.act;if(!a)return;let m=com(),t='';
    if(a==='retirer'){m.pubs=m.pubs.filter(p=>p.id!==b.dataset.id);t='Publication retirée de votre fiche. Les messages déjà reçus restent chez l’habitant.'}
    if(a==='suivant'){client=null;return redit('Prêt pour le client suivant.')}
    if(a==='oter-offre')return regler({offres:r.offres.filter((_,i)=>i!==+b.dataset.v)},'Offre retirée.');
    if(a==='offre')t=geste(m,a,id,+b.dataset.v);
    if(a==='zero'){client=null;try{localStorage.removeItem(CLEC);pastille();return redit('La démonstration repart de zéro.')}catch{return redit(PLEIN)}}
    redit(gardeC(m)?t:PLEIN)}}

// Signalements publics : démonstration. Exemples fictifs, tout reste sur l'appareil, la mairie ne reçoit rien.
// Chaque type tombe dans un service de la commune. Noms repris de l'organigramme de voreppe.fr, répartition à valider par la mairie.
const CLES='voreppe-signalements';
const SERVICES={espace:{t:'Espace public',s:'voirie, espaces verts, propreté',types:['voirie','proprete','vert','lumiere','bac']},police:{t:'Police municipale',s:'stationnement, sécurité',types:['securite']},accueil:{t:'Accueil de la mairie',s:'tout le reste',types:[]}};
const serviceDe=type=>Object.keys(SERVICES).find(k=>SERVICES[k].types.includes(type))||'accueil';
// Règle de Lucas : un signalement devient public quand la ville y répond. Avant, seuls l'auteur et le service le voient.
// prive : la ville a répondu à l'auteur sans publier.
const ETATS={attente:['En attente de réponse',''],cours:['Pris en charge','cours'],fait:['Résolu','fait'],prive:['Réponse privée','']};
const ilya=n=>new Date(Date.parse(paris().iso)-n*864e5).toISOString().slice(0,10);
const exemplesS=()=>[
  {id:'ex1',type:'voirie',ou:'Rue de l’Exemple, devant le n° 12',x:'Un trou s’est formé au bord de la chaussée. Les vélos font un écart.',d:ilya(2),sv:'espace',e:'attente',r:[]},
  {id:'ex2',type:'proprete',ou:'Parking de l’Exemple',x:'Des cartons et un matelas sont déposés à côté des conteneurs.',d:ilya(5),sv:'espace',e:'cours',r:[{d:ilya(4),sv:'espace',x:'Merci. Une équipe passera enlever ce dépôt cette semaine.'}]},
  {id:'ex3',type:'vert',ou:'Square de l’Exemple',x:'Une branche cassée pend au-dessus du banc.',d:ilya(12),sv:'espace',e:'fait',r:[{d:ilya(10),sv:'espace',x:'La branche a été coupée ce matin. Le banc est de nouveau accessible.'}]},
  {id:'ex4',type:'securite',ou:'Place de l’Exemple',x:'La voiture de M. Exemple est encore garée sur le passage piéton de l’école.',d:ilya(1),sv:'police',e:'attente',r:[]}];
function sigs(){let L=null;try{L=JSON.parse(localStorage.getItem(CLES))}catch{}
  return(Array.isArray(L)?L:exemplesS()).filter(s=>s&&s.id&&ETATS[s.e]&&SERVICES[s.sv]&&Array.isArray(s.r))}
const gardeS=L=>{try{localStorage.setItem(CLES,JSON.stringify(L));return true}catch{return false}};
const publicS=s=>s.e==='cours'||s.e==='fait';
const typeS=s=>D?.signal.find(x=>x.id===s.type)?.t||'Signalement';
const DEMOS='<div class="infos demo"><p>Démonstration, exemples fictifs.</p>La mairie ne reçoit rien. Vos essais ne sont visibles que sur cet appareil.</div>';
const reponseS=r=>`<div class="rep"><b>${esc(SERVICES[r.sv]?.t||'La ville')}</b><p>${esc(r.x)}</p><small>Réponse du ${esc(long(r.d))}</small></div>`;
const carteS=(s,suite='')=>`<article class="sgn"><span class="etat ${ETATS[s.e][1]}">${ETATS[s.e][0]}</span><h3>${esc(typeS(s))}</h3><small>${esc(s.ou)}</small><p>${esc(s.x)}</p><small>${s.moi?'Votre signalement, sans votre nom pour les autres':'Signalement anonyme'}, ${esc(long(s.d))}. Service : ${esc(SERVICES[s.sv].t)}.</small>${s.e==='attente'&&s.moi?'<p class="pt">Il deviendra public quand la ville aura répondu. D’ici là, vous seul et le service le voyez.</p>':s.e==='prive'?'<p class="pt">La ville a répondu sans publier. Ce signalement n’est pas public.</p>':''}${s.m?'<p class="pt">Texte modifié par le service avant publication.</p>':''}${s.r.map(reponseS).join('')}${suite}</article>`;

let filtreS='';
function ongletS(h){for(const a of $('onglets').children)a.hash==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
  $('s-form').hidden=h!=='signaler';$('s-liste').hidden=h==='signaler';if(h==='signaler')return;
  const L=sigs();
  if(h==='signalements'){$('s-liste').onclick=null;$('s-liste').innerHTML=DEMOS+(L.filter(s=>s.moi).map(s=>carteS(s)).join('')||'<p>Vous n’avez rien signalé depuis cet appareil.</p>');return}
  const N=L.filter(s=>s.e==='attente').length,P=L.filter(publicS).sort((a,b)=>b.r.at(-1).d.localeCompare(a.r.at(-1).d)),
  maj=()=>{const V=P.filter(s=>!filtreS||s.e===filtreS);
    $('s-liste').innerHTML=DEMOS+`<p class="compteur"><strong>${N}</strong><span>signalement${N>1?'s':''} en attente de réponse<small>Chiffre de démonstration. Leur contenu n’est pas public.</small></span></p><div class="puces" role="group" aria-label="Filtrer par état">${[['','Tous'],['cours','Pris en charge'],['fait','Résolus']].map(([k,t])=>`<button type="button" data-f="${k}" aria-pressed="${k===filtreS}">${t} (${k?P.filter(s=>s.e===k).length:P.length})</button>`).join('')}</div>`+(V.map(s=>carteS(s)).join('')||'<p>Aucun signalement ici.</p>')};maj();
  $('s-liste').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;filtreS=b.dataset.f;maj();$('s-liste').querySelector(`[data-f="${filtreS}"]`).focus()}}

// Téléphone, e-mail ou plaque : refusés, puisque le texte devient public
const perso=t=>/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(t)?'une adresse e-mail':/(?:\+33|0033|\b0)[\s.-]?[1-9](?:[\s.-]?\d\d){4}\b/.test(t)?'un numéro de téléphone':/\b[A-Z]{2}[\s-]?\d{3}[\s-]?[A-Z]{2}\b/i.test(t)?'une plaque d’immatriculation':'';
const neufS=()=>{$('pret').hidden=true;$('pret').innerHTML='';$('sig').hidden=false};
function signal(S){
  $('types').innerHTML=S.map(s=>`<label><input type="radio" name="type" id="t-${s.id}" value="${s.id}">${esc(s.t)}</label>`).join('');
  const lire=()=>({type:document.querySelector('[name=type]:checked')?.value||'',ou:$('ou').value,quoi:$('quoi').value});
  const garde=()=>{try{localStorage.setItem('voreppe-signal',JSON.stringify(lire()))}catch{}};
  try{const b=JSON.parse(localStorage.getItem('voreppe-signal')||'{}');$('ou').value=b.ou||'';$('quoi').value=b.quoi||'';if(b.type&&$('t-'+b.type))$('t-'+b.type).checked=true}catch{}
  $('mon-ad').onclick=()=>{$('ou').value=moi().ad;garde();$('ou').focus()};
  $('sig').oninput=garde;let vu='';
  $('photo').onchange=()=>{if(vu)URL.revokeObjectURL(vu);const f=$('photo').files[0];vu=f?URL.createObjectURL(f):'';$('apercu').hidden=!f;if(f)$('apercu').src=vu};
  $('sig').onsubmit=e=>{e.preventDefault();const r=lire(),ou=r.ou.trim(),quoi=r.quoi.trim(),s=S.find(x=>x.id===r.type),po=perso(ou),pq=perso(quoi);
    const [man,c]=!s?['Choisissez le type de problème.',$('t-'+S[0].id)]:!ou?['Indiquez le lieu.',$('ou')]:po?[`Retirez ${po} du lieu : il sera public.`,$('ou')]:!quoi?['Décrivez le problème en quelques mots.',$('quoi')]:pq?[`Retirez ${pq} du message : il sera public.`,$('quoi')]:['',null];
    $('err').textContent=man;if(man)return c.focus();
    const sv=serviceDe(s.id),L=sigs();L.unshift({id:Date.now().toString(36),type:s.id,ou,x:quoi,d:paris().iso,sv,e:'attente',r:[],moi:true});
    if(!gardeS(L)){$('err').textContent=PLEIN;return}
    const txt=`Signalement : ${s.t}\nLieu : ${ou}\n\n${quoi}`,ph=$('photo').files.length;
    $('pret').innerHTML=`<h2>Essai enregistré</h2><p><b>La mairie n’a rien reçu.</b> Cet essai reste sur votre appareil.</p><h3>Dans la version réelle</h3><ol><li>Il arriverait au service « ${esc(SERVICES[sv].t)} ».</li><li>Le service vous répondrait.</li><li>Votre signalement et la réponse deviendraient alors publics, sans votre nom.</li></ol><div class="acts"><a class="btn plein" href="#signalements">Voir mon signalement</a><a class="btn" href="#service" data-sv="${sv}">Jouer le rôle du service</a></div>
      <h3>Le problème est réel ?</h3><p>${s.tel?`Le plus direct est d’appeler le <a href="${tel(s.tel)}">${esc(s.tel)}</a>. ${esc(s.q)}.`:`Dans le formulaire de la ville, choisissez « ${esc(s.q)} »${ph?' et joignez votre photo':''}.`}</p><div class="acts"><button type="button" class="btn" id="copie">Copier mon message</button>${s.tel&&s.id!=='securite'?'':`<a class="btn" href="${CONTACT}" ${ext}>Ouvrir le formulaire de la ville</a>`}<button type="button" class="btn" id="neuf">Faire un autre signalement</button></div><p id="dit" role="status"></p>`;
    $('sig').reset();$('photo').onchange();garde();$('sig').hidden=true;
    $('pret').hidden=false;$('pret').focus();$('contenu').scrollTop=0;
    $('pret').querySelector('[data-sv]').onclick=()=>{gereS=sv};
    $('copie').onclick=async()=>{try{await navigator.clipboard.writeText(txt);$('dit').textContent='Message copié. Il vous reste à l’envoyer.'}catch{$('dit').textContent='Copie impossible ici. Sélectionnez le texte à la main.'}};
    $('neuf').onclick=()=>{neufS();$('t-'+S[0].id).focus()}}}

// Côté mairie : pas de fausse connexion, on choisit le service à essayer
let gereS='espace';
function espaceS(dit=''){const V=$('v-service').firstElementChild,L=sigs(),M=L.filter(s=>s.sv===gereS),n=k=>L.filter(s=>s.sv===k&&s.e==='attente').length;
  const reponse=s=>`<label for="r-${s.id}">Réponse de la ville</label><textarea id="r-${s.id}" name="r" rows="3" maxlength="600"></textarea><div class="puces" role="group" aria-label="État après la réponse" style="margin-top:10px"><label><input type="radio" name="e" value="cours" checked>Pris en charge</label><label><input type="radio" name="e" value="fait">Résolu</label></div><p class="err" role="alert"></p>`;
  const bloc=(t,K,f,vide)=>`<h2>${t} (${K.length})</h2>${K.map(f).join('')||`<p class="pt">${vide}</p>`}`;
  V.innerHTML=`<a class="retour" href="#reponses">Réponses de la ville</a><h1>Espace des services</h1><p class="dit" role="status" tabindex="-1">${esc(dit)}</p>${DEMOS}
   <label for="gereS">Service à essayer</label><select id="gereS">${Object.entries(SERVICES).map(([k,x])=>`<option value="${k}"${k===gereS?' selected':''}>${esc(x.t)}${n(k)?`, ${n(k)} à traiter`:''}</option>`).join('')}</select><p class="pt">Ce service reçoit : ${esc(SERVICES[gereS].s)}. Dans la version réelle, chaque agent se connectera. Répartition à valider par la mairie.</p>`
   +bloc('À traiter',M.filter(s=>s.e==='attente'),s=>`<article class="sgn"><h3>${esc(typeS(s))}</h3><small>Sans nom d’auteur, ${esc(long(s.d))}</small><form data-id="${s.id}" novalidate><label for="o-${s.id}">Lieu, version publique</label><input id="o-${s.id}" name="ou" maxlength="120" value="${esc(s.ou)}"><label for="x-${s.id}">Texte, version publique</label><textarea id="x-${s.id}" name="x" rows="3" maxlength="600">${esc(s.x)}</textarea><p class="pt">Retirez ici un nom, une insulte ou une accusation. Ne changez pas le sens.</p>${reponse(s)}<div class="acts"><button class="btn plein">Répondre et publier</button><button type="button" class="btn" data-prive>Répondre sans publier</button></div>
     <label for="v-${s.id}">Transférer à un autre service</label><select id="v-${s.id}" data-vers="${s.id}"><option value="">Choisir</option>${Object.entries(SERVICES).filter(([k])=>k!==s.sv).map(([k,x])=>`<option value="${k}">${esc(x.t)}</option>`).join('')}</select></form></article>`,'Rien à traiter.')
   +bloc('Pris en charge, publics',M.filter(s=>s.e==='cours'),s=>carteS(s,`<form data-id="${s.id}" novalidate>${reponse(s)}<button class="btn plein">Publier la réponse</button></form>`),'Aucun.')
   +bloc('Terminés',M.filter(s=>s.e==='fait'||s.e==='prive'),s=>carteS(s),'Aucun.')
   +`<h2>Recommencer</h2><p class="pt">Efface vos essais et remet les exemples.</p><button type="button" class="btn" data-zero>Remettre à zéro</button>`;
  const redit=t=>{espaceS(t);V.querySelector('.dit').focus();$('contenu').scrollTop=0};
  const change=(id,f,t)=>{const L=sigs(),s=L.find(s=>s.id===id);if(!s)return;f(s);redit(gardeS(L)?t:PLEIN)};
  const repond=(f,prive)=>{const c=f.elements,faute=(t,x)=>{f.querySelector('.err').textContent=t;x.focus()},r=c.r.value.trim();
    if(c.x&&!prive)for(const [x,vide] of [[c.ou,'Indiquez le lieu.'],[c.x,'Le texte est vide.']]){const p=perso(x.value);if(!x.value.trim()||p)return faute(p?`Retirez ${p} avant de publier.`:vide,x)}
    if(!r)return faute('Écrivez une réponse.',c.r);
    const p=perso(r);if(!prive&&/plaque|e-mail/.test(p))return faute(`Retirez ${p} : la réponse est publique.`,c.r);
    change(f.dataset.id,s=>{s.r.push({d:paris().iso,sv:s.sv,x:r});s.e=prive?'prive':c.e.value;
      if(c.x&&!prive){const ou=c.ou.value.trim(),x=c.x.value.trim();if(ou!==s.ou||x!==s.x)s.m=true;s.ou=ou;s.x=x}},prive?'Réponse envoyée à l’auteur seul. Rien n’est publié.':'Réponse publiée dans « Réponses de la ville ».')};
  V.onsubmit=e=>{e.preventDefault();repond(e.target,false)};
  V.onchange=e=>{const t=e.target;if(t.id==='gereS'){gereS=t.value;espaceS();$('gereS').focus()}
    else if(t.dataset.vers&&t.value)change(t.dataset.vers,s=>{s.sv=t.value},`Transféré : ${SERVICES[t.value].t}.`)};
  V.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if('prive' in b.dataset)repond(b.form,true);
    else if('zero' in b.dataset){try{localStorage.removeItem(CLES);redit('Les exemples sont remis en place.')}catch{redit(PLEIN)}}}}

// Contenu : relevé chaque matin par le robot du dépôt (.github/workflows/contenu.yml), dans la branche « contenu ».
// La dernière copie reçue reste sur le téléphone. contenu.json, livré avec l'appli, sert de secours. Le plus récent gagne.
const RELEVE='https://raw.githubusercontent.com/lacostelucasmaker/Ville-Test/contenu/contenu.json',COPIE='contenu-ville';
const juste=d=>d&&/^\d{4}-\d\d-\d\d$/.test(d.releve)&&['actus','agenda','films','assos','pages'].every(k=>Array.isArray(d[k]))&&d.pages.length?d:null;
const duRobot=async()=>{if(window.claude)return null;
  try{const r=await fetch(RELEVE,{cache:'no-cache',signal:AbortSignal.timeout?.(8000)}),x=r.ok&&r.clone(),d=r.ok&&juste(await r.json());
    if(d){caches.open(COPIE).then(c=>c.put(RELEVE,x)).catch(()=>{});return d}}catch(e){console.warn('Relevé du matin non reçu',e)}
  try{const r=await caches.match(RELEVE);return r?juste(await r.json()):null}catch{return null}};
const livre=()=>fetch('contenu.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>null);
Promise.all([duRobot(),livre()]).then(([a,b])=>{const d=a&&(!b||a.releve>=b.releve)?a:b;if(!d)throw Error('aucun contenu');return d}).then(demarre).catch(e=>{console.error(e);$('etat').textContent='Infos indisponibles. Rechargez la page.';va()});

// Hors de Claude, sur un hébergement en https : installation sur le téléphone et lecture hors connexion
if(!window.claude&&'serviceWorker' in navigator){
  document.head.append(Object.assign(document.createElement('link'),{rel:'manifest',href:'manifest.webmanifest'}),Object.assign(document.createElement('link'),{rel:'apple-touch-icon',href:'icons/toits-180.png'}));
  navigator.serviceWorker.register('sw.js').catch(e=>console.warn('Hors connexion indisponible',e));
  // Android garde l'appli ouverte en arrière-plan : à chaque retour, on regarde si une version plus récente est en ligne et on recharge.
  // Pas de rechargement pendant une saisie ni quand une photo est jointe : il attend le prochain changement d'écran ou retour.
  const version=()=>fetch('sw.js',{method:'HEAD',cache:'no-store'}).then(r=>r.ok?r.headers.get('etag')||r.headers.get('last-modified'):null).catch(()=>null);
  let nouvelle=false,vu=Date.now();const charge=version();
  const occupe=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)||$('photo').files.length>0||['signaler','compte','commerces','commercant','service'].some(v=>$('v-'+v)&&!$('v-'+v).hidden);
  const recharge=()=>{if(nouvelle&&!occupe())location.reload()};
  document.addEventListener('visibilitychange',async()=>{if(document.hidden)return;const v=await version();if(v&&v!==await charge)nouvelle=true;
    if(!nouvelle&&D&&D.releve<paris().iso&&Date.now()-vu>6e5){vu=Date.now();const d=await duRobot();if(d&&d.releve>D.releve)nouvelle=true}recharge()});
  addEventListener('hashchange',()=>setTimeout(recharge));
  const seul=matchMedia('(display-mode: standalone)').matches||navigator.standalone,ios=/iPhone|iPad/.test(navigator.userAgent),b=$('install');
  if(ios&&!seul){b.innerHTML='<h2>Installer l’appli</h2><p>Dans Safari, touchez Partager, puis « Sur l’écran d’accueil ».</p>';b.hidden=false}
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();b.innerHTML='<h2>Installer l’appli</h2><p>Elle s’ouvre comme une application, même sans réseau.</p><button type="button" class="btn plein">Installer</button>';b.hidden=false;b.querySelector('button').onclick=async()=>{e.prompt();await e.userChoice;b.hidden=true}});
}
}
