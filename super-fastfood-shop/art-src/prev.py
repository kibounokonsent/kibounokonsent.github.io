import sys;sys.path.insert(0,'/home/claude/sffs/art')
from bl import *
s=scene();ob=build(PARTS);print(len(ob.data.vertices))
cam(s,(-.9,1.95,-3.4),(-.7,1.35,2),60,960,540,48,'/tmp/r1.png')
cam(s,(1.6,1.9,4.9),(-.6,1.3,-2),60,960,540,48,'/tmp/r2.png')
