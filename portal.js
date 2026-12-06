"use strict";
document.documentElement.classList.add("js");

const cards = Array.from(document.querySelectorAll(".game"));
const search = document.querySelector("#search");
const filters = Array.from(document.querySelectorAll("[data-filter]"));
let activeFilter = "Alle";
const normalize = value => value.toLocaleLowerCase("de-CH").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function filterCards() {
  const needle = normalize(search.value.trim());
  let number = 0;
  for (const card of cards) {
    const haystack = normalize([card.dataset.code, card.dataset.topic, card.dataset.format,
      card.querySelector("h3").textContent, card.querySelector(".description").textContent].join(" "));
    card.hidden = (activeFilter !== "Alle" && card.dataset.format !== activeFilter) || !haystack.includes(needle);
    if (!card.hidden) number++;
  }
  document.querySelector("#count").textContent = number === 1 ? "1 Spiel" : number + " Spiele";
  document.querySelector("#empty").hidden = number > 0;
  for (const button of filters) button.setAttribute("aria-pressed", String(button.dataset.filter === activeFilter));
}
function resetFilters() { search.value = ""; activeFilter = "Alle"; filterCards(); }
search.addEventListener("input", filterCards);
filters.forEach(button => button.addEventListener("click", () => { activeFilter = button.dataset.filter; filterCards(); }));
document.querySelector("#reset").addEventListener("click", () => { resetFilters(); search.focus(); });
document.querySelector("[data-open]").addEventListener("click", event => {
  resetFilters();
  const lesson = document.getElementById("karte-" + event.currentTarget.dataset.open).querySelector(".lesson");
  lesson.open = true;
  lesson.querySelector("summary").focus({preventScroll:true});
  lesson.scrollIntoView({block:"center"});
});
let feedbackTimer;
for (const button of document.querySelectorAll("[data-copy]")) {
  button.addEventListener("click", async () => {
    const url = new URL(button.dataset.copy, document.baseURI).href;
    try {
      await navigator.clipboard.writeText(url);
      const status = document.querySelector("#toast");
      clearTimeout(feedbackTimer);
      status.textContent = "Spiellink kopiert";
      feedbackTimer = setTimeout(() => { status.textContent = ""; }, 2600);
    } catch {
      const input = document.querySelector("#shareValue");
      input.value = url;
      document.querySelector("#shareDialog").showModal();
      input.select();
    }
  });
}

// Illustrationen für pixelbasierte und fallorientierte Spiele.
function drawPoster(canvas) {
  const type = canvas.dataset.art;
  if (!canvas.clientWidth) return;
  if (type === "harbor" && typeof window.drawCover === "function") { window.drawCover(canvas); return; }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = 600, h = 304;
  canvas.width = w; canvas.height = h;
  const theme = {snake:["#231121","#62273b"], flow:["#082d39","#145463"], lungs:["#182d45","#344d68"]}[type];
  if (!theme) return;
  const bg = ctx.createLinearGradient(0,0,w,h); bg.addColorStop(0,theme[0]); bg.addColorStop(1,theme[1]);
  ctx.fillStyle = bg; ctx.fillRect(0,0,w,h);
  ctx.lineWidth=1; ctx.strokeStyle="rgba(215,244,238,.07)";
  for(let i=0;i<w;i+=18){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,h);ctx.stroke();}
  for(let i=0;i<h;i+=18){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(w,i);ctx.stroke();}
  if(type === "snake"){
    const cells = [[-1,9],[0,9],[1,9],[2,9],[2,8],[2,7],[2,6],[3,6],[4,6],[5,6],[5,7],[5,8],[5,9],[6,9],[7,9],[8,9],[8,8],[8,7],[8,6],[8,5],[8,4],[9,4],[10,4],[11,4],[12,4],[12,5],[12,6],[13,6],[14,6],[15,6]];
    ctx.save();ctx.transform(1.05,-.115,.22,.98,-5,7);
    cells.forEach(([x,y],i)=>{const X=x*24,Y=y*24;ctx.fillStyle="#6f1736";ctx.fillRect(X,Y+5,23,24);
      ctx.fillStyle=i===cells.length-1?"#ff94a5":"#f25777";ctx.fillRect(X,Y,23,22);
      ctx.fillStyle="#ff9ba8";ctx.fillRect(X+2,Y+1,19,3);
      if(i===cells.length-1){ctx.fillStyle="#3e1324";ctx.fillRect(X+15,Y+3,4,5);ctx.fillRect(X+15,Y+14,4,5);}});
    ctx.fillStyle="#ffc988";ctx.fillRect(434,127,16,16);ctx.fillStyle="#fff4ce";ctx.fillRect(438,123,8,24);ctx.fillRect(430,131,24,8);
    for(const [x,y] of [[57,109],[193,50],[354,230],[550,200],[474,70]]) {ctx.fillStyle="#e88c9c";ctx.fillRect(x,y,3,10);ctx.fillRect(x-3,y+3,9,3);}
    ctx.restore();
  } else if(type === "flow"){
    const paths=[[[0,250],[130,180],[215,180],[310,108],[425,108],[620,17]],[[0,38],[132,102],[235,102],[310,162],[425,162],[620,268]],[[0,200],[78,162],[180,162],[263,225],[404,225],[590,130]]];
    paths.forEach((p,i)=>{ctx.lineJoin="round";ctx.lineCap="round";ctx.strokeStyle=["#86f4ca","#f57987","#69bcda"][i];
      ctx.lineWidth=6;ctx.beginPath();p.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
      p.slice(1,-1).forEach(([x,y])=>{ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.fillStyle=theme[0];ctx.fill();ctx.lineWidth=3;ctx.stroke();});});
  } else {
    ctx.save();ctx.translate(305,142);ctx.strokeStyle="#b4e6dc";ctx.lineWidth=6;ctx.lineCap="round";ctx.lineJoin="round";
    for(const side of [-1,1]) {ctx.save();ctx.scale(side,1);ctx.beginPath();ctx.moveTo(16,-44);ctx.bezierCurveTo(50,-119,98,-69,115,7);ctx.bezierCurveTo(125,43,122,73,98,76);ctx.bezierCurveTo(65,77,10,55,11,32);ctx.closePath();ctx.fillStyle="#56979e";ctx.fill();ctx.stroke();ctx.strokeStyle="#e1f2d8";ctx.lineWidth=4;
    for(const [a,b,c,d] of [[5,-38,56,-4],[56,-4,88,-20],[56,-4,81,21],[81,21,99,26],[56,-4,54,36],[54,36,39,45]]){ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();}ctx.restore();}
    ctx.beginPath();ctx.moveTo(0,-94);ctx.lineTo(0,-42);ctx.lineTo(-25,-16);ctx.moveTo(0,-42);ctx.lineTo(25,-16);ctx.strokeStyle="#d9f0df";ctx.lineWidth=10;ctx.stroke();ctx.restore();
  }
}
const posters = Array.from(document.querySelectorAll("canvas[data-art]"));
if ("ResizeObserver" in window) {
  const observer = new ResizeObserver(entries => entries.forEach(entry => drawPoster(entry.target)));
  posters.forEach(canvas => observer.observe(canvas));
} else { posters.forEach(drawPoster); window.addEventListener("resize", () => posters.forEach(drawPoster)); }
