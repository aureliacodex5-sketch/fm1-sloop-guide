"""Check static assets and Pages URLs without a browser or external services."""
from html.parser import HTMLParser
import json
import os
import re
from urllib.parse import urljoin, urlsplit, unquote
from xml.etree import ElementTree as ET
from home import site, urls, root

folder = root / 'public'
pages = sorted(folder.glob('*.html'))
links = set()
token = os.getenv('CLOUDFLARE_WEB_ANALYTICS_TOKEN', '').strip()
beacon = 'https://static.cloudflareinsights.com/beacon.min.js'


class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = []
        self.schema = None
        self.in_schema = False

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        self.tags.append((tag, values))
        if tag == 'script' and values.get('type') == 'application/ld+json':
            self.in_schema = True
        for key in ('src', 'href'):
            if values.get(key):
                self.check_url(values[key])

    def handle_endtag(self, tag):
        if tag == 'script':
            self.in_schema = False

    def handle_data(self, data):
        if self.in_schema:
            self.schema = json.loads(data)

    def check_url(self, url):
        target = urlsplit(urljoin(site, url))
        if target.netloc != urlsplit(site).netloc or target.scheme == 'data':
            return
        prefix = urlsplit(site).path
        assert target.path.startswith(prefix), (page, url)
        relative = unquote(target.path[len(prefix):]) or 'index.html'
        path = (folder / relative).resolve()
        assert path.is_relative_to(folder) and path.is_file(), (page, url)
        links.add(relative)


# The runtime and static home use the same ordered translation columns.
# Japanese word order can move a control before its value. Compare control
# names independently of word order, retaining the exact template arguments.
def labels(text):
    return set(re.findall(r'\[[^\]]+\]',text)), sorted(re.findall(r'\{\w+\}|<[^>]+>',text))

for line in (folder/'translations.js').read_text(encoding='utf-8').splitlines():
    if not line.startswith('  "'):
        continue
    source, values = next(iter(json.loads('{'+line.strip().rstrip(',')+'}').items()))
    assert len(values)==len(urls)-1, source
    for code, text in zip(list(urls)[1:],values):
        assert text.strip() and labels(text)==labels(source), (code,source)

assert site.startswith(('https://', 'http://')), site
assert {'index', *urls} <= {p.stem for p in pages}, 'Missing home pages'
for page in pages:
    doc = Document()
    doc.feed(page.read_text(encoding='utf-8'))
    doc.close()
    scripts = [a for t, a in doc.tags if t == 'script' and
               (a.get('src') == beacon or 'data-cf-beacon' in a)]
    assert len(scripts) == (1 if token else 0), (page, 'Unexpected analytics script count')
    if token:
        assert scripts[0].get('src') == beacon and scripts[0].get('type') == 'module', page
        assert json.loads(scripts[0]['data-cf-beacon']) == {'token': token, 'spa': False}, page
    if page.stem not in {'index', *urls}:
        continue
    auto = page.stem == 'index'
    lang = 'en' if auto else page.stem
    expected_url = site if auto else urls[lang]
    assert ('html', lang) in [(t, a.get('lang')) for t, a in doc.tags]
    meta = {a.get('property', a.get('name')): a.get('content') for t, a in doc.tags if t == 'meta'}
    alternates = {a['hreflang']: a['href'] for t, a in doc.tags if t == 'link' and 'hreflang' in a}
    canonical = [a['href'] for t, a in doc.tags if t == 'link' and a.get('rel') == 'canonical']
    assert alternates == {**urls, 'x-default': site}
    assert canonical == [expected_url] == [meta['og:url']] == [doc.schema['url']]
    assert doc.schema['inLanguage'] == lang and meta['description']
    image = site + f'assets/og-fm1-{lang}.jpg'
    assert image == meta['og:image'] == meta['twitter:image'] == doc.schema['image']
    doc.check_url(image)
    for entry in doc.schema['mainEntity']['itemListElement']:
        doc.check_url(entry['url'])

locations = [e.text for e in ET.parse(folder / 'sitemap.xml').iterfind('.//{*}loc')]
assert sorted(locations) == sorted(site + (p.name if p.name != 'index.html' else '') for p in pages)
print(f'{site} — {len(pages)} pages, {len(links)} linked paths, {len(urls)} social images and sitemap verified')
