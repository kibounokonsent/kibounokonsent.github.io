/* 荷の受けとり。店のデータは packs/ に小分けにしてあり、ひとつずつ受けとる
   ・届いたぶんから数えるので、進みぐあいが見える ・途切れたら、その一つだけ取り直す ・一度届いた荷は端末にしまい、つぎからは読まずに済ませる
   Pack.lite＝軽い荷（形と絵を簡略にしたもの）を使うか。設定が「軽い」「とても軽い」のとき、または電波が細いとき */
import { gunzipSync } from "fflate";
const L = window.PACKS, ls = k => { try { return JSON.parse(localStorage.getItem("jr3-" + k)) } catch (e) { return null } }, base = new URL("packs/", document.baseURI).href;
const lite = (() => {
  const c = ls("conf")?.q, a = ls("qauto"), n = navigator.connection || {}, m = matchMedia("(pointer:coarse)").matches; if (typeof c === "number") return c <= 1; if (typeof a === "number" && a <= 1) return true;
  if (n.saveData || /2g|3g/.test(n.effectiveType || "") || n.type === "cellular" || n.downlink < 2) return true; const h = navigator.hardwareConcurrency || 8, g = navigator.deviceMemory || 8; return h <= 2 || g <= 2 || m && (h <= 4 || g <= 3);
})();
/* 端末の中の倉（使えなければ、なしで進む） */
const db = new Promise(ok => { const t = setTimeout(() => ok(null), 1500); try { const r = indexedDB.open("jr3-packs", 1); r.onupgradeneeded = () => r.result.createObjectStore("p"); r.onsuccess = () => { clearTimeout(t); ok(r.result) }; r.onerror = r.onblocked = () => { clearTimeout(t); ok(null) } } catch (e) { clearTimeout(t); ok(null) } });
const box = async (mode, f) => { const d = await db; if (!d) return null; return new Promise(ok => { const t = setTimeout(() => ok(null), 2000), end = v => { clearTimeout(t); ok(v ?? null) }; try { const r = f(d.transaction("p", mode).objectStore("p")); r.onsuccess = () => end(r.result); r.onerror = () => end(null) } catch (e) { end(null) } }) };
const wait = {}, got = {}; window.PACKED = (h, s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); wait[h]?.(u) };
let weak = 0; const mood = v => { if (v !== weak) { weak = v; Pack.onWeak?.(v) } };
function fetch1(h) {
  return new Promise(ok => {
    let n = 0, t, done = 0; const again = () => { clearTimeout(t); if (!done) go() };
    wait[h] = u => { if (done) return; done = 1; clearTimeout(t); removeEventListener("online", again); delete wait[h]; mood(0); ok(u) }; addEventListener("online", again);
    const go = () => { const s = document.createElement("script"); s.src = base + h + ".js" + (n % 2 ? "?r=" + n : ""); n++; if (n > 2) mood(1); clearTimeout(t); t = setTimeout(go, 6000 + n * 7000); s.onerror = () => { s.remove(); if (done) return; clearTimeout(t); t = setTimeout(go, Math.min(8000, 700 * n)) }; s.onload = () => s.remove(); document.head.append(s) }; go();
  });
}
const get = async h => { const c = await box("readonly", s => s.get(h)); if (c instanceof Uint8Array && c.length === L.size[h]) return c; const u = await fetch1(h); box("readwrite", s => s.put(u, h)); return u };
/* いちどに三つまで。先に頼んだものから */
let busy = 0; const Q = [], pump = () => { while (busy < 3 && Q.length) { busy++; const [h, ok] = Q.shift(); get(h).then(u => { busy--; ok(u); pump() }) } }, one = h => got[h] ||= new Promise(ok => { Q.push([h, ok]); pump() });
const PACK = window.PACK = {}, jobs = {};
const Pack = window.Pack = {
  lite, weak: () => weak,
  /* 段（title／rooms／art／kit／big／hall）を受けとって PACK に広げる。prog(届いた割合) */
  load(stage, prog) {
    return jobs[stage] ||= (async () => {
      const G = L[lite ? "lite" : "full"][stage], all = G.reduce((a, g) => a + g.p.reduce((b, h) => b + L.size[h], 0), 0); let n = 0; prog?.(0);
      await Promise.all(G.map(async g => { const P = await Promise.all(g.p.map(h => one(h).then(u => { n += u.length; prog?.(n / all); return u }))); let z = P[0]; if (P.length > 1) { z = new Uint8Array(P.reduce((a, u) => a + u.length, 0)); let o = 0; for (const u of P) { z.set(u, o); o += u.length } } g.p.forEach(h => got[h] = null); const d = gunzipSync(z); let o = 0; for (const [k, len] of g.n) { PACK[k] = d.slice(o, o + len); o += len } }));
    })();
  }
};
Pack.load("title", p => Pack.onTitle?.(Pack.p = p));
/* 古くなった荷を、倉から片づける */
setTimeout(async () => { const K = await box("readonly", s => s.getAllKeys()); if (K) for (const k of K) if (!(k in L.size)) box("readwrite", s => s.delete(k)) }, 20000);
