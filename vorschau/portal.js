"use strict";
const pages = "https://oliverreinicke.github.io/fage-spielwelten/";
const repository = "https://api.github.com/repos/oliverreinicke/fage-spielwelten";
const catalogPath = "_data/spiele";
const cacheKey = "fage-spielwelten-catalog-" + window.initialGames.map(game=>game.sha).join("-");
const subject = { A5:"Qualitätssicherung", B4:"Atmung", D2:"Blutentnahme", E1:"Hygiene", H2:"Technologien", H3:"Transporte" };
const covers = { castle:"../bilder/schloss-zytos.jpg", snake:"assets/snake.webp", flow:"assets/flow.webp", lungs:"assets/station.webp", digital:"assets/digital.webp" };
const releaseOrder = ["castle","harbor","snake","flow","lungs","digital"];
const $ = id => document.getElementById(id);
const normalize = text => String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("de-CH");
const collator = new Intl.Collator("de-CH",{numeric:true});
let games = window.initialGames;
let activeCode = "", currentFile = "", chosenFeature = false;
let toastTimer;
let playerTrigger = null;
let activeGameUrl = "";
function node(tag,cls,text) {
  const element = document.createElement(tag);
  if (cls) element.className = cls;
  if (text) element.textContent = text;
  return element;
}
function icon(name) {
  const element = document.createElementNS("http://www.w3.org/2000/svg","svg");
  element.setAttribute("class","ic"); element.setAttribute("aria-hidden","true");
  const use = document.createElementNS(element.namespaceURI,"use");
  use.setAttribute("href","#"+name); element.append(use); return element;
}
function button(label,cls,action,iconName) {
  const el = node("button",cls);
  el.type="button";
  if (iconName) el.append(icon(iconName));
  if (label) el.append(document.createTextNode(label));
  el.addEventListener("click",action);
  return el;
}
function safeUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const u = new URL(value,pages);
    return u.protocol === "https:" && !u.username && !u.password ? u.href : "";
  } catch { return ""; }
}
function asGames(items) {
  return Array.isArray(items) ? items.filter(g => g && typeof g.file === "string" && typeof g.title === "string" && typeof g.code === "string" && safeUrl(g.url)) : [];
}
function tieRank(g) {
  const index = releaseOrder.indexOf(g.art);
  return index < 0 ? releaseOrder.length : index;
}
function newest(a,b) {
  return (Date.parse(b.addedAt)||0) - (Date.parse(a.addedAt)||0) || tieRank(a)-tieRank(b) || collator.compare(a.title,b.title);
}
function byCode(a,b) { return collator.compare(a.code,b.code) || collator.compare(a.title,b.title); }
function art(game,container,alt="") {
  container.replaceChildren();
  const url = safeUrl(game.cover || game.image) || covers[game.art];
  const fallback = () => {
    const el = node("span","fallback-art",game.code);
    container.replaceChildren(el);
  };
  if (url) {
    const img = new Image(); img.alt = alt; img.decoding="async"; img.src=url;
    img.addEventListener("error",fallback,{once:true});container.append(img); return;
  }
  if (game.art === "harbor" && window.drawCover) {
    const canvas=node("canvas"); canvas.setAttribute("aria-hidden","true");
    container.append(canvas); harborObserver.observe(canvas); return;
  }
  fallback();
}
const harborObserver = new ResizeObserver(entries => {
  for (const {target} of entries) {
    if (target.isConnected && target.clientWidth) window.drawCover(target);
    else if (!target.isConnected) harborObserver.unobserve(target);
  }
});
function clearArt(root) { root.querySelectorAll("canvas").forEach(el => harborObserver.unobserve(el)); }
function showHero(game) {
  currentFile=game.file;
  const title=$("heroTitle");title.classList.toggle("compact",game.title.length>18);
  title.replaceChildren();
  if (game.title === "Schloss Zytos") title.append("Schloss ",node("em","","Zytos"));
  else title.textContent=game.title;
  $("heroCode").textContent=game.code; $("heroTopic").textContent=game.topic;
  $("heroFormat").textContent=game.format; $("heroDescription").textContent=game.description;
  clearArt($("heroArt")); art(game,$("heroArt"));
  $("heroPlay").href=safeUrl(game.url); $("heroPlay").onclick=event=>{event.preventDefault();openPlayer(game);}; $("heroInfo").onclick=()=>showLesson(game);
  for (const el of $("recent").children) el.setAttribute("aria-pressed",String(el.dataset.file===currentFile));
}
const fixedGameFiles = ["01-blood-snake.json","02-gta-transporte.json","03-schloss-zytos.json"];

function fillShowcaseStrip(strip, items, startImmediately) {
  clearArt(strip);
  strip.replaceChildren();
  strip.hidden = items.length === 0;
  if (!items.length) return;
  strip.style.gridTemplateColumns = "repeat("+items.length+",minmax(0,1fr))";
  for (const game of items) {
    const el = button("","",()=>{
      chosenFeature = true;
      showHero(game);
      if (startImmediately || activeGameUrl) openPlayer(game);
    });
    el.dataset.file = game.file;
    el.setAttribute("aria-label", startImmediately ? game.title+" direkt spielen" : "Vorschau auswählen – "+game.title);
    const thumb=node("span","thumb");
    art(game,thumb);
    const label=node("span","recent-text");
    label.append(node("span","recent-name",game.title),node("span","recent-sub",game.code+" · "+game.topic));
    el.append(thumb,label);
    strip.append(el);
  }
}
function renderRecent() {
  const recent = [...games].sort(newest).slice(0,3);
  $("neuheiten").hidden = !recent.length;
  if (!recent.length) return;
  const fixed = fixedGameFiles.map(file=>games.find(game=>game.file===file)).filter(Boolean);
  const otherNew = recent.filter(game=>!fixedGameFiles.includes(game.file));
  fillShowcaseStrip($("recent"), otherNew.length===1 && otherNew[0]===recent[0] ? [] : otherNew, false);
  fillShowcaseStrip($("fixedGames"), fixed, true);
  $("fixedTitle").hidden = !fixed.length;
  showHero((chosenFeature && games.find(game=>game.file===currentFile)) || recent[0]);
}
function renderFilters() {
  const codes=[...new Set(games.map(g=>g.code))].sort(collator.compare);
  if (!codes.includes(activeCode)) activeCode="";
  const list=$("filters");list.replaceChildren();
  for (const code of ["",...codes]) {
    const el=button("","chip",()=>{activeCode=code;renderList();});
    el.dataset.code=code;
    if (code) el.append(node("b","",code),document.createTextNode(subject[code]||games.find(g=>g.code===code).topic||""));
    else el.append(icon("grid"),document.createTextNode("Alle"));
    list.append(el);
  }
}
function makeCard(game) {
  const card=node("article","card");
  const cover=button("","cover-button",()=>openPlayer(game));
  cover.setAttribute("aria-label",game.title+" starten");
  const imageBox=node("span","cover-image"); art(game,imageBox);
  const play=node("span","round-play");play.append(icon("play"));
  cover.append(imageBox,node("span","format",game.format),play);
  const body=node("div","card-body"),meta=node("div","card-meta");
  meta.append(node("span","code",game.code),document.createTextNode(game.topic));
  const title=node("h3");title.append(button(game.title,"",()=>openPlayer(game)));
  const actions=node("div","card-tools"),share=button("","share-btn",()=>copyLink(game),"link");
  share.setAttribute("aria-label","Spiellink für "+game.title+" kopieren");share.title="Spiellink kopieren";
  actions.append(button("Unterrichtsidee","",()=>showLesson(game),"book"),share);
  body.append(meta,title,node("p","",game.description),actions);card.append(cover,body);return card;
}
function renderList() {
  const needle=normalize($("query").value.trim());
  const visible=games.filter(g=>(!activeCode||g.code===activeCode)&&normalize([g.title,g.code,g.topic,g.format,g.description,subject[g.code]].join(" ")).includes(needle));
  const sort=$("sort").value;
  visible.sort(sort==="new"?newest:sort==="az"?(a,b)=>collator.compare(a.title,b.title):byCode);
  const list=$("gameList");clearArt(list);list.replaceChildren(...visible.map(makeCard));
  $("count").textContent=visible.length+(visible.length===1?" Spiel":" Spiele");
  $("empty").hidden=visible.length>0;
  for (const el of $("filters").children) el.setAttribute("aria-pressed",String(el.dataset.code===activeCode));
}
function render() { renderRecent();renderFilters();renderList(); }
function toast(message) {
  clearTimeout(toastTimer);$("status").textContent=message;
  toastTimer=setTimeout(()=>{$("status").textContent="";},2400);
}
function showInfo(kicker,title,content) {
  $("infoKicker").textContent=kicker;$("infoTitle").textContent=title;$("infoBody").replaceChildren(content);
  if (!$("infoDialog").open) $("infoDialog").showModal();
}
async function copyLink(game) {
  const url=safeUrl(game.url);
  try { await navigator.clipboard.writeText(url);toast("Spiellink kopiert"); }
  catch {
    const input=node("input","copy-input");input.value=url;input.readOnly=true;input.setAttribute("aria-label","Spiellink zum Kopieren");
    showInfo("Mit der Klasse teilen",game.title,input); input.focus();input.select();
  }
}
function showLesson(game) {
  const content=node("div"),dl=node("dl");
  for (const [label,value] of [["Lernziel",game.goal],["Auftrag an die Klasse",game.task],["Zur Auswertung",game.reflection]]) {
    if (value) dl.append(node("dt","",label),node("dd","",value));
  }
  const actions=node("div","actions");actions.append(button("Spiel starten","primary",()=>openPlayer(game),"play"),button("Link kopieren","copy-action",()=>copyLink(game),"link"));
  content.append(dl,actions);showInfo("Unterrichtsidee · "+game.code,game.title,content);
}
function showTeacher() {
  const content=node("div");
  content.append(node("h3","","Ein Spiel im Unterricht einsetzen"),node("p","","Bei jedem Spiel findest du eine Unterrichtsidee mit Lernziel, Auftrag und Auswertungsfrage. Über das Linksymbol kannst du den direkten Spiellink mit deiner Klasse teilen."),node("h3","","Ein Spiel zur Sammlung hinzufügen"),node("p","","Trage die Spieladresse und die Handlungskompetenz im bestehenden GitHub-Katalog ein. Neue Einträge erscheinen auf der Startseite unter «Zuletzt hinzugefügt»."));
  const actions=node("div","actions"),add=node("a","add-link");
  add.href=pages+"hinzufuegen.html";add.target="_blank";add.rel="noopener";add.append(icon("plus"),"Spiel hinzufügen");actions.append(add);content.append(actions);
  showInfo("Für Lehrpersonen","Mit der Klasse spielen",content);
}
function closePlayer() {
  if (!activeGameUrl) return;
  if (document.fullscreenElement === $("player")) document.exitFullscreen().catch(()=>{});
  activeGameUrl="";
  $("frameBox").replaceChildren();
  $("player").hidden=true;
  $("coverStage").hidden=false;
  const target=playerTrigger?.isConnected && !playerTrigger.closest("dialog") ? playerTrigger : $("heroPlay");
  playerTrigger=null;
  target.focus();
}
function openPlayer(game) {
  if ($("infoDialog").open) $("infoDialog").close();
  const url=safeUrl(game.url); if (!url) return;
  if (activeGameUrl===url) {
    $("player").scrollIntoView({block:"start",behavior:"instant"});
    $("frameBox").firstElementChild?.focus({preventScroll:true});
    return;
  }
  playerTrigger=document.activeElement;
  activeGameUrl=url;
  $("coverStage").hidden=true;
  $("player").hidden=false;
  $("playerTitle").textContent=game.title;$("playerCode").textContent=game.code;$("direct").href=url;
  const frame=document.createElement("iframe");
  frame.title="Spiel – "+game.title;
  frame.allow="fullscreen; autoplay; gamepad";
  frame.setAttribute("sandbox","allow-scripts allow-same-origin allow-forms allow-modals allow-pointer-lock allow-presentation allow-downloads allow-popups allow-popups-to-escape-sandbox");
  frame.allowFullscreen=true;
  const included=document.getElementById("bundled-games");
  const source=included ? bundledSource(included,url) : "";
  if (source) frame.srcdoc=source;
  else frame.src=url;
  $("frameBox").replaceChildren(frame);
  $("player").scrollIntoView({block:"start",behavior:"instant"});
  frame.focus({preventScroll:true});
}
let bundledGames;
function bundledSource(element,url) {
  if (!bundledGames) bundledGames=JSON.parse(element.textContent);
  return bundledGames[url] || "";
}
$("leaveGame").addEventListener("click",closePlayer);
$("full").hidden=!document.fullscreenEnabled;
$("full").addEventListener("click",async()=>{
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $("player").requestFullscreen();
  } catch { $("direct").focus(); }
});
document.addEventListener("fullscreenchange",()=>{
  const label=document.fullscreenElement?"Vollbild beenden":"Vollbild";
  $("full").setAttribute("aria-label",label);$("full").title=label;
});
for (const close of document.querySelectorAll("[data-close]")) close.addEventListener("click",()=>close.closest("dialog").close());
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.addEventListener("click",event=>{
    if (event.target===dialog) {
      const r=dialog.getBoundingClientRect();
      if (event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) dialog.close();
    }
  });
}
$("teacher").addEventListener("click",showTeacher);
$("query").addEventListener("input",renderList);$("sort").addEventListener("change",renderList);
$("clearFilters").addEventListener("click",()=>{activeCode="";$("query").value="";renderList();$("query").focus();});
const navigation=Array.from(document.querySelectorAll(".nav-item"));
function updateNavigation() {
  const inLibrary=$("sammlung").getBoundingClientRect().top < Math.min(window.innerHeight*.4,240);
  navigation.forEach((link,index)=>{
    const current=index===(inLibrary?1:0);
    link.classList.toggle("current",current);
    if(current)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll",updateNavigation,{passive:true});
async function request(url) {
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8500);
  try {
    const response=await fetch(url,{signal:controller.signal,credentials:"omit",referrerPolicy:"no-referrer"});
    if (!response.ok) throw new Error("Katalogquelle nicht verfügbar");
    return {data:await response.json(),links:response.headers.get("link")||""};
  } finally {clearTimeout(timer);}
}
async function firstUpload(path) {
  const result=await request(repository+"/commits?per_page=1&path="+encodeURIComponent(path));
  const last=/<([^>]+)>;\s*rel="last"/.exec(result.links);
  const {data}=last ? await request(last[1]) : result;
  return data[0]?.commit?.committer?.date || "";
}
async function syncCatalog() {
  let cached;
  try { cached=JSON.parse(localStorage.getItem(cacheKey)||"null"); } catch {}
  if (cached && Array.isArray(cached.games)) {
    const restored=asGames(cached.games);
    if (restored.length && restored.length===cached.games.length) games=restored;
  }
  render();updateNavigation();
  if (cached && Date.now()-cached.checkedAt<120000) return;
  try {
    const {data}=await request(repository+"/contents/"+catalogPath);
    if (!Array.isArray(data)) return;
    const entries=data.filter(x=>x.type==="file"&&x.name.endsWith(".json"));
    const previous=new Map(games.map(g=>[g.file,g]));
    const outcomes=await Promise.allSettled(entries.map(async entry=>{
      const old=previous.get(entry.name);
      if (old && old.sha===entry.sha && old.addedAt) return old;
      const raw=old && old.sha===entry.sha ? old : (await request("https://raw.githubusercontent.com/oliverreinicke/fage-spielwelten/main/"+catalogPath+"/"+encodeURIComponent(entry.name))).data;
      const addedAt=old?.addedAt || await firstUpload(entry.path);
      return {...raw,addedAt,file:entry.name,sha:entry.sha};
    }));
    const next=asGames(outcomes.map((result,i)=>result.status==="fulfilled" ? result.value : previous.get(entries[i].name)));
    if (!next.length && entries.length) return;
    const same=next.length===games.length && next.every(g=>previous.get(g.file)?.sha===g.sha && previous.get(g.file)?.addedAt===g.addedAt);
    if (!same) {games=next;render();}
    try {localStorage.setItem(cacheKey,JSON.stringify({checkedAt:outcomes.every(r=>r.status==="fulfilled") ? Date.now() : 0,games:next}));} catch {}
  } catch { /* The bundled catalogue remains playable when GitHub is unavailable. */ }
}
syncCatalog();
