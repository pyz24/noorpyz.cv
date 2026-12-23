// Alat bantu: gabungkan banyak bentuk berwarna menjadi satu mesh supaya ringan di HP
import * as T from './three.module.min.js';
export {T};
const simpan=new Map(),G=(k,f)=>{if(!simpan.has(k))simpan.set(k,f());return simpan.get(k)};
export const bola=(w=20,h=14)=>G('b'+w+h,()=>new T.SphereGeometry(1,w,h));
export const kapsul=(r,p)=>G(`k${r},${p}`,()=>new T.CapsuleGeometry(r,p,6,14));
export const tabung=(a,b,t,n=18,buka=false)=>G(`t${a},${b},${t},${n},${buka}`,()=>new T.CylinderGeometry(a,b,t,n,1,buka));
export const donat=(R,r,l=Math.PI*2)=>G(`d${R},${r},${l}`,()=>new T.TorusGeometry(R,r,10,28,l));
export const kotak=(x,y,z)=>G(`x${x},${y},${z}`,()=>new T.BoxGeometry(x,y,z));
export const datar=(w,h)=>G(`p${w},${h}`,()=>new T.PlaneGeometry(w,h));
export const kotakB=(x,y,z,r=.05)=>G(`xb${x},${y},${z},${r}`,()=>{const a=x/2-r,b=y/2-r,s=new T.Shape();const q=Math.min(r,a,b);s.moveTo(-a,-b-0);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,z-2*r),bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:3,curveSegments:4});g.translate(0,0,-(z-2*r)/2);return halus(g)});
export const putar=(t,n=24)=>G('l'+JSON.stringify(t)+n,()=>new T.LatheGeometry((t[0][1]>t[t.length-1][1]?[...t].reverse():t).map(p=>new T.Vector2(...p)),n));
function halus(g){g.computeVertexNormals();return g}
const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,P=new T.Vector3,S=new T.Vector3,N=new T.Matrix3,V=new T.Vector3,C=new T.Color;
export class Tumpuk{
 constructor(){this.p=[];this.n=[];this.c=[];this.m=[new T.Matrix4]}
 get atas(){return this.m[this.m.length-1]}
 dalam(x,y,z,ry,f,s=1){const a=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(s,s,s));this.m.push(this.atas.clone().multiply(a));f(this);this.m.pop();return this}
 // o: {p:[x,y,z], r:[rx,ry,rz], s:angka atau [x,y,z]}
 isi(g,w,o={}){const p=o.p||[0,0,0],r=o.r||[0,0,0],s=o.s===undefined?[1,1,1]:Array.isArray(o.s)?o.s:[o.s,o.s,o.s];
  M.compose(P.set(...p),Q.setFromEuler(E.set(...r)),S.set(...s)).premultiply(this.atas);N.getNormalMatrix(M);C.set(w);
  const a=g.attributes.position,b=g.attributes.normal,ix=g.index,n=ix?ix.count:a.count,balik=M.determinant()<0;
  for(let i=0;i<n;i++){let k=i;if(balik){const t=i%3;k=i-t+[0,2,1][t]}k=ix?ix.getX(k):k;V.fromBufferAttribute(a,k).applyMatrix4(M);this.p.push(V.x,V.y,V.z);V.fromBufferAttribute(b,k).applyMatrix3(N).normalize();this.n.push(V.x,V.y,V.z);this.c.push(C.r,C.g,C.b)}return this}
 // pecah per petak supaya bagian kampung yang tidak terlihat tidak ikut digambar
 petak(bahan,u=30){const K=new Map,q=new T.Group;for(let i=0;i<this.p.length;i+=9){const k=Math.floor((this.p[i]+this.p[i+3]+this.p[i+6])/3/u)+','+Math.floor((this.p[i+2]+this.p[i+5]+this.p[i+8])/3/u);let t=K.get(k);if(!t)K.set(k,t=new Tumpuk);for(let j=0;j<9;j++){t.p.push(this.p[i+j]);t.n.push(this.n[i+j]);t.c.push(this.c[i+j])}}K.forEach(t=>q.add(t.jadi(bahan)));return q}
 jadi(bahan,bayang=true){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));const m=new T.Mesh(g,bahan);m.castShadow=bayang;m.receiveShadow=true;return m}
}
export const TANAHLIAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0});
export const KILAP=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.05});
export const buang=o=>o?.traverse(m=>{if(m.isMesh&&m.geometry)m.geometry.dispose()});
