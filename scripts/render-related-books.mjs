import { readFileSync, writeFileSync } from 'node:fs';

const books = JSON.parse(readFileSync(new URL('../data/books.json', import.meta.url), 'utf8')).map(b=>({...b,label:b.access==='paid'?'無料の見本':'全編無料'}));
const pattern = /<!-- related-books:start -->[\s\S]*?<!-- related-books:end -->/g;
const check = process.argv.includes('--check');
for (const book of books) {
  const url = new URL('../book-' + book.id + '.html', import.meta.url);
  const source = readFileSync(url, 'utf8');
  if ([...source.matchAll(pattern)].length !== 1) throw new Error('Expected one related-books block: ' + book.id);
  const cards = books.filter(other => other !== book).sort((a,b)=>Number(b.category===book.category)-Number(a.category===book.category)).slice(0,4).map(other =>
    '<a class="related-books-book" href="/book-' + other.id + '.html">' +
    '<img src="/assets/images/' + other.image + '" width="96" height="72" loading="lazy" alt="">' +
    '<span><small>' + other.label + '</small><strong>' + other.title + '</strong></span>' +
    '<span class="related-books-arrow" aria-hidden="true">→</span></a>');
  const lines = [
    '<!-- related-books:start -->',
    '<section class="related-books" aria-labelledby="related-books-heading">',
    '  <h2 id="related-books-heading">ほかの絵本も読む</h2>',
    '  <div class="related-books-grid">',
    ...cards.map(card => '    ' + card),
    '  </div>', '  <a class="related-books-all" href="/books.html">絵本一覧を見る →</a>', '</section>', '<!-- related-books:end -->',
  ];
  const rendered = source.replace(pattern, () => lines.join(source.includes('\r\n') ? '\r\n' : '\n'));
  if (rendered === source) continue;
  if (check) {
    console.error('Regenerate related books for ' + book.id);
    process.exitCode = 1;
  } else {
    writeFileSync(url, rendered);
  }
}
