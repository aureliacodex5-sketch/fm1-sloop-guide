#!/bin/bash
set -eu
cd "$(dirname "$0")"/..
mkdir -p public/assets/audio public/assets/lcd
# Keep the existing public URLs for shared lesson links and offline copies.
cp src/css/*.css src/js/*.js src/data/*.js public/
cp src/assets/lcd/*.webp public/assets/lcd/
cp src/assets/audio/*.js public/assets/audio/
cp src/assets/menu-* src/assets/og-fm1-*.jpg public/assets/
cp src/assets/{discolabirinto,just-dance}.json src/assets/*-lcd.webp public/assets/
cp src/assets/*.sloopsong src/assets/fm1-*.mid src/assets/touch-in-the-night.mp3 public/assets/
cp src/assets/{sloop-LICENSE.txt,Apache-2.0-msfa.txt,OFL-inter.txt,sloop.svg,Inter-400.woff2,Inter-700.woff2} public/assets/

# Browsers and CDNs can cache JS and CSS. Publish the lightweight HTML
# last, with content-specific URLs so returning visitors get a coherent build.
python3 - <<'PY'
from pathlib import Path
from hashlib import sha256
import json
import os
import re

# The Pages workflow supplies the public site ID. Offline builds omit the script.
token = os.getenv('CLOUDFLARE_WEB_ANALYTICS_TOKEN', '').strip()
if token and not re.fullmatch(r'[0-9a-fA-F]{32}', token):
    raise ValueError('Expected the 32 hex digits from data-cf-beacon in Cloudflare Web Analytics')

root = Path('public')
# The source stylesheets live one directory below the HTML pages.
style = root/'style.css'
style.write_text(style.read_text().replace('url(../assets/', 'url(assets/'))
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
for source in sorted(Path('src').glob('*.html')):
    page = source.name
    html = source.read_text()
    html = html.replace('href="css/', 'href="').replace('src="js/', 'src="').replace('src="data/', 'src="')
    if page != 'index.html':
        html = html.replace('<html lang="it">','<html lang="it" data-localized-menu>')
    for path in [*(root/'assets').glob('menu-*'),*(root/'assets').glob('fm1-*.mid'),*(root/'assets').glob('touch-in-the-night.*'),*(root/'assets').glob('*-lcd.webp'),*(root/'assets').glob('*.sloopsong'),root/'assets/just-dance.json',root/'assets/discolabirinto.json']:
        key = sha256(path.read_bytes()).hexdigest()[:12]
        html = html.replace('"assets/'+path.name+'"','"assets/'+path.name+'?v='+key+'"')
    for path in [*root.glob('*.css'),*root.glob('*.js')]:
        key = sha256(path.read_bytes()).hexdigest()[:12]
        html = html.replace('"'+path.name+'"','"'+path.name+'?v='+key+'"')
    if token:
        # Steps within a lesson update browser history without loading a new page.
        config = json.dumps({'token': token, 'spa': False})
        beacon = f"""  <script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{config}'></script>"""
        html = html.replace('</body>', beacon + '\n</body>')
    tmp = root/('.'+page+'.tmp')
    tmp.write_text(html)
    tmp.replace(root/page)
PY
python3 tools/home.py
