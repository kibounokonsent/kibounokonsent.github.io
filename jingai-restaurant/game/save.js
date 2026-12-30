"use strict";
/* ============================================================
   記録の引き継ぎ
   進みぐあいを一つながりの文字（合言葉）にして、ほかの端末で読みこむ。通信はしない。
   画質や音量は端末ごとに合う値が違うので、合言葉には入れない
   ============================================================ */
const Save = (() => {
  const HEAD = "JR3", sum = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36).padStart(7, "0") };
  const b64 = u => { let s = ""; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") };
  const un64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  const pipe = async (u, x) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(x)).arrayBuffer());
  /* 合言葉に入っていてよいのは、数・真偽・短い文字・それらの組だけ。画面を書きかえる記号は通さない */
  const clean = (v, d = 0) => {
    if (v === null || typeof v === "boolean" || Number.isFinite(v)) return true; if (typeof v === "string") return v.length < 200 && !/[<>&"'`]/.test(v); if (typeof v !== "object" || d > 6) return false;
    return Object.entries(v).every(([k, x]) => k !== "__proto__" && clean(k) && clean(x, d + 1));
  };
  async function code() {
    const u = new TextEncoder().encode(JSON.stringify({ p: prog, t: Date.now() })); let k = "p", b = u;
    if (window.CompressionStream) try { b = await pipe(u, new CompressionStream("deflate-raw")); k = "z" } catch (e) { b = u }
    const s = b64(b); return `${HEAD}${k}.${s}.${sum(s)}`;
  }
  /* 読みとれたら { p, t }、だめなら、わけを投げる */
  async function read(raw) {
    const m = /JR3([zp])\.([\w-]+)\.([0-9a-z]{7})/.exec(String(raw).replace(/\s+/g, "")); if (!m) throw Error(/JR3/.test(raw) ? "合言葉が途中で切れています。はじめから終わりまで、もう一度写してください" : "これは合言葉ではないようです。「JR3」ではじまる文字を貼ってください");
    if (sum(m[2]) !== m[3]) throw Error("合言葉の文字が、どこか欠けているか変わっています。もう一度写してください");
    let o; try { let b = un64(m[2]); if (m[1] === "z") { if (!window.DecompressionStream) throw 0; b = await pipe(b, new DecompressionStream("deflate-raw")) } o = JSON.parse(new TextDecoder().decode(b)) } catch (e) { throw Error(m[1] === "z" && !window.DecompressionStream ? "このブラウザは古くて、合言葉を開けません。ブラウザを新しくしてから試してください" : "合言葉を開けませんでした。もう一度写してください") }
    if (!o || typeof o.p !== "object" || !o.p || Array.isArray(o.p) || !clean(o.p)) throw Error("合言葉の中身が、この店の記録ではありません"); return { p: mend(o.p), t: +o.t || 0 };
  }
  const day = t => { const d = new Date(t); return t && !isNaN(d) ? `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}` : "" };
  const rows = p => [["進みぐあい", p.cleared ? "第十夜まで" : p.night ? NIGHTS[p.night].name + "から" : "まだ、はじめていない"], ["銀貨", p.money + "枚"], ["星", p.stars.reduce((a, s) => a + (+s || 0), 0) + "こ"], ["帳面の頁", `${p.clues.length}／${CLUES.length}`]];
  const swap = p => { store.set("bak", prog); prog = p; store.set("prog", prog) };
  function table(a, b) { const A = rows(a), B = rows(b); return `<table class="cmp"><tr><th></th><th>いま</th><th>置きかえた後</th></tr>${A.map((r, i) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${B[i][1]}</td></tr>`).join("")}</table>` }
  function ask(p, t, back) {
    show(`<div class="res"><div class="sheet"><h2>記録を置きかえる</h2>${t ? `<p>${day(t)}に作られた合言葉です。</p>` : ""}${table(prog, p)}<p>いまの記録は、ひとつ前の記録として、この端末に残ります。</p><div class="row"><button id="no">やめる</button><button class="main" id="ok">置きかえる</button></div></div></div>`);
    $("#no").onclick = back; $("#ok").onclick = () => { swap(p); sound.play("bell", .3); title(); toast("記録を置きかえました", 3000) };
  }
  function open(back) {
    const again = () => open(back), bak = store.get("bak", null);
    show(`<div class="res"><div class="sheet"><h2>記録の引き継ぎ</h2><p>記録は、遊んだ端末とブラウザの中にだけ残ります。別の端末で続けるときは、合言葉を写してください。画質や音量の設定は入りません。</p>
      <p class="lbl">この端末の記録を、写す</p><textarea id="sv-out" class="code" readonly rows="4" aria-label="この端末の合言葉"></textarea><div class="row"><button id="sv-copy" disabled>合言葉をコピーする</button></div>
      <p class="lbl">ほかの端末の合言葉で、続ける</p><textarea id="sv-in" class="code" rows="4" placeholder="ここに合言葉を貼る" aria-label="ほかの端末の合言葉" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><p class="pn bad" id="sv-ng" role="alert"></p><div class="row"><button id="sv-read">合言葉を読みとる</button></div>
      ${bak ? '<p class="lbl">まちがえて置きかえたとき</p><div class="row"><button id="sv-bak">ひとつ前の記録にもどす</button></div>' : ""}<div class="row"><button class="main" id="ok">もどる</button></div></div></div>`);
    const O = $("#sv-out"), B = $("#sv-copy"); code().then(c => { if (!O.isConnected) return; O.value = c; B.disabled = false });
    B.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(O.value); ok = true } catch (e) { O.focus(); O.select(); O.setSelectionRange(0, O.value.length); try { ok = document.execCommand("copy") } catch (e) {} } B.textContent = ok ? "コピーしました" : "上の文字を選んで、コピーしてください"; sound.play("pick") };
    O.onclick = () => O.select(); $("#sv-in").oninput = () => $("#sv-ng").textContent = "";
    $("#sv-read").onclick = async () => { const v = $("#sv-in").value; if (!v.trim()) return $("#sv-ng").textContent = "先に、合言葉を貼ってください"; try { const r = await read(v); ask(r.p, r.t, again) } catch (e) { const n = $("#sv-ng"); if (n) n.textContent = e.message } };
    if (bak) $("#sv-bak").onclick = () => ask(mend(clean(bak) && bak && typeof bak === "object" ? bak : {}), 0, again); $("#ok").onclick = back;
  }
  return { open, code, read };
})();
