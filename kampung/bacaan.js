// Bacaan sholat: Al-Fatihah tiap rakaat, lalu surah pendek juz 30. Suaranya rekaman qari Mishary Rashid Alafasy, diputar langsung dari cdn.islamic.network.
import {QURAN} from './quran.js?v=6dcaa85e';
// pasangan surah rakaat pertama dan kedua, urut seperti di mushaf
const PS=[[93,112],[97,108],[99,112],[103,108],[105,106],[107,108],[109,112],[110,112],[111,112],[113,114],[97,112],[108,112],[103,110],[106,111]];
export const surahUntuk=(b,r)=>r>2?0:PS[Math.abs(b|0)%PS.length][r-1];
const BIS=QURAN[1][2][0];
// urutan ayat satu kali berdiri: [arab, latin, detik, nomor rekaman, nama]
const UR=new Map,urutan=s=>{if(UR.has(s))return UR.get(s);const f=k=>QURAN[k][2].map((q,i)=>[...q,QURAN[k][1]+i,QURAN[k][0]+(k===1?'':' ayat '+(i+1))]),L=[...f(1),['اٰمِيْنَ','Āmīn',1.6,0,'']];if(s)L.push([...BIS,1,QURAN[s][0]],...f(s));UR.set(s,L);return L};
export const lamaBaca=s=>s?urutan(s).reduce((a,q)=>a+q[2]+.32,0)+2.2:13;
// bacaan gerakan lain, hanya ditampilkan
export const DOA={ihram:['اللهُ أَكْبَرُ','Allāhu akbar'],takbir:['اللهُ أَكْبَرُ','Allāhu akbar'],ruku:['سُبْحَانَ رَبِّيَ الْعَظِيْمِ وَبِحَمْدِهِ','Subḥāna rabbiyal-‘aẓīmi wa biḥamdih (3 kali)'],bangkit:['سَمِعَ اللهُ لِمَنْ حَمِدَهُ','Sami‘allāhu liman ḥamidah'],itidal:['رَبَّنَا لَكَ الْحَمْدُ','Rabbanā lakal-ḥamd'],sujud:['سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ','Subḥāna rabbiyal-a‘lā wa biḥamdih (3 kali)'],duduk:['رَبِّ اغْفِرْ لِيْ وَارْحَمْنِيْ','Rabbigfirlī warḥamnī'],tahiyat:['التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ','At-taḥiyyātul-mubārakātuṣ-ṣalawātuṭ-ṭayyibātu lillāh'],akhir:['اللّٰهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى اٰلِ مُحَمَّدٍ','Tahiyat, lalu Allāhumma ṣalli ‘alā Muḥammad wa ‘alā āli Muḥammad'],kanan:['السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ','As-salāmu ‘alaikum wa raḥmatullāh'],kiri:['السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ','As-salāmu ‘alaikum wa raḥmatullāh']};
const URL0=n=>`https://cdn.islamic.network/quran/audio/64/ar.alafasy/${n}.mp3`;
// pemutar: rekaman diambil saat dibutuhkan dan diputar ayat demi ayat
export class Ngaji{
 constructor(BY){this.BY=BY;this.B=new Map;this.k='';this.v=0}
 // dipanggil dari ketukan, supaya HP mengizinkan suara
 buka(){if(!this.el){this.el=new Audio;this.el.preload='auto';this.el.muted=true;this.el.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';this.el.play().then(()=>{this.el.pause();this.el.muted=false}).catch(()=>{this.el.muted=false})}}
 ambil(n){if(!n||this.B.has(n)||this.elsaja)return;this.B.set(n,null);const c=this.BY.c;if(!c)return this.B.delete(n);fetch(URL0(n)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,t)=>c.decodeAudioData(b,y,t))).then(b=>{this.B.set(n,b);if(this.B.size>60)for(const k of this.B.keys()){if(k>7&&k!==n){this.B.delete(k);break}}}).catch(()=>{this.B.delete(n);this.gagal=(this.gagal||0)+1;if(this.gagal>2)this.elsaja=true})}
 siapkan(s){for(const q of urutan(s).slice(0,4))this.ambil(q[3])}
 // kunci: penanda satu kali berdiri. s: surah, e: detik sejak mulai berdiri, v: keras suara. Hasil: ayat yang sedang dibaca
 maju(kunci,s,e,v){const L=urutan(s),kini=performance.now()/1000;if(kunci!==this.k){this.henti();this.k=kunci;let i=0,t=.9;while(i<L.length&&e>t+L[i][2]*.6){t+=L[i][2]+.32;i++}this.i=i-1;this.habis=kini+Math.max(0,i?0:t-e);this.awal=1}
  this.v=v;if(this.G)this.G.gain.setTargetAtTime(v,this.BY.c.currentTime,.15);if(this.i>=L.length-1&&kini>=this.habis)return null;
  if(kini>=this.habis){const q=L[this.i+1];if(q){for(let j=1;j<4;j++)this.ambil(L[this.i+1+j]?.[3]);if(q[3]&&!this.elsaja&&this.BY.c&&this.B.get(q[3])===undefined)this.ambil(q[3]);if(q[3]&&this.B.has(q[3])&&!this.B.get(q[3])&&(this.tg??=kini)>kini-5)return this.i>=0?L[this.i]:q;this.tg=undefined;this.i++;this.habis=kini+this.bunyi(q)+.18}}
  return L[Math.max(0,this.i)]}
 bunyi(q){const b=this.B.get(q[3]);if(!q[3]||!this.v)return q[2];if(b&&this.BY.c?.state==='running'){const c=this.BY.c;if(!this.G){this.G=c.createGain();this.G.gain.value=this.v;this.G.connect(this.BY.induk)}this.s=c.createBufferSource();this.s.buffer=b;this.s.connect(this.G);this.s.start();return b.duration}
  if(this.el){this.el.volume=Math.min(1,this.v);this.el.src=URL0(q[3]);this.el.play().catch(()=>{})}return q[2]}
 henti(){if(!this.k)return;this.k='';try{this.s?.stop()}catch{}this.s=null;this.el?.pause()}
}
