'use strict';
{
const T=THREE,$=i=>document.getElementById(i),V3=T.Vector3;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const angd=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
const COL=[new T.Color('#18a8ff'),new T.Color('#ff4d7e')],CSS=['#18a8ff','#ff4d7e'];
const TOUCH=matchMedia('(pointer:coarse)').matches;
const store={get(k,d){try{const v=localStorage.getItem('paintbird-'+k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('paintbird-'+k,v)}catch(e){}}};

/* ===== ステージ =====
   どのマップも縦横 3:2。まんなかを軸に180度回すと同じ形になるので、有利不利がない。
   b:箱 [x,z,幅,奥行,高さ,種類(1=物かげ),鏡なし]  r:坂 [x0,z0,x1,z1,軸,始,終]  w:水  p:ジャンプ台 [x,z,着地x,着地z]
   l:エレベーター [x,z,幅,奥行,下,上,周期]  f:流れる床 [x0,z0,x1,z1,向きx,向きz]  o:ペイント風船 [x,z] */
const spawnY=1.6;
const STG=[
 {n:'ひだまり広場',d:'基本のマップ。坂と物かげが多い',hx:24,c:['#9fdcff','#bfe8ff','#e6e0d4','#c9d3dc','#7fcf7a','#2f9fd8','#fff3d8'],
  b:[[0,0,9,6,1.4,0,1],[0,0,2,2,3.4,1,1],[-16,9,10,8,2.4],[15.5,14,9,6,1.4],[-4.5,14.5,4,1.4,1.5,1],[4.5,20,1.4,5,1.6,1],[20.5,4,4,3,1.7,1],[9.5,5.5,2.4,2.4,1.5,1],[-10,25,3,3,1.5,1],[13,26,3,3,1.5,1],[20.5,22,3,1.4,1.5,1]],
  r:[[-2.5,3,2.5,6.5,'z',1.4,0],[-19,13,-14,19,'z',2.4,0],[-11,7,-6,11,'x',2.4,0],[7,12,11,16,'x',0,1.4]],o:[[-16,9]]},
 {n:'みずべ運河',d:'川を橋かジャンプ台で渡る。落ちると出直し',hx:24,c:['#a8e6f5','#c8f0f5','#efe6d2','#b9d7dc','#8fd48a','#2fb4c8','#fff6e0'],
  w:[[-24,-3,-19,3],[-14,-3,-4,3]],
  b:[[0,0,8,6,1.2,0,1],[-17,13,10,8,3],[14,11,8,6,1.6],[14,20,8,6,3.2],[-6,11,3,1.4,1.5,1],[2.5,16,1.4,5,1.6,1],[-4,22,4,1.6,1.5,1],[21,27,3,3,1.6,1],[-12,28,3,3,1.6,1]],
  r:[[-3,3,3,6.5,'z',1.2,0],[-20,17,-15,24,'z',3,0],[7,9,10,13,'x',0,1.6],[11,14,16,17,'z',1.6,3.2]],p:[[-9.5,6.5,-9.5,-6.5],[9.5,5.5,2.5,.5]],o:[[0,0],[-17,13]]},
 {n:'だんだん砦',d:'まんなかに三段の砦。高い所の取り合い',hx:24,c:['#b7d4ff','#d3e2ff','#e3d8c4','#d6b48c','#a9c46a','#4a90d0','#fff0cc'],
  b:[[0,0,16,10,1.8,0,1],[0,0,8,5,3.6,0,1],[-19,14,10,10,2.6],[-21.5,14,5,6,4.2],[19,19,10,6,3.4],[-5,16,4,1.6,1.5,1],[4,14.5,1.4,4,1.6,1],[-9,25,3,3,1.6,1],[11,27,3,3,1.6,1],[-13,3,2.4,2.4,1.6,1]],
  r:[[-7,5,-3,10,'z',1.8,0],[8,-2,14,2,'x',1.8,0],[4,-1.5,8,1.5,'x',3.6,1.8],[-22,19,-18,26,'z',2.6,0],[-19,12.5,-14,15.5,'x',4.2,2.6],[7,17.5,14,20.5,'x',0,3.4]],
  l:[[17,14,4,4,0,3.4,9]],p:[[-10.5,7.5,-1.5,.5]],o:[[0,0],[-21,14]]},
 {n:'ちびっこ公園',d:'小さいマップ。すぐぶつかる',hx:18,c:['#ffd9ec','#ffe8f2','#f6ecd8','#ffc9a3','#9fdc8f','#5bb8e8','#fff4e0'],
  b:[[0,0,6,6,1.2,0,1],[-7.5,9,5,4,1.6],[8,12,5,5,2.4],[2,10.5,3,1.4,1.5,1],[-15.5,14,2.4,2.4,1.6,1],[-6,17,3,1.4,1.5,1],[15.7,5,2,2,1.5,1]],
  r:[[3,-2,6.5,2,'x',1.2,0],[-5,7.5,-1,10.5,'x',1.6,0],[6.5,14.5,9.5,20,'z',2.4,0]],f:[[-14,-9,-11,9,0,-1]],p:[[-8.5,3.5,-.5,.5]],o:[[0,0]]},
 {n:'おおぞら渓谷',d:'いちばん広い。深い谷と高い台地',hx:30,c:['#8fd0ff','#b8e0ff','#ecd9bd','#d99a72','#d8b46a','#2f8fd8','#fff0d0'],
  w:[[-30,-5,-12,5]],
  b:[[0,0,10,8,2.2,0,1],[-21,0,6,6,1.5],[-22,20,14,12,3],[-26,21,8,8,5],[20,17,12,8,2.2],[22,29,8,6,4.4],[-5,16,5,1.6,1.6,1],[4.5,22,1.6,6,1.8,1],[-8,27,4,4,2.2,1],[9,31,3,3,1.6,1],[7,11.5,3,1.4,1.5,1],[-26,35,3,3,1.6,1]],
  r:[[-3,4,3,10,'z',2.2,0],[-20,26,-15,33,'z',3,0],[-15,16,-8,20,'x',3,0],[-22,19,-17,22,'x',5,3],[8,15,14,19,'x',0,2.2],[20,21,24,26,'z',2.2,4.4]],
  l:[[16,29,4,4,0,4.4,10]],f:[[-2,23,2,33,0,-1]],p:[[-19.5,9.5,-20.5,.5],[21.5,9.5,20.5,.5],[-22.5,1.5,-23.5,9.5],[-19.5,-1.5,-17.5,-9.5]],o:[[0,0],[-26,21],[11,12]]},
 {n:'ゆうやけ工場',d:'流れる床とエレベーター。まんなかは水の上',hx:24,c:['#ffb98a','#ffd0ae','#d9d3cf','#a9a4b8','#8a9c74','#7a6fb8','#ffd9a8'],
  w:[[-8,-5,8,5,1]],
  b:[[0,0,6,6,2.4,0,1],[-21,16,6,12,3.2],[-22,5,4,10,3.2],[14,16,6,8,3.6],[-9,13,3,1.4,1.5,1],[-4.5,19,1.4,4,1.6,1],[5,24,3,3,1.6,1],[-11,27,3,3,1.6,1],[3.5,9.5,3,1.4,1.5,1],[21.5,24,3,3,1.6,1]],
  r:[[-22.5,22,-19.5,30,'z',3.2,0],[11.5,20,16.5,28,'z',3.6,0]],
  l:[[9,15,4,4,0,3.6,8]],f:[[-17,-8,-13,8,0,-1]],p:[[-10.5,.5,-.5,.5],[-2.5,2.5,-2.5,9.5]],o:[[0,0],[14,16]]}];
let HX=0,HZ=0,TW=0,TH=0,CW=0,CH=0,GW=0,GH=0,PA=1,stg=-1,boxes=[],ramps=[],pits=[],pads=[],lifts=[],belts=[],bals=[],th,own,paint,base,cell,prev,que,rch,paintTex,faces=[],stG=null,mats=[];const PX=8,WPX=6,cnt=[0,0];
const rh=(r,x,z)=>{const t=r.ax==='z'?(z-r.z0)/(r.z1-r.z0):(x-r.x0)/(r.x1-r.x0);return lerp(r.ha,r.hb,clamp(t,0,1))};
/* 定義をひらく：180度回した相手側も作る */
function layoutOf(k){const D=STG[k],hx=D.hx,hz=hx*1.5,o={hx,hz,boxes:[],ramps:[],pits:[],pads:[],lifts:[],belts:[],bals:[]},B=(x,z,w,d,h,q)=>o.boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h,k:q||0});
 for(const [x,z,w,d,h,q,one] of[...D.b,[0,hz-3.5,14,7,spawnY]]){B(x,z,w,d,h,q);if(!one)B(-x,-z,w,d,h,q)}
 for(const [x0,z0,x1,z1,ax,ha,hb] of[...D.r,[-3,hz-11,3,hz-7,'z',0,spawnY]])o.ramps.push({x0,z0,x1,z1,ax,ha,hb},{x0:-x1,z0:-z1,x1:-x0,z1:-z0,ax,ha:hb,hb:ha});
 for(const [x0,z0,x1,z1,one] of D.w||[]){o.pits.push({x0,z0,x1,z1});if(!one)o.pits.push({x0:-x1,z0:-z1,x1:-x0,z1:-z0})}
 for(const [x,z,tx,tz] of D.p||[])o.pads.push({x,z,tx,tz},{x:-x,z:-z,tx:-tx,tz:-tz});
 for(const [x,z,w,d,lo,hi,per] of D.l||[])for(const s of[1,-1])o.lifts.push({x0:x*s-w/2,x1:x*s+w/2,z0:z*s-d/2,z1:z*s+d/2,lo,hi,per,h:lo});
 for(const [x0,z0,x1,z1,dx,dz] of D.f||[])o.belts.push({x0,z0,x1,z1,dx,dz},{x0:-x1,z0:-z1,x1:-x0,z1:-z0,dx:-dx,dz:-dz});
 for(const [x,z] of D.o||[]){o.bals.push({x,z});if(x||z)o.bals.push({x:-x,z:-z})}return o}
/* 高さの地図（s=1mあたりの点の数） */
function raster(o,s){const w=o.hx*2*s,h=o.hz*2*s,a=new Float32Array(w*h),each=(r,f)=>{for(let j=Math.max(0,Math.ceil((r.z0+o.hz)*s-.5));j<h&&(j+.5)/s-o.hz<r.z1;j++)for(let i=Math.max(0,Math.ceil((r.x0+o.hx)*s-.5));i<w&&(i+.5)/s-o.hx<r.x1;i++)f(j*w+i,(i+.5)/s-o.hx,(j+.5)/s-o.hz)};
 for(const p of o.pits)each(p,k=>{a[k]=-5});for(const b of o.boxes)each(b,k=>{if(b.h>a[k])a[k]=b.h});for(const r of o.ramps)each(r,(k,x,z)=>{a[k]=Math.max(a[k],rh(r,x,z))});for(const l of o.lifts)each(l,k=>{a[k]=l.lo});return a}
const H=(x,z)=>{if(x<=-HX||x>=HX||z<=-HZ||z>=HZ)return 99;return th[((z+HZ)*PX|0)*TW+((x+HX)*PX|0)]};
const clock=()=>playing?(matchT||1e8)-left:time;
function liftStep(){const t=clock();for(const l of lifts){const q=(t/l.per)%1,k=q<.3?0:q<.5?(q-.3)/.2:q<.8?1:1-(q-.8)/.2,h=l.lo+(l.hi-l.lo)*k*k*(3-2*k);if(Math.abs(h-l.h)<1e-4)continue;l.h=h;for(let j=(l.z0+HZ)*PX;j<(l.z1+HZ)*PX;j++)th.fill(h,j*TW+(l.x0+HX)*PX,j*TW+(l.x1+HX)*PX)}}
function thumbStage(cv,k){const o=layoutOf(k),w=cv.width=48,h=cv.height=72,s=1,a=raster(o,s),W=o.hx*2,Hh=o.hz*2,g=cv.getContext('2d'),im=g.createImageData(w,h),f=STG[k].c[2],F=[1,3,5].map(i=>parseInt(f.slice(i,i+2),16));for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=a[((j+.5)/h*Hh|0)*W+((i+.5)/w*W|0)],p=(j*w+i)*4,q=v<-1?[60,160,220]:F.map(c=>c*(.72+Math.min(.28,v*.062)));im.data.set([q[0],q[1],q[2],255],p)}g.putImageData(im,0,0);
 const X=x=>(x/o.hx+1)*w/2,Z=z=>(z/o.hz+1)*h/2;g.fillStyle='rgba(13,43,82,.28)';for(const b of o.belts)g.fillRect(X(b.x0),Z(b.z0),X(b.x1)-X(b.x0),Z(b.z1)-Z(b.z0));g.fillStyle='#7a5cff';for(const l of o.lifts)g.fillRect(X(l.x0),Z(l.z0),X(l.x1)-X(l.x0),Z(l.z1)-Z(l.z0));g.fillStyle='#ff7a1a';for(const p of o.pads)g.fillRect(X(p.x)-1.5,Z(p.z)-1.5,3,3)}

/* ===== 塗り ===== */
function mkTex(data,w,h){const t=new T.DataTexture(data,w,h,T.RGFormat,T.UnsignedByteType);t.magFilter=t.minFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t}
let paintDirty=false;
function mkFaces(){faces=[];boxes.forEach(b=>{b.f=[];for(let s=0;s<4;s++){const len=s<2?b.z1-b.z0:b.x1-b.x0,w=Math.ceil(len*WPX),h=Math.ceil(b.h*WPX),d=new Uint8Array(w*h*2),f={b,s,len,w,h,d,tex:mkTex(d,w,h),dirty:false};b.f.push(f);faces.push(f)}})}
const hs=(a,b,k)=>{const v=Math.sin(Math.round(a*4)*127.1+Math.round(b*4)*311.7+k*74.7)*43758.5453;return v-Math.floor(v)};
function blob(cx,cz,r,y,t,who){let got=0;const a1=hs(cx,cz,1)*6.3,a2=hs(cx,cz,2)*6.3,R=r*1.3,i0=Math.max(0,((cx-R+HX)*PX)|0),i1=Math.min(TW-1,((cx+R+HX)*PX)|0),j0=Math.max(0,((cz-R+HZ)*PX)|0),j1=Math.min(TH-1,((cz+R+HZ)*PX)|0);
 for(let j=j0;j<=j1;j++){const dz=(j+.5)/PX-HZ-cz;for(let i=i0;i<=i1;i++){const dx=(i+.5)/PX-HX-cx,d2=dx*dx+dz*dz;if(d2>R*R)continue;const k=j*TW+i;if(own[k]===t+1||Math.abs(th[k]-y)>.75||th[k]<-1)continue;
  const a=Math.atan2(dz,dx),q=r*(.92+.17*Math.sin(a*3+a1)+.11*Math.sin(a*7+a2));if(d2>q*q)continue;
  if(own[k])cnt[own[k]-1]--;own[k]=t+1;cnt[t]++;got++;paint[k*2]=t?0:255;paint[k*2+1]=t?255:0}}
 if(got){paintDirty=true;if(who){who.pt+=got/64;if(!who.spin)who.sp=Math.min(100,who.sp+got/64*.36)}}return got}
function splat(x,y,z,r,t,who){blob(x,z,r,y,t,who);const n=r>1.4?5:2;for(let i=0;i<n;i++){const a=hs(x,z,i+3)*6.3,d=r*(1.05+.45*hs(x,z,i+9));blob(x+Math.cos(a)*d,z+Math.sin(a)*d,r*(.12+.14*hs(x,z,i+15)),y,t,who)}}
function wblob(f,u,v,r,t){const a1=rnd(6.3),R=r*1.25;for(let j=Math.max(0,((v-R)*WPX)|0);j<Math.min(f.h,(v+R)*WPX);j++)for(let i=Math.max(0,((u-R)*WPX)|0);i<Math.min(f.w,(u+R)*WPX);i++){const dx=(i+.5)/WPX-u,dy=(j+.5)/WPX-v,a=Math.atan2(dy,dx),q=r*(.9+.2*Math.sin(a*4+a1));if(dx*dx+dy*dy<q*q){const k=(j*f.w+i)*2;f.d[k]=t?0:255;f.d[k+1]=t?255:0;f.dirty=true}}}
const fuv=(f,x,z)=>f.s===0?f.b.z1-z:f.s===1?z-f.b.z0:f.s===2?x-f.b.x0:f.b.x1-x;
function wallSplat(f,x,y,z,r,t){const u=fuv(f,x,z);wblob(f,u,y,r,t);wblob(f,u+rnd(-.2,.2),y-r*.8,r*.45,t)}
function boxAt(x,z,y){let best=null;for(const b of boxes)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.h>y&&(!best||b.h>best.h))best=b;return best}
// px,pz(外)から x,z(中)へ入った面
function faceHit(px,pz,x,z,y){const b=boxAt(x,z,y);if(!b)return null;if(px>=b.x1)return b.f[0];if(px<=b.x0)return b.f[1];if(pz>=b.z1)return b.f[2];if(pz<=b.z0)return b.f[3];return null}
const wallTeam=(f,x,y,z)=>{const i=clamp((fuv(f,x,z)*WPX)|0,0,f.w-1),j=clamp((y*WPX)|0,0,f.h-1),k=(j*f.w+i)*2;return f.d[k]?1:f.d[k+1]?2:0};
const tile=(x,z)=>{if(x<=-HX||x>=HX||z<=-HZ||z>=HZ)return 0;return own[((z+HZ)*PX|0)*TW+((x+HX)*PX|0)]};
function clearPaint(){own.fill(0);paint.fill(0);cnt[0]=cnt[1]=0;paintDirty=true;for(const f of faces){f.d.fill(0);f.dirty=true}}

/* ===== 描画の準備 ===== */
const R=new T.WebGLRenderer({canvas:$('gl'),antialias:!TOUCH,powerPreference:'high-performance'});
R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
let dpr=Math.min(devicePixelRatio||1,TOUCH?1.6:1.75);R.setPixelRatio(dpr);
const sc=new T.Scene();sc.background=new T.Color('#9fdcff');sc.fog=new T.Fog('#bfe8ff',60,150);
const cam=new T.PerspectiveCamera(65,1,.1,300);
const sun=new T.DirectionalLight('#fff3d8',2.05);sun.position.set(26,46,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:120});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sc.add(sun);sc.add(new T.HemisphereLight('#d8f1ff','#a99c8a',1.0));
{const s=new T.Scene(),g=new T.SphereGeometry(20,24,16),c=[];const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/20,k=new T.Color(y>0?'#e9f8ff':'#8f8a80').lerp(new T.Color(y>0?'#3f9fe8':'#5a5248'),Math.abs(y));c.push(k.r,k.g,k.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));s.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));const l=new T.Mesh(new T.SphereGeometry(2.2),new T.MeshBasicMaterial({color:new T.Color(9,8,6)}));l.position.set(8,15,5);s.add(l);const pm=new T.PMREMGenerator(R);sc.environment=pm.fromScene(s,.03).texture;sc.environmentIntensity=.32}
function paintMat(tex,base,tiles){const m=new T.MeshStandardMaterial({color:base,roughness:.88});
 m.onBeforeCompile=s=>{s.uniforms.tP={value:tex};s.uniforms.cA={value:new T.Color('#0a94f5')};s.uniforms.cB={value:new T.Color('#ff2f68')};s.uniforms.uT={value:tiles};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 puv;varying vec2 vP;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=puv;vW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D tP;uniform vec3 cA,cB;uniform float uT;varying vec2 vP;varying vec3 vW;float gM,gH;
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
{vec2 q=abs(vW.y-floor(vW.y+.5))<2.&&uT>.5?vW.xz:vec2(vW.x+vW.z,vW.y);vec2 g=abs(fract(q/2.)-.5);float ln=smoothstep(.485,.497,max(g.x,g.y));
diffuseColor.rgb*=1.-.16*ln-.06*mod(floor(q.x/2.)+floor(q.y/2.),2.)-.09*ns(q*3.);
vec2 e=.85/vec2(textureSize(tP,0));vec2 pt=texture2D(tP,vP).rg*.28+(texture2D(tP,vP+vec2(e.x,0)).rg+texture2D(tP,vP-vec2(e.x,0)).rg+texture2D(tP,vP+vec2(0,e.y)).rg+texture2D(tP,vP-vec2(0,e.y)).rg)*.11+(texture2D(tP,vP+e).rg+texture2D(tP,vP-e).rg+texture2D(tP,vP+vec2(e.x,-e.y)).rg+texture2D(tP,vP+vec2(-e.x,e.y)).rg)*.07;float n=(ns(vW.xz*7.+vW.y*5.)-.5)*.22;float a=smoothstep(.46,.54,pt.r+n*step(.02,pt.r)*step(pt.r,.98)),b=smoothstep(.46,.54,pt.g+n*step(.02,pt.g)*step(pt.g,.98));
gM=max(a,b);gH=smoothstep(.3,.95,max(pt.r,pt.g))*.05+gM*(ns(vW.xz*2.6+vW.y*2.)*.055+ns(vW.xz*9.+vW.y*4.)*.012);
diffuseColor.rgb=mix(diffuseColor.rgb,mix(cA,cB,step(a,b)),gM);}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.2,gM);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(dFdx(gH)*r1+dFdy(gH)*r2);normal=normalize(abs(dt)*normal-1.6*gr);}`)};
 m.customProgramCacheKey=()=>'paint';return m}
function quadGeo(q){const p=[],n=[],u=[],ix=[];for(const k of q){const o=p.length/3;for(const v of k.p)p.push(...v);for(let i=0;i<4;i++)n.push(...k.n);for(const v of k.u)u.push(...v);ix.push(o,o+1,o+2,o,o+2,o+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('puv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g}
const wuv=v=>[v[0]/(HX*2)+.5,v[2]/(HZ*2)+.5];
function drawStage(){const D=STG[stg].c,K=HZ/36,top=[],up=[0,1,0],add=(p,n=up)=>top.push({p,n,u:p.map(wuv)});{const cu=(a,b,m)=>[...new Set([-m,m,...pits.flatMap(p=>[p[a],p[b]])])].sort((x,y)=>x-y),X=cu('x0','x1',HX),Z=cu('z0','z1',HZ);for(let i=1;i<X.length;i++)for(let j=1;j<Z.length;j++){const x=(X[i]+X[i-1])/2,z=(Z[j]+Z[j-1])/2;if(!pits.some(p=>x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1))add([[X[i-1],0,Z[j]],[X[i],0,Z[j]],[X[i],0,Z[j-1]],[X[i-1],0,Z[j-1]]])}}
 for(const b of boxes)add([[b.x0,b.h,b.z1],[b.x1,b.h,b.z1],[b.x1,b.h,b.z0],[b.x0,b.h,b.z0]]);
 const side=[],down=o=>{const y=-3,U=[[0,0],[0,0],[0,0],[0,0]];for(const [a,b,n] of[[[o.x0,o.z1],[o.x1,o.z1],[0,0,1]],[[o.x1,o.z0],[o.x0,o.z0],[0,0,-1]],[[o.x1,o.z1],[o.x1,o.z0],[1,0,0]],[[o.x0,o.z0],[o.x0,o.z1],[-1,0,0]]])side.push({p:[[a[0],y,a[1]],[b[0],y,b[1]],[b[0],0,b[1]],[a[0],0,a[1]]],n,u:U})};for(const p of pits){down(p);for(const b of boxes)if(b.x0>=p.x0&&b.x1<=p.x1&&b.z0>=p.z0&&b.z1<=p.z1)down(b)}
 for(const r of ramps){const h=(x,z)=>rh(r,x,z)+.004,s=(r.hb-r.ha)/(r.ax==='z'?r.z1-r.z0:r.x1-r.x0),n=new V3(r.ax==='x'?-s:0,1,r.ax==='z'?-s:0).normalize().toArray();add([[r.x0,h(r.x0,r.z1),r.z1],[r.x1,h(r.x1,r.z1),r.z1],[r.x1,h(r.x1,r.z0),r.z0],[r.x0,h(r.x0,r.z0),r.z0]],n);
  const S=(a,b,n)=>side.push({p:[[a[0],0,a[1]],[b[0],0,b[1]],[b[0],rh(r,...b),b[1]],[a[0],rh(r,...a),a[1]]],n,u:[[0,0],[0,0],[0,0],[0,0]]});
  S([r.x0,r.z1],[r.x1,r.z1],[0,0,1]);S([r.x1,r.z0],[r.x0,r.z0],[0,0,-1]);S([r.x1,r.z1],[r.x1,r.z0],[1,0,0]);S([r.x0,r.z0],[r.x0,r.z1],[-1,0,0])}
 const m=new T.Mesh(quadGeo(top),paintMat(paintTex,D[2],1));m.receiveShadow=true;stG.add(m);
 const sm=new T.Mesh(quadGeo(side),new T.MeshStandardMaterial({color:'#b9c4cf',roughness:.9,side:T.DoubleSide}));sm.castShadow=sm.receiveShadow=true;stG.add(sm);
 const kc=[D[3],'#f0c987'];
 for(const f of faces){const b=f.b,s=f.s,W=f.len*WPX/f.w,Hh=b.h*WPX/f.h,u=[[0,0],[W,0],[W,Hh],[0,Hh]],P=s===0?[[b.x1,b.z1],[b.x1,b.z0]]:s===1?[[b.x0,b.z0],[b.x0,b.z1]]:s===2?[[b.x0,b.z1],[b.x1,b.z1]]:[[b.x1,b.z0],[b.x0,b.z0]];
  const w=new T.Mesh(quadGeo([{p:[[P[0][0],0,P[0][1]],[P[1][0],0,P[1][1]],[P[1][0],b.h,P[1][1]],[P[0][0],b.h,P[0][1]]],n:[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]][s],u}]),paintMat(f.tex,kc[b.k],0));w.castShadow=w.receiveShadow=true;stG.add(w)}
 // まわりの景色
 const std=(c,r=.8)=>new T.MeshStandardMaterial({color:c,roughness:r});
 const rail=(x,z,w,d,h,c)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),std(c));q.position.set(x,h/2-.05,z);q.castShadow=q.receiveShadow=true;stG.add(q)};
 for(const s of[-1,1]){rail(s*(HX+.4),0,.8,HZ*2+1.6,1.5,'#f4f7fa');rail(0,s*(HZ+.4),HX*2+1.6,.8,1.5,'#f4f7fa');rail(s*(HX+.4),0,.9,HZ*2+1.7,.35,'#ffd23d');rail(0,s*(HZ+.4),HX*2+1.7,.9,.35,'#ffd23d')}
 {const s=new T.Shape([...Array(64)].map((_,i)=>new T.Vector2(Math.cos(i/64*6.28319)*47*K,Math.sin(i/64*6.28319)*47*K)));const h=new T.Path();h.moveTo(-HX,-HZ);h.lineTo(-HX,HZ);h.lineTo(HX,HZ);h.lineTo(HX,-HZ);s.holes.push(h);const g=new T.Mesh(new T.ShapeGeometry(s,48).rotateX(-Math.PI/2),std(D[4],1));g.position.y=-.1;g.receiveShadow=true;const w=new T.Mesh(new T.CylinderGeometry(47*K,40*K,9,48,1,true),std(D[4],1));w.position.y=-4.6;stG.add(g,w)}
 for(const p of pits){const w=new T.Mesh(new T.PlaneGeometry(p.x1-p.x0,p.z1-p.z0).rotateX(-Math.PI/2),std(D[5],.12));w.position.set((p.x0+p.x1)/2,-1.15,(p.z0+p.z1)/2);stG.add(w)}
 for(const l of lifts){const w=l.x1-l.x0,d=l.z1-l.z0,g=new T.Group(),t=new T.Mesh(quadGeo([{p:[[l.x0,0,l.z1],[l.x1,0,l.z1],[l.x1,0,l.z0],[l.x0,0,l.z0]],n:up,u:[[l.x0,0,l.z1],[l.x1,0,l.z1],[l.x1,0,l.z0],[l.x0,0,l.z0]].map(wuv)}]),paintMat(paintTex,'#cfc6ff',1)),b=new T.Mesh(new T.BoxGeometry(w-.04,6,d-.04),std('#7a5cff'));t.position.y=.03;b.position.set((l.x0+l.x1)/2,-2.99,(l.z0+l.z1)/2);t.receiveShadow=true;g.add(t,b);l.g=g;stG.add(g)}
 for(const f of belts){const w=f.x1-f.x0,d=f.z1-f.z0,x=chev.clone();x.needsUpdate=true;x.repeat.set(w/2,d/2);const m=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:x,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set((f.x0+f.x1)/2,.04,(f.z0+f.z1)/2);x.center.set(0,0);f.tx=x;if(f.dz>0){x.repeat.y*=-1}stG.add(m)}
 for(const p of pads){const h=H(p.x,p.z),g=new T.Group(),a=new T.Mesh(new T.CylinderGeometry(.95,1.05,.16,20),std('#ff7a1a')),b=new T.Mesh(new T.CylinderGeometry(.62,.62,.2,20),std('#ffd23d')),c=new T.Mesh(new T.ConeGeometry(.34,.7,4),new T.MeshBasicMaterial({color:'#ffffff'}));c.position.y=1.5;g.add(a,b,c);g.position.set(p.x,h,p.z);p.c=c;stG.add(g)}
 for(const o of bals){const g=new T.Group(),a=new T.Mesh(SP0,new T.MeshStandardMaterial({color:'#ffd23d',roughness:.12})),b=new T.Mesh(new T.ConeGeometry(.14,.2,8),std('#ff9f3d'));a.scale.set(.72,.84,.72);b.position.y=-.9;g.add(a,b);o.y=H(o.x,o.z)+2;o.off=0;g.position.set(o.x,o.y,o.z);o.g=g;stG.add(g)}
 const sea=new T.Mesh(new T.CircleGeometry(280,48),std(D[5],.25));sea.rotation.x=-Math.PI/2;sea.position.y=-8;stG.add(sea);
 const tg=new T.CylinderGeometry(.35,.5,3,7),lg=new T.IcosahedronGeometry(2.2,1),N=34,tr=new T.InstancedMesh(tg,std('#9a6a45'),N),lf=new T.InstancedMesh(lg,std('#46b36b',1),N*2),M=new T.Matrix4();
 for(let i=0;i<N;i++){const a=i/N*6.283+rnd(.12),r=rnd(43.5,45.5)*K,x=Math.cos(a)*r,z=Math.sin(a)*r,s=rnd(.8,1.3);M.makeScale(s,s,s).setPosition(x,1.3,z);tr.setMatrixAt(i,M);M.makeScale(s,s*1.05,s).setPosition(x,3.9*s,z);lf.setMatrixAt(i*2,M);M.makeScale(s*.7,s*.7,s*.7).setPosition(x+.5,5.9*s,z);lf.setMatrixAt(i*2+1,M)}stG.add(tr,lf);
 const cg=new T.SphereGeometry(1,10,8),cl=new T.InstancedMesh(cg,new T.MeshBasicMaterial({color:'#ffffff',fog:false}),80);for(let i=0;i<80;i++){const c=i/8|0,a=c/10*6.283,k=i%8;M.makeScale(rnd(7,12),rnd(3.5,6),rnd(6,9)).setPosition(Math.cos(a)*150+k*7-25,34+(c*37%22)+rnd(-2,2),Math.sin(a)*150+rnd(-6,6));cl.setMatrixAt(i,M)}stG.add(cl);
 // 風船つきのチーム旗
 for(const t of[0,1]){const s=t?-1:1;for(const x of[-8.4,8.4]){const po=new T.Mesh(new T.CylinderGeometry(.09,.09,6),std('#ffffff'));po.position.set(x,3,s*(HZ-1));po.castShadow=true;const fl=new T.Mesh(new T.PlaneGeometry(2.4,1.5),new T.MeshStandardMaterial({color:COL[t],side:T.DoubleSide,roughness:.7}));fl.position.set(x+1.2,5.1,s*(HZ-1));stG.add(po,fl)}}
}
const SP0=new T.SphereGeometry(1,16,12),chev=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='rgba(13,43,82,.16)';g.fillRect(0,0,64,64);g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(14,42);g.lineTo(32,24);g.lineTo(50,42);g.stroke();const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t})();
/* マップを入れかえる */
function useStage(k){k=clamp(k|0,0,STG.length-1);if(k===stg)return;stg=k;if(stG){sc.remove(stG);const seen=new Set;stG.traverse(o=>{if(o.geometry&&o.geometry!==SP0)o.geometry.dispose();if(o.material&&!seen.has(o.material)){seen.add(o.material);if(o.material.map)o.material.map.dispose();o.material.dispose()}if(o.isInstancedMesh)o.dispose()});for(const f of faces)f.tex.dispose();paintTex.dispose()}
 const o=layoutOf(k);({hx:HX,hz:HZ,boxes,ramps,pits,pads,lifts,belts,bals}=o);TW=HX*2*PX;TH=HZ*2*PX;CW=TW/4;CH=TH/4;GW=HX*2;GH=HZ*2;th=raster(o,PX);own=new Uint8Array(TW*TH);paint=new Uint8Array(TW*TH*2);cnt[0]=cnt[1]=0;PA=0;base=new Uint8Array(TW*TH);for(let i=0;i<th.length;i++){if(th[i]>-1)PA++;base[i]=th[i]<-1?0:200+Math.min(45,th[i]*11)}paintTex=mkTex(paint,TW,TH);mkFaces();mkNav();
 stG=new T.Group();sc.add(stG);drawStage();const D=STG[k].c,K=HZ/36;sc.background=new T.Color(D[0]);sc.fog=new T.Fog(D[1],60*K,150*Math.max(1,K));sun.color.set(D[6]);sun.position.set(26*K,46*K,18*K);const q=45*K;Object.assign(sun.shadow.camera,{left:-q,right:q,top:q,bottom:-q,far:120*K});sun.shadow.camera.updateProjectionMatrix();R.shadowMap.needsUpdate=true}
let lastStg=-1;function rndStage(){let k;do k=Math.random()*STG.length|0;while(k===lastStg);return lastStg=k}
function gimDraw(dt){for(const l of lifts)l.g.position.y=l.h;for(const f of belts)f.tx.offset.y=(f.tx.offset.y-dt*1.6)%1;for(const p of pads){p.c.position.y=1.35+Math.abs(Math.sin(time*4))*.45;p.c.rotation.y=time*2}for(const o of bals){if(o.off>0)o.off-=dt;o.g.visible=!(o.off>0);o.g.position.y=o.y+Math.sin(time*1.8+o.x)*.12}}
/* ペイント風船：割ったチームの色が広くとび散る */
function popBal(i,e){const o=bals[i];if(!o||o.off>0)return;o.off=12;const h=H(o.x,o.z);splat(o.x,h,o.z,3.6,e.team,e);for(let q=0;q<6;q++)for(const f of[2.6]){const x=o.x+Math.cos(q*1.047)*f,z=o.z+Math.sin(q*1.047)*f,y=H(x,z);if(y<9)splat(x,y,z,1.7,e.team,e)}burst(o.x,o.y,o.z,30,e.team,9,.2);ring(o.x,h,o.z,4.2,e.team);sfx('boom',o)}
function hitBal(x,y,z,r,e){if(!e.mine)return false;for(let i=0;i<bals.length;i++){const o=bals[i];if(!(o.off>0)&&Math.hypot(o.x-x,o.y-y,o.z-z)<.85+r){ev(6,e.id,i);popBal(i,e);return true}}return false}
R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;

/* ===== 鳥 ===== */
function merge(parts){const p=[],n=[],c=[],ix=[];for(const [g,col,m] of parts){const q=g.clone().applyMatrix4(m),o=p.length/3,k=new T.Color(col);p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array);for(let i=0;i<q.attributes.position.count;i++)c.push(k.r,k.g,k.b);const I=q.index?q.index.array:[...Array(q.attributes.position.count).keys()];for(const i of I)ix.push(i+o)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g}
const mt=(x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>new T.Matrix4().compose(new V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new V3(sx,sy,sz));
const SP=new T.SphereGeometry(1,20,14),SL=new T.SphereGeometry(1,10,8),CY=new T.CylinderGeometry(1,1,1,14),CO=new T.ConeGeometry(1,1,12),BX=new T.BoxGeometry(1,1,1);
// 前は -z
const birdGeo=[0,1].map(t=>{const m=t?'#ff86a8':'#86d0fb',d=t?'#ff4d7e':'#18a8ff';return{body:merge([[SP,m,mt(0,.02,0,.52,.5,.5)],[SP,m,mt(0,.17,0,.44,.43,.43)],[SP,'#ffffff',mt(0,-.09,-.075,.40,.37,.455)],[SL,d,mt(.03,.62,0,.13,.17,.12,0,0,-.2)],[SL,d,mt(.09,.75,-.03,.08,.12,.08,0,0,-.55)],[SP,'#ffcf57',mt(0,.16,-.49,.1,.06,.12)],
 ...[-1,1].flatMap(s=>[[SP,'#12458c',mt(s*.215,.22,-.375,.075,.105,.05,0,-s*.5,0)],[SL,'#ffffff',mt(s*.215-.025,.265,-.418,.024,.028,.016)],[SL,d,mt(s*.31,.08,-.375,.055,.03,.03,0,-s*.7,0)]]),
 [CY,'#ffffff',mt(0,.02,.5,.17,.42,.17)],[CY,d,mt(0,.02,.5,.18,.3,.18)],[CY,'#0d2b52',mt(0,.25,.5,.1,.08,.1)]]),wing:merge([[SP,m,mt(.13,-.05,0,.2,.13,.17,0,0,-.3)],[SL,d,mt(.27,-.1,0,.08,.08,.11)]]),foot:merge([[SL,'#ffc64a',mt(0,0,-.05,.11,.055,.16)]])}});
const vm=new T.MeshStandardMaterial({vertexColors:true,roughness:.5});
const gunGeo=[merge([[CY,'#ffd23d',mt(0,0,-.1,.1,.5,.1,Math.PI/2)],[CY,'#0d2b52',mt(0,0,-.42,.06,.22,.06,Math.PI/2)],[SL,'#ffffff',mt(0,.13,.02,.12,.13,.15)],[BX,'#0d2b52',mt(0,-.13,.08,.07,.2,.09)]]),
 merge([[CY,'#c98a4b',mt(0,-.05,-.1,.045,.95,.045,1.15)],[BX,'#0d2b52',mt(0,-.28,-.6,1.05,.1,.16)],[BX,'#fff4dc',mt(0,-.4,-.66,1.0,.24,.13)]]),
 merge([[CO,'#ff9f3d',mt(0,.05,-.1,.27,.6,.27,-Math.PI/2)],[SL,'#ffffff',mt(0,.05,-.42,.24,.24,.12)],[BX,'#0d2b52',mt(0,-.14,.08,.08,.22,.1)]]),
 merge([[CY,'#ffffff',mt(0,.02,-.35,.05,1.25,.05,Math.PI/2)],[CY,'#ff4d7e',mt(0,.02,-.1,.056,.12,.056,Math.PI/2)],[CY,'#18a8ff',mt(0,.02,-.45,.056,.12,.056,Math.PI/2)],[SL,'#ffd23d',mt(0,.02,-.98,.1,.1,.06)],[SL,'#0d2b52',mt(0,.1,.2,.1,.1,.16)]])];
const shT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,4,32,32,30);q.addColorStop(0,'rgba(10,25,50,.55)');q.addColorStop(1,'rgba(10,25,50,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
function nameTex(s,t){const c=document.createElement('canvas');c.width=256;c.height=56;const g=c.getContext('2d');g.font='900 34px "Hiragino Maru Gothic ProN","Noto Sans JP",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=9;g.strokeStyle='#0d2b52';g.strokeText(s,128,28);g.fillStyle=t?'#ffd0dc':'#d2efff';g.fillText(s,128,28);return new T.CanvasTexture(c)}
function mkBird(e){const g=new T.Group(),G=birdGeo[e.team],b=new T.Group();e.body=new T.Mesh(G.body,vm);e.w=[-1,1].map(s=>{const p=new T.Group();p.position.set(s*.44,.1,.02);const m=new T.Mesh(G.wing,vm);if(s<0)m.rotation.y=Math.PI;p.add(m);b.add(p);return p});e.f=[-1,1].map(s=>{const m=new T.Mesh(G.foot,vm);m.position.set(s*.2,.06,0);g.add(m);return m});e.gun=new T.Mesh(gunGeo[e.weapon],vm);e.gun.position.set(.42,.02,-.34);b.add(e.body,e.gun);b.position.y=.58;e.b=b;g.add(b);
 e.sh=new T.Mesh(new T.PlaneGeometry(1.5,1.5),new T.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false}));e.sh.rotation.x=-Math.PI/2;sc.add(e.sh);e.bub=new T.Mesh(SP,new T.MeshStandardMaterial({color:COL[e.team],transparent:true,opacity:.3,roughness:.1,depthWrite:false}));e.bub.scale.setScalar(.95);e.bub.position.y=.6;g.add(e.bub);
 if(!e.human){e.tag=new T.Sprite(new T.SpriteMaterial({map:nameTex(e.name,e.team),transparent:true,depthTest:true}));e.tag.scale.set(1.9,.42,1);e.tag.position.y=1.75;g.add(e.tag)}e.g=g;sc.add(g)}
function rmBird(e){sc.remove(e.g,e.sh);if(e.tag){e.tag.material.map.dispose();e.tag.material.dispose()}e.bub.material.dispose();e.sh.material.dispose();e.sh.geometry.dispose()}

/* ===== 粒・弾の見た目 ===== */
const MAXP=420,MAXQ=420,dm=[0,1].map(t=>new T.MeshStandardMaterial({color:COL[t],roughness:.15}));
const inst=(n,geo)=>dm.map(m=>{const i=new T.InstancedMesh(geo,m,n);i.frustumCulled=false;i.count=0;i.instanceMatrix.setUsage(T.DynamicDrawUsage);sc.add(i);return i});
const pI=inst(MAXP,SL),qI=inst(MAXQ,new T.IcosahedronGeometry(1,1));let shots=[],drops=[],beams=[],rings=[];
function burst(x,y,z,n,t,s=5,sz=.13){for(let i=0;i<n&&drops.length<MAXQ-2;i++){const a=rnd(6.3),v=rnd(.3,1)*s;drops.push({x,y,z,vx:Math.cos(a)*v,vy:rnd(1,s*1.1),vz:Math.sin(a)*v,r:rnd(.5,1.3)*sz,t,l:rnd(.35,.8)})}}
const beamGeo=new T.CylinderGeometry(1,1,1,8,1,true).rotateX(Math.PI/2),ringGeo=new T.TorusGeometry(1,.09,6,28).rotateX(Math.PI/2);
function beam(a,b,w,t){const m=new T.Mesh(beamGeo,new T.MeshBasicMaterial({color:COL[t],transparent:true}));m.position.copy(a).add(b).multiplyScalar(.5);m.lookAt(b);m.scale.set(w,w,a.distanceTo(b));sc.add(m);beams.push({m,l:.22,w})}
function ring(x,y,z,r,t){const m=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:COL[t],transparent:true}));m.position.set(x,y+.15,z);sc.add(m);rings.push({m,l:.35,r})}

/* ===== 音 ===== */
let AC=null,master,mus,noiseB,vol=.6;
function audio(){if(AC){AC.state==='suspended'&&AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=vol;const cp=AC.createDynamicsCompressor();master.connect(cp).connect(AC.destination);mus=AC.createGain();mus.gain.value=.34*SET.mus/60;mus.connect(master);noiseB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}}
function tone(f,f2,d,g,ty='sine',at=0,out=master){if(!AC)return;const t=(at||AC.currentTime),o=AC.createOscillator(),a=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(a).connect(out);o.start(t);o.stop(t+d+.02)}
function hiss(f,q,d,g,at=0,out=master,ty='bandpass'){if(!AC)return;const t=at||AC.currentTime,s=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain();s.buffer=noiseB;b.type=ty;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(Math.max(60,f*.45),t+d);b.Q.value=q;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(b).connect(a).connect(out);s.start(t,rnd(.5));s.stop(t+d+.02)}
const dist2me=e=>me&&me.human?Math.hypot(e.x-me.x,e.z-me.z):20;let sfxN=0;
function sfx(k,e){if(!AC||!playing||sfxN>7)return;const v=e===me?1:clamp(1-dist2me(e)/22,0,1)*.4;if(v<.05)return;sfxN++;
 ({shot(){hiss(1700,1.2,.09,.3*v);tone(520,210,.07,.16*v,'triangle')},flick(){hiss(900,.8,.22,.5*v);tone(260,90,.16,.2*v)},pop(){tone(330,120,.16,.35*v);hiss(700,.7,.12,.25*v)},beam(){tone(1300,180,.28,.24*v,'sawtooth');hiss(3000,.6,.25,.3*v)},splat(){hiss(520,.9,.16,.2*v)},boom(){hiss(380,.5,.5,.8*v);tone(150,40,.42,.6*v)},hit(){tone(1250,1650,.05,.2)},kill(){tone(660,660,.09,.25,'square');tone(990,990,.2,.22,'square',AC.currentTime+.09)},die(){tone(420,60,.6,.4,'triangle');hiss(500,.6,.5,.4)},jump(){tone(260,520,.13,.14*v)},slide(){hiss(420,1.4,.2,.14*v)},empty(){tone(170,150,.06,.2,'square')},ready(){[523,659,784,1047].forEach((f,i)=>tone(f,f,.13,.18,'triangle',AC.currentTime+i*.07))},cnt(){tone(620,620,.14,.3,'square')},go(){tone(930,930,.45,.32,'square')},end(){[784,784,1047].forEach((f,i)=>tone(f,f,.28,.28,'square',AC.currentTime+i*.17))}})[k]()}
// オリジナルのBGM（その場で鳴らす）
let stepT=0,stp=0;const BASS=[45,0,45,57,0,45,48,0,50,0,50,62,0,50,52,55,41,0,41,53,0,41,45,0,43,0,43,55,0,47,50,52],LEAD=[69,0,0,72,0,76,0,74,0,0,72,0,69,0,67,0,65,0,0,69,0,72,0,71,0,67,0,71,74,0,76,0],mf=n=>440*2**((n-69)/12);
function music(){if(!AC||!playing||paused||AC.state!=='running'){stepT=0;return}const t=AC.currentTime,S=60/(left<30?158:138)/4;if(stepT<t)stepT=t+.05;while(stepT<t+.25){const i=stp%32,b=stp>>5;if(BASS[i])tone(mf(BASS[i]),mf(BASS[i]),S*1.7,.42,'triangle',stepT,mus);if(i%8===0)tone(150,45,.13,.75,'sine',stepT,mus);if(i%8===4)hiss(1900,.7,.12,.42,stepT,mus);if(i%2===0)hiss(8000,1,.035,.13,stepT,mus,'highpass');if(b%4&&LEAD[i])tone(mf(LEAD[(i+(b%4===3?8:0))%32]),mf(LEAD[(i+(b%4===3?8:0))%32]),S*2.2,.11,'square',stepT,mus);if(i%4===2)for(const q of[0,3,7])tone(mf((i<8?57:i<16?62:i<24?53:55)+(q===3&&i>=8?4:q)),200,.09,.07,'sawtooth',stepT,mus);stepT+=S;stp++}}

/* ===== 武器 ===== */
const WP=[
 {n:'シュワポン',d:'押しているあいだ連射。まずはこれ',s:[55,65,60],svg:'<path d="M20 30h62v14H20zM82 33h22v8H82z" fill="#ffd23d"/><circle cx="50" cy="20" r="13" fill="#18a8ff"/><path d="M30 44h12l-4 15H27z" fill="#0d2b52"/>'},
 {n:'ドデカばけ',d:'押して走ると道ができる。近くは一撃',s:[25,95,95],svg:'<path d="M18 8l56 26-4 8L14 16z" fill="#c98a4b"/><path d="M66 24l26 26-14 13-26-27z" fill="#0d2b52"/><path d="M80 62l13-12 16 9-14 12z" fill="#ff4d7e"/>'},
 {n:'ぽんぽんラッパ',d:'水風船を山なりに投げて、まとめて塗る',s:[60,85,75],svg:'<path d="M16 32l46-20v42z" fill="#ff9f3d"/><circle cx="82" cy="20" r="13" fill="#18a8ff"/><circle cx="104" cy="40" r="7" fill="#18a8ff"/>'},
 {n:'ながれ星ストロー',d:'ためて、はなす。遠くまで一直線',s:[100,40,90],svg:'<path d="M8 40L98 18l3 9L11 49z" fill="#fff" stroke="#0d2b52" stroke-width="3"/><path d="M34 34l10-2 3 9-10 3zM62 27l10-2 3 9-10 3z" fill="#ff4d7e"/><circle cx="110" cy="19" r="8" fill="#ffd23d"/>'}];
const NAMES=['ミント','ソラ','ルリ','こむぎ','モモ','カリン','サクラ','ベリー'];
let prac=null,ents=[],me=null,playing=false,paused=false,phase='menu',left=120,tphase=0,selW=0,matchT=120,botLv=1,time=0,shake=0;
function mkEnt(i,team,human,weapon,name){const s=team?-1:1,x=[-4.5,-1.5,1.5,4.5][i]*s;return{id:team*4+i,mine:true,i,team,human,weapon,name,sx:x,sz:s*(HZ-2.6),yaw:team?Math.PI:0,pitch:0,x,y:spawnY,z:s*(HZ-2.6),vx:0,vy:0,vz:0,hp:100,ink:100,sp:0,spin:0,cd:0,chg:0,roll:0,safe:2,dead:0,pt:0,k:0,d:0,ground:true,slide:false,hide:false,hurt:9,walk:0,step:0,lx:x,lz:0,in:{mx:0,mz:0,fire:false,slide:false,jump:false,bomb:false,sp:false},pf:false,flash:0,
 ai:{t:rnd(.3),goal:null,path:null,pi:0,foe:null,ex:0,ey:0,et:0,st:0,sx:x,sz:0,str:1,sw:rnd(6),res:false,rt:0}}}
function setup(demo){ents.forEach(rmBird);ents=[];shots=[];drops=[];for(const A of[beams,rings]){for(const b of A){sc.remove(b.m);b.m.material.dispose()}A.length=0}aimPt=null;clearPaint();const ws=[0,1,2,3,0,1,2,3].sort(()=>rnd()-.5);
 for(let t=0;t<2;t++)for(let i=0;i<4;i++){const h=!demo&&!t&&i===1;ents.push(mkEnt(i,t,h,h?selW:ws[t*4+i],h?'あなた':NAMES[t*4+i]))}if(!demo&&NET.on)netSeats();if(!demo&&prac){const n=[prac.a,prac.b];for(const e of ents)if(!e.human&&!e.pal&&n[e.team]--<=0){e.off=true;e.dead=Infinity}}ents.forEach(mkBird);for(const e of ents)if(e.off)e.g.visible=e.sh.visible=false;for(const o of bals)o.off=0;me=ents.find(e=>e.human)||ents[1];document.body.style.setProperty('--me',CSS[me.team]);document.body.style.setProperty('--foe',CSS[1-me.team]);$('map').style.transform=me.team?'rotate(180deg)':'';left=demo?9999:matchT;camYaw=me.yaw;camPitch=-.12;stp=0}

/* ===== たたかい ===== */
function hurt(v,d,by){if(!by.mine||v.dead||v.safe>0||v.team===by.team)return;if(!v.mine){ev(4,by.id,v.id,Math.round(d));v.flash=.12;if(by===me){hitFx=.16;sfx('hit',me)}burst(v.x,v.y+.7,v.z,3,by.team,3);return}applyHit(v,d,by)}
function applyHit(v,d,by){if(v.dead||v.safe>0)return;if(v.spin)d*=.35;if(!by.human&&!by.pid&&(v.human||v.pid))d*=[.65,.85,1][botLv];v.hp-=d;v.hurt=0;v.flash=.12;if(by===me){hitFx=.16;sfx('hit',me)}burst(v.x,v.y+.7,v.z,3,by.team,3);if(v.hp<=0)kill(v,by)}
function kill(v,by){if(v.mine)ev(5,v.id,by.id);v.dead=5;v.dt=time;v.d++;const self=by===v;if(self)v.dead=3;else{by.k++;by.sp=Math.min(100,by.sp+9)}v.sp*=.5;v.spin=0;v.chg=0;if(!self)splat(v.x,H(v.x,v.z),v.z,2.6,by.team,by);burst(v.x,v.y+.6,v.z,34,by.team,8,.2);ring(v.x,v.y,v.z,2.6,by.team);v.g.visible=v.sh.visible=false;if(playing){const el=document.createElement('div');el.textContent=self?v.name+' が 水に落ちた':by.name+' が '+v.name+' をぬりつぶした';el.style.borderLeft='7px solid '+CSS[by.team];$('feed').append(el);while($('feed').children.length>4)$('feed').firstChild.remove();setTimeout(()=>el.remove(),4000);if(by===me&&!self)sfx('kill',me);if(v===me){sfx('die',me);shake=.5;killer=self?null:by}}}
let hitFx=0,killer=null;
function boom(x,y,z,r,rd,dmg,by){splat(x,y,z,r,by.team,by);burst(x,y+.2,z,r>2.5?26:10,by.team,r*2.4,.17);if(r>2)ring(x,y,z,r,by.team);sfx(r>2.6?'boom':'splat',{x,z});if(rd)for(const v of ents){const d=Math.hypot(v.x-x,(v.y+.5-y)*.8,v.z-z);if(d<rd+.4)hurt(v,dmg*(1-.55*clamp(d/rd,0,1)),by)}
 for(const f of faces){const b=f.b,cx=clamp(x,b.x0,b.x1),cz=clamp(z,b.z0,b.z1),d=f.s===0?x-b.x1:f.s===1?b.x0-x:f.s===2?z-b.z1:b.z0-z;if(d>=-.1&&d<r*.8&&y<b.h&&Math.abs(f.s<2?z-cz:x-cx)<r*.7)wallSplat(f,cx,Math.max(y,.2)+.2,cz,r*.75,by.team)}}
const dirOf=(yaw,p)=>[-Math.sin(yaw)*Math.cos(p),Math.sin(p),-Math.cos(yaw)*Math.cos(p)];
const SK=[{rng:11,g:42,r:1.08,dr:.66,dmg:29,sz:.17},{rng:0,g:18,r:2.15,rd:2.3,dr:.55,dmg:58,direct:75,sz:.36},{rng:0,g:19,bomb:1.1,sz:.3}];
const mz=e=>[e.x-Math.sin(e.yaw)*.6+Math.cos(e.yaw)*.3,e.y+.62,e.z-Math.cos(e.yaw)*.6-Math.sin(e.yaw)*.3];
function fire(e,k,vx,vy,vz,p){const o=p||mz(e);if(!p)ev(0,e.id,k,...o.map(f2),f1(vx),f1(vy),f1(vz));shoot(e,{vx,vy,vz,...SK[k],x:o[0],y:o[1],z:o[2]});e.kick=k===0?.08:.16;sfx(k===0?'shot':'pop',e)}
function flick(e,yaw,pitch,seed,p){const o=p||mz(e);if(!p)ev(1,e.id,...o.map(f2),f2(yaw),f2(pitch),seed);let q0=seed;const sr=()=>(q0=(q0*16807)%2147483647)/2147483647;e.swing=.3;for(let i=0;i<10;i++){const a=(i-4.5)*.125,q=dirOf(yaw+a+(sr()-.5)*.06,clamp(pitch,-.2,.35)+.16),v=8+6.5*sr();shoot(e,{vx:q[0]*v,vy:q[1]*v+1.5,vz:q[2]*v,rng:2.2,g:26,r:.8+.3*sr(),dr:.5,dmg:48,sz:.2,x:o[0],y:o[1],z:o[2]})}sfx('flick',e)}
function shoot(e,o){if(shots.length>380)return;shots.push(Object.assign({x:e.x-Math.sin(e.yaw)*.6+Math.cos(e.yaw)*.3,y:e.y+.62,z:e.z-Math.cos(e.yaw)*.6-Math.sin(e.yaw)*.3,by:e,t:e.team,trav:0,drip:rnd(1.4),age:0},o))}
function aimDir(e,sp=0){let yaw=e.yaw,p=e.pitch;if(e.human&&aimPt){const x=e.x-Math.sin(e.yaw)*.6+Math.cos(e.yaw)*.3,z=e.z-Math.cos(e.yaw)*.6-Math.sin(e.yaw)*.3,dx=aimPt.x-x,dy=aimPt.y-e.y-.62,dz=aimPt.z-z,L=Math.hypot(dx,dz);if(L>1.2){yaw=Math.atan2(-dx,-dz);p=Math.atan2(dy,L)}}return dirOf(yaw+rnd(-sp,sp),p+rnd(-sp,sp)*.6)}
function use(e,n){if(e.ink<n){if(e===me&&e.pf&&time%0.4<.03)sfx('empty',me);return false}e.ink-=n;e.nore=.35;return true}
function weapon(e,dt){const I=e.in,f=I.fire&&!e.slide&&!e.spin;e.cd-=dt;e.nore=Math.max(0,(e.nore||0)-dt);const press=f&&!e.pf;e.roll=0;
 if(e.weapon===0){if(f&&e.cd<=0&&use(e,.95)){e.cd=.105;const d=aimDir(e,e.ground?.032:.075),v=32;fire(e,0,d[0]*v,d[1]*v+1,d[2]*v)}}
 else if(e.weapon===1){if(press&&e.cd<=0){if(use(e,7)){e.cd=.5;flick(e,e.yaw,e.pitch,1+(Math.random()*2e6|0))}}
  else if(f&&e.cd<.2&&e.ground){const sp=Math.hypot(e.vx,e.vz);if(sp>1&&e.ink>.5){e.roll=1;const L=sp*dt;e.ink=Math.max(0,e.ink-L*.95);e.nore=.3;e.rl=(e.rl||0)+L;if(e.rl>.32){e.rl=0;rollPaint(e)}for(const v of ents)if(v.team!==e.team&&!v.dead){const dx=v.x-e.x+Math.sin(e.yaw)*.8,dz=v.z-e.z+Math.cos(e.yaw)*.8,a=dx*Math.cos(e.yaw)-dz*Math.sin(e.yaw),b=dx*Math.sin(e.yaw)+dz*Math.cos(e.yaw);if(Math.abs(a)<1.5&&Math.abs(b)<.75&&Math.abs(v.y-e.y)<.8)hurt(v,130,e)}}}}
 else if(e.weapon===2){if(f&&e.cd<=0&&use(e,8.5)){e.cd=.62;const d=aimDir(e,.02),v=15;fire(e,1,d[0]*v,d[1]*v+4.6,d[2]*v)}}
 else{if(f&&e.ink>4&&e.cd<=0){e.chg=Math.min(1,e.chg+dt/.95);e.nore=.2}else if(e.chg>0){const c=e.chg;e.chg=0;if(e.pf&&!e.slide&&!e.spin&&c>.12&&use(e,Math.min(e.ink,3+11*c))){e.cd=.25;fireBeam(e,c)}}}
 e.pf=f;e.bcd=Math.max(0,(e.bcd||0)-dt);
 if(I.bomb&&!e.bcd&&!e.slide&&!e.spin){I.bomb=false;if(e.ink>=52){e.ink-=52;e.nore=.6;e.bcd=.9;const d=aimDir(e),v=12;fire(e,2,d[0]*v,d[1]*v+5.5,d[2]*v)}else if(e===me)sfx('empty',me)}
 if(I.sp){I.sp=false;if(e.sp>=100&&!e.spin){e.sp=0;e.spin=4.5;e.ink=100;e.hp=100;sfx('ready',e);if(e.human)big('大つばさスピン！','',1)}}
 if(e.spin){e.spin=Math.max(0,e.spin-dt);e.ink=100;e.sq=(e.sq||0)-dt;if(e.sq<=0){e.sq=.085;const a=rnd(6.3),d=Math.sqrt(rnd())*4.6,x=e.x+Math.cos(a)*d,z=e.z+Math.sin(a)*d,h=H(x,z);if(h<9&&h<e.y+2.6){ev(3,e.id,f1(x),f1(z));splat(x,h,z,1.25,e.team,e);burst(x,h,z,3,e.team,5,.16)}ring(e.x,e.y+.4,e.z,3.6,e.team);for(const v of ents)if(!v.dead&&Math.hypot(v.x-e.x,v.z-e.z)<3.7&&Math.abs(v.y-e.y)<2.4)hurt(v,17,e);if(rnd()<.5)sfx('splat',e)}}}
function rollPaint(e){const sx=Math.cos(e.yaw),sz=-Math.sin(e.yaw),fx=e.x-Math.sin(e.yaw)*.8,fz=e.z-Math.cos(e.yaw)*.8;for(const s of[-1.25,-.65,0,.65,1.25])blob(fx+sx*s,fz+sz*s,.52,e.y,e.team,e);burst(fx,e.y+.1,fz,1,e.team,2,.09)}
function fireBeam(e,c,o,dd){const d=dd||aimDir(e),m0=o||mz(e);if(!o)ev(2,e.id,...m0.map(f2),...d.map(q=>Math.round(q*1000)/1000),f2(c));const L=9+14*c,a=new V3(...m0),p=a.clone(),hit=new Set;let t=0,nx=.5;for(;t<L;t+=.2){const px=p.x,pz=p.z;p.set(a.x+d[0]*t,a.y+d[1]*t,a.z+d[2]*t);const h=H(p.x,p.z);if(h>p.y){if(h<9){const f=faceHit(px,pz,p.x,p.z,p.y);if(f&&h-p.y>.15)wallSplat(f,p.x,p.y,p.z,.8+.5*c,e.team)}p.set(px,p.y,pz);break}
  hitBal(p.x,p.y,p.z,.1,e);
  if(t>nx){nx+=.75;if(p.y-h<3.2)blob(p.x,p.z,.5+.5*c,h,e.team,e)}
  for(const v of ents)if(!hit.has(v)&&v.team!==e.team&&!v.dead&&Math.hypot(v.x-p.x,v.z-p.z)<.62&&p.y>v.y-.2&&p.y<v.y+(v.slide?.7:1.35)){hit.add(v);hurt(v,c>.97?130:35+50*c,e)}}
 const h=H(p.x,p.z);if(h<9&&p.y-h<3)splat(p.x,h,p.z,1+.7*c,e.team,e);beam(a,p,.06+.1*c,e.team);burst(p.x,p.y,p.z,8,e.team,4);e.kick=.2*c;sfx('beam',e)}
function stepShots(dt){for(let i=shots.length-1;i>=0;i--){const s=shots[i];let gone=false;const n=Math.max(1,Math.ceil(Math.hypot(s.vx,s.vy,s.vz)*dt/.4)),q=dt/n;
 for(let k=0;k<n&&!gone;k++){const px=s.x,pz=s.z,py=s.y;if(s.trav>=s.rng)s.vy-=s.g*q;if(s.trav>=s.rng&&s.rng>5){s.vx*=1-3*q;s.vz*=1-3*q}s.x+=s.vx*q;s.y+=s.vy*q;s.z+=s.vz*q;s.trav+=Math.hypot(s.vx,s.vz)*q;s.age+=q;const h=H(s.x,s.z);
  if(s.bomb&&s.rest){s.fuse-=q;if(s.fuse<=0){boom(s.x,s.y,s.z,3.1,3.1,170,s.by);gone=true}s.vx*=1-5*q;s.vz*=1-5*q}
  if(s.y<=h){if(py>=h-.35||h-py<.35){s.y=h;if(s.bomb){if(!s.rest){s.rest=true;s.fuse=.75}s.vy=s.vy<-3?-s.vy*.3:0}else{if(s.rd)boom(s.x,h,s.z,s.r,s.rd,s.dmg,s.by);else{splat(s.x,h,s.z,s.r,s.t,s.by);burst(s.x,h+.05,s.z,2,s.t,2.4,.08);if(rnd()<.3)sfx('splat',s)}gone=true}}
   else{const f=h<9?faceHit(px,pz,s.x,s.z,s.y):null;s.x=px;s.z=pz;if(s.bomb){s.vx*=-.35;s.vz*=-.35}else{if(f)wallSplat(f,px,s.y,pz,Math.min(1.5,s.r*.85),s.t);if(s.rd)boom(px,H(px,pz)<9?Math.max(H(px,pz),s.y-.6):0,pz,s.r*.8,s.rd,s.dmg,s.by);else burst(px,s.y,pz,3,s.t,2.4,.08);gone=true}}}
  if(!gone&&hitBal(s.x,s.y,s.z,s.sz,s.by))gone=true;
  if(!gone&&!s.bomb){s.drip+=Math.hypot(s.vx,s.vz)*q;if(s.drip>1.7&&s.y-h<3){s.drip=rnd(-.3,.3);blob(s.x,s.z,s.dr,h,s.t,s.by)}
   for(const v of ents)if(v.team!==s.t&&!v.dead&&Math.hypot(v.x-s.x,v.z-s.z)<.5+s.sz&&s.y>v.y-.15&&s.y<v.y+(v.slide?.65:1.35)){hurt(v,s.direct||s.dmg,s.by);if(s.rd)boom(s.x,H(s.x,s.z),s.z,s.r,s.rd,s.dmg*.5,s.by);else if(v.dead<=0)blob(s.x,s.z,s.r*.7,H(s.x,s.z),s.t,s.by);gone=true;break}}
  if(s.age>6)gone=true}
 if(gone){shots[i]=shots[shots.length-1];shots.pop()}}}

/* ===== うごき ===== */
const RING=[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];
function maxH(x,z,r){let m=H(x,z);for(const q of RING)m=Math.max(m,H(x+q[0]*r,z+q[1]*r));return m}
function move(e,dt){const I=e.in,t=tile(e.x,e.z);let mx=I.mx,mz=I.mz;const L=Math.hypot(mx,mz);if(L>1){mx/=L;mz/=L}
 const gh=H(e.x,e.z);e.on=e.ground?t:0;const mine=t===e.team+1&&e.ground,foe=t&&t!==e.team+1&&e.ground;
 const want=I.slide&&!e.spin;if(want&&!e.slide)sfx('slide',e);e.slide=want;e.hide=want&&(mine||e.climb);
 let sp=e.spin?6.4:e.slide?(mine?10.6:e.climb?7:3):(I.fire?(e.weapon===1?6.7:e.weapon===3?2.9:4.1):5.4);if(foe)sp*=e.slide?.5:.48;if(!e.ground&&e.slide)sp=Math.max(sp,7.5);
 const ac=e.ground?(e.slide&&mine?7:14):5;let bx=0,bz=0;if(e.ground)for(const f of belts)if(e.x>f.x0&&e.x<f.x1&&e.z>f.z0&&e.z<f.z1){bx=f.dx*3.2;bz=f.dz*3.2}
 if(e.fly>0){e.fly-=dt;e.vx=e.fx;e.vz=e.fz}else{e.vx+=(mx*sp+bx-e.vx)*Math.min(1,ac*dt);e.vz+=(mz*sp+bz-e.vz)*Math.min(1,ac*dt)}
 if(e.ground)for(const p of pads)if(Math.hypot(e.x-p.x,e.z-p.z)<.85&&Math.abs(e.y-H(p.x,p.z))<.5){const ht=H(p.tx,p.tz),up=Math.max(ht,e.y)+2.6;e.vy=Math.sqrt(42*(up-e.y));const t=e.vy/21+Math.sqrt(2*(up-ht)/21);e.fx=e.vx=(p.tx-e.x)/t;e.fz=e.vz=(p.tz-e.z)/t;e.fly=t;e.ground=false;e.ai.path=null;sfx('jump',e);sfx('ready',e);burst(e.x,e.y+.1,e.z,10,e.team,4)}
 if(I.jump&&e.ground){e.vy=e.slide&&mine?8.4:7.4;e.ground=false;sfx('jump',e)}
 e.vy-=21*dt;e.climb=false;const RD=.4,stp_=.42;
 for(const ax of['x','z']){const d=(ax==='x'?e.vx:e.vz)*dt;if(!d)continue;const nx=e.x+(ax==='x'?d:0),nz=e.z+(ax==='z'?d:0);if(maxH(nx,nz,RD)<=e.y+stp_)e[ax]+=d;else{
   if(e.slide){const s=Math.sign(d),tx=e.x+(ax==='x'?s*.62:0),tz=e.z+(ax==='z'?s*.62:0),hh=H(tx,tz);if(hh<9&&hh>e.y){const f=faceHit(e.x,e.z,tx,tz,e.y);if(f&&(wallTeam(f,tx,e.y+.25,tz)===e.team+1||hh-e.y<.5)){e.climb=true;e.vy=Math.max(e.vy,hh-e.y<.5?5.5:6.2)}}}
   if(ax==='x')e.vx*=.2;else e.vz*=.2}}
 e.y+=e.vy*dt;let g=H(e.x,e.z);for(const q of RING){const h=H(e.x+q[0]*.24,e.z+q[1]*.24);if(h<=e.y+.45&&h>g)g=h}
 const was=e.ground;if(g<9&&e.y<=g+(was&&e.vy<=0?.28:0)&&e.vy<=0){e.y+=(g-e.y)*(e.y<g?.55:1);if(Math.abs(g-e.y)<.02)e.y=g;e.vy=0;e.ground=true;e.fly=0}else e.ground=false;
 if(e.y<-1.1){e.y=-1.1;burst(e.x,-.9,e.z,22,e.team,6,.16);sfx('die',e);kill(e,e);return}
 // 仲間どうしは少し押し合う
 for(const v of ents)if(v!==e&&!v.dead&&Math.abs(v.y-e.y)<1){const dx=e.x-v.x,dz=e.z-v.z,d=Math.hypot(dx,dz);if(d<.8&&d>.001){const k=(.8-d)*.25/d,x=e.x+dx*k,z=e.z+dz*k;if(maxH(x,z,RD)<=e.y+stp_){e.x=x;e.z=z}}}
 // 体力・インク
 e.hurt+=dt;e.safe=Math.max(0,e.safe-dt);if(foe&&!e.safe&&e.hp>45){e.hp-=11*dt;e.hurt=Math.min(e.hurt,.8)}else if(e.hurt>1.1)e.hp=Math.min(100,e.hp+(e.hide?75:22)*dt);
 if(!(e.nore>0))e.ink=Math.min(100,e.ink+(e.hide?48:11)*dt);
 const v=Math.hypot(e.vx,e.vz);e.walk+=v*dt;if(e.hide&&v>3&&rnd()<dt*22)burst(e.x,e.y+.05,e.z,2,e.team,2.2,.1)}
function respawn(e){e.dead=0;e.x=e.sx;e.z=e.sz;e.y=spawnY+1.5;e.vx=e.vy=e.vz=0;e.hp=e.ink=100;e.safe=2.2;e.yaw=e.team?Math.PI:0;e.pitch=0;e.chg=0;e.pf=false;e.ai.path=null;e.ai.foe=null;e.ai.res=false;e.g.visible=e.sh.visible=true;if(e===me&&e.human){camYaw=e.yaw;camPitch=-.12}splat(e.x,spawnY,e.z,1.3,e.team)}

/* ===== Bot ===== */
let padT;function mkNav(){const n=GW*GH;cell=new Float32Array(n);prev=new Int32Array(n);que=new Int32Array(n);padT=new Int32Array(n).fill(-1);rch=new Uint8Array(n);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=i+.5-HX,z=j+.5-HZ;let v=maxH(x,z,.38);if(H(x,z)<-1||lifts.some(l=>x>l.x0-.4&&x<l.x1+.4&&z>l.z0-.4&&z<l.z1+.4))v=99;cell[j*GW+i]=v}for(const p of pads)padT[cOf(p.x,p.z)]=cOf(p.tx,p.tz);path(cOf(0,HZ-2.6),-1);for(let i=0;i<n;i++)rch[i]=prev[i]>=0?1:0}
const cOf=(x,z)=>clamp((z+HZ)|0,0,GH-1)*GW+clamp((x+HX)|0,0,GW-1);
const canGo=(a,b)=>cell[b]<9&&cell[b]-cell[a]<.62;
function path(a,b){prev.fill(-1);prev[a]=a;let h=0,t=0;que[t++]=a;while(h<t){const c=que[h++];if(c===b)break;if(padT[c]>=0&&c!==a){const q=padT[c];if(prev[q]<0){prev[q]=c;que[t++]=q}continue}const x=c%GW,y=c/GW|0,s=(x*7+y*13+h)&3;for(let q=0;q<8;q++){const k=q<4?(q+s)&3:q,dx=[1,0,-1,0,1,-1,1,-1][k],dy=[0,1,0,-1,1,1,-1,-1][k],nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const n=ny*GW+nx;if(prev[n]>=0||!canGo(c,n))continue;if(q>3){const p=y*GW+nx,r=ny*GW+x;if(!canGo(c,p)||!canGo(c,r)||!canGo(p,n)||!canGo(r,n))continue}prev[n]=c;que[t++]=n}}if(b<0||prev[b]<0)return null;const o=[];for(let c=b;c!==a;c=prev[c])o.push(c);return o.reverse()}
function los(a,b){const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,n=Math.ceil(Math.hypot(dx,dz)/.4);for(let i=1;i<n;i++){const t=i/n;if(H(a.x+dx*t,a.z+dz*t)>a.y+.8+dy*t)return false}return true}
const mineFrac=(x,z,t)=>{let k=0;for(let i=0;i<9;i++)if(tile(x+(i%3-1)*1.3,z+((i/3|0)-1)*1.3)===t+1)k++;return k/9};
const RNG=[10.5,5,9.5,19];
function bot(e,dt){const A=e.ai,I=e.in;A.t-=dt;I.jump=false;
 if(A.t<=0){A.t=rnd(.16,.3);let bd=RNG[e.weapon]+4,f=null;for(const v of ents)if(v.team!==e.team&&!v.dead&&!v.safe){const d=Math.hypot(v.x-e.x,v.z-e.z);if(d<bd&&(!v.hide||d<3.5||v.hurt<.7)&&Math.abs(angd(e.yaw,Math.atan2(e.x-v.x,e.z-v.z)))<(d<5?3.2:1.5)&&los(e,v)){bd=d;f=v}}if(f&&f!==A.foe)A.rt=rnd(.18,.45)*[2.1,1,.5][botLv];A.foe=f;A.ex=rnd(-1,1);A.ey=rnd(-1,1);if(rnd()<.25)A.str=-A.str;if(botLv===0&&rnd()<.12)A.foe=null;
  if(Math.hypot(e.x-A.sx,e.z-A.sz)<.25){A.st+=.25;if(A.st>1.1){A.path=null;A.st=0;I.jump=true}}else A.st=0;A.sx=e.x;A.sz=e.z;
  if(e.ink<14)A.res=true;if(e.ink>78)A.res=false;
  if(e.sp>=100&&(f&&bd<6||rnd()<.05))I.sp=true;if(f&&e.ink>70&&bd>4.5&&bd<11&&rnd()<.1)I.bomb=true}
 if(!A.path||A.pi>=A.path.length){let b=-9,g=0;for(let i=0;i<16;i++){const x=rnd(-HX+1,HX-1),z=rnd(-HZ+1,HZ-1),c=cOf(x,z);if(!rch[c])continue;const d=Math.hypot(x-e.x,z-e.z),s=A.res?mineFrac(x,z,e.team)*3-d*.16:(1-mineFrac(x,z,e.team))*2.4-Math.abs(d-9)*.075+rnd(.8)-(Math.abs(z)>HZ-8&&z*e.sz<0?.5:0);if(s>b){b=s;g=c}}A.path=path(cOf(e.x,e.z),g);A.pi=0;if(!A.path){A.path=null;I.mx=rnd(-1,1);I.mz=rnd(-1,1);if(rnd()<.1)I.jump=true;return}}
 const c=A.path[A.pi];let dx=0,dz=0;if(c!==undefined){dx=c%GW+.5-HX-e.x;dz=(c/GW|0)+.5-HZ-e.z;const d=Math.hypot(dx,dz);if(d<.65){A.pi++}dx/=d||1;dz/=d||1}
 let ty,tp,fire=false,sl=false;const f=A.foe&&!A.foe.dead?A.foe:null;
 if(f&&!A.res){A.rt-=dt;const d=Math.hypot(f.x-e.x,f.z-e.z)||1,ld=e.weapon===2?.5:e.weapon===0?d/34:0,ax=f.x+f.vx*ld*.8,az=f.z+f.vz*ld*.8,er=[.17,.085,.045][botLv];ty=Math.atan2(e.x-ax,e.z-az)+A.ex*er;tp=Math.atan2(f.y+.55-(e.y+.62),d)+A.ey*.04;if(e.weapon===2)tp+=clamp((d-9.5)*.05,-.45,.4);const nx=(f.x-e.x)/d,nz=(f.z-e.z)/d,R=RNG[e.weapon],k=e.weapon===1?1:d>R*.8?.8:d<R*.45?-.6:0;dx=nx*k-nz*A.str*(e.weapon===1?.2:.8);dz=nz*k+nx*A.str*(e.weapon===1?.2:.8);const al=Math.abs(angd(e.yaw,ty))<.2;
  if(A.rt<0){if(e.weapon===3)fire=!(e.chg>.98&&al)&&!(e.chg>.45&&d<8&&al);else if(e.weapon===1)fire=d<5?(time%.75<.55):false;else fire=al&&d<R+1}
  if(e.weapon===1&&d>5&&mineFrac(e.x+dx*1.5,e.z+dz*1.5,e.team)>.6)sl=true;if(rnd()<dt*.35)I.jump=true}
 else{ty=Math.atan2(-dx,-dz);A.sw+=dt*3.2;const ah=mineFrac(e.x+dx*3.5,e.z+dz*3.5,e.team);
  if(e.weapon===1){tp=0;fire=!A.res&&ah<.75}else if(e.weapon===3){ty+=Math.sin(A.sw*.5)*.5;tp=-.09;fire=!A.res&&e.chg<.62&&ah<.95}else{ty+=Math.sin(A.sw)*.55;tp=e.weapon===2?-.15+Math.sin(A.sw*.7)*.2:-.16+Math.sin(A.sw*1.7)*.1;fire=!A.res&&(ah<.85||Math.sin(A.sw*.37)>.3)}
  sl=A.res?tile(e.x,e.z)===e.team+1:(!fire||ah>.9)&&ah>.88&&tile(e.x,e.z)===e.team+1;if(sl)fire=false;if(A.res&&e.ink<70&&sl&&mineFrac(e.x,e.z,e.team)>.9&&e.hide){dx*=.3;dz*=.3}}
 const dy=angd(e.yaw,ty),mxr=(f?5.2:7)*dt;e.yaw+=clamp(dy,-mxr,mxr);e.pitch+=clamp(tp-e.pitch,-4*dt,4*dt);if(pits.length&&e.ground&&(H(e.x+dx*1.05,e.z+dz*1.05)<-1||H(e.x+e.vx*.16,e.z+e.vz*.16)<-1)){if(f){A.str=-A.str;dx=-dx*.6;dz=-dz*.6}else if(c!==undefined){dx=c%GW+.5-HX-e.x;dz=(c/GW|0)+.5-HZ-e.z;const d=Math.hypot(dx,dz)||1;dx*=.45/d;dz*=.45/d}sl=false;I.jump=false}I.mx=dx;I.mz=dz;I.fire=fire;I.slide=sl}

/* ===== 設定 ===== */
const ACT=[['up','前へ'],['down','後ろへ'],['left','左へ'],['right','右へ'],['fire','塗る'],['slide','すべる'],['jump','ジャンプ'],['bomb','ボム'],['sp','大わざ'],['menu','メニュー']];
const KDEF={up:['KeyW',''],down:['KeyS',''],left:['KeyA',''],right:['KeyD',''],fire:['Mouse0','KeyF'],slide:['ShiftLeft','Mouse2'],jump:['Space',''],bomb:['KeyE',''],sp:['KeyQ',''],menu:['KeyP','']};
const PDEF={up:-1,down:-1,left:-1,right:-1,fire:7,slide:6,jump:0,bomb:5,sp:3,menu:9};
const cp1=o=>JSON.parse(JSON.stringify(o));
const SET=(()=>{const d={k:cp1(KDEF),p:{...PDEF},st:100,sm:100,sp:100,inv:false,vol:60,mus:60,ori:'auto',btn:100,keep:50,lv:1,tm:120,net:'L',sv:100,sf:100,as:60,fov:100,cd:100,op:100,hand:'r',stg:-1,pa:3,pb:4,gm:'n',q:'auto',mp:true,mode:'coop',w:0};try{return fixSet(JSON.parse(store.get('set','{}')),d)}catch(e){return d}})();
function fixSet(s,d){const o=cp1(d);if(!s||typeof s!=='object')return o;const n=(k,a,b)=>{if(typeof s[k]==='number'&&isFinite(s[k]))o[k]=clamp(s[k],a,b)};n('st',30,250);n('sm',20,250);n('sp',30,250);n('vol',0,100);n('mus',0,100);n('btn',75,140);n('sv',30,150);n('sf',40,150);n('as',0,100);n('fov',80,125);n('cd',70,160);n('op',25,100);if(s.ast===false&&s.as===undefined)o.as=0;if(s.hand==='l')o.hand='l';if(['low','high'].includes(s.q))o.q=s.q;n('lv',0,2);n('stg',-1,STG.length-1);n('pa',0,3);n('pb',0,4);if(s.gm==='p')o.gm='p';n('w',0,3);if([10,30,50,100,300].includes(s.keep))o.keep=s.keep;if(s.tm===0)o.tm=0;else if(Number.isFinite(s.tm))o.tm=clamp(Math.round(s.tm/30)*30,30,900);for(const k of['inv','mp'])if(typeof s[k]==='boolean')o[k]=s[k];if(['auto','port','land'].includes(s.ori))o.ori=s.ori;if(s.net==='N')o.net='N';if(s.mode==='vs')o.mode='vs';
 for(const [a] of ACT){const k=s.k&&s.k[a];if(Array.isArray(k))o.k[a]=[0,1].map(i=>typeof k[i]==='string'&&/^[A-Za-z0-9]{0,20}$/.test(k[i])?k[i]:'');const p=s.p&&s.p[a];if(Number.isInteger(p)&&p>=-1&&p<32)o.p[a]=p}return o}
const saveSet=()=>store.set('set',JSON.stringify(SET));
selW=SET.w;
const KN={Space:'スペース',ShiftLeft:'左Shift',ShiftRight:'右Shift',ControlLeft:'左Ctrl',ControlRight:'右Ctrl',AltLeft:'左Alt',AltRight:'右Alt',Tab:'Tab',Enter:'Enter',Backspace:'BackSpace',CapsLock:'CapsLock',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Mouse0:'左クリック',Mouse1:'ホイール押し',Mouse2:'右クリック',Mouse3:'サイド（戻る）',Mouse4:'サイド（進む）',Comma:'、',Period:'。',Slash:'／',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Minus:'-',Equal:'='};
const keyName=c=>!c?'なし':KN[c]||c.replace(/^Key|^Digit/,'').replace(/^Numpad/,'テンキー').replace(/^Mouse/,'マウス');
const PN=['A / ×','B / ○','X / □','Y / △','LB / L1','RB / R1','LT / L2','RT / R2','表示 / 共有','メニュー','左スティック押し','右スティック押し','十字 上','十字 下','十字 左','十字 右','ホーム'],padName=i=>i<0?'なし':PN[i]||'ボタン'+i;
/* ===== 画面の向き ===== */
const app=$('app'),COARSE=matchMedia('(pointer:coarse)').matches;let AW=innerWidth,AH=innerHeight,rot=false,uiMode='';
function layout(){const W=innerWidth,Hh=innerHeight,f=document.activeElement;if(!(f&&/INPUT|TEXTAREA/.test(f.tagName)&&f.type!=='range'&&COARSE)){const o=screen.orientation&&screen.orientation.type,l=o&&COARSE?o.startsWith('landscape'):W>Hh;rot=COARSE&&(SET.ori==='land'&&!l||SET.ori==='port'&&l)}AW=rot?Hh:W;AH=rot?W:Hh;app.classList.toggle('rot',rot);app.style.width=AW+'px';app.style.height=AH+'px';app.style.transform=rot?`translateX(${W}px) rotate(90deg)`:'';R.setSize(AW,AH,false);cam.aspect=AW/AH;cam.updateProjectionMatrix();app.style.setProperty('--bs',SET.btn/100)}
const px=e=>rot?e.clientY:e.clientX,py=e=>rot?innerWidth-e.clientX:e.clientY;
addEventListener('resize',layout);if(screen.orientation&&screen.orientation.addEventListener)screen.orientation.addEventListener('change',()=>setTimeout(layout,60));
function setMode(m){if(uiMode===m)return;uiMode=m;document.body.classList.toggle('pc',m!=='touch');how()}
function how(){$('pause').dataset.k=uiMode==='pc'?'Esc':'';$('how').textContent=uiMode==='touch'?'左で移動、右をなぞって視点。「塗る」は押したまま動かすと狙えます。自分の色の上で「すべる」と、速く動けてインクが回復。塗った壁も登れます。':uiMode==='pad'?'左スティックで移動、右スティックで視点。'+['fire','slide','jump','bomb','sp'].map(a=>ACT.find(q=>q[0]===a)[1]+'：'+padName(SET.p[a])).join('、')+'。':'マウスで視点。'+['fire','slide','jump','bomb','sp'].map(a=>ACT.find(q=>q[0]===a)[1]+'：'+keyName(SET.k[a][0]||SET.k[a][1])).join('、')+'。自分の色の上ですべると、速く動けてインクも回復します。';$('bp').dataset.k=uiMode==='touch'?'':uiMode==='pad'?padName(SET.p.sp):keyName(SET.k.sp[0]||SET.k.sp[1])}
/* ===== 操作 ===== */
let camYaw=0,camPitch=-.12,aimPt=null,lis=null;const dn=new Set,tc={mx:0,my:0,fire:false,slide:false},pad={x:0,y:0,lx:0,ly:0,b:[],on:false};
const active=()=>playing&&!paused&&$('pz').hidden&&$('set').hidden;
const held=a=>SET.k[a].some(c=>c&&dn.has(c))||SET.p[a]>=0&&!!pad.b[SET.p[a]]||!!tc[a];
function press(a){if(!playing)return;if(a==='menu')return setPause($('pz').hidden);if(!active())return;if(a==='jump')me.in.jump=true;if(a==='bomb')me.in.bomb=true;if(a==='sp')me.in.sp=true}
function assign(kind,v){const {a,i}=lis,o=[];for(const [b] of ACT){if(kind==='k')SET.k[b]=SET.k[b].map((c,j)=>c===v&&!(b===a&&j===i)?(o.push(b),''):c);else if(SET.p[b]===v&&b!==a){SET.p[b]=-1;o.push(b)}}if(kind==='k')SET.k[a][i]=v;else SET.p[a]=v;lis=null;saveSet();keyTable();how();if(o.length)toast('「'+ACT.find(q=>q[0]===o[0])[1]+'」の割り当てを外しました')}
function codeDown(c){dn.add(c);for(const [a] of ACT)if(SET.k[a].includes(c))press(a)}
addEventListener('keydown',e=>{if(lis){e.preventDefault();if(e.code==='Escape'){lis=null;keyTable()}else if(lis.kind==='k'&&e.code)assign('k',e.code);return}if(!playing)return;if(e.code==='Escape'){if(!e.repeat)setPause($('pz').hidden);return}if(!active())return;if(/^(Space|Tab|Arrow|Alt|Slash|Quote|Backspace|F\d)/.test(e.code)||e.ctrlKey&&e.code!=='KeyR')e.preventDefault();setMode('pc');if(!e.repeat)codeDown(e.code)});
addEventListener('keyup',e=>dn.delete(e.code));const drop=()=>{dn.clear();tc.fire=tc.slide=false};addEventListener('blur',drop);
const gl=$('gl');
addEventListener('mousedown',e=>{const c='Mouse'+e.button;if(lis&&lis.kind==='k'){e.preventDefault();e.stopPropagation();lis.eat=true;const q=lis;setTimeout(()=>{if(lis===q)assign('k',c)},0);return}if(!active()||e.target!==gl)return;if(e.button>0)e.preventDefault();setMode('pc');if(document.pointerLockElement!==gl)lockMouse();codeDown(c)},true);
addEventListener('mouseup',e=>{dn.delete('Mouse'+e.button);if(e.button>2&&(playing||!$('set').hidden))e.preventDefault()});for(const t of['auxclick','contextmenu'])addEventListener(t,e=>{if(t==='contextmenu'&&/INPUT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range')return;e.preventDefault()});
function lockMouse(){if(uiMode!=='pc')return;try{const p=gl.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(e){}}
let hadLock=false;const unlock=()=>{if(document.pointerLockElement){hadLock=false;document.exitPointerLock()}};
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===gl)hadLock=true;else if(hadLock){hadLock=false;if(active()&&phase!=='end')setPause(true)}});
function look(dx,dy,k){if(held('fire'))k*=SET.sf/100;camYaw-=dx*k;camPitch=clamp(camPitch-dy*k*SET.sv/100*(SET.inv?-1:1),-1.05,.75)}
addEventListener('mousemove',e=>{if(uiMode==='pc'&&active())look(e.movementX||0,e.movementY||0,.0024*SET.sm/100)});
const st=$('stick'),kn=st.firstElementChild;let sid=null,sx0=0,sy0=0;const lk={};
function td(e,btn){if(!active()||e.pointerType==='mouse')return;audio();if(btn)btn==='fire'||btn==='slide'?tc[btn]=true:press(btn);lk[e.pointerId]={x:px(e),y:py(e),btn}}
addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')setMode('touch')},true);
gl.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||!active())return;audio();const x=px(e),y=py(e);if((SET.hand==='l'?x>AW*.55:x<AW*.45)&&sid===null){sid=e.pointerId;sx0=x;sy0=y;st.style.cssText=`left:${x-60}px;right:auto;top:${y-60}px;bottom:auto;opacity:1;transform-origin:50% 50%`}else td(e,null)});
for(const [id,b] of[['bf','fire'],['bs','slide'],['bj','jump'],['bb','bomb'],['bp','sp']])$(id).addEventListener('pointerdown',e=>{e.preventDefault();try{$(id).releasePointerCapture(e.pointerId)}catch(_){}$(id).classList.add('on');td(e,b)});
addEventListener('pointermove',e=>{const X=px(e),Y=py(e);if(e.pointerId===sid){let dx=X-sx0,dy=Y-sy0;const L=Math.hypot(dx,dy),m=52*SET.btn/100;if(L>m){dx*=m/L;dy*=m/L}const z=SET.btn/100;kn.style.transform=`translate(${dx/z}px,${dy/z}px)`;const q=Math.hypot(dx,dy)/m;tc.mx=q<.14?0:dx/m;tc.my=q<.14?0:dy/m}else if(lk[e.pointerId]){const l=lk[e.pointerId];if(active())look(X-l.x,Y-l.y,.0062*SET.st/100);l.x=X;l.y=Y}});
function tu(e){if(e.pointerId===sid){sid=null;tc.mx=tc.my=0;kn.style.transform='';st.style.cssText=''}const l=lk[e.pointerId];if(l){if(l.btn==='fire'||l.btn==='slide')tc[l.btn]=false;delete lk[e.pointerId]}for(const [id,b] of[['bf','fire'],['bs','slide'],['bj',''],['bb',''],['bp','']])if(!b||!tc[b])$(id).classList.remove('on')}
addEventListener('pointerup',tu);addEventListener('pointercancel',tu);
for(const ev of['touchstart','touchmove','gesturestart','dblclick'])document.addEventListener(ev,e=>{if((active()||e.target===$('pause'))&&e.cancelable)e.preventDefault()},{passive:false});
/* コントローラー：試合中は操作、それ以外は画面のボタン選び */
const dz=v=>Math.abs(v)<.16?0:(v-Math.sign(v)*.16)/.84;let navT=0;
const vis=()=>[...document.querySelectorAll('.screen')].filter(s=>!s.hidden).pop();
function nav(d){const s=vis();if(!s)return;const l=[...s.querySelectorAll('button,input,select,summary,textarea')].filter(b=>!b.disabled&&b.offsetParent);if(!l.length)return;let i=l.indexOf(document.activeElement);const f=l[i];if(f&&Math.abs(d)===2){if(f.type==='range'){f.value=+f.value+Math.sign(d)*(f.max-f.min)/20;f.dispatchEvent(new Event('input'));return}d=Math.sign(d)}i=i<0?0:(i+Math.sign(d)+l.length)%l.length;l[i].focus();l[i].scrollIntoView({block:'nearest'})}
function padTick(dt){let g=null;try{for(const q of navigator.getGamepads?navigator.getGamepads():[])if(q&&q.connected){g=q;break}}catch(e){}if(!g){pad.x=pad.y=0;pad.b=[];return}
 const b=g.buttons.map(q=>q.pressed||q.value>.35),o=pad.b,ax=g.axes;pad.b=b;pad.x=dz(ax[0]||0);pad.y=dz(ax[1]||0);const lx=dz(ax[2]||0),ly=dz(ax[3]||0),edge=i=>b[i]&&!o[i];if(b.some((v,i)=>v&&!o[i])||Math.hypot(pad.x,pad.y,lx,ly)>.3){setMode('pad')}
 if(lis){if(lis.kind==='p')for(let i=0;i<b.length;i++)if(edge(i)){assign('p',i);pad.b=b;return}return}
 if(active()){const k=dt*3.1*SET.sp/100;look(lx*Math.abs(lx)*k,ly*Math.abs(ly)*k*.7,1);for(const [a] of ACT)if(SET.p[a]>=0&&edge(SET.p[a]))press(a);return}
 if(playing&&edge(SET.p.menu))return press('menu');navT-=dt;const v=b[12]||pad.y<-.6?-1:b[13]||pad.y>.6?1:b[14]||pad.x<-.6?-2:b[15]||pad.x>.6?2:0;if(!v)navT=0;else if(navT<=0){nav(v);navT=.2}if(edge(0)){const f=document.activeElement;if(f&&f!==document.body&&f.click){audio();f.click()}else nav(1)}if(edge(1)){const s=vis(),q=s&&s.querySelector('[data-go],#sback,#jq,#hq,#lback,#resume');if(q)q.click()}}
function human(e,dt){const I=e.in,x=clamp((held('right')?1:0)-(held('left')?1:0)+tc.mx+pad.x,-1,1),y=clamp((held('down')?1:0)-(held('up')?1:0)+tc.my+pad.y,-1,1),ok=active();
 I.mx=ok?Math.cos(camYaw)*x+Math.sin(camYaw)*y:0;I.mz=ok?-Math.sin(camYaw)*x+Math.cos(camYaw)*y:0;I.fire=ok&&held('fire');I.slide=ok&&held('slide');
 if(I.slide&&Math.hypot(x,y)>.2&&!I.fire)e.yaw+=angd(e.yaw,Math.atan2(-I.mx,-I.mz))*Math.min(1,12*dt);else e.yaw=camYaw;e.pitch=camPitch;
 if(SET.as>0&&uiMode!=='pc'&&I.fire){let b=.17,g=null;for(const v of ents)if(v.team!==e.team&&!v.dead&&!v.hide){const d=Math.hypot(v.x-e.x,v.z-e.z);if(d>RNG[e.weapon]+3)continue;const a=angd(camYaw,Math.atan2(e.x-v.x,e.z-v.z));if(Math.abs(a)<b&&los(e,v)){b=Math.abs(a);g=a}}if(g!==null)camYaw+=g*Math.min(1,3.2*SET.as/60*dt)}}

/* ===== 記録の保存 =====
   試合ごとに1件。ふたりの試合は、同じ番号の同じ内容を両方の端末に残す。
   通算成績は別に持つので、古い試合を消しても勝敗の数は減らない。 */
const jget=(k,d)=>{try{const v=JSON.parse(store.get(k,'null'));return v===null?d:v}catch(e){return d}};
const newPid=()=>{const a=new Uint8Array(9);crypto.getRandomValues(a);return[...a].map(v=>(v%36).toString(36)).join('')+Date.now().toString(36).slice(-4)};
let PID=store.get('pid','');if(!/^[a-z0-9]{8,20}$/.test(PID)){PID=newPid();store.set('pid',PID)}
let ALIAS=jget('alias',[]);if(!Array.isArray(ALIAS))ALIAS=[];const isMe=p=>p===PID||ALIAS.includes(p);
const txt=(s,n=8)=>String(s==null?'':s).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e<>]/g,'').slice(0,n);
const int=(v,a,b)=>Number.isFinite(v)?clamp(Math.round(v),a,b):a;
function normRec(r){if(!r||typeof r!=='object'||typeof r.id!=='string'||!/^[a-z0-9-]{6,40}$/.test(r.id)||!Array.isArray(r.p)||r.p.length!==8||!Array.isArray(r.c))return null;
 const p=r.p.map(q=>Array.isArray(q)?[txt(q[0]),q[1]?1:0,int(q[2],0,3),int(q[3],0,99999),int(q[4],0,999),int(q[5],0,999),/^[a-z0-9]{8,20}$/.test(q[6])?q[6]:'']:null);if(p.includes(null))return null;
 return{id:r.id,at:int(r.at,0,4e12),m:['solo','coop','vs'].includes(r.m)?r.m:'solo',T:int(r.T,1,36000),lv:int(r.lv,0,2),s:int(r.s,-1,STG.length-1),c:[0,1].map(i=>Math.round(clamp(+r.c[i]||0,0,100)*10)/10),p,g:typeof r.g==='string'&&/^[A-Za-z0-9_-]{1152}$/.test(r.g)?r.g:''}}
let RECS=jget('rec',[]);RECS=(Array.isArray(RECS)?RECS:[]).map(normRec).filter(Boolean);let DEL=jget('del',[]);if(!Array.isArray(DEL))DEL=[];
const T0=()=>({w:0,l:0,d:0}),n3=t=>t.w+t.l+t.d,fixT=t=>({w:int(t&&t.w,0,1e6),l:int(t&&t.l,0,1e6),d:int(t&&t.d,0,1e6)});
function fixTot(t){const o={solo:fixT(t&&t.solo),u:{}};if(t&&t.u&&typeof t.u==='object')for(const k of Object.keys(t.u).slice(0,50))if(/^[a-z0-9]{8,20}$/.test(k))o.u[k]={n:txt(t.u[k].n)||'なかま',coop:fixT(t.u[k].coop),vs:fixT(t.u[k].vs)};return o}
let TOT=fixTot(jget('tot',null));
function saveRec(){let ok=true;const w=(k,v)=>{try{localStorage.setItem('paintbird-'+k,v)}catch(e){ok=false}};w('rec',JSON.stringify(RECS));w('del',JSON.stringify(DEL.slice(-500)));w('tot',JSON.stringify(TOT));return ok}
const outcome=(r,t)=>Math.abs(r.c[0]-r.c[1])<.05?'d':(r.c[0]>r.c[1])===(t===0)?'w':'l',mySeat=r=>r.p.find(q=>q[6]&&isMe(q[6])),mate=r=>r.p.find(q=>q[6]&&!isMe(q[6]));
function addRec(raw,live){const r=normRec(raw);if(!r||RECS.some(q=>q.id===r.id)||DEL.includes(r.id)||!mySeat(r))return false;RECS.push(r);RECS.sort((a,b)=>b.at-a.at);if(RECS.length>SET.keep)RECS.length=SET.keep;if(live){const o=outcome(r,mySeat(r)[1]);if(r.m==='solo')TOT.solo[o]++;else{const m=mate(r);if(m){const u=TOT.u[m[6]]=TOT.u[m[6]]||{n:m[0],coop:T0(),vs:T0()};u.n=m[0];u[r.m][o]++}}}
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});return saveRec()}
function packMap(){let s='';for(let j=0;j<72;j++)for(let i=0;i<48;i+=3){let v=0;for(let k=0;k<3;k++)v=v*4+own[((j+.5)/72*TH|0)*TW+((i+k+.5)/48*TW|0)];s+=B6[v]}return s}
function thumb(cv,g){cv.width=48;cv.height=72;const c=cv.getContext('2d'),im=c.createImageData(48,72);for(let n=0;n<1152;n++){const v=g?B6.indexOf(g[n]):0;for(let k=0;k<3;k++){const h=v>>(4-k*2)&3,p=(n*3+k)*4,q=h===1?[24,168,255]:h===2?[255,77,126]:[207,216,226];im.data[p]=q[0];im.data[p+1]=q[1];im.data[p+2]=q[2];im.data[p+3]=255}}c.putImageData(im,0,0)}
function makeRec(){return{id:NET.gm&&(NET.on||NET.solo)?'d'+NET.gm.id:'s'+Date.now().toString(36)+(Math.random()*1e6|0).toString(36),at:Date.now(),m:NET.on?(NET.mode==='vs'?'vs':'coop'):'solo',T:Math.round(matchT?matchT-Math.max(0,left):1e8-left)||1,lv:botLv,s:stg,c:cnt.map(v=>Math.round(v/PA*1000)/10),p:ents.map(e=>[e===me?NET.name||'あなた':e.name,e.team,e.weapon,Math.round(e.pt),e.k,e.d,e===me?PID:e.pid||'']),g:packMap()}}
/* ふたりの記録をそろえる：つながるたびに、持っている番号を見せ合い、足りない分を送る */
const shared=u=>RECS.filter(r=>r.p.some(q=>q[6]===u)&&mySeat(r));
function syncHello(){const u=LK.pid;if(!u)return;const t=TOT.u[u];LK.tx({k:'ids',i:[...shared(u).slice(0,300).map(r=>r.id),...DEL.slice(-200)],t:t?{coop:t.coop,vs:t.vs}:null})}
let gotN=0;function syncIds(m){const u=LK.pid;if(!u||!Array.isArray(m.i))return;const has=new Set(m.i.filter(x=>typeof x==='string')),l=shared(u).filter(r=>!has.has(r.id));l.forEach((r,i)=>setTimeout(()=>LK.tx({k:'rec',r}),i*70));if(m.t){const mine=TOT.u[u]=TOT.u[u]||{n:LK.name||'なかま',coop:T0(),vs:T0()},c=fixT(m.t.coop),v=fixT(m.t.vs);if(n3(c)>n3(mine.coop))mine.coop=c;if(n3(v)>n3(mine.vs))mine.vs={w:v.l,l:v.w,d:v.d};saveRec()}$('lsync').textContent='ふたりの記録をそろえました。'}
/* ===== 記録の画面 ===== */
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),tms=t=>t<60?t+'秒':Math.floor(t/60)+'分'+(t%60?t%60+'秒':''),RES={w:'勝ち',l:'負け',d:'引き分け'},MD={solo:'ひとり',coop:'協力',vs:'対戦'};let rf='all',openId='';
const ptable=r=>'<tr><th>なまえ</th><th>塗り</th><th>倒した</th><th>やられた</th></tr>'+[...r.p].sort((a,b)=>a[1]-b[1]||b[3]-a[3]).map(q=>`<tr class="${q[6]&&isMe(q[6])?'me':''}" style="--c:${CSS[q[1]]}"><td>${esc(q[0])}</td><td>${q[3]}</td><td>${q[4]}</td><td>${q[5]}</td></tr>`).join('');
function recUI(){const f=t=>`${t.w}勝 ${t.l}敗`+(t.d?` ${t.d}分`:'');let h=`<div>ひとり<b>${f(TOT.solo)}</b></div>`;for(const u of Object.values(TOT.u))h+=(n3(u.coop)?`<div>${esc(u.n)} と協力<b>${f(u.coop)}</b></div>`:'')+(n3(u.vs)?`<div>${esc(u.n)} と対戦<b>${f(u.vs)}</b></div>`:'');$('tot').innerHTML=h;segSet('rf',rf);
 const l=RECS.filter(r=>rf==='all'||(rf==='solo')===(r.m==='solo')),box=$('rl');box.textContent='';if(!l.length)box.innerHTML='<p>まだ記録がありません。試合が終わると、ここに残ります。</p>';
 for(const r of l.slice(0,openId?300:300)){const s=mySeat(r),m=mate(r),o=outcome(r,s[1]),d=new Date(r.at),e=document.createElement('div');e.className='rec';e.innerHTML=`<canvas aria-hidden="true"></canvas><div><b style="color:${o==='w'?'#0b6fb0':o==='l'?'#c22350':'inherit'}">${RES[o]}</b> ${MD[r.m]}${m?'・'+esc(m[0]):''}<small>${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}　${WP[s[2]].n}　塗り${s[3]}　${tms(r.T)}${r.s<0?'':'<br>'+STG[r.s].n}</small><div class="pb"><i style="width:${Math.max(20,r.c[0])}%">${r.c[0]}%</i><i style="width:${Math.max(20,r.c[1])}%">${r.c[1]}%</i></div></div><button class="sub">${openId===r.id?'とじる':'くわしく'}</button>`;thumb(e.firstChild,r.g);e.querySelector('button').onclick=()=>{openId=openId===r.id?'':r.id;recUI()};if(openId===r.id){const t=document.createElement('table');t.className='tt';t.innerHTML=ptable(r);const x=document.createElement('button');x.className='sub red';x.textContent='この記録を消す';x.style.gridColumn='1/-1';x.onclick=()=>{if(x.dataset.a){RECS=RECS.filter(q=>q.id!==r.id);DEL.push(r.id);saveRec();recUI()}else{x.dataset.a=1;x.textContent='本当に消しますか？もう一度押すと消えます'}};e.append(t,x)}box.append(e)}
 $('keep').value=SET.keep;$('kinfo').textContent=`いま${RECS.length}試合を保存しています。上限をこえると、古い試合から消えます。勝敗の合計は消えません。`}
/* ===== バックアップ ===== */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},ub64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function zip(s){const u=new TextEncoder().encode(s);try{if(window.CompressionStream)return'z'+b64(new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()))}catch(e){}return'r'+b64(u)}
async function unzip(s){s=s.replace(/\s+/g,'');const u=ub64(s.slice(1));if(s[0]==='r')return new TextDecoder().decode(u);if(s[0]!=='z')throw 0;const rd=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),o=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;n+=value.length;if(n>8e6)throw 0;o.push(value)}return new TextDecoder().decode(new Uint8Array(await new Blob(o).arrayBuffer()))}
const backup=()=>JSON.stringify({app:'paintbird',v:2,at:Date.now(),pid:PID,alias:ALIAS,name:store.get('name',''),set:SET,tot:TOT,rec:RECS,del:DEL.slice(-500)});let pend=null;
function readBackup(s){try{const b=JSON.parse(s);if(b.app!=='paintbird'||!/^[a-z0-9]{8,20}$/.test(b.pid))throw 0;pend={pid:b.pid,alias:(Array.isArray(b.alias)?b.alias:[]).filter(x=>/^[a-z0-9]{8,20}$/.test(x)).slice(0,20),name:txt(b.name),set:b.set,tot:fixTot(b.tot),rec:(Array.isArray(b.rec)?b.rec:[]).slice(0,1000).map(normRec).filter(Boolean),del:(Array.isArray(b.del)?b.del:[]).filter(x=>typeof x==='string').slice(-500)};$('bmsg').textContent=`${new Date(+b.at||0).toLocaleString('ja-JP')} のバックアップです（${pend.rec.length}試合）。どうしますか？「入れ替える」を選ぶと、この端末のいまの記録と設定は消えます。`;$('bask').hidden=false;$('bcode').hidden=true;$('bask').scrollIntoView({block:'center'})}catch(e){pend=null;toast('このデータは読み込めませんでした')}}
function applyBackup(rep){const b=pend;if(!b)return;if(rep){PID=b.pid;ALIAS=b.alias;RECS=[];DEL=b.del;TOT=b.tot;Object.assign(SET,fixSet(b.set,SET));saveSet();if(b.name)store.set('name',b.name);applySet()}else{for(const a of[b.pid,...b.alias])if(!isMe(a))ALIAS.push(a);DEL=[...new Set([...DEL,...b.del])];const mx=(x,y)=>n3(y)>n3(x)?y:x;TOT.solo=mx(TOT.solo,b.tot.solo);for(const k in b.tot.u){const u=b.tot.u[k],m=TOT.u[k];if(!m)TOT.u[k]=u;else{m.coop=mx(m.coop,u.coop);m.vs=mx(m.vs,u.vs)}}}
 const s=new Set(RECS.map(r=>r.id));for(const r of b.rec)if(!s.has(r.id)&&!DEL.includes(r.id))RECS.push(r);RECS=RECS.filter(mySeat).sort((x,y)=>y.at-x.at).slice(0,SET.keep);store.set('pid',PID);store.set('alias',JSON.stringify(ALIAS));const ok=saveRec();pend=null;$('bask').hidden=true;recUI();toast(ok?'読み込みました':'端末の空きが足りず、保存できませんでした')}
/* ===== 画面表示 ===== */
let bigT=0;function big(a,b='',t=1.2){$('big').textContent=a;if(b){const s=document.createElement('small');s.textContent=b;$('big').append(s)}bigT=t}
let toT=0;function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(toT);toT=setTimeout(()=>$('toast').hidden=true,2600)}
async function copy(s,ta){let ok=false;try{await navigator.clipboard.writeText(s);ok=true}catch(e){}if(!ok&&ta){ta.focus();ta.select();try{ok=document.execCommand('copy')}catch(e){}}toast(ok?'コピーしました':'コピーできませんでした。長押しで選んでコピーしてください');return ok}
const segSet=(id,v)=>{for(const b of $(id).children)b.setAttribute('aria-checked',b.dataset.v===String(v))},seg=(id,f)=>{$(id).onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)f(b.dataset.v)}};
for(const [id,t] of[['ta',0],['tb',1]])for(let i=0;i<4;i++)$(id).append(document.createElement('i'));
let hudT=0,lastSec=-1,wasFull=false;
function hud(dt){if(bigT>0&&(bigT-=dt)<=0)$('big').textContent='';hitFx-=dt;$('hitm').classList.toggle('on',hitFx>0);$('hurt').style.opacity=me.dead?0:clamp((100-me.hp)/95,0,.9);
 const tk=$('tank');tk.firstElementChild.style.height=me.ink+'%';tk.classList.toggle('low',me.ink<15);$('c2').setAttribute('stroke-dasharray',me.chg*113+' 200');
 hudT-=dt;if(hudT>0)return;hudT=.2;const s=Math.max(0,Math.ceil(left));$('time').textContent=matchT?(s/60|0)+':'+String(s%60).padStart(2,'0'):'∞';$('time').classList.toggle('hurry',s<=30);
 ['ta','tb'].forEach((id,t)=>ents.filter(e=>e.team===t).forEach((e,i)=>{$(id).children[i].className=(e.dead?'dead ':'')+(e.sp>=100?'sp ':'')+(e===me?'me':'')+(e.off?' off':'')}));
 $('bp').style.setProperty('--g',me.sp+'%');const full=me.sp>=100;$('bp').classList.toggle('full',full);if(full&&!wasFull)sfx('ready',me);wasFull=full;$('bp').textContent=full&&$('bp').dataset.k?'大わざ '+$('bp').dataset.k:'大わざ';drawMap($('map'),true)}


/* ===== カメラ ===== */
const cp=new V3(0,20,40),fw=new V3;
function camera(dt){const e=me;const asp=AW/AH;if(phase==='menu'){const a=time*.07;{const K=HZ/36;cam.position.set(Math.sin(a)*34*K,21*K,Math.cos(a)*40*K)}cam.lookAt(0,-1,0);cam.fov=asp<1?72:50;cam.updateProjectionMatrix();return}
 const d=dirOf(camYaw,camPitch);fw.set(...d);const back=(asp<1?4.9:4.4)*SET.cd/100,s=asp<1?.35:.75,py=e.y+(e.slide?1.25:1.55);let px=e.x+Math.cos(camYaw)*s,pz=e.z-Math.sin(camYaw)*s,k=0;if(H(px,pz)>py){px=e.x;pz=e.z}for(let t=.2;t<=back;t+=.15){const x=px-d[0]*t,y=py-d[1]*t,z=pz-d[2]*t,h=H(x,z);if((h<9?h:1.2)+.25>y)break;k=t}
 e.ck=lerp(e.ck||back,k,k<(e.ck||back)?1:Math.min(1,6*dt));cp.set(px-d[0]*e.ck,py-d[1]*e.ck+.12,pz-d[2]*e.ck);if(!e.sm)e.sm=cp.clone();e.sm.y=lerp(e.sm.y,cp.y,Math.min(1,18*dt));e.sm.x=cp.x;e.sm.z=cp.z;cam.position.copy(e.sm);if(shake>0){shake-=dt;cam.position.x+=rnd(-.1,.1);cam.position.y+=rnd(-.1,.1)}
 cam.lookAt(cam.position.x+d[0],cam.position.y+d[1],cam.position.z+d[2]);const fv=Math.min(105,(asp<1?80:66)*SET.fov/100)+(e.hide?5:0)-(e.chg*8);if(Math.abs(cam.fov-fv)>.1||cam.la!==asp){cam.la=asp;cam.fov=lerp(cam.fov,fv,Math.min(1,8*dt));cam.updateProjectionMatrix()}
 // 照準の先
 aimPt=aimPt||new V3;let hot=false,L=26;for(let t=e.ck+.4;t<30;t+=.25){const x=cam.position.x+d[0]*t,y=cam.position.y+d[1]*t,z=cam.position.z+d[2]*t,h=H(x,z);L=t;if(h>y)break;for(const v of ents)if(v.team!==e.team&&!v.dead&&!v.hide&&Math.hypot(v.x-x,v.z-z)<.6&&y>v.y-.1&&y<v.y+1.35)hot=true;if(hot)break}
 aimPt.set(cam.position.x+d[0]*L,cam.position.y+d[1]*L,cam.position.z+d[2]*L);const inr=Math.hypot(aimPt.x-e.x,aimPt.z-e.z)<RNG[e.weapon]+1.5;$('c1').setAttribute('stroke',hot&&inr?CSS[1-me.team]:hot?'#ffd23d':'#fff');$('c1').setAttribute('r',hot&&inr?9:12)}

/* ===== 見た目の更新 ===== */
const M=new T.Matrix4,Q0=new T.Quaternion;
function draw(dt){for(const e of ents){if(e.dead)continue;const g=e.g,v=Math.hypot(e.vx,e.vz);g.position.set(e.x,e.y,e.z);let yaw=e.yaw;if(e.spin)yaw=time*16;g.rotation.y=yaw;const w=Math.sin(e.walk*3.4),sl=e.slide?1:0;e.an=lerp(e.an||0,sl,Math.min(1,16*dt));const a=e.an,sw=e.swing=Math.max(0,(e.swing||0)-dt);e.kick=Math.max(0,(e.kick||0)-dt*.7);
  e.b.position.y=lerp(.58+Math.abs(w)*.06*Math.min(1,v/3),e.hide?.03:.27,a);e.b.rotation.x=lerp(-v*.012,-.95,a);e.b.rotation.z=w*.06*(1-a);const sq=1-(e.flash>0?.12:0);e.flash-=dt;e.b.scale.set(1/Math.sqrt(sq),sq,1/Math.sqrt(sq));
  e.gun.visible=a<.5&&!e.spin;e.gun.position.z=-.34+e.kick;e.gun.rotation.set(e.weapon===1?(sw>0?Math.sin((1-sw/.3)*3.1)*1.5:e.roll?-.12:.5):e.pitch*.8,0,0);if(e.weapon===1)e.gun.position.set(e.roll||sw>0?.1:.4,.02,-.36);
  e.w[0].rotation.z=e.spin?-.2+Math.sin(time*30)*.2:lerp(-w*.25,-1.1,a)-(e.ground?0:.7);e.w[1].rotation.z=-e.w[0].rotation.z;e.w.forEach(q=>q.scale.setScalar(e.spin?2.6:1));
  e.f[0].position.z=w*.17;e.f[1].position.z=-w*.17;e.f[0].position.y=.06+Math.max(0,w)*.08;e.f[1].position.y=.06+Math.max(0,-w)*.08;e.f[0].visible=e.f[1].visible=a<.4;
  e.bub.visible=e.safe>0;const h=H(e.x,e.z);e.sh.position.set(e.x,(h<9?h:e.y)+.03,e.z);e.sh.material.opacity=clamp(1-(e.y-h)*.3,0,1)*(e.hide?.25:1);if(e.tag)e.tag.visible=phase==='play'&&(e.team===me.team||!e.hide&&Math.hypot(e.x-me.x,e.z-me.z)<16);
  e.g.visible=!(e.hide&&e.team!==me.team&&v<2.5&&phase!=='menu');if(e===me&&e.human&&phase!=='menu')g.visible=e.ck>1.1}
 const n=[0,0];for(const s of shots){const i=n[s.t]++;if(i>=MAXP)continue;const q=s.sz*(s.bomb&&s.rest?1+.35*Math.abs(Math.sin(time*22)):1),st=s.bomb||s.rd?1:1.7;Q0.setFromUnitVectors(new V3(0,0,1),new V3(s.vx,s.vy,s.vz||.001).normalize());M.compose(new V3(s.x,s.y+(s.bomb?s.sz:0),s.z),Q0,new V3(q,q,q*st));pI[s.t].setMatrixAt(i,M)}
 for(const t of[0,1]){pI[t].count=Math.min(MAXP,n[t]);pI[t].instanceMatrix.needsUpdate=true}n[0]=n[1]=0;
 for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.vy-=17*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.l-=dt;if(d.l<=0){drops[i]=drops[drops.length-1];drops.pop();continue}const q=d.r*Math.min(1,d.l*4);M.makeScale(q,q,q).setPosition(d.x,d.y,d.z);qI[d.t].setMatrixAt(n[d.t]++,M)}
 for(const t of[0,1]){qI[t].count=n[t];qI[t].instanceMatrix.needsUpdate=true}
 for(const A of[beams,rings])for(let i=A.length-1;i>=0;i--){const b=A[i];b.l-=dt;if(b.l<=0){sc.remove(b.m);b.m.material.dispose();A.splice(i,1);continue}if(b.w){const k=b.w*b.l/.22;b.m.scale.x=b.m.scale.y=k}else{b.m.scale.setScalar(b.r*(1-b.l/.35*.8))}b.m.material.opacity=Math.min(1,b.l*5)}
 gimDraw(dt);if(paintDirty&&(fr&1)){paintTex.needsUpdate=true;paintDirty=false}let k=0;for(const f of faces)if(f.dirty&&k<6){f.tex.needsUpdate=true;f.dirty=false;k++}}
function drawMap(cv,dots){const g=cv.getContext('2d'),w=cv.width,h=cv.height,im=g.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=((j+.5)/h*TH|0)*TW+((i+.5)/w*TW|0),o=own[k],p=(j*w+i)*4,s=base[k]/245;if(o){const c=o===1?[24,168,255]:[255,77,126];im.data[p]=c[0]*s;im.data[p+1]=c[1]*s;im.data[p+2]=c[2]*s}else if(!base[k]){im.data[p]=60;im.data[p+1]=160;im.data[p+2]=220}else{im.data[p]=im.data[p+1]=base[k]-12;im.data[p+2]=base[k]-4}im.data[p+3]=255}g.putImageData(im,0,0);
 if(dots){const u=w/120;g.fillStyle='#ff7a1a';for(const p of pads){g.beginPath();g.arc((p.x/HX+1)*w/2,(p.z/HZ+1)*h/2,3.2*u,0,7);g.fill()}g.strokeStyle='#7a5cff';g.lineWidth=2*u;for(const l of lifts)g.strokeRect((l.x0/HX+1)*w/2,(l.z0/HZ+1)*h/2,(l.x1-l.x0)/HX*w/2,(l.z1-l.z0)/HZ*h/2)}if(dots)for(const e of ents){if(e.dead||e.team!==me.team&&(e.hide||Math.hypot(e.x-me.x,e.z-me.z)>15))continue;g.save();g.translate((e.x/HX+1)*w/2,(e.z/HZ+1)*h/2);g.rotate(-e.yaw);g.fillStyle=e===me?'#ffd23d':'#fff';g.strokeStyle=e.team?'#a81c48':'#0d2b52';g.lineWidth=2;g.beginPath();g.moveTo(0,-7);g.lineTo(5,5);g.lineTo(-5,5);g.closePath();g.stroke();g.fill();g.restore()}}

/* ===== 2台を直接つなぐ =====
   ふだんは無料の中継サービス（PeerJS）で相手を見つけ、そのあとは2台が直接やりとりする。
   見つけられないときは、コードを2回やりとりしてつなぐ（中継サービスを使わない）。 */
const SID=newPid().slice(0,12),VER=4,PRE='paintbird-v2-',STUN={iceServers:[{urls:'stun:stun.l.google.com:19302'}]};
const LK={role:'',code:'',pj:null,c:null,rtc:null,pid:'',name:'',osid:'',up:false,want:false,say:()=>{},t0:0,goneT:0,
 tx(o){const c=LK.c;if(!c)return false;try{if(c.dc){if(c.dc.readyState!=='open')return false;c.dc.send(JSON.stringify(o))}else{if(!c.pc.open)return false;c.pc.send(o)}return true}catch(e){return false}},
 lag(){const c=LK.c,d=c&&(c.dc||c.pc.dataChannel);return d?d.bufferedAmount:0}};
const RP=new Map(),RL=[];let mineP={},rn=0,dirtyP=false,rsnap=[],lastN=0;const mkP=(peer,presence)=>({peer,presence,kind:'viewer',sameTab:peer===SID});
const rtell=()=>{rsnap=[...RP.values()];for(const f of RL)f({peers:rsnap})};
const ROOM={presence:async p=>{const m={...mineP};for(const k in p)if(p[k]===null)delete m[k];else m[k]=p[k];mineP=m;RP.set(SID,mkP(SID,m));dirtyP=true},peers:()=>rsnap};
RP.set(SID,mkP(SID,{}));RL.push(c=>netPeers(c));
let beat=0;setInterval(()=>{if(!LK.up)return;if(++beat>60){beat=0;dirtyP=true}if(dirtyP&&LK.lag()<24000){dirtyP=false;LK.tx({k:'p',n:++rn,p:mineP})}},33);
function attach(c){const old=LK.c;LK.c=c;if(old&&old!==c)try{(old.dc||old.pc).close()}catch(e){}lastN=0;LK.tx({k:'h',v:VER,s:SID,u:PID,n:NET.name})}
function onMsg(c,m){if(typeof m==='string'){if(m.length>60000)return;try{m=JSON.parse(m)}catch(e){return}}if(!m||typeof m!=='object')return;
 if(m.k==='h'){if(m.v!==VER){LK.say('ゲームの版がちがいます。二人ともページを開き直してください。');return}if(!/^[a-z0-9]{8,20}$/.test(m.s)||!/^[a-z0-9]{8,20}$/.test(m.u))return;
  if(LK.role==='host'&&LK.up&&LK.osid&&LK.osid!==m.s&&LK.c!==c){try{const f={k:'full'};c.dc?c.dc.send(JSON.stringify(f)):c.pc.send(f)}catch(e){}return}
  if(LK.c!==c)attach(c);if(LK.osid&&LK.osid!==m.s)RP.delete(LK.osid);LK.osid=m.s;LK.name=txt(m.n)||'なかま';if(m.u===PID&&LK.role==='join'){ALIAS.push(PID);PID=newPid();store.set('pid',PID);store.set('alias',JSON.stringify(ALIAS));LK.tx({k:'h',v:VER,s:SID,u:PID,n:NET.name})}LK.pid=m.u;const first=!LK.up;LK.up=true;LK.goneT=0;clearTimeout(LK.bt);dirtyP=true;if(!m.r)LK.tx({k:'h',v:VER,s:SID,u:PID,n:NET.name,r:1});if(first){if(!NET.lob)enterLobby();setTimeout(syncHello,500)}return}
 if(m.k==='full'){LK.want=false;LK.say('この部屋は満員です。');return}if(c!==LK.c||!LK.up)return;
 if(m.k==='p'){if(!(m.n>lastN)||!m.p||typeof m.p!=='object')return;lastN=m.n;RP.set(LK.osid,mkP(LK.osid,m.p));rtell()}
 else if(m.k==='ids')syncIds(m);else if(m.k==='rec'){if(m.r&&Array.isArray(m.r.p)&&m.r.p.some(q=>Array.isArray(q)&&q[6]===LK.pid)){const ok=addRec(m.r,!!m.live&&NET.gm&&m.r.id==='d'+NET.gm.id);if(ok&&m.live)$('rsv').textContent='この試合を、ふたりの端末に保存しました。'}}
 else if(m.k==='bye'){LK.up=false;LK.want=false;gone()}}
function gone(){if(LK.osid){RP.delete(LK.osid);LK.osid='';LK.up=false;rtell()}}
function lost(c){if(LK.c!==c)return;LK.c=null;LK.up=false;if(!LK.osid)return;if($('lob').hidden===false)$('ls').textContent='相手との接続が切れました。つなぎ直しています…';clearTimeout(LK.bt);LK.bt=setTimeout(()=>{if(!LK.up)gone()},playing?14000:60000);if(LK.role==='join'&&LK.want&&LK.pj)LK.redo=setTimeout(dial,1200)}
function wire(pc){const c={pc};pc.on('data',m=>onMsg(c,m));pc.on('open',()=>{if(LK.role==='join')attach(c);else pc.send({k:'h',v:VER,s:SID,u:PID,n:NET.name})});pc.on('close',()=>lost(c));pc.on('error',()=>lost(c));pc.on('iceStateChanged',s=>{if(s==='failed'){try{pc.close()}catch(e){}lost(c)}});return c}
const pjOpt=()=>{let o=jget('sig',null)||{};if(LK.code[0]==='L')o={...o,config:STUN};return{debug:0,...o}};
const AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',newCode=n=>{const a=new Uint8Array(6);crypto.getRandomValues(a);return n+[...a].map(v=>AB[v%32]).join('')},showCode=c=>c[0]+'-'+c.slice(1);
const roomURL=()=>location.protocol.startsWith('http')?location.origin+location.pathname+'#r='+LK.code:'';
function parseCode(s){s=String(s).trim();const m=s.match(/#r=([A-Za-z0-9-]+)/);if(m)s=m[1];s=s.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g,'');return/^[LN][A-HJ-NP-Z2-9]{6}$/.test(s)?s:''}
function hangup(){if(LK.c)LK.tx({k:'bye'});LK.want=false;clearTimeout(LK.redo);clearTimeout(LK.bt);clearTimeout(LK.rt);const c=LK.c,p=LK.pj,r=LK.rtc;LK.c=LK.pj=LK.rtc=null;LK.up=false;LK.role='';if(LK.osid){RP.delete(LK.osid);LK.osid=''}LK.pid='';setTimeout(()=>{try{c&&(c.dc||c.pc).close()}catch(e){}try{p&&p.destroy()}catch(e){}try{r&&r.close()}catch(e){}},150)}
function hostOpen(first){if(!window.Peer){LK.say('通信の部品を読み込めませんでした。下の「コードを2回やりとりする」を使ってください。');return}const p=LK.pj=new Peer(PRE+LK.code,pjOpt());p.on('open',()=>{if(!LK.up)LK.say('相手を待っています。この画面を開いたままにしてください。')});p.on('connection',wire);p.on('disconnected',()=>{if(LK.pj===p&&!p.destroyed)LK.rt=setTimeout(()=>{if(LK.pj===p&&p.disconnected&&!p.destroyed)try{p.reconnect()}catch(e){}},1500)});
 p.on('error',e=>{if(LK.pj!==p)return;if(e.type==='unavailable-id'&&first){p.destroy();LK.code=newCode(LK.code[0]);hostUI();hostOpen(true);return}if(['network','server-error','socket-error','socket-closed','unavailable-id'].includes(e.type)){if(!LK.up)LK.say('中継サービスにつながりません。くり返し試しています。急ぐときは、下の「コードを2回やりとりする」を使ってください。');if(p.destroyed||e.type==='unavailable-id'){p.destroy();clearTimeout(LK.rt);LK.rt=setTimeout(()=>LK.want&&LK.role==='host'&&LK.pj===p&&hostOpen(false),3000)}}})}
function goHost(){hangup();LK.role='host';LK.want=true;LK.say=s=>{$('hs').textContent=s};LK.code=newCode(SET.net);show('host');hostUI();LK.say('部屋を準備しています…');hostOpen(true)}
function hostUI(){$('hc').textContent=showCode(LK.code);const u=roomURL(),cv=$('qr');cv.hidden=!u;$('hsh').hidden=$('hcp').hidden=false;$('hcp').textContent=u?'リンクをコピー':'合言葉をコピー';$('hsh').hidden=!navigator.share;for(const i of['hmo','hmi'])$(i).value='';if(u)try{const q=qrcode(0,'M');q.addData(u);q.make();const n=q.getModuleCount(),s=Math.floor(336/(n+4)),z=s*(n+4);cv.width=cv.height=z;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,z,z);g.fillStyle='#0d2b52';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))g.fillRect((x+2)*s,(y+2)*s,s,s)}catch(e){cv.hidden=true}}
function goJoin(code){hangup();LK.role='join';LK.say=s=>{$('js').textContent=s};LK.say('');$('jmi').value=$('jmo').value='';show('join');if(code){$('jc').value=showCode(code);joinNow()}}
function joinNow(){const c=parseCode($('jc').value);if(!c){LK.say('リンクか合言葉（例：N-ABC234）を入れてください。');return}LK.code=c;LK.want=true;LK.t0=Date.now();LK.say('つないでいます…');if(!window.Peer){LK.say('通信の部品を読み込めませんでした。');return}if(LK.pj)try{LK.pj.destroy()}catch(e){}const p=LK.pj=new Peer(pjOpt());p.on('open',dial);p.on('disconnected',()=>{if(LK.pj===p&&!p.destroyed)LK.rt=setTimeout(()=>{if(LK.pj===p&&p.disconnected&&!p.destroyed)try{p.reconnect()}catch(e){}},1500)});
 p.on('error',e=>{if(LK.pj!==p||LK.up)return;if(e.type==='peer-unavailable'){if(Date.now()-LK.t0<120000){LK.say('部屋を探しています。ホストの人に、ゲームの画面を開いたままにしてもらってください。');LK.redo=setTimeout(dial,2500)}else LK.say('部屋が見つかりませんでした。合言葉が正しいか、ホストの画面が開いているかを確かめて、もう一度「参加する」を押してください。')}else LK.say('中継サービスにつながりませんでした。もう一度「参加する」を押すか、下の「コードを2回やりとりする」を使ってください。')})}
function dial(){const p=LK.pj;clearTimeout(LK.redo);if(!LK.want||LK.role!=='join'||!p||p.destroyed||LK.up)return;if(p.disconnected){LK.redo=setTimeout(dial,1500);return}const pc=p.connect(PRE+LK.code,{reliable:false,serialization:'json'});if(!pc)return;const c=wire(pc);setTimeout(()=>{if(LK.want&&!pc.open&&!LK.up&&LK.pj===p&&pc.peerConnection){try{pc.close()}catch(e){}LK.say(LK.code[0]==='L'?'見つけましたが、直接つなげませんでした。二人が同じWi-Fiにいるか確かめてください。だめなら「インターネット」で部屋を作り直してください。':'見つけましたが、つなげませんでした。もう一度試しています…');dial()}},15000)}
/* 中継サービスを使わない方法 */
const ice=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,4000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})});
function wireRTC(rtc,dc){const c={dc};dc.onmessage=e=>onMsg(c,e.data);dc.onopen=()=>{if(LK.role==='join')attach(c);else dc.send(JSON.stringify({k:'h',v:VER,s:SID,u:PID,n:NET.name}))};dc.onclose=()=>lost(c);rtc.onconnectionstatechange=()=>{if(rtc.connectionState==='failed'){LK.say('つなげませんでした。はじめからやり直してください。');lost(c)}}}
async function hm1(){try{if(LK.rtc)LK.rtc.close();const r=LK.rtc=new RTCPeerConnection(STUN);wireRTC(r,r.createDataChannel('n',{ordered:false}));await r.setLocalDescription(await r.createOffer());LK.say('コードを作っています…');await ice(r);$('hmo').value='PBRDA'+await zip(r.localDescription.sdp);LK.say('①のコードを相手に送ってください。');copy($('hmo').value,$('hmo'))}catch(e){LK.say('コードを作れませんでした。')}}
async function hm2(){try{const s=$('hmi').value.replace(/\s/g,'');if(!s.startsWith('PBRDB')||!LK.rtc)throw 0;await LK.rtc.setRemoteDescription({type:'answer',sdp:await unzip(s.slice(5))});LK.want=true;LK.say('つないでいます…')}catch(e){LK.say('返事のコードが正しくありません。相手から届いた文字を、全部貼ってください。')}}
async function jm1(){try{const s=$('jmi').value.replace(/\s/g,'');if(!s.startsWith('PBRDA'))throw 0;if(LK.rtc)LK.rtc.close();LK.role='join';const r=LK.rtc=new RTCPeerConnection(STUN);r.ondatachannel=e=>wireRTC(r,e.channel);await r.setRemoteDescription({type:'offer',sdp:await unzip(s.slice(5))});await r.setLocalDescription(await r.createAnswer());LK.say('コードを作っています…');await ice(r);$('jmo').value='PBRDB'+await zip(r.localDescription.sdp);LK.say('できたコードを、ホストに送り返してください。');copy($('jmo').value,$('jmo'))}catch(e){LK.say('コードが正しくありません。ホストから届いた文字を、全部貼ってください。')}}
document.addEventListener('visibilitychange',()=>{if(document.hidden||!LK.want||!LK.pj)return;const p=LK.pj;if(LK.role==='host'&&!LK.up&&!p.destroyed){try{if(!p.disconnected)p.disconnect()}catch(e){}clearTimeout(LK.rt);LK.rt=setTimeout(()=>{if(LK.pj===p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},400)}});
/* ===== ふたりで通信 =====
   自分の鳥は自分の端末が動かす。Bot・時計・結果はホスト（先に入った人）が受け持つ。
   状態と直近の出来事を presence に載せて送り、取りこぼしは次の送信で埋まる。 */
const f1=v=>Math.round(v*10)/10,f2=v=>Math.round(v*100)/100;
const NET={on:false,host:false,room:ROOM,me:null,other:null,lob:false,lt:0,mode:'coop',gm:null,seq:0,q:[],seen:0,rs:null,t:0,pc:0,pt:0,wait:false,heard:0,mis:null,names:[]};
const clean=s=>String(s==null?'':s).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').slice(0,8)||'なかま';
function ev(...a){if(NET.on&&playing)NET.q.push([++NET.seq,performance.now(),a])}
const B6='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',RW=6;
function packPaint(c){let s='';for(let j=c*RW;j<c*RW+RW;j++)for(let i=0;i<CW;i+=3){let v=0;for(let k=0;k<3;k++)v=v*4+own[(j*4+2)*TW+(i+k)*4+2];s+=B6[v]}return s}
function fixPaint(c,s){if(!(c>=0&&c<CH/RW)||typeof s!=='string'||s.length!==CW/3*RW)return;let n=0;for(let j=c*RW;j<c*RW+RW;j++)for(let i=0;i<CW;i+=3){const v=B6.indexOf(s[n++]);if(v<0)return;for(let k=0;k<3;k++){const h=v>>(4-k*2)&3,x=(i+k)*4,y=j*4,m=j*CW+i+k;if(h>2)continue;let ok=false;for(let b=0;b<4&&!ok;b++)for(let a=0;a<4;a++)if(own[(y+b)*TW+x+a]===h){ok=true;break}
 if(ok){NET.mis[m]=0;continue}if(++NET.mis[m]<2)continue;NET.mis[m]=0;for(let b=0;b<4;b++)for(let a=0;a<4;a++){const q=(y+b)*TW+x+a;if(own[q])cnt[own[q]-1]--;own[q]=h;if(h)cnt[h-1]++;paint[q*2]=h===1?255:0;paint[q*2+1]=h===2?255:0}paintDirty=true}}}
const packEnt=e=>[e.id,Math.round(e.x*20),Math.round(e.y*20),Math.round(e.z*20),Math.round(e.yaw*100),Math.round(e.pitch*100),(e.slide?1:0)|(e.hide?2:0)|(e.ground?4:0)|(e.roll?8:0)|(e.spin?16:0)|(e.dead?32:0)|(e.safe>0?64:0)|(e.sp>=100?128:0),Math.round(e.vx*10),Math.round(e.vy*10),Math.round(e.vz*10),Math.round(e.chg*20)];
const num=(a,n)=>Array.isArray(a)&&a.length>=n&&a.every(v=>typeof v==='number'&&isFinite(v));
function readEnt(a){if(!num(a,11))return;const e=ents[a[0]];if(!e||e.mine||e.off)return;const f=a[6];e.T={x:clamp(a[1]/20,-HX,HX),y:clamp(a[2]/20,-2,20),z:clamp(a[3]/20,-HZ,HZ),yaw:a[4]/100,p:a[5]/100,vx:a[7]/10,vy:a[8]/10,vz:a[9]/10,at:performance.now()};
 const sl=!!(f&1);if(sl&&!e.slide)sfx('slide',e);e.slide=sl;e.hide=!!(f&2);e.ground=!!(f&4);e.roll=f&8?1:0;e.spin=f&16?1:0;e.safe=f&64?1:0;e.sp=f&128?100:Math.min(e.sp,99);e.chg=a[10]/20;
 if(f&32){if(!e.dead){e.dead=5;e.dt=time;e.g.visible=e.sh.visible=false}}else if(e.dead&&time-e.dt>.6){e.dead=0;e.x=e.T.x;e.y=e.T.y;e.z=e.T.z;e.g.visible=e.sh.visible=true}}
function remote(e,dt){const t=e.T;if(!t||e.dead)return;const a=Math.min(.25,(performance.now()-t.at)/1000+.05),x=t.x+t.vx*a,y=t.y+(e.ground?0:t.vy*a),z=t.z+t.vz*a,d=Math.hypot(x-e.x,z-e.z),k=d>5?1:Math.min(1,13*dt),ox=e.x,oz=e.z;e.x=clamp(e.x+(x-e.x)*k,-HX+.3,HX-.3);e.z=clamp(e.z+(z-e.z)*k,-HZ+.3,HZ-.3);e.y+=(y-e.y)*Math.min(1,16*dt);e.vx=t.vx;e.vz=t.vz;e.yaw+=angd(e.yaw,t.yaw)*Math.min(1,16*dt);e.pitch=t.p;e.hurt+=dt;e.walk+=Math.hypot(e.vx,e.vz)*dt;
 if(e.roll){e.rl=(e.rl||0)+Math.min(1,Math.hypot(e.x-ox,e.z-oz));if(e.rl>.32){e.rl=0;rollPaint(e)}}if(e.spin){e.sq=(e.sq||0)-dt;if(e.sq<=0){e.sq=.17;ring(e.x,e.y+.4,e.z,3.6,e.team)}}if(e.hide&&Math.hypot(e.vx,e.vz)>3&&rnd()<dt*22)burst(e.x,e.y+.05,e.z,2,e.team,2.2,.1)}
function doEv(a){if(!num(a,2))return;const e=ents[a[1]];if(!e)return;const k=a[0];
 if(k===4){const v=ents[a[2]];if(!e.mine&&v&&v.mine)applyHit(v,clamp(a[3],0,200),e);return}
 if(e.mine)return;const near=i=>Math.abs(a[i])<=HX&&Math.abs(a[i+2])<=HZ;
 if(k===0&&a.length>=9&&SK[a[2]]&&near(3))fire(e,a[2],a[6],a[7],a[8],[a[3],a[4],a[5]]);
 else if(k===1&&a.length>=8&&near(2))flick(e,a[5],a[6],Math.max(1,a[7]|0),[a[2],a[3],a[4]]);
 else if(k===2&&a.length>=9&&near(2))fireBeam(e,clamp(a[8],0,1),[a[2],a[3],a[4]],[a[5],a[6],a[7]]);
 else if(k===3&&a.length>=4){const h=H(a[2],a[3]);if(h<9){splat(a[2],h,a[3],1.25,e.team,e);burst(a[2],h,a[3],3,e.team,5,.16);if(rnd()<.4)sfx('splat',e)}}
 else if(k===5&&!e.dead&&ents[a[2]])kill(e,ents[a[2]]);
 else if(k===6)popBal(a[2],e);else if(k===7&&prac)clearPaint();else if(k===8&&prac&&NET.host&&phase==='play')left=0}
function netSeats(){NET.gm.s.forEach(([p,id,w,n,u])=>{const mine=p===NET.me,o=ents[id];ents[id]=mkEnt(o.i,o.team,mine,clamp(w|0,0,3),mine?'あなた':clean(n));ents[id].pal=!mine;ents[id].pid=/^[a-z0-9]{8,20}$/.test(u)?u:''});NET.gm.w.forEach((w,i)=>{if(!NET.gm.s.some(q=>q[1]===i))ents[i].weapon=clamp(w|0,0,3)});ents.forEach(e=>{const s=NET.gm.s.find(q=>q[1]===e.id);e.mine=s?s[0]===NET.me:NET.host})}
function netStart(gm,host){NET.on=true;NET.host=host;NET.gm=gm;NET.q=[];NET.seq=0;NET.seen=0;NET.rs=null;NET.wait=false;NET.heard=performance.now();useStage(gm.st);NET.mis=new Uint8Array(CW*CH);NET.pc=0;NET.solo=false;NET.on_=0;NET.mode=gm.m==='vs'?'vs':'coop';prac=Array.isArray(gm.pr)?{a:clamp(gm.pr[0]|0,0,3),b:clamp(gm.pr[1]|0,0,4)}:null;matchT=prac?0:Number.isFinite(gm.T)?clamp(Math.round(gm.T),30,900):120;botLv=clamp(gm.lv|0,0,2);start()}
function hostStart(){const o=NET.other;if(!o)return;const w=[0,1,2,3,0,1,2,3].sort(()=>rnd()-.5),gm={id:Date.now().toString(36)+(Math.random()*46655|0).toString(36),m:NET.mode,T:SET.tm||120,lv:SET.lv,st:SET.gm==='p'&&SET.stg>=0?SET.stg:rndStage(),pr:SET.gm==='p'?[SET.pa,SET.pb]:null,w,s:[[NET.me,1,selW,NET.name,PID],[o.peer,NET.mode==='vs'?5:2,clamp(o.presence.lb.w|0,0,3),clean(o.presence.lb.n),LK.pid]]};netStart(gm,true);NET.room.presence({gm,g:null,rs:null})}
function takeOver(msg){ents.forEach(e=>{if(!e.mine){e.mine=true;e.spin=0;if(e.off)return;if(prac&&e.pal){e.off=true;e.dead=Infinity;e.g.visible=e.sh.visible=false;return}if(e.dead)e.dead=2;e.ai.path=null}});NET.host=true;NET.wait=false;NET.solo=true;big(msg,prac?'ひとりで続けられます':'Botが代わりに入ります',2.5)}
function netTick(dt){if(!NET.on||!playing)return;const now=performance.now();if(NET.solo)return;
 const quiet=now-NET.heard;if(quiet>14000)return takeOver('相手の通信が切れました');NET.wait=quiet>2500;if(NET.wait)big('通信を待っています…','',.3);
 NET.t-=dt;if(NET.t>0)return;NET.t=.045;NET.q=NET.q.filter(q=>now-q[1]<900);let q=NET.q.map(q=>[q[0],...q[2]]);const g={i:NET.gm.id,n:(NET.n=(NET.n||0)+1),e:ents.filter(e=>e.mine).map(packEnt)};if(NET.host){g.l=f2(left);g.f=phase;NET.pt-=.045;if(NET.pt<=0){NET.pt=.09;NET.pc=(NET.pc+1)%(CH/RW);NET.ps=packPaint(NET.pc)}g.p=[NET.pc,NET.ps]}
 let L=JSON.stringify(g).length+900;q.reverse();const o=[];for(const v of q){L+=JSON.stringify(v).length+1;if(L>3900)break;o.push(v)}g.q=o.reverse();NET.room.presence({g}).catch(()=>{})}
function netHear(p){const d=p.presence;if(NET.on&&playing&&d.g&&d.g.i===NET.gm.id&&d.g.n!==NET.on_){NET.on_=d.g.n;NET.heard=performance.now();if(NET.solo)return;const g=d.g;
  if(Array.isArray(g.q))for(const v of g.q)if(Array.isArray(v)&&v[0]>NET.seen){NET.seen=v[0];doEv(v.slice(1))}
  if(Array.isArray(g.e))g.e.slice(0,8).forEach(readEnt);
  if(!NET.host){if(typeof g.l==='number'&&phase==='play'&&Math.abs(g.l-left)>.2)left=clamp(g.l,0,matchT||1e8);if(Array.isArray(g.p))fixPaint(g.p[0],g.p[1])}}
 if(NET.on&&!NET.host&&d.rs&&d.rs.id===NET.gm.id&&!NET.rs&&num(d.rs.c,2)&&Array.isArray(d.rs.t)){NET.rs={c:d.rs.c,t:d.rs.t.slice(0,8).map(q=>num(q,3)?q:null)};if(playing&&phase==='play'){left=0}}
 if(NET.lob&&!NET.host&&d.gm&&Array.isArray(d.gm.s)&&Array.isArray(d.gm.w)&&(!NET.gm||NET.gm.id!==d.gm.id)&&d.gm.id!==NET.old&&d.gm.s.some(q=>q[0]===NET.me)&&d.gm.s.every(q=>Array.isArray(q)&&ents[q[1]]))netStart(d.gm,false)}
function netPeers(ch){const R0=NET.room,meP=ch.peers.find(p=>p.sameTab);if(meP)NET.me=meP.peer;if(!NET.lob)return;
 const c=ch.peers.filter(p=>p.presence.lb&&typeof p.presence.lb.t==='number').sort((a,b)=>a.presence.lb.t-b.presence.lb.t||(a.peer<b.peer?-1:1));
 if(!NET.on){const i=c.findIndex(p=>p.sameTab);NET.other=i>=0&&i<2?c[1-i]||null:null;NET.host=i===0;NET.full=i>1;if(NET.other&&!NET.host&&NET.other.presence.lb.m){const b=NET.other.presence.lb;NET.mode=b.m==='vs'?'vs':'coop';segSet('llv',b.lv|0);lobMode({gm:b.gm,stg:b.stg|0,pa:b.pa|0,pb:b.pb|0});tmUI('ltm',clamp(b.tm|0,30,900))}else if(NET.host)NET.mode=SET.mode;lobby();if(!$('res').hidden)againUI()}
 else{const o=ch.peers.find(p=>NET.other&&p.peer===NET.other.peer);if(o)NET.other=o;if((!o||!o.presence.lb)&&!NET.solo){if(playing)takeOver('相手が抜けました');else{NET.on=false;NET.gm=null;netPeers(ch);return}}}
 if(NET.other){const o=ch.peers.find(p=>p.peer===NET.other.peer);if(o)netHear(o)}}
const sayLb=()=>NET.lob&&ROOM.presence({lb:{t:LK.role==='host'?1:2,w:selW,n:NET.name,m:SET.mode,lv:SET.lv,tm:SET.tm||120,gm:SET.gm,stg:SET.stg,pa:SET.pa,pb:SET.pb}});
function enterLobby(){NET.lob=true;NET.host=LK.role==='host';NET.mode=SET.mode;$('lsync').textContent='';if(!playing)show('lob');sayLb();rtell();segs()}
function lobby(){const o=NET.other,h=LK.role==='host';$('ls').textContent=!o?(LK.up?'相手の準備を待っています…':h?'相手が部屋を出ました。同じ合言葉（'+(LK.code?showCode(LK.code):'')+'）で、また入れます。':'ホストとの接続が切れました。部屋を出て、入り直してください。'):h?'そろいました！武器と遊び方を選んで、始めてください。':'そろいました！武器を選んで、ホストが始めるのを待ってください。';
 $('l1').textContent=NET.name+'（あなた）・'+WP[selW].n;$('l2').textContent=o?clean(o.presence.lb.n)+'・'+WP[clamp(o.presence.lb.w|0,0,3)].n:'まだいません';$('l2').classList.toggle('no',!o);segSet('lm',NET.mode);$('ltm').disabled=!h;for(const id of['lm','llv','q_ltm','lgm','lmap','lpa','lpb'])for(const b of $(id).children)b.disabled=!h;$('lgo').hidden=!(o&&h)}
function netQuit(){if(NET.gm)NET.old=NET.gm.id;NET.lob=false;NET.on=false;NET.wait=false;NET.solo=false;NET.other=null;NET.gm=null;mineP={};RP.set(SID,mkP(SID,{}));hangup()}
/* ===== 進行 ===== */
let pmode=false;const SCR=['title','solo','prac','multi','host','join','lob','rec','set','pz','res'];
function show(id){for(const k of SCR)$(k).hidden=k!==id;$('hud').hidden=!playing;if(id==='rec'){openId='';recUI()}if(id==='set')setUI();if(id&&$(id))$(id).scrollTop=0;document.activeElement&&document.activeElement.blur&&document.activeElement.blur()}
function start(same){audio();if(!NET.on){NET.wait=false;prac=pmode?{a:SET.pa,b:SET.pb}:null;matchT=prac?0:SET.tm;botLv=SET.lv;if(same!==true)useStage(prac&&SET.stg>=0?SET.stg:rndStage())}setup(false);if(!matchT)left=1e8;playing=true;paused=false;phase='count';tphase=3.6;lastSec=9;hudT=0;$('feed').textContent='';$('big').textContent='';show('');lockMouse();try{history.pushState({n:1},'')}catch(e){}}
addEventListener('popstate',()=>{if(playing)try{history.pushState({n:1},'')}catch(e){}});
addEventListener('beforeunload',e=>{if(playing&&NET.on){e.preventDefault();e.returnValue=''}});
function setPause(p){if(!playing||phase==='end')return;paused=p&&!NET.on;if(p){drop();mouseReset()}$('pre').hidden=NET.on;$('pend').hidden=NET.on&&!prac;$('pclr').hidden=!prac;$('pend').textContent=prac?'練習を終わる':'ここで終わって結果を見る';$('pt').textContent=NET.on?prac?'メニュー（練習は続いています）':'メニュー（試合は続いています）':'一時停止';show(p?'pz':'');if(p)unlock();else{audio();lockMouse()}}
function mouseReset(){tc.mx=tc.my=0;sid=null;kn.style.transform='';st.style.cssText=''}
function demo(){playing=false;paused=false;phase='menu';prac=null;unlock();setup(true)}
function toTitle(){netQuit();demo();show('title')}
function againUI(){const r=!!LK.role;$('again').disabled=r&&!(NET.host&&NET.other);$('again').textContent=!r?'もう一度':!NET.other?'相手が部屋を出ました':NET.host?'もう一度':'相手の開始を待っています';$('tomenu').textContent=r?'ひかえ室へ':pmode?'設定を変える':'武器を変える'}
function result(){playing=false;unlock();const net=NET.on,broke=NET.solo,rs=net&&!broke&&!NET.host?NET.rs:null;if(rs){cnt[0]=rs.c[0];cnt[1]=rs.c[1];rs.t.forEach((q,i)=>{const e=ents[i];if(e&&q)[e.pt,e.k,e.d]=q.map(Number)})}
 const r=normRec(makeRec());$('rsv').textContent='';if(prac){$('rsv').textContent='練習なので、記録には入れていません。';if(net&&!broke&&NET.host)NET.room.presence({rs:{id:NET.gm.id,c:[...cnt],t:ents.map(e=>[Math.round(e.pt),e.k,e.d])}})}else if(broke)$('rsv').textContent='途中で相手とはなれたので、この試合は記録に入れていません。';else if(!net)$('rsv').textContent=addRec(r,true)?'この試合を保存しました。':'端末に保存できませんでした。';else if(NET.host){NET.room.presence({rs:{id:NET.gm.id,c:[...cnt],t:ents.map(e=>[Math.round(e.pt),e.k,e.d])}});addRec(r,true);const ok=LK.tx({k:'rec',r,live:1});$('rsv').textContent=ok?'この試合を、ふたりの端末に保存しました。':'この端末に保存しました。相手の分は、次につながったときに送ります。'}
 const[a,b]=r.c,o=outcome(r,me.team);show('res');$('verdict').textContent=prac?'練習おわり！':o==='d'?'引き分け！':o==='w'?'勝ち！':'負け…';$('verdict').style.color=o==='l'&&!prac?'#d42a5c':'#0b7fc9';const [x,y]=$('rbar').children;x.style.width=y.style.width='0';x.textContent=y.textContent='';setTimeout(()=>{x.style.width=clamp(a,24,76)+'%';y.style.width=clamp(b,24,76)+'%';x.textContent=a.toFixed(1)+'%';y.textContent=b.toFixed(1)+'%'},250);drawMap($('rmap'),false);$('rt').innerHTML=ptable({...r,p:r.p.filter((q,i)=>!ents[i].off)});if(net){NET.on=false;NET.solo=false;NET.wait=false;NET.old=NET.gm.id;if(!NET.other||broke)netPeers({peers:ROOM.peers()})}againUI()}
function sim(dt){time+=dt;if(NET.wait)return;liftStep();const act=phase==='play'||phase==='menu';
 for(const e of ents){if(!e.mine){remote(e,dt);continue}if(e.dead){e.dead-=dt;if(e.dead<=0)respawn(e);continue}if(e.human)human(e,dt);else if(act)bot(e,dt);if(!act){Object.assign(e.in,{mx:0,mz:0,fire:false,slide:false,jump:false,bomb:false,sp:false})}move(e,dt);e.in.jump=false;if(act)weapon(e,dt);e.in.bomb=e.in.sp=false}stepShots(dt)}
function flow(dt){if(phase==='count'){tphase-=dt;const s=Math.ceil(tphase-.6);if(s!==lastSec){lastSec=s;if(s>0){big(String(s),STG[stg].n+'・'+WP[me.weapon].n,1.2);sfx('cnt',me)}else{big(prac?'練習スタート！':'ぬりまくれ！','',1);sfx('go',me);phase='play'}}}
 else if(phase==='play'){const o=left;left-=dt;if(o>60&&left<=60)big('のこり1分！','',1.6);if(o>30&&left<=30)big('のこり30秒！','',1.6);if(left<10&&Math.ceil(left)!==Math.ceil(o)&&left>0){big(String(Math.ceil(left)),'',.8);sfx('cnt',me)}if(me.dead)big('やられた！',(killer?killer.name+' にぬられた。':'')+'あと'+Math.ceil(me.dead)+'秒',.2);if(left<=0){phase='end';tphase=2.4;if(!$('pz').hidden||!$('set').hidden)show('');big('そこまで！','',3);sfx('end',me)}}
 else if(phase==='end'){tphase-=dt;if(tphase<=0&&!(NET.on&&!NET.host&&!NET.rs&&!NET.solo&&tphase>-6)){phase='over';result()}}}
let last=0,fr=0,slow=0;
function frame(t){requestAnimationFrame(frame);let dt=Math.min(.05,(t-last)/1000||.016);const raw=t-last;last=t;fr++;sfxN=0;padTick(dt);if(paused){R.render(sc,cam);return}
 if(raw>26&&SET.q==='auto')slow++;else slow=Math.max(0,slow-1);if(slow>50&&dpr>.75){dpr=Math.max(.75,dpr*.85);R.setPixelRatio(dpr);slow=0}
 const n=dt>.024?2:1;if(phase!=='over')for(let i=0;i<n;i++)sim(dt/n);if(playing&&!NET.wait)flow(dt);netTick(dt);camera(dt);draw(dt);if(playing)hud(dt);music();R.render(sc,cam)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing&&!NET.on&&phase!=='end'&&phase!=='over')setPause(true)});
/* ===== 画面のボタン ===== */
const CARDS=WP.map((w,i)=>`<button class="card" role="radio" data-i="${i}"><svg viewBox="0 0 124 72" aria-hidden="true">${w.svg}</svg><b>${w.n}</b><p>${w.d}</p>${['射程','塗り','強さ'].map((k,j)=>`<span class="bar">${k}<i style="--v:${w.s[j]}%"></i></span>`).join('')}</button>`).join('');
const cards=[...document.querySelectorAll('.cards')],pick=i=>{selW=SET.w=i;saveSet();for(const q of cards)[...q.children].forEach((c,k)=>c.setAttribute('aria-checked',k===i));if(NET.lob){sayLb();lobby()}};
for(const q of cards){q.innerHTML=CARDS;q.onclick=e=>{const c=e.target.closest('.card');if(c){pick(+c.dataset.i);audio();tone(620,820,.07,.2,'triangle')}}}
for(const b of document.querySelectorAll('[data-go]'))b.onclick=()=>show(b.dataset.go);
const on=(id,f)=>{$(id).onclick=f};
on('bsolo',()=>{audio();show('solo')});on('bmulti',()=>{audio();show('multi')});on('brec',()=>show('rec'));on('bset',()=>{if(stab==='play')stab='sens';show('set')});on('pset',()=>{stab='sens';if(!NET.on)stab='play';show('set')});on('phelp',()=>{stab='help';show('set')});on('pend',()=>{setPause(false);if(NET.on&&!NET.host&&!NET.solo)ev(8,me.id);else left=0});on('pre',()=>start(true));on('pclr',()=>{clearPaint();ev(7,me.id);setPause(false);toast('塗りを消しました')});on('bprac',()=>{audio();show('prac')});on('pstart',()=>{pmode=true;start()});on('sback',()=>{lis=null;show(playing?'pz':'title')});
on('start',()=>{pmode=false;start()});on('again',()=>LK.role?NET.host&&NET.other&&hostStart():start());on('tomenu',()=>{demo();if(LK.role){show('lob');lobby()}else show(pmode?'prac':'solo')});on('quit',toTitle);$('pause').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();setPause(true)});on('pause',e=>{if(e.detail===0)setPause(true)});on('resume',()=>setPause(false));
on('bhost',()=>{audio();goHost()});on('bjoin',()=>{audio();goJoin('')});on('jgo',joinNow);on('hq',()=>{netQuit();show('multi')});on('jq',()=>{netQuit();show('multi')});on('lback',()=>{netQuit();show('multi')});on('lgo',()=>NET.host&&hostStart());
on('hcp',()=>copy(roomURL()||showCode(LK.code)));on('hsh',()=>{const u=roomURL();navigator.share(u?{title:'ペイントバード',text:'いっしょに遊ぼう！ 合言葉：'+showCode(LK.code),url:u}:{text:'ペイントバードの合言葉：'+showCode(LK.code)}).catch(()=>{})});on('hm1',hm1);on('hm2',hm2);on('jm1',jm1);
$('jc').onkeydown=e=>{if(e.key==='Enter')joinNow()};
NET.name=txt(store.get('name',''))||'プレイヤー';$('nm').value=txt(store.get('name',''));$('nm').oninput=e=>{const v=txt(e.target.value).trim();store.set('name',v);NET.name=v||'プレイヤー'};
seg('mnet',v=>{SET.net=v;saveSet();segSet('mnet',v)});for(const id of['pmap','lmap']){$(id).innerHTML='<button role="radio" data-v="-1"><i aria-hidden="true">?</i><span>ランダム<small>毎回ちがうマップ</small></span></button>'+STG.map((s,i)=>`<button role="radio" data-v="${i}"><canvas aria-hidden="true"></canvas><span>${s.n}<small>${s.d}</small></span></button>`).join('');$(id).querySelectorAll('canvas').forEach((c,i)=>thumbStage(c,i));seg(id,v=>{SET.stg=+v;saveSet();segs();if(NET.lob)sayLb()})}for(const [a,k] of[['ppa','pa'],['lpa','pa'],['ppb','pb'],['lpb','pb']])seg(a,v=>{SET[k]=+v;saveSet();segs();if(NET.lob)sayLb()});seg('lgm',v=>{SET.gm=v;saveSet();segs();sayLb()});
for(const id of['slv','llv','plv2'])seg(id,v=>{SET.lv=+v;saveSet();segs();if(NET.lob)sayLb()});for(const id of['stm','ltm']){const f=v=>{SET.tm=+v;saveSet();segs();if(NET.lob)sayLb()};$(id).oninput=e=>f(e.target.value);seg('q_'+id,f)}seg('lm',v=>{SET.mode=NET.mode=v;saveSet();sayLb();lobby()});seg('rf',v=>{rf=v;recUI()});seg('hand',v=>{SET.hand=v;saveSet();segs();applySet()});seg('qual',v=>{SET.q=v;saveSet();segs();quality()});seg('stab',v=>{stab=v;lis=null;setUI()});seg('plv',v=>{botLv=SET.lv=+v;saveSet();segs()});seg('pwp',v=>{const e=me;selW=SET.w=e.weapon=+v;e.chg=0;e.gun.geometry=gunGeo[e.weapon];saveSet();setUI()});seg('ptm',v=>{if(!matchT||NET.on)return;const n=clamp(left+ +v,5,3600);matchT+=n-left;left=n;setUI()});seg('ori',v=>{SET.ori=v;saveSet();segs();layout()});
function segs(){segSet('mnet',SET.net);segSet('slv',SET.lv);segSet('plv2',SET.lv);segSet('pmap',SET.stg);segSet('ppa',SET.pa);segSet('ppb',SET.pb);tmUI('stm',SET.tm);segSet('hand',SET.hand);segSet('qual',SET.q);segSet('ori',SET.ori);if(!NET.lob||NET.host){lobMode(SET);segSet('llv',SET.lv);tmUI('ltm',SET.tm||120)}}
const lobMode=b=>{const p=b.gm==='p';segSet('lgm',p?'p':'n');$('lprac').hidden=!p;$('lnorm').hidden=p;segSet('lmap',b.stg);segSet('lpa',b.pa);segSet('lpb',b.pb)};const tmUI=(id,t)=>{$(id).value=t||900;$('o_'+id).textContent=t?tms(t):'時間無制限';segSet('q_'+id,t)};let stab='sens';const SLD={btn:'btn',s_t:'st',s_m:'sm',s_p:'sp',s_v:'sv',s_f:'sf',s_a:'as',d_o:'op',d_f:'fov',d_c:'cd',vol:'vol',mus:'mus'};for(const id in SLD)$(id).oninput=e=>{SET[SLD[id]]=+e.target.value;$('o_'+id).textContent=e.target.value;saveSet();applySet()};for(const [id,k] of[['inv','inv'],['d_m','mp']])$(id).onchange=e=>{SET[k]=e.target.checked;saveSet();applySet()};
function applySet(){vol=SET.vol/100;if(AC){master.gain.value=vol;mus.gain.value=.34*SET.mus/60}app.style.setProperty('--bs',SET.btn/100);app.style.setProperty('--op',SET.op/100);app.classList.toggle('lh',SET.hand==='l');app.classList.toggle('nomap',!SET.mp)}
function quality(){dpr=Math.min(devicePixelRatio||1,SET.q==='high'?2.5:SET.q==='low'?.8:COARSE?1.6:1.75);slow=0;R.setPixelRatio(dpr);layout()}
function setUI(){const pl=playing&&!NET.on;$('tplay').hidden=!pl;if(stab==='play'&&!pl)stab='sens';segSet('stab',stab);for(const b of $('stab').children)b.setAttribute('aria-selected',b.dataset.v===stab);for(const t of document.querySelectorAll('.tab'))t.hidden=t.dataset.t!==stab;for(const id in SLD){$(id).value=SET[SLD[id]];$('o_'+id).textContent=SET[SLD[id]]}$('inv').checked=SET.inv;$('d_m').checked=SET.mp;segs();if(pl){segSet('plv',botLv);segSet('pwp',me.weapon);$('pleft').textContent=matchT?tms(Math.max(0,Math.ceil(left))):'無制限';$('ptm').hidden=!matchT}keyTable();
 const TT={up:'左側をなぞる',down:'左側をなぞる',left:'左側をなぞる',right:'左側をなぞる',fire:'「塗る」を押す（動かすと狙える）',slide:'「すべる」を押す',jump:'「ジャンプ」',bomb:'「ボム」',sp:'「大わざ」',menu:'左上の停止ボタン'},kk=a=>SET.k[a].filter(Boolean).map(keyName).join('、')||'なし';$('ht').innerHTML=[['移動',SET.hand==='l'?'右側をなぞる':'左側をなぞる',['up','left','down','right'].map(kk).join(' / '),'左スティック'],['視点',SET.hand==='l'?'左側をなぞる':'右側をなぞる','マウス','右スティック'],...ACT.slice(4).map(([a,n])=>[n,TT[a],kk(a)+(a==='menu'?'、Esc':''),padName(SET.p[a])])].map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')}
function keyTable(){$('kt').innerHTML=ACT.map(([a,n])=>`<tr><td>${n}</td>`+[0,1].map(i=>`<td><button data-a="${a}" data-i="${i}" data-t="k" class="${lis&&lis.a===a&&lis.i===i&&lis.kind==='k'?'lis':''}">${lis&&lis.a===a&&lis.i===i&&lis.kind==='k'?'押してください':esc(keyName(SET.k[a][i]))}</button></td>`).join('')+`<td>${SET.p[a]<0&&['up','down','left','right'].includes(a)&&!(lis&&lis.a===a&&lis.kind==='p')?`<button data-a="${a}" data-t="p">左スティック</button>`:`<button data-a="${a}" data-t="p" class="${lis&&lis.a===a&&lis.kind==='p'?'lis':''}">${lis&&lis.a===a&&lis.kind==='p'?'押してください':padName(SET.p[a])}</button>`}</td></tr>`).join('')}
$('kt').onclick=e=>{const b=e.target.closest('button');if(!b||lis&&lis.eat)return;lis={a:b.dataset.a,i:+b.dataset.i,kind:b.dataset.t};keyTable()};on('kreset',()=>{SET.k=cp1(KDEF);SET.p={...PDEF};lis=null;saveSet();keyTable();how();toast('割り当てを最初に戻しました')});
let kp=0;$('keep').onchange=e=>{const v=+e.target.value;if(RECS.length>v){kp=v;$('kask').hidden=false;$('kinfo').textContent=`${RECS.length-v}試合分の古い記録が消えます。勝敗の合計は残ります。`}else{SET.keep=v;saveSet();$('kask').hidden=true;recUI()}};on('kyes',()=>{SET.keep=kp;RECS.length=Math.min(RECS.length,kp);saveSet();saveRec();$('kask').hidden=true;recUI()});on('kno',()=>{$('kask').hidden=true;recUI()});
on('bx',()=>{const d=new Date(),u=URL.createObjectURL(new Blob([backup()],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=`paintbird_backup_${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),9000);toast('バックアップを保存しました')});on('bi',()=>$('bf_').click());$('bf_').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f&&f.size<8e6)readBackup(await f.text())};
on('bc',async()=>{const s='PBRDDATA'+await zip(backup());$('bcode').hidden=false;$('bta').value=s;copy(s,$('bta'))});on('bv',()=>{$('bcode').hidden=false;$('bta').value='';$('bta').focus()});on('bok',async()=>{const s=$('bta').value.replace(/\s/g,'');try{if(!s.startsWith('PBRDDATA'))throw 0;readBackup(await unzip(s.slice(8)))}catch(e){toast('コードが正しくありません。全部貼れているか確かめてください')}});
on('badd',()=>applyBackup(false));on('brep',()=>applyBackup(true));on('bno',()=>{pend=null;$('bask').hidden=true});on('rclr',()=>{const b=$('rclr');if(b.dataset.a){delete b.dataset.a;b.textContent='記録をすべて消す';DEL.push(...RECS.map(r=>r.id));RECS=[];TOT={solo:T0(),u:{}};saveRec();recUI();toast('記録を消しました')}else{b.dataset.a=1;b.textContent='本当に消しますか？もう一度押すと、勝敗の合計も消えます'}});
useStage(Math.random()*STG.length|0);setMode(COARSE?'touch':'pc');applySet();segs();pick(selW);quality();demo();
{const c=parseCode(location.hash.startsWith('#r=')?location.hash:'');if(c){try{history.replaceState(null,'',location.pathname)}catch(e){}goJoin(c)}else show('title')}
addEventListener('hashchange',()=>{const c=parseCode(location.hash.startsWith('#r=')?location.hash:'');if(c&&!playing){try{history.replaceState(null,'',location.pathname)}catch(e){}goJoin(c)}});
requestAnimationFrame(frame);
if('serviceWorker' in navigator&&location.protocol==='https:'){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{const f=()=>r.update().catch(()=>{});f();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!playing)f()})}).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!playing&&!$('title').hidden)location.reload()})}
}
