import * as T from './three.module.min.js';
import { GLTFLoader } from './GLTFLoader.js';
import {build,noiseTexture} from './licht.js?v=licht17';
const $=id=>document.getElementById(id);
const stops=[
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
,rects=[[3.0,11.175,0.14,3.15],[3.0,17.025,0.14,4.35],[3.505,12.79,1.01,0.074],[3.505,14.81,1.01,0.074],[7.8,9.6,9.6,0.14],[-6.6,14.4,0.17,9.6],[12.6,14.4,0.14,9.6],[-1.8,19.2,9.6,0.17],[7.8,19.2,9.6,0.17],[2.713,18.87,0.3801,0.3801],[3.287,18.87,0.3801,0.3801],[1.92,9.735,1.877,0.39],[0.16,9.75,1.5,0.42],[-1.112,9.84,0.82,0.36],[-5.29,9.98,1.56,0.365],[-4.15,9.85,0.328,0.328],[1.8,11.367,1.6,1.2],[1.8,11.367,1.18,2.046],[-1.57,12.18,1.65,1.16],[-1.57,12.18,0.52,2.015],[-2.364,11.775,0.476,0.473],[-0.776,12.585,0.476,0.473],[-4.92,12.33,1.7476,1.3036],[-4.92,12.33,0.699,2.0536],[-5.6744,11.8553,0.5166,0.5139],[-4.1656,12.8047,0.5166,0.5139],[-2.83,15.36,1.7059,1.241],[-2.83,15.36,0.6201,2.0385],[-3.6432,14.9952,0.499,0.4962],[-2.0168,15.7248,0.499,0.4962],[-5.34,16.11,1.2,1.6],[-5.34,16.11,2.046,1.18],[-2.9,18.41,1.6,0.65],[-2.9,17.872,1.2,0.43],[-5.21,18.41,1.6,0.65],[-5.21,17.872,1.2,0.43],[0.42,16.468,0.813,1.2821],[-0.42,16.14,0.38,0.36],[2.46,16.21,0.341,1.575],[1.86,18.41,0.7819,0.609],[-0.59,18.4,0.58,0.58],[0.19,18.51,0.35,0.35],[-1.37,18.51,0.35,0.35],[0.76,18.52,0.35,0.35],[-6.09,14.09,0.341,1.575],[-6.24,11.14,0.42,1.1],[3.38,11.72,0.39,1.507],[5.46,11.29,1.6,1.2],[5.46,11.29,1.18,2.046],[5.74,14.38,1.6918,1.2202],[5.74,14.38,0.5942,2.0329],[4.9316,14.0046,0.4932,0.4903],[6.5484,14.7554,0.4932,0.4903],[5.25,17.62,1.2,1.6],[5.25,17.62,2.046,1.18],[8.5,10.04,1.575,0.341],[11.87,10.64,0.738,0.7238],[10.43,9.94,1.576,0.42],[8.8,12.41,1.135,1.6],[8.8,14.22,1.135,1.6],[8.8,16.03,1.135,1.6],[11.095,15.02,0.74,1.24],[11.66,14.18,0.38,0.36],[12.11,16.08,0.341,1.575],[12.11,13.13,0.341,1.575],[8.57,18.46,1.6,0.65],[8.57,17.922,1.2,0.43],[11.36,18.38,0.58,0.58],[10.38,18.22,0.35,0.35],[7.19,10.63,0.35,0.35],[17.175,0.0,3.15,0.14],[23.025,0.0,4.35,0.14],[18.79,-0.505,0.074,1.01],[20.81,-0.505,0.074,1.01],[15.6,-4.8,0.14,9.6],[20.4,9.6,9.6,0.14],[20.4,-9.6,9.6,0.14],[25.2,4.8,0.17,9.6],[25.2,-4.8,0.17,9.6],[24.87,0.287,0.3801,0.3801],[24.87,-0.287,0.3801,0.3801],[15.735,1.08,0.39,1.877],[15.75,2.84,0.42,1.5],[15.84,4.112,0.36,0.82],[15.98,8.29,0.365,1.56],[15.85,7.15,0.328,0.328],[17.367,1.2,1.2,1.6],[17.367,1.2,2.046,1.18],[18.18,4.14,1.3492,1.777],[18.18,4.14,2.0628,0.7575],[17.873,4.9768,0.5266,0.5292],[18.487,3.3032,0.5266,0.5292],[18.33,7.92,1.3036,1.7476],[18.33,7.92,2.0536,0.699],[17.8553,8.6744,0.5139,0.5166],[18.8047,7.1656,0.5139,0.5166],[21.36,5.83,1.241,1.7059],[21.36,5.83,2.0385,0.6201],[20.9952,6.6432,0.4962,0.499],[21.7248,5.0168,0.4962,0.499],[22.01,8.86,1.6,0.65],[22.01,8.322,1.2,0.43],[24.41,5.9,0.65,1.6],[23.872,5.9,0.43,1.2],[24.41,8.21,0.65,1.6],[23.872,8.21,0.43,1.2],[22.468,2.58,1.2821,0.813],[22.14,3.42,0.36,0.38],[22.21,0.54,1.575,0.341],[24.41,1.14,0.609,0.7819],[24.4,3.59,0.58,0.58],[24.51,2.81,0.35,0.35],[24.51,4.37,0.35,0.35],[24.52,2.24,0.35,0.35],[17.14,9.24,1.1,0.42],[20.05,7.06,0.365,1.56],[20.05,8.76,0.39,1.507],[17.72,-0.38,1.507,0.39],[17.29,-2.46,1.2,1.6],[17.29,-2.46,2.046,1.18],[20.38,-2.74,1.2202,1.6918],[20.38,-2.74,2.0329,0.5942],[20.0046,-1.9316,0.4903,0.4932],[20.7554,-3.5484,0.4903,0.4932],[19.82,-4.027,0.35,0.35],[23.62,-2.25,1.6,1.2],[23.62,-2.25,1.18,2.046],[16.04,-5.5,0.341,1.575],[16.64,-8.87,0.7238,0.738],[15.94,-7.43,0.42,1.576],[18.41,-5.8,1.6,1.135],[20.22,-5.932,1.6,1.135],[22.03,-6.064,1.6,1.135],[21.02,-8.095,1.24,0.74],[20.18,-8.66,0.36,0.38],[22.08,-9.11,1.575,0.341],[19.13,-9.11,1.575,0.341],[24.46,-5.57,0.65,1.6],[23.922,-5.57,0.43,1.2],[24.38,-8.36,0.58,0.58],[24.22,-7.38,0.35,0.35],[16.63,-4.19,0.35,0.35],[3.0,-11.175,0.14,3.15],[3.0,-17.025,0.14,4.35],[2.495,-12.79,1.01,0.074],[2.495,-14.81,1.01,0.074],[-1.8,-9.6,9.6,0.14],[12.6,-14.4,0.14,9.6],[-6.6,-14.4,0.14,9.6],[7.8,-19.2,9.6,0.17],[-1.8,-19.2,9.6,0.17],[3.287,-18.87,0.3801,0.3801],[2.713,-18.87,0.3801,0.3801],[4.08,-9.735,1.877,0.39],[5.84,-9.75,1.5,0.42],[7.112,-9.84,0.82,0.36],[11.29,-9.98,1.56,0.365],[10.15,-9.85,0.328,0.328],[4.2,-11.367,1.6,1.2],[4.2,-11.367,1.18,2.046],[7.57,-12.18,1.777,1.3492],[7.57,-12.18,0.7575,2.0628],[8.4068,-11.873,0.5292,0.5266],[6.7332,-12.487,0.5292,0.5266],[10.92,-12.33,1.7476,1.3036],[10.92,-12.33,0.699,2.0536],[11.6744,-11.8553,0.5166,0.5139],[10.1656,-12.8047,0.5166,0.5139],[8.83,-15.36,1.7059,1.241],[8.83,-15.36,0.6201,2.0385],[9.6432,-14.9952,0.499,0.4962],[8.0168,-15.7248,0.499,0.4962],[11.34,-16.11,1.2,1.6],[11.34,-16.11,2.046,1.18],[8.9,-18.41,1.6,0.65],[8.9,-17.872,1.2,0.43],[11.27,-18.52,1.64,0.42],[5.58,-16.468,0.813,1.2821],[6.42,-16.14,0.38,0.36],[3.54,-16.21,0.341,1.575],[4.14,-18.41,0.7819,0.609],[6.59,-18.4,0.58,0.58],[5.81,-18.51,0.35,0.35],[7.37,-18.51,0.35,0.35],[5.24,-18.52,0.35,0.35],[12.09,-14.09,0.341,1.575],[12.24,-11.14,0.42,1.1],[2.62,-11.72,0.39,1.507],[0.54,-11.29,1.6,1.2],[0.54,-11.29,1.18,2.046],[0.26,-14.38,1.6918,1.2202],[0.26,-14.38,0.5942,2.0329],[1.0684,-14.0046,0.4932,0.4903],[-0.5484,-14.7554,0.4932,0.4903],[-4.45,-18.38,1.6,0.65],[-4.45,-17.842,1.2,0.43],[0.75,-17.62,1.2,1.6],[0.75,-17.62,2.046,1.18],[-2.5,-10.04,1.575,0.341],[-5.87,-10.64,0.738,0.7238],[-4.43,-9.94,1.576,0.42],[-2.8,-13.39,1.135,1.6],[-2.8,-15.85,1.135,1.6],[-2.77,-11.597,1.6027,0.5103],[-5.095,-15.02,0.74,1.24],[-5.66,-14.18,0.38,0.36],[-6.11,-16.08,0.341,1.575],[-6.11,-13.13,0.341,1.575],[-2.57,-18.46,1.6,0.65],[-2.57,-17.922,1.2,0.43],[-1.19,-10.63,0.35,0.35],[-11.175,-3.6,3.15,0.14],[-17.025,-3.6,4.35,0.14],[-14.81,-4.105,0.074,1.01],[-12.79,-4.105,0.074,1.01],[-9.6,-8.4,0.14,9.6],[-15.6,6.0,7.2,0.17],[-14.4,-13.2,9.6,0.14],[-19.2,-10.755,0.14,4.89],[-19.2,-5.955,0.17,4.71],[-19.2,1.2,0.14,9.6],[-18.87,-3.887,0.3801,0.3801],[-18.87,-3.313,0.3801,0.3801],[-9.735,-2.52,0.39,1.877],[-9.75,-0.76,0.42,1.5],[-9.84,0.512,0.36,0.82],[-9.98,4.69,0.365,1.56],[-9.85,3.55,0.328,0.328],[-11.367,-2.4,1.2,1.6],[-11.367,-2.4,2.046,1.18],[-12.18,0.97,1.16,1.65],[-12.18,0.97,2.015,0.52],[-11.775,0.176,0.473,0.476],[-12.585,1.764,0.473,0.476],[-13.07,3.14,0.35,0.35],[-13.01,2.68,0.35,0.35],[-13.25,3.67,0.35,0.35],[-15.36,2.23,1.241,1.7059],[-15.36,2.23,2.0385,0.6201],[-14.9158,1.4572,0.4962,0.499],[-15.8042,3.0028,0.4962,0.499],[-16.01,5.26,1.6,0.65],[-16.01,4.722,1.2,0.43],[-18.41,2.3,0.65,1.6],[-17.872,2.3,0.43,1.2],[-18.41,4.61,0.65,1.6],[-17.872,4.61,0.43,1.2],[-16.468,-1.02,1.2821,0.813],[-16.14,-0.18,0.36,0.38],[-16.21,-3.06,1.575,0.341],[-18.41,-2.46,0.609,0.7819],[-18.4,-0.01,0.58,0.58],[-18.51,-0.79,0.35,0.35],[-18.51,0.77,0.35,0.35],[-18.52,-1.36,0.35,0.35],[-14.09,5.49,1.575,0.341],[-11.14,5.64,1.1,0.42],[-11.72,-3.98,1.507,0.39],[-11.29,-6.06,1.2,1.6],[-11.29,-6.06,2.046,1.18],[-14.38,-6.67,1.2202,1.6918],[-14.38,-6.67,2.0329,0.5942],[-13.9459,-7.4485,0.4903,0.4932],[-14.8141,-5.8915,0.4903,0.4932],[-10.06,-7.18,0.365,1.56],[-10.95,-9.37,0.65,1.6],[-11.488,-9.37,0.43,1.2],[-17.62,-5.85,1.6,1.2],[-17.62,-5.85,1.18,2.046],[-10.04,-9.1,0.341,1.575],[-10.64,-12.47,0.7238,0.738],[-9.94,-11.03,0.42,1.576],[-13.39,-9.4,1.6,1.135],[-15.85,-9.4,1.6,1.135],[-15.02,-11.695,1.24,0.74],[-14.18,-12.26,0.36,0.38],[-16.08,-12.71,1.575,0.341],[-13.13,-12.71,1.575,0.341],[-18.46,-9.17,0.65,1.6],[-17.922,-9.17,0.43,1.2],[-18.38,-11.96,0.58,0.58],[-18.22,-10.98,0.35,0.35],[-10.63,-7.79,0.35,0.35],[-17.44,-12.84,0.21,0.26],[-8.1,-9.6,3.0,0.14],[14.1,-9.6,3.0,0.14],[14.1,9.6,3.0,0.14],[-12.9,9.6,12.6,0.17],[-19.2,16.55,0.14,13.9],[-23.3,16.55,0.14,13.9],[-23.3,1.05,0.17,17.1],[-21.25,-7.5,4.1,0.14],[-21.25,23.5,4.1,0.14],[-22.415,-6.6125,0.074,1.165],[-20.085,-6.6125,0.074,1.165],[-22.88,-6.03,0.84,0.11],[-19.62,-6.03,0.84,0.11],[-20.085,10.1825,0.074,1.165],[-22.415,10.1825,0.074,1.165],[-22.88,9.6,0.84,0.11],[-19.62,9.6,0.84,0.11],[-19.8575,9.115,1.315,0.074],[-19.8575,6.485,1.315,0.074],[-19.2,9.37,0.14,0.44],[-19.2,6.23,0.14,0.44],[-19.64,12.29,0.45,1.12],[-19.42,17.39,0.21,0.26],[-22.68,8.77,0.35,0.35],[-22.23,8.72,0.35,0.35],[-19.16,9.43,0.4489,0.4489],[-6.97,9.34,0.4489,0.4489],[-6.77,-6.85,0.4489,0.4489],[6.92,-6.39,0.4489,0.4489],[7.11,6.58,0.4489,0.4489],[-23.04,2.0,0.4489,0.4489],[-23.04,-3.64,0.4489,0.4489],[15.46,9.32,0.4489,0.4489],[15.46,-9.32,0.4489,0.4489],[-10.35,6.43,0.7149,0.8913],[-11.77,6.37,1.575,0.341],[-5.66,9.03,1.575,0.341],[-3.94,9.04,1.56,0.365],[-7.14,-5.63,0.341,1.575],[-9.21,-8.02,0.365,1.56],[-4.28,-7.16,1.575,0.341],[-4.16,-9.21,1.56,0.365],[8.52,8.99,1.575,0.341],[10.29,8.99,1.575,0.341],[12.02,9.25,1.12,0.45],[-17.68,-2.67,0.45,1.12],[-7.16,-1.87,0.341,1.575],[-12.9,14.5,12.6,0.14],[-9.52,12.28,1.6,0.65],[-9.52,11.742,1.2,0.43],[-13.14,12.28,1.6,0.65],[-13.14,11.742,1.2,0.43],[-16.25,12.28,1.6,0.65],[-16.25,11.742,1.2,0.43],[-12.28,13.84,1.575,0.341],[-8.09,13.84,1.575,0.341],[9.66,-4.793,0.944,0.883],[10.63,-4.793,0.944,0.883],[11.6,-4.793,0.944,0.883],[9.66,-3.847,0.944,0.883],[10.63,-3.847,0.944,0.883],[11.6,-3.847,0.944,0.883],[9.66,-0.473,0.944,0.883],[10.63,-0.473,0.944,0.883],[11.6,-0.473,0.944,0.883],[9.66,0.473,0.944,0.883],[10.63,0.473,0.944,0.883],[11.6,0.473,0.944,0.883],[9.66,3.847,0.944,0.883],[10.63,3.847,0.944,0.883],[11.6,3.847,0.944,0.883],[9.66,4.793,0.944,0.883],[10.63,4.793,0.944,0.883],[11.6,4.793,0.944,0.883],[8.82,2.06,0.519,0.519],[11.9,-1.68,0.519,0.519],[12.6,3.25,0.519,0.519],[8.66,-4.06,0.519,0.519],[9.87,-6.19,0.519,0.519],[10.5,2.17,0.48,0.48],[10.31,-2.19,0.48,0.48],[12.57,-3.89,0.48,0.48],[8.37,4.94,0.48,0.48],[12.88,6.31,1.0,1.5],[-5.94,6.6,1.32,0.148],[-4.62,6.6,1.32,0.148],[-3.3,6.6,1.32,0.148],[-1.98,6.6,1.32,0.148],[-0.66,6.6,1.32,0.148],[0.66,6.6,1.32,0.148],[1.98,6.6,1.32,0.148],[3.91,7.21,0.07,1.22],[4.62,6.6,1.32,0.148],[5.94,6.6,1.32,0.148],[6.6,5.94,0.148,1.32],[6.6,4.62,0.148,1.32],[6.6,3.3,0.148,1.32],[6.6,1.98,0.148,1.32],[6.6,0.66,0.148,1.32],[6.6,-0.66,0.148,1.32],[6.6,-1.98,0.148,1.32],[6.6,-3.3,0.148,1.32],[6.6,-4.62,0.148,1.32],[6.6,-5.94,0.148,1.32],[5.94,-6.6,1.32,0.148],[4.62,-6.6,1.32,0.148],[3.3,-6.6,1.32,0.148],[1.98,-6.6,1.32,0.148],[0.66,-6.6,1.32,0.148],[-0.66,-6.6,1.32,0.148],[-2.59,-7.21,0.07,1.22],[-3.3,-6.6,1.32,0.148],[-4.62,-6.6,1.32,0.148],[-5.94,-6.6,1.32,0.148],[-6.6,-5.94,0.148,1.32],[-6.6,-4.62,0.148,1.32],[-6.6,-3.3,0.148,1.32],[-6.6,-1.98,0.148,1.32],[-6.6,-0.66,0.148,1.32],[-6.6,0.66,0.148,1.32],[-6.6,1.98,0.148,1.32],[-6.6,3.3,0.148,1.32],[-6.6,4.62,0.148,1.32],[-6.6,5.94,0.148,1.32],[0.0,2.04,2.82,0.46],[-6.12,1.63,0.46,2.82],[0.0,-2.04,2.82,0.46],[6.12,-1.63,0.46,2.82],[0.0,0.0,3.9,3.4]];
const mobile=matchMedia('(pointer:coarse)').matches;
let scene,cam,ortho,renderer,root,reflection,mirrorCamera,target,finish;
const exposure={value:1},plan={value:false},capture={value:false},mirrored={value:false},mirror={value:null},resolution={value:new T.Vector2()};
const lightMode=(mobile&&navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=4)||new URLSearchParams(location.search).has('leicht');
let map=false,ang=.074,tilt=1.345,zoom=1,current=0,yaw=0,pitch=0,x=0,z=0,vx=0,vz=0,t0=0,bob=0;
let drag=null,stick=null,jx=0,jz=0,last=0,hintTimer,dirty=true;
const key=new Set(),panels=['menu','help'],pads=[],pinBtns=[];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), fmt=n=>String(n+1).padStart(2,'0');
const V=T.Vector3,view=$('view');
function notice(txt,duration=6000){
 $('hint').innerHTML=txt;$('hint').classList.remove('out');clearTimeout(hintTimer);
 if(duration)hintTimer=setTimeout(()=>$('hint').classList.add('out'),duration);
}
function instructions(){notice(mobile?'<b>Links</b> gehen  ·  <b>Im Bild ziehen</b> zum Umsehen':'<b>W A S D</b> &nbsp; Gehen &nbsp; · &nbsp; <b>Maus ziehen</b> &nbsp; Umsehen',8500)}
function panelsOff(){panels.forEach(p=>$(p).hidden=true);$('where').ariaExpanded='false'}
function pop(n){let off=$(n).hidden;panelsOff();$(n).hidden=!off;$('where').ariaExpanded=String(!$('menu').hidden);if(n==='menu'&&off)pads[current].scrollIntoView({block:'nearest'})}
function label(i){
 current=(i+stops.length)%stops.length;
 $('where').querySelector('i').textContent=fmt(current);$('where').querySelector('span').textContent=stops[current][0];
 pads.forEach((b,j)=>b.classList.toggle('on',j===current));pinBtns.forEach((b,j)=>b.classList.toggle('sel',j===current));
}
function reset(){key.clear();drag=null;stick=null;jx=jz=vx=vz=0;$('nub').style.transform=''}
function go(i){
 reset();panelsOff();label(i);
 [,x,z,yaw,pitch]=stops[current];
 // In portrait the recording includes both door jambs and more of the floor.
 if(current===0&&cam.aspect<1){x=-21.12;z=17.52;pitch=-.129;}
 if(map)toggleMap();dirty=true;
}
const planCenters=[[-21.2,14.65],[-13.7,7.85],[0,0],[-1.8,14.38],[7.8,14.38],[10.9,0],[20.4,4.8],[20.4,-4.8],[7.8,-14.38],[-1.8,-14.38],[-8.1,-5.65],[-14.4,1.2],[-14.4,-8.4]];
function nearby(){
 let i;
 if(x<-19.2)i=0;
 else if(x<-9.6)i=z>6?1:z<-3.6?12:11;
 else if(x>15.6)i=z>0?6:7;
 else if(z>9.6)i=x<3?3:4;
 else if(z<-9.6)i=x>3?8:9;
 else if(Math.abs(x)<6.6&&Math.abs(z)<6.6)i=2;
 else if(x>6.6)i=5;
 else if(z>6.6)i=1;
 else i=10;
 if(i!==current)label(i);
}
function toggleMap(){
 map=!map;panelsOff();reset();dirty=true;
 for(const ch of root.children){
  if(/^(Decke|Hochbau|Horizont|Durchblicke)/.test(ch.name))ch.visible=!map;
 }
 $('pins').hidden=!map;$('pad').hidden=map;
 $('plan').querySelector('span').textContent=map?'Rundgang':'Grundriss';$('plan').setAttribute('aria-label',map?'Rundgang':'3D-Grundriss');
 $('plan').querySelector('path').setAttribute('d',map?'M4 10l8-7 8 7v11h-6v-7h-4v7H4z':'M3 3h18v18H3zM11 3v7H3m9 11v-6h4m5-6h-5');
 scene.background.set(map?0xe0e5de:0xe4edf3);
 if(map){ang=.046;tilt=1.37;zoom=1;notice('<b>Ort auswählen</b> &nbsp; · &nbsp; Ziehen zum Drehen',0)}
 else instructions();
}
function buttons(){
 $('pins').replaceChildren();
 for(let i=0;i<stops.length;i++){
  const b=document.createElement('button'),p=document.createElement('button');
  b.innerHTML='<span>'+fmt(i)+'</span>'+stops[i][0];p.innerText=fmt(i);p.setAttribute('aria-label',stops[i][0]);
  b.onclick=p.onclick=()=>go(i);pads.push(b);pinBtns.push(p);$('menu').append(b);$('pins').append(p);
 }
 $('back').onclick=()=>go(current-1);$('next').onclick=()=>go(current+1);
 $('where').onclick=()=>pop('menu');$('close').onclick=panelsOff;$('how').onclick=()=>pop('help');
 $('plan').onclick=toggleMap;
 $('light').oninput=e=>{exposure.value=e.target.value/100;dirty=true};
 $('full').hidden=!document.fullscreenEnabled;
 $('full').onclick=async()=>{try{await(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}catch{notice('Vollbild ist in dieser Ansicht nicht verfügbar.')}};
}
function interactions(){
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return;
  if(e.key==='Escape'){if(panels.some(k=>!$(k).hidden))panelsOff();else if(map)toggleMap();return}
  if(e.code==='KeyM'&&!e.repeat)toggleMap();
  if(e.code==='KeyF'&&!e.repeat)$('full').click();
  if(['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyW','KeyS','KeyA','KeyD','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();key.add(e.code);panelsOff()}
 });
 addEventListener('keyup',e=>key.delete(e.code));
 addEventListener('blur',reset);
 view.onpointerdown=e=>{
  panelsOff();view.focus({preventScroll:true});view.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 };
 view.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
  if(map){ang-=dx*.007;tilt=clamp(tilt+dy*.005,.32,1.555)}
  else{const speed=mobile?.0055:.004;yaw+=dx*speed;pitch=clamp(pitch-dy*speed,-1.32,1.42)}
  dirty=true;
 };
 view.onlostpointercapture=e=>{if(drag&&drag.id===e.pointerId)drag=null};
 view.onwheel=e=>{if(map){zoom=clamp(zoom*Math.exp(-e.deltaY*.0012),.72,3.3);dirty=true}e.preventDefault()};
 const pad=$('pad');
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);stick=e.pointerId;pad.onpointermove(e)};
 pad.onpointermove=e=>{if(stick!==e.pointerId)return;let r=pad.getBoundingClientRect(),a=e.clientX-r.left-52,b=e.clientY-r.top-52,d=Math.max(34,Math.hypot(a,b));jx=a/d;jz=-b/d;$('nub').style.transform='translate('+jx*34+'px,'+(-jz*34)+'px)'};
 pad.onlostpointercapture=()=>{stick=null;jx=jz=0;$('nub').style.transform=''};
}
function free(a,b){
 for(const [cx,cz,w,h] of rects)if(Math.abs(a-cx)<w*.5+.202&&Math.abs(b-cz)<h*.5+.202)return false;
 return true;
}
function motion(dt){
 const down=k=>+key.has(k);
 if(map)return;
 const strafe=down('KeyD')-down('KeyA')+jx;
 const forward=Math.max(down('KeyW'),down('ArrowUp'))-Math.max(down('KeyS'),down('ArrowDown'))+jz;
 const turn=down('ArrowRight')-down('ArrowLeft');
 if(turn){yaw+=turn*dt*1.8;dirty=true}
 const sp=(key.has('ShiftLeft')||key.has('ShiftRight')?4.5:2.6)/Math.max(1,Math.hypot(strafe,forward));
 const soft=1-Math.exp(-dt*15);
 vx+=((Math.sin(yaw)*forward+Math.cos(yaw)*strafe)*sp-vx)*soft;
 vz+=((-Math.cos(yaw)*forward+Math.sin(yaw)*strafe)*sp-vz)*soft;
 if(Math.abs(vx)+Math.abs(vz)>.008){
  const a=x+vx*dt,b=z+vz*dt;
  if(free(a,z))x=a;if(free(x,b))z=b;
  dirty=true;nearby()
 }
 root.userData.entry(x,z,map);
 cam.position.set(x,1.592,z);cam.rotation.set(pitch,-yaw,0,'YXZ');
}
function resize(){
 const W=Math.max(2,innerWidth),H=Math.max(2,innerHeight);cam.aspect=W/H;cam.fov=cam.aspect<1?78:56;cam.updateProjectionMatrix();
 let s=Math.min(devicePixelRatio||1,Math.sqrt((mobile||lightMode?1190000:2359296)/(W*H)),2);
 renderer.setPixelRatio(s);renderer.setSize(W,H,false);renderer.getDrawingBufferSize(resolution.value);
 if(reflection)reflection.setSize(Math.ceil(resolution.value.x*.43),Math.ceil(resolution.value.y*.43));
 if(target)target.setSize(resolution.value.x,resolution.value.y);
 dirty=true;
}
function aerial(){
 let a=innerWidth/innerHeight,r=Math.min(1,innerHeight/750),span=Math.max(57/a,58+8*(1-r))/zoom;
 ortho.left=-span*a/2;ortho.right=-ortho.left;ortho.top=span/2;ortho.bottom=-span/2;
 ortho.position.set(1+68*Math.sin(ang)*Math.cos(tilt),68*Math.sin(tilt),2+68*Math.cos(ang)*Math.cos(tilt));
 ortho.lookAt(1,0,2);ortho.updateProjectionMatrix();ortho.updateMatrixWorld();
 pinBtns.forEach((button,i)=>{let p=new V(planCenters[i][0],1.9,planCenters[i][1]).project(ortho);button.style.left=((p.x+1)*50)+'%';button.style.top=((1-p.y)*50)+'%'})
}
const postCamera=new T.Camera();
function effects(){
 reflection=new T.WebGLRenderTarget(8,8,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthBuffer:true});
 mirrorCamera=new T.PerspectiveCamera();
 target=new T.WebGLRenderTarget(8,8,{samples:Math.min(renderer.capabilities.maxSamples,mobile?2:4),generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthTexture:new T.DepthTexture(8,8,T.UnsignedIntType)});
 const mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{
  resolution,base:{value:target.texture},zbuf:{value:target.depthTexture},inv:{value:new T.Matrix4()},focal:{value:1}},
 vertexShader:`varying vec2 uv0;
 void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 uv0;
 uniform sampler2D base,zbuf;
 uniform mat4 inv;
 uniform vec2 resolution;
 uniform float focal;
 vec3 pos(vec2 at){
  vec4 q=inv*vec4(2.*at-1.,texture2D(zbuf,at).r*2.-1.,1.);
  return q.xyz/q.w;
 }
 void main(){
  vec2 u=uv0;
  vec3 p=pos(u),n=normalize(cross(dFdx(p),dFdy(p)));
  vec3 color=textureLod(base,u,0.).rgb;
  if(p.z> -15.&&p.z< -.08){
   float occ=0.;
   vec2 scale=min(62.,.104*focal*resolution.y/(-p.z))/resolution;
   vec2 dir=vec2(.286,.958);
   for(int i=0;i<14;i++){
    dir=mat2(-.737,.676,-.676,-.737)*dir;
    float r=(float(i)+1.)/14.;
    vec3 v=pos(clamp(u+scale*dir*r*r,vec2(.001),vec2(.999)))-p;
    float len=length(v)+.0001;
    occ+=max(0.,(dot(n,v)-.0018)/len-.047)*max(0.,1.-len*3.2);
   }
   color*=max(.58,1.-occ*.126);
  }
  // Fine optics: faint light scatter around windows and luminous strips.
  float level=clamp(log2(resolution.y/740.),-.6,1.8);
  vec3 haze=textureLod(base,u,3.6+level).rgb*.62+textureLod(base,u,5.45+level).rgb*.38;
  color+=max(vec3(0.),haze-.42)*.123*(1.-color);
  color=mix(color,textureLod(base,u,1.15).rgb,.115);
  color=clamp(color,vec3(.0017),vec3(1.));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5)/238.;
 }`});
 finish=new T.Mesh(new T.PlaneGeometry(2,2),mat);finish.frustumCulled=false;
}
function render(){
 plan.value=map;
 if(map){aerial();root.userData.entry(x,z,true);}
 if(map||!target){renderer.setRenderTarget(null);renderer.render(scene,map?ortho:cam);return;}
 try{
  // Reflect the camera across the floor. Exclude the floor geometry itself.
  mirrorCamera.copy(cam);mirrorCamera.position.y*=-1;
  mirrorCamera.rotation.set(-pitch,-yaw,0,'YXZ');
  capture.value=true;mirrored.value=false;mirror.value=null;
  renderer.setRenderTarget(reflection);
  renderer.render(scene,mirrorCamera);
  capture.value=false;mirrored.value=true;mirror.value=reflection.texture;
  renderer.setRenderTarget(target);renderer.render(scene,cam);
  const un=finish.material.uniforms;
  un.inv.value.copy(cam.projectionMatrixInverse);un.focal.value=cam.projectionMatrix.elements[5];
  renderer.setRenderTarget(null);renderer.render(finish,postCamera);
  if(last===0&&renderer.getContext().getError()!==0)throw Error('Multisampling nicht verfügbar');
 }catch(e){
  console.warn(e);renderer.setRenderTarget(null);
  capture.value=mirrored.value=false;mirror.value=null;
  reflection.dispose();target.dispose();reflection=target=null;renderer.render(scene,cam);
 }
}
function tick(t){
 const dt=Math.min(.041,(t-last)/1000);last=t;motion(dt);
 if(dirty){render();dirty=false}
 requestAnimationFrame(tick);
}
async function texture(name,mipmap){
 const tex=await new T.TextureLoader().loadAsync('./'+name);
 tex.flipY=false;tex.generateMipmaps=mipmap;
 tex.minFilter=mipmap?T.LinearMipmapLinearFilter:T.LinearFilter;
 tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 return tex;
}
async function attributes(){
 const r=await fetch('./lux.bin');
 if(!r.ok)throw Error('Lichtdaten fehlen');
 let a=new Uint8Array(await r.arrayBuffer());
 if(a[0]===31&&a[1]===139){
  const stream=new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'));
  a=new Uint8Array(await new Response(stream).arrayBuffer());
 }
 return a;
}
export async function init(data,index){
 renderer=new T.WebGLRenderer({canvas:view,antialias:true,alpha:false,powerPreference:'high-performance'});
 let shaderError=false;
 renderer.debug.onShaderError=(gl,program,vs,fs)=>{
  shaderError=true;console.error(gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs));
 };
 scene=new T.Scene();scene.background=new T.Color(0xe4edf3);
 cam=new T.PerspectiveCamera(58,1,.032,116);
 ortho=new T.OrthographicCamera(-24,24,24,-24,.1,150);
 const [model,lux,atlas,env]=await Promise.all([new GLTFLoader().parseAsync(data,''),attributes(),texture('licht.webp',false),texture('spiegel.webp',true)]);
 const lights={capture,mirrored,mirror,resolution,luxMap:{value:atlas},probes:{value:env},grain:{value:noiseTexture()},exposure,plan};
 root=build(model,lux,lights);scene.add(root);
 if(!lightMode)effects();
 resize();
 const start=index();
 $('menu').replaceChildren();$('menu').hidden=true;
 buttons();go(start);motion(0);render();
 if(shaderError||renderer.getContext().isContextLost())throw Error('WebGL');
 interactions();addEventListener('resize',resize);instructions();
 dirty=false;requestAnimationFrame(tick);
}
