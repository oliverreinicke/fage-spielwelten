import * as T from './three.module.min.js';
import {mergeGeometries} from './BufferGeometryUtils.js';

// All world-space points share one daylight solution. Lux encodes either
// RGB irradiance (sqrt) or an offset inside a padded UV chart.
const vertexShader=`
attribute vec4 lux;
attribute vec4 edges;
varying vec3 P,N,lightRGB;
varying vec2 tc,chart;
varying vec4 edge;
void main(){
 P=(modelMatrix*vec4(position,1.)).xyz; N=mat3(modelMatrix)*normal; tc=uv; edge=edges;
 chart=lux.a<16.?vec2(0.):(vec2(lux.r,lux.b)+256.*vec2(lux.g,lux.a-16.)+.5)/vec2(4096.,3264.);
 lightRGB=lux.rgb/116.;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;

const fragmentShader=`
varying vec3 P,N,lightRGB;
varying vec2 tc,chart;
varying vec4 edge;
uniform vec4 pigment;
uniform int matID;
uniform sampler2D surface,luxMap,probes,grain,mirror;
uniform bool textured,plan,capture,mirrored,offscreen;
uniform vec2 resolution;
uniform float exposure;
float sat(float a){return clamp(a,0.,1.);}
float noiseAt(vec2 p){return texture2D(grain,p/256.).r-.5;}
float joint(float p,float width){
 float d=abs(fract(p+.5)-.5),aa=max(.00001,fwidth(p));
 return (1.-smoothstep(width-aa*.5,width+aa*.5,d))*sat(width*2.9/aa);
}
// Reflections from 16 ray-traced viewpoints, corrected for wall position.
vec3 reflectRoom(vec3 r,float rough){
 float x=P.x,z=P.z;int i=0;
 vec3 o=vec3(0,1.62,3.1),size=vec3(6.62,5.3,6.62),mid=vec3(0,5.3,0);
 if(max(abs(x),abs(z))<6.77){
  if(P.y>3.48){i=15;o=vec3(0,5.7,0);}
 }else{
  size=vec3(4.8,1.55,4.8);
  if(x< -19.2){i=1;o=vec3(-21.1,1.55,13.27);size=vec3(2.05,1.55,15.5);}
  else if(x< -9.6&&z>5.99){i=2;o=vec3(-13.5,1.6,7.8);size=vec3(6.,1.55,1.8);}
  else if(x>15.6){i=z>0.?6:7;o=vec3(20.4,1.6,z>0.?4.8:-4.8);}
  else if(x< -9.6){i=z< -3.6?12:11;o=vec3(-14.4,1.6,z< -3.6?-8.4:1.2);}
  else if(z>9.6){i=x<3.?3:4;o=vec3(x<3.?-1.71:7.8,1.56,14.4);}
  else if(z< -9.6){i=x<3.?9:8;o=vec3(x<3.?-1.75:7.8,1.55,-14.4);}
  else if(x>6.6){i=5;o=vec3(10.5,1.6,1.3);size=vec3(4.5,1.55,9.6);}
  else if(z>6.6||z< -6.6){i=z>0.?13:14;o=vec3(z>0.?1.3:1.5,1.6,z>0.?8.1:-8.1);size=vec3(10.,1.55,1.5);}
  else{i=10;o=vec3(-8.1,1.6,-.45);size=vec3(1.5,1.55,9.6);}
  mid=vec3(o.x,size.y,o.z);
  if(i==1)mid.z=8.;
  if(i==5)mid.z=0.;
 }
 vec3 dist=(size-sign(r)*clamp(P-mid,-size+.02,size-.02))/max(abs(r),vec3(.0001));
 vec3 look=normalize((P-o)+r*max(.6,min(dist.x,min(dist.y,dist.z))));
 vec2 uv=vec2(atan(look.x,look.z)*.15915494,asin(clamp(look.y,-1.,1.))*.31830989)+.5;
 float lod=clamp(rough*7.2,.5,5.15);
 vec2 padding=exp2(ceil(lod))*.52/vec2(1024.,512.);
 uv=clamp(uv,padding,1.-padding);
 vec2 addr=(vec2(mod(float(i),4.),floor(float(i)/4.))+uv)*.25;
 return (exp(textureLod(probes,addr,lod).rgb*4.25)-1.)/6.;
}
vec3 film(vec3 v){
 v=max(vec3(0.),v);
 vec3 t=(v*(1.79*v+.136))/(v*(1.68*v+.78)+.20);
 return clamp(t+.0018,0.,1.);
}
void main(){
 int m=matID;
 if(capture&&P.y<.017)discard;
 vec3 n=normalize(N),v=normalize(cameraPosition-P);
 if(dot(n,v)<0.)n=-n;
 float distanceEye=length(P-cameraPosition);
 vec3 L=chart.x>0.?texture2D(luxMap,chart).rgb*2.68421053:lightRGB;
 L*=L;
 float luma=dot(L,vec3(.25,.63,.12));
 L=mix(vec3(luma),L,.57);
 if(m<106)L*=mix(.64,1.05,smoothstep(.09,.57,luma));
 vec3 base=pigment.rgb;float opacity=pigment.a;
 if(textured){vec4 t=texture2D(surface,tc);base*=t.rgb;opacity*=t.a;}
 vec2 st=abs(n.y)>.6?P.xz:(abs(n.x)>.6?P.zy:P.xy);
 float rough=.75,gloss=0.;
 vec3 add=vec3(0.);
 bool soft=m==75||m==78,glass=m==10||m==56;
 if(m==7||m==16||m==23||m==38||m==65||m==27||m==4||m==9||soft||m==99){
  float radius=soft?.012:m==27?.004:.002;
  vec2 d=min(edge.xy,edge.zw);
  float e=min(d.x,d.y);
  vec3 dx=dFdx(P),dy=dFdy(P);
  float rim=1.-smoothstep(0.,radius+.35*fwidth(e),e);
  vec3 g=dFdx(e)*cross(dy,n)+dFdy(e)*cross(n,dx);
  n=normalize(n-rim*.71*sign(dot(dx,cross(dy,n)))*g/max(1e-12,length(g)));
  add+=rim*vec3(.017,.018,.019)*clamp(luma,.2,1.);
 }
 float facing=sat(dot(n,v)),F=pow(1.-facing,5.);
 if(m==0||m==61){
   float grit=noiseAt(st*290.);
   float sheen=noiseAt(st*25.)+.45*noiseAt(st*5.);
   float tile=max(joint(st.x/.6,.0017),joint(st.y/.6,.0017));
   base=mix(vec3(m==0?.068:.247),base,.08)*vec3(1.005,.986,.946);
   base*=1.+.093*grit+.046*sheen-.30*tile;
   gloss=(.044+.14*F)*(1.+.18*sheen-.66*tile);
   rough=.56+.06*sheen;
 }else if(m==85){
   float p=st.y/.118,board=floor(p);
   float footprint=max(fwidth(p),.001);
   float line=(1.-smoothstep(.015,.035+footprint*.58,abs(fract(p+.5)-.5)))*min(1.,.138/footprint);
   float seam=joint((st.x+1.45)/3.97,.001);
   float tone=textureLod(grain,vec2(board+.5,1.5)/256.,0.).r-.5;
   float wood=noiseAt(st*vec2(9.,480.))+.68*noiseAt(st*vec2(2.,130.));
   float patina=noiseAt(st*vec2(2.,6.));
   base=mix(base,vec3(.399,.326,.273),.89)*(1.+.44*tone+.26*wood+.20*patina);
   base*=1.-max(.94*line,.94*seam);
   float pin=1.-smoothstep(.002,.005+fwidth(st.x),length(vec2(fract((st.x+1.45)/.49625+.5)-.5,abs(fract(p)-.5)-.26)*vec2(.49625,.118)));
   base*=1.-.62*pin*sat(.012/fwidth(st.x));
   gloss=.025+.10*F;rough=.66;
 }else if(m==7||m==16||m==6||m==65){
   rough=m==7?.12:.29;
   gloss=m==7?.76:(m==65?.011:.215);
   gloss+=(m==65?.057:.36)*F;
   base*=m==7?.19:(m==65?.29:.46);
   if(m==16&&P.y>3.18)base*=.72+.22*noiseAt(st*vec2(73.,140.));
 }else if(m==23||m==38||m==9||m==4||m==29){
   gloss=(m==38?.088:.033)+.117*F;rough=m==38?.29:.54;
   base*=1.+.035*noiseAt(st*240.);
   if(m==4&&P.y>3.26&&max(abs(P.x),abs(P.z))<6.74){
    L=vec3(.78,.83,.85)+.13*L;
    gloss=.013;
   }
   if(m==9&&P.y>3.&&P.y<3.1)base*=.95+.039*noiseAt(st*42.);
   if(m==9&&P.x< -19.2&&P.y>3.&&P.y<3.1){
    float jointZ=abs(fract((P.z+7.49)/2.065+.5)-.5);
    if(jointZ<.066)discard;
   }
   if(m==23){
     base*=.927;
     gloss=.071+.24*F;rough=.38;
   }
 }else if(m==73||soft){
   float nap=noiseAt(st*560.)+.51*noiseAt(st*152.)+.33*noiseAt(st*18.);
   if(m==73)base=mix(base,vec3(.29,.26,.223),.61);
   base*=vec3(1.05,1.,.94)*(m==73?.72:.90)*(1.+.47*nap);
   add+=base*.29*L*pow(1.-facing,2.);
 }else if(m==25||m==26||m==27||m==24){
   if(m==27&&abs(P.x)>5.5&&abs(P.z)<4.)st=st.yx;
   base*=vec3(1.07,1.01,.96)*(1.+.17*noiseAt(st*vec2(12.,360.))+.084*noiseAt(st*vec2(4.,88.)));
   gloss=.045+.096*F;rough=.43;
   if(m==27&&max(abs(P.x),abs(P.z))>6.63)base*=vec3(.81,.753,.68);
 }else if(m==1||m==2||m==5){
   base*=1.+.075*noiseAt(st*240.)+.04*noiseAt(st*21.);
 }else if(m==99){
   base*=vec3(.43,.45,.61)*(.26+.74*smoothstep(.28,.74,P.y))*(1.+.29*noiseAt(st*vec2(45.,7.))+.2*noiseAt(st*135.)+.15*noiseAt(st*5.));
   gloss=.016+.09*F;rough=.57;
 }else if(m>=100&&m<=104){
   base*=.61+.4*noiseAt(st*105.)+.16*noiseAt(st*52.);
 }else if(m>=86&&m<=91){
   L=mix(L,vec3(.32,.41,.42),.39);
 }else if(m>=93&&m<=98){
   L=.21*L+vec3(.254+.14*n.x+.055*n.z);
   base*=1.+.084*noiseAt(st*90.);
 }else if(m==50||m==51){
   float ripple=sin(43.*(st.x+.003*sin(2.*st.y+5.*st.x)));
   L+=vec3(.56,.62,.72)*(.93+.13*ripple);
   base*=1.+.063*noiseAt(st*vec2(220.,22.));
 }else if(glass){
   float waviness=.0037*sin(4.*st.x+1.4*st.y)+.0011*sin(st.y*6.+st.x);
   n=normalize(n+vec3(waviness,waviness*.61,-waviness));
   float glassLevel=m==10?.12:(P.y>3.45?.54:.63);
   opacity=glassLevel+(1.-glassLevel)*F;
   base=vec3(.011,.029,.024);L=vec3(.55);
   gloss=(glassLevel*(m==10?.27:.145)+.27*F)/opacity;
   rough=.095;
 }else if(m==57){
   L=max(L,vec3(.61));opacity*=.83;
 }else if(m==17||m==58){
   L=m==17?(P.y>3.03?vec3(4.5,2.28,1.7):vec3(6.7,6.26,5.8)):vec3(6.31,7.,7.34);
 }else if(m==118){
   L=vec3(7.,7.2,7.4);
 }else if(m>=119){
   L=mix(L,vec3(2.1),.45)+.14;
   if(m>=121&&m<=125){
     vec2 q=vec2(P.x+P.z*.74,P.y-P.z*.28);
     float a=noiseAt(q*12.)+.85*noiseAt(q*3.7)+.62*noiseAt(q*25.)+.5*noiseAt(q*1.8);
     if(a<.24-.80*facing)discard;
     float d=.7+.3*dot(n,vec3(.64,.74,.18));
     base*=vec3(.58,.71,.62)*d*(.95+1.18*a);
     L=vec3(1.3+.17*P.y);
   }
 }else if(m>=106&&m<=117){
   float band=abs(tc.x-.5);
   base*=.42+.31*tc.y+.087*sin(41.*tc.x)+.16*noiseAt(tc*vec2(22.,62.));
   base+=vec3(.072,.047,.026)*(1.-smoothstep(.0,.034,band));
   L*=.71+.44*abs(n.y)+.16*n.x;
   if(m<112){
    base*=vec3(1.11,.81,.88);
    base+=vec3(.32,.235,.149)*smoothstep(.23,.5,band);
   }
   gloss=.016;rough=.48;
 }else if(m==66||m==84){L+=.55;}
 // Two warm ceiling strips light the vestibule. The far side of the
 // archway is chiefly daylit and the eye adapts after crossing it.
 if(P.x< -19.12&&P.z>8.8&&P.z<23.6&&P.x> -23.45&&P.y<3.52){
   float blend=smoothstep(9.35,10.36,P.z);
   float penumbra=smoothstep(0.,.19,min(23.24+P.x,-19.24-P.x)+.025);
   vec3 neutral=vec3(1.,.945,.845);
   if(m==61){
     L=mix(L,neutral*(.78+.13*penumbra+.14*L.r)*(.89+.11*penumbra),blend);
     float rx=P.x+(P.x-cameraPosition.x)*2.99/max(.2,cameraPosition.y);
     float d=abs(abs(rx+21.25)-.99);
     float b1=exp(-d*d*6.5);
     L+=blend*(.258*b1+.048);
     base*=1.+.104*blend;
     float ao=length(max(abs(P.xz-vec2(-19.64,12.29))-vec2(.213,.56),vec2(0.)));
     L*=1.-.79*exp(-ao*12.);
     gloss=.127+.24*F;
   }else if(m==56&&abs(P.z-9.6)<1.21){
     opacity=.73+.24*F;gloss=.094+.31*F;rough=.125;
     base=vec3(.024,.029,.04);
   }else if(m==65){
     L=vec3(.57);base=vec3(.017,.014,.011);gloss=.071+.19*F;rough=.23;
     if(abs(n.z)>.8&&P.y>2.23){
       float a=abs(P.x+21.25)-.59;
       add+=.064*exp(-a*a*23.)*smoothstep(2.23,2.35,P.y);
     }
   }else if(m==17){
     if(P.y<2.99)L=vec3(1.6,3.1,5.);
   }else{
     float h=clamp(P.y/3.,0.,1.);
     float a=m==9?.66:m==62?.95:.84;
     if(m==9&&P.y>3.)L=.23*L+neutral*.432;
     else if(P.y>3.11)L=vec3(.105);
     else L=mix(L,neutral*(a+.19*h)*(.66+.34*smoothstep(.02,.43,L.r))+.15*L,blend);
     if(m==62)base*=vec3(.874,1.028,1.25);
     if(m==68||m==16||m==4||m==62||m==5){
      float ao=exp(-max(P.y-.04,0.)*7.5);
      L*=1.-.30*ao;
     }
     if(m==16||m==68)gloss=.144;
     if(m==7){
      base=vec3(.291,.286,.268);L=vec3(.87)+.21*n.y+.124*n.x;
      gloss=.85;
     }
     if(m==9&&P.y<2.)L=vec3(.77);
   }
 }
 if(P.x< -9.55&&P.z>5.96&&P.z<9.6&&P.x> -19.1){
   if(m==61||m==9||m==4||m==5)L=L*.64+vec3(.734,.694,.622)*(1.-smoothstep(-14.,-9.6,P.x));
   if(m==57)opacity*=.65;
   if(m==61){
     float pz=1.89*(P.z-7.8);
     vec3 a=P+vec3(P.x-cameraPosition.x,0.,P.z-cameraPosition.z)*3./max(.5,abs(cameraPosition.y));
     float line=abs(fract((a.x+19.2)/1.918+.5)-.5);
     L+=.114*exp(-line*line*12.)*exp(-.27*pz*pz);
     gloss=.118+.24*F;
   }
 }
 if(P.x< -19.19&&P.z<9.55&&P.z> -7.65&&P.y<3.57&&P.x> -23.46){
   float fromHall=smoothstep(9.,13.25,cameraPosition.z);
   if(m!=17&&m!=66){
     if(m==61)L*=.65;
     L*=mix(vec3(1.),vec3(.29,.34,.435),fromHall);
     gloss*=1.-.53*fromHall;
   }
 }
 vec3 color=base*L+add;
 if(gloss>0.&&!plan){
   vec3 reflected;
   if(mirrored&&(m==0||m==61)){
     vec2 p=gl_FragCoord.xy/resolution;
     float lod=clamp(log2(resolution.y*.019*sat((distanceEye-.82)/6.)+1.45),1.4,5.4);
     vec2 wobble=vec2(noiseAt(P.xz*13.),noiseAt(P.xz*8.))*.0025;
     vec3 r=textureLod(mirror,vec2(p.x,1.-p.y)+wobble,lod).rgb;
     reflected=(exp(r*4.)-1.)/5.;
   }else reflected=reflectRoom(reflect(-v,n),rough);
   if(m==0||m==61||m==85)gloss*=smoothstep(.014,.47,luma);
   color+=gloss*reflected;
 }
 if(capture){gl_FragColor=vec4(log(1.+color*5.)*.25,opacity);return;}
 if(plan)color=mix(color,base,.53);
 else{
   float fog=m>=119?.032:.00086;
   color=mix(color,vec3(.48,.57,.69),1.-exp(-fog*max(0.,distanceEye-5.)));
 }
 vec2 lens=gl_FragCoord.xy/resolution-.5;
 float falloff=1.-.34*dot(lens,lens);
 vec3 rgb=film(color*exposure*(plan?1.08:falloff*.975));
 gl_FragColor=vec4(rgb,opacity);
 #include <colorspace_fragment>
}`;

function seedRandom(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
export function noiseTexture(){
 const rand=seedRandom(840321),data=new Uint8Array(256*256);
 for(let i=0;i<data.length;i++)data[i]=rand()*256;
 const tex=new T.DataTexture(data,256,256,T.RedFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}

// Blades curve in three dimensions, starting at the top of each stem.
function garden(push,tips){
 const random=seedRandom(9243),tau=2*Math.PI,bouquets=new Map();
 function leaf(mat,x,y,z,radius,rise,drop,angle,width,curl,steps){
  if(!bouquets.has(mat))bouquets.set(mat,{p:[],uv:[],lux:[],ix:[]});
  const {p,uv,lux,ix}=bouquets.get(mat),origin=p.length/3;
  const light=.74+.49*random();
  for(let s=0;s<=steps;s++){
   const f=s/steps,r=radius*f,a=angle+curl*f;
   const w=width*(.5+.67*Math.sin(Math.PI*f))*(1.-Math.pow(f,3.55)*.996);
   const h=y+rise*f-drop*f*f;
   for(let k=0;k<2;k++){
    const d=(k-.5)*w;
    p.push(x+r*Math.cos(a)-d*Math.sin(a),h+d*Math.sin(f*4.+a)*.7,z+r*Math.sin(a)+d*Math.cos(a));
    uv.push(k,f);
    const intensity=Math.min(249,Math.round(116*light*(.65+.47*Math.sin(f*1.95)+.14*k)));
    lux.push(intensity,intensity,intensity-7,0);
   }
   const i=origin+2*s;
   if(s)ix.push(i-2,i-1,i,i,i-1,i+1);
  }
 }
 for(const [x,y,z] of tips){
  for(let i=0;i<36;i++){
   const q=i/35;
   leaf(106+Math.floor(random()*6),x,y-.094*q,z,(.15+.29*Math.sin(q*2.55))*(.76+.4*random()),.49-.60*q+.13*random(),.11+.225*q+.095*random(),i*2.3999+random()*.36,.028+random()*.035,random()*.63-.32,9);
  }
 }
 for(const [x,z] of [[-1.62,-1.39],[1.61,1.34],[1.6,-1.33],[-1.62,1.38],[.31,1.49],[-1.73,.46],[1.72,.64]]){
  for(let i=0;i<255;i++){
   let a=random()*tau,r=Math.sqrt(random());
   leaf(112+Math.floor(random()*6),x+.19*r*Math.cos(a),.937,z+.15*r*Math.sin(a),.094+.27*r,.44+.32*random()-.14*r,.17+.73*r*r+.23*random(),a,.004+random()*.009,random()-.5,7);
  }
 }
 for(const [m,data] of bouquets)push('Pflanzinsel',m,makeGeometry(data));
}
function makeGeometry({p,n,uv,lux,ix}){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('lux',new T.Uint8BufferAttribute(lux,4));
 g.setIndex(ix);
 if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3));else g.computeVertexNormals();
 return g;
}
function trees(src,id){
 const random=seedRandom(821*id),p=[],n=[],uv=[],lux=[],ix=[];
 const shape=new T.IcosahedronGeometry(1,0).attributes.position,vertical=new T.Vector3(0,1,0);
 for(let start=0;start<src.count;start+=70){
  const box=new T.Box3(),v=new T.Vector3();
  for(let i=start;i<start+70;i++)box.expandByPoint(v.fromBufferAttribute(src,i));
  const center=box.getCenter(new T.Vector3()),r=box.getSize(new T.Vector3()).multiplyScalar(.5);
  for(let i=0;i<8;i++){
   const off=new T.Vector3(random()-.5,random()-.5,random()-.5).normalize().multiply(r).multiplyScalar(.42+.4*random());
   const angle=random()*6.28,scale=.34+random()*.38;
   for(let j=0;j<shape.count;j++){
    v.fromBufferAttribute(shape,j).applyAxisAngle(vertical,angle);
    n.push(v.x,v.y,v.z);
    v.multiply(r).multiplyScalar(scale).add(off).add(center);
    ix.push(ix.length);p.push(v.x,v.y,v.z);uv.push(0,0);lux.push(114,125,115,0);
   }
  }
 }
 return makeGeometry({p,n,uv,lux,ix});
}
// Interpolating all four distances keeps the highlight stable at grazing angles.
function edges(geo){
 const p=geo.attributes.position,ix=geo.index.array,arr=new Float32Array(p.count*4).fill(1);
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 for(let i=0;i+5<ix.length;i+=3){
  const j=ix[i];
  if(ix[i+3]!==j||ix[i+1]!==j+1||ix[i+2]!==j+2||ix[i+4]!==j+2||ix[i+5]!==j+3)continue;
  a.fromBufferAttribute(p,j);b.fromBufferAttribute(p,j+1);c.fromBufferAttribute(p,j+3);
  const w=a.distanceTo(b),h=a.distanceTo(c);
  arr.set([0,0,w,h,w,0,0,h,w,h,0,0,0,h,w,0],4*j);
  i+=3;
 }
 geo.setAttribute('edges',new T.BufferAttribute(arr,4));
}
export function build(model,bytes,lights){
 const tableSize=new DataView(bytes.buffer,bytes.byteOffset).getUint32(0,true);
 const offsets=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+tableSize)));
 const attrs=bytes.subarray(4+tableSize);
 const {parser,scene}=model,root=new T.Group(),batches=new Map(),materials=new Map(),tips=[];
 const push=(name,id,g)=>{
  const key=name+':'+id;
  if(!batches.has(key))batches.set(key,{name,id,parts:[]});
  batches.get(key).parts.push(g);
 };
 scene.updateMatrixWorld(true);
 for(const group of scene.children){
  group.traverse(m=>{
   if(!m.isMesh)return;
   const rel=parser.associations.get(m);
   const node=rel.nodes??parser.associations.get(m.parent).nodes;
   if(node===221||node===222) return;
   const id=parser.json.meshes[rel.meshes].primitives[rel.primitives].material;
   if(!materials.has(id)){
    const src=m.material,map=src.map;
    if(map)map.anisotropy=4;
    const transparent=[10,50,51,56,57].includes(id);
    const mat=new T.ShaderMaterial({
     vertexShader,fragmentShader,side:T.DoubleSide,transparent,depthWrite:!transparent,forceSinglePass:true,
     uniforms:{...lights,matID:{value:id},pigment:{value:new T.Vector4(src.color.r,src.color.g,src.color.b,src.opacity)},textured:{value:!!map},surface:{value:map}}
    });
    mat.name=src.name;materials.set(id,mat);
   }
   if(id>=106&&id<=117)return;
   if(id>=121&&id<=125){push(group.name,id,trees(m.geometry.attributes.position,id));return;}
   const off=offsets[node+':'+rel.primitives],count=m.geometry.attributes.position.count;
   if(off===undefined||off+count>attrs.length/4)throw Error('Unvollständige Lichtdaten');
   const geo=m.geometry.clone();
   geo.deleteAttribute('color');
   if(!geo.attributes.uv)geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(count*2),2));
   geo.setAttribute('lux',new T.BufferAttribute(attrs.subarray(off*4,(off+count)*4),4));
   geo.applyMatrix4(m.matrixWorld);
   vestibule(geo,node,id);
   if(!geo.index.count)return;
   if(id===105){
    const pos=geo.attributes.position;
    for(let j=0;j<count;j+=68){
     const box=new T.Box3(),v=new T.Vector3();
     for(let k=j;k<j+68;k++)if(pos.getY(k)>1.31)box.expandByPoint(v.fromBufferAttribute(pos,k));
     tips.push(box.getCenter(v).toArray());
    }
   }
   push(group.name,id,geo);
  });
 }
 garden(push,tips);
 for(const {name,id,parts} of batches.values()){
  const geo=parts.length===1?parts[0]:mergeGeometries(parts);
  if([7,16,23,38,65,27,4,9,75,78,99].includes(id))edges(geo);
  else materials.get(id).defaultAttributeValues.edges=[1,1,1,1];
  const obj=new T.Mesh(geo,materials.get(id));obj.name=name;
  if(id===57)obj.renderOrder=4;
  if(id===56||id===10)obj.renderOrder=2;
  root.add(obj);
 }
 doorway(root,materials);
 return root;
}
// The entrance is visible from both corridors. Place the fittings on
// their filmed sides, keeping the wall charts and printed matter aligned.
function vestibule(g,node,id){
 const {position:p,normal:n,uv}=g.attributes;
 if(node===225||node===226){
  g.scale(-1,1,1);g.translate(-42.5,0,0);return;
 }
 if(node!==9&&node!==11)return;
 const ix=g.index.array,keep=[];
 for(let j=0;j<ix.length;j+=3){
  const a=ix[j],b=ix[j+1],c=ix[j+2];
  const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
  if(node===9&&x< -19.21&&Math.abs(z-9.6)<.119&&[5,66,67].includes(id))continue;
  if(node===11&&Math.abs(x+21.25)<.15&&[16,17].includes(id)&&Math.max(p.getZ(a),p.getZ(b),p.getZ(c))-Math.min(p.getZ(a),p.getZ(b),p.getZ(c))>25)continue;
  keep.push(a,b,c);
 }
 if(keep.length!==ix.length)g.setIndex(keep);
 if(node===11&&id===9){
  for(let i=0;i<p.count;i+=4){
    const midX=(p.getX(i)+p.getX(i+2))*.5,midZ=(p.getZ(i)+p.getZ(i+2))*.5;
    if(midX<-19.2){
     for(let j=i;j<i+4;j++){
      let dx=p.getX(j)+21.25;
      if(Math.abs(dx)<.14)p.setX(j,dx<0?-21.259:-21.241);
      if(p.getZ(j)>9.25){
       const cell=Math.round((p.getZ(j)+7.49)/2.065)-1;
       const join=-7.49+(cell+1)*2.065;
       p.setZ(j,p.getZ(j)+Math.sign(p.getZ(j)-join)*.115);
      }
     }
    }
  }
  g.computeBoundingSphere();
 }
 if(node!==9)return;
 if(id===9){
  for(let i=0;i<p.count;i++)if(p.getX(i)< -19.16&&Math.abs(p.getZ(i)-9.6)<.012&&Math.abs(p.getY(i)-1.39)<.117)p.setY(i,p.getY(i)+.055);
 }
 if([62,61,5,3].includes(id)){
  for(let j=0;j<p.count;j+=4){
   const x=(p.getX(j)+p.getX(j+2))/2,z=(p.getZ(j)+p.getZ(j+2))/2;
   if(x< -19.1&&z>9.8){
    for(let i=j;i<j+4;i++){p.setX(i,-42.5-p.getX(i));n.setX(i,-n.getX(i));}
   }
  }
 }else{
  for(let i=0;i<p.count;i++){
   if(p.getX(i)< -19.1&&p.getZ(i)>10.85){
    p.setX(i,-42.5-p.getX(i));n.setX(i,-n.getX(i));
    if([21,63].includes(id))uv.setX(i,1-uv.getX(i));
   }
  }
 }
 g.computeBoundingSphere();
}
function doorway(root,materials){
 const frame=new T.Group(),leaves=[];
 const add=(parent,id,x,y,z,w,h,d)=>{
  const geo=new T.BoxGeometry(w,h,d);
  const v=geo.attributes.position.count;
  geo.setAttribute('lux',new T.Uint8BufferAttribute(Array.from({length:v},()=>[104,103,101,0]).flat(),4));
  if([7,4,9,16,65].includes(id))edges(geo);
  const m=new T.Mesh(geo,materials.get(id));
  if(id===56)m.renderOrder=2;
  m.position.set(x,y,z);parent.add(m);
  return m;
 };
 const pane=(parent,x,y,z,w,h)=>{
  const m=add(parent,56,x,y,z,w,h,.004);
  m.geometry.setDrawRange(24,6);
 };
 const sticker=(parent,x,y,z,w,h,draw)=>{
  const c=document.createElement('canvas');c.width=1024;c.height=Math.round(h/w*1024);
  const ctx=c.getContext('2d');ctx.scale(1.024,1.024);ctx.fillStyle=ctx.strokeStyle='#fffef7';ctx.lineJoin=ctx.lineCap='round';
  draw(ctx);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.96}));
  label.position.set(x,y,z);label.renderOrder=8;parent.add(label);
 };
 frame.position.set(-21.25,0,9.6);
 root.add(frame);
 pane(frame,0,2.703,0,4.02,.602);
 add(frame,65,0,2.98,0,4.11,.071,.131);
 for(const s of [-1,1]){
  add(frame,65,1.207*s,2.679,0,.065,.55,.112);
  add(frame,65,2.005*s,1.483,0,.068,2.976,.107);
  add(frame,65,1.63*s,.04,0,.815,.069,.092);
  add(frame,65,1.63*s,2.375,0,.815,.079,.108);
  add(frame,7,1.37*s,.037,.248,.061,.074,.061);
  const leaf=new T.Group();
  leaf.position.set(1.165*s,0,0);
  frame.add(leaf);leaves.push({s,leaf});
  const cx=-.584*s;
  pane(leaf,cx,1.167,0,1.05,2.19);
  for(const k of [-1,1]){
   add(leaf,65,cx+k*.538,1.166,0,.083,2.32,.081);
   add(leaf,65,cx,1.166+k*1.117,0,1.16,.085,.082);
  }
  add(leaf,16,-.275*s,2.233,.051,.419,.058,.033);
  add(leaf,16,-.275*s,.108,.045,.032,.032,.009);
  sticker(leaf,cx,1.445,.005,1.015,.219,c=>{
   for(let k=0;k<92;k++)c.fillRect(k*1000/92,0,6.5,216);
  });
  if(s===1){
   for(const a of [-1,1]){
    add(leaf,7,-1.025,1.002,a*.054,.05,.242,.024);
    add(leaf,7,-1.025,1.057,a*.086,.025,.025,.084);
    add(leaf,7,-.962,1.057,a*.127,.157,.025,.027);
    add(leaf,8,-1.025,.946,a*.067,.011,.019,.009);
   }
   sticker(leaf,cx,1.802,.006,.93,.296,c=>{
    c.font='600 57px Arial';c.fillText('Haus B | Ateliers 1 – 8 BfG',8,67);
    c.fillText('Bölchen | Gempen',8,136);
    c.lineWidth=8;
    for(const x of [33,98]){
     c.beginPath();c.arc(x,178,10,0,Math.PI*2);c.fill();
     c.beginPath();c.moveTo(x,200);c.lineTo(x,237);c.lineTo(x-10,243);c.lineTo(x-10,278);c.moveTo(x+10,278);c.lineTo(x+10,238);c.moveTo(x-24,229);c.lineTo(x-15,198);c.lineTo(x+14,198);c.lineTo(x+24,229);c.stroke();
    }
    c.beginPath();c.arc(170,246,30,0,Math.PI*2);c.stroke();
    c.beginPath();c.moveTo(165,194);c.lineTo(178,232);c.lineTo(206,232);c.lineTo(222,267);c.lineTo(236,259);c.stroke();
    c.beginPath();c.arc(161,178,10,0,Math.PI*2);c.fill();
   });
   sticker(leaf,cx,1.208,.007,.583,.185,c=>{
    c.lineWidth=16;
    for(const x of [157,500,843]){c.beginPath();c.arc(x,158,134,0,Math.PI*2);c.stroke();}
    c.beginPath();c.moveTo(480,70);c.lineTo(520,70);c.lineTo(520,118);c.lineTo(537,150);c.lineTo(537,238);c.lineTo(463,238);c.lineTo(463,150);c.lineTo(480,118);c.closePath();c.stroke();
    c.strokeRect(70,160,102,43);c.beginPath();c.arc(121,158,50,Math.PI,Math.PI*2);c.stroke();
    c.beginPath();c.moveTo(154,87);c.lineTo(228,87);c.lineTo(215,204);c.lineTo(188,204);c.stroke();
    c.strokeRect(765,161,152,25);c.beginPath();c.moveTo(902,135);c.bezierCurveTo(930,109,869,94,896,66);c.stroke();
    for(const x of [157,843]){c.beginPath();c.moveTo(x-92,66);c.lineTo(x+92,250);c.stroke();}
   });
  }
 }
 const lamps=new T.Group();lamps.name='Decke_Eingang';root.add(lamps);
 for(const sign of [-1,1]){
  const a=-21.25+sign*.99;
  add(lamps,8,a,3.039,8,.153,.079,30.94);
  add(lamps,17,a,2.996,8,.067,.018,30.92);
 }
 for(let j=0;j<7;j++){
  const z=9.03+j*2.065;
  add(lamps,8,-21.25,3.145,z,4.07,.065,.42);
 }
 add(lamps,6,-21.25,2.945,9.715,.388,.157,.084);
 add(lamps,17,-21.25,2.94,9.766,.352,.131,.018);
 root.userData.entry=(x,z,plan)=>{
  const delta=Math.hypot(z-9.6,Math.max(0,Math.abs(x+21.25)-1.24));
  const f=plan?1:1-T.MathUtils.smoothstep(delta,1.55,3.10);
  for(const {s,leaf} of leaves)leaf.rotation.y=s*f*Math.PI*.5;
 };
}
