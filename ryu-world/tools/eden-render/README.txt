悠久の楽園の絵を作り直す道具（ふだんは不要）
  必要なもの：gcc、Python 3、numpy、opencv-python、cairocffi
  枝ぶりの計算：gcc -O3 -march=native -ffast-math e.c -o e -lm
  第四層・七つの天界・大樹の扉：mkdir out; python3 scenes.py （four / heavens / door を付けると一枚ずつ）
  二本の樹（作者の絵を水の上に立てる）：python3 mono.py （中の EDEN は assets/eden/places/ の場所に直す）
  第四層と七つの天界の住まいの描き方は town.py、龍の間の霧は python3 void.py
  入口の大樹：entry.c を t2 に、comp.py を comp2.py（中の ./t を ./t2 に）として、python3 entry.py
できた out/*.webp を assets/images/eden/ へ置く。
曲（jesu.mp3、jesu-joy.mp3）は score.py。楽器の音は gleitz/midi-js-soundfonts の FluidR3_GM（CC BY 3.0）から取る。

鳥と、熾天使の天体は、絵には描いていない（ページの上で動かしている。assets/js/eden-lives.js）。
絵に描き込みたいときは、scenes.py の LIVE を False に、mono.py の comp.birds の行と「mk=…*0;Bl=Bl*0」の *0 を外す。
龍の書と龍の間の husk.webp（抜け殻）と dragon-veil.webp は、作者の龍の絵（assets/images/dragon*.png）から作ったもの。
