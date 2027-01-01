# wav（前後に .15秒ずつ余分をつけた _pad.wav）を mp3 にして、ゲームが読む bgm/*.js に入れる。使い方：sh pack.sh 出力先
cd "$(dirname "$0")/../../.."
for k in satan ball last keel wax suva; do ffmpeg -v error -y -i $1/${k}_pad.wav -c:a libmp3lame -b:a 128k $1/$k.p.mp3
python3 - $1 $k <<'P'
import sys,json,base64
d,k=sys.argv[1:];n=json.load(open(f'{d}/{k}.json'))['d'];import soundfile as sf;n=sf.info(f'{d}/{k}.wav').frames/44100
open(f'bgm/{k}.js','w').write(f'(window.BGM||={{}}).{k}={{pre:.15,d:{n:.5f},b:"{base64.b64encode(open(f"{d}/{k}.p.mp3","rb").read()).decode()}"}};\n')
P
done
# 店のテーマ：六つの重ねと、針のノイズ。数字は kbps、1＝左右をまとめる
enc() { ffmpeg -v error -y -i $1/$2_pad.wav -ac $4 -c:a libmp3lame -b:a $3k $1/$2.p.mp3; }
enc $1 theme_b 96 2; enc $1 theme_v 56 1; enc $1 theme_c 48 1; enc $1 theme_p 64 2; enc $1 theme_f 80 2; enc $1 theme_o 48 1; enc $1 hiss 56 1
python3 - $1 <<'P'
import sys,json,base64
d=sys.argv[1];J=json.load(open(d+'/theme_mix.json'))
for k in ('theme_b','theme_v','theme_c','theme_p','theme_f','theme_o','hiss'):
    D=221538/24000 if k=='hiss' else J['d'];x=',g:'+json.dumps(J['g'],separators=(',',':')) if k=='theme_b' else ',e:.6626' if k=='hiss' else ''
    open(f'bgm/{k}.js','w').write(f'(window.BGM||={{}}).{k}={{pre:.15,d:{D:.6f}{x},b:"{base64.b64encode(open(f"{d}/{k}.p.mp3","rb").read()).decode()}"}};\n')
P
