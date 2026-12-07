# 人類の関連図

公開先: https://nazejinrui.github.io/

先史から現代までの話を年代順に並べ、点を選ぶと中央に移動します。図の上でピンチ、または + / - で拡大縮小。「全体表示」で初期状態に戻れます。

## 内容を育てる

- data.json の categories にカテゴリを追加するとフィルターに表示されます。
- nodes は話の一覧です。id は変更せず、categories には複数のカテゴリを設定できます。sortYear は年代順、era は画面に出す年代表記です。sources には出典を追加できます。
- edges はつながりです。共通点は theme（点線）、資料で確認できる影響・伝播は influence（実線の矢印）。短い short と詳しい label を入れます。
- URL の末尾に #story-20 のように話の ID を付けると、その話を直接開けます。

動作確認はこのフォルダで python -m http.server 8000 を実行し、http://localhost:8000/ へ。依存パッケージやビルドは不要です。旧クイズのファイルは削除していません。