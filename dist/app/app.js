import {mountAssistant} from '/app/assistant.mjs?v=10';
import {mountNews} from '/app/news.mjs?v=3-share';
import {icon,navigation,nav} from '/app/shell.js?v=7-fragen';
import {shareButton,shareIcon} from '/app/share.mjs?v=6';
import '/app/motion.js?v=1';
import {planHome,heroAction,renderPlan,wayHome,renderWay,bindApp,markDone} from '/app/guide.mjs?v=3';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storage={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch{return false}}};
const prior=storage.get('ls-audience-v2');
const requestedAudience=new URLSearchParams(location.search).get('zielgruppe');
let audience=requestedAudience==='school'?'school':requestedAudience==='learner'?'learner':location.pathname.includes('/fahrschulen/')?'school':location.pathname.includes('/fahrschueler/')?'learner':prior==='school'?'school':'learner';
let filter='all',query='',view='entdecken',toastTimer;let saved=[];try{saved=JSON.parse(storage.get('ls-saved-v2')||'[]');if(!Array.isArray(saved))saved=[];}catch{}
const tools=[
{id:'vorsorge-learner',title:'Förderrechner Altersvorsorge',desc:'Was kommt zu deinem Sparbeitrag dazu? Staatliche Zulagen für 2027 verstehen.',href:'altersvorsorge/?zielgruppe=fahrschueler',icon:'tools',group:'learner',label:'Förderung berechnen'},
{id:'vorsorge-school',title:'Private Altersvorsorge 2027',desc:'Prüfen Sie Ihren Beitrag und die Fördervoraussetzungen für Selbstständige.',href:'altersvorsorge/?zielgruppe=fahrschulen',icon:'tools',group:'school',label:'Förderung prüfen'},
{id:'konzept',title:'Kooperation mit LANE SWITCH',desc:'Bausteine im Detail und der Ablauf in fünf Schritten: von der Anfrage bis zum Partnerzugang.',href:'fahrschulen-informationen/',icon:'network',group:'school',label:'Bausteine und Ablauf ansehen'},
{id:'startklar',title:'Startklar-Check',desc:'Sechs Fragen nach der Prüfung, danach deine persönliche Checkliste fürs erste Fahren.',href:'#startklar',icon:'check',group:'learner',label:'Check starten'},
{id:'start',title:'Nach dem Führerschein',desc:'Orientierung zu Absicherung und dem Start in die eigene Mobilität.',href:'fahrschueler-informationen/',icon:'car',group:'learner',label:'Angebote ansehen'},
{id:'radar',title:'Gefahrenradar',desc:'25 Szenen, 5 pro Runde. Gefahren erkennen und Entscheidungen üben.',href:'lernwelt/gefahrenradar/',icon:'radar',group:'learner',label:'Runde starten'},
{id:'fs-kosten',title:'Führerschein-Kosten',desc:'Was kostet dein Führerschein? Mit den Preisen deiner Fahrschule durchrechnen.',href:'fuehrerschein-kosten/',icon:'check',group:'learner',label:'Kosten berechnen'},
{id:'kosten',title:'Fahrzeugkosten',desc:'Was kostet dein Auto im Monat? Rechne die laufenden Kosten zusammen.',href:'fahrzeugkosten/',icon:'car',group:'learner',label:'Kosten berechnen'},
{id:'lernen',title:'Lernwelt Klasse B',desc:'Wissen festigen und wechselnde Fragen für den Straßenverkehr üben.',href:'lernwelt/',icon:'book',group:'learner',label:'Lernen starten'},
{id:'easi',title:'EaSI Drive',desc:'Eine Vertragslösung für junge Fahrer:innen verstehen.',href:'easi-drive/',icon:'shield',group:'learner',label:'Lösung ansehen'},
{id:'unfall',title:'Unfallhelfer',desc:'Nach einem Unfall die nächsten Schritte im Blick behalten.',href:'unfallhelfer/',icon:'shield',group:'learner',label:'Unfallhelfer öffnen'},
{id:'partnerbereich',title:'Partnerbereich für Fahrschulen',desc:'Ein Login für alle Partner-Werkzeuge: Fahrschul-Navigator und LANESWITCH AI Studio. Hier melden Sie sich an oder fragen eine Kooperation an.',href:'/navigator/zugang',icon:'shield',group:'school',label:'Anmelden'},{id:'navigator',title:'Fahrschul-Navigator',desc:'Im Partnerbereich: Anmeldung, Ausbildung und Preise Ihrer Fahrschule als Online-Ausgabe und PDF für Ihre Fahrschüler:innen.',href:'/navigator/zugang',icon:'compass',group:'school',label:'Im Partnerbereich öffnen'},
{id:'ai-studio',title:'LANESWITCH AI Studio',desc:'Für Partnerfahrschulen: Mit ChatGPT, Gemini oder Claude eine Markenidentität entwickeln, individuelle KI-Prompts erstellen und Social-Media-Beiträge gestalten. Im Partnerbereich.',href:'/navigator/ai-studio',icon:'tools',group:'school',label:'Im Partnerbereich öffnen'},
{id:'ai-studio-demo',title:'AI Studio – Beispieldemo',desc:'Sehen Sie ohne Anmeldung, wie das AI Studio vom Markenprofil über den KI-Coach bis zum fertigen Social-Media-Beitrag führt. Nur ansehen, ohne Registrierung.',href:'/ai-studio/demo/',icon:'tools',group:'school',label:'Demo ansehen'},
{id:'navigator-demo',title:'Navigator-Demo',desc:'Den Fahrschul-Navigator ohne Anmeldung mit einer Musterfahrschule ausprobieren. Nichts wird gespeichert.',href:'/navigator/demo',icon:'compass',group:'school',label:'Demo öffnen'},
{id:'check',title:'5-Minuten-Check',desc:'Mit zwölf Fragen den Schutz Ihres Betriebs strukturiert einordnen.',href:'fahrschul-check/',icon:'check',group:'school',label:'Check starten'},
{id:'cockpit',title:'Fahrschul-Cockpit',desc:'Betrieb, Team, Fuhrpark und Absicherung an einem Ort.',href:'cockpit/',icon:'tools',group:'school',label:'Cockpit öffnen'},
{id:'vorlagen',title:'Vorlagen',desc:'Checks, Notfallkarten und Protokolle für Ihren Fahrschulalltag.',href:'vorlagen/',icon:'file',group:'school',label:'Vorlagen ansehen'},
{id:'notfall',title:'Notfallcenter',desc:'Strukturierte Erstschritte für betriebliche Notfälle.',href:'notfallcenter/',icon:'shield',group:'school',label:'Notfallcenter öffnen'}];
tools.push(
{id:'fahrplan',title:'Dein Fahrplan',desc:'Zwei kurze Fragen, dann siehst du, was für dich als Nächstes dran ist.',href:'#fahrplan',icon:'compass',group:'learner',label:'Fahrplan öffnen'},
{id:'wegweiser',title:'Passende Bausteine finden',desc:'Wählen Sie, was Ihnen wichtig ist. Wir zeigen, welche Bausteine dazu passen.',href:'#wegweiser',icon:'compass',group:'school',label:'Bausteine finden'},
{id:'news-learner',title:'Newsticker',desc:'Geprüfte Meldungen zu Führerschein, Mobilität und Kosten – mit Quellen und konkreter Einordnung.',href:'#news',icon:'book',group:'learner',label:'News lesen'},
{id:'news-school',title:'Newsticker',desc:'Geprüfte Meldungen für Ausbildung, Betrieb und Fuhrpark – mit Quellen und konkreter Einordnung.',href:'#news',icon:'book',group:'school',label:'News lesen'}
);
const url=p=>'/konzept/'+p;
const action=(href,label,type='primary')=>`<a class="${type}" href="${href}"><span class="action-label">${label}</span>${icon('arrow')}</a>`;
const posts=[
{id:'vorsorge-learner',category:'tools',groups:['learner'],meta:'Altersvorsorge · Rechtslage ab 01.01.2027',tag:'Förderrechner',art:null,title:'Heute klein starten. Förderung verstehen.',body:'Dein Beitrag und staatliche Zulagen transparent getrennt. Berechne die Förderung für 2027. Persönliche Beratung erfolgt über Steven bei SIGNAL IDUNA.',href:'altersvorsorge/?zielgruppe=fahrschueler',cta:'Förderung berechnen'},
{id:'vorsorge-school',category:'tools',groups:['school'],meta:'Private Vorsorge · Rechtslage ab 01.01.2027',tag:'Förderrechner',art:null,title:'Ihre Vorsorge im Blick.',body:'Die Förderung wird erweitert. Prüfen Sie Ihren Beitrag und die Voraussetzungen als Fahrschulinhaber:in. Persönliche Beratung erfolgt über Steven Dragojevic bei SIGNAL IDUNA.',href:'altersvorsorge/?zielgruppe=fahrschulen',cta:'Förderung prüfen'},
{id:'radar',category:'tools',groups:['learner'],meta:'Lernwelt · 60–90 Sekunden',tag:'Ausprobieren',art:()=>`<div class="feature-art"><p class="eyebrow">Dein Blick macht den Unterschied</p><h2>Gefahr erkannt.<br>Rechtzeitig reagiert?</h2><p class="art-note">25 Szenen · 5 pro Runde</p><div class="radar-art" aria-hidden="true"></div></div>`,title:'Trainiere deinen Blick für die Straße.',body:'Was könnte als Nächstes passieren? Entdecke mögliche Gefahren und entscheide, bevor es kritisch wird.',href:'lernwelt/gefahrenradar/',cta:'Gefahrenradar starten'},
{id:'a1',category:'network',groups:['learner','school'],meta:'Kooperation · Herne',tag:'Im Netzwerk',art:null,title:'A1 Fahrschule ist dabei.',body:'Unser Netzwerk wächst. Lerne die A1 Fahrschule in Wanne-Eickel kennen: Führerscheinklassen, Ansprechpartner und Kontakt auf einen Blick.',href:'kooperationen/fahrschulen/fahrschule-a1/',cta:'A1 kennenlernen'},
{id:'emre',category:'network',groups:['learner','school'],meta:'Kooperation · Herne & Recklinghausen',tag:'Im Netzwerk',art:()=>`<div class="cooperation-art"><div class="copy"><p class="eyebrow">LANE SWITCH × Emre</p><h2>Zusammen<br>eine Spur<br>weiter.</h2><p>Fahrschule Emre ist mit dabei.</p></div><img src="${url('assets/kooperationen/emre-poster.jpg')}" alt="Originalmotiv zur Kooperation mit Fahrschule Emre" width="540" height="960" loading="lazy"></div>`,title:'Die erste Kooperation steht.',body:'Lerne Fahrschule Emre kennen: Standorte, Führerscheinklassen und Ansprechpartner an einem Ort.',href:'kooperationen/fahrschulen/fahrschule-emre/',cta:'Emre kennenlernen'},
{id:'check',category:'tools',groups:['school'],meta:'Für Ihren Betrieb · 5 Minuten',tag:'Betriebscheck',art:()=>`<div class="school-art"><p class="eyebrow">Mehr Überblick im Fahrschulalltag</p><h2>Sie bringen andere weiter.<br>Wer schaut auf Ihren Betrieb?</h2><ul><li>${icon('check')}Betrieb und Fuhrpark</li><li>${icon('check')}Team und Inhaberabsicherung</li><li>${icon('check')}Risiken und nächste Schritte</li></ul></div>`,title:'Zwölf Fragen. Ein erster Überblick.',body:'Der Fahrschul-Check hilft, offene Themen sichtbar zu machen. Das Ergebnis kann die Grundlage für ein persönliches Gespräch sein.',href:'fahrschul-check/',cta:'5-Minuten-Check starten'},
{id:'easi',category:'tools',groups:['learner'],meta:'Orientierung · Erstes Auto',tag:'EaSI Drive',art:()=>`<div class="price-art"><div><p class="eyebrow">EaSI-Drive-Vertrag</p><h2>2 Wege</h2><p>zum Kostenvergleich</p></div>${icon('car')}</div>`,title:'Das Auto der Eltern. Deine Mobilität.',body:'Wie funktioniert EaSI Drive? Vergleiche den eigenen Fahrzeugvertrag mit der Kombination aus Elternvertrag und EaSI Drive.',href:'easi-drive/',cta:'EaSI Drive verstehen'},
{id:'instagram',category:'social',groups:['learner','school'],meta:'Instagram · Ausgewählter Beitrag',tag:'Social',art:null,title:'Die erste Spur ist gewechselt.',body:'Unsere Ankündigung der Kooperation mit Fahrschule Emre. Den Originalbeitrag findest du auf Instagram.',external:'https://www.instagram.com/p/DdBhSA0uYvy/',cta:'Beitrag auf Instagram öffnen'}
];
function postCard(original){const p={...original};if(p.id==='a1'&&audience==='school'){p.body='Die A1 Fahrschule ergänzt unser Netzwerk in Herne. Lernen Sie unseren Kooperationspartner und sein Ausbildungsangebot kennen.';p.cta='Kooperation ansehen';}if(audience==='school'&&p.id==='emre'){p.title='So sieht Zusammenarbeit vor Ort aus.';p.body='Fahrschule Emre ist unser erster Kooperationspartner. Erfahren Sie mehr über die Zusammenarbeit und lernen Sie die Fahrschule kennen.';p.cta='Kooperation ansehen';}else if(audience==='learner'&&p.id==='emre'){p.title='Lerne Fahrschule Emre kennen.';p.body='Standorte, Führerscheinklassen und Ansprechpartner: Hier findest du die Infos zur Fahrschule Emre.';}if(p.id==='instagram')p.body=audience==='school'?'Unsere erste Fahrschulkooperation: die Ankündigung mit Fahrschule Emre auf Instagram.':'Fahrschule Emre kennenlernen: unsere gemeinsame Ankündigung auf Instagram.';return `<article class="post" data-post="${p.id}"><div class="post-top"><p class="post-meta">${p.meta}</p><span class="post-tag">${p.tag}</span></div>${p.art?p.art():''}<div class="post-copy"><h3>${p.title}</h3><p>${p.body}</p><div class="post-actions"><a class="primary" href="${p.external||url(p.href)}" ${p.external?'target="_blank" rel="noopener noreferrer"':''}><span class="action-label">${p.cta}</span>${icon(p.external?'external':'arrow')}</a><button class="save" data-save="${p.id}" aria-pressed="${saved.includes(p.id)}" aria-label="${saved.includes(p.id)?'Nicht mehr merken':'Beitrag merken'}: ${esc(original.title)}">${icon('bookmark')}</button></div></div></article>`}
function pageHead(title,lead,back='',share=''){return `${back}<section class="page-head${share?' has-share':''}">${share?shareButton(share,'on-navy').replace('data-ls-share=','data-ls-audience="'+audience+'" data-ls-share='):''}<svg class="hero-lanes" viewBox="0 0 240 400" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path vector-effect="non-scaling-stroke" d="M24 0V400M216 0V400" stroke-dasharray="26 22"/><path class="lane-move" vector-effect="non-scaling-stroke" d="M168 400V250C168 190 72 200 72 140V0"/></svg><div class="hero-copy"><h1>${title}</h1><p>${lead}</p></div></section>`}
function intro(k,h,p){return `<div class="intro"><p class="eyebrow">${k}</p><h1>${h}</h1><p>${p}</p></div>`}
function updates(){const school=audience==='school';const items=[
 ['check',school?'Lückentext und Lösungsblatt für Thema 2':'Lückentext und Lösungen zum ersten Auto','Fahrplan nach dem Führerschein','fahrplan/'],
 ...(!school?[['check','Mit Fahrschulpreisen als Spanne rechnen','Führerschein-Kostenrechner','fuehrerschein-kosten/'],['radar','25 Szenen · 5 pro Runde','Gefahrenradar jetzt in 3D','lernwelt/gefahrenradar/']]:[]),
 ['message','Antworten zu Angeboten & Kontakt','Frag LANE SWITCH','#assistent'],
 ...(school?[['compass','Informationen online & als PDF','Navigator-Demo','/navigator/demo'],['compass','Neu für Partnerfahrschulen','Partnerbereich: Anmelden','/navigator/zugang']]:[['check','Deine Checkliste nach der Prüfung','Startklar-Check','#startklar']]),
 ['tools','Förderung selbst berechnen','Förderrechner Altersvorsorge',school?'altersvorsorge/?zielgruppe=fahrschulen':'altersvorsorge/?zielgruppe=fahrschueler']
];return `<div class="section-row"><h2>Was gibt’s Neues?</h2><span class="post-meta">Wischen & entdecken</span></div><div class="updates" aria-label="Neuigkeiten">${items.slice(0,5).map(([i,k,t,h])=>`<a class="update" href="${href(h)}"><span class="update-icon">${icon(i)}</span><span><small>${k}</small><strong>${t}</strong></span></a>`).join('')}</div>`}
const homeContent={
learner:{title:'Dein Weg vom Führerschein in die eigene Mobilität.',lead:'Lernen, Kosten verstehen und gut abgesichert starten. Kostenlos, verständlich und ohne Verkaufsdruck.',primary:['lernwelt/','Lernwelt starten'],secondary:['#kontakt','Frage stellen'],
 paths:[['book','Lernen & üben','Lernwelt Klasse B und Gefahrenradar','lernwelt/'],['car','Kosten im Blick','Fahrzeugkosten und Förderung berechnen','fahrzeugkosten/'],['shield','Führerschein bestanden?','Startklar-Check: deine Checkliste fürs erste Fahren','#startklar']],
 featured:'radar',contact:['Persönlich für dich da','Steven begleitet dich bei Fragen zum ersten Auto, zur Absicherung und zu unseren Lernangeboten.','Frage stellen']},
school:{title:'Unterstützung für Ihre Fahrschule, modular und persönlich.',lead:'Betrieb absichern, Unterricht ergänzen, im Netzwerk zusammenarbeiten. Sie wählen nur die Bausteine, die zu Ihrer Fahrschule passen.',primary:['fahrschul-check/','5-Minuten-Check starten'],secondary:['#kontakt','20 Minuten kennenlernen'],
 paths:[['check','Betrieb prüfen','5-Minuten-Check mit zwölf Fragen','fahrschul-check/'],['tools','Arbeitshilfen','Cockpit, Notfallcenter und Vorlagen','cockpit/'],['network','Zusammenarbeit','Kooperationsbausteine im Überblick','fahrschulen-informationen/']],
 featured:'check',contact:['Ihr persönlicher Ansprechpartner','Steven Dragojevic bespricht mit Ihnen in 20 Minuten Ausgangslage, Ziele und passende Bausteine.','Kennenlernen vereinbaren']}};
const lanes=`<svg class="hero-lanes" viewBox="0 0 240 400" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path vector-effect="non-scaling-stroke" d="M24 0V400M216 0V400" stroke-dasharray="26 22"/><path class="lane-move" vector-effect="non-scaling-stroke" d="M168 400V250C168 190 72 200 72 140V0"/></svg>`;
const href=h=>h.startsWith('#')||h.startsWith('/')?h:url(h);
function feedSection(exclude){const school=audience==='school';let list=posts.filter(p=>p.groups.includes(audience));if(school)list.sort((a,b)=>(a.id==='check'?-1:b.id==='check'?1:0));if(filter==='saved')list=list.filter(p=>saved.includes(p.id));else{if(filter!=='all')list=list.filter(p=>p.category===filter);list=list.filter(p=>p.id!==exclude);}return `<section class="home-section" aria-labelledby="home-feed-title"><div class="home-head"><h2 id="home-feed-title">Weitere Beiträge</h2></div><div class="feed-filters" role="group" aria-label="Beiträge filtern">${[['all','Alle'],['tools','Angebote'],['network','Netzwerk'],['social','Instagram'],['saved','Gemerkt']].map(([id,label])=>`<button class="chip" data-filter="${id}" aria-pressed="${filter===id}">${label}</button>`).join('')}</div><div class="feed">${list.length?list.map(postCard).join(''):filter==='saved'?`<div class="empty"><h2>Noch nichts gemerkt.</h2><p>${school?'Tippen Sie':'Tippe'} auf das Lesezeichen an einem Beitrag. Die Auswahl wird nur auf diesem Gerät gespeichert.</p></div>`:'<div class="empty"><p>In dieser Auswahl gibt es gerade keine weiteren Beiträge.</p></div>'}</div></section>`;}
function renderFeed(){const school=audience==='school',c=homeContent[audience];const pa=school?c.primary:heroAction();const featured=posts.find(p=>p.id===c.featured);const newItems=school?[
 ['check','Fahrplan zum ersten Auto: Lernkontrolle und Lösungsblatt für Thema 2','fahrplan/'],
 ['tools','AI Studio: Vom Markenprofil zum Social-Post – öffentliche Demo','/ai-studio/demo/'],
 ['message','Frag LANE SWITCH: Antworten zu Angeboten & Kontakt','#assistent'],
 ['compass','Fahrschul-Navigator: Informationen online & als PDF','/navigator/demo'],
 ['compass','Eigener Navigator-Zugang für Partnerfahrschulen','/navigator/zugang'],
 ['tools','Förderrechner Altersvorsorge','altersvorsorge/?zielgruppe=fahrschulen']
]:[
 ['check','Fahrplan zum ersten Auto: Wissen mit Lückentext und Lösungen prüfen','fahrplan/'],
 ['check','Führerschein-Kosten: mit deinen Fahrschulpreisen als Spanne rechnen','fuehrerschein-kosten/'],
 ['radar','Gefahrenradar: 25 Szenen · 5 pro Runde','lernwelt/gefahrenradar/'],
 ['message','Frag LANE SWITCH: Antworten zu Angeboten & Kontakt','#assistent'],
 ['check','Startklar-Check: deine Checkliste nach der Prüfung','#startklar'],
 ['tools','Förderrechner Altersvorsorge','altersvorsorge/?zielgruppe=fahrschueler']
];
document.getElementById('view').innerHTML=`<section class="home-hero" aria-labelledby="home-title">${lanes}<div class="hero-copy"><h1 id="home-title">${c.title}</h1><p>${c.lead}</p><div class="hero-actions">${action(href(pa[0]),pa[1],'primary accent')}<a class="hero-secondary" href="${href(c.secondary[0])}">${c.secondary[1]}</a></div></div></section>
${school?wayHome():planHome()}
<section class="home-section" aria-labelledby="home-paths-title"><div class="home-head"><h2 id="home-paths-title">${school?'Wobei können wir unterstützen?':'Womit möchtest du starten?'}</h2></div><div class="home-paths">${c.paths.map(([i,t,d,h])=>`<a class="home-path" href="${href(h)}"><span class="update-icon">${icon(i)}</span><span class="path-text"><strong>${t}</strong><small>${d}</small></span>${icon('arrow')}</a>`).join('')}</div></section>
<section class="home-section" aria-labelledby="home-now-title"><div class="home-head"><h2 id="home-now-title">Was gibt’s Neues?</h2></div><div><div class="home-panel home-new"><p class="home-label">Neu bei LANE SWITCH</p><ul>${newItems.slice(0,5).map(([i,t,h])=>`<li><a href="${href(h)}">${icon(i)}<span>${t}</span></a></li>`).join('')}</ul></div></div></section>
${featured?`<section class="home-section" aria-labelledby="home-featured-title"><div class="home-head"><h2 id="home-featured-title">${school?'Im Fokus':'Ausprobieren'}</h2></div>${postCard(featured)}</section>`:''}
<section class="home-section home-person home-person-intro" aria-labelledby="home-person-title"><img class="portrait-intro" src="${url('assets/steven-intro.jpg?v=1')}" width="819" height="1080" alt="Hi, ich bin Steven. Der Mensch hinter LANE SWITCH." loading="lazy" decoding="async"><div class="person-copy"><p class="person-kicker">Der Mensch hinter LANE SWITCH</p><h2 id="home-person-title">${c.contact[0]}</h2><p>${c.contact[1]}</p><a class="small-link" href="https://www.instagram.com/laneswitch.de/" target="_blank" rel="noopener noreferrer">@laneswitch.de auf Instagram ${icon('arrow')}</a></div>${action('#kontakt',c.contact[2],'primary')}</section>
${feedSection(c.featured)}`;renderRadar();}
async function renderRadar(){const el=document.querySelector('.radar-art');if(!el)return;try{const [a,b]=await Promise.all([import('/konzept/lernwelt/gefahrenradar/scenes.mjs'),import('/konzept/lernwelt/gefahrenradar/illustrations.mjs')]);if(!el.isConnected)return;el.innerHTML=b.illustration(a.SCENES[0],'feed');b.paint(el,a.SCENES[0],a.SCENES[0].cueMs+2200);}catch{el.innerHTML='<p style="padding:24px;color:#092d46">Gefahrenradar direkt öffnen und die Szene spielen.</p>'}}
const toolSections={
learner:[['Dein Einstieg','Nicht sicher, womit du anfangen sollst? Dein Fahrplan zeigt dir die passende Reihenfolge.',['fahrplan']],['Lernen & üben','Theorie festigen und den Blick für den Straßenverkehr trainieren.',['lernen','radar','news-learner']],['Rechnen & planen','Kosten und Förderung realistisch einschätzen.',['fs-kosten','kosten','vorsorge-learner']],['Nach dem Führerschein','Erstes Auto, Absicherung und Hilfe nach einem Unfall.',['startklar','start','unfall','easi']]],
school:[['Ihr Einstieg','In einer Minute sehen, welche Bausteine zu Ihrer Fahrschule passen.',['wegweiser']],['Partnerbereich & digitale Werkzeuge','Ein Login, zwei Werkzeuge: Fahrschul-Navigator und AI Studio für Organisation, Markenauftritt und Social Media. Beide gibt es auch als Demo ohne Anmeldung.',['partnerbereich','navigator','navigator-demo','ai-studio','ai-studio-demo']],['Betrieb im Blick','Absicherung, Notfälle und Arbeitshilfen für Ihren Alltag.',['check','cockpit','notfall','vorlagen']],['Zusammenarbeit & Wissen','Welche Bausteine es gibt, wie eine Kooperation abläuft und was es Neues gibt.',['konzept','news-school']],['Vorsorge','Förderung und Beiträge für Selbstständige verstehen.',['vorsorge-school']]]};
const toolShare={partnerbereich:'fahrschulen-informationen','vorsorge-learner':'altersvorsorge','vorsorge-school':'altersvorsorge',konzept:'fahrschulen-informationen','fs-kosten':'fuehrerschein-kosten',startklar:'startklar',start:'fahrschueler-informationen',radar:'gefahrenradar',kosten:'fahrzeugkosten',lernen:'lernwelt',easi:'easi-drive',unfall:'unfallhelfer',navigator:'navigator-demo','ai-studio':'ai-studio-demo','ai-studio-demo':'ai-studio-demo','navigator-demo':'navigator-demo',check:'fahrschul-check',cockpit:'cockpit',vorlagen:'vorlagen',notfall:'notfallcenter','news-learner':'news','news-school':'news'};
function toolCard(t){const card=`<a class="home-path tool-row" href="${t.href.startsWith('#')||t.href.startsWith('/')?t.href:url(t.href)}"><span class="update-icon">${icon(t.icon)}</span><span class="path-text"><strong>${t.title}</strong><small>${t.desc}</small></span><span class="tool-action">${t.label}</span>${icon('arrow')}</a>`;const sid=toolShare[t.id];return sid?`<div class="tool-wrap">${card}<button type="button" class="tool-share" data-ls-share="${sid}" data-ls-audience="${audience}" aria-haspopup="dialog" aria-label="${t.title} teilen" title="Teilen">${shareIcon}</button></div>`:card;}
function toolCards(){const list=tools.filter(t=>t.group===audience).filter(t=>(t.title+' '+t.desc).toLocaleLowerCase('de').includes(query.toLocaleLowerCase('de')));const sections=toolSections[audience]||[];const placed=new Set(sections.flatMap(s=>s[2]));const rest=list.filter(t=>!placed.has(t.id));const html=sections.map(([name,lead,ids],i)=>{const items=ids.map(id=>list.find(t=>t.id===id)).filter(Boolean);return items.length?`<section class="tool-section" aria-labelledby="tool-section-${i}"><div class="tool-section-head"><h2 id="tool-section-${i}">${name}</h2><p>${lead}</p></div><div class="home-paths">${items.map(toolCard).join('')}</div></section>`:'';}).join('')+(rest.length?`<section class="tool-section" aria-labelledby="tool-section-rest"><div class="tool-section-head"><h2 id="tool-section-rest">Weitere Werkzeuge</h2></div><div class="home-paths">${rest.map(toolCard).join('')}</div></section>`:'');document.getElementById('tool-results').innerHTML=list.length?html:'<div class="empty">Kein Werkzeug gefunden. Probiere einen anderen Suchbegriff.</div>';document.getElementById('search-count').textContent=`${list.length} ${list.length===1?'Werkzeug':'Werkzeuge'}`;}
function renderNewsView(){document.getElementById('view').innerHTML=pageHead('Newsticker',audience==='school'?'Relevante Entwicklungen für Ihren Betrieb, Ihre Ausbildung und Ihren Fuhrpark.':'Relevante Entwicklungen für deinen Führerschein und deine Mobilität.',`<a class="small-link back-link" href="#werkzeuge">← Zurück zu den Werkzeugen</a>`,'news')+`<section id="news" class="ls-news--app"></section>`;mountNews(document.getElementById('news'),audience);}
function renderTools(){document.getElementById('view').innerHTML=pageHead('Werkzeuge',audience==='school'?'Arbeitshilfen für Ihren Betrieb, Ihr Team und die Zusammenarbeit.':'Deine Werkzeuge für Theorie, Straßenverkehr und das erste Auto.','','werkzeuge')+`<div class="search"><label class="sr-only" for="tool-search">Werkzeuge suchen</label>${icon('search')}<input id="tool-search" type="search" placeholder="Werkzeug suchen …" value="${esc(query)}" autocomplete="off" aria-controls="tool-results"></div><p id="search-count" class="search-count" role="status"></p><div id="tool-results"></div>`;toolCards();}
function renderNetwork(){const school=audience==='school';const partners=[
{name:'Fahrschule Emre',place:'Herne & Recklinghausen',media:`<img src="${url('assets/kooperationen/emre-logo-original.png')}" width="300" height="100" alt="Logo der Fahrschule Emre" loading="lazy">`,text:school?'Unser erster Fahrschulpartner mit Ausbildung für Pkw, Anhänger und Motorrad sowie begleitetem Fahren ab 17.':'Alle Standorte, Führerscheinklassen und Kontaktmöglichkeiten im Überblick.',href:'kooperationen/fahrschulen/fahrschule-emre/',cls:'partner-logo'},
{name:'A1 Fahrschule',place:'Herne, Wanne-Eickel',media:`<img src="${url('assets/kooperationen/a1-logo.png')}" width="640" height="604" alt="Logo der A1 Fahrschule" loading="lazy">`,text:school?'Unser Kooperationspartner mit Ausbildung für Pkw, Anhänger, Motorrad und Mofa.':'Führerscheinklassen, Ansprechpartner und Kontaktmöglichkeiten der A1 Fahrschule auf einen Blick.',href:'kooperationen/fahrschulen/fahrschule-a1/',cls:'partner-logo'}];
document.getElementById('view').innerHTML=pageHead(school?'Netzwerk':'Partnerfahrschulen',school?'Lernen Sie unser Fahrschulnetzwerk und die Möglichkeiten einer Kooperation kennen.':'Entdecke unsere Partnerfahrschulen mit Standorten, Führerscheinklassen und Kontakten.','','netzwerk')+`<section class="home-section" aria-labelledby="partner-title"><div class="home-head"><h2 id="partner-title">${school?'Unsere Partner':'Im Netzwerk'}</h2></div><div class="partner-list">${partners.map(p=>`<article class="partner partner--text"><div class="partner-copy"><span class="ls-partner-badge"><svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="24" fill="#062D47"/><path d="M50 14V86" stroke="#65E5DF" stroke-width="7" stroke-dasharray="11 9" fill="none"/><path d="M68 86V64C68 50 32 50 32 36V14" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" fill="none"/></svg>LANE SWITCH Partnerfahrschule</span><h3>${p.name}</h3><p class="partner-place">${p.place}</p><p>${p.text}</p>${action(url(p.href),school?'Kooperation ansehen':'Zur Fahrschule')}</div></article>`).join('')}</div></section><section class="home-section home-person network-cta" aria-labelledby="network-cta-title"><div class="person-copy"><h2 id="network-cta-title">${school?'Passt Ihr Betrieb dazu?':'Bereit für dein erstes Auto?'}</h2><p>${school?'Versicherungscheck, Theoriebeitrag und Netzwerk: Gemeinsam finden wir heraus, welche Bausteine sinnvoll sind.':'Verschaffe dir einen Überblick über die laufenden Fahrzeugkosten und plane deinen Start in die eigene Mobilität.'}</p></div>${action(school?'#kontakt':url('fahrzeugkosten/'),school?'Kooperation besprechen':'Autokosten berechnen','primary')}</section>`;}
const contactDrafts={learner:{},school:{}};
const SK_QUESTIONS=[
{id:'car',q:'Womit fährst du nach der Prüfung?',o:[['parents','Mit dem Auto meiner Eltern'],['planned','Ein eigenes Auto ist geplant'],['own','Ich habe schon ein eigenes Auto'],['none','Vorerst fahre ich kaum']]},
{id:'bf17',q:'Fährst du begleitet ab 17?',o:[['yes','Ja, mit Begleitperson'],['no','Nein, ich fahre allein']]},
{id:'km',q:'Wie viel wirst du voraussichtlich fahren?',o:[['low','Eher selten, ab und zu am Wochenende'],['mid','Regelmäßig, zum Beispiel zur Arbeit oder Schule'],['high','Viel, auch längere Strecken']]},
{id:'park',q:'Wo steht das Auto meistens?',o:[['garage','In einer Garage oder auf einem Stellplatz'],['street','Auf der Straße'],['unknown','Weiß ich noch nicht']]},
{id:'focus',q:'Was ist dir am wichtigsten?',o:[['cost','Laufende Kosten im Griff behalten'],['damage','Auch bei Schäden am eigenen Auto abgesichert sein'],['help','Im Ernstfall wissen, was zu tun ist']]},
{id:'accident',q:'Weißt du, was nach einem Unfall zu tun ist?',o:[['yes','Ja, die Schritte kenne ich'],['some','Ungefähr'],['no','Nicht wirklich']]}];
const sk={answers:{},done:false};
function skItems(a){const L=[];const add=(t,d,link)=>L.push({t,d,link});
if(a.car==='parents'){add('Fahrerkreis im Vertrag der Eltern klären','Bei vielen Kfz-Verträgen müssen alle Fahrer:innen angegeben werden. Fehlt eine junge Fahrerin oder ein junger Fahrer, können Nachzahlungen fällig werden. Sprich das mit deinen Eltern an, bevor du losfährst.',['easi-drive/','EaSI Drive verstehen']);}
if(a.car==='planned'){add('Kosten vor dem Kauf durchrechnen','Versicherung, Kfz-Steuer, Kraftstoff, Wartung und Reifen kommen jeden Monat dazu. Rechne sie durch, bevor du dich für ein Modell entscheidest.',['fahrzeugkosten/','Fahrzeugkosten berechnen']);add('Versicherung vor der Unterschrift prüfen','Modell, Typklasse und Regionalklasse beeinflussen den Beitrag. Hol dir ein Angebot ein, bevor du den Kaufvertrag unterschreibst.',null);}
if(a.car==='own'){add('Vertragsdaten prüfen','Stimmen Fahrerkreis, jährliche Fahrleistung und Abstellort in deinem Vertrag? Falsche Angaben können später teuer werden.',null);}
if(a.bf17==='yes'){add('Begleitpersonen richtig eintragen','Beim begleiteten Fahren dürfen nur die Personen mitfahren, die in deiner Prüfungsbescheinigung eingetragen sind. Beziehe deine Eltern auch bei allen Vertragsfragen ein.',null);}
if(a.km&&a.car!=='none'){add('Fahrleistung realistisch angeben',a.km==='high'?'Du fährst viel: Gib die erwartete Kilometerzahl ehrlich an und prüfe sie nach dem ersten Jahr.':'Die jährliche Kilometerzahl beeinflusst den Beitrag. Schätze sie realistisch und prüfe sie nach dem ersten Jahr.',null);}
if(a.park==='street'||a.park==='unknown'){add('Abstellort korrekt angeben','Ob das Auto in der Garage oder auf der Straße steht, kann für den Beitrag eine Rolle spielen. Gib den üblichen Abstellort an.',null);}
if(a.focus==='damage'){add('Haftpflicht und Kasko unterscheiden','Die Kfz-Haftpflicht ist Pflicht und zahlt Schäden, die du anderen zufügst. Schäden am eigenen Auto deckt sie nicht. Dafür gibt es Teil- oder Vollkasko.',null);}
if(a.focus==='cost'){add('Laufende Kosten im Blick behalten','Ein monatliches Budget für alle Autokosten verhindert böse Überraschungen.',['fahrzeugkosten/','Fahrzeugkosten berechnen']);}
if(a.focus==='help'||a.accident!=='yes'){add('Unfallhelfer griffbereit haben','Der Unfallhelfer führt dich Schritt für Schritt durch die ersten Minuten nach einem Unfall. Lege ihn dir auf den Startbildschirm.',['unfallhelfer/','Unfallhelfer öffnen']);}
if(a.accident==='no'){add('Gefahren früh erkennen','Trainiere im Gefahrenradar, kritische Situationen früh zu sehen.',['lernwelt/gefahrenradar/','Gefahrenradar starten']);}
add('Probezeit ernst nehmen','In den ersten zwei Jahren gilt die Probezeit, und bis 21 gilt ein absolutes Alkoholverbot am Steuer. Schwere Verstöße führen zu einem Aufbauseminar und verlängern die Probezeit auf vier Jahre.',null);
return L;}
function skReport(){const a=sk.answers;const lines=['Mein Startklar-Check:'];SK_QUESTIONS.forEach(q=>{const o=q.o.find(x=>x[0]===a[q.id]);lines.push('- '+q.q+' '+(o?o[1]:'keine Angabe'));});return lines.join('\n');}
function renderStartklar(){const a=sk.answers;const all=SK_QUESTIONS.every(q=>a[q.id]);const head=pageHead('Startklar-Check','Führerschein bestanden? Sechs kurze Fragen, danach bekommst du deine persönliche Checkliste fürs erste Fahren.',`<a class="small-link back-link" href="#werkzeuge">← Zurück zu den Werkzeugen</a>`,'startklar');
if(sk.done&&all){const items=skItems(a);document.getElementById('view').innerHTML=head+`<section class="home-section" aria-labelledby="sk-result-title"><div class="home-head"><h2 id="sk-result-title" tabindex="-1">Deine Checkliste</h2><span class="search-count">${items.length} Punkte</span></div><ol class="sk-list">${items.map(i=>`<li class="sk-item"><span class="sk-check" aria-hidden="true">${icon('check')}</span><div><h3>${i.t}</h3><p>${i.d}</p>${i.link?`<a class="small-link" href="${url(i.link[0])}">${i.link[1]} ${icon('arrow')}</a>`:''}</div></li>`).join('')}</ol><p class="form-caption sk-note">Allgemeine Orientierung, keine Beratung im Einzelfall. Deine Antworten werden nicht gespeichert und nicht übertragen.</p></section><section class="home-section home-person" aria-labelledby="sk-person-title"><img class="portrait" src="${url('assets/steven-portrait.jpg?v=2')}" width="160" height="160" alt="Steven Dragojevic" loading="lazy" decoding="async"><div class="person-copy"><h2 id="sk-person-title">Ergebnis gemeinsam durchgehen?</h2><p>Steven schaut sich deine Checkliste mit dir an und beantwortet deine Fragen. Freiwillig und unverbindlich.${a.bf17==='yes'?' Gern auch zusammen mit deinen Eltern.':''}</p></div><button class="primary" type="button" id="sk-contact"><span class="action-label">Ergebnis besprechen</span>${icon('arrow')}</button></section><div class="sk-again"><button class="secondary" type="button" id="sk-restart">Check neu starten</button></div>`;document.getElementById('sk-result-title').focus({preventScroll:true});return;}
const n=SK_QUESTIONS.filter(q=>a[q.id]).length;
document.getElementById('view').innerHTML=head+`<form class="sk-form" id="sk-form" novalidate><div class="sk-progress"><span>${n} von ${SK_QUESTIONS.length} beantwortet</span><progress max="${SK_QUESTIONS.length}" value="${n}" aria-label="Beantwortete Fragen"></progress></div>${SK_QUESTIONS.map((q,i)=>`<fieldset class="sk-q"><legend><span class="sk-num">Frage ${i+1}</span>${q.q}</legend><div class="sk-options">${q.o.map(([v,t])=>`<label class="sk-option"><input type="radio" name="${q.id}" value="${v}" ${a[q.id]===v?'checked':''}><span>${t}</span></label>`).join('')}</div></fieldset>`).join('')}<p class="form-caption" id="sk-hint" role="status">${all?'':'Beantworte alle sechs Fragen, um deine Checkliste zu sehen.'}</p><button class="primary" type="submit"${all?'':' aria-disabled="true"'}><span class="action-label">Checkliste anzeigen</span>${icon('arrow')}</button></form>`;}
document.addEventListener('change',e=>{if(e.target.closest('#sk-form')&&e.target.name){sk.answers[e.target.name]=e.target.value;const n=SK_QUESTIONS.filter(q=>sk.answers[q.id]).length;const f=document.getElementById('sk-form');f.querySelector('.sk-progress span').textContent=`${n} von ${SK_QUESTIONS.length} beantwortet`;f.querySelector('progress').value=n;const all=n===SK_QUESTIONS.length;f.querySelector('button[type=submit]').toggleAttribute('aria-disabled',!all);document.getElementById('sk-hint').textContent=all?'':'Beantworte alle sechs Fragen, um deine Checkliste zu sehen.';}});
document.addEventListener('submit',e=>{if(e.target.id==='sk-form'){e.preventDefault();const miss=SK_QUESTIONS.find(q=>!sk.answers[q.id]);if(miss){const el=e.target.querySelector(`input[name=${miss.id}]`);el.focus();document.getElementById('sk-hint').textContent='Bitte beantworte noch: '+miss.q;return;}sk.done=true;markDone('startklar');renderStartklar();window.scrollTo({top:0,behavior:'instant'});}});
document.addEventListener('click',e=>{if(e.target.closest('#sk-restart')){sk.answers={};sk.done=false;renderStartklar();window.scrollTo({top:0,behavior:'instant'});}if(e.target.closest('#sk-contact')){contactDrafts.learner={...contactDrafts.learner,topic:'Unfallabsicherung und erstes Auto',message:'Ich möchte mein Ergebnis aus dem Startklar-Check besprechen.\n\n'+skReport()};location.hash='#kontakt';}});

if(new URLSearchParams(location.search).get('anliegen')==='fahrschul-check'){audience='school';let report='';try{const item=JSON.parse(sessionStorage.getItem('ls-check-handoff-v1')||'null');sessionStorage.removeItem('ls-check-handoff-v1');if(item&&typeof item.report==='string'&&item.report.length<=16000&&Number.isFinite(item.created)&&Date.now()-item.created>=0&&Date.now()-item.created<1800000)report=item.report;}catch{}contactDrafts.school={topic:'Ergebnis des Fahrschul-Checks besprechen',message:'Ich möchte mein Ergebnis aus dem Fahrschul-Check gemeinsam einordnen.'+(report?'\n\n'+report:'')};}
const contactTopics={learner:['Allgemeine Frage','Unfallabsicherung und erstes Auto','EaSI Drive','Fahrzeugkosten','Lernwelt und Gefahrenradar'],school:['20-Minuten-Kennenlernen','Versicherungscheck für die Fahrschule','Ergebnis des Fahrschul-Checks besprechen','Theoriebeitrag und Quiz','Tippgeberkooperation','Netzwerk und ergänzende Lösungen']};
function renderContact(){const school=audience==='school',draft=contactDrafts[audience];const field=(name)=>esc(draft[name]||'');document.getElementById('view').innerHTML=pageHead('Kontakt',school?'Ihre Anfrage zu Betrieb, Unterricht oder Zusammenarbeit. Persönlich und unverbindlich.':'Deine Frage zum ersten Auto, zur Absicherung oder zu unseren Lernangeboten.')+`<section class="contact-person" aria-label="Ansprechpartner"><img class="portrait" src="${url('assets/steven-portrait.jpg?v=2')}" width="160" height="160" alt="Steven Dragojevic" loading="lazy" decoding="async"><div class="contact-person-copy"><h2>Steven Dragojevic</h2><p>${school?'Ihr Ansprechpartner':'Dein Ansprechpartner'} bei LANE SWITCH</p><div class="contact-links"><a href="tel:+491727937262">${icon('phone')}0172 7937262</a><a href="mailto:kontakt@laneswitch.de">${icon('mail')}kontakt@laneswitch.de</a></div></div></section><h2 class="form-title">${school?'Anfrage vorbereiten':'Anfrage vorbereiten'}</h2><form class="inquiry-form" id="inquiry-form"><div class="form-grid"><label><span>Name *</span><input name="name" autocomplete="name" required value="${field('name')}"></label><label><span>E-Mail-Adresse<span data-required hidden> *</span></span><input name="email" type="email" autocomplete="email" value="${field('email')}"></label></div>${school?`<label><span>Fahrschule oder Unternehmen<span data-required hidden> *</span></span><input name="school" autocomplete="organization" value="${field('school')}"></label>`:''}<label><span>Telefonnummer <small>(optional)</small></span><input name="phone" type="tel" autocomplete="tel" value="${field('phone')}"></label>${school?`
<label class="form-consent form-coop"><input name="coop" type="checkbox" aria-controls="direct-options" ${draft.coop?'checked':''}><span><strong>Kooperation direkt anfragen</strong><br>Für den Fahrschul-Navigator. Ohne Auswahl bereiten Sie eine E-Mail vor.</span></label>
<div id="direct-options" hidden>
<p class="form-caption">Direkt an LANE SWITCH gehen Name, Fahrschule und E-Mail sowie freiwillig Telefon und die folgende Nachricht. Ihr E-Mail-Entwurf und die Check-Auswertung bleiben separat. Es entsteht kein Konto.</p>
<label><span>Nachricht zur Kooperation (optional, maximal 1.500 Zeichen)</span><textarea name="coopNote" rows="4" disabled aria-describedby="coop-count">${field('coopNote')}</textarea></label>
<p class="form-caption" id="coop-count"></p></div>`:''}
<label data-mail><span>${school?'Ihr Anliegen':'Dein Anliegen'}</span><select name="topic">${contactTopics[audience].map(t=>`<option ${draft.topic===t?'selected':''}>${t}</option>`).join('')}</select></label><label data-mail><span>Nachricht</span><textarea name="message" rows="4" placeholder="${school?'Wobei können wir Sie unterstützen?':'Wobei können wir dir helfen?'}">${field('message')}</textarea></label><label class="form-consent"><input name="consent" type="checkbox" required ${draft.consent?'checked':''}><span>Ich habe die <a href="${url('datenschutz/')}" target="_blank" rel="noopener">Datenschutzhinweise</a> gelesen. Bitte keine Gesundheits-, Vertrags- oder Bankdaten eintragen.</span></label><p class="form-caption">* Pflichtfeld</p>
<button class="primary" type="submit"><span class="action-label">E-Mail vorbereiten</span>${icon('arrow')}</button>
<p class="form-caption" data-mail>${school?'Sie prüfen und senden die E-Mail selbst.':'Du prüfst und sendest die E-Mail selbst.'} Schon beim Öffnen kann der E-Mail-Anbieter den Entwurf verarbeiten.</p>
<p id="coop-status" role="status" tabindex="-1" hidden></p></form><p class="legal-note">Steven Dragojevic ist angestellter Mitarbeiter im Versicherungsvertrieb der SIGNAL IDUNA Allgemeine Versicherung Aktiengesellschaft. Versicherungsberatung und Vermittlung erfolgen im Rahmen dieser Tätigkeit. Es findet kein unabhängiger Marktvergleich statt. Kontakt und Abschluss sind freiwillig. <a href="https://signal-iduna-agentur.de/steven.dragojevic/vermittlerinformationen/?advnr=3276452" target="_blank" rel="noopener noreferrer">Erstinformation und Vermittlerangaben ↗</a></p>`;
 updateInquiry(document.getElementById('inquiry-form'));
}
function updateInquiry(form){
 const direct=!!form.elements.coop?.checked;
 const note=form.elements.coopNote;
 form.querySelectorAll('[data-mail]').forEach(label=>{
  label.hidden=direct;
  label.querySelectorAll('select,textarea').forEach(field=>field.disabled=direct);
 });
 form.querySelectorAll('[data-required]').forEach(star=>star.hidden=!direct);
 if(note){
  form.querySelector('#direct-options').hidden=!direct;
  note.disabled=!direct;
  form.elements.school.required=direct;
  form.elements.email.required=direct;
  form.querySelector('#coop-count').textContent=note.value.length+' von 1.500 Zeichen';
 }
 form.querySelector('.action-label').textContent=direct?'Kooperationsanfrage jetzt senden':'E-Mail vorbereiten';
 for(const key of ['name','school','email','phone','coopNote'])form.elements.namedItem(key)?.setCustomValidity('');
 if(!direct)return;
 const check=(key,valid,hint)=>{const el=form.elements.namedItem(key);el.setCustomValidity(valid(el.value.trim())?'':hint)};
 check('name',v=>v.length>=2&&v.length<=120,'Bitte eine Ansprechperson mit 2 bis 120 Zeichen angeben.');
 check('school',v=>v.length>=3&&v.length<=120,'Bitte die Fahrschule mit 3 bis 120 Zeichen angeben.');
 check('email',v=>v.length<=160&&/^[^\s@<>()",;]+@[^\s@<>()",;]+\.[a-z]{2,}$/i.test(v),'Bitte eine gültige E-Mail-Adresse mit maximal 160 Zeichen angeben.');
 check('phone',v=>!v||/^[+0-9 ()/-]{5,40}$/.test(v),'Bitte eine Telefonnummer mit 5 bis 40 Zeichen angeben oder das Feld leer lassen.');
 note.setCustomValidity(note.value.length>1500?'Bitte die Nachricht auf höchstens 1.500 Zeichen kürzen.':'');
}
function inquiryMessage(data,group){
 const value=k=>String(data.get(k)||'').trim();
 const role=group==='school'?'Fahrschule / Fahrlehrer:in':'Fahrschüler:in';
 const topic=value('topic').replace(/[\r\n]+/g,' ');
 const subject='LANE SWITCH – '+topic;
 const lines=['Rolle: '+role,'Name: '+value('name'),'E-Mail: '+value('email'),'Telefon: '+value('phone')];
 if(group==='school')lines.push('Fahrschule: '+value('school'));
 lines.push('Anliegen: '+topic,'','Nachricht:',value('message'));
 const body=lines.join('\r\n');
 return {subject,body,copy:'An: kontakt@laneswitch.de\nBetreff: '+subject+'\n\n'+body,href:'mailto:kontakt@laneswitch.de?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)};
}
function showInquiry(form){
 if(form.dataset.busy)return;
 updateInquiry(form);
 const name=form.elements.namedItem('name');
 if(!name.value.trim())name.setCustomValidity('Bitte den Namen eingeben.');
 if(!form.reportValidity())return;
 if(form.elements.coop?.checked)return sendCooperation(form);
 openInquiryMail(form);
}
function openInquiryMail(form){
 const message=inquiryMessage(new FormData(form),audience);
 document.getElementById('inquiry-handoff')?.remove();
 const panel=document.createElement('section');
 panel.id='inquiry-handoff';panel.className='contact-card';panel.style.marginTop='20px';
 panel.innerHTML='<h2>Anfrage im E-Mail-Programm senden</h2><p tabindex="-1" role="status" id="inquiry-status">E-Mail noch nicht versendet. Bitte im E-Mail-Programm prüfen und dort absenden. Falls es sich nicht öffnet, den Text in eine E-Mail an kontakt@laneswitch.de kopieren.</p><label for="inquiry-copy-text">Vorbereitete E-Mail</label><textarea id="inquiry-copy-text" readonly rows="10" style="width:100%;max-width:100%;box-sizing:border-box;margin:12px 0;padding:12px;border:1px solid var(--line,#b8cbd4);border-radius:12px;background:var(--card,#fff);color:var(--ink,#092d46);font:inherit"></textarea><div class="post-actions"><a class="secondary" id="inquiry-open">E-Mail erneut öffnen</a><button class="secondary" type="button" id="inquiry-copy">Anfrage kopieren</button></div>';
 const text=panel.querySelector('textarea');text.value=message.copy;
 panel.querySelector('#inquiry-open').href=message.href;
 panel.querySelector('#inquiry-copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(message.copy);panel.querySelector('#inquiry-status').textContent='Anfrage kopiert. Bitte in eine E-Mail an kontakt@laneswitch.de einfügen und dort absenden.';}
  catch{text.focus();text.select();panel.querySelector('#inquiry-status').textContent='Bitte den markierten Text kopieren und in die E-Mail einfügen.';}
 };
 form.after(panel);panel.querySelector('#inquiry-status').focus({preventScroll:true});
 try{window.location.href=message.href;}catch{panel.querySelector('#inquiry-status').textContent='Das E-Mail-Programm konnte nicht geöffnet werden. Bitte die Anfrage kopieren und an kontakt@laneswitch.de senden.';}
}
let cooperationPending=false;
async function sendCooperation(form){
 if(cooperationPending)return;
 const data=new FormData(form),value=k=>String(data.get(k)||'').trim();
 const body={action:'requestCooperation',school:value('school'),contact:value('name'),email:value('email'),phone:value('phone'),message:value('coopNote'),consent:data.has('consent')};
 const status=form.querySelector('#coop-status'),button=form.querySelector('button[type=submit]');
 const show=msg=>{status.hidden=false;status.textContent=msg;status.focus()};
 const controls=[...form.elements].filter(el=>!el.disabled);
 cooperationPending=true;form.dataset.busy='1';controls.forEach(el=>el.disabled=true);
 show('Kooperationsanfrage wird übermittelt …');
 let success=false;
 try{
  const response=await fetch('/api/navigator',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
  const result=await response.json();
  if(!response.ok||result.ok!==true){show(result.error||'Versand nicht bestätigt. Bitte prüfen Sie Ihre Angaben.');return}
  success=true;
  show('Kooperationsanfrage übermittelt. Steven meldet sich persönlich. Es wurde keine zusätzliche E-Mail erstellt.');
  contactDrafts.school.coopNote='';contactDrafts.school.consent=false;
  form.elements.coopNote.value='';form.elements.consent.checked=false;
  updateInquiry(form);
 }catch{show('Der Eingang konnte nicht bestätigt werden. Bitte vor einem erneuten Versand bei kontakt@laneswitch.de nachfragen.')}
 finally{
  cooperationPending=false;delete form.dataset.busy;controls.forEach(el=>el.disabled=false);
  if(success)button.disabled=true;
 }
}
function recommendationData(target){
 const title='LANE SWITCH';
 const url='https://laneswitch.online/?zielgruppe='+(target==='school'?'school':'learner');
 const description=target==='school'?'Ich möchte Ihnen LANE SWITCH empfehlen: ein Partnerkonzept mit Versicherungscheck, Theoriebeitrag und praktischen Arbeitshilfen für Fahrschulen.':'Schau dir LANE SWITCH an: Gefahrenradar, Lernwelt und Fahrzeugkosten-Rechner für deinen Start in die eigene Mobilität.';
 const text=description+'\n\n'+url;
 return {title,url,text,email:'mailto:?subject='+encodeURIComponent('Empfehlung: '+title)+'&body='+encodeURIComponent(text),whatsapp:'https://wa.me/?text='+encodeURIComponent(text)};
}
function openRecommend(){
 let target=audience;
 document.getElementById('recommend-app')?.remove();
 const d=document.createElement('dialog');d.id='recommend-app';d.setAttribute('aria-labelledby','recommend-title');
 d.innerHTML='<div class="dialog-head"><h2 id="recommend-title">LANE SWITCH empfehlen</h2><button class="icon-button" id="recommend-close" aria-label="Empfehlung schließen">×</button></div><div class="dialog-body"><p>Für wen ist deine Empfehlung?</p><div class="audience recommend-targets" role="group" aria-label="Zielgruppe der Empfehlung"><button data-recommend-target="learner">Fahrschüler:innen</button><button data-recommend-target="school">Fahrschulen</button></div><p id="share-preview" class="share-preview" style="white-space:pre-wrap;overflow-wrap:anywhere"></p><div class="share-actions"><button class="primary" id="share-native">Teilen</button><a class="secondary" id="share-email">Per E-Mail</a><a class="secondary" id="share-whatsapp" target="_blank" rel="noopener noreferrer">WhatsApp</a><button class="secondary" id="share-copy">Text & Link kopieren</button></div><p id="share-status" class="form-caption" role="status"></p><p class="form-caption">Für Outlook oder andere Mailprogramme nutze „Per E-Mail“. Falls eine App den Inhalt nicht übernimmt, kannst du Text und Link kopieren und dort einfügen. Du sendest die Empfehlung selbst in der gewählten App.</p></div>';
 const status=d.querySelector('#share-status');
 const copy=async()=>{
  const data=recommendationData(target);
  try{await navigator.clipboard.writeText(data.text);status.textContent='Text und Link kopiert. Du kannst beides in deiner Nachricht einfügen.';}
  catch{status.textContent='Kopieren war nicht möglich. Bitte den oben angezeigten Text samt Link markieren und kopieren.';}
 };
 const update=()=>{
  const data=recommendationData(target);
  d.querySelector('#share-preview').textContent=data.text;
  d.querySelector('#share-email').href=data.email;
  d.querySelector('#share-whatsapp').href=data.whatsapp;
  d.querySelectorAll('[data-recommend-target]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.recommendTarget===target)));
  status.textContent='';
 };
 d.querySelectorAll('[data-recommend-target]').forEach(b=>b.onclick=()=>{target=b.dataset.recommendTarget;update()});
 d.querySelector('#recommend-close').onclick=()=>d.close();
 d.querySelector('#share-copy').onclick=copy;
 d.querySelector('#share-native').onclick=async()=>{
  const data=recommendationData(target);
  if(!navigator.share){await copy();return;}
  try{
   // Keep the URL inside the text so receiving apps need not combine two fields.
   await navigator.share({title:data.title,text:data.text});
  }catch(e){
   if(e.name!=='AbortError')status.textContent='Teilen war nicht möglich. Nutze „Per E-Mail“, WhatsApp oder „Text & Link kopieren“.';
  }
 };
 d.addEventListener('close',()=>d.remove());document.body.append(d);update();d.showModal();
}
function renderRail(){const list=tools.filter(t=>t.group===audience&&!['konzept','start','navigator','navigator-demo'].includes(t.id)).slice(0,3);document.getElementById('rail').innerHTML=`<section class="rail-card"><p class="eyebrow">Deine Abkürzung</p><h2>Direkt zum Ziel</h2>${list.map(t=>`<a class="tool-short" href="${href(t.href)}">${icon(t.icon)}<span><strong>${t.title}</strong><small>${t.label}</small></span></a>`).join('')}<a class="small-link" href="#werkzeuge">Alle Werkzeuge ${icon('arrow')}</a></section><section class="rail-card rail-help"><h2>${audience==='school'?'Was bewegt Ihren Betrieb?':'Noch eine Frage offen?'}</h2><p>${audience==='school'?'Gemeinsam schauen, welche Unterstützung zu Ihrer Fahrschule passt.':'Von der Fahrschule zum ersten Auto. Steven hilft dir beim nächsten Schritt.'}</p>${action('#kontakt','Kontakt aufnehmen','primary accent')}</section><section class="rail-card"><h2>Einfach umschalten.</h2><p class="subtle">Fahrschule oder Fahrschüler:in? Oben kannst du jederzeit die Perspektive wechseln.</p></section>`;}
function renderAssistant(){mountAssistant(document.getElementById('view'),audience);}
function render(){document.getElementById('view').className='';const shortcut=document.getElementById('audience-shortcut');if(shortcut){shortcut.href=url(audience==='school'?'notfallcenter/':'unfallhelfer/');shortcut.innerHTML=icon('shield')+(audience==='school'?'Notfallcenter':'Unfallhelfer');}document.documentElement.dataset.audience=audience;document.querySelectorAll('button[data-audience]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.audience===audience)));document.querySelectorAll('[data-navigation]').forEach(n=>n.innerHTML=navigation(view==='news'||view==='startklar'?'werkzeuge':view==='fahrplan'||view==='wegweiser'?'entdecken':view));({fahrplan:()=>renderPlan(document.getElementById('view'),{pageHead}),wegweiser:()=>renderWay(document.getElementById('view'),{pageHead}),entdecken:renderFeed,werkzeuge:renderTools,news:renderNewsView,startklar:renderStartklar,netzwerk:renderNetwork,assistent:renderAssistant,kontakt:renderContact}[view]||renderFeed)();renderRail();{const lbl=view==='news'?'Newsticker':view==='startklar'?'Startklar-Check':view==='fahrplan'?'Dein Fahrplan':view==='wegweiser'?'Passende Bausteine':nav.find(n=>n[0]===view)?.[2]||'Entdecken';document.title=lbl==='Entdecken'?'LANE SWITCH | Fahrschulkooperation, Lernwelt und Mobilitätswissen':'LANE SWITCH · '+lbl;}}
function route(){const id=location.hash.slice(1)||(location.pathname.includes('/kontakt/')?'kontakt':'');view=(id==='news'||id==='startklar'||id==='fahrplan'||id==='wegweiser'||nav.some(n=>n[0]===id))?id:'entdecken';if((view==='startklar'||view==='fahrplan')&&audience!=='learner'){audience='learner';}if(view==='wegweiser'&&audience!=='school'){audience='school';}render();window.scrollTo({top:0,behavior:'instant'});if(id==='empfehlen')openRecommend();}
function toast(text){clearTimeout(toastTimer);const el=document.getElementById('toast');el.textContent=text;el.hidden=false;toastTimer=setTimeout(()=>el.hidden=true,3500)}
function choose(value){audience=value;storage.set('ls-audience-v2',audience);
 const loc=new URL(location.href);
 if(loc.searchParams.has('zielgruppe')||loc.searchParams.has('anliegen')||/\/(fahrschulen|fahrschueler)\//.test(loc.pathname)){
  loc.searchParams.set('zielgruppe',value);loc.searchParams.delete('anliegen');history.replaceState(null,'',loc);
 }filter='all';query='';render();}
function theme(){const dark=document.documentElement.dataset.theme==='dark';const b=document.getElementById('theme');b.innerHTML=icon(dark?'sun':'moon');b.setAttribute('aria-label',dark?'Hellen Modus aktivieren':'Dunklen Modus aktivieren');b.setAttribute('aria-pressed',String(dark));}
document.documentElement.dataset.theme=storage.get('laneswitch-theme-v1')==='dark'?'dark':'light';theme();
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
document.getElementById('theme').addEventListener('click',()=>{document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';storage.set('laneswitch-theme-v1',document.documentElement.dataset.theme);theme()});
document.addEventListener('click',e=>{if(e.target.closest('[data-recommend]')){openRecommend();return}const audienceButton=e.target.closest('button[data-audience]');if(audienceButton){choose(audienceButton.dataset.audience);toast(audience==='school'?'Ansicht für Fahrlehrer:innen und Fahrschulen':'Ansicht für Fahrschüler:innen');return}const f=e.target.closest('[data-filter]');if(f){filter=f.dataset.filter;renderFeed();document.querySelector(`[data-filter="${filter}"]`)?.focus({preventScroll:true});return}const s=e.target.closest('[data-save]');if(s){const id=s.dataset.save;saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];const persisted=storage.set('ls-saved-v2',JSON.stringify(saved));s.setAttribute('aria-pressed',String(saved.includes(id)));s.setAttribute('aria-label',(saved.includes(id)?'Nicht mehr merken':'Beitrag merken')+': '+posts.find(p=>p.id===id).title);toast(saved.includes(id)?(persisted?'Auf diesem Gerät gemerkt':'Für diese Sitzung gemerkt'):'Aus deiner Merkliste entfernt');if(filter==='saved')renderFeed();return}});
document.addEventListener('input',e=>{if(e.target.id==='tool-search'){query=e.target.value;toolCards()}const form=e.target.closest('#inquiry-form');
 if(!form||!e.target.name)return;
 if(e.target.name==='coop')form.elements.consent.checked=false;
 const draft=contactDrafts[audience];
 draft[e.target.name]=e.target.type==='checkbox'?e.target.checked:e.target.value;
 draft.consent=form.elements.consent.checked;
 form.querySelector('#coop-status').hidden=true;
 form.querySelector('button[type=submit]').disabled=false;
 document.getElementById('inquiry-handoff')?.remove();
 updateInquiry(form);
});
document.addEventListener('submit',e=>{if(e.target.id==='inquiry-form'){e.preventDefault();showInquiry(e.target)}});
bindApp({rerender:render,onContact:d=>{contactDrafts.school={...contactDrafts.school,...d};location.hash='#kontakt';}});
window.addEventListener('hashchange',route);route();
// First-visit choice, with a permanent switch in the main interface.
if(!prior&&!['school','learner'].includes(requestedAudience)&&!location.pathname.includes('/kontakt/')&&!location.hash&&!location.pathname.includes('/fahrschulen/')&&!location.pathname.includes('/fahrschueler/')){const welcome=document.createElement('dialog');welcome.id='welcome';welcome.setAttribute('aria-labelledby','welcome-title');welcome.innerHTML=`<div class="welcome"><img src="${url('assets/logo-primary.svg')}" class="logo-light" alt="LANE SWITCH" width="180"><img src="${url('assets/logo-primary-dark.svg')}" class="logo-dark" alt="LANE SWITCH" width="180"><p class="eyebrow">Schön, dass du da bist</p><h2 id="welcome-title">Was bringt dich<br>zu uns?</h2><p>Wähle deinen Einstieg. Du kannst die Ansicht jederzeit wechseln.</p><button class="welcome-choice" data-choice="learner"><span class="update-icon">${icon('car')}</span><span><strong>Ich mache den Führerschein</strong><small>Wissen, erstes Auto & sicher unterwegs</small></span>${icon('arrow')}</button><button class="welcome-choice" data-choice="school"><span class="update-icon">${icon('network')}</span><span><strong>Ich bin Fahrlehrer:in oder<br>betreibe eine Fahrschule</strong><small>Betrieb, Unterricht & Zusammenarbeit</small></span>${icon('arrow')}</button><button class="welcome-skip" id="welcome-skip">Erst einmal umsehen</button><p class="welcome-note">Deine Auswahl wird nur auf diesem Gerät gespeichert.</p></div>`;document.body.append(welcome);welcome.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{choose(b.dataset.choice);welcome.close();welcome.remove();document.querySelector(`button[data-audience="${audience}"]`)?.focus({preventScroll:true});});welcome.querySelector('#welcome-skip').onclick=()=>{welcome.close();welcome.remove()};welcome.showModal();}


// Fußzeile mit Kontakt, Impressum und Datenschutz auch in der Übersicht (wie auf allen Unterseiten).
if(!document.querySelector('.ls-footer')){const footer=document.createElement('footer');footer.className='ls-footer ls-footer-app';footer.innerHTML='<div class="ls-footer-inner"><span>LANE SWITCH</span><nav aria-label="Rechtliches und Kontakt"><a href="/#kontakt">Kontakt</a><a href="/konzept/impressum/">Impressum</a><a href="https://signal-iduna-agentur.de/steven.dragojevic/vermittlerinformationen/?advnr=3276452" target="_blank" rel="noopener noreferrer">Erstinformation</a><a href="/konzept/datenschutz/">Datenschutz</a></nav></div>';document.querySelector('.layout')?.after(footer);}
