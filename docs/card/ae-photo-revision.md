# 写真のテンポを上げた改稿 — 2026-12-10

ユーザーの「切り替えを気持ちよく、写真にもスピード感を、枚数を増やす」というフィードバックを受けたR2。写真を6枚から18枚へ増やし、18秒の中に短い連続カットと表情を見せる間を作った。

## 映像

- 縦720×1280／横1280×720、24fps、18秒、無音。各432フレーム。
- 写真18点＋縦横それぞれに合う既存MV抜粋1点。最後の夜空は先頭写真の再登場で、異なる写真の数には含めない。
- 写真は主に15〜30フレーム（0.625〜1.25秒）。夜景MVは36フレーム。全20カットのタイミングは `ae-photo-timeline.json`。
- 長いLinear Wipeと青いラインを外した。基本はカット、場面の区切り4か所は6フレームの横移動。写真には短いズームの減速と小さなパンを付け、動いてから被写体が見える時間を確保。
- 先頭／末尾の夜空を同じ構図へ戻す。名前・肩書きはHTMLのまま。
- 320px幅でのサイトのトリミングまで含めて顔を確認し、集合・父子・家族写真の縦配置と、横版の頭上の余白を調整。

## 編集可能ソース

- AEP: `assets/card/ae/naoyuki-showreel.aep`。改稿前のコンポジションも保持。
- 最新マスター: `04_PHOTO_R2_MASTER` 内の `hero-mobile-photo-r2` / `hero-desktop-photo-r2`。
- 各カット: `05_PHOTO_R2_SHOTS`。`REPLACE_PHOTO_*` が素材レイヤー。縦の集合・家族写真では `BACKGROUND` も同じ素材へ差し替える。
- 写真18JPEGと動画抜粋2MP4を `assets/card/ae/source/` に同梱。外部プラグイン、式、フォント不要。
- AE最終出力: `artifacts/ae-photo-r2/hero-*-photo-r2-final2.mp4`。
- Web出力: `assets/card/hero/hero-*-ae-r2.mp4`。ポスターも `poster-*-ae-r2.jpg`。キャッシュを避けるため新しいURLに切り替え。
- AE出力はH.264 15Mbps。Web版のみFFmpeg/libx264でCRF23、上限4Mbps、yuv420p、faststartへ圧縮。アニメーションの合成はAE。

## MCPと復旧記録

編集・合成・保存・レンダーは、公式MCP SDKからローカルAE用MCPの標準操作を呼び出して実施。直接のJSX起動、eval.run、画面クリックによる自動編集は行っていない。Skillryの完成動画候補も調査したが、今回のAE写真編集に合う候補は採用していない。

再レンダー時に同名ファイルの上書き確認で停止した。状態確認のため画面を読み取り、保存済みAEPを保全してAEを再起動。通常起動はユーザーが補助し、その後MCP接続とAEPの読み込み成功を確認した。未保存だった調整は記録済みMCP操作から再適用。以降は出力先の存在チェック、別名の出力、レンダー前の保存、120秒の待機上限を設けた。

生成器は `tools/ae/prepare-mcp-photo-revision.mjs`、実行器は `tools/ae/mcp-request.mjs`。`initialize` → `build` → `render` の各段階は一度ずつ実施する。既存コンポジションへのbuild再実行はレイヤーを重複させるため避け、修正対象の操作だけを適用する。`AE_RENDER_TAG` で新しい書き出し名を指定する。タイムアウト時は再実行前にAE側の状態を確認する。

## 検証

- AEの最終レンダーキュー2本がDONE。MCP応答は `artifacts/ae-photo-r2/final2-rendered/`。
- 全編デコード、18秒／432フレーム／24fps／音声なし、黒フレーム検出を実施。媒体情報は `ae-photo-media-validation.json`。
- 全20カット、4か所の遷移をフレームで確認。320×844、390×844、1440×900でサイト表示を確認。
- 再生・停止・ループ、比率別動画、名前、横はみ出しなし、44px操作ボタン、reduced motion時のポスター表示を検証。既存27テスト成功。
- 実機スマートフォンでの確認は未実施。

公開URL: https://naoyuki-card-mock.naonet-dorahhe.workers.dev/card/
公開後のブラウザー記録: `ae-live-validation.json`。

Cloudflare公開版: `d0366c11-2b67-4e1c-8bdc-48acf635e343`。戻し先は改稿前の `b4a3463e-81d1-43bb-a5ae-2441fe31ce1e`。公開差分はカードHTMLと動画・ポスター4点。イベント同期Worker、CRM、元ポートフォリオは変更していない。
