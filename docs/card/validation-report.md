# Latest information update — 2026-12-10

- Supersedes the older preview notes below: LINE is configured; services now include owner-confirmed engagements, GOLMORE full responsibility and free gut-health consultation.
- Upcoming event verified in the supplied CRM social-events page: 2026-12-27 18:00 JST, 実験室飲み会, LINK（新宿）. Current listing is a snapshot, not an automatic CRM feed.
- 19 tests pass, including event expiry at the end of the event day in JST and invalid date handling. Build passes; 28 unique IDs and 52 local image references validated. AE sources excluded from web deployment.
- Local 320/390/1440 widths show no horizontal overflow. ChoMirai image, qualification/free label, engagement list and event date/venue inspected. No console errors captured.
- Cloudflare deployment b6704bb7 ready, 2026-12-10 04:53:56 UTC. Live engagement list, free consultation and event fields verified.
- AE source script/JPEG footage prepared. JSX parses, but AE execution is not verified. App startup approval timed out. Current hero remains the previous non-AE photo montage.
- Physical devices and the final domain remain unconfirmed.

# NFC card mock validation

## Coordinated blue palette and header — 2026-12-09

- Intro background changed to pale blue gray `#edf3fa`, with navy `#19344f` type and blue accents.
- Header now follows the background under its lower edge: hero, intro, white content, gray creative, and dark hobby/contact surfaces. Text and background switch together.
- Live mobile and desktop intro verified: header and section both `rgb(237,243,250)`. Creative: both `rgb(243,244,246)`. Dark hobby section: both `rgb(17,19,24)`, with light header text.
- 320/390/1440px browser widths checked without document horizontal overflow. No console errors captured.
- 17 tests pass, including header contrast changes and direct section entry before scrolling. Preview build passes.

## Intro and neutral palette update — 2026-12-09

- Replaced the introductory paragraph layout with three editorial rows: CREATE / PLAY / CONNECT, Japanese captions and an accessible heading.
- Preserved scroll-driven ink and added a slight horizontal settle with line accents.
- Changed the page background to pure white, creative and idea surfaces to cool grays, and dark sections to neutral black. Removed the warm cream page palette.
- Live 390px preview verified ink progression (97% / 51% / 5%) and body background `rgb(255,255,255)`. Desktop preview verified the large type and separate Japanese captions.
- Navigation proportions adjusted to keep the Japanese labels on one line.
- Unit tests: 15 passing. Real mobile hardware remains unverified.

## Completion preview — 2026-12-09

- Added an early personal introduction using the existing profile and landscape photographs.
- Added five photo-based hobby cards, native horizontal scrolling, previous/next controls and keyboard arrows.
- Added three current activity entries and three explicitly conceptual idea notes.
- Generated one generic six-image mood sheet and encoded a 225 KB WebP atlas for hobbies and wellness.
- Kept provisional copy and generated imagery disclosed in the footer; LINE remains pending.
- Live preview: 390px photo/profile layout, hobby navigation advancing to 02, wellness atlas, recent activity and idea sections verified. No console errors captured.
- 320/390/768/1440px widths: no document horizontal overflow. At 1440px all five hobby cards fit; carousel controls hide. At 768px adjusted the Japanese heading size and added a sticky portrait.
- Existing 15 tests passed. Build and static anchor/asset checks passed. Physical mobile devices remain unverified.

## Scroll motion update — 2026-12-09

- Hero縮小・角丸、背景の視差、名前のフェードを追加。
- 短いsticky区間で自己紹介の3行を順番に着色。
- 英字見出しの文字ごとのマスク、写真のマスクと視差、趣味タグの時間差を追加。
- GOLMOREの画面・文字・リングを異なる速度でスクロールに連動。
- スクロールは標準操作を維持。1フレームに更新をまとめ、画面外の画像は更新を省略。
- 完全に閉じた画像マスクではIntersectionObserverが発火しない問題を修正。クリップ前の矩形で判定。
- ユニットテスト15件成功。画像マスクの表示開始、進捗値の範囲、reduced motion切り替えを含む。
- 公開版の390px幅で自己紹介の着色、見出し、GOLMOREの傾き変化、写真表示、健康セクションの画像を確認。
- 320/390/1440px幅で横スクロールなし。作品の拡大・閉じる操作、コンソールエラーなしを確認。
- 実機のiPhone/Androidでは未確認。フレームレートの計測は未実施。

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
