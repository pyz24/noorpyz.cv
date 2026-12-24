// Bacaan sholat: Al-Fatihah tiap rakaat, surah pendek juz 30, dan bacaan tiap gerakan.
// Ayat: rekaman qari Mishary Rashid Alafasy dari cdn.islamic.network. Bacaan gerakan (versi Syafi'i): rekaman mNamaz, github.com/mmuminovic/mNamaz-assets.
import {QURAN} from './quran.js?v=90e90f86';
// pasangan surah rakaat pertama dan kedua, urut seperti di mushaf
const PS=[[93,112],[97,108],[99,112],[103,108],[105,106],[107,108],[109,112],[110,112],[111,112],[113,114],[97,112],[108,112],[103,110],[106,111]];
export const surahUntuk=(b,r)=>r>2?0:PS[Math.abs(b|0)%PS.length][r-1];
const BIS=QURAN[1][2][0];
// urutan ayat satu kali berdiri: [arab, latin, detik, nomor rekaman, nama]
const D=(f,a,l,d)=>[a,l,d,f,''],TK=D('allahu-ekber','اللهُ أَكْبَرُ','Allāhu akbar',2.1);
// [arab, latin, detik, rekaman, nama]
const DOA={ihram:[TK],takbir:[TK],
 ruku:[D('subhane-rabijel-azim','سُبْحَانَ رَبِّيَ الْعَظِيْمِ','Subḥāna rabbiyal-‘aẓīm (3 kali)',8.4)],
 bangkit:[D('semiallahu-limen-hamideh','سَمِعَ اللهُ لِمَنْ حَمِدَهُ','Sami‘allāhu liman ḥamidah',3.1)],
 itidal:[D('rabbena-ve-lekel-hamd','رَبَّنَا وَلَكَ الْحَمْدُ','Rabbanā wa lakal-ḥamd',2.4)],
 sujud:[TK,D('subhane-rabijel-eala','سُبْحَانَ رَبِّيَ الْأَعْلَى','Subḥāna rabbiyal-a‘lā (3 kali)',6.9)],
 duduk:[TK,D('izmedju-dvije-sedzde-shafi','رَبِّ اغْفِرْ لِيْ وَارْحَمْنِيْ وَاجْبُرْنِيْ وَارْفَعْنِيْ وَارْزُقْنِيْ وَاهْدِنِيْ وَعَافِنِيْ وَاعْفُ عَنِّيْ','Rabbigfirlī warḥamnī wajburnī warfa‘nī warzuqnī wahdinī wa ‘āfinī wa‘fu ‘annī',14.1)],
 tahiyat:[TK,D('ettehijjatu-shafi','التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ …','Tahiyat: At-taḥiyyātul-mubārakātuṣ-ṣalawātuṭ-ṭayyibātu lillāh …',34.7)],
 akhir:[TK,D('ettehijjatu-shafi','التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ …','Tahiyat: At-taḥiyyātul-mubārakātuṣ-ṣalawātuṭ-ṭayyibātu lillāh …',34.7),D('salavati-shafi','اللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى اٰلِ مُحَمَّدٍ …','Shalawat: Allāhumma ṣalli ‘alā Muḥammad wa ‘alā āli Muḥammad …',26.8)],
 kanan:[D('esselamu-alejkum-ve-rahmetullah#0,4.1','السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ','As-salāmu ‘alaikum wa raḥmatullāh',4.1)],
 kiri:[D('esselamu-alejkum-ve-rahmetullah#4.4,8.4','السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ','As-salāmu ‘alaikum wa raḥmatullāh',4)]},JD=.35;
const UR=new Map,surah=s=>{if(UR.has(s))return UR.get(s);const f=k=>QURAN[k][2].map((q,i)=>[...q,QURAN[k][1]+i,QURAN[k][0]+(k===1?'':' ayat '+(i+1))]),L=[...f(1),['اٰمِيْنَ','Āmīn',1.6,0,'']];if(s)L.push([...BIS,1,QURAN[s][0]],...f(s));UR.set(s,L);return L};
// bangkit ke rakaat genap diawali takbir; sesudah tahiyat awal takbirnya sudah punya gerakan sendiri
const BC=new Map,berdiri=(s,r)=>{const k=s+'_'+r%2;if(!BC.has(k))BC.set(k,[...(r%2?[]:[TK]),...(s?surah(s):[['','Membaca Al-Fatihah pelan',12,0,'']])]);return BC.get(k)};
// urutan bacaan untuk satu gerakan [gerak, lama, rakaat, nama, surah]
export const urutan=g=>g[0]==='sedekap'?berdiri(g[4],g[2]):DOA[g[0]]||null;
export const lamaGerak=(g,r,s)=>(urutan([g,0,r,'',s])||[]).reduce((a,q)=>a+q[2]+JD,.5);
// bagian yang dikeraskan imam, untuk yang mendengar dari dekat
export const keras=(g,jahr)=>g[0]==='sedekap'?jahr&&g[4]?urutan(g):[TK]:/ihram|takbir|bangkit|kanan|kiri/.test(g[0])?urutan(g):/sujud|duduk|tahiyat|akhir/.test(g[0])?[TK]:null;
const alamat=n=>typeof n==='number'?`https://cdn.islamic.network/quran/audio/64/ar.alafasy/${n}.mp3`:`https://cdn.jsdelivr.net/gh/mmuminovic/mNamaz-assets@acba83c145e80c28ff7b88608ee408649709c2ef/audio/prayer/${n.split('#')[0]}.mp3`,potong=n=>typeof n==='string'&&n.includes('#')?n.split('#')[1].split(',').map(Number):null,kunciB=n=>typeof n==='string'?n.split('#')[0]:n;
// pemutar: bacaan berikutnya baru mulai setelah rekaman yang sekarang benar-benar habis
export class Ngaji{
 constructor(BY){this.BY=BY;this.B=new Map;this.k='';this.v=0;this.E=[];this.el={};this.no=0;addEventListener('click',()=>this.buka(),{capture:true})}
 // dipanggil dari ketukan, supaya HP mengizinkan suara. Dua pemutar bergantian supaya tidak ada jeda memuat
 buka(){if(this.E.length)return;for(let i=0;i<2;i++){const e=new Audio;e.preload='auto';e.muted=true;e.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';e.play().then(()=>{if(!e.n)e.pause();e.muted=false}).catch(()=>{e.muted=false});this.E.push(e)}}
 ambil(n){if(!n)return;const b=kunciB(n),h=typeof n;if(this.B.has(b)||this.el[h])return;const c=this.BY.c;if(!c)return;this.B.set(b,null);fetch(alamat(n)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(q=>new Promise((y,t)=>c.decodeAudioData(q,y,t))).then(q=>{this.B.set(b,q);if(this.B.size>70)for(const k of this.B.keys())if(typeof k==='number'&&k>7&&k!==b){this.B.delete(k);break}},()=>{this.B.delete(b);this.gg??={};if((this.gg[h]=(this.gg[h]||0)+1)>1)this.el[h]=true})}
 siapkan(L){for(const q of L||[])this.ambil(q[3])}
 get sibuk(){return !!this.k&&!this.usai}
 // kunci: penanda satu gerakan. L: urutan bacaan, e: detik sejak gerakan mulai, v: keras suara. Hasil: yang sedang dibaca
 maju(kunci,L,e,v){const kini=performance.now()/1000;if(kunci!==this.k){this.henti(true);this.k=kunci;this.L=L;this.usai=false;let i=0,t=0;while(i<L.length&&e>1.5&&e>t+L[i][2]*.7){t+=L[i][2]+JD;i++}this.i=i-1;this.habis=kini+.15;this.main=false;this.tg=0;if(i>=L.length)this.usai=true}
  if(this.G&&v!==this.v)this.G.gain.setTargetAtTime(v,this.BY.c.currentTime,.12);this.v=v;const n=this.L.length;
  if(this.main){if(kini<this.batas)return this.L[this.i];this.main=false;this.habis=kini}
  if(kini<this.habis)return this.L[Math.max(0,this.i)];if(this.i>=n-1){this.usai=true;return null}
  const q=this.L[this.i+1];for(let j=2;j<6;j++)this.ambil(this.L[this.i+j]?.[3]);if(q[3]&&v>0){this.ambil(q[3]);const b=this.B.get(kunciB(q[3]));if(b===null&&this.BY.c?.state==='running'){this.tg||=kini;if(kini-this.tg<6)return this.L[Math.max(0,this.i)]}}
  this.tg=0;this.i++;if(!q[3]||!(v>0)){this.habis=kini+q[2]+.1;return q}this.putar(q,kini);return q}
 selesai(no){if(no!==this.no||!this.main)return;this.main=false;this.habis=performance.now()/1000+.12}
 putar(q,kini){const n=q[3],b=this.B.get(kunciB(n)),p=potong(n),no=++this.no;this.main=true;
  if(b&&this.BY.c?.state==='running'){const c=this.BY.c;if(!this.G){this.G=c.createGain();this.G.gain.value=this.v;this.G.connect(this.BY.induk)}const s=this.s=c.createBufferSource(),g=this.g=c.createGain(),a=p?p[0]:0,l=p?Math.min(b.duration,p[1])-a:b.duration;g.gain.value=typeof n==='string'?1.7:1;s.buffer=b;s.connect(g);g.connect(this.G);s.onended=()=>this.selesai(no);s.start(0,a,l);this.batas=kini+l+1.5;return}
  if(!this.E.length){this.batas=kini+q[2];return}
  const u=alamat(n)+(p?`#t=${p[0]},${p[1]}`:''),e=this.E.find(x=>x.n===u)||this.E.find(x=>x!==this.kini)||this.E[0];if(e.n!==u){e.n=u;e.src=u}this.kini=e;e.muted=false;try{e.volume=Math.min(1,this.v)}catch{}this.batas=kini+q[2]+10;e.onended=e.onpause=()=>this.selesai(no);e.onerror=()=>{e.n='';if(no===this.no)this.batas=performance.now()/1000+q[2]};e.play().catch(()=>{if(no===this.no)this.batas=performance.now()/1000+q[2]});
  const m=this.L[this.i+1]?.[3],w=this.E.find(x=>x!==e);if(m&&w){const y=potong(m),z=alamat(m)+(y?`#t=${y[0]},${y[1]}`:'');if(w.n!==z){w.onended=w.onpause=w.onerror=null;w.n=z;w.src=z;w.load()}}}
 // berhenti di tengah: suaranya mengecil dulu, tidak putus mendadak
 henti(){if(!this.k)return;this.k='';this.no++;this.main=false;this.usai=true;const s=this.s,g=this.g,c=this.BY.c;if(s&&g&&c)try{g.gain.setTargetAtTime(0,c.currentTime,.08);s.stop(c.currentTime+.4)}catch{}this.s=this.g=null;if(this.kini){this.kini.onpause=this.kini.onended=null;this.kini.pause();this.kini=null}}
}
