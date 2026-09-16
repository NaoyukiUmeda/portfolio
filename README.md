# Nao — Things in Life / Portfolio LP

「人生を遊ぶ」をテーマにしたポートフォリオ LP。
素の HTML / CSS / JavaScript のみで構成（ビルドツール・npm パッケージ・フレームワークなし）。

---

## デザイン方針（リデザイン後）

グラフィック・エディトリアル寄りのトーンに刷新。

**強さはデザインで見せ、文言では主張しない。**
コピーは事実と、何ができるかだけを書く（自己賛美・優位性の主張を置かない）。
印象づけはタイポグラフィのスケール・コントラスト・余白・ヘアライン・モーションが担当する。

| | 内容 |
|---|---|
| 地色 | 黒 `#000000`、面の段差は `#0a0a0a` / `#121212` |
| 見出し | Archivo weight **800** の特大ディスプレイ（`letter-spacing:-0.04em` / `line-height:0.88`） |
| メタラベル | JetBrains Mono の小さな英字ラベル（セクション番号・インデックス） |
| 日本語本文 | Noto Sans JP 300〜400 / `line-height:2.0` |
| アクセント | エレクトリックライム `#d8fb4f` は **signal（押せるもの・今ここ）だけ**に限定。`:focus-visible` / `.nav-cta` / `.contact-btn:hover` / `.nav-logo .dot` / `.hero-eyebrow .mark` / `::selection` / スクロール進捗バー。それ以外は白・グレー・黒の3階調 |
| 形 | `border-radius: 0`、`box-shadow` によるエレベーションなし、階層は 1px ヘアラインと面の差で作る |
| 動き | 色と情報量は静かに、動きは華やかに。入場・パララックス・スタッガー・カウントアップで見せる |

アクセシビリティ:

- 見出し階層は Hero の `h1.hero-claim` から始まる
- Hero の 5 行は `a.craft-link` なので、キーボードで到達・実行でき、focus でも背景が切り替わる
- ライム地に文字を置く場合は文字色を `#000` にする（白は不可）
- フォーカス可能要素には `:focus-visible` でライムのアウトライン
- `prefers-reduced-motion: reduce` で marquee / kenburns / reveal などの CSS アニメを停止し、`.reveal` は最初から可視。
  JS 側もパララックスを登録せず、カウントアップは即座に最終値にする
- 写真 (`.photo-item`) と動画カード (`.video-card`) は `tabindex="0"` / `role="button"` で、Enter・Space からライトボックス / モーダルを開ける
- ドロワー・モーダル・ライトボックスは開いている間 Tab がその中で循環する（フォーカストラップ）
- ドロワー展開中は `<body>` に `.drawer-open` が付き、CSS 側でヘッダーのロゴと CTA を無効化する
- Works のタブは `role="tablist"` / `role="tab"` / `aria-selected`、パネルは `role="tabpanel"`。切替時に JS が `aria-selected` を同期する
- タブは WAI-ARIA APG の tabs パターンに沿ったキーボード操作に対応する（自動アクティベーション方式）。
  **ArrowRight / ArrowLeft** で隣のタブへ移動し、端では循環。**Home / End** で先頭・末尾へ。
  移動先はその場で選択され `focus()` される。**roving tabindex**（選択中だけ `tabindex="0"`、他は `-1`）は
  `activateTab()` が `aria-selected` と同時に同期するので、クリックで切り替えたあとも保たれる。
  水平タブのため ArrowUp / ArrowDown は扱わず、`preventDefault()` も扱うキーのときだけ呼ぶ（ページスクロールを妨げない）
- モーダル・ライトボックスは `role="dialog"` / `aria-modal="true"`。開いたら閉じるボタンへフォーカスし、閉じたら起点要素へ戻す
- 560px 以下ではナビがドロワーに切り替わり、キーボードだけで各セクションへ到達できる

---

## ページ構成

| # | セクション | ID / クラス | 内容 |
|---|---|---|---|
| 1 | Nav | `header#globalNav.global-nav` | 固定ヘッダー。スクロール 50px 超で `.scrolled`。560px 以下は `button#navToggle` + `div#navDrawer` のドロワー |
| 2 | Hero | `section#hero.hero` | 5領域（VIDEO / WEB / PHOTO / MUSIC / CODE）のリスト。5行は同一サイズではなく優先順位に応じた階層を持つ。hover / focus で背景切替、クリックで Works の該当タブへ |
| 3 | Marquee | `div.marquee` | クライアント名の横流れティッカー |
| 4 | **Capabilities** | `section#strength.section.strength` | **中心となるセクション**（表示ラベルは Capabilities、ID とクラスは `strength` のまま） |
| 5 | Works | `section#works.section.works` | Video / Web / Photo / Music のタブ切替（初期表示は Video） |
| 6 | About | `section#about.section.about` | プロフィール + services |
| 7 | Contact | `section#contact.section.contact` | Instagram DM への導線 |
| 8 | Footer | `footer.footer` | コピーライト / 領域の並び |
| — | Modal | `div#videoModal.modal` | YouTube 埋め込み再生 |
| — | Lightbox | `div#lightbox.lightbox` | 写真の拡大表示（prev / next / counter） |

---

## 情報設計の優先順位

**VIDEO → WEB → PHOTO → MUSIC → CODE**

ファーストビューから Works までで「映像と Web が主要領域」と分かる並びにする。
写真・音楽・開発は削除せず、順序で重みを示す。

反映箇所:

| 箇所 | 反映内容 |
|---|---|
| Hero `#craftList` | `li.craft-line` を VIDEO / WEB / PHOTO / MUSIC / CODE の順に並べ、`.craft-idx` を `01`〜`05` に振り直す。`data-key` と `data-target-tab` は各領域に紐づいたまま移動する |
| Hero のタイポ階層 | 5行を同じ大きさで並べず、**主要領域である VIDEO と WEB の2行を大きく**し、順位を文字サイズでも示す。あわせて Hero 全体をファーストビューに収め、デスクトップで `h1.hero-claim` が画面外に出ないようにする |
| `h1.hero-claim` | `映像・Web・写真・音楽・開発。` の順で列挙 |
| Works のタブ / パネル | Video / Web / Photo / Music の順。`<i>` の番号は `01`〜`04`。`id` ↔ `data-tab` ↔ `aria-controls` ↔ `data-panel` の対応は不変（`tab-video` ↔ `panel-video`）。初期表示が Video なのも変更なし |
| Capabilities `.strength-item` | 映像制作 → Webデザインと実装 → Web開発とプロジェクト推進 → 写真と音楽 |
| Footer `.f-right` | `Video · Web · Photo · Music · Code` |

JS は並び順に依存しない（タブは `data-tab` 名、背景は `data-key`、リンクは `data-target-tab` で解決する）ため、
並べ替えでコードを変更する必要はない。

---

## Capabilities セクション（`#strength`）

Hero 直後に置く中心のセクション。映像・Web・写真・音楽・開発を、
企画から実装まで一人で手がけていることを、事実だけで並べる。
自己評価や優位性の主張は文言に置かず、レイアウトとスケールで扱いの大きさを示す。

構成:

- `div.section-head` — セクション番号 `01 / Capabilities` + タイトル + リード
- `div.strength-list` — `article.strength-item` ×4（番号 `s-num` + `h3` + `p` + `p.s-skills` の1カラム）。
  `.s-skills` は「・」区切りの1行テキスト。チップ（`ul`/`li`）にはしない（枠付きチップ18個が
  「うるさい」と指摘されて削除した経緯があるため）
- `div.chain` — 工程フロー2行。`End-to-End`（企画 → 音楽 → 撮影 → 編集 → デザイン → 実装 → 運用）と
  `Process`（`ol.chain-flow.is-process`: 理解 → 整理 → 制作 → 確認 → 修正 → 納品）、最後に `p.chain-note`
- `div.facts` — 数字 4 件（Fields / Audience / Major Services / Person）。画面に入るとカウントアップする

---

## Hero の背景切替とリンク

### 背景切替

`#craftList` の各行 `.craft-line` に `mouseenter` / `focusin` すると、その行の `data-key` と一致する
`#heroMedia .hero-layer` に `.is-active` が付き、背景画像がクロスフェードする。
リストから離れる（`mouseleave`）か、フォーカスがリスト外へ出ると `data-key="default"` に戻る。

`mouseenter` は `window.matchMedia('(hover: hover)')` が true のときだけ登録する
（タッチ端末でタップ時に意図せず切り替わるのを防ぐため）。
`focusin` は端末を問わず登録するので、キーボードで辿ったときも背景が変わる。

| `data-key` | 表示される画像 |
|---|---|
| `default` | `images/hero.jpg` |
| `video` | `https://img.youtube.com/vi/SKv0SR1hNc4/maxresdefault.jpg` |
| `web` | `images/web/ms-calico.jpg` |
| `photo` | `images/photo/kodomo-02.jpg` |
| `music` | `images/hero.jpg` |
| `code` | `images/about.jpg` |

### リンク（`a.craft-link`）

各行の中身は `a.craft-link[href="#works"][data-target-tab]` で包まれている。
クリックすると `preventDefault()` して Works の該当タブを開いてから `#works` へスクロールする
（hover で反応するのに押しても何も起きない、という食い違いを無くすため）。

| 順 | craft | `data-key` | `data-target-tab` |
|---|---|---|---|
| 01 | VIDEO | `video` | `video` |
| 02 | WEB | `web` | `web` |
| 03 | PHOTO | `photo` | `photo` |
| 04 | MUSIC | `music` | `music` |
| 05 | CODE | `code` | `web` — エンジニアリングの実績は Web パネルの注記に載っているため、専用パネルではなく Web へ送る |

`.craft-link` は `href="#works"` を持つため汎用のアンカー処理（機能8）にも該当するが、
アンカー側で `.craft-link` を除外しているので、スクロールは専用ハンドラ1本だけが行う。

---

## Works の Video カード

`.video-card .meta` は次の構造。**確認できた事実だけを表示する**。

```html
<div class="meta">
  <h3>Wedding Profile Movie</h3>
  <p class="v-type">結婚式プロフィール動画</p>
  <ul class="v-facts">
    <li><span>Role</span>Director・Editor</li>
  </ul>
</div>
```

- `.v-type` — 作品の種別（現行の `<p>` から Role 部分を除いたもの）
- `.v-facts` — ラベル付きの事実リスト。**入れる事実が1つ以上ある場合だけ出力し、空の `ul` は残さない**
- Role が確認できているのは **Wedding Profile Movie の `Director・Editor` のみ**。
  他の6本には `.v-facts` を置かず、カード直前に
  `<!-- TODO: owner confirmation required — Role / Tools / Client / Year unconfirmed -->` を残す（画面には出さない）
- **Year / Tools / Client は1件も書かない**（→「未確認事項」を参照）
- hover / focus では `.thumb img` のスケールと `.thumb-label`（`PLAY`）の表示、metadata の明度変化で反応する。
  **すべて CSS で完結させ、JS は足していない。動画 preview（hover での iframe 生成）も実装しない**

---

## Motion System

duration と easing をトークンに統一し、サイト全体が同じ Motion Language に見えることを優先する。

```css
--ease:     cubic-bezier(0.22, 0.61, 0.36, 1);
--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
--dur-hover:  280ms;   /* hover / focus 系: 200〜400ms */
--dur-reveal: 700ms;   /* 入場・reveal 系: 500〜800ms */
```

| 対象 | 型 |
|---|---|
| hover / focus のトランジション | `--dur-hover` |
| `.reveal` / 入場アニメーション | `--dur-reveal` |
| 見出しの入場（`.section-title` / `.contact-title` / `.craft-link`） | Mask / Clip Reveal |
| セクションの入場 | Y 30〜50px → 0 + opacity 0 → 1 |
| 画像・サムネイル | scale 1.03〜1.06 → 1（`imgOpen` は 1.06） |
| 繰り返し要素の stagger | 60〜100ms 刻み |

- bounce / overshoot 系の easing は使わない
- JS 側のモーション（パララックス / カウントアップ / 進捗バー）は下記「モーション（12〜15）」を参照
- `prefers-reduced-motion: reduce` では CSS アニメを一括停止し、JS 側もパララックスを登録しない

---

## JavaScript（`js/main.js`）

すべて素の JS。IIFE 1 本にまとめてある。

1. YouTube サムネのフォールバック（`maxresdefault` → `hqdefault`）
2. ナビの `.scrolled` トグル（`scrollY > 50`。rAF スロットル + `{passive:true}`）
3. `.reveal` の IntersectionObserver（`threshold: 0.15`、交差後 unobserve）。
   `.works-panel` は別オブザーバ（`threshold: 0`）で画面に入ってから `.in` を付ける
4. Works のタブ切替（`.tab[data-tab]` ↔ `.works-panel[data-panel]`。`aria-selected` と roving tabindex を同期し、
   ArrowRight / ArrowLeft / Home / End のキーボード移動に対応）
5. 動画モーダル（クリック / Enter / Space で iframe 挿入、`#modalClose`・背景クリック・Escape で閉じる）
6. Music embed（クリックで iframe に差し替え）
7. ライトボックス（クリック / Enter / Space で開く、prev・next・Escape・矢印キー、カウンタは `01 / 17` 形式）
8. アンカーのスムーススクロール（固定ヘッダー分のオフセット。`.craft-link` は除外）
9. Hero の背景切替（`mouseenter` は hover 可能な端末のみ / `focusin` は常時）
9-b. `a.craft-link` のクリック → Works の該当タブへ切替えてスクロール
10. `prefers-reduced-motion: reduce` 尊重（`.reveal` は即 `.in`、スクロールは `auto`）
11. モバイルナビ（`#navToggle` / `#navDrawer`）
12. Hero 背景のパララックス
13. `.photo-item` のスタッガー添字 `--reveal-i`
14. `.f-num` のカウントアップ
15. スクロール進捗バー（`#scrollProgress`）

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

### モーション（12〜15）

「動きで華やかに、色と情報量は静かに」の配分。CSS 側の入場・マスクリビール・
スタッガーと合わせて、JS は次の4つを担当する。

| # | 内容 |
|---|---|
| 12 | **Hero 背景のパララックス** — `#heroMedia` を `translate3d(0, scrollY*0.35, 0)` でスクロールより遅く動かす。Hero の高さを超えてスクロールしたら計算を止める |
| — | **Works パネルの入場** — `.works-panel` を `threshold: 0` のオブザーバで監視し、画面に入ったら `.in` を付ける（CSS のアニメーション起点は `.works-panel.active.in`）。読み込み直後の画面外で再生し切るのを防ぐ。タブ切替で表示された時点でも `.in` が付く。reduced-motion では即座に付与 |
| 13 | **スタッガー添字** — `.photo-grid` 内の `.photo-item` に `--reveal-i`（0 起点）を設定。CSS が `transition-delay: calc(var(--reveal-i,0) * 60ms)` で使う。他の繰り返し要素は CSS の `:nth-child` が担当 |
| 14 | **数字のカウントアップ** — `.f-num[data-count-to]` を 0 から約1.2s（ease-out）で数え上げる |
| 15 | **スクロール進捗バー** — `#scrollProgress span` の `width` にスクロール率を反映 |

守っている制約:

- `scroll` / `resize` は `{ passive: true }` + `requestAnimationFrame` スロットル。
  スクロールイベント内で直接 DOM を触らない
- パララックスは `prefers-reduced-motion: reduce` のとき**登録しない**
- カウントアップは `prefers-reduced-motion: reduce` のとき即座に最終値。
  IntersectionObserver（`.facts`、`threshold:0.3`）で**一度だけ**実行し、その場で `unobserve` する
- カウントアップのゼロ埋めは、**元の表記が先頭ゼロを持つときだけ**行う（`/^0\d/` で判定）。
  `05` `04` `01` は開始・途中・終了とも2桁ゼロ埋め、`120` はゼロ埋めせず `0 → 120` と数える
  （3桁固定にすると途中が `014` `036` のように数値として不自然に見えるため）。
  `data-count-to` が無い / 数値でない場合は何もせず既存表示を残す
- 進捗バーは reduced-motion でも動かす（演出ではなく位置情報のため）。
  分母 `scrollHeight - clientHeight` が 0 以下なら 0 として扱い、`NaN` / `Infinity` を出さない。値は 0〜1 にクランプ
- アニメーションライブラリは不使用（素の JS のみ）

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

### 既知の制約

**動画モーダルで YouTube の iframe 内へフォーカスが入ると Escape が効かなくなる。**

- 発生条件: モーダルを開いたあと Tab を押してフォーカスが `<iframe>` の中（YouTube プレイヤー）へ移った場合。
  以降のキーイベントは iframe 側が受け取るため `document` の `keydown` に届かず、Escape で閉じられない。
  `body` の `overflow:hidden` もそのまま残る
- 閉じる代替手段: **`#modalClose` ボタン**と**背景クリック**はこの状態でも常に有効。
  Tab を押していなければ Escape も従来どおり動作する
- 対応しない理由: クロスオリジン iframe の仕様上の制約で、フォーカストラップでは取り返せない。
  回避策（`window` の blur を検知してフォーカスを奪い返す / `iframe` に `tabindex="-1"` を付ける）は
  いずれも YouTube プレイヤー自体のキーボード操作を殺してしまうため、既知の制約として扱う

---

## 未確認事項（owner confirmation required）

リポジトリ内に根拠が無く、**本人の確認が取れるまで画面に出さない**もの。
推測で埋めない。該当箇所には HTML コメントで
`<!-- TODO: owner confirmation required — Role / Tools / Client / Year unconfirmed -->` を残す。

| 項目 | 状況 |
|---|---|
| **Tools（Premiere Pro / After Effects / Motion Graphics）** | **リポジトリ全体に記載がゼロ。根拠が無いため未掲載。** Hero の補助表記に `VIDEO / MOTION` を使わないのも同じ理由 |
| **Year（全作品）** | **年の記載がリポジトリ内にゼロ。全作品で根拠なし** |
| **Role** | 確認できているのは **Wedding Profile Movie の `Director・Editor` のみ**。他の6本は未確認 |
| **Client（各動画）** | works-note の企業名は「その他の実績」としての記載で、**グリッド内7本との対応が取れていない**ため、カードには未記載 |
| **ローカル動画素材** | `.mp4` / `.webm` / `.mov` が **0件**。そのため **Hero とカードの動画 preview は未実装**（YouTube iframe を hover で生成する実装は、パフォーマンスと iframe の過剰生成を避けるため行わない） |

画面に出しているのは、リポジトリ内で確認できた事実だけ。
実績・数字・担当工程・使用ツールを創作しない。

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
    ms-calico.jpg              Works > Web の2枚目 / Hero の data-key="web"
    rouge-rpg.jpg              現在は未参照（差し替え前の素材として残置）
```

---

## 未実装 / 次のステップ候補

- Hero 素材を動画ループへ差し替え（ローカル動画素材が用意できてから。現状0件）
- Video カードの Role / Client / Year を本人確認のうえ `.v-facts` に追加
- OGP 画像 / favicon 設定
- お問い合わせフォーム（任意）
- 多言語対応（EN）
- Works の Video / Photo 点数が増えたときの遅延読み込み（`loading="lazy"` の整理）
- Capabilities の facts を実績更新に合わせて見直す運用フロー
- `.f-num` に `min-width` を当ててカウントアップ中の幅の揺れを抑える（CSS 側の判断）
