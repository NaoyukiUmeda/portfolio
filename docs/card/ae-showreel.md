# AE showreel — 2026-12-10

> 最新版は写真18枚のR2。[改稿記録](ae-photo-revision.md)を参照。以下は写真6枚だった初回制作の記録。

## 制作・接続

- After Effects 2026 26.5.3、Node 24.14.0、Higgsfield use After Effects (`fnf-after-effects-mcp` 0.1.8)。Codexへ `higgsfield-use-after-effects` として登録済み。
- doctorは7項目成功。MCPのinitialize / tools.list成功、13ツール取得、`ae_project_info` で空・未変更のプロジェクトを確認して開始。
- このチャットのネイティブツール一覧には新規ツールが動的追加されなかったため、公式MCP SDKのstdioクライアントから同じローカルサーバーを呼び出した。チャット内専用ツールの公開を確認したとはしない。
- AEの画面クリック、直接のJSX起動、eval.runは未使用。ae_doの標準操作、ae_render_frame、ae_save_projectで制作・検証・保存。
- 旧 `build-card-showreel.jsx` は未実行。実制作ソースは `tools/ae/prepare-mcp-*.mjs` と `mcp-request.mjs`。

## 成果物

| 種類 | パス | 仕様 |
| --- | --- | --- |
| 編集可能AEP | `assets/card/ae/naoyuki-showreel.aep` | 16bit、16コンポジション、外部プラグイン・フォント不要 |
| 縦・AE最終マスター | `artifacts/ae-render/hero-mobile-ae-v2.mp4` | 720×1280、24fps、18秒、432フレーム、無音 |
| 横・AEマスター | `artifacts/ae-render/hero-desktop-ae.mp4` | 1280×720、24fps、18秒、432フレーム、無音 |
| 縦・Web | `assets/card/hero/hero-mobile-ae.mp4` | H.264、2,035,133 bytes、faststart |
| 横・Web | `assets/card/hero/hero-desktop-ae.mp4` | H.264、2,329,099 bytes、faststart |
| ポスター | `assets/card/hero/poster-*-ae.jpg` | AE映像の先頭フレーム |

AE出力は「最良設定」＋「H.264 - レンダリング設定を一致 - 15 Mbps」。Web版だけFFmpeg/libx264、CRF24、上限4Mbpsで圧縮した。最終アニメーションの合成はAEが行った。

## 構成と追加素材

0秒 夜空 → 2.5秒 ライブ → 5秒 夜景MV → 7.5秒 ビジネス → 10秒 実験室 → 12.5秒 家族 → 15秒 空 → 17.375秒 夜空へ戻る。17.875秒までに先頭と同じ構図へ戻る。名前・肩書きはHTMLのまま。

追加で許可された5本をメタデータとサムネイルで確認し、ヒーローには次の2本を採用。原本は変更していない。

| 原本 | 同梱抜粋 | 範囲 |
| --- | --- | --- |
| `D:/動画_作業用/mv_2/コンポ 1_1.mp4` | `source/video/city-mobile.mp4` | 7–11秒 |
| `D:/動画_作業用/MVフォルダ/MV_18時/main_1.mp4` | `source/video/city-desktop.mp4` | 81–85秒 |

抜粋は画角・速度を変えず無音H.264/CRF16で保存し、AE内で冒頭約3.125秒を使用。横素材のレターボックスはAEの配置で画面外へ出した。残るMV、DailyPhoto、神楽ちゃん動画は今回のヒーローには未採用。

写真6点と動画抜粋2点はAEPと同じディレクトリ配下のsourceに同梱。`03_MASTER` が縦横の完成コンポジション、`02_SHOTS` が各場面、`REPLACE_FOOTAGE_*` が差し替え対象。縦版の集合写真・家族写真は前景とSOFT_BACKGROUNDの両方を差し替える。通常のScale / Positionキーフレームで、式に依存しない。

## 検証と修正

- AEレンダーキューの最終2本はDONE。旧縦版のキュー項目は削除し、旧出力はartifactsに保存。
- AEで代表フレームを出力。全編デコードと432フレーム・18秒・無音を確認。初版は0.5秒間隔の全編コンタクトシート、遷移、始終端を目視。最終縦版は変更部分のサイト画面と全編デコード・黒フレーム・始終端を再検証。
- 98%以上が黒のフレームは検出なし（pix_th=0.02、d=0.04）。最終縦Web版の先頭／末尾RGB平均絶対差は1.90/255。圧縮差があるため画素単位の完全一致とはしない。
- 一時複製で写真差し替えと実レンダーを確認し、検証用複製は削除。素材8点のmissingFootagePathは全てnull。
- 320×844 / 390×844 / 1440×900で再生・停止・ループ、比率別ソース、名前表示、44px操作ボタン、横はみ出しなしを確認。reduced motionでは動画未ロード・ポスター表示。イベント一覧ready、JavaScriptエラーなし。既存27テスト成功。
- 実機スマートフォンでの確認は未実施。

| 見つかった問題 | 原因 | 対応 |
| --- | --- | --- |
| 縦長サイトで集合写真の端の顔が切れる | object-fit:coverと既存の拡大演出 | AE縦版を小さめの前景＋ぼかし背景へ変更し、320px幅で再確認 |
| 家族写真の上下の境界が硬い | 前景写真の端 | AEのフェザーマスクで背景になじませた |
| npm証明書エラー | Nodeの証明書ストア | 当該プロセスだけ --use-system-ca を使用。TLS検証は維持 |

## 公開

- URL: https://naoyuki-card-mock.naonet-dorahhe.workers.dev/card/
- Cloudflare version: `b4a3463e-81d1-43bb-a5ae-2441fe31ce1e`。
- 戻し先: `5e088bae-c95d-4de9-b1d1-1190c0a06081`。
- content/card.jsonの動画・ポスター4参照を差し替え。名前・本文・イベント同期Worker・CRMの変更なし。AEソースはWebビルド対象外。
- 公開後のブラウザー検証: `artifacts/ae-site-live-qa/report.json`。MCP応答は `artifacts/ae-*`。
- イベント同期は公開済み。現状はevent-sync.mdが正で、以下の「未接続」は開始前の記録。

## 再制作

空で未変更のAEプロジェクトを対象に、プロジェクトルートから順に実行する。初期化ガードは内容入りのプロジェクトを変更せず停止する。

```powershell
node tools/ae/prepare-mcp-initialize.mjs
node tools/ae/mcp-request.mjs artifacts/ae-initialize.json artifacts/ae-initialized
node tools/ae/prepare-mcp-showreel.mjs
node tools/ae/mcp-request.mjs artifacts/ae-structure.json artifacts/ae-structured
node tools/ae/prepare-mcp-animation.mjs
node tools/ae/mcp-request.mjs artifacts/ae-animation.json artifacts/ae-animated
```

生成ソースは最終の顔配置へ更新済み。レンダーはMCPのae_do → render.start。MCP/Nodeのパスと日本語テンプレート名はこのPCで検証した値。タイムアウト時は状態を確認してから再開する。

---

## 開始前の記録（以下は履歴）

## Deliverable

- Script: `tools/ae/build-card-showreel.jsx`.
- Footage: `assets/card/ae/source/` — six JPEG imports derived from the supplied photographs. No live-action video was supplied in this conversation.
- Output after execution: `assets/card/ae/naoyuki-showreel.aep` with desktop 1280×720 and mobile 720×1280 compositions, 24 fps, 18 seconds.
- Design: eased dolly/position motion, 0.55-second blur-to-focus transitions, split reveals, subtle blue light trace, loop return. The HTML name remains separate from the video.
- Photo/video replacements use the named `REPLACE_FOOTAGE_*` layers. No external plugins are required.
- The script leaves a nonempty open project untouched. Start in an empty project, run the JSX, inspect the compositions, then render the two queued outputs.
- If H.264 output templates are available, the script selects one. Otherwise render AVI and encode to H.264 with ffmpeg. Inspect the actual output before replacing website MP4 assets.

## Execution state

- Adobe After Effects 2026 and 2027 executables are installed. `aerender -help` reports version 26.5.3x9.
- CLI script-launch attempts did not produce the probe report. Normal app startup through Computer Use timed out waiting for app approval.
- The JSX is prepared but has not been executed or rendered successfully. Do not describe the current website footage as AE-rendered.

## References

- Adobe scripting: https://helpx.adobe.com/after-effects/desktop/automate-in-after-effects/automate-animation/scripts.html
- Adobe aerender: https://helpx.adobe.com/jp/after-effects/desktop/render-and-export/automate-rendering/automated-rendering-network-rendering.html

## Event listing

- Verified through the authenticated CRM calendar on 2026-12-10: 実験室飲み会, 2026-12-27 18:00 JST, LINK（新宿）, 開催予定.
- Only title, date/time and venue were copied. No attendee information, private meetings, pricing or registration availability was inferred.
- The website currently contains a checked snapshot, not an automatic connection to the private CRM. It hides rows after the event's calendar day ends in JST. Future synchronization must publish a minimal approved public feed; the public site must not contain CRM credentials.
