import { LIGHT } from './gfx.js';
import * as THREE from 'three';
export class FX {
  constructor(scene) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c);
    this.p = Array.from({ length: 110 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.visible = false; s.userData = { v: new THREE.Vector3(), t: 0, T: 1 }; scene.add(s); return s; }); this.i = 0;
    this.arcs = [0, 1].map(k => { const m = new THREE.Mesh(k ? new THREE.RingGeometry(.35, 1, 40) : new THREE.RingGeometry(.45, 1, 32, 1, Math.PI / 2 - 1.5, 3), new THREE.MeshBasicMaterial({ color: '#ffe7a0', transparent: true, opacity: 0, side: 2, depthWrite: false, blending: THREE.AdditiveBlending })); m.geometry.rotateX(Math.PI / 2); m.visible = false; scene.add(m); return m; });
  }
  one(pos, color, size, life, v, grav, op) { const s = this.p[this.i++ % this.p.length]; s.visible = true; s.position.copy(pos); s.material.color.set(color); s.userData = { v, t: 0, T: life, size, grav, op }; }
  burst(p, color, n, sp) { if (LIGHT) n = Math.ceil(n * .4); for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, u = Math.random() * 2 - .6; this.one(p, color, .05, .4 + Math.random() * .2, new THREE.Vector3(Math.cos(a) * sp, u * sp, Math.sin(a) * sp), 6, 1); } }
  smoke(p, n, size = .3) { for (let i = 0; i < n; i++) this.one(p.clone().add(new THREE.Vector3((Math.random() - .5) * .25, 0, (Math.random() - .5) * .25)), '#e9e4da', size, .7 + Math.random() * .6, new THREE.Vector3((Math.random() - .5) * .4, .5 + Math.random() * .5, (Math.random() - .5) * .4), -.2, .4); }
  // 剣の軌跡（横なぎは扇形、叩きつけは輪）
  arc(p, a, r, slam, side) { const m = this.arcs[slam ? 1 : 0]; m.visible = true; m.position.set(p.x, p.y + (slam ? .12 : 1.05), p.z); m.rotation.set(slam ? 0 : .12 * side, a, 0, 'YXZ'); m.userData = { t: 0, r, slam }; }
  update(dt) { for (const m of this.arcs) if (m.visible) { const u = m.userData; u.t += dt; const k = u.t / (u.slam ? .3 : .17); if (k >= 1) m.visible = false; else { m.scale.setScalar(u.r * (u.slam ? .3 + k * .8 : .85 + k * .2)); m.material.opacity = .55 * (1 - k); } } for (const s of this.p) { if (!s.visible) continue; const u = s.userData; u.t += dt; const k = u.t / u.T; if (k >= 1) { s.visible = false; continue; } u.v.y -= u.grav * dt; s.position.addScaledVector(u.v, dt); s.scale.setScalar(u.size * (u.grav > 0 ? 1 - k * .6 : 1 + k * 1.6)); s.material.opacity = u.op * (1 - k); } }
}
