// Suara antar teman lewat WebRTC langsung. Hanya jalan di ruang teman yang memakai kode, mic mati sampai pemain menyalakannya.
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]};
export class Suara{
 // k: {kirim(ke,o), ubah(), warga():Map, id}
 constructor(k){this.k=k;this.p=new Map;this.ikut=false;this.bisu=false}
 async masuk(){if(this.ikut)return;const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});this.arus=s;this.ikut=true;this.bisu=false;this.k.kirim('',{a:'siap',m:1});this.k.ubah()}
 keluar(){if(!this.ikut)return;this.k.kirim('',{a:'pergi'});for(const id of[...this.p.keys()])this.putus(id);this.arus.getTracks().forEach(t=>t.stop());this.arus=null;this.ikut=false;this.k.ubah()}
 saklar(){this.bisu=!this.bisu;this.arus.getAudioTracks().forEach(t=>t.enabled=!this.bisu);this.k.kirim('',{a:'mic',m:this.bisu?0:1});this.k.ubah()}
 putus(id){const c=this.p.get(id);if(!c)return;this.p.delete(id);try{c.pc.close()}catch{}c.el.srcObject=null;c.el.remove();this.k.ubah()}
 buat(id,m){this.putus(id);const pc=new RTCPeerConnection(ICE),el=document.createElement('audio');el.autoplay=true;el.setAttribute('playsinline','');document.body.append(el);const c={pc,el,m,antre:[]};this.p.set(id,c);this.arus.getTracks().forEach(t=>pc.addTrack(t,this.arus));
  pc.ontrack=e=>{el.srcObject=e.streams[0];el.play().catch(()=>{})};pc.onicecandidate=e=>{if(e.candidate)this.k.kirim(id,{a:'ice',d:e.candidate.toJSON()})};pc.onconnectionstatechange=()=>{if(this.p.get(id)!==c)return;c.s=pc.connectionState;if(c.s==='failed')this.putus(id);this.k.ubah()};return c}
 async tawar(id,m){const c=this.buat(id,m);await c.pc.setLocalDescription(await c.pc.createOffer());this.k.kirim(id,{a:'tawar',m:this.bisu?0:1,d:c.pc.localDescription.sdp})}
 async terima(id,d){if(!this.ikut)return;const m=d.m?1:0;let c=this.p.get(id);
  if(d.a==='pergi')return this.putus(id);if(d.a==='mic'){if(c){c.m=m;this.k.ubah()}return}
  if(this.p.size>=7&&!c)return;
  if(d.a==='siap'||d.a==='juga'){if(d.a==='siap')this.k.kirim(id,{a:'juga',m:this.bisu?0:1});if(this.k.id>id&&!(d.a==='juga'&&c))await this.tawar(id,m);return}
  if(d.a==='tawar'&&typeof d.d==='string'){c=this.buat(id,m);await c.pc.setRemoteDescription({type:'offer',sdp:d.d});await this.kuras(c);await c.pc.setLocalDescription(await c.pc.createAnswer());this.k.kirim(id,{a:'jawab',m:this.bisu?0:1,d:c.pc.localDescription.sdp})}
  if(d.a==='jawab'&&c&&typeof d.d==='string'){c.m=m;await c.pc.setRemoteDescription({type:'answer',sdp:d.d});await this.kuras(c)}
  if(d.a==='ice'&&c&&d.d){if(c.pc.remoteDescription)await c.pc.addIceCandidate(d.d).catch(()=>{});else c.antre.push(d.d)}}
 async kuras(c){for(const d of c.antre.splice(0))await c.pc.addIceCandidate(d).catch(()=>{})}
}
