import sys, os, json, subprocess
G = open(sys.argv[1]).read().split("\nplan = json.load")[0]
PLAN, ITEM, FFM = sys.argv[2], sys.argv[3], sys.argv[4]
sys.argv = ["gen.py", sys.argv[5], os.path.dirname(PLAN), "x", FFM]
exec(G)

def upbeat(path, secs, seed=1):
    import numpy as np, wave
    sr=44100; t=np.arange(int(sr*secs))/sr; bpm=112; beat=60/bpm
    prog=[[261.63,329.63,392.0],[196.0,246.94,293.66],[220.0,261.63,329.63],[174.61,220.0,261.63]]
    sig=np.zeros_like(t); bar=beat*4
    for k in range(int(secs/bar)+1):
        ch=prog[k%4]; s=int(k*bar*sr); e=min(len(t),int((k+1)*bar*sr))
        if s>=len(t): break
        tt=t[s:e]-k*bar
        for f in ch: sig[s:e]+=0.18*np.sin(2*np.pi*f*tt)*np.exp(-tt*0.6)
        for j in range(8):
            a=int((k*bar+j*beat/2)*sr); b=min(len(t),a+int(0.25*sr))
            if a>=len(t): break
            ta=np.arange(b-a)/sr; f=ch[j%3]*2
            sig[a:b]+=0.16*np.sin(2*np.pi*f*ta)*np.exp(-ta*14)
    rng=np.random.default_rng(seed)
    for j in range(int(secs/beat)+1):
        a=int(j*beat*sr); b=min(len(t),a+4000)
        if a>=len(t): break
        ta=np.arange(b-a)/sr; sig[a:b]+=0.55*np.sin(2*np.pi*(60+60*np.exp(-ta*30))*ta)*np.exp(-ta*12)
        a2=int((j+0.5)*beat*sr); b2=min(len(t),a2+1500)
        if a2<len(t): sig[a2:b2]+=0.06*rng.standard_normal(b2-a2)*np.exp(-np.arange(b2-a2)/300)
    sig=sig/np.max(np.abs(sig))*0.8; sig*=np.minimum(1,np.minimum(t/0.5,(secs-t)/1.2))
    with wave.open(path,"w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(sig,-1,1)*32767).astype(np.int16).tobytes())
from PIL import Image
p = [x for x in json.load(open(PLAN)) if x["id"] == ITEM][0]
D = os.path.dirname(PLAN); W, H, FPS, Z = 1080, 1920, 30, 1.14
end = p["dur"] + 1.2; starts = p["starts"] + [end]; n = len(p["scenes"])
wav = f"{D}/{ITEM}_m.wav"; (upbeat if p.get("mood") == "upbeat" else music)(wav, end, 7)
out = f"{D}/{ITEM}.mp4"
ff = subprocess.Popen([FFM, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
    "-i", f"{D}/{ITEM}.mp3", "-i", wav, "-filter_complex", "[1:a]volume=1.0,apad[v];[2:a]volume=0.16[m];[v][m]amix=inputs=2:duration=shortest:normalize=0[a]",
    "-map", "0:v", "-map", "[a]", "-t", f"{end:.2f}", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", "-maxrate", "560k", "-bufsize", "1120k", "-threads", "1", "-preset", "veryfast",
    "-x264-params", "rc-lookahead=10:ref=1:bframes=0", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
prev = None
for i, b in enumerate(p["scenes"]):
    big = cover(b["photo"], W, H, Z); _cache.clear(); import gc; gc.collect(); layers, panel = layout(W, H, b)
    nf = int(round((starts[i + 1] - starts[i]) * FPS)); dirx = 1 if i % 2 == 0 else -1
    for f in range(nf):
        t = f / nf; vw, vh = int(W * Z / (1 + 0.10 * t)), int(H * Z / (1 + 0.10 * t))
        cx = (big.width - vw) / 2 + dirx * (big.width - vw) / 2 * (t - .5) * .8; cy = (big.height - vh) / 2
        bg = frost(scrim(big.crop((int(cx), int(cy), int(cx) + vw, int(cy) + vh)).resize((W, H), Image.BILINEAR)), panel)
        fr = compose(bg, layers, 9 if i == 0 else f / FPS, W, H, ("@theco.llab_", (n, i, t)))
        if prev is not None and f < 14: fr = Image.blend(prev, fr, (f + 1) / 15)
        if f == nf - 1: prev = fr
        ff.stdin.write(cine(fr, 0).tobytes())
ff.stdin.close(); ff.wait(); os.remove(wav)
b0 = p["scenes"][0]; layers, panel = layout(W, H, b0)
cine(compose(frost(scrim(cover(b0["photo"], W, H)), panel), layers, 9, W, H, ("@theco.llab_", None))).save(f"{D}/{ITEM}_thumb.jpg", quality=90)
print(json.dumps({ITEM: ff.returncode}))
