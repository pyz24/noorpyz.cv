import {T,Tumpuk,TANAHLIAT,KILAP,bola,kapsul,tabung,donat,kotakB,putar,buang} from './alat.js?v=b32b28d2';
export const PILIHAN={
 kulit:['#f6cfae','#e9b48a','#c98d62','#94603f'],
 rambut:{cowo:[['ikal','Ikal'],['rapi','Belah pinggir'],['jabrik','Jabrik'],['peci','Peci']],cewe:[['panjang','Panjang'],['kuncir','Kuncir'],['bob','Bob'],['kerudung','Kerudung']]},
 wRambut:['#1f1512','#4a2a18','#8a4f28','#d9a24a','#b23a48','#3b4fa8'],
 baju:[['kaos','Kaos'],['kemeja','Kemeja'],['hoodie','Hoodie']],
 wBaju:['#1450d2','#d7261e','#ffd028','#39b7a5','#ff8fb0','#ffffff','#22252e','#7a4fd0'],
 celana:{cowo:[['panjang','Panjang'],['pendek','Pendek'],['bawah','Sarung']],cewe:[['panjang','Panjang'],['pendek','Pendek'],['bawah','Rok']]},
 wCelana:['#2b3552','#22252e','#c9a878','#6b7a4a','#7a1e35','#ffd028','#f3efe6','#4f8fd6'],
 sepatu:[['sneaker','Sneaker'],['sandal','Sandal'],['bot','Bot']],
 wSepatu:['#ffffff','#22252e','#d7261e','#1450d2','#8a5429','#ffd028','#ff8fb0','#39b7a5'],
 wHp:['#6d1230','#1b1d24','#e9e6df','#c9a45c','#2f4f8f','#4f7a63']};
export const AWAL={
 cowo:{kulit:'#e9b48a',rambut:'ikal',wRambut:'#1f1512',baju:'hoodie',wBaju:'#1450d2',celana:'panjang',wCelana:'#22252e',sepatu:'sneaker',wSepatu:'#ffffff',wHp:'#6d1230'},
 cewe:{kulit:'#f6cfae',rambut:'panjang',wRambut:'#4a2a18',baju:'kaos',wBaju:'#ff8fb0',celana:'bawah',wCelana:'#ffd028',sepatu:'sneaker',wSepatu:'#ffffff',wHp:'#6d1230'}};
const gelap=(w,k=.8)=>'#'+new T.Color(w).multiplyScalar(k).getHexString();
const terang=(w,k=.25)=>'#'+new T.Color(w).lerp(new T.Color('#fff'),k).getHexString();
const PI=Math.PI;
export class Tokoh{
 constructor(jk,gaya,nikah=false){this.jk=jk;this.root=new T.Group;this.badan=new T.Group;this.root.add(this.badan);this.fase=0;this.laju=0;this.hp=0;this.lambai=0;this.udara=0;this.joget=0;this.duduk=0;this.uang=0;this.dandan(gaya,nikah)}
 dandan(g,nikah=this.nikah){this.gaya={...g};this.nikah=nikah;buang(this.badan);this.badan.clear();const w=this.jk==='cewe';
  if(nikah)g={...g,baju:'nikah',celana:'bawah',wBaju:w?'#8f1d33':'#17120f',wCelana:w?'#5b2a16':'#5b2a16',sepatu:'bot',wSepatu:'#17120f',rambut:w?(g.rambut==='kerudung'?'kerudung':'sanggul'):'blangkon'};
  const K=g.kulit,kg=gelap(K,.86),R=g.wRambut,B=g.wBaju,C=g.wCelana,S=g.wSepatu;
  const grup=(x,y,z,isi,induk=this.badan,bahan=TANAHLIAT)=>{const q=new T.Group;q.position.set(x,y,z);const t=new Tumpuk;isi(t);q.add(t.jadi(bahan));induk.add(q);return q};
  // ---- kaki
  const kaki=s=>grup(s*.115,.56,0,t=>{
   const pjg=g.celana==='panjang',pdk=g.celana==='pendek';
   t.isi(kapsul(.082,.3),K,{p:[0,-.24,0]});
   if(pjg){t.isi(tabung(.118,.105,.44,18),C,{p:[0,-.2,0]});t.isi(donat(.1,.018),gelap(C,.85),{p:[0,-.41,0],r:[PI/2,0,0]})}
   if(pdk){t.isi(tabung(.122,.132,.24,18),C,{p:[0,-.1,0]});t.isi(donat(.125,.014),gelap(C,.85),{p:[0,-.215,0],r:[PI/2,0,0]})}
   if(g.sepatu==='sneaker'){t.isi(bola(),S,{p:[0,-.475,.05],s:[.108,.075,.175]});t.isi(tabung(.088,.1,.09),S,{p:[0,-.43,-.01]});t.isi(bola(),S==='#ffffff'?'#d9dde6':'#ffffff',{p:[0,-.525,.05],s:[.115,.036,.185]});
    for(const z of[.06,.1])t.isi(kapsul(.009,.07),S==='#ffffff'?'#9aa3b5':'#ffffff',{p:[0,-.41-(z-.06)*.7,z+.035],r:[0,0,PI/2]})}
   if(g.sepatu==='sandal'){t.isi(bola(),K,{p:[0,-.485,.05],s:[.085,.05,.15]});t.isi(bola(),S,{p:[0,-.53,.05],s:[.105,.028,.175]});t.isi(donat(.082,.02,PI),S,{p:[0,-.5,.09]})}
   if(g.sepatu==='bot'){t.isi(tabung(.1,.096,.2),S,{p:[0,-.4,0]});t.isi(bola(),S,{p:[0,-.48,.055],s:[.106,.08,.165]});t.isi(bola(),gelap(S,.6),{p:[0,-.53,.05],s:[.113,.03,.18]});t.isi(donat(.098,.016),terang(S,.2),{p:[0,-.31,0],r:[PI/2,0,0]})}
  });
  this.kakiKi=kaki(-1);this.kakiKa=kaki(1);
  // ---- badan
  this.torso=grup(0,.52,0,t=>{
   if(g.celana!=='bawah')t.isi(bola(),C,{p:[0,.06,0],s:[.232,.13,.178]});
   else if(w&&!nikah){t.isi(putar([[.19,.1],[.2,.06],[.3,-.12],[.345,-.24],[.335,-.25],[.18,-.02],[.0,.02]],32),C,{s:[1,1,.86]});for(let i=0;i<14;i++){const a=i/14*PI*2;t.isi(kapsul(.012,.24),gelap(C,.88),{p:[Math.sin(a)*.268,-.075,Math.cos(a)*.268*.86],r:[Math.cos(a)*-.42,0,Math.sin(a)*.42]})}}
   else{t.isi(putar([[.2,.1],[.225,.02],[.232,-.2],[.225,-.4],[.21,-.41],[.0,-.38]],28),C,{s:[1,1,.8]});const st=nikah?'#d6a452':terang(C,.35);for(let j=0;j<4;j++)t.isi(donat(.231,.008),st,{p:[0,-.02-j*.11,0],r:[PI/2,0,0],s:[1,.81,1]});if(nikah)for(let i=0;i<18;i++)for(let j=0;j<4;j++){const a=(i+(j%2)/2)/18*PI*2;t.isi(bola(8,6),'#d6a452',{p:[Math.sin(a)*.232,-.07-j*.095,Math.cos(a)*.186],s:.014})}}
   const lebar=w?.94:1;
   t.isi(putar([[.0,.0],[.2,.0],[.236,.03],[.232,.16],[.226,.3],[.215,.4],[.165,.47],[.09,.5],[.0,.505]],30),B,{p:[0,.06,0],s:[lebar,1,.78]});
   t.isi(tabung(.07,.08,.12),kg,{p:[0,.58,0]});
   if(g.baju==='kaos'){t.isi(donat(.085,.02),gelap(B,.82),{p:[0,.555,.005],r:[PI/2,0,0]});t.isi(donat(.233,.014),gelap(B,.85),{p:[0,.09,0],r:[PI/2,0,0],s:[lebar,.78,1]});
    const u=B==='#ffffff'?'#d7261e':'#ffffff';t.isi(bola(),u,{p:[-.028,.345,.163],r:[-.12,0,.7],s:[.034,.05,.014]});t.isi(bola(),u,{p:[.028,.345,.163],r:[-.12,0,-.7],s:[.034,.05,.014]});t.isi(bola(),u,{p:[0,.318,.17],s:[.03,.032,.012]})}
   if(g.baju==='kemeja'){for(const s of[-1,1])t.isi(kotakB(.11,.05,.03,.012),terang(B,.45),{p:[s*.055,.545,.085],r:[.5,s*.3,s*-.5]});t.isi(kotakB(.035,.42,.012,.005),terang(B,.3),{p:[0,.3,.183],r:[-.02,0,0]});for(let i=0;i<4;i++)t.isi(bola(10,8),'#fff',{p:[0,.44-i*.095,.193-(i===0?.02:0)],s:[.014,.014,.008]});t.isi(kotakB(.085,.085,.012,.005),gelap(B,.88),{p:[.11,.37,.158],r:[-.08,.4,0]})}
   if(g.baju==='hoodie'){t.isi(donat(.12,.05),gelap(B,.9),{p:[0,.545,-.035],r:[PI/2-.35,0,0],s:[1.05,1,1.15]});t.isi(bola(),gelap(B,.9),{p:[0,.5,-.15],s:[.13,.12,.075]});t.isi(kotakB(.24,.13,.03,.014),gelap(B,.88),{p:[0,.17,.175]});for(const s of[-1,1]){t.isi(kapsul(.009,.12),'#fff',{p:[s*.045,.43,.172],r:[-.12,0,s*.08]});t.isi(bola(8,6),'#fff',{p:[s*.05,.362,.185],s:.014})}t.isi(donat(.232,.024),gelap(B,.85),{p:[0,.08,0],r:[PI/2,0,0],s:[lebar,.78,1]})}
   if(g.baju==='nikah'){const e='#e2b659';t.isi(donat(.088,.022),e,{p:[0,.552,.005],r:[PI/2,0,0]});t.isi(donat(.236,.016),e,{p:[0,.075,0],r:[PI/2,0,0],s:[lebar,.78,1]});for(let i=0;i<5;i++)t.isi(bola(10,8),e,{p:[0,.46-i*.085,.18+(i?.008:-.012)],s:.016});for(const s of[-1,1])for(let i=0;i<11;i++){const k=i/10;t.isi(bola(10,8),'#fffaf0',{p:[s*(.13-.1*k*k),.5-k*.32,.14+Math.sin(k*2)*.055],s:.024})}t.isi(bola(),'#e0405a',{p:[0,.165,.2],s:.035})}
  });
  // ---- lengan
  const lengan=s=>{const q=grup(s*(w?.222:.238),.965,0,t=>{const pjg=g.baju!=='kaos';t.isi(kapsul(.055,.26),K,{p:[0,-.2,0]});t.isi(bola(),K,{p:[0,-.4,.005],s:[.062,.07,.06]});t.isi(bola(),K,{p:[s*-.045,-.375,.03],s:[.024,.038,.024]});
    if(pjg){t.isi(kapsul(.076,.22),B,{p:[0,-.165,0]});t.isi(donat(.066,.018),nikah?'#e2b659':gelap(B,.85),{p:[0,-.325,0],r:[PI/2,0,0]})}else{t.isi(kapsul(.084,.07),B,{p:[0,-.07,0]});t.isi(donat(.08,.012),gelap(B,.84),{p:[0,-.145,0],r:[PI/2,0,0]})}});
   q.rotation.z=s*.16;return q};
  this.lenKi=lengan(-1);this.lenKa=lengan(1);
  // ---- HP: Ipong 18 Promax burgundy (desain sendiri)
  const h=new T.Group,ht=new Tumpuk;ht.isi(kotakB(.105,.205,.02,.009),g.wHp||'#6d1230');ht.isi(kotakB(.093,.19,.006,.002),'#11131a',{p:[0,0,.0095]});ht.isi(kotakB(.08,.045,.008,.003),terang(g.wHp||'#6d1230',.18),{p:[0,.07,-.012]});for(const x of[-.024,0,.024])ht.isi(tabung(.0095,.0095,.01,14),'#15161c',{p:[x,.07,-.018],r:[PI/2,0,0]});
  h.add(ht.jadi(KILAP));h.position.set(-.012,-.435,.075);h.rotation.set(-1.25,0,0);h.visible=false;this.lenKa.add(h);this.ipong=h;
  const u=new T.Group;u.position.set(-.01,-.45,.1);u.rotation.set(-1.1,0,0);this.lenKa.add(u);this.kertas=u;this.pegang(this.uang);
  // ---- kepala
  this.kepala=grup(0,1.33,0,t=>{const r=.33;
   t.isi(bola(36,28),K,{s:[r,r*.97,r*.94]});
   for(const s of[-1,1]){if(g.rambut!=='kerudung'){t.isi(bola(),K,{p:[s*.325,-.04,-.01],s:[.045,.07,.045]});t.isi(bola(),kg,{p:[s*.343,-.04,.012],s:[.02,.04,.028]})}
    t.isi(bola(),'#ff8a80',{p:[s*.2,-.115,.232],r:[0,s*.62,0],s:[.05,.03,.012]});
    t.isi(bola(24,18),'#241812',{p:[s*.118,-.02,.283],r:[0,s*.36,0],s:[.04,w?.058:.053,.02]});t.isi(bola(12,8),'#ffffff',{p:[s*.118+.013,.004,.303],s:[.0135,.0155,.007]});t.isi(bola(12,8),'#ffffff',{p:[s*.118-.012,-.042,.299],s:[.0065,.007,.005]});
    t.isi(kapsul(.0105,.06),w?gelap(R,.9):R,{p:[s*.122,.088,.29],r:[0,s*.4,PI/2+s*(w?-.16:-.1)],s:[w?.8:1.25,1,1]});
    if(w)for(const q of[0,1])t.isi(kapsul(.005,.022),'#241812',{p:[s*(.153+q*.008),.012-q*.02,.279-q*.004],r:[0,0,s*(-.95-q*.25)]})}
   t.isi(bola(),kg,{p:[0,-.072,.313],s:[.022,.018,.018]});
   t.isi(donat(.042,.0078,PI*.8),w?'#c23a4c':'#8c3a34',{p:[0,-.118,.302],r:[.2,0,PI+PI*.1]});
   if(w&&g.rambut!=='kerudung')for(const s of[-1,1])t.isi(bola(10,8),'#ffd028',{p:[s*.335,-.115,.01],s:.018});
   rambut(t,g.rambut,R,B,nikah,w);
  });
 }
 pegang(n){this.uang=n;this.kertas.clear();if(n)this.kertas.add(uangKertas(n))}
 // dt detik; laju 0..1
 gerak(dt,laju,wkt){this.laju+=(laju-this.laju)*Math.min(1,dt*10);const L=this.laju;this.fase+=dt*(7.5+3*L)*L;const a=Math.sin(this.fase),n=Math.sin(wkt*2.1);
  this.kakiKi.rotation.x=a*.78*L;this.kakiKa.rotation.x=-a*.78*L;const rok=this.nikah||this.gaya.celana==='bawah';if(rok){this.kakiKi.rotation.x*=.6;this.kakiKa.rotation.x*=.6}
  this.lenKi.rotation.x=-a*.72*L+n*.03;const h=this.hp;this.lenKa.rotation.x=(a*.72*L-n*.03)*(1-h)-1.28*h-(this.lambai>0?2.55:0);this.lenKa.rotation.z=.16*(1-h)-.24*h+(this.lambai>0?.35+Math.sin(wkt*11)*.3:0);this.lambai=Math.max(0,this.lambai-dt);
  this.badan.position.y=Math.abs(Math.cos(this.fase))*.055*L;this.torso.scale.y=1+n*.008*(1-L);this.badan.rotation.x=L*.07;this.badan.rotation.z=a*.025*L;
  this.kepala.position.y=1.33+n*.006*(1-L);this.kepala.rotation.x=h*.2-L*.04;this.kepala.rotation.z=n*.018*(1-L);this.ipong.visible=h>.4;
  if(this.uang&&h<.4&&!this.lambai){this.lenKa.rotation.x=-1.05+a*.1*L;this.lenKa.rotation.z=.02}
  if(this.udara>.02){const k=this.udara;this.lenKi.rotation.x=-2.5*k;this.lenKa.rotation.x=-2.5*k;this.lenKi.rotation.z=-.35;this.lenKa.rotation.z=.35;this.kakiKi.rotation.x=-.75*k;this.kakiKa.rotation.x=.45*k}
  if(this.duduk){this.kakiKi.rotation.x=this.kakiKa.rotation.x=-1.42;this.badan.position.y=0;this.badan.rotation.x=0;if(this.duduk===2&&!h){this.lenKi.rotation.x=this.lenKa.rotation.x=-1.12;this.lenKi.rotation.z=.1;this.lenKa.rotation.z=-.1}else if(this.lambai<=0&&!h&&!this.uang){this.lenKi.rotation.x=this.lenKa.rotation.x=-.5}return}
  if(this.joget>0){this.joget-=dt;const j=wkt*8.4,s=Math.sin(j);this.lenKi.rotation.x=-1.5-s*1.1;this.lenKa.rotation.x=-1.5+s*1.1;this.lenKi.rotation.z=-.3;this.lenKa.rotation.z=.3;this.badan.rotation.z=s*.12;this.badan.rotation.y=Math.sin(j/2)*.45;this.badan.position.y=Math.abs(s)*.1;this.kakiKi.rotation.x=s*.35;this.kakiKa.rotation.x=-s*.35;this.kepala.rotation.z=-s*.12}else this.badan.rotation.y*=.85}
}
// uang permainan dengan desain sendiri, bukan tiruan uang asli
export const PECAHAN=[[5000,'#c98a3f'],[10000,'#8d6bc4'],[20000,'#4f9f6a'],[50000,'#3f86c9'],[100000,'#d1495b']];
const gu=new Map;export function uangKertas(n){if(!gu.has(n)){const w=(PECAHAN.find(p=>p[0]===n)||PECAHAN[0])[1],c=document.createElement('canvas');c.width=512;c.height=240;const x=c.getContext('2d');x.fillStyle=w;x.fillRect(0,0,512,240);x.strokeStyle='#fff';x.lineWidth=10;x.strokeRect(16,16,480,208);x.fillStyle='#ffffff40';for(let i=0;i<6;i++){x.beginPath();x.arc(420,120,20+i*16,0,7);x.lineWidth=3;x.strokeStyle='#ffffff70';x.stroke()}x.fillStyle='#fff';x.font='88px Anton, sans-serif';x.fillText(n/1000+' RIBU',42,130);x.font='bold 34px sans-serif';x.fillText('UANG KAMPUNG',44,190);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;gu.set(n,t)}
 const m=new T.Mesh(new T.PlaneGeometry(.3,.14),new T.MeshStandardMaterial({map:gu.get(n),side:T.DoubleSide,roughness:.8}));m.castShadow=true;return m}
function rambut(t,j,R,B,nikah,w){const g2=gelap(R,.82),r=.33;
 const topi=(sc,rx,th)=>t.isi(new T.SphereGeometry(r*sc,34,20,0,PI*2,0,th),R,{r:[rx,0,0]});
 const poni=(L)=>L.forEach(([x,y,z,a,b,c,rz=0,ry=0])=>t.isi(bola(),R,{p:[x,y,z],r:[0,ry,rz],s:[a,b,c]}));
 if(j==='ikal'){topi(1.06,-.42,PI*.5);const q=[[0,.33,.02,.13],[-.15,.29,.05,.12],[.15,.29,.05,.12],[-.08,.29,.17,.1],[.09,.29,.17,.1],[0,.25,.24,.09],[-.17,.21,.2,.085],[.17,.21,.2,.085],[-.27,.17,.08,.095],[.27,.17,.08,.095],[-.27,.2,-.09,.11],[.27,.2,-.09,.11],[0,.3,-.15,.14],[-.15,.25,-.2,.12],[.15,.25,-.2,.12],[-.29,.05,-.06,.08],[.29,.05,-.06,.08],[-.23,.05,-.2,.11],[.23,.05,-.2,.11],[0,.12,-.28,.12],[-.12,-.03,-.27,.1],[.12,-.03,-.27,.1]];q.forEach(([x,y,z,s])=>t.isi(bola(),R,{p:[x,y,z],s}))}
 if(j==='rapi'){topi(1.055,-.5,PI*.52);poni([[.07,.265,.18,.24,.085,.14,-.2],[-.17,.24,.17,.1,.075,.12,.5],[.24,.17,.13,.075,.1,.12,-.3],[-.29,.09,.05,.045,.13,.09],[.29,.08,.05,.045,.13,.09]]);t.isi(kapsul(.007,.2),g2,{p:[-.115,.337,.13],r:[1.25,0,.18]})}
 if(j==='jabrik'){topi(1.05,-.45,PI*.52);for(let i=0;i<26;i++){const a=i*2.4,k=.1+i/26*.95,x=Math.sin(k)*Math.cos(a),z=Math.sin(k)*Math.sin(a),y=Math.cos(k),d=new T.Vector3(x,y+.15,z-.12).normalize(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().add(new T.Vector3(.18,.1,.25)).normalize()));if(z>.62&&y<.55)continue;t.isi(tabung(.006,.078,.2,12),R,{p:[d.x*.38,d.y*.375,d.z*.36],r:[e.x,e.y,e.z]})}}
 if(j==='peci'){topi(1.03,-.62,PI*.5);t.isi(tabung(.262,.305,.2,36),'#14171f',{p:[0,.235,-.025],r:[-.1,0,0],s:[.98,1,1.06]});t.isi(bola(30,14),'#14171f',{p:[0,.332,-.036],r:[-.1,0,0],s:[.258,.03,.274]});t.isi(donat(.304,.012),'#e2b659',{p:[0,.145,-.016],r:[PI/2-.1,0,0],s:[.98,1.06,1]})}
 if(j==='blangkon'){topi(1.02,-.62,PI*.5);t.isi(new T.SphereGeometry(r*1.09,34,18,0,PI*2,0,PI*.44),'#4a2410',{p:[0,.03,-.01],r:[-.12,0,0]});t.isi(donat(.318,.034),'#6b3a1a',{p:[0,.125,-.022],r:[PI/2-.12,0,0],s:[1,1.04,1]});t.isi(bola(),'#6b3a1a',{p:[0,.05,-.36],s:[.075,.065,.06]});for(let i=0;i<16;i++)for(let k=0;k<3;k++){const a=(i+(k%2)/2)/16*PI*2,e=.72-k*.24;t.isi(bola(8,6),'#e2b659',{p:[Math.cos(a)*Math.sin(e)*.362,.03+Math.cos(e)*.362-Math.cos(a+PI/2)*0,Math.sin(a)*Math.sin(e)*.362-.02],s:.013})}}
 if(['panjang','kuncir','bob'].includes(j)){topi(1.06,-.36,PI*.52);
  poni([[-.13,.2,.235,.13,.09,.075,.35,-.35],[.1,.215,.24,.15,.085,.075,-.25,.3],[.25,.13,.15,.065,.12,.1,-.2],[-.265,.12,.15,.06,.12,.1,.2]]);
  if(j==='panjang'){t.isi(bola(28,20),R,{p:[0,-.14,-.17],s:[.32,.4,.18]});t.isi(bola(),R,{p:[0,-.42,-.18],s:[.25,.22,.13]});for(const s of[-1,1]){t.isi(bola(),R,{p:[s*.29,-.1,.03],s:[.07,.25,.1]});t.isi(bola(),R,{p:[s*.265,-.3,.06],r:[0,0,s*.12],s:[.062,.2,.075]});t.isi(bola(),R,{p:[s*.16,-.52,-.16],s:[.09,.12,.08]})}}
  if(j==='kuncir'){t.isi(donat(.062,.028),'#d7261e',{p:[0,.2,-.335],r:[.5,0,0]});t.isi(bola(),R,{p:[0,.18,-.42],s:[.12,.12,.12]});t.isi(bola(),R,{p:[0,.02,-.47],s:[.115,.2,.1]});t.isi(bola(),R,{p:[0,-.19,-.44],s:[.075,.16,.07]});for(const s of[-1,1])t.isi(bola(),R,{p:[s*.295,-.02,.06],s:[.04,.14,.055]})}
  if(j==='bob'){t.isi(bola(28,20),R,{p:[0,-.05,-.1],s:[.355,.3,.25]});for(const s of[-1,1]){t.isi(bola(),R,{p:[s*.3,-.1,.055],s:[.075,.19,.125]});t.isi(bola(),R,{p:[s*.285,-.22,.09],s:[.06,.075,.09]})}}
  if(!nikah&&j!=='kuncir')for(let i=0;i<5;i++){const a=i/5*PI*2;t.isi(bola(12,8),'#ffffff',{p:[-.265+Math.cos(a)*.034,.185+Math.sin(a)*.034,.205],s:[.026,.026,.016]});if(!i)t.isi(bola(12,8),'#ffc83d',{p:[-.268,.185,.218],s:.018})}}
 if(j==='sanggul'){topi(1.06,-.36,PI*.52);poni([[-.14,.22,.215,.14,.075,.075,.4,-.4],[.14,.22,.215,.14,.075,.075,-.4,.4],[-.29,.08,.08,.05,.13,.1],[.29,.08,.08,.05,.13,.1]]);t.isi(bola(28,18),R,{p:[0,.1,-.33],s:[.24,.19,.13]});for(let i=0;i<7;i++){const a=(i-3)*.3;t.isi(tabung(.006,.006,.22,8),'#e2b659',{p:[Math.sin(a)*.3,.33+Math.cos(a)*.1,-.12],r:[0,0,-a]});t.isi(bola(14,10),'#ffe08a',{p:[Math.sin(a)*.4,.36+Math.cos(a)*.18,-.12],s:[.042,.042,.026]});t.isi(bola(10,8),'#d7261e',{p:[Math.sin(a)*.4,.36+Math.cos(a)*.18,-.095],s:.015})}for(let i=0;i<12;i++)t.isi(bola(10,8),'#fffaf0',{p:[-.33-Math.sin(i/11*2)*.03,.08-i*.045,-.04+i*.012],s:.026})}
 if(j==='kerudung'){const W=nikah?'#fff4dc':B==='#ffffff'?'#ff8fb0':terang(B,.55),wg=gelap(W,.9);
  t.isi(new T.SphereGeometry(r*1.11,40,28,PI*.5+.86,PI*2-1.72,0,PI*.86),W,{});t.isi(new T.SphereGeometry(r*1.11,40,14,0,PI*2,0,.86),W,{r:[-.12,0,0]});
  t.isi(donat(.268,.034),W,{p:[0,-.005,.215],s:[1.02,1.12,.9],r:[-.08,0,0]});t.isi(putar([[.27,.16],[.31,.06],[.325,-.04],[.34,-.12],[.31,-.13],[.0,-.02]],34),W,{p:[0,-.36,.0],s:[1,1,.86]});t.isi(donat(.2,.032,PI),wg,{p:[0,-.27,.18],r:[.75,0,PI],s:[1.1,.6,1]});
  if(nikah)for(let i=-3;i<=3;i++){t.isi(tabung(.004,.03,.09+.02*(3-Math.abs(i)),10),'#e2b659',{p:[i*.062,.345-Math.abs(i)*.022,.2-Math.abs(i)*.018],r:[-.15,0,-i*.14]});t.isi(bola(10,8),'#fff',{p:[i*.066,.4-Math.abs(i)*.03,.19-Math.abs(i)*.018],s:.015})}}
}
