// Sholat di mushola: jamaah bersama imam pada waktunya, memilih imam di luar waktu itu, atau sholat sendiri. Bacaan tidak disuarakan.
import {T} from './alat.js?v=3fa70b1f';
import {Tokoh} from './tokoh.js?v=3fa70b1f';
import {TEMPAT} from './denah.js?v=3fa70b1f';
import {SHOLAT,jadwal,waktuKini,teksJam,susun,lama,cariGerak,terlewat} from './waktu.js?v=3fa70b1f';
export {SHOLAT,teksJam};
const PI=Math.PI,[MX,MZ]=TEMPAT.mushola,FL=.49,saf=(i,k)=>[MX-4.7+k*1.175,MZ-3.0+i*1.25];
export const diMushola=p=>Math.abs(p.x-MX)<5.4&&Math.abs(p.z-MZ)<4.7;
// ---- pose badan: [pinggul, perut, dada, leher, kepala, paha, betis, kaki]
const BD={berdiri:[0,0,0,.05,.10,0,0,0],sedekap:[0,0,0,.10,.24,0,0,0],ruku:[1.20,.16,.10,-.06,-.02,-1.20,.02,0],sujud:[1.82,.18,.14,.02,-.10,-1.98,1.80,.92],duduk:[.03,.02,.02,.10,.22,-1.30,2.68,1.12]};
// ---- lengan hasil hitungan di badan asli, supaya telapak tepat di telinga, dada, lutut, lantai, dan paha: [bahu x,y,z, siku x,z]
export const LG={cowo:{berdiri:{R:[0.02,-0.57,0,-0.06,0.03]},takbir:{R:[-1.16,-0.33,0.61,-2.06,0.3]},sedekap:{R:[-0.1,0.51,-0.09,-1.31,0.57],L:[0.02,0.71,-0.41,-1.37,0.6]},ruku:{R:[-0.51,-0.29,-0.06,-0.23,0.64]},sujud:{R:[-1.25,0.03,-0.75,-1.89,0.03]},duduk:{R:[0.04,0.33,-0.06,-0.85,0.03]}},cewe:{berdiri:{R:[0.09,0.18,-0.06,-0.05,-0.09]},takbir:{R:[-1.27,-0.55,0.76,-1.9,0.3]},sedekap:{R:[-0.07,0.2,0.09,-1.2,0.6],L:[0.07,0.89,-0.62,-1.29,0.51]},ruku:{R:[-0.51,-0.36,-0.05,-0.21,0.57]},sujud:{R:[-1.29,0.07,-1.06,-1.81,0]},duduk:{R:[0.09,0.63,-0.06,-0.77,-0.32]}}};
const badanUntuk=g=>g==='ihram'||g==='takbir'||g==='itidal'||g==='berdiri'?'berdiri':g==='tahiyat'||g==='akhir'||g==='kanan'||g==='kiri'?'duduk':g;
const lenganUntuk=g=>g==='ihram'||g==='takbir'?'takbir':g==='itidal'?'berdiri':badanUntuk(g);
export const poseSholat=(k,g,jk)=>{const B=BD[badanUntuk(g)],l=lenganUntuk(g),A=LG[jk][l];k('pinggul',B[0]);k('perut',B[1]);k('dada',B[2]);k('leher',B[3],g==='kanan'?-.30:g==='kiri'?.30:0);k('kepala',g==='kanan'||g==='kiri'?.06:B[4],g==='kanan'?-.85:g==='kiri'?.85:0);
 for(const[S,m]of[['L',-1],['R',1]]){k('paha'+S,B[5],0,badanUntuk(g)==='duduk'?-m*.10:badanUntuk(g)==='sujud'?-m*.05:0);k('betis'+S,B[6]);k('kaki'+S,B[7]);if(A){const q=A[S]||A.R;k('lenganA'+S,q[0],q[1]*m,q[2]*m);k('lenganB'+S,q[3],0,q[4]*m);k('tangan'+S,l==='sujud'?-1.05:l==='duduk'?-.15:0);k('jari'+S,0,0,l==='berdiri'?m*.3:m*.08)}}};
// kaki atau lutut selalu menempel lantai, dan ujung kaki tidak bergeser
const V=new T.Vector3;export const tapak=o=>{const b=o.b,r=o.badan;r.position.y=r.position.z=0;r.rotation.x=0;r.updateMatrixWorld(true);const R=o.root.matrixWorld.clone().invert(),y=n=>V.setFromMatrixPosition(b[n].matrixWorld).applyMatrix4(R).y;const h=Math.min(y('kakiL'),y('betisL'),y('kakiR'),y('betisR'));y('kakiR');const z=V.z;r.position.y=(o.angkat||0)+.066-h;r.position.z=.01-z};
export const lepasTapak=o=>{o.pose=null;o.lambat=0;o.badan.position.z=0;o.sholat=null};
// baju sholat: mukena untuk perempuan, sarung kalau celananya pendek, dan alas kaki dilepas
const bajuS=(g,jk)=>jk==='cewe'?{...g,rambut:'hijab_pashmina',wHijab:'#ece4d8',baju:'gamis',wBaju:'#ffffff',sepatu:'sandal'}:{...g,...(g.celana==='pendek'?{celana:'bawah',wCelana:'#22252e'}:0),sepatu:'sandal'};
const tanpaSandal=o=>{o.isi.traverse(m=>{if(m.name==='sandal')m.visible=false})};
const pakaiS=(o,g)=>{if(o.bajuS)return;o.bajuS=g;o.dandan(bajuS(g,o.jk));tanpaSandal(o)},lepasS=o=>{if(!o.bajuS)return;const g=o.bajuS;o.bajuS=null;o.dandan(g)};
// ---- orang mushola
const SR={celana:'bawah',sepatu:'sandal'},ORANG=[
 ['U','Ustaz Hasan','cowo',{rambut:'peci',wRambut:'#1f1512',baju:'koko',wBaju:'#ffffff',...SR,wCelana:'#22252e'}],
 ['N0','Pak Slamet','cowo',{kulit:'#c98d62',rambut:'peci',wRambut:'#1f1512',baju:'koko',wBaju:'#39b7a5',...SR,wCelana:'#7a1e35'}],
 ['N1','Mas Budi','cowo',{rambut:'klimis',baju:'koko',wBaju:'#1450d2',...SR,wCelana:'#6b7a4a'}],
 ['N2','Kang Asep','cowo',{kulit:'#f6cfae',rambut:'peci',wRambut:'#3b4fa8',baju:'koko',wBaju:'#22252e',...SR,wCelana:'#2b3552'}],
 ['W0','Bu Sri','cewe',{rambut:'hijab_pashmina',wHijab:'#ece4d8',baju:'gamis',wBaju:'#ffffff',sepatu:'sandal'}],
 ['W1','Mbak Ayu','cewe',{rambut:'hijab_pashmina',wHijab:'#c79a9a',baju:'gamis',wBaju:'#ffffff',sepatu:'sandal'}]];
export const namaOrang=i=>ORANG.find(q=>q[0]===i)?.[1];
const TAMU=[[0],[0,1],[],[0,1,2],[1],[],[0,2],[1,2]];// siapa yang sedang di mushola di luar jamaah utama, ganti tiap dua puluh menit
const KP=[4,5,3,6,2,7,1,8,0],UTAMA=1800;
const tempatN={U:[0,4],N0:[1,4],N1:[1,5],N2:[1,3],W0:[4,4],W1:[4,5]},SILA={U:[0,4],N0:[2,3],N1:[2,5],N2:[2,6],W0:[4,4],W1:[4,5]};
export class Sholat{
 // k: {saya, S, jaring, LW, mode(v), kabar, panel, tutup, hud, jam(), zona(), tanggal(), kirim}
 constructor(D,k){Object.assign(this,{D,k,P:null,J:null,aku:null,umum:-1});const e=this.e=document.createElement('div');e.id='ssh';e.hidden=true;e.innerHTML='<div><b></b><span></span></div><button class="b w">Berhenti</button>';e.lastChild.addEventListener('click',()=>this.berhenti());document.body.append(e)}
 waktu(){const d=this.k.tanggal(),h=this.k.jam(),ku=d.join()+this.k.zona();if(this.ku!==ku){this.ku=ku;this.jd=jadwal(...d,this.k.zona())}const w=waktuKini(this.jd,h);w.hari=new Date(Date.UTC(d[0],d[1]-1,d[2])).getUTCDay();w.jumat=w.n===1&&w.hari===5&&w.lewat<3600;return w}
 // jamaah utama bersama Ustaz: setengah jam pertama tiap waktu, mulai lagi tiap lima menit. Jumat sekali, dengan khutbah lebih dulu
 utama(w=this.waktu()){if(w.n<0)return null;if(w.jumat){const L=susun(2);if(w.lewat>300+lama(L)+40)return null;return{n:6,e:w.lewat-300,im:'U',khutbah:w.lewat<285}}if(w.lewat>=UTAMA)return null;return{n:w.n,e:w.lewat%300-60,im:'U'}}
 jamaah(){const u=this.utama();if(u){this.J=null;return u}const J=this.J;if(!J)return null;const e=(Date.now()-J.t0)/1000;if(e>lama(susun(SHOLAT[J.n][1]))+4){this.J=null;return null}return{n:J.n,e,im:J.im}}
 hadir(){if(this.utama())return[0,1,2];const h=this.k.jam();return h>22||h<3.6?[]:TAMU[(Math.floor(h*3)+this.k.tanggal()[2])%8]}
 // warga sungguhan yang sedang di mushola
 warga(){return[...this.k.LW.values()].filter(w=>w.o&&!w.mb&&diMushola(w.o.root.position))}
 nama(i){return i===this.k.jaring.id?'kamu':namaOrang(i)||this.k.LW.get(i)?.nama||'warga'}
 // ---- tombol di dekat pemain
 tombol(p){if(Math.abs(p.x-MX)>6||Math.abs(p.z-MZ)>10.5)return null;if(!diMushola(p))return[2.4,'Jadwal sholat',()=>this.papan()];const w=this.waktu(),j=this.jamaah();if(j)return[-1,`${SHOLAT[j.n][0]} berjamaah`,()=>this.ikut()];if(w.n>=0)return[-1,`Sholat ${SHOLAT[w.n][0]}`,()=>this.pilih(w.n)];if(w.dhuha)return[-1,'Sholat Dhuha',()=>this.sendiri(5)];return[.5,'Jadwal sholat',()=>this.papan()]}
 papan(){const w=this.waktu(),J=this.jd;this.k.mode('panel');this.k.hud();this.k.panel(`<h2>Jadwal sholat</h2><p>Hari ini untuk ${J.kota} dan sekitarnya.</p><table class="js">${J.jam.map((h,i)=>`<tr${i===w.n?' class="on"':''}><td>${i===1&&w.hari===5?'Jumat':SHOLAT[i][0]}</td><td>${teksJam(h)}</td><td>${i===1&&w.hari===5?2:SHOLAT[i][1]} rakaat</td></tr>`).join('')}</table><p>Setengah jam pertama ada jamaah bersama Ustaz Hasan. Setelah itu, imamnya dipilih dari yang hadir.</p><div class="bw"><button class="b" data-a="tutup">Oke</button></div>`)}
 // di luar jamaah utama: tanya siapa yang jadi imam, atau sholat sendiri kalau tidak ada orang lain
 pilih(n){const pr=this.k.S().jk==='cewe',N=this.hadir().map(i=>'N'+i),W=this.warga().filter(w=>!w.sh),L=[...(pr?[]:[[this.k.jaring.id,'Saya saja']]),...N.map(i=>[i,namaOrang(i)]),...W.filter(w=>w.jk==='cowo').map(w=>[w.id,w.nama])],ada=N.length+W.length;if(!ada){this.sendiri(n);return}if(!L.length){this.sendiri(n);return}
  this.k.mode('panel');this.k.hud();this.k.panel(`<h2>Siapa yang jadi imam?</h2><p>Ada ${ada} orang lain di mushola. Sholat ${SHOLAT[n][0]}, ${SHOLAT[n][1]} rakaat.</p><div class="sg im">${L.map(([i,m])=>`<button data-im="${i}" data-sn="${n}">${m.replace(/[<&]/g,'')}</button>`).join('')}</div><div class="bw"><button class="b w" data-im="-" data-sn="${n}">Sholat sendiri</button><button class="b w" data-a="tutup">Nanti dulu</button></div>`)}
 klik(b){if(!b.dataset.im)return false;const i=b.dataset.im,n=+b.dataset.sn;if(i==='-'){this.k.tutup();this.sendiri(n);return true}if(i==='ikut'){this.k.tutup();this.ikut();return true}if(i==='siap'){this.k.tutup();this.mulai(n,this.k.jaring.id);return true}if(i==='tolak'){this.k.tutup();this.k.kirim({t:'shn',ke:b.dataset.ke});return true}
  this.k.tutup();if(this.k.LW.has(i)){this.k.kirim({t:'sha',n,ke:i});this.k.kabar(`Menunggu jawaban ${this.nama(i)}`,3500)}else this.mulai(n,i);return true}
 mulai(n,im){this.J={n,t0:Date.now()+12000,im};this.k.kirim({t:'shm',n,im,d:12});this.ikut()}
 // ---- pesan dari HP lain
 terima(w,d){const ajak=d.t==='sha'||d.t==='shm',dekat=diMushola(this.k.saya().root.position)&&this.k.mode()==='main'&&!(ajak&&Date.now()-(w.ajk||0)<12000);if(ajak&&dekat)w.ajk=Date.now();
  if(d.t==='sh'){w.sh={n:d.n,m:d.m,t0:Date.now()-d.e*1000,im:d.im,at:Date.now()};if(d.im&&d.im!=='U'&&!this.J&&!this.utama()&&!d.m)this.J={n:d.n,t0:w.sh.t0,im:d.im}}
  if(d.t==='shx')w.sh=null;
  if(d.t==='shn'&&d.ke===this.k.jaring.id)this.k.kabar(`${w.nama} belum bisa jadi imam. Pilih yang lain, ya.`,3600);
  if(d.t==='sha'&&d.ke===this.k.jaring.id){if(!dekat||this.k.S().jk==='cewe'){this.k.kirim({t:'shn',ke:w.id});return}this.k.mode('panel');this.k.hud();this.k.panel(`<h2>Kamu diminta jadi imam</h2><p>${w.nama} mengajak sholat ${SHOLAT[d.n][0]} berjamaah, ${SHOLAT[d.n][1]} rakaat.</p><div class="bw"><button class="b" data-im="siap" data-sn="${d.n}">Siap</button><button class="b w" data-im="tolak" data-ke="${w.id}">Belum bisa</button></div>`)}
  if(d.t==='shm'&&!this.utama()){this.J={n:d.n,t0:Date.now()+d.d*1000,im:d.im};if(dekat){this.k.mode('panel');this.k.hud();this.k.panel(`<h2>Jamaah ${SHOLAT[d.n][0]} mau dimulai</h2><p>Imamnya ${this.nama(d.im)}.</p><div class="bw"><button class="b" data-im="ikut">Ikut</button><button class="b w" data-a="tutup">Nanti dulu</button></div>`)}}}
 // ---- pemain mulai sholat
 kosong(i,k){const[x,z]=saf(i,k),H=[...this.hadir().map(i=>'N'+i),...(this.utama()?['W0','W1']:[])];if(H.some(q=>tempatN[q][0]===i&&tempatN[q][1]===k||!this.jamaah()&&SILA[q][0]===i&&SILA[q][1]===k))return false;for(const w of this.k.LW.values())if(w.o&&w.sh&&Math.hypot(w.p[0]-x,w.p[1]-z)<.55)return false;for(const q of this.P||[])if(q.o?.root.visible&&q.tuju&&Math.hypot(q.tuju[0]-x,q.tuju[1]-z)<.55)return false;return true}
 letak(imam){const p=this.k.saya().root;let t=null;if(imam)t=saf(0,4);else{const pr=this.k.S().jk==='cewe';for(const i of pr?[4,5]:[1,2,3]){const k=KP.find(k=>this.kosong(i,k));if(k!==undefined){t=saf(i,k);break}}t??=saf(pr?5:3,4)}p.position.set(t[0],FL,t[1]);p.rotation.y=PI}
 ikut(){const j=this.jamaah();if(!j)return;const L=susun(SHOLAT[j.n][1]),imam=j.im===this.k.jaring.id,m=j.e>0?terlewat(L,j.e):0;this.aku={n:j.n,t0:Date.now()-j.e*1000,m,im:j.im,imam};this.siap(imam);if(m)this.k.kabar(`Kamu terlambat ${m} rakaat. Nanti disempurnakan setelah imam salam.`,4200)}
 sendiri(n){this.aku={n,t0:Date.now()+2500,m:0,im:'',imam:true,solo:true};this.siap(true)}
 siap(imam){const o=this.k.saya();this.k.sebelum();if(this.aku.solo){const t=[[2,4],[2,3],[3,4],[3,5],[2,6]].find(([i,k])=>this.kosong(i,k))||[3,4];const[x,z]=saf(...t);o.root.position.set(x,FL,z);o.root.rotation.y=PI}else this.letak(imam);pakaiS(o,this.k.S().gaya[o.jk]);this.k.mode('sholat');this.k.hud();this.e.hidden=false;this.kabari(1)}
 kabari(){const a=this.aku;this.tk=Date.now();if(a)this.k.kirim({t:'sh',n:a.n,m:a.m,e:+((Date.now()-a.t0)/1000).toFixed(1),im:a.im})}
 berhenti(selesai){const o=this.k.saya();if(!this.aku)return;this.aku=null;this.e.hidden=true;lepasTapak(o);lepasS(o);this.k.kirim({t:'shx'});this.k.mode('main');this.k.sesudah();this.k.hud();if(selesai)this.k.kabar('Sholat selesai. Alhamdulillah.',3000)}
 // gerak pada detik e; m = rakaat yang disempurnakan sendiri setelah imam salam
 static gerak(n,m,e){const N=SHOLAT[n][1],L=susun(N);if(!m)return e<0?['berdiri',0,0,'Menunggu dimulai']:cariGerak(L,e);const u=lama(L)-5.6;if(e<u)return cariGerak(L,Math.max(0,e));return cariGerak(susun(N,m>=N?0:N-m),e-u)}
 atur(o,g,dt){o.lambat=g[0]==='takbir'||g[0]==='ihram'?4.6:3.4;o.sholat=g[0];o.pose=k=>poseSholat(k,g[0],o.jk)}
 // dipanggil sebelum semua tokoh digerakkan
 sebelum(dt,p,kam){const now=Date.now(),d=Math.hypot(p.x-MX,p.z-MZ);
  for(const w of this.k.LW.values()){const s=w.sh;if(!w.o)continue;if(s&&now-s.at<15000&&diMushola(w.o.root.position)){const g=Sholat.gerak(s.n,s.m,(now-s.t0)/1000-(s.im&&s.im!==w.id?.7:0));if(g){pakaiS(w.o,w.gaya);w.o.root.rotation.y=PI;this.atur(w.o,g);continue}}if(w.o.sholat){lepasTapak(w.o);lepasS(w.o);w.sh=null}}
  const a=this.aku;if(a){const e=(now-a.t0)/1000,g=Sholat.gerak(a.n,a.m,e-(a.im&&!a.imam?.7:0)),o=this.k.saya();if(!g)this.berhenti(true);else{this.atur(o,g);o.root.rotation.y=PI;if(now-this.tk>6000)this.kabari();const[b,s]=this.e.firstChild.children,N=SHOLAT[a.n];const jd=`${N[0]}${a.solo?'':a.imam?', kamu imamnya':', imam '+this.nama(a.im)}`,ket=e<0?`${N[1]} rakaat. Mulai ${Math.ceil(-e)} detik lagi`:`Rakaat ${g[2]} dari ${N[1]}. ${g[3]}`;if(b.textContent!==jd)b.textContent=jd;if(s.textContent!==ket)s.textContent=ket}}
  this.orang(dt,d,kam);
  // pengumuman masuk waktu
  if((this.cw=(this.cw||0)+dt)>5){this.cw=0;const w=this.waktu();if(w.n>=0&&w.lewat<600&&this.umum!==w.n&&this.k.mode()==='main'){this.umum=w.n;this.k.kabar(`Sudah masuk waktu ${w.jumat?'Jumat':SHOLAT[w.n][0]}, ${teksJam(this.jd.jam[w.n])}. Yuk ke mushola`,5000)}}}
 orang(dt,d,kam){if(d>46){this.P?.forEach(q=>{if(q.o)q.o.root.visible=false});return}
  this.P??=ORANG.map(([i,n,jk])=>({i,n,o:null,jk}));const j=this.jamaah(),U=this.utama(),H=new Set(this.hadir().map(i=>'N'+i));if(U){H.add('U');H.add('W0');H.add('W1')}
  for(const q of this.P){const on=H.has(q.i)||j&&q.i===j.im;if(!on){if(q.o)q.o.root.visible=false;q.tuju=null;continue}if(!q.o){if(this.bt)continue;this.bt=1;setTimeout(()=>this.bt=0,120);const G=ORANG.find(v=>v[0]===q.i);q.o=new Tokoh(q.jk,G[3]);tanpaSandal(q.o);q.o.root.rotation.y=PI;this.D.add(q.o.root);const[x,z]=saf(...SILA[q.i]);q.o.root.position.set(x,FL,z)}
   const o=q.o,r=o.root;r.visible=true;o.jarak(Math.hypot(kam.x-r.position.x,kam.z-r.position.z));const im=j&&j.im===q.i,ikut=j&&!(j.im&&j.im!=='U'&&!U&&q.i==='U');let t=ikut?saf(...(im?[0,4]:tempatN[q.i])):saf(...SILA[q.i]),g=null,laju=0;
   if(j?.khutbah&&q.i==='U')t=[MX+1.5,MZ-3.2];q.tuju=t;const ex=t[0]-r.position.x,ez=t[1]-r.position.z,l=Math.hypot(ex,ez);
   if(l>.05){const v=Math.min(l,1.25*dt);r.position.x+=ex/l*v;r.position.z+=ez/l*v;laju=.32;const h=Math.atan2(ex,ez);r.rotation.y+=Math.atan2(Math.sin(h-r.rotation.y),Math.cos(h-r.rotation.y))*Math.min(1,dt*6);lepasTapak(o)}
   else{const h=j?.khutbah&&q.i==='U'?0:PI;r.rotation.y+=Math.atan2(Math.sin(h-r.rotation.y),Math.cos(h-r.rotation.y))*Math.min(1,dt*6);if(ikut&&!j.khutbah)g=j.e<-14&&U?['duduk']:j.e<0?['berdiri']:cariGerak(susun(SHOLAT[j.n][1]),j.e-(im?0:.5+q.i.charCodeAt(1)%3*.12));g??=j?.khutbah&&q.i==='U'?['itidal']:['duduk'];this.atur(o,g)}
   o.gerak(dt,laju,this.tw=(this.tw||0)+dt/6);if(o.sholat)tapak(o)}}
 sesudahGerak(){for(const w of this.k.LW.values())if(w.o?.sholat)tapak(w.o);if(this.aku)tapak(this.k.saya())}
 kamera(tp,tl,pt){const p=this.k.saya().root.position,s=p.x>MX+1.5?-1:1;tp.set(Math.max(MX-5.1,Math.min(MX+5.1,p.x+s*(pt?1.9:2.3))),FL+(pt?2.15:1.85),Math.min(MZ+4.3,p.z+(pt?3.6:2.9)));tl.set(p.x-s*(pt?.05:.3),FL+.72,p.z-(pt?.9:1.1))}
}
