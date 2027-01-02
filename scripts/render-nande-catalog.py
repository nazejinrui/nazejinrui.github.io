"""Render the public children's-science catalog from verified published entries only."""
from pathlib import Path
from datetime import datetime
from html import escape
import argparse
import json
import re

root = Path(__file__).resolve().parents[1]
page = root / 'nande.html'
entries = json.loads((root / 'data/nande-catalog.json').read_text(encoding='utf-8'))
assert isinstance(entries,list) and entries, 'Empty catalog'
ids, urls = set(), set()
for item in entries:
    assert set(item) == {'id','title','published','url'}
    assert re.fullmatch(r'if\d{3,}',item['id']) and item['id'] not in ids, item
    match = re.fullmatch(r'https://www\.instagram\.com/(p|reel)/([A-Za-z0-9_-]+)/', item['url'])
    assert match and match.group(2) not in urls, item
    assert item['title'].strip() and 'if' not in item['title'].lower()
    date=datetime.fromisoformat(item['published'])
    assert date.utcoffset() and date.utcoffset().total_seconds()==9*3600
    f=root/'assets/images/nande-thumbs'/f"{item['id']}.webp"
    assert f.is_file() and f.stat().st_size>1000, f
    b=f.read_bytes(); assert b[:4]==b'RIFF' and b[8:12]==b'WEBP' and int.from_bytes(b[4:8],'little')+8==len(b), f
    ids.add(item['id']); urls.add(match.group(2))
entries.sort(key=lambda x:(x['published'],int(x['id'][2:])), reverse=True)
def card(item, index):
    key=item['id']; title=escape(item['title'],quote=True); published=escape(item['published'],quote=True); url=escape(item['url'],quote=True); date=datetime.fromisoformat(item['published'])
    date_str=f"{date.year}年{date.month}月{date.day}日"
    if '/reel/' in item['url']:
        return f'''    <article class="card" data-story-id="{key}" data-published="{published}" data-story-type="reel">
      <div class="card-summary">
        <a class="manga-thumb" href="{url}" target="_blank" rel="noopener noreferrer" aria-label="{title} の動画を見る（Instagram）"><img src="/assets/images/nande-thumbs/{key}.webp" alt="" width="480" height="360" loading="{'eager' if index<3 else 'lazy'}" decoding="async"></a>
        <div class="card-info"><span class="story-format">動画</span><h3>{title}</h3>
          <p class="date">公開日：<time datetime="{date.date().isoformat()}">{date_str}</time></p></div>
      </div>
      <div class="spacer"></div>
      <a class="watch" href="{url}" target="_blank" rel="noopener noreferrer">Instagram で 動画を見る</a>
    </article>'''
    return f'''    <article class="card" data-story-id="{key}" data-published="{published}">
      <div class="card-summary">
        <button class="manga-thumb" type="button" aria-haspopup="dialog" aria-label="{title} を読む"><img src="/assets/images/nande-thumbs/{key}.webp" alt="" width="480" height="360" loading="{'eager' if index<3 else 'lazy'}" decoding="async"></button>
        <div class="card-info"><h3>{title}</h3>
          <p class="date">公開日：<time datetime="{date.date().isoformat()}">{date_str}</time></p></div>
      </div>
      <div class="spacer"></div>
      <button class="read-manga" type="button" aria-haspopup="dialog">ここで まんがを 読む</button>
      <a class="watch" href="{url}" target="_blank" rel="noopener noreferrer">Instagram で 見る
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>
      </a>
    </article>'''
before = page.read_text(encoding='utf-8')
body = '<main class="grid" aria-label="公開ずみのおはなし一覧">\n\n'+'\n\n'.join(card(e,i) for i,e in enumerate(entries))+'\n\n  </main>'
after,n = re.subn(r'<main class="grid" aria-label="公開ずみのおはなし一覧">[\s\S]*?</main>',lambda _:body,before)
assert n==1
after,n=re.subn(r'<span class="count">公開ずみ <b>\d+</b> 本</span>',f'<span class="count">公開ずみ <b>{len(entries)}</b> 本</span>',after); assert n==1
latest=datetime.fromisoformat(entries[0]['published'])
after,n=re.subn(r'<p class="small">こどものなんで？目録 ・ (?:試作ページ|公開一覧)（\d{4}年\d{1,2}月\d{1,2}日時点）</p>',f'<p class="small">こどものなんで？目録 ・ 公開一覧（{latest.year}年{latest.month}月{latest.day}日時点）</p>',after); assert n==1
parser=argparse.ArgumentParser(); parser.add_argument('--check',action='store_true'); args=parser.parse_args()
if args.check: assert after==before,'Catalog HTML is stale: run python scripts/render-nande-catalog.py'
else: page.write_text(after,encoding='utf-8')
print(f'Catalog: {len(entries)} published stories, unique dates/URLs/IDs, all WebP assets, newest-first.')
