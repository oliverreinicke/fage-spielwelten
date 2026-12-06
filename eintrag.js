"use strict";
const form = document.querySelector("#entry");
const ready = document.querySelector("#ready");
form.addEventListener("input", () => {
  ready.hidden = true;
  form.elements.url.setCustomValidity("");
});
form.addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  for (const key of Object.keys(data)) data[key] = data[key].trim();
  for (const [key,value] of Object.entries(data)) {
    if (!value) { form.elements[key].focus(); return; }
  }
  const url = new URL(data.url);
  if (url.protocol !== "https:" || url.username || url.password) {
    form.elements.url.setCustomValidity("Bitte gib einen öffentlichen HTTPS-Spiellink an.");
    form.elements.url.reportValidity(); return;
  }
  data.url = url.href;
  data.art = "neu";
  const slug = (data.title.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "spiel").slice(0,72);
  const target = new URL("https://github.com/oliverreinicke/fage-spielwelten/new/main");
  target.searchParams.set("filename","_data/spiele/90-"+slug+".json");
  target.searchParams.set("value",JSON.stringify(data,null,2)+"\n");
  document.querySelector("#preview-link").href = target.href;
  ready.hidden = false; ready.focus(); ready.scrollIntoView({block:"nearest"});
});