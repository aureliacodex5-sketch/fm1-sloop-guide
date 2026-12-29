"""Publish locale-specific homepage markup and link previews without a runtime service."""
from pathlib import Path
from xml.etree import ElementTree as ET
from html import escape,unescape
import json,re,os
from urllib.parse import urlsplit
root=Path(__file__).resolve().parents[1]
site=os.environ.get('SITE_URL','https://aureliacodex5-sketch.github.io/fm1-sloop-guide/').rstrip('/')+'/'
parsed=urlsplit(site)
if parsed.scheme not in ('http','https') or not parsed.hostname or parsed.query or parsed.fragment or parsed.username:
    raise ValueError('SITE_URL must be an absolute site directory URL')
langs={'it':'it_IT','en':'en_US','ru':'ru_RU','es':'es_ES','ja':'ja_JP'}
urls={lang:site+lang+'.html' for lang in langs}
labels={
'it':('SLOOP per M-VAVE FM-1 | Guida interattiva e lezioni',
      'Impara a usare SLOOP su M-VAVE FM-1. Segui i tasti illuminati, ascolta i loop e prova batteria, basso, synth, effetti e salvataggio passo per passo.',
      'Lezioni di SLOOP per FM-1','Pannello M-VAVE FM-1 con i tasti illuminati per il primo loop','Guida interattiva'),
'en':('SLOOP for M-VAVE FM-1 | Interactive guide and lessons',
      'Learn SLOOP on the M-VAVE FM-1. Follow the highlighted keys, listen to loops and try drums, bass, synths, effects and saving your song step by step.',
      'SLOOP lessons for FM-1','M-VAVE FM-1 with the keys for your first loop highlighted','Interactive guide'),
'ru':('SLOOP для M-VAVE FM-1 | Интерактивные уроки',
      'Освойте SLOOP на M-VAVE FM-1. Следите за подсветкой клавиш, слушайте лупы и учитесь создавать ударные, бас, лид и эффекты, а затем сохранять песню.',
      'Уроки SLOOP для FM-1','M-VAVE FM-1 с подсветкой клавиш для первого лупа','Интерактивное руководство'),
'es':('SLOOP para M-VAVE FM-1 | Guía interactiva y lecciones',
      'Aprende a usar SLOOP en el M-VAVE FM-1. Sigue las teclas iluminadas, escucha los bucles y prueba la batería, el bajo, los efectos y el guardado paso a paso.',
      'Lecciones de SLOOP para FM-1','M-VAVE FM-1 con las teclas iluminadas para tu primer bucle','Guía interactiva'),
'ja':('M-VAVE FM-1用SLOOP｜操作ガイドとレッスン',
      'M-VAVE FM-1のカスタムファームウェア、SLOOPの使い方を学べる日本語ガイド。画面で光るキーを見ながら、ドラム、ベース、シンセの打ち込みから音作り、ループの保存・読み込みまで一緒に練習できます。',
      'FM-1で学ぶSLOOP','はじめてのループで押すキーを示したM-VAVE FM-1のパネル','操作ガイド')}
def meta(lang,auto=False):
    title,description,_,alt,guide=labels[lang]
    image=site+'assets/og-fm1-'+lang+'.jpg'
    canonical=site if auto else urls[lang]
    tags=['<title>'+escape(title)+'</title>','<meta name="description" content="'+escape(description)+'">',
          '<link rel="canonical" href="'+escape(canonical)+'">']
    for code,url in {**urls,'x-default':site}.items():
        tags.append(f'<link rel="alternate" hreflang="{code}" href="{escape(url)}">')
    pairs=[('og:type','website'),('og:site_name','SLOOP · FM-1'),('og:locale',langs[lang])]
    pairs.extend(('og:locale:alternate',locale) for code,locale in langs.items() if code!=lang)
    for k,v in pairs+[('og:title',title),('og:description',description),('og:url',canonical),('og:image',image),
                      ('og:image:type','image/jpeg'),('og:image:width','1200'),('og:image:height','630'),('og:image:alt',alt),
                      ('twitter:card','summary_large_image'),('twitter:title',title),('twitter:description',description),
                      ('twitter:image',image),('twitter:image:alt',alt)]:
        attr='property' if k.startswith('og:') else 'name'
        tags.append(f'<meta {attr}="{k}" content="{escape(v)}">')
    schema={'@context':'https://schema.org','@type':'CollectionPage','name':title,'description':description,'url':canonical,
            'image':image,'inLanguage':lang,'about':{'@type':'Thing','name':'SLOOP · M-VAVE FM-1'},
            'mainEntity':{'@type':'ItemList','itemListElement':[
                {'@type':'ListItem','position':i+1,'name':name,'url':site+page+('' if auto else '?lang='+lang)}
                for i,(page,name) in enumerate(zip(['base.html','intermedio.html','night.html','children.html','smalltown-boy.html','just-dance.html','final-countdown.html','discolabirinto.html'],
                    [{'it':'Il tuo primo loop','en':'Your first loop','es':'Tu primer bucle','ru':'Ваш первый луп','ja':'はじめてのループ'}[lang],
                     'L’Amour Toujours','Touch in the Night','Children','Smalltown Boy','Just Dance','The Final Countdown','Discolabirinto']))]}}
    tags.append('<script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+'</script>')
    return '\n  '.join(tags)
def render(html,lang,auto=False):
    phrases={}
    if lang!='it':
        # Each line of the text catalogue is a JSON property.
        index=list(langs).index(lang)-1
        for line in (root/'src/js/translations.js').read_text().splitlines():
            if line.startswith('  "'):
                key,values=next(iter(json.loads('{'+line.strip().rstrip(',')+'}').items()))
                phrases[key]=values[index]
    def local(match):
        raw=match[0]
        s=unescape(raw.strip())
        v=phrases.get(s)
        if v and match.string[:match.start()].endswith('data-keywords="'):
            v=s+' '+v
        return raw if v is None else raw.replace(raw.strip(),escape(v))
    html=re.sub(r'<!-- seo -->.*?<!-- /seo -->',lambda _: '<!-- seo -->\n  '+meta(lang,auto)+'\n  <!-- /seo -->',html,flags=re.S)
    head,body=html.split('<body',1)
    edition='' if auto else f' data-edition="{lang}"'
    head=head.replace('<html lang="it">',f'<html data-static lang="{lang}"{edition}>')
    if auto:
        # Keep the source inert until the browser has selected a language.
        original=body[body.index('<header>'):body.index('</main>')+len('</main>')]
    if lang!='it':
        body=re.sub(r'(?<=>)[^<>]+(?=<)|(?<=aria-label=")[^"]+|(?<=placeholder=")[^"]+|(?<=alt=")[^"]+|(?<=data-keywords=")[^"]+',local,body)
    if not auto:
        body=body.replace('href="index.html"',f'href="{lang}.html"')
        # Preserve the selected language when the first link is opened in another tab.
        body=re.sub(r'href="(base|intermedio|night|night-intro|avanzato|lead|live|faq|children|smalltown-boy|just-dance|final-countdown|discolabirinto)\.html([?#])?',lambda m:'href="'+m[1]+'.html?lang='+lang+('&amp;' if m[2]=='?' else m[2] or ''),body)
    body=re.sub('(<h1 id="courseTitle">).*?(</h1>)',lambda m:m[1]+labels[lang][2]+m[2],body)
    body=re.sub('(<img src="assets/menu-fm1[^"]+"[^>]*alt=")[^"]*',lambda m:m[1]+labels[lang][3],body)
    if auto:
        template=f'<template id="menu-source" data-title="{escape(labels["it"][0])}">{original}</template>'
        body=body.replace('</main>', '</main>\n  '+template, 1)
    return head+'<body'+body
if __name__=='__main__':
    folder=root/'public'
    source=(folder/'index.html').read_text()
    for name in ['index',*langs]:
        dest=folder/(name+'.html')
        tmp=dest.with_suffix('.html.tmp')
        tmp.write_text(render(source,'en',auto=True) if name=='index' else render(source,name))
        tmp.replace(dest)

    # Project sites live under a subdirectory. List only canonical URLs.
    sitemap=ET.Element('urlset', xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
    for page in sorted(folder.glob('*.html')):
        loc=site+('' if page.name=='index.html' else page.name)
        ET.SubElement(ET.SubElement(sitemap,'url'),'loc').text=loc
    ET.indent(sitemap)
    ET.ElementTree(sitemap).write(folder/'sitemap.xml',encoding='utf-8',xml_declaration=True)
