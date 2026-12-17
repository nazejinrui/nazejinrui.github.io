# くらしの科学

本文・出典・場面データと動く図は `scenes.mjs` にあります。変更したらリポジトリのルートで `node physics/render.mjs` を実行します。静的HTMLの生成時に共通ヘッダーとフッターを取り込みます。実行後は `node scripts/render-header.mjs --check` と `node scripts/render-footer.mjs --check` で確認します。

トップからのリンクはSNS・関連ページの行にあります。化学のPR #7では「おすすめの話」の近くに入口を置いています。

縦型動画は同じ `illustration()` と場面データを使い、必要な説明を画面に収めた日本語ナレーション付きのマスターです。動画ファイルはサイトのGit履歴に格納しません。
