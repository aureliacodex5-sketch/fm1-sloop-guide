#!/bin/bash
set -eu
cd "$(dirname "$0")"/..
mkdir -p public/assets/audio public/assets/lcd
cp assets/lcd/*.webp public/assets/lcd/
cp assets/menu-* assets/og-fm1-*.jpg public/assets/
cp translations.js language.js language.css public/
cp menu.css menu.js faq.css faq.js faq-topics.js faq-data.js faq-steps.js public/
cp live.css live.js live-lessons.js live-data.js public/
cp song.css song.js song-data.js song-audio.js public/
cp assets/touch-in-the-night.{mp3,sloopsong} public/assets/
cp night.css night.js night-audio.js night-data.js public/
cp advanced.css advanced.js advanced-data.js fx-patch.js fx-values.js public/
cp lead.css lead.js lab-data.js lab-engine.js lab-audio.js public/
cp assets/sloop-LICENSE.txt assets/Apache-2.0-msfa.txt public/assets/
cp style.css dance.css common.js dance.js dance-data.js intro-data.js theme-data.js audio.js guide.js lessons.js panel.js lcd.js display.js screens.js public/
cp assets/Inter-400.woff2 assets/Inter-700.woff2 assets/OFL-inter.txt assets/sloop.svg public/assets/
cp assets/fm1-*.mid public/assets/
cp assets/audio/*.js public/assets/audio/
# Browsers and CDNs can cache JS and CSS. Publish the lightweight HTML
# last, with content-specific URLs so returning visitors get a coherent build.
python3 - <<'PY'
from pathlib import Path
from hashlib import sha256
root = Path('public')
audio = root/'audio.js'
version = sha256()
for path in sorted((root/'assets/audio').glob('*.js')):
    version.update(path.read_bytes())
audio.write_text(audio.read_text().replace("file+'.js'", "file+'.js?v="+version.hexdigest()[:12]+"'"))
dance = root/'dance.js'
script = dance.read_text()
for path in (root/'assets').glob('fm1-*.mid'):
    key = sha256(path.read_bytes()).hexdigest()[:12]
    script = script.replace(path.name+"'",path.name+'?v='+key+"'")
dance.write_text(script)
for page in ('faq.html','base.html','live.html','avanzato.html','night-intro.html','night.html','lead.html','intermedio.html','index.html'):
    html = Path(page).read_text()
    if page != 'index.html':
        html = html.replace('<html lang="it">','<html lang="it" data-localized-menu>')
    for path in [*(root/'assets').glob('menu-*'),*(root/'assets').glob('fm1-*.mid'),*(root/'assets').glob('touch-in-the-night.*')]:
        key = sha256(path.read_bytes()).hexdigest()[:12]
        html = html.replace('"assets/'+path.name+'"','"assets/'+path.name+'?v='+key+'"')
    for path in [*root.glob('*.css'),*root.glob('*.js')]:
        key = sha256(path.read_bytes()).hexdigest()[:12]
        html = html.replace('"'+path.name+'"','"'+path.name+'?v='+key+'"')
    tmp = root/('.'+page+'.tmp')
    tmp.write_text(html)
    tmp.replace(root/page)
PY
python3 tools/home.py
