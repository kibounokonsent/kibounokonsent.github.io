/* =========================================================
   龍の世界 / 各世界のページ（フロンズ・その他の世界・魂界）
   =========================================================
   中身はすべて works.js（WORKS / REALMS）から組み立てる。
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    const realmKey = document.body.dataset.realm;
    const realm = REALMS[realmKey];

    if (!realm) {
        return;
    }

    const works = WORKS.filter((w) => w.world === realmKey);

    // 調律の「景色」を前の形にしているときは、文字と結晶だけの形で組み立てる
    const plain = document.documentElement.dataset.look === "plain";
    const layout = !plain ? realm.layout :
        realm.layout === "stages" ? (works.length ? "scatter" : "none") :
        realm.layout === "timeline" ? "timeline-classic" : realm.layout;

    if (plain) document.querySelectorAll("#realm-canvas, #fronz-river").forEach((el) => el.remove());

    const KANJI = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];

    const eraName = (n) => `第${KANJI[n] || n}の時代`;


    /* ---------- 見出し ---------- */

    document.getElementById("realm-title-en").textContent = realm.title;
    document.getElementById("realm-name").textContent = realm.name;
    if (realm.ruby) document.getElementById("realm-name").innerHTML = `<ruby>${realm.name}<rt>${realm.ruby}</rt></ruby>`;
    document.getElementById("realm-lead").textContent = realm.lead;

    document.body.classList.add(`realm-${realmKey}`, `layout-${layout.replace("-classic", "")}`);


    /* ---------- 設定（works.js の lore から） ---------- */

    const loreBox = document.createElement("section");
    loreBox.id = "realm-lore";
    loreBox.setAttribute("aria-label", "設定");

    const lore = realm.lore || [];

    lore.forEach((block) => {

        const sec = document.createElement("section");
        sec.className = "lore-block";

        const h = document.createElement("h2");
        h.className = "reveal";
        h.textContent = block.heading;
        if (block.heading) sec.appendChild(h);

        (block.text || []).forEach((para) => {
            const p = document.createElement("p");
            p.className = "reveal";
            para.split("\n").forEach((line, i) => {
                if (i > 0) p.appendChild(document.createElement("br"));
                p.appendChild(document.createTextNode(line));
            });
            sec.appendChild(p);
        });

        loreBox.appendChild(sec);

    });

    if (!lore.length && layout === "none") {
        const p = document.createElement("p");
        p.className = "lore-empty reveal";
        p.textContent = "この世界の設定は準備中。";
        loreBox.appendChild(p);
    }

    const worksSection = document.getElementById("realm-works");
    worksSection.parentNode.insertBefore(loreBox, worksSection);

    // 設定と作品の両方がある世界は、作品の前に小さな見出しを置く（フロンズは時代の区画が見出しになる）
    if (layout === "scatter" && lore.length) {
        const h = document.createElement("h2");
        h.className = "works-heading reveal";
        h.textContent = "作品";
        worksSection.parentNode.insertBefore(h, worksSection);
    }

    if (layout === "none") {
        worksSection.hidden = true;
    }


    /* ---------- 作品の印（世界ごとに形を変える） ---------- */

    function markSVG() {

        if (realmKey === "soul") {
            return '<span class="mark-wisp" aria-hidden="true"></span>';
        }

        return (
            '<svg class="mark-crystal" viewBox="-14 -20 28 40" aria-hidden="true">' +
            '<polygon class="f1" points="0,-19 -13,0 0,3" />' +
            '<polygon class="f2" points="0,-19 13,0 0,3" />' +
            '<polygon class="f3" points="-13,0 0,3 0,19" />' +
            '<polygon class="f4" points="13,0 0,3 0,19" />' +
            "</svg>"
        );

    }

    function workButton(work, index) {

        const btn = document.createElement("button");

        btn.type = "button";
        btn.className = "work";
        btn.dataset.index = String(index);

        if (work.url) {
            btn.classList.add("is-published");
        }

        btn.innerHTML =
            `<span class="work-mark">${markSVG()}</span>` +
            `<span class="work-title">${work.ruby ? `<ruby>${work.title}<rt>${work.ruby}</rt></ruby>` : work.title}${work.sub ? `<span class="work-sub">　-${work.sub}-</span>` : ""}` +
            `${work.tentative ? '<span class="work-tentative">仮</span>' : ""}` +
            `</span>`;

        btn.addEventListener("click", () => toggleWork(index, btn));

        return btn;

    }


    /* ---------- 並べ方 ---------- */

    const container = document.getElementById("realm-works");

    if (layout === "timeline") {

        /*
         * 時の川：四つの大河を下りながら、時代ごとの景色を旅する。
         * 背景の景色は fronz-river.js が描く。ここでは時代ごとの区画と、時代への入口を作る。
         */
        const eras = [...new Set(works.map((w) => w.era))].sort((a, b) => a - b);

        // 最初の画面から、どの時代にどの作品があるか見えるように
        const gates = document.createElement("nav");
        gates.id = "era-gates";
        gates.setAttribute("aria-label", "時代");

        const rail = document.createElement("nav");
        rail.id = "era-rail";
        rail.setAttribute("aria-label", "いまいる時代");

        eras.forEach((era) => {

            const names = works.filter((w) => w.era === era).map((w) => w.title), subs = works.filter((w) => w.era === era && w.sub).map((w) => w.sub);

            const gate = document.createElement("a");
            gate.href = `#era-${era}`;
            gate.innerHTML =
                `<span class="gate-num">${KANJI[era] || era}</span>` +
                `<span class="gate-names">${names.map((n) => `<span>${n}</span>`).join("")}${subs.map((n) => `<span class="gate-sub">-${n}-</span>`).join("")}</span>`;
            gates.appendChild(gate);

            const dot = document.createElement("a");
            dot.href = `#era-${era}`;
            dot.setAttribute("aria-label", `${eraName(era)}　${names.join("・")}`);
            dot.innerHTML = `<span>${KANJI[era] || era}</span>`;
            rail.appendChild(dot);

        });

        document.getElementById("realm-header").appendChild(gates);
        document.body.appendChild(rail);

        eras.forEach((era) => {

            const row = document.createElement("section");
            row.className = "era";
            row.id = `era-${era}`;

            const inEra = works
                .map((w, i) => ({ w, i }))
                .filter(({ w }) => w.era === era);

            const stage = document.createElement("div");
            stage.className = "era-stage";

            const h = document.createElement("h2");
            h.className = "era-mark";
            h.innerHTML =
                `<span class="era-num">${KANJI[era] || era}</span>` +
                `<span class="era-name">${eraName(era)}</span>`;
            stage.appendChild(h);

            const list = document.createElement("div");
            list.className = "era-works";
            inEra.forEach(({ w, i }) => list.appendChild(workButton(w, i)));
            stage.appendChild(list);

            row.appendChild(stage);
            container.appendChild(row);

        });

        // 時代へ：区画の真ん中（景色がいちばんよく見えるところ）へ下っていく
        const goEra = (e) => {
            const a = e.target.closest("a");
            if (!a) return;
            e.preventDefault();
            const el = document.querySelector(a.getAttribute("href"));
            const y = el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) / 2
                - (Number(el.style.getPropertyValue("--stops")) || 0) * (Number(el.style.getPropertyValue("--step")) || 0) * window.innerHeight / 2;   // 景色がいくつもある時代は、最初の景色へ
            const calm = document.documentElement.dataset.motion === "off" ||
                window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            window.scrollTo({ top: y, behavior: calm ? "auto" : "smooth" });
        };
        gates.addEventListener("click", goEra);
        rail.addEventListener("click", goEra);

        const end = document.createElement("p");
        end.className = "time-end reveal";
        end.textContent = "そして、時は流れ続ける。";
        container.appendChild(end);

    } else if (layout === "timeline-classic") {

        /*
         * 時の流れ：上から下へ一本の流れが通り、
         * 同じ時代の作品はその流れから横に枝分かれして並ぶ。
         */
        const river = document.createElement("div");
        river.className = "time-river";
        river.setAttribute("aria-hidden", "true");
        container.appendChild(river);

        const eras = [...new Set(works.map((w) => w.era))].sort((a, b) => a - b);

        eras.forEach((era) => {

            const row = document.createElement("div");
            row.className = "era reveal";

            const inEra = works
                .map((w, i) => ({ w, i }))
                .filter(({ w }) => w.era === era);

            row.style.setProperty("--count", String(inEra.length));

            row.innerHTML =
                `<div class="era-mark"><span class="era-num">${KANJI[era] || era}</span>` +
                `<span class="era-name">${eraName(era)}</span></div>`;

            const list = document.createElement("div");
            list.className = `era-works${inEra.length > 1 ? " is-branch" : ""}`;

            inEra.forEach(({ w, i }) => list.appendChild(workButton(w, i)));

            row.appendChild(list);
            container.appendChild(row);

        });

        const end = document.createElement("p");
        end.className = "time-end reveal";
        end.textContent = "そして、時は流れ続ける。";
        container.appendChild(end);

    } else if (layout === "stages") {

        /*
         * 押すと世界が開くページ。ダイヤを押すと、
         * その世界の景色が広がり、説明がパネルに出る。順に回らなくてよい。
         * 背景は世界ごとのスクリプトが #realm-canvas に描く
         * （ミスセオは misseo-mirror.js、その他の世界は other-crystals.js、魂界は soul-river.js、
         *   刹那の奈落は abyss-fall.js、エイリアスは alias-floor.js）。
         */
        const header = document.getElementById("realm-header");
        // rise の世界（魂界、刹那の奈落、エイリアス）は、設定の言葉を下へ送りながら読む。ほかは導入文の下に小さく置く
        if (realm.rise && lore.length) {
            document.body.classList.add("is-rise");
            const cue = document.createElement("p");
            cue.className = "rise-cue";
            // 送りはじめたら、景色の中の光や名前と重ならないうちに消える
            window.addEventListener("scroll", () => { cue.style.opacity = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.1)); }, { passive: true });
            cue.textContent = realm.cue || "下へ";
            header.appendChild(cue);
        } else if (lore.length) header.appendChild(loreBox);
        else loreBox.remove();

        const gates = document.createElement("nav");
        gates.id = "stage-gates";
        gates.setAttribute("aria-label", "作品");

        works.forEach((w, i) => {
            const b = document.createElement("button");
            b.type = "button";
            b.dataset.index = String(i);
            b.textContent = w.label || w.title; if (w.label) b.classList.add("is-long");   // ダイヤの下に添える名前。位置は背景のスクリプトが決める
            b.addEventListener("click", () => toggleWork(i, b));
            gates.appendChild(b);
        });

        header.after(gates);

    } else {

        /* 散らばる世界：それぞれが独立した、ひとつの世界として浮かぶ */
        const field = document.createElement("div");
        field.className = "scatter";

        works.forEach((w, i) => {

            const btn = workButton(w, i);
            btn.classList.add("reveal");
            btn.style.setProperty("--float", `${(i * 1.3) % 4}s`);
            field.appendChild(btn);

        });

        container.appendChild(field);

    }


    /* ---------- 読む位置に来たものから静かに現れる ---------- */

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.2, rootMargin: "0px 0px -8% 0px" }
    );

    document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
    document.documentElement.classList.add("has-reveal");


    /* ---------- 作品パネル ---------- */

    const panel = document.getElementById("work-panel");
    const eyebrow = document.getElementById("work-eyebrow");
    const nameEl = document.getElementById("work-name");
    const summaryEl = document.getElementById("work-summary");
    const link = document.getElementById("work-link");
    const soon = document.getElementById("work-soon");

    let openIndex = null;
    let openButton = null;

    // 背景の絵に、どの作品が開いたかを知らせる
    function tellWork(index) {
        window.RyuOpenWork = index;
        window.dispatchEvent(new CustomEvent("ryu-work", { detail: { index } }));
    }

    function closeWork() {

        openIndex = null;
        openButton?.classList.remove("is-selected");
        openButton = null;

        document.body.classList.remove("has-selection");
        tellWork(-1);
        panel.classList.remove("is-open");
        panel.setAttribute("aria-hidden", "true");

    }

    function toggleWork(index, btn) {

        if (openIndex === index) {
            closeWork();
            return;
        }

        const w = works[index];

        openButton?.classList.remove("is-selected");
        openIndex = index;
        openButton = btn;
        btn.classList.add("is-selected");

        document.body.classList.add("has-selection");
        tellWork(index);

        eyebrow.textContent =
            [realm.name, w.era ? eraName(w.era) : null, w.genre || null]
                .filter(Boolean).join("・");
        nameEl.textContent = w.title + (w.sub ? `　-${w.sub}-` : "") + (w.tentative ? "（仮）" : "");
        // 段落（\n\n）と改行（\n）を反映して表示する
        summaryEl.textContent = "";
        (w.summary || "あらすじは準備中。").split("\n\n").forEach((para) => {
            const p = document.createElement("p");
            para.split("\n").forEach((line, i) => {
                if (i > 0) p.appendChild(document.createElement("br"));
                p.appendChild(document.createTextNode(line));
            });
            summaryEl.appendChild(p);
        });
        summaryEl.classList.toggle("is-empty", !w.summary);

        // シリーズ：中の作品をひとつずつ並べる
        (w.items || []).forEach((it) => {
            const box = document.createElement("div");
            box.className = "work-item";
            const add = (tag, cls, text) => {
                const el = document.createElement(tag);
                el.className = cls;
                el.textContent = text;
                box.appendChild(el);
                return el;
            };
            add("h3", "work-item-title", it.title);
            if (it.note) add("p", "work-item-note", it.note);
            if (it.summary) add("p", "work-item-text", it.summary);
            if (it.url) {
                const a = add("a", "work-item-link", it.linkLabel || "作品を見る");
                a.href = it.url;
                if (/^https?:/.test(it.url)) { a.target = "_blank"; a.rel = "noopener"; }
            } else {
                add("p", "work-item-note", "準備中");
            }
            summaryEl.appendChild(box);
        });

        if (w.items) {
            link.hidden = true;
            soon.hidden = true;
        } else if (w.url) {
            link.href = w.url;
            // 作品ではなく「世界」へ入るものは、ボタンの言葉を変えられる
            link.textContent = w.linkLabel || "作品を見る";
            // 外部の作品サイトは別のタブで開き、地図は残しておく
            const external = /^https?:/.test(w.url);
            link.target = external ? "_blank" : "";
            link.rel = external ? "noopener" : "";
            link.hidden = false;
            soon.hidden = true;
        } else {
            link.hidden = true;
            soon.hidden = false;
        }

        panel.classList.add("is-open");
        panel.scrollTop = 0;
        requestAnimationFrame(() => { panel.scrollTop = 0; });
        panel.setAttribute("aria-hidden", "false");

    }

    document.getElementById("work-close").addEventListener("click", closeWork);

    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            closeWork();
        }
    });

    // 開いたまま、隣の世界へ移れるように
    if (layout === "stages" && works.length > 1) {
        const buttons = [...document.querySelectorAll("#stage-gates button")];
        const step = (d) => {
            if (openIndex === null) return;
            const n = (openIndex + d + works.length) % works.length;
            toggleWork(n, buttons[n]);
        };
        const nav = document.createElement("div");
        nav.id = "work-steps";
        [["前の世界", -1], ["閉じる", 0], ["次の世界", 1]].forEach(([label, d]) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = label;
            b.addEventListener("click", () => d ? step(d) : closeWork());
            nav.appendChild(b);
        });
        document.getElementById("work-panel-inner").appendChild(nav);
        window.addEventListener("keydown", (e) => {
            if (e.key === "ArrowRight") step(1);
            if (e.key === "ArrowLeft") step(-1);
        });
    }

});
