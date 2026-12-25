/* 悠久の楽園：調律の「景色」に合わせて、大樹を登るページ（tree）と前の形（gate）を行き来する。
   ほかのページでは、data-plain と data-scene で行き先を書く（龍の間：plain.html と index.html） */
(function () {
    "use strict";
    if (!document.documentElement.classList.contains("in-eden-shell")) return;   // 枠の外は eden-frame.js が開き直す
    let look = "scene";
    try { look = JSON.parse(localStorage.getItem("ryu-tuning") || "{}").look || "scene"; } catch (e) { /* 既定のまま */ }
    const me = document.currentScript.dataset, here = me.here;
    if ((look === "plain") === (here === "plain")) return;
    document.documentElement.style.visibility = "hidden";
    location.replace(look === "plain" ? me.plain || "../gate/index.html" : me.scene || "../tree/index.html");
})();
