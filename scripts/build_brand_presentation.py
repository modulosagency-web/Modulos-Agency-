#!/usr/bin/env python3
"""Generate an editable, fact-safe MODULOS 16:9 company presentation template."""
from __future__ import annotations
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.util import Inches, Pt

PROJECT_ROOT=Path(__file__).resolve().parents[1]
ROOT=PROJECT_ROOT/'src' if (PROJECT_ROOT/'src').is_dir() else PROJECT_ROOT
BRAND=ROOT/'assets/brand'; OUT=BRAND/'presentation'
FONTS=BRAND/'fonts'; LOGOS=BRAND/'logos'
C={
 'night':'07111F','ink':'10141D','cobalt':'0047B3','electric':'2B6DF6',
 'paper':'F5F4EF','white':'FFFFFF','lime':'D8FF68','slate':'687181','line':'DADDE4','soft':'DCE4F0'
}

def rgb(hexv): return RGBColor.from_string(hexv.upper())

def add_bg(slide,color):
    shape=slide.shapes.add_shape(MSO_SHAPE.RECTANGLE,0,0,Inches(13.333),Inches(7.5))
    shape.fill.solid(); shape.fill.fore_color.rgb=rgb(C[color]); shape.line.fill.background()
    # Keep background behind subsequently added content.
    slide.shapes._spTree.remove(shape._element); slide.shapes._spTree.insert(2,shape._element)

def add_text(slide,x,y,w,h,text,size=18,color='ink',bold=False,font='Manrope',align=PP_ALIGN.LEFT,valign=MSO_ANCHOR.TOP,margin=0):
    box=slide.shapes.add_textbox(Inches(x),Inches(y),Inches(w),Inches(h))
    tf=box.text_frame; tf.clear(); tf.word_wrap=True
    tf.margin_left=tf.margin_right=Inches(margin); tf.margin_top=tf.margin_bottom=Inches(margin); tf.vertical_anchor=valign
    p=tf.paragraphs[0]; p.alignment=align
    run=p.add_run(); run.text=text; run.font.name=font; run.font.size=Pt(size); run.font.bold=bold; run.font.color.rgb=rgb(C[color])
    return box

def rect(slide,x,y,w,h,fill='paper',line=None,radius=True):
    shp=slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE, Inches(x),Inches(y),Inches(w),Inches(h))
    shp.fill.solid(); shp.fill.fore_color.rgb=rgb(C[fill])
    if line: shp.line.color.rgb=rgb(C[line]); shp.line.width=Pt(1)
    else: shp.line.fill.background()
    return shp

def add_footer(slide,n,dark=False):
    col='soft' if dark else 'slate'
    add_text(slide,.72,7.08,6,.2,'MODULOS  /  An Independent Digital Company.',9,col,True)
    add_text(slide,12.0,7.05,.6,.25,f'{n:02d}',10,col,True,align=PP_ALIGN.RIGHT)

def logo_png(reverse=False):
    canvas=Image.new('RGBA',(1160,240),(0,0,0,0)); mark_path=LOGOS/('modulos-symbol-white.png' if reverse else 'modulos-symbol-blue.png')
    mark=Image.open(mark_path).convert('RGBA').resize((190,190),Image.Resampling.LANCZOS); canvas.alpha_composite(mark,(0,20))
    draw=ImageDraw.Draw(canvas); font=ImageFont.truetype(str(FONTS/'Manrope-800.ttf'),142)
    color=(255,255,255,255) if reverse else (16,20,29,255)
    draw.text((232,26),'MODULOS',font=font,fill=color,stroke_width=0)
    w=draw.textlength('MODULOS',font=font); draw.rounded_rectangle((245+w,70,273+w,98),radius=4,fill=(216,255,104,255))
    return canvas

def add_logo(slide,x,y,w,reverse=False):
    from pptx.enum.shapes import MSO_SHAPE
    bio=BytesIO(); logo_png(reverse).save(bio,format='PNG'); bio.seek(0)
    slide.shapes.add_picture(bio,Inches(x),Inches(y),width=Inches(w))

def add_tile(slide,x,y,size,fill='cobalt',rotation=0):
    shp=slide.shapes.add_shape(MSO_SHAPE.RECTANGLE,Inches(x),Inches(y),Inches(size),Inches(size))
    shp.fill.solid(); shp.fill.fore_color.rgb=rgb(C[fill]); shp.line.fill.background(); shp.rotation=rotation
    return shp

def slide_cover(prs):
    s=prs.slides.add_slide(prs.slide_layouts[6]); add_bg(s,'night')
    # Quiet blue-lit module cluster held to the right so the name owns the opening.
    for x,y,size,c,rot in [(9.4,1.1,1.45,'cobalt',45),(10.85,2.35,1.05,'electric',45),(9.2,3.2,1.08,'cobalt',45),(11.15,4.25,1.38,'electric',45),(10.0,5.2,.82,'cobalt',45)]:
        shp=add_tile(s,x,y,size,c,rot); shp.fill.transparency=25
    add_logo(s,.82,1.35,5.2,True)
    add_text(s,.94,3.05,7.2,.55,'An Independent Digital Company.',24,'white',False)
    rect(s,.94,4.02,.15,.15,'lime',radius=False)
    add_text(s,1.23,3.96,5.8,.35,'A clear name. A consistent system.',13,'soft',True)
    add_text(s,.94,6.48,2.6,.3,'modulos.in',14,'lime',True)
    add_footer(s,1,True)

def slide_services(prs):
    s=prs.slides.add_slide(prs.slide_layouts[6]); add_bg(s,'paper')
    add_text(s,.78,.66,7,.55,'What MODULOS does',30,'ink',True)
    add_text(s,.8,1.28,7,.35,'A focused overview of the services already listed on the company site.',13,'slate')
    labels=[('01','Development','Web · app · software'),('02','Design','UI/UX · graphics'),('03','Video editing','Video content'),('04','Social media','Social channels'),('05','YouTube production','Channel content'),('06','Gaming support','Gaming services')]
    xs=[.8,4.76,8.72]; ys=[2.03,4.30]
    for i,(num,title,sub) in enumerate(labels):
        x=xs[i%3]; y=ys[i//3]
        rect(s,x,y,3.62,1.82,'white','line')
        add_tile(s,x+.24,y+.26,.16,'lime' if i==0 else 'cobalt')
        add_text(s,x+.54,y+.22,2.7,.3,num,10,'slate',True)
        add_text(s,x+.24,y+.72,3.12,.42,title,18,'ink',True)
        add_text(s,x+.24,y+1.25,3.1,.28,sub,11,'slate')
    add_footer(s,2)

def slide_process(prs):
    s=prs.slides.add_slide(prs.slide_layouts[6]); add_bg(s,'night')
    add_text(s,.78,.65,7,.55,'A clear route from brief to launch',28,'white',True)
    add_text(s,.8,1.24,8,.35,'The five stages currently described on the MODULOS website.',13,'soft')
    steps=[('01','Discover','Goals, audience, competitors and success metrics.'),('02','Strategy','Positioning, scope, roadmap and written plan.'),('03','Design','Wireframes and visuals with weekly previews.'),('04','Build','Development, content and QA before launch.'),('05','Launch & grow','Ship, measure, iterate; support after go-live.')]
    gap=.16; x0=.78; card_w=(11.78-gap*4)/5
    for i,(n,title,copy) in enumerate(steps):
        x=x0+i*(card_w+gap)
        rect(s,x,2.05,card_w,3.36,'night','cobalt')
        add_text(s,x+.20,2.32,card_w-.4,.25,n,11,'lime',True)
        add_text(s,x+.20,2.92,card_w-.4,.62,title,16,'white',True)
        add_text(s,x+.20,3.78,card_w-.40,1.34,copy,11,'soft')
    add_footer(s,3,True)

def slide_identity(prs):
    s=prs.slides.add_slide(prs.slide_layouts[6]); add_bg(s,'paper')
    add_text(s,.78,.65,7,.55,'One identity, every touchpoint',28,'ink',True)
    add_text(s,.8,1.24,8,.35,'Name-first. Quiet motion. Consistent colour and typography.',13,'slate')
    rect(s,.82,2.0,5.22,2.25,'night')
    add_logo(s,1.15,2.72,4.5,True)
    add_text(s,6.65,2.0,2.2,.3,'COLOUR',10,'slate',True)
    palette=[('Cobalt','cobalt'),('Electric','electric'),('Ink','ink'),('Night','night'),('Paper','paper'),('Signal','lime')]
    for i,(name,col) in enumerate(palette):
        x=6.66+(i%3)*1.95; y=2.42+(i//3)*1.05
        rect(s,x,y,.42,.42,col,'line' if col=='paper' else None,False)
        add_text(s,x+.52,y+.02,1.3,.22,name,10,'ink',True)
        add_text(s,x+.52,y+.23,1.3,.2,'#'+C[col],8,'slate')
    add_text(s,.84,4.80,2.0,.25,'TYPE',10,'slate',True)
    add_text(s,.84,5.18,5.6,.55,'Manrope  /  weights 400–800',18,'ink',True)
    add_text(s,6.65,4.80,4.9,.25,'MOTION IDENTITY',10,'slate',True)
    add_text(s,6.65,5.18,5.1,.85,'Square modules assemble, align, then settle. Show the name once with intent.',13,'ink')
    add_footer(s,4)

def slide_contact(prs):
    s=prs.slides.add_slide(prs.slide_layouts[6]); add_bg(s,'night')
    add_tile(s,10.3,1.0,1.3,'cobalt',45); add_tile(s,11.5,2.2,.9,'electric',45); add_tile(s,10.0,3.1,.72,'lime',45)
    add_logo(s,.88,1.2,5.3,True)
    add_text(s,.98,2.55,7.8,.65,'An Independent Digital Company.',24,'white')
    add_text(s,.98,4.05,5.5,.3,'Start with a conversation.',14,'soft',True)
    add_text(s,.98,4.65,5.4,.4,'modulos.in',17,'lime',True)
    add_text(s,.98,5.20,5.4,.4,'support@modulos.in',15,'white')
    add_footer(s,5,True)

def build():
    OUT.mkdir(parents=True,exist_ok=True)
    prs=Presentation(); prs.slide_width=Inches(13.333); prs.slide_height=Inches(7.5)
    prs.core_properties.title='MODULOS — Company Presentation Template'
    prs.core_properties.subject='Editable name-first company presentation; factual company information only'
    prs.core_properties.author='MODULOS'
    for maker in (slide_cover,slide_services,slide_process,slide_identity,slide_contact): maker(prs)
    out=OUT/'modulos-company-presentation-template.pptx'; prs.save(out)
    return out

if __name__=='__main__':
    out=build(); print(f'Created {out} ({out.stat().st_size:,} bytes; 5 editable slides)')
