// Garis pantai: pulau utama ditambah semenanjung kebun sawit di utara. Negatif berarti di darat.
export const SAWIT={x:6,z:-114,r:46};
const K=17;
export const pantai=(x,z)=>{const a=Math.hypot(x,z)-75,b=Math.hypot(x-SAWIT.x,z-SAWIT.z)-SAWIT.r,h=Math.max(0,Math.min(1,.5+.5*(b-a)/K));return b+(a-b)*h-K*h*(1-h)};
export const GLSLPANTAI=`float pantai(vec2 p){float a=length(p)-75.,b=length(p-vec2(${SAWIT.x.toFixed(1)},${SAWIT.z.toFixed(1)}))-${SAWIT.r.toFixed(1)},h=clamp(.5+.5*(b-a)/17.,0.,1.);return mix(b,a,h)-17.*h*(1.-h);}`;
// dorong titik supaya tetap di darat, m meter dari garis air
export const tahanPantai=(p,m=4)=>{for(let i=0;i<4;i++){const d=pantai(p.x,p.z)+m;if(d<=0)return;const e=.05,gx=(pantai(p.x+e,p.z)-pantai(p.x-e,p.z))/(2*e),gz=(pantai(p.x,p.z+e)-pantai(p.x,p.z-e))/(2*e),l=Math.hypot(gx,gz)||1;p.x-=gx/l*d;p.z-=gz/l*d}};
// jarak dari pusat ke garis d pada arah a
export const jariPantai=(cx,cz,a,d=0,r0=30,maks=140)=>{const c=Math.cos(a),s=Math.sin(a);for(let r=r0;r<maks;r+=.4)if(pantai(cx+c*r,cz+s*r)>d){let lo=r-.4,hi=r;for(let i=0;i<8;i++){const m=(lo+hi)/2;pantai(cx+c*m,cz+s*m)>d?hi=m:lo=m}return lo}return maks};
