import sys, os, json, subprocess
G = open(sys.argv[1]).read().split("\nplan = json.load")[0]
PLAN, ITEM, FFM = sys.argv[2], sys.argv[3], sys.argv[4]
sys.argv = ["gen.py", sys.argv[5], os.path.dirname(PLAN), "x", FFM]
exec(G)
from PIL import Image
p = [x for x in json.load(open(PLAN)) if x["id"] == ITEM][0]
D = os.path.dirname(PLAN); W, H, FPS, Z = 1080, 1920, 30, 1.14
end = p["dur"] + 1.2; starts = p["starts"] + [end]; n = len(p["scenes"])
wav = f"{D}/{ITEM}_m.wav"; music(wav, end, 7)
out = f"{D}/{ITEM}.mp4"
ff = subprocess.Popen([FFM, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
    "-i", f"{D}/{ITEM}.mp3", "-i", wav, "-filter_complex", "[1:a]volume=1.0,apad[v];[2:a]volume=0.16[m];[v][m]amix=inputs=2:duration=shortest:normalize=0[a]",
    "-map", "0:v", "-map", "[a]", "-t", f"{end:.2f}", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", "-threads", "1", "-preset", "veryfast",
    "-x264-params", "rc-lookahead=10", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
prev = None
for i, b in enumerate(p["scenes"]):
    big = cover(b["photo"], W, H, Z); layers, panel = layout(W, H, b)
    nf = int(round((starts[i + 1] - starts[i]) * FPS)); dirx = 1 if i % 2 == 0 else -1
    for f in range(nf):
        t = f / nf; vw, vh = int(W * Z / (1 + 0.10 * t)), int(H * Z / (1 + 0.10 * t))
        cx = (big.width - vw) / 2 + dirx * (big.width - vw) / 2 * (t - .5) * .8; cy = (big.height - vh) / 2
        bg = frost(scrim(big.crop((int(cx), int(cy), int(cx) + vw, int(cy) + vh)).resize((W, H), Image.BILINEAR)), panel)
        fr = compose(bg, layers, 9 if i == 0 else f / FPS, W, H, ("@theco.llab_", (n, i, t)))
        if prev is not None and f < 7: fr = Image.blend(prev, fr, (f + 1) / 8)
        if f == nf - 1: prev = fr
        ff.stdin.write(fr.tobytes())
ff.stdin.close(); ff.wait(); os.remove(wav)
b0 = p["scenes"][0]; layers, panel = layout(W, H, b0)
compose(frost(scrim(cover(b0["photo"], W, H)), panel), layers, 9, W, H, ("@theco.llab_", None)).save(f"{D}/{ITEM}_thumb.jpg", quality=90)
print(json.dumps({ITEM: ff.returncode}))
