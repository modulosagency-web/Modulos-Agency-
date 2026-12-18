#!/usr/bin/env python3
"""Apply the shared MODULOS identity to existing top-level site pages, without touching app logic."""
from pathlib import Path
import re

PROJECT_ROOT=Path(__file__).resolve().parents[1]
ROOT=PROJECT_ROOT/'src' if (PROJECT_ROOT/'src').is_dir() else PROJECT_ROOT
PAGES=['404.html','about.html','admin.html','blog.html','careers.html','contact.html','dashboard.html','designing.html','development.html','gaming-support.html','index.html','login.html','privacy.html','social-media-marketing.html','terms.html','video-editing.html','work.html','youtube-production.html']

def apply(path: Path):
    text=path.read_text(encoding='utf-8'); before=text
    if 'css/brand-system.css' not in text and '</head>' in text:
        text=text.replace('</head>','<link rel="stylesheet" href="css/brand-system.css">\n</head>',1)
    old='<link rel="icon" href="logo-mark.png">'
    if old in text:
        text=text.replace(old,'<link rel="icon" type="image/svg+xml" href="assets/brand/logos/favicon.svg"><link rel="alternate icon" type="image/png" href="logo-mark.png">',1)
    text=text.replace('<meta name="theme-color" content="#0047b3">','<meta name="theme-color" content="#07111F">')
    text=re.sub(r'(<title[^>]*>.*?</title>)',lambda m:re.sub(r'(?i)modulos','MODULOS',m.group(1)),text,flags=re.S)
    text=text.replace('<meta property="og:site_name" content="Modulos">','<meta property="og:site_name" content="MODULOS">')
    # The former public Brand Kit route is intentionally retired; keep the asset library internal.
    text=text.replace('A premium digital agency building brands, products and audiences.','An Independent Digital Company.')
    text=text.replace('<i class="fa-solid fa-bars" aria-hidden="true"></i>','☰')
    text=text.replace('<i class="fa-solid fa-bars"></i>','☰')
    if text!=before: path.write_text(text,encoding='utf-8')
    return text!=before

if __name__=='__main__':
    changed=[]
    for name in PAGES:
        p=ROOT/name
        if p.exists() and apply(p): changed.append(name)
    print('Updated shared brand shell on:',', '.join(changed))
    print('Files touched:',len(changed))
