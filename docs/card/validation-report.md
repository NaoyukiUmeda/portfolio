# NFC card mock validation

Preview: https://naoyuki-card-mock.naonet-dorahhe.workers.dev/card/

## Scope

- UI・アニメーション確認用。既存ポートフォリオはそのまま維持。
- Cloudflareの新しい静的アセットWorker `naoyuki-card-mock` に公開。
- LINEは未設定の仮表示。Instagramは既存公開先。GOLMORE画面・健康活動の詳細は仮。
- 映像は既存写真4点から編集した13.6秒の無音MP4。720×1280 / 1280×720。
- 動画サイズ：mobile 1,074,403 bytes / desktop 967,891 bytes。

## Executed

- Node.js v24.14.0。`npm test` 9/9 PASS。
- source/buildの構文確認、preview build成功。
- 既存index.html、css/style.css、js/main.js、imagesの差分ゼロ。
- Cloudflareダッシュボードから公開完了を確認し、公開URLを実際に表示。
- ブラウザで動画のreadyState=4、再生中のcurrentTimeを確認。
- 動画停止、スクロール復帰時の停止維持、ヘッダー切替を確認。
- detailsの開閉、17点の写真一覧、写真dialog、閉じる操作、起点へのfocus復帰を確認。
- `#creative-web` の詳細を直接開き、open=true、上端99.95px／ヘッダー下端76pxを確認。
- 320/390/768/1440 CSS pxでscrollWidth=clientWidth。SNS操作領域は各44px以上。
- 再生状態の競合、初回画面外からの再生、設定変更の3件は失敗を再現するテストを追加し、修正後PASS。
- 別のレビュー担当によるread-onlyコードレビュー実施。重要な再生状態2件を修正、動画素材をGit追跡対象に収録。

## Limits

- iPhone Safari実機、Android実機、LINE/Instagram内ブラウザは未検証。
- YouTube埋め込みプレイヤーの外部サービス側の再生許可は作品ごとに異なり、今回全作品の再生完了は未確認。
- 自動再生拒否はユニットテストで確認。本体の設定変更・省電力設定は各実機の追加確認が必要。
- フォントはモックではGoogle Fonts配信。正式公開時の同一ホスト配信は後続対応。
- 不正なURLハッシュ（例：末尾#%）のdecode例外処理は軽微な改善候補として残す。通常のアンカー・操作は確認済み。

## Deployment

- 既存Workerや本番サイトの設定を変更せず、専用Workerを作成。
- terminalのネットワーク制限によりCLIは使用できず、ログイン済みCloudflare UIの静的ファイルアップロードを使用。
- 公開アセットはdist/。/ は既存サイト、/card/ は今回のモック。
