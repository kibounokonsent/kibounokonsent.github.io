"""うまいことを言って締める文をさがす：文末の前に読点でためを作る短い結び、「〜らしい」「〜だけ」などの余韻。python3 tools/text/find.py"""
import re
for f in('data.js','talk.js','bond.js','main.js','close.js','bar.js'):
    for n,l in enumerate(open(f),1):
        if l.lstrip().startswith(('/*','//','   ')) and '"' not in l:continue
        for q in re.findall(r'"([^"\n]{9,})"|`([^`$<]{9,})`',l):
            q=q[0] or q[1]
            if not re.search('[ぁ-ん]',q) or '<div' in q or re.search(r'[{};=]{2}|=>',q):continue
            S=[x for x in re.split(r'(?<=。)|(?<=」)',re.sub('[（）]','',q)) if x.strip()]
            e=S[-1];a=e.rstrip('。').split('、')
            if re.search(r'(らしい|みたいだ|だけだった|だけだ|かもしれない|気がする|と思う|わからない|しなかった|なかった|ままだった)。?$',e) or (len(a)>1 and len(a[-1])<=9 and e.endswith('。') and '「' not in e):print(f'{f}:{n}|{q}')
