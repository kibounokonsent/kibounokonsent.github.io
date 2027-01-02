import * as THREE from 'three';
import { LIGHT, U, ENVFN } from './gfx.js';
// 作り込んだ店を1回の描画で出す。形は shape.json、光は焼き付け済みの lm.webp（照明・日光・空の3種類）
const img = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
function pixels(im) { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g.getImageData(0, 0, c.width, c.height); }
function layers(im, srgb) { const d = pixels(im), n = d.height / d.width, t = new THREE.DataArrayTexture(new Uint8Array(d.data.buffer), d.width, d.width, n); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = LIGHT ? 1 : 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; }
export async function loadShop(tick) {
  const A = 'art/', [J, B, al, nr, lm, env] = await Promise.all([fetch(A + 'shop.json').then(r => r.json()), fetch(A + 'shape.json').then(r => r.json()).then(j => { const t = atob(j.b), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u.buffer; }), img(A + 'albedo.webp'), img(A + 'nr.webp'), img(A + 'lm.webp'), img(A + 'env.webp')]); tick();
  const [nv, ni] = new Uint32Array(B, 0, 2), g = new THREE.BufferGeometry(), at = (T, off, step, n, norm) => new THREE.InterleavedBufferAttribute(T, n, off, norm), f = (C, bytes) => new THREE.InterleavedBuffer(new C(B, 8, nv * 24 / C.BYTES_PER_ELEMENT), 24 / C.BYTES_PER_ELEMENT);
  const i16 = f(Int16Array), i8 = f(Int8Array), f16 = f(Uint16Array), u8 = f(Uint8Array); g.setAttribute('position', at(i16, 0, 0, 3, false)); g.setAttribute('normal', at(i8, 8, 0, 3, true));
  // 半精度の座標は普通の小数に直しておく
  const h = new Float32Array(nv * 2), src = new Uint16Array(B, 8, nv * 12); for (let i = 0; i < nv; i++) { h[i * 2] = THREE.DataUtils.fromHalfFloat(src[i * 12 + 6]); h[i * 2 + 1] = THREE.DataUtils.fromHalfFloat(src[i * 12 + 7]); } g.setAttribute('uv', new THREE.BufferAttribute(h, 2)); g.setAttribute('uvb', at(f16, 8, 0, 2, true)); g.setAttribute('kp', at(u8, 20, 0, 2, false)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(B.slice(8 + nv * 24, 8 + nv * 24 + ni * 4)), 1));
  const l = pixels(lm), w = l.width, L = new Uint8Array(w * w * 4); for (let i = 0; i < w * w; i++) { L[i * 4] = l.data[i * 4]; L[i * 4 + 1] = l.data[(i + w * w) * 4]; L[i * 4 + 2] = l.data[(i + 2 * w * w) * 4]; L[i * 4 + 3] = 255; } const lt = new THREE.DataTexture(L, w, w); lt.magFilter = THREE.LinearFilter; lt.minFilter = THREE.LinearMipmapLinearFilter; lt.generateMipmaps = true; lt.anisotropy = 4; lt.needsUpdate = true;
  const et = new THREE.Texture(env); et.wrapS = THREE.RepeatWrapping; et.minFilter = THREE.LinearMipmapLinearFilter; et.generateMipmaps = true; et.needsUpdate = true; U.env.value = et; tick();
  const M = J.mats, pm = new Float32Array(256 * 16), pt = new THREE.DataTexture(pm, 4, 256, THREE.RGBAFormat, THREE.FloatType); for (let i = 0; i < 256; i++) pm.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], i * 16); pt.needsUpdate = true;
  const m = new THREE.ShaderMaterial({
    uniforms: { ...U, al: { value: layers(al, true) }, nr: { value: layers(nr, false) }, lm: { value: lt }, pm: { value: pt }, tint: { value: M.map(q => new THREE.Vector3(...q[1])) }, prop: { value: M.map(q => new THREE.Vector4(q[0], q[2], q[3], q[4])) } },
    vertexShader: `precision highp sampler2D;attribute vec2 uvb,kp;uniform sampler2D pm;uniform float k;varying vec3 vW,vN;varying vec2 vU,vL;flat varying int vK;
void main(){int id=int(kp.y+.5);mat4 m=mat4(texelFetch(pm,ivec2(0,id),0),texelFetch(pm,ivec2(1,id),0),texelFetch(pm,ivec2(2,id),0),texelFetch(pm,ivec2(3,id),0));vec4 p=m*vec4(position/990.,1.);if(id!=1)p.xyz=vec3(p.x*k,p.y*k,.4+(p.z-.4)*k);vW=p.xyz;vN=mat3(m)*normal;vU=uv;vL=vec2(uvb.x,1.-uvb.y);vK=int(kp.x+.5);gl_Position=projectionMatrix*viewMatrix*vec4(p.xyz,1.);}`,
    fragmentShader: `precision highp sampler2DArray;uniform sampler2DArray al,nr;uniform sampler2D lm,env;uniform vec3 tint[${M.length}];uniform vec4 prop[${M.length}];uniform vec3 lamp,day,sky,fireP,fireC;uniform float open,k;varying vec3 vW,vN;varying vec2 vU,vL;flat varying int vK;${ENVFN}
void main(){vec4 P=prop[vK];vec3 uvl=vec3(vU,P.x),N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;
#ifdef LOW
float ro=clamp((P.x<1.5&&P.x>.5?.3:P.x==2.||P.x==4.||P.x==5.?.16:.6)*P.z,.03,1.);
#else
vec3 tx=texture(nr,uvl).rgb;float ro=clamp(tx.b*P.z,.03,1.);
#endif

#ifndef LOW
vec3 dx=dFdx(vW),dy=dFdy(vW);vec2 a=dFdx(vU),b=dFdy(vU);vec3 p1=cross(dy,N),p2=cross(N,dx),T=p1*a.x+p2*b.x,B=p1*a.y+p2*b.y;float s=max(dot(T,T),dot(B,B));if(s>1e-12){s=inversesqrt(s);vec2 n=(tx.rg*2.-1.)*(P.y>.5?.045:.85);N=normalize(N*sqrt(max(.1,1.-dot(n,n)))+T*s*n.x-B*s*n.y);}
#endif
vec3 base=texture(al,uvl).rgb*tint[vK];vec3 e=texture(lm,vL).rgb;e*=e*4.;vec3 E=e.r*lamp*(1.-open*.25)+mix(e.g*day,e.b*sky*.95,open);float lum=dot(E,vec3(.3,.5,.2));
vec3 L=fireP-vW;float d2=dot(L,L);vec3 F=fireC*(.2+.8*max(0.,dot(N,L*inversesqrt(d2))))/(.35+d2);
vec3 R=reflect(-V,N),f0=mix(vec3(.04),base,P.y),fr=vec3(0.),rf=vec3(0.);float nv=clamp(dot(N,V),0.,1.);
#ifdef LOW
if(ro<.45)
#endif
{vec3 q=vec3(0.,1.75*k,.4-.6*k);vec3 bx=vec3(6.5*k,0.,0.),lo=vec3(-6.5*k,-.02,.4-5.4*k),hi=vec3(6.5*k,3.4*k,.4+9.*k),t=max((hi-vW)/R,(lo-vW)/R);float d=max(0.,min(t.x,min(t.y,t.z)));vec3 rd=normalize(vW+R*d-q);
rf=envAt(rd,ro*6.5+.4)*(lamp*.75+day*.25);rf=mix(rf,sky*(.3+.7*smoothstep(-.25,.5,R.y)),open*.85);float x=1.-nv,x2=x*x;fr=f0+(max(vec3(1.-ro),f0)-f0)*x2*x2*x;}
vec3 c=base*(1.-P.y*.82)*(E+F)+(rf*clamp(lum*1.7+.12,0.,1.)+F*.5)*fr+base*P.w*2.6;gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  if (LIGHT) m.defines = { LOW: 1 }; // 広い面（床・壁・天井）は後に描く。手前の物に隠れる所を塗らずに済む
  { const ix = g.index.array, kp = new Uint8Array(B, 8, nv * 24), big = new Set([2, 3, 4, 5, 6, 10, 12]), a = [], b = []; for (let i = 0; i < ix.length; i += 3) { const l = M[kp[ix[i] * 24 + 20]][0]; (big.has(l) ? b : a).push(ix[i], ix[i + 1], ix[i + 2]); } ix.set(a); ix.set(b, a.length); }
  const s = new THREE.Mesh(g, m); s.renderOrder = 1; s.frustumCulled = false; s.matrixAutoUpdate = false; s.userData.keep = 1; return { mesh: s, low: () => { m.defines = { LOW: 1 }; m.needsUpdate = true; }, pieces: J.pieces, pm, pt };
}
