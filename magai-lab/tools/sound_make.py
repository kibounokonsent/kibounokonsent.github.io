import subprocess, numpy as np, json, os, sys
SRC='/home/claude/facebookincubator/meta-open-sound/corpora/oculus-audio-pack/ogg/'
OUT='/home/claude/snd/out/'
SR=22050
def load(name):
    p=subprocess.run(['ffmpeg','-v','error','-i',SRC+name,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(p,dtype=np.float32).copy()
def lowpass(x,fc):
    # 2-pole simple via fft
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);X*=1/np.sqrt(1+(f/fc)**4);return np.fft.irfft(X,len(x)).astype(np.float32)
def retro(x,fc=6500,bits=11):
    x=lowpass(x,fc)
    q=2**(bits-1);x=np.round(x*q)/q  # coarse quantization like old samplers
    return x
def norm(x,peak=.89,rms=None):
    if rms: x=x*(rms/ (np.sqrt(np.mean(x**2))+1e-9))
    m=np.abs(x).max()+1e-9
    if m>peak: x=x*(peak/m)
    return x
def trim(x,th=0.004,pad=0.02):
    idx=np.where(np.abs(x)>th)[0]
    if len(idx)==0:return x
    a=max(0,idx[0]-int(pad*SR));b=min(len(x),idx[-1]+int(pad*3*SR));y=x[a:b].copy()
    n=int(0.01*SR);y[-n:]*=np.linspace(1,0,n);return y
def loopify(x,L,F=1.5,start=2.0):
    a=int(start*SR);n=int(L*SR);f=int(F*SR)
    seg=x[a:a+n+f].copy()
    head=seg[:f]*np.linspace(0,1,f);tail=seg[n:n+f]*np.linspace(1,0,f)
    body=seg[:n].copy();body[:f]=head+tail
    pad=int(.1*SR)
    return np.concatenate([body[-pad:],body,body[:pad]])  # wrap-around padding for gapless looping
def enc(x,name,kbps=48):
    raw=(np.clip(x,-1,1)).astype(np.float32).tobytes()
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',f'{kbps}k',OUT+name+'.mp3'],input=raw,check=True)
    return os.path.getsize(OUT+name+'.mp3')
M={}
def one(key,files,fc=6500,bits=11,gain=1.0,kbps=40,maxlen=None,note=''):
    out=[]
    for i,f in enumerate(files):
        x=trim(load(f))
        if maxlen: 
            x=x[:int(maxlen*SR)];n=int(.05*SR);x[-n:]*=np.linspace(1,0,n)
        x=norm(retro(x,fc,bits))*gain
        nm=f'{key}{i+1 if len(files)>1 else ""}';sz=enc(x,nm,kbps);out.append(nm)
    M[key]={'files':out,'src':files,'note':note}
def loop(key,f,L,fc=5000,bits=11,rms=.12,start=2.0,note=''):
    x=load(f);x=loopify(retro(x,fc,bits),L,start=start);x=norm(x,rms=rms)
    enc(x,key,40);M[key]={'files':[key],'src':[f],'loop':[.1,.1+L],'note':note}
o=lambda s:s+'.ogg'
# ---- events (keys match the game's sfx names) ----
one('step',[o(f'FEETHmn_ShoeConcreteWalk_OS_0{i}') for i in (1,2,3,4,5)],fc=4200,gain=.8,note='コンクリート床を歩く靴音（5種を順に）')
one('stepm',[o(f'FEETHmn_ShoeMetalWalk_OS_0{i}') for i in (1,2,3)],fc=4800,gain=.8,note='金属の床・階段')
one('door',[o('DOORWood_OfficeDoorClose_OS_01'),o('DOORMetl_HatchClose_OS_01')],fc=5200,note='事務室の扉／重い金属扉')
one('locked',[o('DOORHdwr_OfficeDoorKnob_OS_01')],note='鍵のかかったノブを回す')
one('unlock',[o('MECHLock_DoorUnlockKey_OS_01')],note='鍵を開ける')
one('paper',[o('PAPRHndl_BookPageTurns_OS_01'),o('PAPRHndl_PaperCrumple_OS_01')],fc=7000,maxlen=1.2,note='紙をめくる／くしゃくしゃの紙')
one('creak',[o('WOODFric_CreaksCreepy_OS_01'),o('WOODFric_CreaksCreepy_OS_02')],fc=5000,note='きしみ')
one('grind',[o('WOODFric_LargeWoodMetalDrag_OS_01')],fc=4500,maxlen=2.5,note='重い物を引きずる')
one('scrape',[o('METLFric_ScratchCreepy_OS_01'),o('METLFric_ScratchCreepy_OS_02')],fc=5500,note='金属をひっかく（なにかが近くを動く）')
one('lever',[o('MECHLvr_LeverPull_OS_01')],note='レバー')
one('power',[o('MACHHvac_HVACOn_OS_01')],fc=5000,note='電源が入る')
one('thud',[o('WOODImpt_LargeWoodDrop_OS_01'),o('METLImpt_MetalObjDrop_OS_01')],fc=4000,note='何かが落ちる')
one('pickup',[o('OBJKey_KeyDrop_OS_01')],fc=7000,maxlen=.6,note='鍵や小物を拾う')
one('locker',[o('METLHndl_ElectricBoxOpen_OS_01')],fc=5500,note='ロッカーの扉')
one('breath',[o('HMNBrth_MaleBreathing_OS_01')],fc=4500,maxlen=3.0,gain=.7,note='自分の息（男性）')
one('groan',[o('VOXMale_GroanCreepy_OS_01')],fc=4000,note='うめき')
one('whisper',[o('VOXWhsp_WhispersCreepyReverb_OS_01')],fc=5000,gain=.7,note='ささやき（記憶の入口などに）')
one('chain',[o('CHAINMvmt_ChainsCreepy_OS_01')],fc=5000,note='鎖')
one('clock',[o('CLOCKTick_ClockCreepy_OS_01')],fc=5000,note='止まりかけの時計')
one('sting',[o('DSGNImpt_ImpactCreepyReverb_OS_01'),o('DSGNImpt_ImpactCreepyReverb_OS_02')],fc=6000,note='驚かせの一撃')
one('squish',[o('GORESqsh_BloodSquishSlimy_OS_01'),o('GORESqsh_BloodSquishSlimy_OS_02')],fc=5000,note='侵食・体から何かが出る')
one('bones',[o('GOREBone_BonesBreaking_OS_01')],fc=5000,note='喰われる瞬間')
one('creature',[o('CREAMnstr_CreatureCreepyReverb_OS_01')],fc=4500,note='なにかの声（低く）')
# ---- beds (looping room tone per floor) ----
loop('amb0','AMBInd_RoomToneMachineRoom_LOOP_01.ogg',12,fc=3500,rms=.10,note='第一層：機械室の空気')
loop('amb1','MACHMisc_MachineHum_LOOP_02.ogg',10,fc=2500,rms=.10,note='第二層：低いうなり')
loop('amb2','DSGNDron_DroneCreepy_OS_01.ogg',14,fc=3000,rms=.09,start=6,note='第三層：重いドローン')
loop('hvac','MACHHvac_HVAC_LOOP_01.ogg',10,fc=3500,rms=.08,note='換気口のそば')
json.dump(M,open(OUT+'sounds.json','w'),ensure_ascii=False,indent=1)
tot=sum(os.path.getsize(OUT+f) for f in os.listdir(OUT) if f.endswith('.mp3'));print('files',len([f for f in os.listdir(OUT) if f.endswith('.mp3')]),'KB',tot//1024)
