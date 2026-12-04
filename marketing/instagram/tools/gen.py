"""The Co.LLab(TM) Instagram generator v2: site photography, motion, kinetic type.

Same CLI as v1: gen.py FONT OUTDIR LOGO_SRC FFMPEG [ITEM_ID|""] [PLAN_PATH]
LOGO_SRC is kept for compatibility (unused: the white mark comes from the site).
Photos come from the repo (assets/img/...) when run inside a checkout, otherwise
from raw.githubusercontent.com. A beat/slide may name a photo with "photo": "<slug>";
otherwise one is chosen from the item's pillar pool.
"""
import os, sys, json, io, subprocess, math, wave, hashlib, urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONT = sys.argv[1]; OUT = sys.argv[2]; LOGO_SRC = sys.argv[3]; FFMPEG = sys.argv[4]
ONLY = sys.argv[5] if len(sys.argv) > 5 and sys.argv[5] else None
os.makedirs(OUT, exist_ok=True)

INK = (15, 29, 19); OR = (255, 89, 37); WHITE = (253, 246, 236); SOFT = (232, 222, 206)
RAW = "https://raw.githubusercontent.com/letsbuildleadership-ship-it/the-collab/main/"
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))

# Owner rule: never use assets/img/brand/storefront-neon.jpg (orange neon sign) or stage.jpg.
# slug -> (path, focus x, focus y). stage.jpg is excluded: people photo, needs performer consent for ads.
PHOTOS = {
    "scaffolding": ("assets/img/editorial/scaffolding.jpg", .5, .4), "storefront": ("assets/img/editorial/storefront.jpg", .5, .45),
    "track": ("assets/img/editorial/track.jpg", .5, .56), "racks": ("assets/img/editorial/racks.jpg", .4, .62),
    "booth": ("assets/img/editorial/booth.jpg", .5, .58), "road": ("assets/img/editorial/road.jpg", .5, .5),
    "old-faithful": ("assets/img/editorial/old-faithful.jpg", .5, .5), "lake": ("assets/img/editorial/lake.jpg", .6, .5),
    "arch": ("assets/img/editorial/arch.jpg", .45, .72), "amber": ("assets/img/editorial/amber.jpg", .5, .5),
    "craft": ("assets/img/photography/craft.jpg", .5, .5), "gateway": ("assets/img/photography/gateway.jpg", .5, .5),
    "resilience": ("assets/img/photography/resilience.jpg", .5, .5), "brand-mark": ("assets/img/photography/brand-mark.jpg", .5, .5),
    "the-path": ("assets/img/photography/the-path.jpg", .55, .5), "infrastructure": ("assets/img/photography/infrastructure.jpg", .5, .5),
    "ascension": ("assets/img/photography/ascension.jpg", .5, .5), "reliable-systems": ("assets/img/photography/reliable-systems.jpg", .5, .5),
    "in-the-dark": ("assets/img/photography/in-the-dark.jpg", .3, .7), "storefront-green": ("assets/img/brand/storefront-green.jpg", .5, .5),
}
POOLS = {
    "Proprietary IP": ["craft", "racks", "storefront", "amber", "in-the-dark", "brand-mark"],
    "Omnidirectional Enterprise": ["scaffolding", "infrastructure", "arch", "storefront-green", "reliable-systems"],
    "Leadership infrastructure": ["infrastructure", "ascension", "scaffolding", "resilience", "gateway", "track"],
    "Partnership": ["track", "gateway", "the-path", "arch", "scaffolding", "storefront"],
    "Free door": ["gateway", "the-path", "lake", "track"],
    "Creators": ["booth", "amber", "craft", "racks", "lake"],
}
DEFAULT_POOL = ["scaffolding", "track", "gateway", "storefront", "the-path", "racks"]

_cache = {}
def load(rel):
    if rel in _cache: return _cache[rel]
    p = os.path.join(REPO, rel)
    if os.path.exists(p): im = Image.open(p)
    else: im = Image.open(io.BytesIO(urllib.request.urlopen(RAW + rel, timeout=60).read()))
    im.load(); _cache[rel] = im; return im

def font(size, w="Regular"):
    f = ImageFont.truetype(FONT, size)
    try: f.set_variation_by_name(w)
    except Exception: pass
    return f

MARK = load("assets/img/brand/mark-white.png").convert("RGBA")

def pick(item, k):
    pool = POOLS.get(item.get("pillar"), DEFAULT_POOL)
    off = int(hashlib.md5(item["id"].encode()).hexdigest(), 16) % len(pool)
    return pool[(off + k) % len(pool)]

def cover(slug, W, H, extra=1.0):
    """Photo cover-cropped to W*extra x H*extra around its focus, graded toward the brand palette."""
    rel, fx, fy = PHOTOS.get(slug, PHOTOS["scaffolding"])
    im = load(rel).convert("RGB")
    tw, th = int(W * extra), int(H * extra)
    s = max(tw / im.width, th / im.height)
    im = im.resize((max(tw, round(im.width * s)), max(th, round(im.height * s))), Image.LANCZOS)
    x = min(max(int(im.width * fx - tw / 2), 0), im.width - tw); y = min(max(int(im.height * fy - th / 2), 0), im.height - th)
    im = im.crop((x, y, x + tw, y + th))
    a = np.asarray(im).astype(np.float32) / 255
    lo, hi = np.percentile(a, 1), np.percentile(a, 99.5)       # stretch to full range
    a = np.clip((a - lo) / max(hi - lo, 1e-3), 0, 1)
    a = np.clip((a - .5) * 1.15 + .5, 0, 1) * 0.95
    a = a * np.array([1.03, 1.0, .92])                          # warm, matches site grade
    # CINEMATIC v1: filmic S-curve, teal shadows / amber highlights, vignette
    a = np.clip(a, 0, 1).astype(np.float32); a = a * a * (3 - 2 * a) * .55 + a * .45
    lum = a.mean(axis=2, keepdims=True)
    a += (1 - lum) * np.array([-.048, -.0144, .06], np.float32) + lum * np.array([.065, .012, -.065], np.float32)
    h, w = a.shape[:2]; yy, xx = np.ogrid[0:h, 0:w]; yy = (yy / h - .5).astype(np.float32); xx = (xx / w - .5).astype(np.float32)
    v = 1 - .55 * ((xx ** 2 + yy ** 2) * 2.2) ** 1.3
    a *= np.clip(v, .35, 1)[..., None]
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

_GRAIN = {}
def cine(im, k=0):
    """Film grain + letterbox bars on a finished frame (cinematic look)."""
    W, H = im.size
    if (W, H) not in _GRAIN:
        rng = np.random.default_rng(3)
        _GRAIN[(W, H)] = [(rng.standard_normal((H // 2, W // 2)) * 4).astype(np.int16) for _ in range(4)]
    g = _GRAIN[(W, H)][k % 4].repeat(2, 0).repeat(2, 1)[:H, :W, None]
    a = np.clip(np.asarray(im).astype(np.int16) + g, 0, 255).astype(np.uint8)
    bar = 70 if H == 1920 else 0
    if bar: a[:bar] = 0; a[H - bar:] = 0
    return Image.fromarray(a)

def wrap(d, text, f, maxw):
    out = []
    for para in text.split("\n"):
        line = ""
        for w in para.split(" "):
            t = (line + " " + w).strip()
            if d.textlength(t, font=f) <= maxw: line = t
            else:
                if line: out.append(line)
                line = w
        out.append(line)
    return out

def grad(W, H, top, bot):
    """Vertical darkening: strong at the top band and the bottom half, clear in the middle."""
    y = np.linspace(0, 1, H)[:, None]
    a = np.maximum(np.clip((top - y) / top, 0, 1) * .75, np.clip((y - bot) / (1 - bot), 0, 1) ** 1.3 * .82)
    m = Image.fromarray((np.repeat(a, W, 1) * 255).astype(np.uint8), "L")
    return m

_grads = {}
def scrim(im):
    W, H = im.size
    if (W, H) not in _grads: _grads[(W, H)] = grad(W, H, .16, .42)
    return Image.composite(Image.new("RGB", (W, H), INK), im, _grads[(W, H)])

def layout(W, H, b, last_is_orange=True):
    """Text elements for a beat/slide: list of (RGBA layer, x, y, delay_index). Panel box returned too."""
    m = 72; maxw = W - 2 * m - 72
    tmp = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    big = b.get("big", False)
    hs = (118 if big else 92) if H == 1920 else (104 if big else 80)
    hf = font(hs, "Bold"); lines = wrap(tmp, b["h"], hf, maxw)
    while len(lines) > 5: hs -= 6; hf = font(hs, "Bold"); lines = wrap(tmp, b["h"], hf, maxw)
    lh = int(hs * 1.1)
    els = []  # (kind, payload, height)
    if b.get("tag"):
        els.append(("tag", b["tag"].upper(), 64 + 34))
    for i, ln in enumerate(lines):
        els.append(("h", (ln, OR if (big and i == len(lines) - 1 and last_is_orange) else WHITE, hf), lh))
    if b.get("s"):
        sf = font(42 if H == 1920 else 38, "Medium")
        sl = wrap(tmp, b["s"], sf, maxw); els.append(("gap", None, 22))
        for ln in sl: els.append(("s", (ln, sf), 56))
    if b.get("rows"):
        els.append(("gap", None, 26))
        rf = font(38 if H == 1920 else 34, "Medium"); rb = font(46 if H == 1920 else 40, "Bold")
        for l, r in b["rows"]:
            ll = wrap(tmp, l, rf, maxw - 250)
            els.append(("row", (ll, r, rf, rb), 30 + 48 * len(ll) + 18))
    if b.get("cta"):
        els.append(("gap", None, 34)); els.append(("cta", b["cta"], 92))
    if b.get("legal"):
        lf = font(27, "Bold"); ll = wrap(tmp, b["legal"], lf, maxw)
        els.append(("gap", None, 28))
        for ln in ll: els.append(("legal", (ln, lf), 38))
    total = sum(h for _, _, h in els)
    pad = 54
    bottom = (H - 330) if H == 1920 else (H - 150)    # keep clear of IG reel UI / carousel dots
    y0 = bottom - total - pad
    panel = (m, y0 - pad, W - m, bottom + pad - 20)
    layers = []; y = y0; x = m + 36; k = 0
    for kind, p, h in els:
        if kind == "gap": y += h; continue
        L = Image.new("RGBA", (W - 2 * m, h + 20), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
        if kind == "tag":
            tf = font(28, "Bold"); tw = d.textlength(p, font=tf)
            d.rounded_rectangle((0, 0, tw + 44, 56), radius=28, fill=OR)
            d.text((22, 28), p, font=tf, fill=INK, anchor="lm")
        elif kind == "h": d.text((0, 0), p[0], font=p[2], fill=p[1])
        elif kind == "s": d.text((0, 0), p[0], font=p[1], fill=SOFT)
        elif kind == "row":
            ll, r, rf, rb = p; rw = W - 2 * m - 72
            d.line((0, 4, rw, 4), fill=(255, 255, 255, 90), width=2)
            for j, t in enumerate(ll): d.text((0, 26 + j * 48), t, font=rf, fill=SOFT)
            d.text((rw, 20), r, font=rb, fill=OR, anchor="ra")
        elif kind == "cta":
            cf = font(38, "Bold"); tw = d.textlength(p + "  →", font=cf)
            d.rounded_rectangle((0, 0, tw + 72, 84), radius=42, fill=OR)
            d.text((36, 42), p + "  →", font=cf, fill=INK, anchor="lm")
        elif kind == "legal": d.text((0, 0), p[0], font=p[1], fill=WHITE)
        layers.append((L, x, y, k)); y += h; k += 1
    return layers, panel

def frost(bg, panel):
    x0, y0, x1, y1 = [int(v) for v in panel]
    reg = bg.crop((x0, y0, x1, y1)); sz = reg.size                 # blur at 1/4 res: same look, much faster
    reg = reg.resize((sz[0] // 4, sz[1] // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(7)).resize(sz, Image.BILINEAR)
    reg = Image.blend(reg, Image.new("RGB", reg.size, INK), .58)
    mask = Image.new("L", reg.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, reg.width - 1, reg.height - 1), radius=34, fill=255)
    out = bg.copy(); out.paste(reg, (x0, y0), mask)
    ImageDraw.Draw(out).rounded_rectangle((x0, y0, x1, y1), radius=34, outline=(255, 255, 255), width=1)
    return out

def chrome(im, W, H, right, progress=None):
    d = ImageDraw.Draw(im)
    m = 72; top = 150 if H == 1920 else 64
    if progress is not None:   # story-style segment bars
        n, i, f = progress; gap = 10; sw = (W - 2 * m - gap * (n - 1)) / n
        for j in range(n):
            x = m + j * (sw + gap); d.rounded_rectangle((x, top - 50, x + sw, top - 44), radius=3, fill=(110, 110, 100))
            fill = 1 if j < i else (f if j == i else 0)
            if fill > 0: d.rounded_rectangle((x, top - 50, x + sw * fill, top - 44), radius=3, fill=WHITE)
    mk = MARK.resize((int(MARK.width * 64 / MARK.height), 64), Image.LANCZOS)
    im.paste(mk, (m, top), mk)
    d.text((m + mk.width + 20, top + 32), "THE CO.LLAB™", font=font(32, "Bold"), fill=WHITE, anchor="lm")
    if right: d.text((W - m, top + 32), right, font=font(28, "Bold"), fill=WHITE, anchor="rm")
    return im

def ease(t): t = min(max(t, 0), 1); return 1 - (1 - t) ** 3

def compose(bg, layers, t_since, W, H, chrome_args):
    """bg already scrimmed+frosted. Layers slide up 40px and fade in, staggered 0.09s."""
    fr = bg.copy()
    for L, x, y, k in layers:
        p = ease((t_since - k * 0.09) / 0.45)
        if p <= 0: continue
        if p < 1:
            a = L.getchannel("A").point(lambda v, p=p: int(v * p)); L2 = L.copy(); L2.putalpha(a)
        else: L2 = L
        fr.paste(L2, (x, int(y + 40 * (1 - p))), L2)
    return chrome(fr, W, H, *chrome_args)

def music(path, secs, seed):
    sr = 44100; t = np.arange(int(sr * secs)) / sr
    rng = np.random.default_rng(seed)
    roots = [[110, 138.59, 164.81], [98, 123.47, 146.83], [87.31, 110, 130.81], [82.41, 103.83, 123.47]]
    sig = np.zeros_like(t); seg = secs / 4
    for k, ch in enumerate(roots[seed % 4:] + roots[:seed % 4]):
        env = np.clip(np.minimum((t - k * seg) / 0.6, (k * seg + seg + 0.6 - t) / 0.6), 0, 1)
        for f in ch:
            for det in (1, 1.003, 2.0):
                sig += env * np.sin(2 * np.pi * f * det * t + rng.random() * 6) * (0.5 if det == 2.0 else 1)
    pulse = (np.sin(2 * np.pi * 1.5 * t) > 0.98).astype(float)
    kick = np.convolve(pulse, np.exp(-np.arange(4000) / 600) * np.sin(2 * np.pi * 55 * np.arange(4000) / sr))[: len(t)]
    sig = sig / np.max(np.abs(sig)) * 0.32 + kick * 0.25
    fade = np.minimum(1, np.minimum(t / 0.8, (secs - t) / 1.2)); sig *= fade
    a = (np.clip(sig, -1, 1) * 32767).astype(np.int16)
    with wave.open(path, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(a.tobytes())

def reel(item):
    rid, beats, seed = item["id"], item["beats"], item.get("seed", 1)
    W, H, FPS, Z = 1080, 1920, 30, 1.14
    n = len(beats); durs = [b.get("d", 2.6) + 0.4 for b in beats]
    total = int(sum(durs) * FPS); secs = total / FPS
    wav = os.path.join(OUT, f"_{rid}.wav"); music(wav, secs, seed)
    mp4 = os.path.join(OUT, f"{rid}.mp4")
    ff = subprocess.Popen([FFMPEG, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", wav,
                           "-c:v", "libx264", "-pix_fmt", "yuv420p", "-profile:v", "high", "-crf", "22", "-maxrate", "2400k", "-bufsize", "4800k", "-threads", "1", "-preset", "veryfast",
                           "-x264-params", "rc-lookahead=10:ref=1:bframes=0", "-r", str(FPS), "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", mp4],
                          stdin=subprocess.PIPE)
    prev = None
    for i, b in enumerate(beats):
        big = cover(b.get("photo") or pick(item, i), W, H, Z); _cache.clear()
        layers, panel = layout(W, H, b)
        nf = int(durs[i] * FPS); dirx = 1 if i % 2 == 0 else -1
        for f in range(nf):
            t = f / nf                                              # slow push-in + drift
            vw, vh = int(W * Z / (1 + 0.10 * t)), int(H * Z / (1 + 0.10 * t))
            cx = (big.width - vw) / 2 + dirx * (big.width - vw) / 2 * (t - .5) * .8; cy = (big.height - vh) / 2
            bg = big.crop((int(cx), int(cy), int(cx) + vw, int(cy) + vh)).resize((W, H), Image.BILINEAR)
            bg = frost(scrim(bg), panel)
            # hook readable on frame one; later beats animate in
            fr = compose(bg, layers, 9 if i == 0 else f / FPS, W, H, ("@theco.llab_", (n, i, t)))
            if prev is not None and f < 14: fr = Image.blend(prev, fr, (f + 1) / 15)
            if f == nf - 1: prev = fr
            ff.stdin.write(cine(fr, 0).tobytes())
    ff.stdin.close(); ff.wait(); os.remove(wav)
    if ff.returncode: raise SystemExit(f"ffmpeg failed for {rid}")
    # cover: first beat fully revealed, no progress bars
    b0 = beats[0]; bg = cover(b0.get("photo") or pick(item, 0), W, H, 1.0)
    layers, panel = layout(W, H, b0)
    cine(compose(frost(scrim(bg), panel), layers, 9, W, H, ("@theco.llab_", None))).save(os.path.join(OUT, f"{rid}_cover.jpg"), quality=90)
    return round(secs, 1)

def carousel(item):
    cid, slides = item["id"], item["slides"]; W, H = 1080, 1350; names = []
    for i, s in enumerate(slides, 1):
        bg = cover(s.get("photo") or pick(item, i - 1), W, H)
        layers, panel = layout(W, H, s)
        right = "Swipe →" if i == 1 else ("Link in bio" if i == len(slides) else f"{i:02d} / {len(slides):02d}")
        im = cine(compose(frost(scrim(bg), panel), layers, 9, W, H, (right, None)))
        d = ImageDraw.Draw(im); d.text((72, H - 70), "wearethellab.com", font=font(28, "Bold"), fill=WHITE, anchor="ls")
        fn = f"{cid}_{i:02d}.jpg"; im.save(os.path.join(OUT, fn), quality=90); names.append(fn)
    return names

plan = json.load(open(sys.argv[6])) if len(sys.argv) > 6 else json.load(open(os.path.join(HERE, "plan.json")))
res = {}
for item in plan:
    if ONLY and item["id"] != ONLY: continue
    res[item["id"]] = reel(item) if item["type"] == "REEL" else carousel(item)
print(json.dumps(res))
