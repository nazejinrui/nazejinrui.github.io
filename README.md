# 人類の関連図

公開先: https://nazejinrui.github.io/

先史から現代までの話を年代順に並べ、点を選ぶと中央に移動します。図の上でピンチ、または + / - で拡大縮小。「全体表示」で初期状態に戻れます。

## 内容を育てる

- data.json の categories にカテゴリを追加するとフィルターに表示されます。
- nodes は話の一覧です。id は変更せず、categories には複数のカテゴリを設定できます。sortYear は年代順、era は画面に出す年代表記です。sources には出典を追加できます。
- edges はつながりです。共通点は theme（点線）、資料で確認できる影響・伝播は influence（実線の矢印）。短い short と詳しい label を入れます。
- URL の末尾に #story-20 のように話の ID を付けると、その話を直接開けます。

動作確認はこのフォルダで python -m http.server 8000 を実行し、http://localhost:8000/ へ。依存パッケージやビルドは不要です。旧クイズのファイルは削除していません。

## ページ共通の案内部品

- `guide-ui.css` と `guide-icons.svg` が、案内カードと開閉欄の見た目・アイコンの共通部品です。PC はカードを2列、スマホは1列で表示します。
- 別のページに移動するときは `a.guide-row`。同じページで詳細や出典を開くときは `details.guide-fold` と `summary.guide-row`。`guide-icon`、`guide-label`、`guide-end` を両方で使います。並べるときは `guide-grid`。
- 見出しには行き先・開く内容を書き、補足は `small` に短く添えます。出典は開閉欄の中で通常のリンクにします。パンくずや絵本のページ送りにはカードを使いません。
- 静的な例は `person-archimedes.html`（解説・動画・出典）と `book-galois.html#afterword`。アイコンは `<svg viewBox="0 0 24 24"><use href="guide-icons.svg#book"></use></svg>` のように参照します。`guide-ui.js` は開閉欄への直接リンクを開き、マップなど動的表示には `HistoryGuide.link()` / `HistoryGuide.fold()` を提供します。静的カードや開閉欄は JavaScript がなくても動きます。

- 新しいページを作るときは、`scripts/render-guide.mjs` の `guideLink` / `guideFold` で同じ HTML を出力できます。JSON を標準入力から渡すか、制作スクリプトから関数を読み込みます。公開時にビルドや Node.js は不要です。
