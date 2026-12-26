# SPDX-License-Identifier: GPL-3.0-only
"""Package the hostsim LCD regions and SLOOP's browser audio engine."""
import json
import sys
from base64 import b64encode
from io import BytesIO
from pathlib import Path
from shutil import copyfile
from PIL import Image, ImageChops

frames, source = map(Path, sys.argv[1:])
root = Path(__file__).resolve().parents[1]
data = json.loads((frames / 'state.json').read_text())
controls = data['controls']
def read(name):
    with Image.open(frames / (name+'.ppm')) as im:
        return im.convert('RGB')

# One native screen per page and only the changing pixels of each control.
# All three FX sends are visible together, so their regions must be disjoint.
pages = [read('home')]
width, height = 7*240, 240
for i, ctl in enumerate(controls):
    assert data['tracks'][2]['params'][ctl['id']] == ctl['base']
    base = read(f"{i}-{ctl['base']:03d}")
    pages.append(base)
    if i > 3:
        assert not ImageChops.difference(pages[4], base).getbbox()
    x, y, right, bottom = 240, 240, 0, 0
    for v in range(128):
        b = ImageChops.difference(base, read(f'{i}-{v:03d}')).getbbox()
        if b:
            x, y, right, bottom = min(x,b[0]), min(y,b[1]), max(right,b[2]), max(bottom,b[3])
    if i >= 3:
        assert (i-2)*60 <= x < right <= (i-1)*60
    w, h = right-x, bottom-y
    ctl['box'] = dict(x=x, y=y, w=w, h=h, top=height)
    width = max(width, w*16)
    height += h*8

sheet = Image.new('RGB', (width, height))
for i, page in enumerate(pages):
    sheet.paste(page, (240*i, 0))
for i, ctl in enumerate(controls):
    b = ctl['box']
    x, y, w, h = (b[k] for k in ('x','y','w','h'))
    for v in range(128):
        tile = read(f'{i}-{v:03d}').crop((x, y, x+w, y+h))
        sheet.paste(tile, (v%16*w, b['top'] + v//16*h))
out = BytesIO()
sheet.save(out, 'WEBP', lossless=True, method=5)
data['src'] = 'data:image/webp;base64,' + b64encode(out.getvalue()).decode()
(root/'src/data/lab-data.js').write_text('const lab='+json.dumps(data, separators=(',',':'))+';\n')
engine = (source/'docs/webapp/editor/sloop-preview.wasm').read_bytes()
(root/'src/data/lab-engine.js').write_text('// SPDX-License-Identifier: GPL-3.0-only\n// Unmodified sloop-preview.wasm from isod89/sloop-fm1\nconst previewBytes="'+b64encode(engine).decode()+'";\n')
copyfile(source/'LICENSE',root/'src/assets/sloop-LICENSE.txt')
copyfile(source/'LICENSES/Apache-2.0-msfa.txt',root/'src/assets/Apache-2.0-msfa.txt')
print('LCD', sheet.size, 'WASM',len(engine))
