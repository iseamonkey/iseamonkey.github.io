"""Writes index.html from games.json. Run: python3 build.py"""
import json, html
G = json.load(open('games.json', encoding='utf8'))
e = html.escape
def tile(g, cls=''):
    return f'''<a class="t {cls}" href="/{g['id']}/" style="--c:{g['colour']}"><span class="p"><img src="{g['cover']}" alt="" loading="{'eager' if cls == 'hero' else 'lazy'}"></span><span class="x"><b>{e(g['title'])}</b><span>{e(g['text'])}</span></span></a>'''
NAMES = {'games': 'Games', 'toys': 'Toys and studios', 'animations': 'Animations'}
hero, rest = G[0], G[1:]
def section(k, n):
    # wN / oN: how the last tile fills its row when there are three / two columns
    L = [g for g in rest if g['group'] == k]
    last = f'w{len(L) % 3} o{len(L) % 2}'
    return f'<h2 id="{k}">{n}</h2>\n<div class="g g-{k}">\n' + '\n'.join(tile(g, last if g is L[-1] else '') for g in L) + '\n</div>\n'
secs = ''.join(section(k, n) for k, n in NAMES.items())
nav = ''.join(f'<a href="#{k}">{n}</a>' for k, n in NAMES.items())
page = open('template.html', encoding='utf8').read()
open('index.html', 'w', encoding='utf8').write(page.replace('{{nav}}', nav).replace('{{hero}}', tile(hero, 'hero')).replace('{{sections}}', secs))
