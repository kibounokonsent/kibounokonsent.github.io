# 常連の曲（regulars.py の wav）を mp3 にして bgm/*.js に入れる。使い方：sh pack_reg.sh 出力先
cd "$(dirname "$0")/../../.."
for k in lap sir kara beel; do ffmpeg -v error -y -i $1/${k}_pad.wav -c:a libmp3lame -b:a 96k $1/$k.p.mp3
python3 - $1 $k <<'P'
import sys,base64,soundfile as sf
d,k=sys.argv[1:];n=sf.info(f'{d}/{k}.wav').frames/44100
open(f'bgm/{k}.js','w').write(f'(window.BGM||={{}}).{k}={{pre:.15,d:{n:.5f},b:"{base64.b64encode(open(f"{d}/{k}.p.mp3","rb").read()).decode()}"}};\n')
P
done
