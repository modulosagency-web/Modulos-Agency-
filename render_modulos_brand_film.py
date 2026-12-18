#!/usr/bin/env python3
"""Render the MODULOS 18-second, 16:9 motion-design brand film and deliverable cuts."""
from __future__ import annotations
import math, subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import imageio_ffmpeg

PROJECT_ROOT = Path(__file__).resolve().parents[1]
ROOT = PROJECT_ROOT / "src" if (PROJECT_ROOT / "src").is_dir() else PROJECT_ROOT
BRAND = ROOT / "assets/brand"
OUT = BRAND / "video"
FONT_REG = BRAND / "fonts/Manrope-400.ttf"
FONT_SEMI = BRAND / "fonts/Manrope-600.ttf"
FONT_BOLD = BRAND / "fonts/Manrope-800.ttf"
MARK = BRAND / "logos/modulos-symbol-white.png"
W, H, FPS, DURATION = 1920, 1080, 24, 18
BLUE = (43, 109, 246)
COBALT = (0, 71, 179)
LIME = (216, 255, 104)
WHITE = (248, 249, 251)
SLATE = (155, 169, 190)
INK = (7, 17, 31)


def ease(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3


def fade(t: float, start: float, end: float, tail: float = .35) -> float:
    if t < start or t > end:
        return 0.0
    return min(ease((t-start)/tail), ease((end-t)/tail), 1.0)


def make_background() -> Image.Image:
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    xn, yn = x/W, y/H
    r1 = np.sqrt(((xn-.73)/.68)**2 + ((yn-.42)/.85)**2)
    r2 = np.sqrt(((xn-.18)/.50)**2 + ((yn-.82)/.55)**2)
    blue = np.exp(-r1*3.0)*.38 + np.exp(-r2*4.2)*.10
    arr = np.empty((H, W, 3), dtype=np.uint8)
    arr[:,:,0] = np.clip(INK[0] + 7*blue, 0, 255)
    arr[:,:,1] = np.clip(INK[1] + 37*blue, 0, 255)
    arr[:,:,2] = np.clip(INK[2] + 105*blue, 0, 255)
    return Image.fromarray(arr, "RGB")

BASE = make_background()
F_REG = ImageFont.truetype(str(FONT_REG), 42)
F_SEMI = ImageFont.truetype(str(FONT_SEMI), 42)
F_SMALL = ImageFont.truetype(str(FONT_SEMI), 24)
F_NAME = ImageFont.truetype(str(FONT_BOLD), 136)
F_TAGLINE = ImageFont.truetype(str(FONT_REG), 48)
F_STMT = ImageFont.truetype(str(FONT_BOLD), 92)
F_SERV = ImageFont.truetype(str(FONT_SEMI), 32)
F_URL = ImageFont.truetype(str(FONT_SEMI), 26)
MARK_IMG = Image.open(MARK).convert("RGBA")
VIGNETTE = Image.new("RGBA",(W,H),(0,0,0,0))
_vd = ImageDraw.Draw(VIGNETTE,"RGBA")
for _k in range(5):
    _inset=_k*17
    _vd.rectangle((_inset,_inset,W-1-_inset,H-1-_inset),outline=(0,0,0,5+_k*3),width=18)
VIGNETTE=VIGNETTE.filter(ImageFilter.GaussianBlur(35))


def draw_center(draw: ImageDraw.ImageDraw, text: str, y: float, font: ImageFont.FreeTypeFont,
                fill, tracking: float = 0.0, cx: float = W/2) -> None:
    widths = [draw.textlength(ch, font=font) for ch in text]
    total = sum(widths) + max(0, len(text)-1)*tracking
    x = cx-total/2
    for ch, width in zip(text, widths):
        draw.text((x, y), ch, font=font, fill=fill)
        x += width+tracking


def draw_cube(draw: ImageDraw.ImageDraw, cx: float, cy: float, size: float, alpha: int, tint=BLUE) -> None:
    if alpha <= 0:
        return
    half, quarter = size*.5, size*.25
    top = [(cx, cy-half), (cx+half,cy-quarter), (cx,cy), (cx-half,cy-quarter)]
    left = [(cx-half,cy-quarter),(cx,cy),(cx,cy+half),(cx-half,cy+quarter)]
    right = [(cx,cy),(cx+half,cy-quarter),(cx+half,cy+quarter),(cx,cy+half)]
    def col(c, k): return tuple(max(0,min(255,int(v*k))) for v in c)+(alpha,)
    draw.polygon(left, fill=col(tint,.49), outline=(90,145,255,alpha))
    draw.polygon(right, fill=col(tint,.72), outline=(100,160,255,alpha))
    draw.polygon(top, fill=col(tint,1.28), outline=(147,189,255,alpha))
    draw.line([top[0],top[1],top[2],top[3],top[0]], fill=(181,210,255,alpha), width=2)


def draw_tile(draw: ImageDraw.ImageDraw, cx: float, cy: float, s: float, alpha: int, color=LIME) -> None:
    if alpha <= 0: return
    draw.rounded_rectangle((cx-s/2,cy-s/2,cx+s/2,cy+s/2), radius=max(4,s*.12), fill=(*color,alpha))
    inset=s*.22
    draw.rectangle((cx-inset,cy-inset,cx+inset,cy+inset), outline=(255,255,255,int(alpha*.75)), width=max(1,int(s*.025)))


def draw_frame(t: float) -> Image.Image:
    frame = BASE.copy()
    d = ImageDraw.Draw(frame, "RGBA")
    # Architectural grid: low contrast and slow drift, never competing with the name.
    offset = int((t*18) % 96)
    for x in range(-96+offset, W+96, 96):
        d.line((x,0,x,H), fill=(153,184,236,6), width=1)
    for y in range(0,H+96,96):
        d.line((0,y-offset,W,y-offset), fill=(153,184,236,5), width=1)
    d.line((W*.5,0,W*.5,H), fill=(153,184,236,8), width=1)

    # A few substantial dimensional modules move in an orbit and settle into a grid.
    for i in range(8):
        phase = i*math.tau/8
        transition = ease(min(1,max(0,(t-1.0)/3.0)))
        radius = 370*(1-transition) + 245*transition
        cx = W*.5 + math.cos(phase+t*.24)*radius
        cy = H*.51 + math.sin(phase+t*.24)*radius*.46
        size = 78 + (i%3)*22
        alpha = int(35 + 37*(.5+.5*math.sin(t*.55+phase)))
        # Fade the orbit back while the brand signature holds.
        alpha = int(alpha * (1-.92*fade(t,2.2,6.3,.8)) * (1-.90*fade(t,9.45,14.2,.6)) * (1-.97*fade(t,15.0,18.0,.7)))
        draw_cube(d,cx,cy,size,alpha,COBALT if i%3 else BLUE)

    # A bright single signal travels across the modular grid during the opening.
    p = ease(min(1,max(0,t/3.5)))
    sx = 360 + p*1200
    sy = 594 + math.sin(t*1.25)*54
    trail = [sx-180, sy-70, sx+180, sy+70]
    signal_alpha=int(34*(1-fade(t,2.6,5.8,.5))*(1-fade(t,14.5,16.5,.45)))
    d.line(trail, fill=(LIME[0],LIME[1],LIME[2],signal_alpha), width=2)
    glow_layer = Image.new("RGBA",(W,H),(0,0,0,0))
    gd = ImageDraw.Draw(glow_layer,"RGBA")
    gd.ellipse((sx-35,sy-35,sx+35,sy+35), fill=(*LIME,int(80*signal_alpha/34)))
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(26))
    frame = Image.alpha_composite(frame.convert("RGBA"),glow_layer).convert("RGB")
    d = ImageDraw.Draw(frame,"RGBA")
    draw_tile(d,sx,sy,27,int(255*fade(t,0,4.1,.42)),LIME)

    # The preserved supplied M symbol and wordmark have one composed, measured reveal.
    reveal = fade(t,2.9,6.2,.48)
    if reveal > 0:
        alpha = int(255*reveal)
        mark = MARK_IMG.resize((122,122),Image.Resampling.LANCZOS)
        mark.putalpha(mark.getchannel("A").point(lambda a:int(a*reveal)))
        frame.paste(mark,(W//2-475,H//2-25),mark)
        d = ImageDraw.Draw(frame,"RGBA")
        # Match the brand wordmark; the final lime square echoes its vector signal tile.
        title = "MODULOS"
        widths=[d.textlength(ch,font=F_NAME) for ch in title]
        tracking=12
        total=sum(widths)+tracking*(len(title)-1)
        x=W//2-340
        y=H//2-10
        for ch,wid in zip(title,widths):
            d.text((x,y),ch,font=F_NAME,fill=(*WHITE,alpha),stroke_width=0)
            x+=wid+tracking
        d.rounded_rectangle((x+6,y+81,x+26,y+101),radius=3,fill=(*LIME,alpha))
        # Fine baseline rule gives the lockup a subtle, stable anchor.
        d.line((W*.31,H*.64,W*.69,H*.64),fill=(220,230,247,int(alpha*.17)),width=1)

    # Descriptor: one calm hold under the name, no oversized logo loop.
    desc = fade(t,6.0,10.0,.6)
    if desc:
        d=ImageDraw.Draw(frame,"RGBA")
        draw_center(d,"An Independent Digital Company.",H*.455,F_TAGLINE,(*WHITE,int(255*desc)),tracking=.15)
        d.rounded_rectangle((W/2-38,H*.55,W/2+38,H*.55+4),radius=2,fill=(*LIME,int(220*desc)))
        # Light orbital bars give the statement an ambient cinematic environment.
        for k in range(3):
            r=270+k*62
            alpha=int((24-k*5)*desc)
            d.arc((W/2-r,H/2-r*.40,W/2+r,H/2+r*.40),start=196,end=344,fill=(116,164,255,alpha),width=2)

    # Actual service labels appear once, in a compact modular index.
    services=fade(t,9.45,14.2,.5)
    if services:
        d=ImageDraw.Draw(frame,"RGBA")
        draw_center(d,"WHAT MODULOS MAKES",H*.27,F_SMALL,(*LIME,int(255*services)),tracking=4)
        labels=["Development","Design","Video editing","Social media","YouTube production","Gaming support"]
        positions=[(W*.27,H*.40),(W*.50,H*.40),(W*.73,H*.40),(W*.27,H*.57),(W*.50,H*.57),(W*.73,H*.57)]
        for i,(label,(cx,cy)) in enumerate(zip(labels,positions)):
            stagger=fade(t,9.8+i*.11,14.2,.35)*services
            if stagger<=0: continue
            a=int(255*stagger)
            box_w=450 if i==4 else (390 if i==5 else 360)
            box_h=86
            d.rounded_rectangle((cx-box_w/2,cy-box_h/2,cx+box_w/2,cy+box_h/2),radius=14,
                                fill=(12,25,46,int(225*stagger)),outline=(115,152,208,int(70*stagger)),width=1)
            draw_tile(d,cx-box_w/2+33,cy,14,int(255*stagger),LIME if i==0 else BLUE)
            d.text((cx-box_w/2+60,cy-22),label,font=F_SERV,fill=(*WHITE,a))

    # Ending: resolved name, one line of direction and the real public domain.
    end=fade(t,14.4,18.0,.62)
    if end:
        d=ImageDraw.Draw(frame,"RGBA")
        y=H*.36
        draw_center(d,"MODULOS",y,F_STMT,(*WHITE,int(255*end)),tracking=8)
        name_width=sum(d.textlength(ch,font=F_STMT) for ch in "MODULOS")+8*6
        d.rounded_rectangle((W/2+name_width/2+17,y+43,W/2+name_width/2+32,y+58),radius=2,fill=(*LIME,int(255*end)))
        draw_center(d,"Ideas, made tangible.",H*.51,F_TAGLINE,(*WHITE,int(220*end)),tracking=.1)
        draw_center(d,"modulos.in",H*.64,F_URL,(*LIME,int(255*end)),tracking=2)

    # Letterbox-safe subtle vignette; leaves readable text and UI safe zones.
    # Alpha overlay darkens only the far edges, with no synthetic footage or claims.
    frame=Image.alpha_composite(frame.convert("RGBA"),VIGNETTE).convert("RGB")
    return frame.convert("RGB")


def sound_bed(path: Path) -> None:
    sr=48000
    n=int(DURATION*sr)
    t=np.arange(n,dtype=np.float64)/sr
    # Original quiet synthesized pad; no sampled song or voiceover.
    chord=np.zeros(n,dtype=np.float64)
    progression=[(55.0,82.41,110.0,164.81),(49.0,73.42,98.0,146.83),(65.41,98.0,130.81,196.0),(55.0,82.41,110.0,164.81)]
    span=DURATION/len(progression)
    for j,notes in enumerate(progression):
        env=np.clip((t-j*span)/1.1,0,1)*np.clip(((j+1)*span-t)/1.0,0,1)
        for k,freq in enumerate(notes):
            chord += env*np.sin(2*np.pi*freq*t + .15*k)*(.018/(1+k*.6))
            chord += env*np.sin(2*np.pi*freq*2*t + .2*k)*(.004/(1+k))
    # Soft bell accents at the reveal and resolution, built from sine partials.
    for when,freq in [(2.9,523.25),(5.2,659.25),(9.4,392.0),(14.5,523.25),(16.4,783.99)]:
        dt=t-when; active=dt>=0
        decay=np.exp(-np.maximum(dt,0)*3.2)*active
        chord += .042*decay*(np.sin(2*np.pi*freq*np.maximum(dt,0))+.28*np.sin(2*np.pi*freq*2.01*np.maximum(dt,0)))
    # Very low pulsing warmth; no drum hits that distract from a muted/looping site hero.
    chord += .012*np.sin(2*np.pi*55*t)*(0.45+0.55*np.sin(2*np.pi*t/4.5)**2)
    env=np.minimum(1,t/1.1)*np.minimum(1,(DURATION-t)/1.4).clip(0,1)
    chord *= env
    peak=max(1e-8,np.max(np.abs(chord)))
    chord=(chord/peak*.12).astype(np.float32)
    stereo=np.column_stack((chord, np.roll(chord,int(sr*.012))*.96))
    sf.write(path,stereo,sr,subtype="PCM_16")


def encode_video() -> Path:
    OUT.mkdir(parents=True,exist_ok=True)
    silent=OUT/"modulos-brand-film-silent.mp4"
    master=OUT/"modulos-brand-film.mp4"
    ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
    writer=imageio_ffmpeg.write_frames(str(silent),(W,H),fps=FPS,codec="libx264",pix_fmt_in="rgb24",pix_fmt_out="yuv420p",quality=None,
        macro_block_size=2,output_params=["-crf","18","-preset","medium","-movflags","+faststart"])
    writer.send(None)
    total=int(FPS*DURATION)
    for i in range(total):
        frame=draw_frame(i/FPS)
        writer.send(np.ascontiguousarray(np.asarray(frame,dtype=np.uint8)).tobytes())
        if i%72==0: print(f"Rendered {i}/{total} frames",flush=True)
    writer.close()
    wav=OUT/".brand-film-bed.wav"
    sound_bed(wav)
    cmd=[ffmpeg,"-y","-v","error","-i",str(silent),"-i",str(wav),"-c:v","copy","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart",str(master)]
    subprocess.run(cmd,check=True)
    silent.unlink(missing_ok=True); wav.unlink(missing_ok=True)

    # Poster is a frame from the descriptor beat; same generated motion asset.
    draw_frame(16.2).save(OUT/"modulos-brand-film-poster.jpg",quality=92,optimize=True)
    (OUT/"modulos-brand-film.vtt").write_text('''WEBVTT\n\n00:00:02.900 --> 00:00:06.100\nMODULOS\n\n00:00:06.100 --> 00:00:09.350\nAn Independent Digital Company.\n\n00:00:09.450 --> 00:00:14.100\nDevelopment · Design · Video editing · Social media · YouTube production · Gaming support\n\n00:00:14.500 --> 00:00:18.000\nIdeas, made tangible.\nmodulos.in\n''',encoding="utf-8")
    (OUT/"modulos-brand-film.srt").write_text('''1\n00:00:02,900 --> 00:00:06,100\nMODULOS\n\n2\n00:00:06,100 --> 00:00:09,350\nAn Independent Digital Company.\n\n3\n00:00:09,450 --> 00:00:14,100\nDevelopment | Design | Video editing | Social media | YouTube production | Gaming support\n\n4\n00:00:14,500 --> 00:00:18,000\nIdeas, made tangible.\nmodulos.in\n''',encoding="utf-8")
    # Short, separately deliverable brand reveal and closing tag, cut from this master.
    subprocess.run([ffmpeg,"-y","-v","error","-ss","0","-i",str(master),"-t","6.4","-c:v","libx264","-preset","medium","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-movflags","+faststart",str(OUT/"modulos-motion-intro.mp4")],check=True)
    subprocess.run([ffmpeg,"-y","-v","error","-sseof","-3.6","-i",str(master),"-t","3.6","-c:v","libx264","-preset","medium","-crf","18","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-movflags","+faststart",str(OUT/"modulos-motion-outro.mp4")],check=True)
    subprocess.run([ffmpeg,"-v","error","-i",str(master),"-f","null","-"],check=True)
    return master

if __name__ == "__main__":
    target=encode_video()
    print(f"\nBrand film complete: {target} ({target.stat().st_size:,} bytes)")
    for name in ["modulos-brand-film-poster.jpg","modulos-brand-film.vtt","modulos-brand-film.srt","modulos-motion-intro.mp4","modulos-motion-outro.mp4"]:
        p=OUT/name; print(f"{p.name}: {p.stat().st_size:,} bytes")
