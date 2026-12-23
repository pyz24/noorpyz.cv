// Login Google lewat Supabase Auth (PKCE) dan daftar warga. Email tidak pernah dibaca atau ditampilkan di sini.
const U='https://yqxaodeylssumlqkfhpy.supabase.co',K='sb_publishable_DNvdwVukSzWMjLNwLyPJEQ_72bgbd8z',S='kampungakun',b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const baca=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},tulis=(k,v)=>{try{v?localStorage.setItem(k,JSON.stringify(v)):localStorage.removeItem(k)}catch{}};
export class Akun{
 constructor(){this.ada=false;this.s=baca(S)}
 get login(){return !!this.s?.r}
 async minta(p,o={}){const r=await fetch(U+p,{...o,headers:{apikey:K,'Content-Type':'application/json',...o.headers}}),t=await r.text();let d=null;try{d=t?JSON.parse(t):null}catch{}if(!r.ok)throw Object.assign(new Error(d?.message||d?.msg||d?.error_description||'gagal'),{status:r.status,kode:d?.code||d?.error_code});return d}
 async cek(){try{this.ada=!!(await this.minta('/auth/v1/settings')).external?.google}catch{}return this.ada}
 async masuk(){const v=b64(crypto.getRandomValues(new Uint8Array(48))),c=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));tulis(S+'v',v);location.href=`${U}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.origin+location.pathname)}&code_challenge=${c}&code_challenge_method=s256`}
 // dipanggil saat kembali dari Google
 async kembali(){const q=new URLSearchParams(location.search),c=q.get('code'),e=q.get('error_description')||q.get('error');if(!c&&!e)return '';for(const k of['code','error','error_code','error_description','state'])q.delete(k);history.replaceState(null,'',location.pathname+(q.size?'?'+q:''));const v=baca(S+'v');tulis(S+'v',null);if(!c||!v)return 'gagal';try{this.simpan(await this.minta('/auth/v1/token?grant_type=pkce',{method:'POST',body:JSON.stringify({auth_code:c,code_verifier:v})}));return 'ok'}catch{return 'gagal'}}
 simpan(d){this.s={a:d.access_token,r:d.refresh_token,e:Date.now()+(d.expires_in||3600)*1000};tulis(S,this.s)}
 async token(){if(!this.s)throw Object.assign(new Error('harus login'),{status:401});if(this.s.e-Date.now()>60000)return this.s.a;this.sg??=this.minta('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:this.s.r})}).then(d=>this.simpan(d),e=>{if(e.status>=400&&e.status<500){this.s=null;tulis(S,null)}throw e}).finally(()=>this.sg=null);await this.sg;return this.s.a}
 async rpc(n,a={}){return this.minta('/rest/v1/rpc/kampung_'+n,{method:'POST',body:JSON.stringify(a),headers:{Authorization:'Bearer '+await this.token()}})}
 async keluar(){const t=this.s?.a;this.s=null;tulis(S,null);if(t)await this.minta('/auth/v1/logout?scope=local',{method:'POST',headers:{Authorization:'Bearer '+t}}).catch(()=>{})}
}
