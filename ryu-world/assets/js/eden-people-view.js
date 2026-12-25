/* 悠久の楽園：「楽園の者たち」を開く・選ぶ・閉じる（中身は eden-people.js） */
(function () {

    "use strict";

    const box = document.getElementById("people"), list = document.getElementById("people-list"), page = document.getElementById("person");
    const IMG = document.body.dataset.dragon + "places/";
    // いまのページから見た行き先を、置き場所に合わせて直すとき（確認用のページなど）
    const href = window.EDEN_PEOPLE_HREF || ((h) => h);
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
    const lines = (e, text) => { text.split("\n").forEach((t, i) => { if (i) e.append(document.createElement("br")); e.append(t); }); return e; };
    const ALL = [], stage = document.getElementById("actor"), ASSETS = document.body.dataset.scripts;
    let acting = null, who = null;

    // 動く姿を出す・しまう。開いていないあいだは動かさない
    function act(name) {
        if (who === name && acting) return;
        if (acting) { acting.stop(); acting = null; }
        who = name; stage.replaceChildren();
        box.classList.toggle("has-actor", !!name);
        if (!name) return;
        const d = el("div"); stage.append(d);
        acting = EdenActors.mount(d, name, { places: IMG, assets: ASSETS });
    }

    EDEN_PEOPLE.forEach((g) => {
        list.append(el("h3", "", g.place));
        g.people.forEach((p) => {
            const b = el("button", "", p.name);
            b.type = "button";
            b.addEventListener("click", () => { read(p); page.focus({ preventScroll: true }); });
            list.append(b);
            ALL.push({ p, b, key: g.key });
        });
    });

    function read(p) {

        ALL.forEach((x) => { if (x.p === p) x.b.setAttribute("aria-current", "true"); else x.b.removeAttribute("aria-current"); });
        page.replaceChildren();
        page.scrollTop = 0;

        const back = el("button", "", "名前の一覧へ");
        back.type = "button"; back.id = "people-back";
        back.addEventListener("click", () => { box.classList.remove("is-reading"); if (matchMedia("(max-width: 720px)").matches) act(null); });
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

        act(p.actor && window.EdenActors && EdenActors.has(p.actor) ? p.actor : null);
        box.classList.add("is-reading");

    }

    function open(key) {
        const first = ALL.find((x) => x.key === key) || ALL[0];
        read(first.p);
        // 名前だけの一覧から始める（スマホで、層を決めずに開いたとき）
        if (!key) { box.classList.remove("is-reading"); if (matchMedia("(max-width: 720px)").matches) act(null); }
        document.documentElement.style.overflow = "hidden";
        box.showModal();
        quiet(true);
        first.b.scrollIntoView({ block: "center" });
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
    document.getElementById("people-close").addEventListener("click", () => box.close());
    // 開いているあいだは、曲の名と「閉じる」が重ならないように、曲のボタンをしまう（枠の中では、枠のボタン）
    function quiet(on) {
        document.documentElement.classList.toggle("is-quiet", on);
        try { if (parent !== window && parent.EdenShell) parent.document.documentElement.classList.toggle("is-quiet", on); } catch (e) { /* 枠の外 */ }
    }

    // ほかのページから「楽園の者たち」を指して来たとき
    if (location.hash === "#people") addEventListener("load", () => { history.replaceState(null, "", location.pathname); open(""); });

    box.addEventListener("close", () => { if (box.open) return; act(null); quiet(false); document.documentElement.style.overflow = ""; });

})();
