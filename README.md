# Nao — Things in Life / Portfolio LP

「人生を遊ぶ」をテーマにしたポートフォリオ LP。
素の HTML / CSS / JavaScript のみで構成（ビルドツール・npm パッケージ・フレームワークなし）。

---

## デザイン方針（リデザイン後）

グラフィック・エディトリアル寄りの「尖りが一目で分かる」トーンに刷新。

| | 内容 |
|---|---|
| 地色 | 黒 `#000000`、面の段差は `#0a0a0a` / `#121212` |
| 見出し | Archivo weight **800** の特大ディスプレイ（`letter-spacing:-0.04em` / `line-height:0.88`） |
| メタラベル | JetBrains Mono の小さな英字ラベル（セクション番号・インデックス・タグ） |
| 日本語本文 | Noto Sans JP 300〜400 / `line-height:2.0` |
| アクセント | エレクトリックライム `#d8fb4f` を少量だけ（線・番号・hover・小さな印） |
| 形 | `border-radius: 0`、`box-shadow` によるエレベーションなし、階層は 1px ヘアラインと面の差で作る |

アクセシビリティ:

- 見出し階層は Hero の `h1.hero-claim` から始まる
- ライム地に文字を置く場合は文字色を `#000` にする（白は不可）
- フォーカス可能要素には `:focus-visible` でライムのアウトライン
- `prefers-reduced-motion: reduce` で marquee / kenburns / reveal を停止し、`.reveal` は最初から可視
- 写真 (`.photo-item`) と動画カード (`.video-card`) は `tabindex="0"` / `role="button"` で、Enter・Space からライトボックス / モーダルを開ける
- ドロワー・モーダル・ライトボックスは開いている間 Tab がその中で循環する（フォーカストラップ）
- ドロワー展開中は `<body>` に `.drawer-open` が付き、CSS 側でヘッダーのロゴと CTA を無効化する
- Works のタブは `role="tablist"` / `role="tab"` / `aria-selected`、パネルは `role="tabpanel"`。切替時に JS が `aria-selected` を同期する
- モーダル・ライトボックスは `role="dialog"` / `aria-modal="true"`。開いたら閉じるボタンへフォーカスし、閉じたら起点要素へ戻す
- 560px 以下ではナビがドロワーに切り替わり、キーボードだけで各セクションへ到達できる

---

## ページ構成

| # | セクション | ID / クラス | 内容 |
|---|---|---|---|
| 1 | Nav | `header#globalNav.global-nav` | 固定ヘッダー。スクロール 50px 超で `.scrolled`。560px 以下は `button#navToggle` + `div#navDrawer` のドロワー |
| 2 | Hero | `section#hero.hero` | 5領域（MUSIC / VIDEO / PHOTO / WEB / CODE）の巨大リスト。hover で背景切替 |
| 3 | Marquee | `div.marquee` | クライアント名の横流れティッカー |
| 4 | **Strength** | `section#strength.section.strength` | **今回の主役セクション** |
| 5 | Works | `section#works.section.works` | Video / Photo / Web / Music のタブ切替 |
| 6 | About | `section#about.section.about` | プロフィール + services |
| 7 | Contact | `section#contact.section.contact` | Instagram DM への導線 |
| 8 | Footer | `footer.footer` | コピーライト / 領域の並び |
| — | Modal | `div#videoModal.modal` | YouTube 埋め込み再生 |
| — | Lightbox | `div#lightbox.lightbox` | 写真の拡大表示（prev / next / counter） |

---

## Strength セクション（今回の主役）

これまで About の文章に埋もれていた「尖り」を、Hero 直後の専用セクションとして可視化したもの。
伝えたいのは次の 2 点。

1. **音楽 → 映像 → 写真 → デザイン → 実装 を、ひとりで通せる。**
   通常なら複数社に分かれる工程を分業せずに完結させられること。
2. **商業クリエイティブの実績と、大規模サービス開発の実績の両方を持っている。**
   （スカパー / LINE / トヨタイムズ / ホットペッパー）

この組み合わせが希少である、という一点にセクション全体を集中させている。

構成:

- `div.section-head` — セクション番号 `01 / Strength` + タイトル + リード
- `div.strength-list` — `article.strength-item` ×4（番号 `s-num` + 本文 + `ul.s-tags`）
- `div.chain` — End-to-End の工程フロー（企画 → 音楽 → 撮影 → 編集 → デザイン → 実装 → 運用）
- `div.facts` — 数字 4 件（Fields / Audience / Major Services / Person）

---

## Hero の画像切替

`#craftList` の各行 `.craft-line` に `mouseenter` すると、その行の `data-key` と一致する
`#heroMedia .hero-layer` に `.is-active` が付き、背景画像がクロスフェードする。
`#craftList` から `mouseleave` すると `data-key="default"` に戻る。

`window.matchMedia('(hover: hover)')` が false のタッチ端末ではこのハンドラを登録しない
（タップで意図せず切り替わるのを防ぐため）。

| `data-key` | 表示される画像 |
|---|---|
| `default` | `images/hero.jpg` |
| `music` | `images/hero.jpg` |
| `video` | `https://img.youtube.com/vi/SKv0SR1hNc4/maxresdefault.jpg` |
| `photo` | `images/photo/kodomo-02.jpg` |
| `web` | `images/web/rouge-rpg.jpg` |
| `code` | `images/about.jpg` |

---

## JavaScript（`js/main.js`）

すべて素の JS。IIFE 1 本にまとめてある。

1. YouTube サムネのフォールバック（`maxresdefault` → `hqdefault`）
2. ナビの `.scrolled` トグル（`scrollY > 50`）
3. `.reveal` の IntersectionObserver（`threshold: 0.15`、交差後 unobserve）
4. Works のタブ切替（`.tab[data-tab]` ↔ `.works-panel[data-panel]`、`aria-selected` も同期）
5. 動画モーダル（クリック / Enter / Space で iframe 挿入、`#modalClose`・背景クリック・Escape で閉じる）
6. Music embed（クリックで iframe に差し替え）
7. ライトボックス（クリック / Enter / Space で開く、prev・next・Escape・矢印キー、カウンタは `01 / 17` 形式）
8. アンカーのスムーススクロール（固定ヘッダー分のオフセット）
9. Hero の画像切替（hover 可能な端末のみ）
10. `prefers-reduced-motion: reduce` 尊重（`.reveal` は即 `.in`、スクロールは `auto`）
11. モバイルナビ（`#navToggle` / `#navDrawer`）

### 11. モバイルナビ

幅 560px 以下で `.nav-list` が隠れるため、ハンバーガー + 全画面ドロワーで代替する。

- `#navToggle` のクリックで `#navDrawer` の `hidden` を切替え、`aria-expanded` と
  `aria-label`（メニューを開く / メニューを閉じる）を同期、`body.style.overflow` を制御
- ドロワー内リンクのクリックで閉じる
- Escape で閉じる（開いているときだけ処理し、モーダル・ライトボックスと二重に反応しない）
- 開いたら最初のリンクへ、閉じたら `#navToggle` へフォーカスを移す
- 開閉に合わせて `<body>` の `.drawer-open` を同期する（CSS がヘッダーのロゴと CTA を
  `opacity:0; pointer-events:none` にする。`.nav-toggle` は閉じるために有効なまま）。
  トグル・リンククリック・Escape・561px 以上へのリサイズのいずれで閉じても外れる
- 幅が 561px 以上になったら（`matchMedia` の change と `resize`）強制的に閉じる
- `#navToggle` / `#navDrawer` が無くても落ちない

### フォーカストラップ

`#navDrawer` / `#videoModal` / `#lightbox` の3つは、開いている間 Tab をその中で循環させる。

- `document` の `keydown` で `Tab` を捕捉し、前面のオーバーレイ
  （ライトボックス > モーダル > ドロワーの優先順）を判定して先頭↔末尾をつなぐ。`Shift+Tab` も逆方向に循環
- focusable は `a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), iframe` から取得し、
  `disabled` / `hidden` / `aria-hidden="true"` を除外、`offsetParent !== null || getClientRects().length` で可視判定する
  （`position:fixed` のオーバーレイでも取りこぼさない）
- focusable が 0 件のときは背面へ抜けさせないだけにして、ループも例外も起こさない
- フォーカスがコンテナ外にある状態で Tab された場合は、先頭（`Shift+Tab` なら末尾）へ引き戻す

### 実装上の注意

- モーダル・ライトボックス・ドロワーの Escape ハンドラは、それぞれ自分が開いているときだけ処理する（二重に閉じない）
- `body.style.overflow` はどれを閉じても `''` に戻す
- モーダル / ライトボックスは開いた起点要素を変数に保持し、閉じるときにそこへフォーカスを戻す
- 任意要素はすべて null チェックしてから参照する

---

## 主要パス

- `/` (`index.html`) — メイン LP
- アンカー: `#hero` `#strength` `#works` `#about` `#contact`

---

## ファイル

```
index.html
css/style.css
js/main.js
README.md
images/
  hero.jpg
  about.jpg
  photo/
    genkai-01..04.jpg          水炊き玄海 / メニュー撮影
    chronoswiss-01..04.jpg     Chronoswiss / イベント撮影
    kodomo-01..05.jpg          こどもしゃしんびより / 出張撮影
    portrait-01..04.jpg        ポートレート撮影
  web/
    kodomoshashinbiyori.jpg
    rouge-rpg.jpg
```

---

## 未実装 / 次のステップ候補

- Hero 素材を動画ループへ差し替え
- OGP 画像 / favicon 設定
- お問い合わせフォーム（任意）
- 多言語対応（EN）
- Works の Video / Photo 点数が増えたときの遅延読み込み（`loading="lazy"` の整理）
- Strength の facts を実績更新に合わせて見直す運用フロー
