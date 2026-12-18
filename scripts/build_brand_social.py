#!/usr/bin/env python3
"""Build selected static MODULOS share assets from the local brand system."""
from __future__ import annotations
import argparse, math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

PROJECT_ROOT=Path(__file__).resolve().parents[1]
ROOT=PROJECT_ROOT/'src' if (PROJECT_ROOT/'src').is_dir() else PROJECT_ROOT
BRAND=ROOT/'assets/brand'
FONTS=BRAND/'fonts'
LOGOS=BRAND/'logos'
SOCIAL=BRAND/'social'
INK=(7,17,31); PAPER=(245,244,239); BLUE=(0,71,179); ELECTRIC=(43,109,246); LIME=(216,255,104); WHITE=(250,251,253)
FONT_REG=FONTS/'Manrope-400.ttf'; FONT_SEMI=FONTS/'Manrope-600.ttf'; FONT_BOLD=FONTS/'Manrope-800.ttf'


def gradient(w,h):
    y,x=np.mgrid[0:h,0:w].astype(np.float32); xn=x/w; yn=y/h
    r=np.sqrt(((xn-.78)/.62)**2+((yn-.42)/.82)**2)
    glow=np.exp(-r*3.1)*.65
    arr=np.zeros((h,w,3),dtype=np.uint8)
    for i,(base,delta) in enumerate(zip(INK,(5,45,127))): arr[:,:,i]=np.clip(base+glow*delta,0,255)
    return Image.fromarray(arr,'RGB')


def cube(draw,cx,cy,size,alpha=100):
    h=size/2; q=size/4
    top=[(cx,cy-h),(cx+h,cy-q),(cx,cy),(cx-h,cy-q)]
    left=[(cx-h,cy-q),(cx,cy),(cx,cy+h),(cx-h,cy+q)]
    right=[(cx,cy),(cx+h,cy-q),(cx+h,cy+q),(cx,cy+h)]
    draw.polygon(left,fill=(BLUE[0],BLUE[1],BLUE[2],int(alpha*.50)),outline=(95,148,232,int(alpha*.78)))
    draw.polygon(right,fill=(ELECTRIC[0],ELECTRIC[1],ELECTRIC[2],int(alpha*.58)),outline=(122,171,251,int(alpha*.84)))
    draw.polygon(top,fill=(63,132,246,int(alpha*.73)),outline=(165,203,255,int(alpha*.9)))


def draw_wordmark(draw,x,y,size,color=WHITE):
    font=ImageFont.truetype(str(FONT_BOLD),size)
    text='MODULOS'; tracking=max(1,size*.035)
    widths=[draw.textlength(c,font=font) for c in text]
    for c,w in zip(text,widths): draw.text((x,y),c,font=font,fill=color); x+=w+tracking
    tile=max(10,int(size*.15))
    draw.rounded_rectangle((x+4,y+size*.26,x+4+tile,y+size*.26+tile),radius=max(2,int(tile*.15)),fill=LIME)
    return x+tile


def build_og():
    w,h=1200,630; im=gradient(w,h); d=ImageDraw.Draw(im,'RGBA')
    # Architectural grid stays atmospheric, never louder than the name.
    for x in range(42,w,80): d.line((x,0,x,h),fill=(160,190,235,10),width=1)
    for y in range(36,h,80): d.line((0,y,w,y),fill=(160,190,235,8),width=1)
    # Dimensional module cluster is held at the right edge with ample space around the lockup.
    for args in [(944,170,132,76),(1082,278,104,68),(930,384,114,63),(1096,477,134,74),(1018,540,76,54)]: cube(d,*args)
    glow=Image.new('RGBA',(w,h),(0,0,0,0)); gd=ImageDraw.Draw(glow,'RGBA')
    gd.ellipse((800,90,1160,520),fill=(*ELECTRIC,28)); glow=glow.filter(ImageFilter.GaussianBlur(72)); im=Image.alpha_composite(im.convert('RGBA'),glow).convert('RGB')
    d=ImageDraw.Draw(im,'RGBA')
    mark=Image.open(LOGOS/'modulos-symbol-white.png').convert('RGBA').resize((84,84),Image.Resampling.LANCZOS)
    im.paste(mark,(78,72),mark)
    d=ImageDraw.Draw(im,'RGBA')
    draw_wordmark(d,170,90,71,WHITE)
    d.line((90,183,1110,183),fill=(227,235,248,50),width=1)
    d.rounded_rectangle((92,239,99,246),radius=2,fill=LIME)
    body=ImageFont.truetype(str(FONT_REG),36)
    d.text((122,222),'An Independent Digital Company.',font=body,fill=(246,248,252,245))
    small=ImageFont.truetype(str(FONT_SEMI),19)
    d.text((92,535),'modulos.in',font=small,fill=LIME)
    return im.convert('RGB')


def build_feed_template():
    w,h=1080,1350
    im=Image.new('RGB',(w,h),PAPER); d=ImageDraw.Draw(im,'RGBA')
    d.rounded_rectangle((48,48,w-48,h-48),radius=30,fill=INK)
    # Atmospheric brand grid and a small modular stack.
    for x in range(104,w-64,72): d.line((x,70,x,h-72),fill=(160,190,235,8),width=1)
    for y in range(104,h-64,72): d.line((70,y,w-70,y),fill=(160,190,235,7),width=1)
    mark=Image.open(LOGOS/'modulos-symbol-white.png').convert('RGBA').resize((62,62),Image.Resampling.LANCZOS)
    im.paste(mark,(92,92),mark); d=ImageDraw.Draw(im,'RGBA')
    draw_wordmark(d,171,100,47,WHITE)
    over=ImageFont.truetype(str(FONT_SEMI),19); body=ImageFont.truetype(str(FONT_REG),30)
    headline=ImageFont.truetype(str(FONT_BOLD),76); cta=ImageFont.truetype(str(FONT_SEMI),21)
    d.line((92,188,w-92,188),fill=(230,237,249,42),width=1)
    d.text((95,286),'MESSAGE TEMPLATE',font=over,fill=LIME)
    d.text((92,392),'[Your headline]',font=headline,fill=WHITE)
    d.text((94,510),'[One clear supporting line goes here.]',font=body,fill=(191,201,216,255))
    d.text((94,552),'Keep it specific. Keep it true.',font=body,fill=(191,201,216,255))
    # A single reusable action tile, not a fake product/UI screenshot.
    d.rounded_rectangle((94,690,348,765),radius=10,fill=(216,255,104,255))
    d.text((125,710),'[ CALL TO ACTION ]',font=cta,fill=INK)
    cube(d,820,900,170,94); cube(d,948,1048,125,67); cube(d,722,1112,96,52)
    d.line((94,1190,w-94,1190),fill=(230,237,249,42),width=1)
    small=ImageFont.truetype(str(FONT_SEMI),18)
    d.text((96,1222),'An Independent Digital Company.',font=small,fill=(218,225,237,255))
    d.text((96,1272),'modulos.in',font=small,fill=LIME)
    return im


def build_feed_svg():
    return '''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1080 1350" width="1080" height="1350" role="img" aria-labelledby="t d">
<title id="t">MODULOS 4:5 social template</title><desc id="d">Editable brand template with replaceable headline, supporting copy and call to action.</desc>
<style>@font-face{font-family:Manrope;src:url('../fonts/Manrope-400.ttf')}@font-face{font-family:Manrope;src:url('../fonts/Manrope-600.ttf');font-weight:600}@font-face{font-family:Manrope;src:url('../fonts/Manrope-800.ttf');font-weight:800}.brand{font-family:Manrope,Arial,sans-serif}</style>
<rect width="1080" height="1350" fill="#F5F4EF"/><rect x="48" y="48" width="984" height="1254" rx="30" fill="#07111F"/>
<g stroke="#A0BEEB" stroke-opacity=".08" stroke-width="1">''' + ''.join(f'<path d="M{x} 70V1278"/>' for x in range(104,1017,72)) + ''.join(f'<path d="M70 {y}H1010"/>' for y in range(104,1287,72)) + '''</g>
<image x="92" y="92" width="62" height="62" href="../logos/modulos-symbol-white.png" xlink:href="../logos/modulos-symbol-white.png"/>
<text class="brand" x="171" y="147" font-size="47" font-weight="800" letter-spacing="5" fill="#fff">MODULOS<tspan fill="#D8FF68">▪</tspan></text>
<path d="M92 188H988" stroke="#E6EDF9" stroke-opacity=".16"/><text class="brand" x="95" y="305" font-size="19" font-weight="600" letter-spacing="3" fill="#D8FF68">MESSAGE TEMPLATE</text>
<text class="brand" x="92" y="475" font-size="76" font-weight="800" fill="#fff">[Your headline]</text>
<text class="brand" x="94" y="554" font-size="30" fill="#BFC9D8">[One clear supporting line goes here.]</text>
<text class="brand" x="94" y="596" font-size="30" fill="#BFC9D8">Keep it specific. Keep it true.</text>
<rect x="94" y="690" width="254" height="75" rx="10" fill="#D8FF68"/><text class="brand" x="125" y="737" font-size="21" font-weight="600" fill="#10141D">[ CALL TO ACTION ]</text>
<g stroke="#8FC0FF" stroke-opacity=".78" stroke-width="2"><path d="M820 815l85 42-85 43-85-43z" fill="#3F84F6"/><path d="M735 857v86l85 43v-86z" fill="#0047B3"/><path d="M820 900v86l85-43v-86z" fill="#2B6DF6"/><path d="M948 981l62 31-62 31-62-31z" fill="#3F84F6"/><path d="M886 1012v63l62 31v-63z" fill="#0047B3"/><path d="M948 1043v63l62-31v-63z" fill="#2B6DF6"/></g>
<path d="M94 1190H986" stroke="#E6EDF9" stroke-opacity=".16"/><text class="brand" x="96" y="1251" font-size="18" font-weight="600" fill="#DAE1ED">An Independent Digital Company.</text><text class="brand" x="96" y="1301" font-size="18" font-weight="600" fill="#D8FF68">modulos.in</text></svg>'''


def build_story_template():
    w,h=1080,1920; im=gradient(w,h).convert('RGB'); d=ImageDraw.Draw(im,'RGBA')
    for x in range(72,w,72): d.line((x,0,x,h),fill=(160,190,235,6),width=1)
    for y in range(72,h,72): d.line((0,y,w,y),fill=(160,190,235,5),width=1)
    mark=Image.open(LOGOS/'modulos-symbol-white.png').convert('RGBA').resize((74,74),Image.Resampling.LANCZOS)
    im.paste(mark,(88,150),mark); d=ImageDraw.Draw(im,'RGBA')
    draw_wordmark(d,180,164,58,WHITE)
    d.line((88,267,w-88,267),fill=(230,237,249,42),width=1)
    over=ImageFont.truetype(str(FONT_SEMI),20); headline=ImageFont.truetype(str(FONT_BOLD),86)
    body=ImageFont.truetype(str(FONT_REG),34); cta=ImageFont.truetype(str(FONT_SEMI),22); small=ImageFont.truetype(str(FONT_SEMI),18)
    d.text((92,440),'MESSAGE TEMPLATE',font=over,fill=LIME)
    d.text((88,572),'[Your headline]',font=headline,fill=WHITE)
    d.text((92,692),'[One short supporting line]',font=body,fill=(191,201,216,255))
    d.text((92,744),'[Keep it clear and specific.]',font=body,fill=(191,201,216,255))
    d.rounded_rectangle((92,916,372,1000),radius=11,fill=(*LIME,255))
    d.text((126,942),'[ CALL TO ACTION ]',font=cta,fill=INK)
    cube(d,820,1250,205,98); cube(d,944,1435,144,70); cube(d,700,1500,112,52)
    d.line((92,1630,w-92,1630),fill=(230,237,249,42),width=1)
    d.text((94,1683),'An Independent Digital Company.',font=small,fill=(218,225,237,255))
    d.text((94,1737),'modulos.in',font=small,fill=LIME)
    return im


def build_story_svg():
    return '''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1080 1920" width="1080" height="1920" role="img" aria-labelledby="t d">
<title id="t">MODULOS 9:16 story template</title><desc id="d">Editable story template with replaceable headline, short supporting copy and call to action.</desc>
<style>@font-face{font-family:Manrope;src:url('../fonts/Manrope-400.ttf')}@font-face{font-family:Manrope;src:url('../fonts/Manrope-600.ttf');font-weight:600}@font-face{font-family:Manrope;src:url('../fonts/Manrope-800.ttf');font-weight:800}.brand{font-family:Manrope,Arial,sans-serif}</style>
<rect width="1080" height="1920" fill="#07111F"/><g stroke="#A0BEEB" stroke-opacity=".06" stroke-width="1">''' + ''.join(f'<path d="M{x} 0V1920"/>' for x in range(72,1080,72)) + ''.join(f'<path d="M0 {y}H1080"/>' for y in range(72,1920,72)) + '''</g>
<image x="88" y="150" width="74" height="74" href="../logos/modulos-symbol-white.png" xlink:href="../logos/modulos-symbol-white.png"/>
<text class="brand" x="180" y="224" font-size="58" font-weight="800" letter-spacing="6" fill="#fff">MODULOS<tspan fill="#D8FF68">▪</tspan></text><path d="M88 267H992" stroke="#E6EDF9" stroke-opacity=".16"/>
<text class="brand" x="92" y="470" font-size="20" font-weight="600" letter-spacing="3" fill="#D8FF68">MESSAGE TEMPLATE</text>
<text class="brand" x="88" y="665" font-size="86" font-weight="800" fill="#fff">[Your headline]</text>
<text class="brand" x="92" y="746" font-size="34" fill="#BFC9D8">[One short supporting line]</text><text class="brand" x="92" y="798" font-size="34" fill="#BFC9D8">[Keep it clear and specific.]</text>
<rect x="92" y="916" width="280" height="84" rx="11" fill="#D8FF68"/><text class="brand" x="126" y="969" font-size="22" font-weight="600" fill="#10141D">[ CALL TO ACTION ]</text>
<g stroke="#8FC0FF" stroke-opacity=".78" stroke-width="2"><path d="M820 1147l103 51-103 51-103-51z" fill="#3F84F6"/><path d="M717 1198v103l103 51v-103z" fill="#0047B3"/><path d="M820 1250v102l103-51v-103z" fill="#2B6DF6"/><path d="M944 1399l72 36-72 36-72-36z" fill="#3F84F6"/><path d="M872 1435v72l72 36v-72z" fill="#0047B3"/><path d="M944 1471v72l72-36v-72z" fill="#2B6DF6"/></g>
<path d="M92 1630H988" stroke="#E6EDF9" stroke-opacity=".16"/><text class="brand" x="94" y="1722" font-size="18" font-weight="600" fill="#DAE1ED">An Independent Digital Company.</text><text class="brand" x="94" y="1776" font-size="18" font-weight="600" fill="#D8FF68">modulos.in</text></svg>'''


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--asset',required=True,choices=['og','social-feed','social-story'])
    args=p.parse_args(); SOCIAL.mkdir(parents=True,exist_ok=True)
    if args.asset=='og':
        out=SOCIAL/'modulos-og-image.png'; build_og().save(out,optimize=True)
    elif args.asset=='social-feed':
        out=SOCIAL/'modulos-social-template-4x5.png'; build_feed_template().save(out,optimize=True)
        svg=SOCIAL/'modulos-social-template-4x5.svg'; svg.write_text(build_feed_svg(),encoding='utf-8')
        print(f'Created {svg} ({svg.stat().st_size:,} bytes)')
    else:
        out=SOCIAL/'modulos-social-template-9x16.png'; build_story_template().save(out,optimize=True)
        svg=SOCIAL/'modulos-social-template-9x16.svg'; svg.write_text(build_story_svg(),encoding='utf-8')
        print(f'Created {svg} ({svg.stat().st_size:,} bytes)')
    print(f'Created {out} ({out.stat().st_size:,} bytes)')

if __name__=='__main__': main()
