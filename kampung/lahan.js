// Lahan tani: seluruh petak padi, jagung, bunga, kol, dan sawit ditanam, dirawat, lalu dipanen. Mandor memberi kerja, buruh tani ikut menggarap.
import {T,RINGAN} from './alat.js?v=6dcaa85e';
import {Tokoh} from './tokoh.js?v=6dcaa85e';
import {suaraNama} from './bicara.js?v=6dcaa85e';
import {Kerja} from './kerja.js?v=6dcaa85e';
import {rumputG,padiG,jagungG,bungaG,TUMBUHAN} from './nyata.js?v=6dcaa85e';
import {LADANG,KEBUNBUNGA,PUTAR} from './denah.js?v=6dcaa85e';
import {bukitT,tabrak} from './desa.js?v=6dcaa85e';
const PI=Math.PI,acak=(b=>()=>((b=Math.imul(b^b>>>15,1|b)+0x6D2B79F5|0)>>>0)/4294967296)(4411),hal=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},pilih=L=>L[Math.floor(Math.random()*L.length)];
// tiap tahap: [nama kerja, gerakan, yang dilakukan, suara mandor]
export const TANI={
 sawah:{n:'Sawah',b:'padi',T:[['Tanam padi','tanam','Tancapkan bibit padi di semua petak.','hari ini kita tandur, semua petak ya'],['Pupuk padi','pupuk','Tebar pupuk di semua petak. Setelah itu padinya menguning.','padinya perlu dipupuk, semua petak ya'],['Panen padi','padi','Sabit padi di semua petak.','padinya sudah kuning, ayo dipanen semua']]},
 jagung:{n:'Kebun jagung',b:'jagung',T:[['Tanam jagung','tanam','Tanam bibit jagung di semua bedengan.','lahannya kosong, ayo tanam jagung sampai belakang'],['Siram jagung','siram','Siram semua bedengan. Setelah itu jagungnya tinggi.','jagungnya haus, tolong siram semua'],['Panen jagung','padi','Petik jagung di semua bedengan.','jagungnya sudah tua, ayo dipetik semua']]},
 bunga:{n:'Kebun bunga',b:'bunga',T:[['Tanam bunga','tanam','Tanam bibit bunga di semua bedengan.','kita tanam bunga di semua bedengan ya'],['Siram bunga','siram','Siram semua bedengan. Setelah itu bunganya mekar.','bunganya perlu disiram semua'],['Petik bunga','padi','Petik bunga di semua bedengan.','bunganya sudah mekar, ayo dipetik']]},
 sayur:{n:'Kebun kol',b:'kol',T:[['Tanam kol','tanam','Naik ke bukit dan tanam bibit kol di semua undakan kol.','undakannya kosong, ayo tanam kol'],['Siram kol','siram','Siram semua kol. Setelah itu kolnya besar.','kolnya perlu disiram semua'],['Panen kol','kol','Potong kol di semua undakan kol.','kolnya sudah besar, ayo dipanen semua']]},
 sawit:{n:'Kebun sawit',b:'sawit',T:[['Tanam sawit','tanam','Tanam bibit sawit di semua blok.','lahannya kosong, kita tanam bibit di semua blok'],['Siram sawit','siram','Siram bibit di semua blok. Setelah itu sawitnya besar.','bibitnya perlu disiram, semua blok ya'],['Panen sawit','panen','Potong tandan pakai egrek di semua blok. Hasilnya masuk Dana Desa.','sawitnya sudah merah, ayo panen semua blok']]}};
const cp={celana:'bawah',sepatu:'sandal',wSepatu:'#8a5429'},ck={celana:'pendek',wCelana:'#6b7a4a',sepatu:'sandal',wSepatu:'#22252e'},
 co=(k,b,w,o)=>['cowo',{kulit:k,rambut:'cepak',baju:b,wBaju:w,...o}],ce=(b,w,h,wc)=>['cewe',{rambut:'hijab_segiempat',wHijab:h,baju:b,wBaju:w,...(b==='gamis'?{}:{celana:'bawah',wCelana:wc}),sepatu:'sandal',wSepatu:'#22252e'}];
const ORANG={
 sawah:[['Pak Karto',[-69.4,21.3],co('#9a6440','kemeja','#1450d2',{...cp,wCelana:'#7a1e35'})],['Mas Yanto',co('#c98d62','kaos','#d7261e',ck)],['Mbak Wati',ce('kemeja','#ff8fb0','#7f95ad','#22252e')]],
 jagung:[['Bu Tini',[-69.6,64.2],ce('gamis','#39b7a5','#ece4d8')],['Mas Dul',co('#9a6440','kaos','#ffd028',ck)],['Mbak Ning',ce('kemeja','#d7261e','#24252b','#2b3552')]],
 bunga:[['Bu Lastri',[-55.4,-54.6],ce('gamis','#7a4fd0','#c79a9a')],['Mbak Rini',ce('kemeja','#39b7a5','#ece4d8','#22252e')],['Mas Tejo',co('#c98d62','kaos','#1450d2',ck)]],
 sayur:[['Mang Ujang',[-46.4,64.9],co('#c98d62','jaket','#22252e',{...cp,wCelana:'#2b3552'})],['Mas Agus',co('#c98d62','kaos','#39b7a5',ck)],['Teh Euis',ce('kemeja','#ffd028','#7d1730','#22252e')]],
 sawit:[['Pak Bejo',[-146.3,-115.6],co('#9a6440','kemeja','#39b7a5',{celana:'chino',wCelana:'#22252e',sepatu:'bot',wSepatu:'#22252e'})],['Bang Ucok',co('#6d4329','kaos','#d7261e',{celana:'panjang',wCelana:'#2b3552',sepatu:'bot',wSepatu:'#22252e'})],['Mas Paijo',co('#9a6440','kemeja','#ffd028',{celana:'panjang',wCelana:'#22252e',sepatu:'bot',wSepatu:'#22252e'})]]};
export const BOS=Object.fromEntries(Object.entries(ORANG).map(([j,L])=>[j,{n:L[0][0],p:L[0][1]}]));
let CP;const caping=o=>{CP??=[new T.ConeGeometry(.27,.17,18,1,true),new T.MeshStandardMaterial({color:'#d9b778',roughness:.9,side:T.DoubleSide})];const m=new T.Mesh(...CP);m.position.set(0,.235,-.005);m.rotation.x=.05;m.castShadow=true;o.b.kepala.add(m)};
export const JATAH=3;// paling banyak petak yang dibantu tiap buruh
export class Lahan{
 // k: {S, simpan, label, kebun, kol, misi()}
 constructor(D,k){Object.assign(this,{D,k,F:{},NG:[],PN:null});const S=k.S().lahan??={};
  const petak=(L,s,r)=>L.map(([x,z,w,h])=>{const P=[];for(let u=-w/2+.55;u<w/2-.3;u+=s)for(let v=-h/2+.5;v<h/2-.3;v+=r)P.push([x+u+(acak()-.5)*.14,z+v+(acak()-.5)*.14,.86+acak()*.28,acak()*6]);return{P,c:[x,z]}});
  const bagi=(x0,z0,x1,z1,a,b,tp=0)=>{const w=(x1-x0)/a,h=(z1-z0)/b,L=[];for(let j=0;j<b;j++)for(let i=0;i<a;i++)L.push([x0+w*(i+.5),z0+h*(j+.5),w-tp,h-tp]);return L},rg=RINGAN?1.28:1;
  this.buat('sawah',petak(LADANG.slice(0,2).flatMap(q=>bagi(...q,3,2,.6)),.52*rg,.6*rg),[rumputG,1.55],[padiG,rg>1?1.14:1]);
  this.buat('jagung',petak(bagi(-83.7,46.2,-51.2,60.2,6,2),.74*rg,1.15),null,[jagungG,1]);
  this.buat('bunga',petak(bagi(...KEBUNBUNGA,4,3,.9),.56*rg,.62*rg),null,[bungaG,1.12],(k,c)=>c.setRGB(...[[1.05,1,1],[1.2,.86,.9],[.95,.92,1.25],[1.2,1.12,.8]][(k+Math.floor(k/4))%4]));
  {const{m,L}=k.kol,[cx,cz]=PUTAR.bukit,W=L.map(([x,y,z,s,r],i)=>({i,x:cx-x,z:cz-z,s,r,y,a:Math.atan2(cx-x+46.5,cz-z-80)})).sort((a,b)=>a.a-b.a),n=10,C=Array.from({length:n},(_,k)=>{const q=W.slice(Math.floor(k/n*W.length),Math.floor((k+1)/n*W.length));return{P:q.map(v=>[v.x,v.z,v.s,v.r,v.i,v.y,L[v.i][0],L[v.i][2]]),c:null}});for(const c of C){const y=Math.min(...c.P.map(p=>p[5])),R=c.P.filter(p=>p[5]<y+.2),q=R[Math.floor(R.length/2)];c.c=[q[0],q[1]]}this.F.sayur={C,kol:m}}
  {const f=k.kebun,A=f.pohon.map(([x,z],i)=>[x,z,1,0,i]).sort((a,b)=>b[1]-a[1]),C=[];for(let j=0;j<3;j++){const b=A.slice(Math.floor(j/3*A.length),Math.floor((j+1)/3*A.length)).sort((p,q)=>p[0]-q[0]);for(let i=0;i<4;i++){const P=b.slice(Math.floor(i/4*b.length),Math.floor((i+1)/4*b.length)),mx=P.reduce((a,p)=>a+p[0],0)/P.length,mz=P.reduce((a,p)=>a+p[1],0)/P.length,q=[...P].sort((a,b)=>Math.hypot(a[0]-mx,a[1]-mz)-Math.hypot(b[0]-mx,b[1]-mz))[0];C.push({P,c:[q[0],q[1]]})}}this.F.sawit={C,kebun:f}}
  for(const j in this.F){const F=this.F[j];F.j=j;F.n=F.C.length;const s=S[j];if(!s||!(s.s>=0&&s.s<3)||!Number.isInteger(s.ok))S[j]={s:2,ok:0};F.t=F.C.reduce((a,c)=>[a[0]+c.c[0]/F.n,a[1]+c.c[1]/F.n],[0,0]);F.R=Math.max(...F.C.map(c=>Math.hypot(c.c[0]-F.t[0],c.c[1]-F.t[1])));F.C.forEach((c,k)=>{c.k=k;c.v=this.arah(F,k);this.tulis(F,c)});this.segar(F)}}
 buat(j,C,muda,tua,warna){const n=C.reduce((a,c)=>a+c.P.length,0),B=([g,e])=>{const m=new T.InstancedMesh(g(),TUMBUHAN,n);m.receiveShadow=true;m.userData.e=e;this.D.add(m);return m},F=this.F[j]={C,tua:B(tua),muda:muda&&B(muda)};let i=0;const w=new T.Color;C.forEach((c,k)=>c.P.forEach(p=>{p[4]=i;if(warna){warna(k,w);F.tua.setColorAt(i,w)}i++}));
  const b=new T.Box3;for(const c of C)for(const p of c.P)b.expandByPoint(V.set(p[0],1,p[1]));for(const m of[F.tua,F.muda])if(m){m.boundingSphere=b.getBoundingSphere(new T.Sphere);m.boundingSphere.radius+=1.5}}
 st(j){return this.k.S().lahan[j]}
 sudah(j,k){return!!(this.st(j).ok>>k&1)}
 // tinggi tanaman yang dituju: 0 kosong, .35 bibit, .7 muda, 1 siap panen
 arah(F,k){const s=this.st(F.j),o=s.ok>>k&1;return s.s===0?o?.35:0:s.s===1?o?.7:.35:o?(F.kebun?.94:0):1}
 tulis(F,c){const v=c.v;if(F.kebun){const f=F.kebun;for(const p of c.P){f.tua[p[4]]=v>.7?hal(.62,1,v):0;f.muda[p[4]]=v>.7?0:v/.7}f.segar();return}
  if(F.kol){for(const p of c.P){const s=Math.max(.0001,p[2]*v);F.kol.setMatrixAt(p[4],M.compose(V.set(p[6],p[5],p[7]),Q.setFromAxisAngle(U,p[3]),K.set(s,s,s)))}return}
  const t=F.muda?hal(.66,1,v):v,m=F.muda?(v<.7?v/.7:1-hal(.85,1,v)):0;for(const[q,e]of[[F.tua,t],[F.muda,m]])if(q)for(const p of c.P){const s=Math.max(.0001,p[2]*e*q.userData.e);q.setMatrixAt(p[4],M.compose(V.set(p[0],F.dasar||0,p[1]),Q.setFromAxisAngle(U,p[3]),K.set(s,s,s)))}}
 segar(F){for(const q of[F.tua,F.muda,F.kol])if(q)q.instanceMatrix.needsUpdate=true}
 // petak k selesai digarap. Kembali true kalau semua petak sudah
 jadi(j,k){const s=this.st(j);s.ok|=1<<k;return s.ok===(1<<this.F[j].n)-1}
 maju(j){const s=this.st(j);s.s=(s.s+1)%3;s.ok=0;this.k.simpan()}
 // tanaman terdekat di petak k
 tanaman(j,k,p){let b=null;for(const q of this.F[j].C[k].P){const d=Math.hypot(q[0]-p.x,q[1]-p.z);if(!b||d<b[0])b=[d,q]}return b}
 // petak yang belum digarap di dekat pemain: [jarak, nomor, [x, z]]
 dekat(j,p){const F=this.F[j],r=F.kebun?2.9:1.5;let b=null;F.C.forEach((c,k)=>{if(this.sudah(j,k)||Math.hypot(c.c[0]-p.x,c.c[1]-p.z)>14)return;const[d,q]=this.tanaman(j,k,p);if(d<r&&(!b||d<b[0]))b=[d,k,[q[0],q[1]]]});return b}
 daftar(j){return this.F[j].C.map((c,k)=>({0:'petak',1:c.c,k,get ok(){return 0}}))}
 // ---- orang
 siapkan(j){const F=this.F[j];if(F.orang)return F.orang;const L=ORANG[j];F.orang=[];const satu=i=>{const q=L[i],[n]=q,[jk,g]=q[i?1:2],o=new Tokoh(jk,g),[x,z]=i?F.C[i*3%F.n].c:q[1];o.suara=suaraNama(n,jk);caping(o);o.root.position.set(x,i?bukitT(x,z):bukitT(x,z),z);this.D.add(o.root);const w={n,o,i,l:this.k.label('tani'+j+i,n,i?'':'Mandor'),t:i*1.5,jml:0};if(i)w.k=new Kerja(this.D,true);F.orang.push(w)};satu(0);setTimeout(()=>satu(1),200);setTimeout(()=>satu(2),420);return F.orang}
 bos(j){const w=this.siapkan(j)[0];return{o:w.o,n:w.n,kata:t=>{const e=w.l.firstChild;e.textContent=t;e.hidden=!t}}}
 mulai(j){for(const w of this.F[j].orang||[])w.jml=0}
 gerak(dt,wkt,p,kam){const mk=this.k.misi();
  for(const j in this.F){const F=this.F[j],d=Math.hypot(p.x-F.t[0],p.z-F.t[1])-F.R;
   if(d<70){let u=false;for(const c of F.C){const a=this.arah(F,c.k);if(Math.abs(a-c.v)>.004){c.w=(c.w||0)+dt;c.v+=Math.sign(a-c.v)*Math.min(Math.abs(a-c.v),dt*(a>.9?.16:.8));if(c.w>.06||a===c.v){c.w=0;this.tulis(F,c);u=true}}}if(u)this.segar(F)}
   if(d>26&&!F.orang)continue;const on=d<40;if(!F.orang)this.siapkan(j);
   for(const w of F.orang){const o=w.o,r=o.root,q=r.position;r.visible=on;if(!on){if(w.k){w.k.hentikan();w.ke=null}continue}o.jarak(Math.hypot(kam.x-q.x,kam.z-q.z));
    if(!w.i){const D=Math.hypot(p.x-q.x,p.z-q.z),h=D<7?Math.atan2(p.x-q.x,p.z-q.z):PI;putar(r,h,dt*5);o.gerak(dt,0,wkt+3);continue}
    let laju=0;const s=this.st(j),id=TANI[j].T[s.s][1];
    if(w.k.a){}else if((w.t-=dt)>0){}else if(w.ke==null){const kerja=mk&&mk.j===j&&w.jml<JATAH,C=F.C.filter(c=>!F.orang.some(v=>v.ke===c.k)&&(!kerja||!this.sudah(j,c.k)&&Math.hypot(c.c[0]-p.x,c.c[1]-p.z)>2.6));if(!C.length){w.t=1.5;continue_(o,dt,wkt,w);continue}
      const c=kerja?C.sort((a,b)=>Math.hypot(a.c[0]-q.x,a.c[1]-q.z)-Math.hypot(b.c[0]-q.x,b.c[1]-q.z))[0]:F.kol?C.sort((a,b)=>Math.hypot(a.c[0]-q.x,a.c[1]-q.z)-Math.hypot(b.c[0]-q.x,b.c[1]-q.z))[Math.random()*2|0]||C[0]:pilih(C);w.ke=c.k;w.kerja=kerja}
    else{const[x,z]=F.C[w.ke].c,ex=x-q.x,ez=z-q.z,l=Math.hypot(ex,ez);
     if(l>1.35){const v=(F.kebun?1.9:1.5)*dt;q.x+=ex/l*v;q.z+=ez/l*v;if(F.kebun)tabrak(q,.3);laju=.36;putar(r,Math.atan2(ex,ez),dt*6);w.macet=(w.macet||0)+dt;if(w.macet>40){w.ke=null;w.macet=0}}
     else{w.macet=0;const k=w.ke,sah=w.kerja&&mk&&mk.j===j;w.k.mulai(w.kerja?id:F.kebun||s.s===1?'siram':'padi',o,[x,z],-1,()=>{if(sah&&this.k.misi()===mk&&!this.sudah(j,k)){w.jml++;this.k.bantu(j,k)}},()=>{w.ke=null;w.t=w.kerja?1.6:2.5+Math.random()*4})}}
    const y=bukitT(q.x,q.z);q.y+=(y-q.y)*Math.min(1,dt*9);o.gerak(dt,laju,wkt+w.i*2);w.k.gerak(dt,wkt,o,w.k.a?w.k.a.id==='kol'?'padi':w.k.a.id:'',true)}}
  this.tamu(dt,wkt,p,kam,mk)}
 label(taruh,p){for(const j in this.F)for(const w of this.F[j].orang||[]){const q=w.o.root;if(q.visible&&Math.hypot(p.x-q.position.x,p.z-q.position.z)<(w.i?11:18))taruh(w.l,q.position,q.position.y+2.12);else w.l.style.display='none'}
  if(this.PN){const q=this.PN.o.root;if(q.visible&&this.PN.l.firstChild.textContent&&!this.PN.l.firstChild.hidden)taruh(this.PN.l,q.position,q.position.y+2.0*q.scale.y);else this.PN.l.style.display='none'}}
 // warga yang menunggu di tujuan antar pesanan dan ronda
 tamu(dt,wkt,p,kam,mk){const ada=mk&&(mk.j==='warung'||mk.j==='ronda'),t=ada&&mk.L[mk.i]?.[1];if(!t){if(this.PN&&(this.PN.sisa=(this.PN.sisa??3)-dt)<0)this.PN.o.root.visible=false;if(this.PN?.o.root.visible)this.PN.o.gerak(dt,0,wkt);return}
  const ku=mk.j+mk.i;if(this.PN?.ku!==ku){if(this.PN&&this.PN.o.root.visible&&Math.hypot(p.x-this.PN.o.root.position.x,p.z-this.PN.o.root.position.z)<9&&this.PN.ku.startsWith(mk.j)&&(this.PN.tg=(this.PN.tg||0)+dt)<3){this.PN.o.gerak(dt,0,wkt);return}
   const L=[co('#c98d62','kaos','#7a4fd0',ck),ce('gamis','#1450d2','#ece4d8'),co('#e9b48a','kemeja','#39b7a5',{...cp,wCelana:'#22252e'}),ce('kemeja','#ffffff','#7d1730','#22252e'),co('#9a6440','jaket','#6b7a4a',{celana:'panjang',wCelana:'#22252e'}),['cowo',{kulit:'#c98d62',rambut:'crop',baju:'kaos',wBaju:'#ffd028',celana:'pendek',wCelana:'#4f8fd6',sepatu:'sandal',wSepatu:'#d7261e'}],['cewe',{kulit:'#e9b48a',rambut:'kuncir',baju:'kaos',wBaju:'#ff8fb0',celana:'pendek',wCelana:'#7a1e35',sepatu:'sandal',wSepatu:'#1450d2'}]],SU=['cowo','ibu','bapak','cewe','bapak','anak','anak'],ke=(mk.acak??=Math.random()*7|0)+mk.i*(mk.j==='ronda'?2:3),[jk,g]=L[ke%7];if(!this.PN||this.PN.o.jk!==jk){if(this.PN){this.D.remove(this.PN.o.root);this.PN.o.buang()}const l=this.PN?.l||this.k.label('penerima','');this.PN={o:new Tokoh(jk,g),l};this.D.add(this.PN.o.root)}else this.PN.o.dandan(g);const o=this.PN.o.root;this.PN.o.suara=SU[ke%7];o.scale.setScalar(SU[ke%7]==='anak'?.72:1);o.position.set(t[0]+.2,0,t[1]+(mk.j==='ronda'?-1.5:-1.25));tabrak(o.position,.35);o.position.y=bukitT(o.position.x,o.position.z);this.PN.ku=ku;this.PN.tg=0;this.PN.l.firstChild.hidden=true}
  const o=this.PN.o,q=o.root.position;this.PN.sisa=3;const d=Math.hypot(p.x-q.x,p.z-q.z);o.root.visible=d<45;if(!o.root.visible)return;o.jarak(Math.hypot(kam.x-q.x,kam.z-q.z));if(d<9)putar(o.root,Math.atan2(p.x-q.x,p.z-q.z),dt*5);o.gerak(dt,0,wkt+1)}
 kataTamu(t){const q=this.PN;if(!q)return;const e=q.l.firstChild;e.textContent=t;e.hidden=false;q.o.lambai=1.3;clearTimeout(e.t);e.t=setTimeout(()=>e.hidden=true,2800);return q.o.suara}
}
const V=new T.Vector3,K=new T.Vector3,U=new T.Vector3(0,1,0),Q=new T.Quaternion,M=new T.Matrix4,putar=(r,h,k)=>{r.rotation.y+=Math.atan2(Math.sin(h-r.rotation.y),Math.cos(h-r.rotation.y))*Math.min(1,k)},continue_=(o,dt,wkt,w)=>{o.gerak(dt,0,wkt+w.i);w.k.gerak(dt,wkt,o,'',true)};
