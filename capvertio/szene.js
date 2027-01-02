// Scroll-Szene der Startseite: echte Bewegung (AndyData, CC BY 4.0) und die dazu gerechnete Bahn am Modell des Unitree G1.
const B=document.getElementById('buehne'),L=B.querySelector('canvas'),M=document.getElementById('marke'),schritte=[...B.querySelectorAll('.schritt')];
const ruhig=matchMedia('(prefers-reduced-motion:reduce)'),schmal=matchMedia('(max-width:900px)');
const start=async()=>{
const [T,g,b,roh]=await Promise.all([import('./modell/three.module.js'),fetch('modell/g1.json').then(r=>r.json()),fetch('modell/bewegung.json').then(r=>r.json()),fetch('modell/g1.bin').then(r=>r.arrayBuffer())]);
const R=new T.WebGLRenderer({canvas:L,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.toneMapping=T.ACESFilmicToneMapping;
const W=new T.Scene(),K=new T.PerspectiveCamera(30,1,.1,30);K.up.set(0,0,1);
W.add(new T.HemisphereLight(0xcfe9ef,0x0a1218,1.5));
for(const [x,y,z,i,c] of [[2.5,3.5,4,3.2,0xffffff],[-3.5,-2,2.5,2.4,0x5eead4]]){const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);W.add(l)}
const gitter=new T.GridHelper(8,32,0x2c4250,0x17232c);gitter.rotation.x=Math.PI/2;W.add(gitter);
// Roboter
const G=Object.fromEntries(g.glieder.map(x=>{const o=new T.Group();
 for(const m of x.m){const geo=new T.BufferGeometry(),q=new Uint16Array(roh,m.o,m.e*3),p=new Float32Array(m.e*3);for(let i=0;i<p.length;i++)p[i]=q[i]/65535*(m.hi[i%3]-m.lo[i%3])+m.lo[i%3];
  const auf=n=>Math.ceil(n/4)*4,on=m.o+auf(m.e*6),oi=on+auf(m.e*3);
  geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('normal',new T.BufferAttribute(new Int8Array(roh,on,m.e*3),3,true));geo.setIndex(new T.BufferAttribute(new Uint16Array(roh,oi,m.i),1));
  const hell=m.c[0]>.5,s=new T.Mesh(geo,new T.MeshStandardMaterial({color:hell?0xaebcc4:0x2f3d47,roughness:.55,metalness:.35,transparent:true}));
  s.position.set(...m.u[0]);s.rotation.set(...m.u[1],'ZYX');o.add(s)}
 return [x.n,o]}));
const spalte=Object.fromEntries(b.spalten.map((n,i)=>[n,i])),achsen=[];
for(const j of g.gelenke){const o=G[j.k];if(!o||!G[j.p])continue;G[j.p].add(o);
 const u=new T.Quaternion().setFromEuler(new T.Euler(...j.u[1],'ZYX')),a=new T.Vector3(...(j.a||[0,0,1]));achsen.push({o,u,a,p:new T.Vector3(...j.u[0]),s:spalte[j.n]})}
const robo=new T.Group();robo.add(G.pelvis);W.add(robo);
const teile=[];robo.traverse(x=>x.isMesh&&teile.push(x));
const schuld=G.right_wrist_pitch_link,schuldteile=schuld.children.filter(x=>x.isMesh);
// Mensch: 15 Punkte
const P=b.gelenke,ix=n=>P.findIndex(x=>x.startsWith(n)),kn=[['left_upLeg','left_leg'],['left_leg','left_foot'],['left_foot','left_toes'],['right_upLeg','right_leg'],['right_leg','right_foot'],['right_foot','right_toes'],['left_upLeg','right_upLeg'],['left_arm','right_arm'],['left_arm','left_forearm'],['left_forearm','left_hand'],['right_arm','right_forearm'],['right_forearm','right_hand'],['left_upLeg','left_arm'],['right_upLeg','right_arm']].map(k=>k.map(ix)).filter(k=>k[0]>=0&&k[1]>=0);
const mensch=new T.Group(),mm=new T.MeshStandardMaterial({color:0xbdfbd9,emissive:0x1f6b47,roughness:.5,transparent:true}),kug=P.map((n,i)=>{const s=new T.Mesh(new T.SphereGeometry(/head/.test(n)?.085:.028,20,14),mm);mensch.add(s);return s}),
 st=kn.map(()=>{const s=new T.Mesh(new T.CylinderGeometry(.013,.013,1,10),mm);mensch.add(s);return s});W.add(mensch);
const mitte=[0,1].map(k=>b.mensch.reduce((s,f)=>s+(f[ix('left_upLeg')*3+k]+f[ix('right_upLeg')*3+k])/2,0)/b.mensch.length),V=()=>new T.Vector3(),oben=new T.Vector3(0,1,0);
const q=new T.Quaternion(),v=V(),w=V();
function stelle(f,acht,e){
 const i=Math.floor(f),t=f-i,n=b.mensch.length,i2=Math.min(i+1,n-1),H=b.mensch,mi=(a,k)=>a[i][k]*(1-t)+a[i2][k]*t;
 kug.forEach((s,k)=>s.position.set(mi(H,k*3)-mitte[0],mi(H,k*3+1)-mitte[1],mi(H,k*3+2)));
 st.forEach((s,k)=>{const a=kug[kn[k][0]].position,c=kug[kn[k][1]].position;s.position.copy(a).add(c).multiplyScalar(.5);v.copy(c).sub(a);s.scale.y=v.length();s.quaternion.setFromUnitVectors(oben,v.normalize())});
 const A=acht?b.acht:b.leer;G.pelvis.position.set(mi(A,0),mi(A,1),mi(A,2)+e*.5);
 G.pelvis.quaternion.set(A[i][3],A[i][4],A[i][5],A[i][6]).slerp(q.set(A[i2][3],A[i2][4],A[i2][5],A[i2][6]),t);
 for(const j of achsen){j.o.position.copy(j.p).multiplyScalar(1+e*.75);j.o.quaternion.copy(j.u);if(j.s!==undefined)j.o.quaternion.multiply(q.setFromAxisAngle(j.a,mi(A,j.s)))}
}
// Ablauf: je Schritt ein Zustand, dazwischen folgt alles dem Rollen
const Z=[ // mensch, menschX, roboX, robo, zerlegt, glut, azimut, höhe, abstand, blick z
 [1,0,.9,0,0,0,.35,.14,4.6,1.0],[1,.5,-.5,1,0,0,.2,.12,4.7,.95],[0,.9,0,1,0,0,-.45,.1,3.5,.74],[0,.9,0,1,1,1,-.95,.14,5,1.12],[0,.9,0,1,0,1,-.6,.1,3.4,.78]];
const weich=x=>x*x*(3-2*x);let bild=0,alt=0,sicht=false,lauf=0,zuletzt=-1,steht=false;
const gr=()=>{const r=L.getBoundingClientRect();R.setSize(r.width,r.height,false);K.aspect=r.width/r.height;schmal.matches?K.clearViewOffset():K.setViewOffset(r.width,r.height,-r.width*.2,0,r.width,r.height);K.updateProjectionMatrix();zuletzt=-1};
function zeichne(jetzt){
 lauf=sicht?requestAnimationFrame(zeichne):0;const dt=Math.max(0,Math.min(.1,(jetzt-alt)/1000||0));alt=jetzt;
 const h=innerHeight,ob=schmal.matches?h*.8:h*.5;let p=0;
 schritte.forEach((s,i)=>{const r=s.getBoundingClientRect(),m=r.top+r.height/2;if(m<ob)p=i;if(i&&m>=ob){const vr=schritte[i-1].getBoundingClientRect(),vm=vr.top+vr.height/2;if(vm<ob)p=i-1+weich(Math.max(0,Math.min(1,((ob-vm)/(m-vm)-.3)/.5)))}});
 if(ruhig.matches)p=Math.round(p);else if(!steht)bild+=dt*b.fps*.7;
 const n=b.mensch.length-1,pp=ruhig.matches?8:(bild%(2*n)),f=Math.min(pp>n?2*n-pp:pp,n-.001);
 if(ruhig.matches&&p===zuletzt)return;zuletzt=p;
 const i=Math.min(Math.floor(p),Z.length-2),t=p-i,z=Z[i].map((a,k)=>a*(1-t)+Z[i+1][k]*t);
 stelle(f,p>2.4,z[4]);mensch.visible=z[0]>.02;mm.opacity=z[0];mensch.position.x=z[1];robo.visible=z[3]>.02;robo.position.x=z[2];for(const s of teile)s.material.opacity=z[3];
 for(const s of schuldteile){s.material.emissive.setHex(0xff5a24);s.material.emissiveIntensity=z[5]*1.5}
 const d=z[8]*(schmal.matches?Math.max(1,.95/K.aspect):1);K.position.set(Math.sin(z[6])*d,Math.cos(z[6])*d,z[9]+z[7]*d);K.lookAt(0,0,z[9]);R.render(W,K);
 const an=z[5]>.85;M.hidden=!an;if(an){schuld.getWorldPosition(w).project(K);const r=L.getBoundingClientRect();const x=(w.x+1)/2*r.width,s=M.firstElementChild;M.style.transform=`translate(${x}px,${(1-w.y)/2*r.height}px)`;s.style.left=Math.min(0,r.width-x-s.offsetWidth-12)+'px'}
}
new ResizeObserver(gr).observe(L);gr();
new IntersectionObserver(e=>{sicht=e[0].isIntersecting;if(sicht&&!lauf){alt=performance.now();lauf=requestAnimationFrame(zeichne)}}).observe(B);
const A=document.getElementById('anhalten');if(!ruhig.matches){A.hidden=false;A.onclick=()=>{steht=!steht;A.setAttribute('aria-pressed',steht)}}
B.classList.add('bereit');
};
const beob=new IntersectionObserver(e=>{if(e[0].isIntersecting){beob.disconnect();start().catch(f=>{B.classList.add('ohne');console.warn('3D-Szene nicht verfügbar:',f)})}},{rootMargin:'600px'});beob.observe(B);
