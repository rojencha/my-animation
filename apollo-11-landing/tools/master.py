# Master without mux.sh (which needs ffmpeg 7): measure loudness, plain gain + limiter to -14 LUFS, mux. Works on ffmpeg 6.
import subprocess,re,sys,os,numpy as np,soundfile as sf
from scipy.signal import resample_poly
sys.path.insert(0,os.environ['LIB']+'/core/audio'); from sfx import limit
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out=H+'/apollo-11-landing.mp4'
def meas(p):
    s=subprocess.run(['ffmpeg','-hide_banner','-i',p,'-vn','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary:')[-1]
    return float(re.search(r'I:\s+(-?[\d.]+)',s)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',s)[1])
x,sr=sf.read(H+'/out/mix.wav'); g=0
for _ in range(4):
    y=np.stack([resample_poly(limit(resample_poly(x[:,i]*10**(g/20),2,1),10**(-2/20),.004),1,2) for i in(0,1)],1)
    sf.write(H+'/out/master.wav',y,sr,subtype='PCM_24'); I,P=meas(H+'/out/master.wav'); print(f'gain {g:.2f} dB -> {I} LUFS, peak {P} dBTP')
    if abs(I+14)<.15: break
    g+=-14-I
subprocess.run(['ffmpeg','-v','error','-y','-i',H+'/out/video.mp4','-i',H+'/out/master.wav','-map','0:v','-map','1:a','-vf','noise=alls=1:allf=t','-c:v','libx264','-crf','18','-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-movflags','+faststart',out],check=True)
print('film',*meas(out))
