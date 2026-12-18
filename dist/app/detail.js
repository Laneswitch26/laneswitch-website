import {icon,navigation} from '/app/shell.js?v=7-fragen';
import {shareButton} from '/app/share.mjs?v=6';
import '/app/motion.js?v=1';
const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const root=document.documentElement;
root.dataset.theme=read('laneswitch-theme-v1')==='dark'?'dark':'light';
const path=location.pathname;
const requested=new URLSearchParams(location.search).get("zielgruppe");
const group=path.includes("/altersvorsorge/")?(requested==="fahrschulen"?"school":"learner"):/\/(cockpit|fahrschul-check|vorlagen|notfallcenter|fahrschulen-informationen)\//.test(path)?'school':/\/(fahrzeugkosten|fuehrerschein-kosten|lernwelt|easi-drive|unfallhelfer|fahrschueler-informationen)\//.test(path)?'learner':read('ls-audience-v2')||'learner';
root.dataset.audience=group;
const appHome='/?zielgruppe='+group;
const view=path.includes('/kooperationen/')?'netzwerk':/\/(impressum|datenschutz)\//.test(path)?'':'werkzeuge';
const header=document.createElement('div');header.innerHTML="<header class=\"topbar\"><a href=\"/#entdecken\" class=\"brand\" aria-label=\"LANE SWITCH Startseite\"><img class=\"logo-light\" src=\"/konzept/assets/logo-primary.svg\" width=\"1400\" height=\"360\" alt=\"LANE SWITCH\"><img class=\"logo-dark\" src=\"/konzept/assets/logo-primary-dark.svg\" width=\"1400\" height=\"360\" alt=\"LANE SWITCH\"></a><span class=\"brand-context\">Wissen. Werkzeuge. Weiterkommen.</span><div class=\"header-actions\"><button class=\"icon-button\" id=\"detail-theme\" aria-label=\"Dunklen Modus aktivieren\"></button><a class=\"recommend-top\" href=\"/#empfehlen\" aria-label=\"LANE SWITCH empfehlen\"><span class=\"recommend-long\">LANE SWITCH </span>empfehlen</a><a class=\"login-top\" href=\"/navigator/zugang\" aria-label=\"Partnerbereich für Fahrschulen: anmelden oder registrieren\" title=\"Partnerbereich für Fahrschulen: Navigator, AI Studio und Kooperationsanfrage\"><span class=\"login-a\">Login /</span> <span class=\"login-b\">Registrieren</span></a><a class=\"contact-top\" href=\"/#kontakt\">Kontakt <span data-icon=\"message\"></span></a></div></header>";
const existing=document.querySelector('.site-header');if(existing)existing.remove();header.querySelector('.brand').href=appHome+'#entdecken';document.body.prepend(header.firstElementChild);
const sidebar=document.createElement('aside');sidebar.className='sidebar';sidebar.innerHTML=`<nav class="nav-list" aria-label="Hauptnavigation">${navigation(view,appHome)}</nav><p class="side-label">Mehr LANE SWITCH</p><div class="side-links"><a href="https://www.instagram.com/laneswitch.de/" target="_blank" rel="noopener noreferrer">${icon('instagram')} Auf Instagram</a><a href="/konzept/${group==='school'?'notfallcenter':'unfallhelfer'}/">${icon('shield')}${group==='school'?'Notfallcenter':'Unfallhelfer'}</a></div><div class="side-foot"><p>LANE SWITCH</p><a href="/konzept/impressum/">Impressum</a><a href="https://signal-iduna-agentur.de/steven.dragojevic/vermittlerinformationen/?advnr=3276452" target="_blank" rel="noopener noreferrer">Erstinformation</a><a href="/konzept/datenschutz/">Datenschutz</a></div>`;
const main=document.querySelector('main');const layout=document.createElement('div');layout.className='detail-layout';main.before(layout);layout.append(sidebar,main);main.classList.add('detail-main');if(!main.id)main.id='main';
// Teilen: Inhalt der aktuellen Seite (Rechtstexte ausgenommen). Bekannte Seiten haben eigene Texte, sonst Überschrift + Beschreibung.
const shareId=(path.match(/\/konzept\/(lernwelt\/gefahrenradar|lernwelt|fahrzeugkosten|fuehrerschein-kosten|unfallhelfer|easi-drive|fahrschueler-informationen|fahrschul-check|cockpit|vorlagen|notfallcenter|fahrschulen-informationen|altersvorsorge|kooperationen\/fahrschulen\/fahrschule-emre|kooperationen\/fahrschulen\/fahrschule-a1)\//)||[])[1]||'';
const canShare=!/\/(impressum|datenschutz)\//.test(path);
const context=document.createElement('div');context.className='detail-context';context.innerHTML=`<a href="${appHome}#${view||'entdecken'}">← ${view==='netzwerk'?'Zum Netzwerk':'Zur Übersicht'}</a><div class="detail-context-actions">${canShare?shareButton(shareId.replace('lernwelt/gefahrenradar','gefahrenradar').replace('kooperationen/fahrschulen/','')).replace('data-ls-share=','data-ls-audience="'+group+'" data-ls-share='):''}</div>`;main.prepend(context);
const mobile=document.createElement('nav');mobile.className='bottom-nav';mobile.setAttribute('aria-label','Mobile Hauptnavigation');mobile.innerHTML=navigation(view,appHome);document.body.append(mobile);
const toggle=document.querySelector('#detail-theme');const render=()=>{const dark=root.dataset.theme==='dark';toggle.innerHTML=icon(dark?'sun':'moon');toggle.setAttribute('aria-label',dark?'Hellen Modus aktivieren':'Dunklen Modus aktivieren');toggle.setAttribute('aria-pressed',String(dark));};toggle.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';write('laneswitch-theme-v1',root.dataset.theme);render()});render();
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));

const footer=document.querySelector('.site-footer');
if(footer){footer.className='ls-footer';footer.innerHTML='<div class="ls-footer-inner"><span>LANE SWITCH</span><nav aria-label="Rechtliches und Kontakt"><a href="/#kontakt">Kontakt</a><a href="/konzept/impressum/">Impressum</a><a href="https://signal-iduna-agentur.de/steven.dragojevic/vermittlerinformationen/?advnr=3276452" target="_blank" rel="noopener noreferrer">Erstinformation</a><a href="/konzept/datenschutz/">Datenschutz</a></nav></div>';layout.after(footer);}

// Geführte Nutzerführung: „Passt dazu“ und Fahrplan-Schritt unter Werkzeugen (guide.mjs).
if(/^\/konzept\/[a-z-]+\/$/.test(path))import('/app/guide.mjs?v=3').then(m=>m.mountNext()).catch(()=>{});
