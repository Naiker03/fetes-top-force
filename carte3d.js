// Carte du serveur en relief : une tour par base (hauteur = niveau), une boule de neige par fête.
// Rien n'est redessiné quand rien ne bouge. Sans WebGL, la page garde sa carte à plat.
import * as THREE from './3d/three.module.min.js';
const fig=document.getElementById('scene'),V=THREE.Vector3,borne=(x,a,b)=>Math.max(a,Math.min(b,x));
const cv=document.createElement('canvas');cv.id='c3';cv.tabIndex=0;let rendu;
try{rendu=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){}
if(rendu){
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(34,1,.5,600),U={uPousse:{value:1}};
 rendu.toneMapping=THREE.NeutralToneMapping;scene.fog=new THREE.Fog('#27466a',120,330);
 scene.add(new THREE.HemisphereLight('#a9cdf5','#31506f',1.5));const lune=new THREE.DirectionalLight('#dcebff',1.7);lune.position.set(-60,55,-40);scene.add(lune);
 // sol : neige bleue, quadrillage tous les 200, et la lueur réelle des bases posée dessus
 const N=1024,ts=document.createElement('canvas');ts.width=ts.height=N;const gs=ts.getContext('2d'),tex=new THREE.CanvasTexture(ts);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 const grain=document.createElement('canvas');grain.width=grain.height=N;{const g=grain.getContext('2d');g.fillStyle='#4f7399';g.fillRect(0,0,N,N);let r=7;const h=()=>(r=(r*16807)%2147483647)/2147483647;
  for(let i=0;i<900;i++){const x=h()*N,y=h()*N,t=20+h()*90,d=g.createRadialGradient(x,y,0,x,y,t);d.addColorStop(0,h()>.5?'#6c91b62e':'#34557a30');d.addColorStop(1,'#4f739900');g.fillStyle=d;g.fillRect(x-t,y-t,t*2,t*2)}
  g.strokeStyle='#a9c8e655';g.lineWidth=1.5;for(let i=1;i<5;i++){const p=i*N/5;g.beginPath();g.moveTo(p,0);g.lineTo(p,N);g.moveTo(0,p);g.lineTo(N,p);g.stroke()}}
 const sol=new THREE.Mesh(new THREE.PlaneGeometry(100,100).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:tex}));scene.add(sol);
 const socle=new THREE.Mesh(new THREE.BoxGeometry(100,2.4,100),new THREE.MeshLambertMaterial({color:'#3d6188'}));socle.position.y=-1.22;scene.add(socle);
 // chiffres du quadrillage, au bord
 const nombre=(t,x,z)=>{const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.font='700 40px Saira,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#cfe3f5';g.fillText(t,64,32);const m=new THREE.Mesh(new THREE.PlaneGeometry(7,3.5).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));m.position.set(x,.02,z);scene.add(m)};
 document.fonts.load('700 40px Saira').finally(()=>{for(let i=200;i<1000;i+=200){nombre(i,i/10-50,52.5);nombre(i,-54,50-i/10)}sale=true});
 const px=p=>p.x/10-50,pz=p=>50-p.y/10,haut=n=>.32+Math.pow((n||8)/30,2.2)*1.6;
 // une base : tour à trois étages, éclairée de l'intérieur
 const forme=new THREE.LatheGeometry([[.5,0],[.46,.3],[.33,.34],[.29,.7],[.15,.74],[.11,1],[0,1]].map(a=>new THREE.Vector2(...a)),4).rotateY(Math.PI/4).toNonIndexed();forme.computeVertexNormals();
 const mat=new THREE.MeshLambertMaterial({color:'#fff'});mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vH;uniform float uPousse;').replace('#include <begin_vertex>','#include <begin_vertex>\nvH=position.y;transformed.y*=clamp(uPousse*2.-length(instanceMatrix[3].xz)/70.,.02,1.);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor*(.35+.9*smoothstep(.15,1.,vH));')};
 let tours=null,B=[],LU=[];const M=new THREE.Matrix4(),C=new THREE.Color(),lampe=new THREE.Color('#ffb63d'),eteint=new THREE.Color('#38597c');
 function batir(l){if(tours){scene.remove(tours);tours.dispose()}B=l;tours=new THREE.InstancedMesh(forme,mat,Math.max(1,l.length));tours.count=l.length;tours.frustumCulled=false;
  l.forEach((p,i)=>{const h=haut(p.niv),w=.34+.3*(p.niv||8)/30;tours.setMatrixAt(i,M.makeScale(w,h,w).setPosition(px(p),0,pz(p)));tours.setColorAt(i,lampe)});scene.add(tours)}
 // fêtes : boule de neige et faisceau
 const boule=new THREE.SphereGeometry(1,24,16),pied=new THREE.CylinderGeometry(.85,1.05,.4,24),toit=new THREE.ConeGeometry(.42,1.1,4),rayon=new THREE.CylinderGeometry(.07,.2,8,12,1,true).translate(0,4,0),fetes=new THREE.Group();scene.add(fetes);
 const voile=(()=>{const c=document.createElement('canvas');c.width=4;c.height=128;const g=c.getContext('2d'),d=g.createLinearGradient(0,0,0,128);d.addColorStop(0,'#000');d.addColorStop(1,'#fff');g.fillStyle=d;g.fillRect(0,0,4,128);return new THREE.CanvasTexture(c)})();
 const TEINTE={go:'#6dffad',tot:'#ffd27a',autre:'#9fd0ff'};
 const etq=document.createElement('div');etq.id='etq';const fiche=document.createElement('p');fiche.id='fiche';fiche.hidden=true;let pins=[],choisi=null;
 const lum=new THREE.Mesh(rayon,new THREE.MeshBasicMaterial({map:voile,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));lum.visible=false;scene.add(lum);
 function placerFetes(F){fetes.clear();etq.replaceChildren();pins=F.map(o=>{const g=new THREE.Group(),t=TEINTE[o.etat],a=(f,m,y)=>{const e=new THREE.Mesh(f,m);e.position.y=y;g.add(e);return e};
   a(pied,new THREE.MeshLambertMaterial({color:'#d8433b',emissive:'#5a1210'}),.2);a(toit,new THREE.MeshLambertMaterial({color:t,emissive:t,emissiveIntensity:.8}),.95);
   a(boule,new THREE.MeshPhongMaterial({color:'#bfe6ff',transparent:true,opacity:.34,shininess:120,specular:'#fff',depthWrite:false}),1.15);
   a(rayon,new THREE.MeshBasicMaterial({map:voile,color:t,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}),0);
   g.position.set(px(o.p),0,pz(o.p));fetes.add(g);const b=document.createElement('button');b.type='button';b.className=o.etat;b.onclick=()=>api.surFete&&api.surFete(o.p);etq.append(b);return{...o,g,b}})}
 // caméra : cible au sol, distance, orientation ; plus on est près, plus on regarde à l'horizontale
 const incl=d=>.62+.36*borne((d-14)/110,0,1),V0={x:0,z:5,d:190,a:0},vue={...V0};let but=null,sale=true,L=1,H=1,anime=false,prev=0,lent=0,nb=0,ratio=Math.min(devicePixelRatio||1,1.75);
 const sonde=new THREE.PerspectiveCamera(34,1,.5,900),coins=[[-56,-51],[51,-51],[-56,55],[51,55]].map(([x,z])=>new V(x,0,z));let vu=[0,0,190];
 // distance à laquelle toute la carte tient dans le cadre
 const loin=()=>{if(vu[0]===L&&vu[1]===H)return vu[2];sonde.aspect=L/H;sonde.updateProjectionMatrix();let d=90;for(;d<420;d+=4){const e=incl(d);sonde.position.set(0,d*Math.sin(e),V0.z+d*Math.cos(e));sonde.lookAt(0,0,V0.z);sonde.updateMatrixWorld();if(coins.every(c=>{const q=c.clone().project(sonde);return Math.abs(q.x)<.98&&Math.abs(q.y)<.96}))break}vu=[L,H,d];return d};
 
 function poser(){vue.d=borne(vue.d,9,loin()*1.15);vue.x=borne(vue.x,-52,52);vue.z=borne(vue.z,-52,54);const e=incl(vue.d),r=vue.d*Math.cos(e);cam.position.set(vue.x+Math.sin(vue.a)*r,vue.d*Math.sin(e),vue.z+Math.cos(vue.a)*r);cam.lookAt(vue.x,0,vue.z);cam.updateMatrixWorld();scene.fog.near=vue.d*.95;scene.fog.far=vue.d*2.4+60}
 function aller(o){if(anime)but={...vue,...o};else{Object.assign(vue,o);but=null}sale=true}
 const pr=new V(),ecran=(x,y,z)=>{pr.set(x,y,z).project(cam);return pr.z<1?[(pr.x+1)/2*L,(1-pr.y)/2*H]:null};
 function etiquettes(){for(const q of pins){const e=ecran(q.g.position.x,2.6*q.g.scale.x,q.g.position.z);q.b.style.visibility=e&&e[0]>0&&e[0]<L&&e[1]>0?'':'hidden';if(e)q.b.style.transform=`translate(${Math.round(borne(e[0],50,L-50))}px,${Math.round(e[1])}px) translate(-50%,-100%)`}
  if(choisi){const e=ecran(px(choisi),haut(choisi.niv)+.3,pz(choisi));fiche.hidden=!e;if(e){const w=fiche.offsetWidth/2+8;fiche.style.transform=`translate(${Math.round(borne(e[0],w,L-w))}px,${Math.round(Math.max(e[1]-10,fiche.offsetHeight+4))}px) translate(-50%,-100%)`}}else fiche.hidden=true}
 function dessiner(){poser();const k=borne(vue.d/60,.55,2.6);for(const q of pins)q.g.scale.set(k,k,k);lum.scale.set(k*.8,k*.9,k*.8);rendu.render(scene,cam);etiquettes()}
 function boucle(t){requestAnimationFrame(boucle);if(document.hidden)return;const dt=Math.min(.1,(t-prev)/1000);prev=t;
  if(but){const f=1-Math.exp(-dt*5);let r=0;for(const i in but){const e=but[i]-vue[i];vue[i]+=e*f;r+=Math.abs(e)}if(r<.02){Object.assign(vue,but);but=null}sale=true}
  else if(anime&&!prise.size){vue.a+=dt*.05;sale=true}
  if(U.uPousse.value<1){U.uPousse.value=Math.min(1,U.uPousse.value+dt/1.4);sale=true}
  if(!sale){lent=nb=0;return}sale=false;dessiner();if(dt<.1){lent+=dt;if(++nb===40){if(lent/nb>.03&&ratio>.8){ratio*=.75;taille()}lent=nb=0}}}
 let premier=true;function taille(){const d=V0.d;L=fig.clientWidth;H=fig.clientHeight;if(!L||!H)return;const plein=premier||Math.abs(vue.d-d)<1;premier=false;cam.aspect=L/H;cam.updateProjectionMatrix();rendu.setPixelRatio(ratio);rendu.setSize(L,H,false);V0.d=loin();if(plein)vue.d=V0.d;sale=true}
 // gestes : glisser = déplacer, molette ou deux doigts = zoom, clic droit ou torsion = tourner
 const prise=new Map();let bouge=0,duo=null;const pas=()=>2*Math.tan(cam.fov*Math.PI/360)*vue.d/H;
 const glisse=(dx,dy)=>{const k=pas(),c=Math.cos(vue.a),s=Math.sin(vue.a),v=dy/Math.sin(incl(vue.d));vue.x-=(dx*c+v*s)*k;vue.z-=(-dx*s+v*c)*k;but=null;sale=true};
 const zoom=(f,cx=L/2,cy=H/2)=>{const a=vue.d;but=null;vue.d=borne(a*f,9,loin()*1.15);const k=1-vue.d/a;glisse(-(cx-L/2)*k,-(cy-H/2)*k)};
 const paire=()=>{const[a,b]=[...prise.values()];return{d:Math.hypot(a.x-b.x,a.y-b.y),r:Math.atan2(b.y-a.y,b.x-a.x),x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);if(!prise.size)bouge=0;prise.set(e.pointerId,{x:e.offsetX,y:e.offsetY,b:e.button});duo=prise.size===2?paire():null};
 cv.onpointermove=e=>{const p=prise.get(e.pointerId);if(!p)return;const dx=e.offsetX-p.x,dy=e.offsetY-p.y;bouge+=Math.abs(dx)+Math.abs(dy);p.x=e.offsetX;p.y=e.offsetY;
  if(prise.size===2&&duo){const n=paire();let r=n.r-duo.r;if(r>Math.PI)r-=2*Math.PI;if(r<-Math.PI)r+=2*Math.PI;glisse(n.x-duo.x,n.y-duo.y);zoom(duo.d/Math.max(20,n.d),n.x,n.y);vue.a+=r;duo=n}
  else if(p.b===2){vue.a-=dx*.006;but=null;sale=true}else if(bouge>6)glisse(dx,dy)};
 cv.onpointerup=cv.onpointercancel=e=>{const p=prise.get(e.pointerId);prise.delete(e.pointerId);duo=null;if(e.type==='pointerup'&&p&&p.b===0&&bouge<=6&&!prise.size)toucher(e.offsetX,e.offsetY)};
 cv.oncontextmenu=e=>e.preventDefault();cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(borne(e.deltaY,-150,150)*.0022),e.offsetX,e.offsetY)},{passive:false});
 cv.onkeydown=e=>{const k={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];if(k)glisse(...k);else if(e.key==='+')zoom(.75);else if(e.key==='-')zoom(1.33);else return;e.preventDefault()};
 function toucher(x,y){let m=null,d=26;for(const p of LU){const e=ecran(px(p),haut(p.niv)*.5,pz(p));if(!e)continue;const v=Math.hypot(e[0]-x,e[1]-y);if(v<d){d=v;m=p}}api.surBase&&api.surBase(m)}
 const hex=c=>'#'+c.getHexString();
 const api=window.C3={surBase:null,surFete:null,
  /** o : B toutes les bases, R celles à allumer (ou null), s la base choisie, teinte, F fêtes [{p,etat}], fiche [ligne, ligne] */
  maj(o){if(o.B!==B){batir(o.B);if(anime&&o.B.length)U.uPousse.value=0}LU=o.R||o.B;const on=o.R?new Set(o.R):null,t=C.set(o.teinte).clone();
   B.forEach((p,i)=>tours.setColorAt(i,on?(on.has(p)?t:eteint):lampe));if(tours.instanceColor)tours.instanceColor.needsUpdate=true;
   gs.globalCompositeOperation='source-over';gs.drawImage(grain,0,0);if(on){gs.fillStyle='#0c213a99';gs.fillRect(0,0,N,N)}gs.globalCompositeOperation='screen';
   const c=on?t:lampe,f=on?borne(60/Math.max(1,LU.length),.14,.6):.13,r=on?17:14,h=document.createElement('canvas');h.width=h.height=r*2;const g=h.getContext('2d'),d=g.createRadialGradient(r,r,0,r,r,r),q=v=>`rgba(${c.clone().convertLinearToSRGB().toArray().map(n=>Math.round(n*255))},${v})`;d.addColorStop(0,q(f));d.addColorStop(.4,q(f*.35));d.addColorStop(1,q(0));g.fillStyle=d;g.fillRect(0,0,r*2,r*2);
   for(const p of LU)gs.drawImage(h,p.x/1000*N-r,(1-p.y/1000)*N-r);tex.needsUpdate=true;
   const k=JSON.stringify(o.F.map(x=>[x.p.id,x.etat,x.p.x,x.p.y]));if(k!==api.kf){api.kf=k;placerFetes(o.F)}
   choisi=o.s||null;lum.visible=!!choisi;if(choisi){lum.position.set(px(choisi),0,pz(choisi));lum.material.color.set(o.teinte);fiche.replaceChildren(...o.fiche.map((x,i)=>{const e=document.createElement(i?'span':'b');e.textContent=x;return e}))}sale=true},
  heures(f){for(const q of pins){const x=f(q.p);if(q.b.textContent!==x[0]){q.b.textContent=x[0];q.b.setAttribute('aria-label',x[1])}}},
  voir(p,d=20){aller({x:px(p),z:pz(p),d:Math.min(vue.d,d)})},
  cadrer(l){if(!l.length)return api.tout();const m=(k,q)=>{const s=l.map(k).sort((a,b)=>a-b);return s[Math.floor((s.length-1)*q)]},x0=m(px,.15),x1=m(px,.85),z0=m(pz,.15),z1=m(pz,.85);aller({x:(x0+x1)/2,z:(z0+z1)/2,d:borne(Math.max((x1-x0)/Math.min(1,L/H),z1-z0)*1.9+16,22,V0.d)})},
  tout(){aller({...V0})},zoom:f=>zoom(f),anime(v){anime=v;if(!v&&but){Object.assign(vue,but);but=null}sale=true},teinte:hex};
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fig.classList.remove('relief');window.C3=null;dispatchEvent(new Event('c3'))});
 fig.prepend(cv);fig.append(etq,fiche);fig.classList.add('relief');new ResizeObserver(taille).observe(fig);taille();dispatchEvent(new Event('c3'));requestAnimationFrame(boucle);
}
