(()=>{
const $=id=>document.getElementById(id),places=[
 ["Eingang",-21.25,15.37,0,-0.114],
 ["Glasgang",-17.1,7.85,1.57,-0.055],
 ["Lichthof",2.68,5.95,-0.405,0.069],
 ["Atelier 5",-0.13,10.51,-2.81,-0.14],
 ["Tribüne am Gründach",4.23,13.56,1.445,-0.141],
 ["Lounge Gempen",13.91,4.53,-0.55,-0.125],
 ["Fensteratelier",16.47,5.11,1.688,-0.12],
 ["Raum mit Vorhang",19.94,-1.04,0.398,-0.152],
 ["Atelier 7",6.15,-10.54,0.31,-0.135],
 ["Tribüne bei Atelier 7",1.92,-13.81,-1.84,-0.123],
 ["Hofgang",-8.19,-7.85,3.125,-0.065],
 ["Atelier am Glasgang",-10.49,1.97,-1.664,-0.16],
 ["Raum mit Rundfenstern",-13.72,-4.38,-0.74,-0.088]
]
;
let at=Number(location.hash.slice(1))-1;
if(!Number.isInteger(at)||at<0||at>=places.length)at=0;
const picker=$('menu');
function show(i){
 at=(i+places.length)%places.length;
 let name=places[at][0];
 $('where').querySelector('span').textContent=name;
 $('where').querySelector('i').textContent=String(at+1).padStart(2,'0');
 $('still').src='./raum'+String(at).padStart(2,'0')+'.jpg?v=licht17';
 $('still').alt='3D-Ansicht · '+name;
 picker.hidden=true;
 $('where').ariaExpanded='false';
 [...picker.children].forEach((b,id)=>b.classList.toggle('on',id===at));
}
function buttons(){
 picker.replaceChildren();
 places.forEach(([name],i)=>{
  const b=document.createElement('button');b.textContent=String(i+1).padStart(2,'0')+'   '+name;
  b.onclick=()=>show(i);picker.append(b);
 });
 $('next').onclick=()=>show(at+1);$('back').onclick=()=>show(at-1);
 $('where').onclick=()=>{picker.hidden=!picker.hidden;$('where').ariaExpanded=String(!picker.hidden)};
 $('still').onclick=()=>{picker.hidden=true};
 $('retry').onclick=()=>location.replace(location.pathname+'?ansicht=3d#'+(at+1));
 show(at);
}
function still(reason){
 document.body.dataset.mode='still';$('msg').textContent='Bildansichten';
 $('infoLine').hidden=!reason;$('infoLine').textContent=reason||'';
 $('retry').hidden=false;$('help').hidden=true;
 buttons();
}
buttons();
function keyboard(e){
 if(document.body.dataset.mode==='3d')return;
 if(e.key==='ArrowRight')show(at+1);if(e.key==='ArrowLeft')show(at-1);
 if(e.key==='Escape')picker.hidden=true;
}
window.addEventListener('keydown',keyboard);
$('photos').onclick=()=>location.assign(location.pathname+'?bilder=1#'+(Number($('where').querySelector('i').textContent)));
if(new URLSearchParams(location.search).has('bilder')){still('');return}
const canvas=$('view');
const fail=err=>{console.error(err);still('3D ist gerade nicht verfügbar. Du kannst alle 13 Orte als Bilder ansehen.')};
canvas.addEventListener('webglcontextlost',()=>fail('WebGL'));
let timer=setTimeout(()=>{$('msg').textContent='3D lädt · Orte schon wählbar'},10500);
Promise.all([import('./rundgang.js?v=licht17'),fetch('./campus.bin')]).then(async ([viewer,response])=>{
 if(!response.ok)throw Error('Modell fehlt');
 const source=new Uint8Array(await response.arrayBuffer());
 const data=source[0]===31 && source[1]===139 ? await new Response(new Blob([source]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : source.buffer;
 if(data.byteLength!==8470356)throw Error('Modell unvollständig');
 $('msg').textContent='3D wird aufgebaut …';
 await viewer.init(data,()=>at);
 document.body.dataset.mode='3d';$('infoLine').hidden=true;
 removeEventListener('keydown',keyboard);
}).catch(fail).finally(()=>clearTimeout(timer));
})();