import sys,json
from faster_whisper import WhisperModel
src,out,s,e=sys.argv[1:5]
m=WhisperModel(sys.argv[5] if len(sys.argv)>5 else 'base.en',compute_type='int8',cpu_threads=2)
W=[]
for g in m.transcribe(src,word_timestamps=True,clip_timestamps=[float(s),float(e)],condition_on_previous_text=False)[0]:
    W+=[(round(w.start,2),round(w.end,2),w.word.strip()) for w in g.words]; print(f'{g.start:7.1f} {g.text}',flush=True)
json.dump(W,open(out,'w'))
