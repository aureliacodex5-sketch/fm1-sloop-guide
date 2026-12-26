"""Render the existing FM-1 panel and its simulator LCD once for the lightweight menu."""
from base64 import b64decode
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('google-chrome'),args=['--disable-gpu','--disable-dev-shm-usage'])
    page=browser.new_page(reduced_motion='reduce')
    page.goto((root/'src/base.html').as_uri())
    data=page.evaluate('''async () => {
      await Promise.all([document.fonts.ready,lcd.ready]);
      const el=document.querySelector('#panel');
      el.width=1128;el.height=702;
      panel.background();
      panel.draw({cues:[{keys:[1,5,9,13],simultaneous:true}]},12,-1,0,2,4);
      return el.toDataURL('image/webp',.94).split(',')[1];
    }''')
    (root/'src/assets/menu-fm1.webp').write_bytes(b64decode(data))
    browser.close()
