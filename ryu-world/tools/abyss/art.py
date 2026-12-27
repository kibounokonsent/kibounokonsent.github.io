"""奈落のページの絵（Claude が計算で描く）： python3 tools/abyss/art.py
   worlds … 腐った世界 八つ（4×2）　husk … 作品の入る、破れた皮　bark … 腐った根の肌 三本"""
import os,sys
D=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,D+'/../map')
from rot import *
P=D+'/../../assets/images/abyss/'
png(P+'worlds.webp',np.vstack([np.hstack([rotten(r*4+c,448) for c in range(4)]) for r in range(2)]),80)
png(P+'husk.webp',rotten(2,1024,True,1.02),82)
png(P+'bark.webp',np.vstack([bark(i,2048,224) for i in range(3)]),78)
