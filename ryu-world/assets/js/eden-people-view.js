/* 悠久の楽園：左上の「楽園の目次」（中身は eden-people.js、見た目は eden-index.css）
   ・楽園の中のどのページでも、eden-people.js とこれを読むだけで、ボタンと一枚が付く
   ・場所や章を押すとそこへ移る。同じページの中なら、その段まで送る
   ・名を押すと説明を開く。data-people="層の key" のボタンは、その層の者から開く */
(function () {

    "use strict";

    const HERE = (location.pathname.match(/\/([^/]+)\/[^/]*$/) || [])[1], ASSETS = document.currentScript.src.replace(/js\/[^/]*$/, ""), IMG = ASSETS + "eden/places/";
    // いまのページから見た行き先を、置き場所に合わせて直すとき（確認用のページなど）
    const href = window.EDEN_PEOPLE_HREF || ((h) => h);
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
    const lines = (e, text) => { text.split("\n").forEach((t, i) => { if (i) e.append(document.createElement("br")); e.append(t); }); return e; };
    const tag = (t, id, text) => { const e = el(t, "", text); e.id = id; return e; };

    // ボタンと、開く一枚
    const box = tag("dialog", "people"), list = tag("nav", "people-list"), page = tag("article", "person"), stage = tag("div", "actor"), shut = tag("button", "people-close", "閉じる"), opener = tag("button", "people-open", "楽園の目次");
    box.setAttribute("aria-labelledby", "people-title"); list.setAttribute("aria-label", "目次"); page.tabIndex = -1; stage.setAttribute("aria-hidden", "true"); shut.type = opener.type = "button"; opener.dataset.people = "";
    box.append(tag("h2", "people-title", "楽園の目次"), shut, list, stage, page); document.body.append(box); document.getElementById("back-to-map").after(opener);
    const ALL = [];

    // 行き先 "場所#id" → リンク。いま開いているページの中なら、送るだけ
    function way(name, to) {
        const [place, id] = to.split("#"), a = el("a", "", name); a.href = href(`../${place}/index.html${id ? "#" + id : ""}`); if (place === HERE && !id) a.setAttribute("aria-current", "page");
        a.addEventListener("click", (e) => {
            if (e.ctrlKey || e.metaKey || e.shiftKey || place !== HERE) return;
            e.preventDefault(); box.close();
            requestAnimationFrame(() => { if (window.EdenAscent && id) EdenAscent.goTo(id); else { const t = id && document.getElementById(id); if (t) t.scrollIntoView({ behavior: document.documentElement.dataset.motion === "off" ? "auto" : "smooth" }); else scrollTo(0, 0); } });
        });
        return a;
    }
    let acting = null, who = null, drawing = null;
    // 動く姿を描く道具は、要るときに読む
    const actors = () => window.EdenActors ? Promise.resolve() : drawing = drawing || new Promise((ok) => { const e = document.createElement("script"); e.src = ASSETS + "js/eden-actors.js"; e.onload = ok; document.head.append(e); });

    // 動く姿を出す・しまう。開いていないあいだは動かさない
    async function act(name) {
        if (who === name && acting) return;
        if (acting) { acting.stop(); acting = null; }
        who = name; stage.replaceChildren();
        box.classList.toggle("has-actor", !!name);
        if (!name) return;
        await actors(); if (who !== name || acting || !box.open) return;
        const d = el("div"); stage.append(d);
        acting = EdenActors.mount(d, name, { places: IMG, assets: ASSETS });
    }

    EDEN_PEOPLE.forEach((g) => {
        const row = el("section", g.people.length ? "row" : "row is-bare"), h = el("h3"), [num, name] = g.place.includes("　") ? g.place.split("　") : ["", g.place], head = g.go ? way(name, g.go) : el("span", "", name);
        if (num) head.prepend(el("small", "", num)); h.append(head); row.append(h);
        const places = el("div", "places"); row.append(places);
        (g.places || []).forEach(([n, to, inner]) => { places.append(way(n, to)); if (inner) { const c = el("div", "chapters"); inner.forEach(([m, t]) => c.append(way(m, t))); places.append(c); } });
        const folk = el("div", "folk"); row.append(folk);
        g.people.forEach((p) => {
            const b = el("button", "", p.name);
            b.type = "button";
            b.addEventListener("click", () => { read(p); page.focus({ preventScroll: true }); });
            folk.append(b);
            ALL.push({ p, b, key: g.key });
        });
        list.append(row);
    });

    function read(p) {

        ALL.forEach((x) => { if (x.p === p) x.b.setAttribute("aria-current", "true"); else x.b.removeAttribute("aria-current"); });
        page.replaceChildren();
        page.scrollTop = 0;

        const back = el("button", "", "楽園の目次へ");
        back.type = "button"; back.id = "people-back";
        back.addEventListener("click", index);
        page.append(back);

        page.append(el("h3", "", p.name));
        if (p.sub) page.append(el("p", "sub", p.sub));

        if (p.image) {
            const many = Array.isArray(p.image), f = el("div", many ? "art is-many" : "art");
            [].concat(p.image).forEach((src, i) => { const im = el("img"); im.src = IMG + src; im.alt = i ? "" : p.name; f.append(im); });
            page.append(f);
        }

        p.lines.forEach((t) => page.append(lines(el("p"), t)));

        if (p.list) {
            const dl = el("dl", p.list.every((r) => !r[0]) ? "is-plain" : "");
            p.list.forEach(([a, b]) => { if (a) dl.append(el("dt", "", a)); dl.append(el("dd", "", b)); });
            page.append(dl);
        }

        if (p.quote) {
            const q = lines(el("blockquote"), p.quote.text);
            q.append(el("cite", "", "― " + p.quote.from));
            page.append(q);
        }

        if (p.link) {
            const a = el("a", "", p.link[0]);
            a.href = href(p.link[1]);
            if (/^https?:/.test(a.getAttribute("href"))) { a.target = "_blank"; a.rel = "noopener"; }
            page.append(a);
        }

        act(p.actor || null);
        box.classList.add("is-reading");

    }

    // 目次だけに戻す
    function index() { act(null); box.classList.remove("is-reading"); ALL.forEach((x) => x.b.removeAttribute("aria-current")); list.scrollTop = 0; }

    function open(key) {
        document.documentElement.style.overflow = "hidden";
        box.showModal();
        quiet(true);
        const first = key && ALL.find((x) => x.key === key);
        if (first) { read(first.p); first.b.scrollIntoView({ block: "center" }); } else index();
    }

    // 景色の中の者に触れたとき（eden-lives.js から、名前で開く）
    window.EdenPeople = {
        open(name) {
            const x = ALL.find((v) => v.p.name === name);
            if (!x || box.open) return;
            open(x.key);
            read(x.p);
            x.b.scrollIntoView({ block: "center" });
        }
    };

    document.querySelectorAll("[data-people]").forEach((b) => b.addEventListener("click", () => open(b.dataset.people)));
    shut.addEventListener("click", () => box.close());
    // 開いているあいだは、曲の名と「閉じる」が重ならないように、曲のボタンをしまう（枠の中では、枠のボタン）
    function quiet(on) {
        document.documentElement.classList.toggle("is-quiet", on);
        try { if (parent !== window && parent.EdenShell) parent.document.documentElement.classList.toggle("is-quiet", on); } catch (e) { /* 枠の外 */ }
    }

    // ほかのページから目次を指して来たとき
    if (location.hash === "#people") addEventListener("load", () => { history.replaceState(null, "", location.pathname); open(""); });

    box.addEventListener("close", () => { if (box.open) return; act(null); quiet(false); document.documentElement.style.overflow = ""; });

})();
