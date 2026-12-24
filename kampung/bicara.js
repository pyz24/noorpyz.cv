// Suara orang: memakai pembaca teks bawaan HP dalam bahasa Indonesia. Tidak ada yang direkam atau dikirim.
export class Bicara{
 constructor(boleh){this.boleh=boleh;this.s=window.speechSynthesis;this.V=[];if(!this.s)return;const m=()=>{this.V=this.s.getVoices().filter(v=>/^(id|in)([-_]|$)/i.test(v.lang))};m();this.s.addEventListener?.('voiceschanged',m);
  // iPhone baru mau bicara setelah layar disentuh sekali
  const b=()=>{removeEventListener('click',b,true);try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;this.s.speak(u)}catch{}m()};addEventListener('click',b,true);document.addEventListener('visibilitychange',()=>document.hidden&&this.diam())}
 get bisa(){return !!this.s&&this.V.length>0}
 // jk: 'cowo' bersuara lebih rendah, 'cewe' lebih tinggi. sela: potong ucapan sebelumnya
 ucap(t,jk='cowo',sela=true){if(!this.bisa||!this.boleh()||document.hidden)return;try{if(sela&&(this.s.speaking||this.s.pending))this.s.cancel();const u=new SpeechSynthesisUtterance(String(t).replace(/[^\p{L}\p{N}\s.,!?%-]/gu,' ').slice(0,160)),P=this.V.filter(v=>/female|perempuan|damayanti|gadis/i.test(v.name)),L=this.V.filter(v=>/\bmale|laki|andika|ardi/i.test(v.name)&&!/female/i.test(v.name));u.voice=(jk==='cewe'?P[0]:L[0])||this.V[0];u.lang='id-ID';u.pitch=jk==='cewe'?1.2:L[0]?1:.72;u.rate=1.06;u.volume=1;this.u=u;setTimeout(()=>{try{this.s.speak(u)}catch{}},sela?30:0)}catch{}}
 diam(){try{this.s?.cancel()}catch{}}
}
// lama ucapan kira-kira, untuk mengatur jeda adegan
export const lama=t=>Math.max(1.3,.55+String(t).length*.062);
// harga dibaca enak: 1,5 juta rupiah
export const sebut=h=>h>=1e6?`${String(Math.round(h/1e4)/100).replace('.',',')} juta rupiah`:`${Math.round(h/1e3)} ribu rupiah`;
