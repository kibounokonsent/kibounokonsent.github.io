"""data/works.json の本文を、1作品1ファイル（data/works/作品のid.json）に分けるプログラム。入口の読みこみを軽くするためのもの。
使いかた：図書館のフォルダで  python3 tools/optimize/split_works.py
・works.json に本文（paragraphs）ごと貼った本は、分けなくてもそのまま動きます。たまってきたら動かしてください。何度動かしても大丈夫です。
・本文を直すときは data/works/ の中のファイルを直します。直したあとに動かすと、「約○分で読めます」の文字数（len）も数え直します。"""
import json, os, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "data"); F = os.path.join(R, "works.json")
count = lambda ps: sum(len(p.encode("utf-16-le")) // 2 for p in ps if not p.startswith("[[img:"))
def main():
    d = json.load(open(F, encoding="utf-8")); os.makedirs(os.path.join(R, "works"), exist_ok=True); moved = 0
    for w in d["works"]:
        if isinstance(w.get("paragraphs"), list):
            if not re.fullmatch(r"[\w\-]+", w["id"]): print("id に使えない文字があるので、そのままにします：", w["id"]); continue
            p = os.path.join(R, "works", w["id"] + ".json")
            body = {"title": w.get("title", ""), "paragraphs": w["paragraphs"]}
            with open(p + ".tmp", "w", encoding="utf-8") as f: json.dump(body, f, ensure_ascii=False, indent=1); f.write("\n")
            if json.load(open(p + ".tmp", encoding="utf-8")) != body: sys.exit("書きこみに失敗しました：" + p)
            os.replace(p + ".tmp", p); w.pop("paragraphs"); w["text"] = f"data/works/{w['id']}.json"; w["len"] = count(body["paragraphs"]); moved += 1
        elif w.get("text"):
            w["len"] = count(json.load(open(os.path.join(R, "..", w["text"]), encoding="utf-8"))["paragraphs"])
    with open(F + ".tmp", "w", encoding="utf-8") as f: json.dump(d, f, ensure_ascii=False, indent=2); f.write("\n")
    os.replace(F + ".tmp", F); print(f"{moved} 作品の本文を分けました（全 {len(d['works'])} 作品）")
if __name__ == "__main__": main()
