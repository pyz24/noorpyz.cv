// Penjaga warung dan adegan jajan: pesan, disiapkan, disodorkan, lalu dimakan atau diminum.
import {T,Tumpuk,TANAHLIAT,KILAP,bola,kapsul,tabung,donat,kotakB,putar} from './alat.js?v=e6ca7bf3';
import {Tokoh,AWAL} from './tokoh.js?v=e6ca7bf3';
import {halangan} from './desa.js?v=e6ca7bf3';
const PI=Math.PI,JARAK=1.12;
// x, z, arah hadap, sisi kamera, karakter, dandanan
export const PENJUAL={
 warung:[-22.95,-11.05,PI/2,1,'cewe',{rambut:'kerudung',baju:'gamis',wBaju:'#39b7a5'}],
 kafe:[27.15,-7.5,-PI/2,1,'cowo',{rambut:'rapi',baju:'kemeja',wBaju:'#22252e',celana:'chino',wCelana:'#c9a878'}],
 resto:[27.15,10.5,-PI/2,-1,'cewe',{rambut:'kuncir',baju:'kemeja',wBaju:'#d7261e',celana:'chino',wCelana:'#22252e'}],
 angkringan:[-26.9,7.65,0,1,'cowo',{rambut:'peci',baju:'kaos',wBaju:'#ffd028',celana:'bawah',wCelana:'#7a1e35',sepatu:'sandal',wSepatu:'#8a5429'}],
 alun:[-9.6,10.75,0,1,'cowo',{rambut:'poni',baju:'kaos',wBaju:'#d7261e',celana:'pendek',wCelana:'#c9a878',sepatu:'sandal',wSepatu:'#22252e'}],
 bioskop:[25.7,-22.75,0,-1,'cewe',{rambut:'bob',baju:'kaos',wBaju:'#d7261e',celana:'panjang',wCelana:'#22252e'}]};
// sudut lengan: atas x y z, bawah x z
const POSE={cowo:{sedot:[-.44,.23,.01,-1.99,.57],sodor:[-.95,.22,.14,-.26,.15],mulut:[-1.33,.45,.2,-1.67,.15],pegang:[.01,-.03,.01,-1.31,.29],kiri:[-.09,.37,-.01,-1.11,.19],sendok:[-.06,.25,.19,-1.31,.15]},
 cewe:{sedot:[-.49,.43,-.17,-2.02,.36],sodor:[-1.24,.62,-.03,-.03,.27],mulut:[-1.49,.31,-.17,-1.6,.37],pegang:[-.33,-.02,-.3,-1.31,.45],kiri:[-.26,-.07,-.09,-1.13,.61],sendok:[-.33,-.01,-.17,-1.32,.6]}};
const campur=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u),lengan=(k,s,q)=>{const m=s==='R'?1:-1;k('lenganA'+s,q[0],q[1]*m,q[2]*m);k('lenganB'+s,q[3],0,q[4]*m);k('jari'+s,0,0,.55*m)};
const halus=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
// ---- makanan dan minuman. isi menyusut tiap suapan, suap adalah potongan yang dibawa ke mulut
const KACA=new T.MeshStandardMaterial({color:'#eaf7ff',roughness:.08,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide}),AIR=new T.MeshStandardMaterial({vertexColors:true,roughness:.2,transparent:true,opacity:.93}),UAP=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.3,depthWrite:false});
const tumpuk=(f,b=TANAHLIAT)=>{const t=new Tumpuk;f(t);return t.jadi(b)},cincin=(n,r,f)=>{for(let i=0;i<n;i++){const a=i*2.4,q=r*Math.sqrt((i+.5)/n);f(Math.cos(a)*q,Math.sin(a)*q,i)}};
function gelas(w,atas){return()=>{const g=new T.Group,isi=new T.Group;isi.add(tumpuk(t=>{t.isi(tabung(.041,.034,.115,20),w,{p:[0,.0575,0]});if(atas)t.isi(tabung(.0425,.041,.03,20),atas,{p:[0,.105,0]})},AIR));isi.position.y=-.066;
 const es=tumpuk(t=>cincin(4,.024,(x,z,i)=>t.isi(kotakB(.022,.022,.022,.004),'#f4fbff',{p:[x,.045+i%2*.012,z],r:[i,i*2,.4]})));const k=new T.Mesh(tabung(.047,.038,.15,24,true),KACA);k.renderOrder=2;g.add(isi,es,k,tumpuk(t=>{t.isi(tabung(.038,.038,.008,20),'#dfeef5',{p:[0,-.072,0]});t.isi(tabung(.0055,.0055,.24,8),'#d7261e',{p:[-.004,.045,-.016],r:[-.16,0,0]})}));return{g,isi,es,cara:'sedot'}}}
function cangkir(w,luar){return()=>{const g=new T.Group,isi=new T.Group;isi.add(tumpuk(t=>t.isi(tabung(.04,.034,.05,20),w,{p:[0,.025,0]})));isi.position.y=-.022;g.add(isi,tumpuk(t=>{t.isi(putar([[.0,-.04],[.034,-.04],[.044,-.01],[.047,.04],[.042,.04],[.038,-.005],[.0,-.02]]),luar);t.isi(donat(.022,.006),luar,{p:[.056,0,0]})}));return{g,isi,cara:'teguk',uap:1}}}
function piring(f,suap,o={}){return()=>{const g=new T.Group,isi=new T.Group;isi.add(tumpuk(f));g.add(isi);const w=o.warna||'#ffffff';if(o.mangkuk){g.add(tumpuk(t=>{t.isi(putar([[0,-.035],[.045,-.035],[.05,-.022],[.092,.04],[.085,.04],[.045,-.014],[0,-.014]]),w);t.isi(donat(.089,.004),o.garis||'#d7261e',{p:[0,.038,0],r:[PI/2,0,0]})},KILAP));isi.position.y=.012}else if(o.daun){g.add(tumpuk(t=>t.isi(kotakB(.2,.008,.17,.003),'#3f8f3a')));isi.position.y=.006}else{g.add(tumpuk(t=>{t.isi(putar([[0,-.012],[.06,-.012],[.115,.012],[.112,.017],[.06,-.003],[0,-.003]]),w);t.isi(donat(.108,.003),o.garis||'#1450d2',{p:[0,.015,0],r:[PI/2,0,0]})},KILAP));isi.position.y=.002}
 return{g,isi,suap:tumpuk(suap),cara:'suap',sendok:!!o.sendok,uap:o.uap,naik:o.mangkuk?.085:.062}}}
const sendok=w=>t=>{t.isi(bola(12,8),'#d5dbe2',{p:[0,0,.035],s:[.017,.006,.024]});t.isi(kotakB(.008,.004,.11,.0015),'#d5dbe2',{p:[0,.008,-.035],r:[.12,0,0]});t.isi(bola(10,8),w,{p:[0,.012,.035],s:[.017,.013,.019]})},potong=(w,s=[.026,.018,.022])=>t=>t.isi(bola(10,8),w,{p:[0,0,.03],s});
const sate=(n,w,w2,kecil=1)=>t=>{for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.034;t.isi(tabung(.0025,.0025,.2,5),'#d9b67a',{p:[x,.014,.01],r:[PI/2,0,0]});for(let j=0;j<4;j++)t.isi(bola(9,7),j%2?w:w2,{p:[x,.016,-.075+j*.034],s:[.015*kecil,.013*kecil,.018]})}},tusuk=(w,w2)=>t=>{t.isi(tabung(.0025,.0025,.17,5),'#d9b67a',{r:[PI/2,0,0]});for(let j=0;j<3;j++)t.isi(bola(9,7),j%2?w:w2,{p:[0,0,.02+j*.031],s:[.015,.014,.018]})};
const nasi=(t,x=0,z=0,s=1)=>{t.isi(bola(16,10),'#fffdf4',{p:[x,.012,z],s:[.056*s,.036*s,.05*s]});cincin(14,.045*s,(a,b,i)=>t.isi(kapsul(.0028,.006),'#ffffff',{p:[x+a,.046*s-(a*a+b*b)*8,z+b],r:[1.4,i,i]}))};
const goreng=(w,w2,n=5,s=[.034,.02,.026])=>t=>cincin(n,.062,(x,z,i)=>{t.isi(bola(11,8),i%2?w:w2,{p:[x,.02+(i%3)*.012,z],s,r:[.2*i,i,0]});for(let j=0;j<4;j++)t.isi(bola(6,5),w2,{p:[x+Math.cos(j*2)*.024,.026+(i%3)*.012,z+Math.sin(j*2)*.018],s:.006})});
const BENDA={
 'Teh poci':cangkir('#8a4a1c','#9a5230'),'Es kopi susu':gelas('#b98a5e','#5b3018'),'Teh tarik':gelas('#c98a55','#f0d9bd'),'Es teh':gelas('#a9551c'),'Es dawet':gelas('#cfa06a','#fff3df'),
 'Tahu aci':piring(goreng('#e0a94f','#fff3d6',6,[.028,.022,.028]),potong('#e0a94f')),
 'Nasi lengko':piring(t=>{nasi(t);cincin(9,.05,(x,z,i)=>t.isi(kotakB(.016,.014,.016,.003),i%2?'#d99a45':'#6b3d20',{p:[x,.05-(x*x+z*z)*8,z],r:[i,i,0]}));cincin(10,.075,(x,z,i)=>t.isi(kapsul(.003,.02),i%2?'#6fbf4a':'#f3f0d8',{p:[x,.03,z],r:[1.4,i,0]}))},sendok('#f6e2bd'),{sendok:1,garis:'#d7261e'}),
 'Sate kambing':piring(sate(5,'#5b2a16','#7a3b1c'),tusuk('#5b2a16','#7a3b1c'),{garis:'#d7261e'}),
 'Sate usus':piring(sate(4,'#c98a4f','#a8682f',.8),tusuk('#c98a4f','#a8682f'),{daun:1}),
 'Roti bakar':piring(t=>{for(let i=0;i<4;i++){t.isi(kotakB(.052,.024,.075,.007),'#d9984a',{p:[-.05+i%2*.06,.016+(i>1?.026:0),i>1?.006:0],r:[0,.12*i,0]});t.isi(kotakB(.046,.004,.068,.0015),'#5b2a16',{p:[-.05+i%2*.06,.03+(i>1?.026:0),i>1?.006:0],r:[0,.12*i,0]})}},t=>{t.isi(kotakB(.036,.018,.045,.005),'#d9984a',{p:[0,0,.03]});t.isi(kotakB(.03,.004,.04,.0015),'#5b2a16',{p:[0,.011,.03]})}),
 'Pisang goreng':piring(t=>{for(let i=0;i<4;i++)t.isi(kapsul(.017,.075),i%2?'#d9942f':'#e8b04a',{p:[-.048+i*.032,.02+i%2*.008,0],r:[PI/2,0,.12*(i-1.5)]})},t=>t.isi(kapsul(.015,.035),'#e8b04a',{p:[0,0,.03],r:[PI/2,0,0]})),
 'Sauto Tegal':piring(t=>{t.isi(tabung(.076,.05,.03,24),'#c9853a',{p:[0,.002,0]});cincin(12,.06,(x,z,i)=>t.isi(kapsul(.004,.022),['#fff3d6','#6fbf4a','#f0cf8a'][i%3],{p:[x,.019,z],r:[1.5,i,0]}))},sendok('#d9984a'),{mangkuk:1,sendok:1,uap:1}),
 'Bakso':piring(t=>{t.isi(tabung(.076,.05,.03,24),'#d9b27a',{p:[0,.002,0]});cincin(5,.055,(x,z)=>t.isi(bola(14,10),'#a87c58',{p:[x,.02,z],s:.022}));cincin(9,.066,(x,z,i)=>t.isi(kapsul(.003,.03),i%2?'#ffe9a8':'#6fbf4a',{p:[x,.019,z],r:[1.5,i,0]}))},sendok('#a87c58'),{mangkuk:1,sendok:1,uap:1,garis:'#1450d2'}),
 'Popcorn':()=>{const g=new T.Group,isi=new T.Group;isi.add(tumpuk(t=>cincin(26,.052,(x,z,i)=>{t.isi(bola(7,6),i%3?'#fff6d8':'#ffe08a',{p:[x,.012+(.0027-x*x-z*z)*9,z],s:[.014,.012,.014]})})));isi.position.y=.075;g.add(isi,tumpuk(t=>{for(let i=0;i<16;i++){const a=i/16*PI*2,b=a+PI/16;t.isi(kotakB(.024,.16,.004,.0015),i%2?'#d7261e':'#ffffff',{p:[Math.sin(b)*.052,0,Math.cos(b)*.052],r:[.09,b,0]})}t.isi(tabung(.046,.044,.006,16),'#ffffff',{p:[0,-.076,0]});t.isi(tabung(.054,.05,.04,16),'#ffe08a',{p:[0,.055,0]})}));return{g,isi,suap:tumpuk(t=>{t.isi(bola(8,6),'#fff6d8',{p:[0,0,.03],s:.014});t.isi(bola(8,6),'#ffe08a',{p:[.014,.004,.026],s:.012})}),cara:'suap'}},
 'Sosis bakar':piring(t=>{for(let i=0;i<3;i++){const x=(i-1)*.045;t.isi(kapsul(.015,.11),'#b5432a',{p:[x,.018,0],r:[PI/2,0,0]});for(let j=0;j<4;j++)t.isi(kotakB(.03,.004,.005,.001),'#6b2414',{p:[x,.033,-.04+j*.026],r:[0,.5,0]})}t.isi(kapsul(.004,.12),'#ffd028',{p:[0,.036,.0],r:[0,0,PI/2]})},t=>{t.isi(tabung(.0025,.0025,.14,5),'#d9b67a',{p:[0,0,-.02],r:[PI/2,0,0]});t.isi(kapsul(.015,.055),'#b5432a',{p:[0,0,.05],r:[PI/2,0,0]})}),
 'Mendoan':piring(t=>{for(let i=0;i<4;i++)t.isi(kotakB(.095,.009,.075,.003),i%2?'#e3b050':'#d29a3c',{p:[(i%2-.5)*.03,.008+i*.01,(i>1?.5:-.5)*.02],r:[.04*i,.35*i,.03]});cincin(6,.05,(x,z,i)=>t.isi(kapsul(.0025,.008),'#3f8f3a',{p:[x,.047,z],r:[1.5,i,0]}))},t=>{t.isi(kotakB(.045,.008,.04,.003),'#e3b050',{p:[0,0,.03]})},{garis:'#3f8f3a'}),
 'Gorengan':piring(goreng('#d9942f','#eab959',7),potong('#d9942f'),{warna:'#ffd028',garis:'#d7261e'}),
 'Nasi kucing':piring(t=>{nasi(t,0,0,.95);t.isi(bola(12,8),'#c0392b',{p:[.03,.04,.015],s:[.022,.01,.018]});t.isi(kapsul(.008,.03),'#a0642f',{p:[-.02,.045,.01],r:[PI/2,0,.6]})},sendok('#fffdf4'),{daun:1,sendok:1})};
const MINUM=/^(Teh|Es )/;export const minuman=n=>MINUM.test(n);
// ---- urutan waktu dalam detik
const W={balik:.55,ambil:1.45,hadap:1.6,sodor:1.95,terima:2.45,pindah:2.8,mulai:3.35,suap:1.05,n:3},HABIS=W.mulai+W.suap*W.n,TUTUP=HABIS+1.1;
const A=new T.Vector3,B=new T.Vector3,C=new T.Vector3,pasanganTangan=(o,s,v)=>{o.b['lenganB'+s].getWorldPosition(A);o.b['tangan'+s].getWorldPosition(v);return v.add(A.subVectors(v,A).normalize().multiplyScalar(.085))};
export class Jajan{
 constructor(D,{label,taruh,selesai}){Object.assign(this,{D,taruh,selesai,aktif:null,P:{}});for(const j in PENJUAL){const[x,z]=PENJUAL[j];halangan.push({x,z,r:.3})}
  this.l=label('penjual','');this.l.firstChild.style.cssText='white-space:normal;width:max-content;max-width:min(230px,34vw)';this.lewati=document.createElement('button');this.lewati.className='b w';this.lewati.textContent='Lewati';this.lewati.hidden=true;this.lewati.style.cssText='position:fixed;z-index:7;right:max(18px,env(safe-area-inset-right));bottom:calc(20px + env(safe-area-inset-bottom))';this.lewati.addEventListener('click',()=>this.tutup());document.body.append(this.lewati)}
 penjual(j){if(!this.P[j]){const[x,z,r,,jk,gaya]=PENJUAL[j],o=new Tokoh(jk,{...AWAL[jk],...gaya});o.root.position.set(x,0,z);o.root.rotation.y=r;this.D.add(o.root);this.P[j]=o}return this.P[j]}
 // ucapan singkat di luar adegan jajan
 ucap(j,t){if(this.aktif)return;this.kata(t);this.u={j,t:2.6}}
 kata(t){const e=this.l.firstChild;e.textContent=t;e.hidden=!t}
 mulai(j,nama,s){this.tutup();this.u=null;s.aksi=null;const o=this.penjual(j),r=PENJUAL[j][2],b=(BENDA[nama]||BENDA['Tahu aci'])(),q=s.root.position;b.g.visible=false;b.g.rotation.order='YXZ';b.g.scale.setScalar(1.3);this.D.add(b.g);if(b.suap){b.suap.visible=false;b.suap.rotation.order='YXZ';b.suap.scale.setScalar(1.3);this.D.add(b.suap)}if(b.uap){b.kabut=[0,1,2].map(()=>{const m=new T.Mesh(bola(8,6),UAP);b.g.add(m);return m})}
  s.joget=s.lambai=0;this.aktif={j,nama,s,o,b,t:0,r,dari:[q.x,q.z],ke:[PENJUAL[j][0]+Math.sin(r)*JARAK,PENJUAL[j][1]+Math.cos(r)*JARAK],kata:0};s.pose=k=>this.posePembeli(k);o.pose=k=>this.posePenjual(k);this.kata(`${nama} satu, siap!`);this.lewati.hidden=false}
 tutup(){const a=this.aktif;if(!a)return;this.aktif=null;a.s.pose=a.o.pose=null;for(const g of[a.b.g,a.b.suap])if(g){this.D.remove(g)}a.b.g.traverse(m=>{if(m.isMesh&&m.geometry.attributes.color)m.geometry.dispose()});a.b.suap?.geometry.dispose();a.s.root.position.set(a.ke[0],0,a.ke[1]);a.s.root.rotation.y=a.r+PI;this.kata('');this.lewati.hidden=true;a.o.lambai=1.2;this.selesai(a.nama,a.r)}
 // seberapa dekat tangan ke mulut, 0 sampai 1
 dekat(t){const u=(t-W.mulai)/W.suap;if(u<0||u>=W.n)return 0;const f=u%1;return halus(f/.32)*(1-halus((f-.62)/.3))}
 posePenjual(k){const a=this.aktif;if(!a)return;const t=a.t,p=POSE[a.o.jk],dua=a.b.cara==='suap';if(t>W.balik&&t<W.ambil){const g=Math.sin(t*13)*.12;lengan(k,'R',campur(p.pegang,p.sodor,.35+g));lengan(k,'L',campur(p.kiri,p.sodor,.3-g));k('kepala',.28)}else if(t>=W.ambil&&t<W.pindah){const u=halus((t-W.sodor)/.4);lengan(k,dua?'L':'R',campur(dua?p.kiri:p.pegang,p.sodor,u));if(dua)lengan(k,'R',campur(p.sendok,p.sodor,u));k('perut',.07*u);k('kepala',.1)}}
 posePembeli(k){const a=this.aktif;if(!a)return;const t=a.t,p=POSE[a.s.jk],c=a.b.cara;if(t<W.terima||t>HABIS+.35)return;if(t<W.pindah+.12){lengan(k,c==='suap'?'L':'R',p.sodor);if(c==='suap')lengan(k,'R',p.sodor);k('perut',.06);return}
  const d=this.dekat(t);if(c==='suap'){lengan(k,'L',p.kiri);lengan(k,'R',campur(p.sendok,p.mulut,d*(a.s.jk==='cewe'?.93:.8)));k('kepala',.2-.08*d)}else{lengan(k,'R',campur(p.pegang,c==='sedot'?p.sedot:p.mulut,c==='sedot'?d*.88:d));k('kepala',c==='sedot'?.2*d:-.2*d)}}
 // dipanggil setelah semua tokoh bergerak
 gerak(dt,wkt,p,kam){for(const j in PENJUAL){const[x,z,r]=PENJUAL[j],d=Math.hypot(p.x-x,p.z-z);if(d>30){if(this.P[j])this.P[j].root.visible=false;continue}const o=this.penjual(j);o.root.visible=true;o.jarak(Math.hypot(kam.x-x,kam.z-z));let ar=r;const a=this.aktif;if(a?.j===j)ar=a.t>W.balik&&a.t<W.hadap?r+2.5:r;else if(o.aksi)ar=o.root.rotation.y;else if(d<4)ar=r+Math.max(-1.1,Math.min(1.1,Math.atan2(Math.sin(Math.atan2(p.x-x,p.z-z)-r),Math.cos(Math.atan2(p.x-x,p.z-z)-r))));o.root.rotation.y+=(ar-o.root.rotation.y)*Math.min(1,dt*(a?.j===j?9:5));o.gerak(dt,0,wkt+x)}
  const a=this.aktif;if(!a){if(this.u&&(this.u.t-=dt)>0)this.taruh(this.l,this.P[this.u.j].root.position,2.02);else{this.u=null;this.l.style.display='none'}return}a.t+=dt;const{t,s,o,b}=a,q=s.root.position,u=halus(t/.5);
  q.set(a.dari[0]+(a.ke[0]-a.dari[0])*u,q.y*(1-u),a.dari[1]+(a.ke[1]-a.dari[1])*u);{const e=a.r+PI-s.root.rotation.y;s.root.rotation.y+=Math.atan2(Math.sin(e),Math.cos(e))*Math.min(1,dt*10)}s.kertas.visible=false;
  if(a.kata===0&&t>W.ambil+.3){a.kata=1;this.kata(`Ini ${a.nama[0].toLowerCase()+a.nama.slice(1)}nya, silakan!`)}if(a.kata===1&&t>W.pindah+.3){a.kata=2;this.kata('')}if(a.kata===2&&t>HABIS){a.kata=3;this.kata('Makasih, mampir lagi ya!');o.lambai=1.1}
  s.root.updateMatrixWorld(true);o.root.updateMatrixWorld(true);
  // benda ikut tangan
  const S=b.cara==='suap'?'L':'R',d=this.dekat(t),n=Math.max(0,(t-W.mulai)/W.suap);b.g.visible=t>W.ambil&&t<HABIS+.35;if(b.g.visible){pasanganTangan(o,S,B);pasanganTangan(s,S,C);const m=halus((t-W.pindah+.15)/.35);b.g.position.lerpVectors(B,C,m);b.g.position.y+=b.cara==='suap'?b.naik??.04:.015;b.g.rotation.y=(m>.5?s:o).root.rotation.y;if(b.cara==='suap'){const f=.075*(2*m-1);b.g.position.x-=Math.sin(a.r)*f;b.g.position.z-=Math.cos(a.r)*f}b.g.rotation.x=b.cara==='teguk'?-.75*d:b.cara==='sedot'?-.12*d:0}
  // isinya berkurang tiap suapan
  let sisa=1;for(let i=0;i<W.n;i++)sisa-=halus((n-i-.4)/.3)/W.n;sisa=Math.max(.001,sisa);if(b.cara==='suap'){const e=Math.max(.001,Math.min(1,sisa*1.02));b.isi.scale.set(.35+.65*e,.2+.8*e,.35+.65*e);b.isi.visible=sisa>.02}else{b.isi.scale.y=Math.max(.04,sisa);if(b.es)b.es.position.y=-.066+.075*(sisa-.35)}
  if(b.kabut)b.kabut.forEach((m,i)=>{const f=(wkt*.6+i/3)%1;m.position.set(Math.sin(wkt*2+i*2)*.012,.05+f*.13,Math.cos(wkt+i)*.01);m.scale.setScalar((.012+f*.018)*Math.sin(f*PI)*Math.min(1,sisa*2)+.0001)});
  if(b.suap){const f=n%1,di=t>W.mulai-.3&&t<HABIS&&(b.sendok||f<.55);b.suap.visible=di;if(di){pasanganTangan(s,'R',C);b.suap.position.copy(C);b.suap.rotation.y=s.root.rotation.y+PI*d;b.suap.rotation.x=0}}
  this.taruh(this.l,o.root.position,2.02);if(t>TUTUP)this.tutup()}
 // kamera dari samping, lalu mendekat ke pembeli waktu makan
 kamera(tp,tl,pt){const a=this.aktif,i=PENJUAL[a.j][3],r=a.r,m=halus((a.t-W.pindah-.15)/.8),x=Math.sin(r),z=Math.cos(r),sx=Math.cos(r)*i,sz=-Math.sin(r)*i,[X,Z]=a.ke,j1=pt?4.5:2.9,j2=pt?2.25:1.85;
  const ax=X-x*JARAK/2+sx*j1+x*.3,az=Z-z*JARAK/2+sz*j1+z*.3,bx=X+sx*j2*.86-x*j2*.5,bz=Z+sz*j2*.86-z*j2*.5;tp.set(ax+(bx-ax)*m,1.55+.42*m,az+(bz-az)*m);tl.set(X-x*JARAK/2*(1-m*.82),(pt?1.18:1.4)+.1*m,Z-z*JARAK/2*(1-m*.82))}
}
