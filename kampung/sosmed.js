// Riwayat unggahan (disimpan di perangkat ini saja) dan tombol bagikan ke aplikasi sosmed.
const MAKS=40,NAMA='kampungfoto',buka=()=>new Promise((y,n)=>{const r=indexedDB.open(NAMA,1);r.onupgradeneeded=()=>r.result.createObjectStore('foto',{keyPath:'id'});r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)}),
 kerja=async(m,f)=>{const d=await buka();try{return await new Promise((y,n)=>{const t=d.transaction('foto',m),r=f(t.objectStore('foto'));t.oncomplete=()=>y(r?.result);t.onerror=t.onabort=()=>n(t.error)})}finally{d.close()}};
export class Riwayat{
 constructor(){this.L=null}
 // lama: foto dari versi sebelumnya, dipindahkan sekali
 async muat(lama=[]){if(this.L)return this.L;let L=[];try{L=await kerja('readonly',s=>s.getAll())||[]}catch{}this.L=L.sort((a,b)=>b.id-a.id);for(const[i,f]of lama.entries())await this.simpan({id:1000-i,t:0,u:f.u,d:f.d,l:f.l});return this.L}
 async simpan(f){this.L=[f,...(this.L||[])].sort((a,b)=>b.id-a.id);const buang=this.L.splice(MAKS);try{await kerja('readwrite',s=>{s.put(f);for(const b of buang)s.delete(b.id)});return true}catch{return false}}
 async hapus(id){this.L=(this.L||[]).filter(f=>f.id!==id);try{await kerja('readwrite',s=>s.delete(id))}catch{}}
}
export const APP={instagram:'Instagram',facebook:'Facebook',threads:'Threads',tiktok:'TikTok',whatsapp:'WhatsApp'};
export const tombolBagikan=id=>`<div class="bg">${Object.entries(APP).map(([k,n])=>`<button data-bg="${k}" data-bi="${id}">${n}</button>`).join('')}</div>`;
const T=d=>`Aku lagi di ${d} Kampung SOSMED. Main bareng, yuk!`,U='https://noorpyz.cv/kampung/';
// Situs web tidak bisa mengunggah langsung ke akun orang. Di HP, fotonya diserahkan lewat menu bagikan milik HP. Mengembalikan kalimat untuk pemain.
export const bagikan=async(app,foto,tempat)=>{const n=APP[app],b=atob(foto.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);const file=new File([a],'kampung-sosmed.jpg',{type:'image/jpeg'}),teks=T(tempat);
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){const isi=app==='instagram'||app==='tiktok'?{files:[file]}:{files:[file],text:teks+' '+U};try{await navigator.share(isi);return ''}catch(e){return e.name==='AbortError'?'':'Menu bagikan tidak terbuka. Coba lagi.'}}
 const e=encodeURIComponent,link={whatsapp:'https://wa.me/?text='+e(teks+' '+U),facebook:'https://www.facebook.com/sharer/sharer.php?u='+e(U),threads:'https://www.threads.net/intent/post?text='+e(teks+' '+U),instagram:'https://www.instagram.com/',tiktok:'https://www.tiktok.com/upload'}[app];const l=document.createElement('a');l.href=foto;l.download='kampung-sosmed.jpg';l.click();window.open(link,'_blank','noopener');return `Fotonya tersimpan. Lampirkan di ${n}.`};
