# Codexへの引き継ぎ：AE用MCPによる名刺サイトのトップ映像制作

> 2026-12-10 更新：最新は写真を6枚から18枚に増やし、テンポと切り替えを改稿したR2。[最新の制作記録](ae-photo-revision.md) と [初回の接続・制作記録](ae-showreel.md) を参照。以下は開始時点の記録。

## 依頼

After Effectsを、CodexからAE用MCPを使って操作し、提供済みの写真を動かしたモダンなトップ映像を制作する。ユーザーから「MCPでやって」「Codexでやりたい」と指定済み。画面クリックの自動化を主な制作方法にしない。

## 作業場所

`C:\Users\naone\OneDrive\ドキュメント\ChatGPT\やりたいこと\portfolio-card-mock`

- 制作スクリプト：`tools/ae/build-card-showreel.jsx`
- 環境確認スクリプト：`tools/ae/probe-environment.jsx`
- 写真6枚：`assets/card/ae/source/`
- 制作メモ：`docs/card/ae-showreel.md`
- サイト：https://naoyuki-card-mock.naonet-dorahhe.workers.dev/card/
- 正式なGit： https://github.com/NaoyukiUmeda/portfolio/tree/feat/nfc-card-mock-20261209

## 確認済みの環境と状態

- Adobe After Effects 2026を起動済み。起動直後の名称未設定プロジェクトを確認。映像はまだ制作・書き出ししていない。
- 実行ファイル：`C:\Program Files\Adobe\Adobe After Effects 2026\Support Files\AfterFX.exe`
- 2026-12-10に確認したローカルCodex設定のMCP名：plaud、node_repl、refero、skillry。AE用MCPの登録はなかった。
- この会話にAE専用のMCPツールは公開されていない。
- AE用MCPの既存導入先・ブリッジ・接続状態を先に確認する。未導入なら実在する実装の一次資料とコードを確認し、必要な接続を整える。接続できていない状態でMCPによる制作済みとは報告しない。
- JSXは準備済みで、実機での成功は未確認。既存の内容入りプロジェクトを変更しないガードがある。

## 映像仕様

- スマホ優先。縦720×1280、横1280×720、24fps、18秒、無音ループ。
- 素材：night-sky、live、business-walk、lab-colors、family-smile、sky。
- 狙い：写真のゆるやかなズーム・移動、ぼかしからのフォーカス、マスクでの切り替え、控えめな青いアクセント。演出の強さは実際に書き出した映像を見て調整する。
- 名前・肩書きはサイトのHTMLで重ねるため、映像には焼き込まない。
- 縦画面では人物の顔が切れないよう、写真ごとに位置とスケールを調整する。
- 既存スクリプトの予定保存先：`assets/card/ae/naoyuki-showreel.aep`。
- 予定書き出し先：`artifacts/ae-render/`。
- レンダー結果を確認してから、Web向けH.264 MP4にする。黒フレーム、画像の端、切り替えの破綻、ループの継ぎ目を確認する。

## 完了条件

1. AE用MCPとの接続成功を実際のツール応答で確認。
2. 編集可能なAEPを作成・保存。
3. 縦・横2本を実際にレンダリングし、映像とファイル情報を確認。
4. 名刺サイトの既存ヒーロー動画へ反映し、スマホ幅で名前の読みやすさと再生・停止・ループを確認。
5. 成果物とソースを保存し、実施済み・未実施を区別して報告。

## 他の機能を保つための注意

- イベント自動同期は公開済み。`docs/card/event-sync.md`が現状の記録。AE制作のために変更しない。
- 既存ポートフォリオのindex.html/css/js/imagesはそのまま保つ。
- ローカルGitは分離されたスナップショットの履歴。ローカル履歴をremoteへそのままpushしない。remoteブランチを基準に差分を反映する。
- サイトの直近公開版は`5e088bae`。ドメイン未決定、実機確認は未実施。
