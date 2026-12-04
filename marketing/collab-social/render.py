"""The Co.LLab(TM) post renderer (v2: site photography behind every text slide; slides may set "photo").
carousel(slides, outdir) -> JPEG paths. A slide is a dict (kicker, headline, emph, body, hsize) or the string "FIG"
for the Omnidirectional Enterprise(TM) Metatron's Cube figure. reel(scenes, out) -> MP4. check(path) -> layout OK."""
import os, sys, io, json, math, wave, hashlib, itertools, subprocess, urllib.request, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
# v2: every text slide/scene sits on a site photo (frosted panel for the text). A slide may set "photo": "<slug>".
RAW = "https://raw.githubusercontent.com/letsbuildleadership-ship-it/the-collab/main/"
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
# Owner rule: never use assets/img/brand/storefront-neon.jpg (orange neon sign) or stage.jpg.
PHOTOS = {  # slug -> (path, focus x, focus y); stage.jpg excluded (people photo, needs consent for ads)
    "scaffolding": ("assets/img/editorial/scaffolding.jpg", .5, .4), "storefront": ("assets/img/editorial/storefront.jpg", .5, .45),
    "track": ("assets/img/editorial/track.jpg", .5, .56), "racks": ("assets/img/editorial/racks.jpg", .4, .62),
    "booth": ("assets/img/editorial/booth.jpg", .5, .58), "lake": ("assets/img/editorial/lake.jpg", .6, .5),
    "arch": ("assets/img/editorial/arch.jpg", .45, .72), "amber": ("assets/img/editorial/amber.jpg", .5, .5),
    "craft": ("assets/img/photography/craft.jpg", .5, .5), "gateway": ("assets/img/photography/gateway.jpg", .5, .5),
    "resilience": ("assets/img/photography/resilience.jpg", .5, .5), "brand-mark": ("assets/img/photography/brand-mark.jpg", .5, .5),
    "the-path": ("assets/img/photography/the-path.jpg", .55, .5), "infrastructure": ("assets/img/photography/infrastructure.jpg", .5, .5),
    "ascension": ("assets/img/photography/ascension.jpg", .5, .5), "reliable-systems": ("assets/img/photography/reliable-systems.jpg", .5, .5), "storefront-green": ("assets/img/brand/storefront-green.jpg", .5, .5),
}
ROTATION = ["scaffolding", "track", "gateway", "racks", "infrastructure", "the-path", "craft",
            "arch", "storefront", "ascension", "booth", "reliable-systems", "storefront-green", "resilience", "amber", "lake", "brand-mark"]
ORANGE = (255, 89, 37); INK = (15, 29, 19)
_img = {}
def _load(rel):
    if rel not in _img:
        p = os.path.join(REPO, rel)
        im = Image.open(p) if os.path.exists(p) else Image.open(io.BytesIO(urllib.request.urlopen(RAW + rel, timeout=60).read()))
        im.load(); _img[rel] = im
    return _img[rel]
def _seed(items):
    first = next((x for x in items if isinstance(x, dict)), {})
    return int(hashlib.md5(str(first.get("headline", "")).encode()).hexdigest(), 16)
def _pick(s, k=0, base=0):
    """Photo for item k of a post: explicit "photo", else a step of 5 through the 18-photo rotation (no repeats in a post)."""
    if isinstance(s, dict) and s.get("photo") in PHOTOS: return s["photo"]
    return ROTATION[(base + k * 5) % len(ROTATION)]
def _photo(slug, W, H, extra=1.0):
    rel, fx, fy = PHOTOS.get(slug, PHOTOS["scaffolding"]); im = _load(rel).convert("RGB")
    tw, th = int(W * extra), int(H * extra); sc = max(tw / im.width, th / im.height)
    im = im.resize((max(tw, round(im.width * sc)), max(th, round(im.height * sc))), Image.LANCZOS)
    x = min(max(int(im.width * fx - tw / 2), 0), im.width - tw); y = min(max(int(im.height * fy - th / 2), 0), im.height - th)
    a = np.asarray(im.crop((x, y, x + tw, y + th))).astype(np.float32) / 255
    lo, hi = np.percentile(a, 1), np.percentile(a, 99.5); a = np.clip((a - lo) / max(hi - lo, 1e-3), 0, 1)
    a = np.clip((a - .5) * 1.15 + .5, 0, 1) * .95 * np.array([1.03, 1.0, .92])
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
_gr = {}
def _scrim(im):
    W, H = im.size
    if (W, H) not in _gr:
        y = np.linspace(0, 1, H)[:, None]
        a = np.maximum(np.clip((.16 - y) / .16, 0, 1) * .75, np.clip((y - .42) / .58, 0, 1) ** 1.3 * .82)
        _gr[(W, H)] = Image.fromarray((np.repeat(a, W, 1) * 255).astype(np.uint8), "L")
    return Image.composite(Image.new("RGB", (W, H), INK), im, _gr[(W, H)])
def _frost(bg, box):
    x0, y0, x1, y1 = [int(v) for v in box]; reg = bg.crop((x0, y0, x1, y1)); sz = reg.size
    reg = reg.resize((max(sz[0] // 4, 1), max(sz[1] // 4, 1)), Image.BILINEAR).filter(ImageFilter.GaussianBlur(7)).resize(sz, Image.BILINEAR)
    reg = Image.blend(reg, Image.new("RGB", sz, INK), .58)
    m = Image.new("L", sz, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, sz[0] - 1, sz[1] - 1), radius=34, fill=255)
    out = bg.copy(); out.paste(reg, (x0, y0), m)
    ImageDraw.Draw(out).rounded_rectangle((x0, y0, x1, y1), radius=34, outline=(255, 255, 255), width=1)
    return out
_LAYOUT = {}  # path -> text bbox, used by check()
FONT = os.path.join(HERE, "fonts", "Inter.ttf")
FONT_URL = "https://github.com/google/fonts/raw/main/ofl/inter/Inter%5Bopsz%2Cwght%5D.ttf"
BG=(0,0,0); WHITE=(253,246,236); EMPH=ORANGE; BODY=(232,222,206); KICK=(253,246,236); FOOT=(253,246,236); SWIPE=(253,246,236)
X0, X1 = 97, 983

def _font(size, wght):
    if not os.path.exists(FONT):
        import urllib.request; os.makedirs(os.path.dirname(FONT), exist_ok=True); urllib.request.urlretrieve(FONT_URL, FONT)
    f = ImageFont.truetype(FONT, int(size))
    try: f.set_variation_by_axes([min(max(size,14),32), wght])
    except Exception: pass
    return f

def _wrap(d, text, font, width):
    lines=[]
    for para in str(text).split("\n"):
        cur=""
        for w in para.split():
            t=(cur+" "+w).strip()
            if d.textlength(t, font=font) <= width or not cur: cur=t
            else: lines.append(cur); cur=w
        lines.append(cur)
    return lines

def _layout(s, W, H, scale=1.0):
    """Text blocks for a slide; returns (draw_fn(im, dy, alpha), panel box, text bbox)."""
    d=ImageDraw.Draw(Image.new("RGB",(8,8))); width=X1-X0-60
    hs=int(s.get("hsize", 74)*scale)
    fk=_font(int(26*scale),700); fh=_font(hs,700); fb=_font(int(34*scale),500)
    blocks=[]
    if s.get("kicker"): blocks.append(("k",[s["kicker"].upper()],fk,INK,int(56*scale),int(30*scale)))
    blocks.append(("h",_wrap(d,s.get("headline",""),fh,width),fh,WHITE,hs*1.18,0))
    if s.get("emph"): blocks.append(("e",_wrap(d,s["emph"],fh,width),fh,EMPH,hs*1.18,0))
    if s.get("body"): blocks.append(("b",_wrap(d,s["body"],fb,width),fb,BODY,int(34*scale)*1.45,int(30*scale)))
    tot=sum(len(L)*lh+gap for _,L,_,_,lh,gap in blocks)
    fy=H-185 if H<1500 else H-330
    pad=50; y0=fy-60-pad-tot; box=(X0-30,y0-pad,X1+30,fy-60)
    def draw(im, dy=0, alpha=1.0):
        if alpha<=0: return
        L=Image.new("RGBA",im.size,(0,0,0,0)); dd=ImageDraw.Draw(L); y=y0+dy
        for kind,Ls,f,c,lh,gap in blocks:
            if kind=="b": y+=gap
            for line in Ls:
                if kind=="k":
                    tw=dd.textlength(line,font=f); dd.rounded_rectangle((X0,y,X0+tw+40,y+lh-6),radius=(lh-6)//2,fill=ORANGE)
                    dd.text((X0+20,y+(lh-6)/2),line,font=f,fill=INK,anchor="lm")
                else: dd.text((X0,y),line,font=f,fill=c)
                y+=lh
            if kind=="k": y+=gap
        if alpha<1: L.putalpha(L.getchannel("A").point(lambda v:int(v*alpha)))
        im.paste(L,(0,0),L)
    return draw, box, (X0, y0, X1, y0+tot)

def _chrome(im, idx=None, total=None, swipe=False):
    W,H=im.size; d=ImageDraw.Draw(im); ff=_font(26,700)
    fy=H-185 if H<1500 else H-330; top=92 if H<1500 else 200
    d.text((X0,fy),"The Co.LLab™",font=ff,fill=FOOT)
    if idx is not None and total:
        t=f"{idx}/{total}"; d.text((X1-d.textlength(t,font=ff),fy),t,font=ff,fill=FOOT)
    if swipe:
        t="Swipe ›"; d.text((X1-d.textlength(t,font=ff),top),t,font=ff,fill=SWIPE)
    return im

def _frame(s, W, H, idx=None, total=None, swipe=False, scale=1.0, k=0, base=0):
    draw, box, bbox = _layout(s, W, H, scale)
    im = _frost(_scrim(_photo(_pick(s, k, base), W, H)), box); draw(im)
    im = _chrome(im, idx, total, swipe); im.info["bbox"] = bbox
    return im

# Omnidirectional Enterprise(TM) as Metatron's Cube: exact geometry.
# 13 equal circles (center, ring at 2r, ring at 4r on the same six axes, neighbors tangent); 78 lines joining every pair of centers.
# Inner ring = independent (held inside an enterprise); outer ring = external, dependent participants.
FIG_ROLE={"core":("core",["The Co.LLab™","Leadership","Infrastructure™"]),
 "i90":("in",["People"]),"i30":("in",["Knowledge + IP"]),"i330":("in",["Technology"]),
 "i270":("in",["Products &","Services"]),"i210":("in",["Capital"]),"i150":("in",["Creators"]),
 "o90":("out",["Enterprises"]),"o30":("out",["Partners"]),"o330":("out",["Nonprofits"]),
 "o270":("out",["Communities"]),"o210":("out",["Members"]),"o150":("out",["Founders"])}

def figure(idx=None, total=None, kicker="Omnidirectional Enterprise™", W=1080, H=1350):
    SS=2; S=lambda v:v*SS
    im=Image.new("RGB",(W*SS,H*SS),BG); d=ImageDraw.Draw(im)
    r=84; cx=W/2; cy=612 if H<1500 else 900
    def pt(dist,deg):
        t=math.radians(deg); return (cx+dist*math.cos(t), cy-dist*math.sin(t))
    C={"core":pt(0,0)}
    for k in range(6):
        a=(90+60*k)%360; C[f"i{a}"]=pt(2*r,a); C[f"o{a}"]=pt(4*r,a)
    for p,q in itertools.combinations(C.values(),2):
        d.line([(S(p[0]),S(p[1])),(S(q[0]),S(q[1]))],fill=(185,185,185),width=round(S(1.9)))
    for x,y in C.values():
        d.ellipse([S(x-r),S(y-r),S(x+r),S(y+r)],outline=(235,235,235),width=round(S(2.0)))
    for key,(x,y) in C.items():
        role,lines=FIG_ROLE[key]
        f=_font(S(16),700 if role!="out" else 520); col=(255,255,255) if role!="out" else (222,222,222)
        lh=S(21); top=S(y)-lh*len(lines)/2-S(2)
        for i,t in enumerate(lines):
            w=d.textlength(t,font=f)
            d.text((S(x)-w/2,top+i*lh),t,font=f,fill=col,stroke_width=S(5),stroke_fill=BG)
    fk=_font(S(29),560); ff=_font(S(26),500); top=92 if H<1500 else 200
    d.text((S(X0),S(top)),"——  "+kicker.upper(),font=fk,fill=KICK)
    if idx is not None and total and idx<total:
        t="Swipe ›"; d.text((S(X1)-d.textlength(t,font=ff),S(top)),t,font=ff,fill=SWIPE)
    by=cy+460
    d.text((S(X0),S(by)),"Multiple pathways. One ecosystem.",font=_font(S(34),460),fill=(225,225,225))
    d.text((S(X0),S(by+46)),"One source. Currents in every direction.",font=_font(S(27),420),fill=EMPH)
    fy=H-185 if H<1500 else H-330
    d.text((S(X0),S(fy)),"The Co.LLab™",font=ff,fill=FOOT)
    if idx is not None and total:
        t=f"{idx}/{total}"; d.text((S(X1)-d.textlength(t,font=ff),S(fy)),t,font=ff,fill=FOOT)
    return im.resize((W,H),Image.LANCZOS)

def carousel(slides, outdir):
    os.makedirs(outdir, exist_ok=True); n=len(slides); paths=[]; base=_seed(slides)
    for i,s in enumerate(slides,1):
        im=figure(i,n) if s=="FIG" else _frame(s,1080,1350,i,n,swipe=(i<n),k=i,base=base)
        p=os.path.join(outdir,f"slide_{i:02d}.jpg"); im.save(p,"JPEG",quality=95); paths.append(p)
        if s!="FIG": _LAYOUT[os.path.abspath(p)]=im.info["bbox"]
    return paths

def _ffmpeg():
    try: import imageio_ffmpeg
    except ImportError:
        subprocess.run([sys.executable,"-m","pip","install","-q","imageio-ffmpeg"],check=True); import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()

def _music(path, secs, seed):
    sr=44100; t=np.arange(int(sr*secs))/sr; rng=np.random.default_rng(seed)
    roots=[[110,138.59,164.81],[98,123.47,146.83],[87.31,110,130.81],[82.41,103.83,123.47]]
    sig=np.zeros_like(t); seg=secs/4
    for k,ch in enumerate(roots[seed%4:]+roots[:seed%4]):
        env=np.clip(np.minimum((t-k*seg)/0.6,(k*seg+seg+0.6-t)/0.6),0,1)
        for f in ch:
            for det in (1,1.003,2.0): sig+=env*np.sin(2*np.pi*f*det*t+rng.random()*6)*(0.5 if det==2.0 else 1)
    pulse=(np.sin(2*np.pi*1.5*t)>0.98).astype(float)
    kick=np.convolve(pulse,np.exp(-np.arange(4000)/600)*np.sin(2*np.pi*55*np.arange(4000)/sr))[:len(t)]
    sig=sig/np.max(np.abs(sig))*0.32+kick*0.25; sig*=np.minimum(1,np.minimum(t/0.8,(secs-t)/1.2))
    with wave.open(path,"w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(sig,-1,1)*32767).astype(np.int16).tobytes())

def reel(scenes, out, fps=30, fade=0.4):
    """Scenes hold for sec (default 3); a scene may be "FIG". Photo push-in, text slides up, ambient music.
    Writes <out>_sceneK.png (final state of each scene) for checks."""
    ff=_ffmpeg(); W,H=1080,1920; Z=1.14; base=os.path.splitext(out)[0]
    durs=[3.0 if s=="FIG" else float(s.get("sec",3)) for s in scenes]; secs=sum(durs)
    wav=base+"_a.wav"; _music(wav,secs,int(hashlib.md5(out.encode()).hexdigest(),16)%97)
    cmd=[ff,"-y","-loglevel","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(fps),"-i","-","-i",wav,"-shortest",
         "-c:v","libx264","-preset","veryfast","-threads","1","-x264-params","rc-lookahead=10","-crf","21","-pix_fmt","yuv420p",
         "-c:a","aac","-b:a","128k","-movflags","+faststart",out]
    p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    prev=None; nf_fade=max(int(fade*fps),1); pseed=_seed(scenes)
    for i,(s,dur) in enumerate(zip(scenes,durs)):
        n=int(round(dur*fps))
        if s=="FIG":
            fig=figure(W=W,H=H); fig.save(f"{base}_scene{i+1}.png")
            frames=(fig for _ in range(n))
        else:
            big=_photo(_pick(s,i,pseed),W,H,Z); draw,box,bbox=_layout(s,W,H,1.12); dirx=1 if i%2==0 else -1
            final=_chrome(_frost(_scrim(big.resize((W,H),Image.BILINEAR)),box)); draw(final); final.save(f"{base}_scene{i+1}.png")
            _LAYOUT[os.path.abspath(f"{base}_scene{i+1}.png")]=bbox
            def gen(big=big,draw=draw,box=box,n=n,dirx=dirx,first=(i==0)):
                for k in range(n):
                    t=k/n; vw,vh=int(W*Z/(1+.10*t)),int(H*Z/(1+.10*t))
                    cx=(big.width-vw)/2+dirx*(big.width-vw)/2*(t-.5)*.8; cy=(big.height-vh)/2
                    im=_frost(_scrim(big.crop((int(cx),int(cy),int(cx)+vw,int(cy)+vh)).resize((W,H),Image.BILINEAR)),box)
                    pr=1.0 if first else min(max((k/fps)/0.45,0),1); pr=1-(1-pr)**3
                    draw(im,int(40*(1-pr)),pr); yield _chrome(im)
            frames=gen()
        for k,fr in enumerate(frames):
            if prev is not None and k<nf_fade: fr=Image.blend(prev,fr,(k+1)/nf_fade)
            if k==n-1: prev=fr
            p.stdin.write(fr.tobytes())
    p.stdin.close(); p.wait(); os.remove(wav)
    if p.returncode: raise RuntimeError("ffmpeg failed")
    return out

def check(path, x0=90, x1=990, margin=140, thr=60):
    """True when text stays inside x0..x1 and above height-margin. Photo slides use the recorded text box."""
    b=_LAYOUT.get(os.path.abspath(path))
    if b is not None:
        H=Image.open(path).size[1]; return bool(b[0]>=x0 and b[2]<=x1 and b[3]<H-margin and b[1]>0)
    a=np.asarray(Image.open(path).convert("L")); H=a.shape[0]; ys,xs=np.where(a>thr)
    return True if not len(xs) else bool(xs.min()>=x0 and xs.max()<=x1 and ys.max()<H-margin)
