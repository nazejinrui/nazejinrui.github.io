# 人類の歴史マップ

公開先: https://nazejinrui.github.io/

先史から現代までの話を年代順に並べた地図です。点を選ぶと中央に移動し、説明までスクロールします。「マップに戻る」は表示位置だけを戻し、「全体表示」はズームと絞り込みを初期化します。図の上でピンチ、または + / - で拡大縮小できます。

## どこを編集する？

| 編集したいもの | 場所 |
| --- | --- |
| マップの入口 | index.html |
| 話・年代・関連線・動画リンク | data/data.json |
| マップの操作・表示 | assets/js/map.js、assets/css/map.css |
| 検索向けの個別記事 | stories/（生成済みHTML）、scripts/render-stories.mjs（共通テンプレート） |
| 人物図鑑の一覧と各人物ページ | people.html、person-*.html |
| 絵本・図解 | book-*.html、galois-root-symmetry.html、pythagorean-theorem.html、ancient-gum.html |
| 全ページ共通の案内カード・開閉欄 | assets/css/guide-ui.css、assets/js/guide-ui.js、assets/icons/guide-icons.svg |
| 画像 | assets/images/people（肖像）、books（絵本）、stories（マップの図）、brand（ロゴ） |
| 開発用スクリプト | scripts/ |

既存のHTMLは、外部リンク・検索結果・共有リンクが切れないよう、引き続き同じURLから配信します。GitHub Pagesの公開方法もそのままです。フレームワークやビルドは不要です。

## 話を増やす

- categories: 追加したカテゴリはマップのフィルターに表示できます。
- nodes: id は公開済みの値を変更しません。categories は複数可。sortYear は並べ順、era は表示用の年代表記、sources は出典、videos は関連動画です。diagram を追加すると assets/images/stories/ の math・communication・tools にある図を、タイトル・代替テキスト・キャプション付きで表示できます。 図の下の caption は、図から分かることだけを短く。実物や実測値と誤解されそうな図にだけ、短い note（「模式図」「史料の人数ではない」など）を見出しに添えます。
- edges: 共通点は theme（点線）、資料で確認できる影響・伝播は influence（矢印）。short は短い見出し、label は詳しい説明です。
- videos: YouTube ショートは youtubeId、Instagram リールは instagramUrl に `https://www.instagram.com/reel/…/` の形式で指定します。同じ動画が両方にある場合は、同じ項目に両方を指定できます。
- 日本の話だけの絞り込みに含める記事には、node に `region: "japan"` を指定します。
- featured では、入口の id と label を指定します。showRoute が true の場合は、route に並べた話へのナビを各話に表示します。
- #story-20 のように URL の末尾に話の ID を付けると、その話の説明まで直接移動できます。
- `peopleByStory` には話IDごとの人物ページの識別子、`peopleCards` には人物カードの内容を置きます。歴史マップと個別記事が同じ関連づけを使います。

## 個別記事を更新する

公開カテゴリに属する全話に個別ページを生成します。標準URLは `/stories/story-194/` のように話のIDから作ります。`page` を持つ話ではその値が優先されます。ラエトリなら `/stories/laetoli-footprints/` です。公開済みのIDと `page` は共有URLとして使うので維持してください。

本文・図解・出典・動画・関連記事はマップと同じデータを使います。個別ページの図解は node の `diagram` がある場合に表示します。マップ専用の図解は記事の「歴史マップでこの話を開く」から見られます。内容やレイアウトを変更したら `node scripts/render-stories.mjs` で個別HTML・カテゴリ別一覧・sitemap.xml の個別記事欄を再生成し、生成された変更もコミットします。差分の確認には `node scripts/render-stories.mjs --check` を使えます。GitHub Pages は生成済み HTML をそのまま配信します。

## 共通ヘッダー・フッター

リンクの文言・順序・遷移先とロゴは `scripts/render-header.mjs`、見た目は `assets/css/site-header.css` で管理します。記事生成も同じテンプレートを使います。ヘッダー変更や新規ページの追加時は `node scripts/render-header.mjs` を実行し、生成結果もコミットします。GitHub Actions は `node scripts/render-header.mjs --check` で全ページの欠落・重複・内容のずれを検査します。

フッターは `scripts/render-footer.mjs` と `assets/css/site-footer.css` で管理します。`node scripts/render-footer.mjs` で全ページに反映し、`--check` で確認します。アクセス解析の設定は全ページのフッターからトップの設定欄へ移動できます。

## 人物紹介を書く

- 紹介の一文目は、その人が何をしたかを具体的に。肩書き、用語の説明、別の人との比較は、行動を説明したあとに置きます。
- 史料や伝承に基づく話は、行動と同じ文で「〜と伝わる」「〜と記録にある」と示します。誤解を防ぐために必要な補足だけを、本文の後ろに残します。

## ページ共通の案内部品

別ページへの移動は a.guide-row、同じページで詳細や出典を開く場合は details.guide-fold と summary.guide-row を使います。どちらも guide-icon、guide-label、guide-end を共用し、並べるときは guide-grid を使います。例は person-archimedes.html と book-galois.html#afterword を参照。内容が静的なら JavaScript なしでも使えます。

- 静的なカードは scripts/render-guide.mjs の guideLink / guideFold で出力できます。
- マップの動的な表示は HistoryGuide.link() / HistoryGuide.fold() を使います。
- ルートにあるHTMLからアイコンを参照する例: <svg viewBox="0 0 24 24"><use href="assets/icons/guide-icons.svg#book"></use></svg>

## 動作確認

このフォルダで python -m http.server 8000 を実行し、http://localhost:8000/ を開きます。HTTPで確認してください（マップがJSONを取得するため）。公開ページやアセットを移動したときは python scripts/check-site.py でリンク切れを確認できます。旧クイズのアセットは残しています。

## Cloudflare Web Analytics（公開閲覧の集計）
Cloudflare Web Analytics と既存の同意式 GA4 は別々に集計します。両者の数値は足し合わせません。共通フッターが自サイトの計測コードを参照します。計測コードは本番ホストの公開トップ・歴史マップ・人物・記事などの通常の閲覧に限り、Cloudflare の非プロキシ用公式ビーコンを読み込みます（DNS 変更なし）。絵本・購入・プレビュー、未知の URL パラメーター、外部の詳細参照 URL、拒否済み、Do Not Track・Global Privacy Control のときは読み込みません。Cookie は使用しません。Cloudflare による URL の query/hash 除去と1ページロードにつきPV1件は、公式ビーコンを差し替えず送信だけを遮断して検証します。


## 人物ページの共通本文

`data/person-profiles.json` に人物ごとの短い概要、本人の主な話ID、記事と重複しない補足本文、図解・学習問題、関連話ID、追加出典を管理します。記事本文・図解・出典・動画は `data/data.json` の同じ話IDを参照します。別の話は関連話へ分け、同じ話への「歴史マップに戻る」は補助的なテキストリンクに統一します。個別記事URLや検索用メタ情報は維持します。

人物ページ本文を更新するときは `node scripts/render-person-topics.mjs` を実行して生成済み123ページを更新します。直接HTMLの共通本文を編集せず、生成元を更新してください。`node scripts/render-person-topics.mjs --check` をCIで検査します。
