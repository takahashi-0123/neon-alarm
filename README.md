# ⏰ Neon Alarm

おしゃれなダーク・グラスモーフィズムデザインのブラウザアラームアプリ。

![Neon Alarm](https://img.shields.io/badge/design-glassmorphism-00d4ff?style=flat-square) ![Tech](https://img.shields.io/badge/tech-vanilla%20JS-ff006e?style=flat-square) ![License](https://img.shields.io/badge/license-MIT-7b2fff?style=flat-square)

## ✨ 機能

- 🕐 **リアルタイム時計** — 秒単位で更新される大きなデジタル時計
- ➕ **アラーム追加** — 時刻とラベルを指定して登録
- 🔔 **アラーム発火** — Web Audio API によるビープ音（外部ファイル不要）
- 💤 **スヌーズ** — 5分後に再通知
- 🔄 **ON/OFFトグル** — 個別にアラームを切り替え
- 🗑️ **削除** — アニメーション付きで削除
- 💾 **LocalStorage 永続化** — ページをリロードしても設定が保持される

## 🎨 デザイン

- ダーク・グラスモーフィズム（`backdrop-filter: blur`）
- 動く背景 blob アニメーション
- シアン × ピンク × パープルのネオンカラー
- Space Grotesk / Space Mono フォント
- モーダルのパルスリングエフェクト

## 🚀 使い方

ビルド不要！ `index.html` をブラウザで開くだけ。

```bash
open index.html   # macOS
# または任意のブラウザで index.html を開く
```

## 📁 ファイル構成

```
alarm-app/
├── index.html   # メインHTML
├── style.css    # グラスモーフィズムスタイル
└── app.js       # アラームロジック（Web Audio API）
```

## 🛠 技術スタック

- **HTML5** / **CSS3** / **Vanilla JavaScript (ES2022)**
- **Web Audio API** — サウンド生成
- **LocalStorage** — データ永続化
- **Google Fonts** — Space Grotesk, Space Mono

## 📄 ライセンス

MIT
