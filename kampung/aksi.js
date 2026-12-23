// Aksi dan gaya tubuh. Urutan daftar ini dikirim ke pemain lain sebagai nomor, jadi tambah yang baru di akhir saja.
export const AKSI=[
 {id:'tangkap',n:'Tangkap',d:.95},{id:'pukul',n:'Pukul',d:.42},{id:'salaman',n:'Salaman',d:2.1},
 {id:'ketawa',n:'Ketawa',d:3,kata:'Wkwkwkwk!',gaya:1},{id:'hidup',n:'Hidup Jokowi',d:2.8,kata:'Hidup Jokowi!',gaya:1},{id:'tepuk',n:'Tepuk tangan',d:2.4,kata:'Prok prok prok!',gaya:1},{id:'hormat',n:'Hormat',d:2.2,kata:'Siap!',gaya:1},{id:'dab',n:'Dab',d:1.8,gaya:1},{id:'nangis',n:'Nangis',d:3,kata:'Huhuhu…',gaya:1},
 {id:'kena',d:.8,kata:'Aduh!'}];
export const nomor=id=>AKSI.findIndex(a=>a.id===id);
export const mulaiAksi=(o,id)=>{const a=AKSI[nomor(id)];o.joget=o.lambai=0;if(id==='pukul')o.kiri=!o.kiri;o.aksi={id,t:0,d:a.d}};
const halus=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},S=Math.sin;
// k(tulang,x,y,z) menimpa pose dasar. Mengembalikan seberapa badan turun.
export function poseAksi(o,k,dt){const a=o.aksi;a.t+=dt;if(a.t>=a.d){o.aksi=null;return 0}const t=a.t,berdiri=!o.duduk,ce=o.jk==='cewe',
  L=(s,x,y,z,b,c,j=.4)=>{const m=s==='R'?1:-1;k('lenganA'+s,x,y*m,z*m);k('lenganB'+s,b,0,c*m);k('jari'+s,0,0,j*m)};
 if(a.id==='pukul'){const u=halus(t/.13)*(1-halus((t-.2)/.2)),h=o.kiri?'L':'R',g=o.kiri?'R':'L',m=o.kiri?-1:1;L(g,-.55,.1,.1,-1.95,.35,1.3);L(h,-.55-.95*u,.1+.12*u,.1,-1.95+1.85*u,.35-.3*u,1.3);k('dada',.05,.42*u*m,0);k('pinggul',.04,.2*u*m,0);return 0}
 if(a.id==='tangkap'){const u=halus(t/.3)*(1-halus((t-.65)/.28)),r=halus((t-.28)/.14);for(const s of['L','R'])L(s,-1.0,-.45+.75*r,-.55+.55*r,-.35-.35*r,.1+.2*r,.2+.5*r);if(berdiri){k('pahaL',-1.0*u);k('betisL',1.5*u);k('kakiL',-.5*u);k('pahaR',-.75*u);k('betisR',1.45*u);k('kakiR',-.55*u)}k('perut',.38*u);k('dada',.22*u);k('kepala',-.3*u);return berdiri?.22*u:0}
 if(a.id==='salaman'){const u=t>.35&&t<1.75?S((t-.35)*13)*.1:0;L('R',(ce?-1.12:-.86)+u,ce?.78:.42,.08,(ce?-.12:-.38)-u,.15,.5);k('perut',.08);k('kepala',.1);return 0}
 if(a.id==='ketawa'){const j=S(t*17),u=halus(t/.25)*(1-halus((t-2.7)/.3));L('L',-.2,.45,.02,-1.45,.75);L('R',-.3+.25*Math.max(0,S(t*8.5)),.4,-.1,-1.25,.6);k('perut',(.2+.22*S(t*2.1)+j*.035)*u);k('dada',(-.12+j*.06)*u);k('leher',-.1*u);k('kepala',(-.32+j*.07)*u,.12*S(t*3),0);return .012*(1+j)*u}
 if(a.id==='hidup'){const p=.5+.5*S(t*7.5);L('R',-2.55-.35*p,.05,-.12,-.75+.7*p,.05,1.35);L('L',.28,0,-.5,-1.55,1.0);k('dada',-.12);k('kepala',-.16);return .02*(1-p)}
 if(a.id==='tepuk'){const p=.5+.5*S(t*19);for(const s of['L','R'])L(s,-.62,.12+.32*p,-.12*(1-p),-1.18,.3+.22*p,.1);k('kepala',.06,.08*S(t*3));return 0}
 if(a.id==='hormat'){L('R',-1.32,-.2,-.92,-2.3,.55,.05);L('L',0,0,-.02,-.02,0,.2);k('dada',-.1);k('kepala',-.04,0,0);return 0}
 if(a.id==='dab'){const u=halus(t/.18);L('L',-1.0*u,-1.05*u,-1.15*u,-.05,0,.05);L('R',-1.5*u,.35*u,-.35*u,-2.05*u,.55*u,.05);k('perut',.1*u,-.18*u,.1*u);k('dada',.06*u,-.2*u);k('leher',.18*u,-.2*u);k('kepala',.42*u,-.3*u);return 0}
 if(a.id==='nangis'){const j=S(t*15);for(const s of['L','R'])L(s,-1.22,.38,.12,-2.12+j*.06,.38,.7);k('perut',.16);k('dada',.12+j*.035);k('leher',.12);k('kepala',.26+j*.03,.1*S(t*4));return .01*(1+j)}
 if(a.id==='kena'){const u=halus(t/.09)*(1-halus((t-.3)/.45));L('L',-.5*u,0,-.7*u,-.7*u,0);L('R',-.5*u,0,-.7*u,-.7*u,0);k('perut',-.24*u);k('dada',-.2*u,.2*u);k('kepala',-.26*u,.3*u);if(berdiri){k('pahaR',.3*u);k('betisR',.25*u);k('pahaL',-.2*u)}return 0}
 return 0}
// tombol Aksi dan lacinya
export class Laci{
 constructor(pilih,tambahan){this.pilih=pilih;const b=this.b=document.createElement('button');b.id='ak';b.className='bl';b.hidden=true;b.setAttribute('aria-label','Aksi dan gaya');b.setAttribute('aria-expanded','false');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M7 12V6.500a1.500 1.500 0 0 1 3 0V11M10 10.500V4.500a1.500 1.500 0 0 1 3 0v6M13 10.500V5.500a1.500 1.500 0 0 1 3 0V12M16 9.500a1.500 1.500 0 0 1 3 0V15c0 4-2.500 6.500-6.500 6.500-3 0-4.700-1.200-6-3.500L4 13.500c-.8-1.500 1.200-2.700 2.300-1.300L7 13"/></svg>';
  const e=this.e=document.createElement('div');e.id='tr';e.hidden=true;e.innerHTML=`<div class="tiga">${AKSI.filter(a=>a.n&&!a.gaya).map(a=>`<button data-ak="${a.id}">${a.n}</button>`).join('')}</div><b>Gaya</b><div>${AKSI.filter(a=>a.gaya).map(a=>`<button data-ak="${a.id}">${a.n}</button>`).join('')}${tambahan.map(([i,n])=>`<button data-ak="${i}">${n}</button>`).join('')}</div>`;document.body.append(e,b);
  b.addEventListener('click',()=>{this.buka(e.hidden);b.blur()});e.addEventListener('click',v=>{const q=v.target.closest('button');if(q){this.pilih(q.dataset.ak);q.blur()}})}
 buka(y){this.e.hidden=!y;this.b.setAttribute('aria-expanded',y);document.body.classList.toggle('laci',y)}
 tampil(y){this.b.hidden=!y;if(!y&&!this.e.hidden)this.buka(false)}
 tulis(t){const q=this.e.querySelector('[data-ak=tangkap]');if(q.textContent!==t)q.textContent=t}
}
