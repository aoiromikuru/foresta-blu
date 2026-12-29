# Foresta Blu（蒼色の庭）

一次創作の公式サイト風ホームページです。GitHub Pages で公開し、
[Pages CMS](https://app.pagescms.org) の管理画面から作品・キャラクター・お話などを
追加・編集すると、保存した内容がそのままサイトに反映されます。

## ファイル構成

| ファイル / フォルダ | 内容 |
|---|---|
| `index.html` | サイトの入口 |
| `assets/style.css` | デザイン（CSS） |
| `assets/app.js` | 表示プログラム（データ読み込みと画面表示） |
| `data/works.json` | 作品データ |
| `data/characters.json` | キャラクターデータ |
| `data/stories.json` | お話データ（本文含む） |
| `data/couples.json` | 公式カップリングデータ |
| `data/songs.json` | イメージソングデータ |
| `images/` | アイコン・立ち絵・ギャラリー・漫画ページの画像 |
| `.pages.yml` | Pages CMS（管理画面）の設定 |
| `REVIEW.md` | 公開前に目通しすべきプロフィール項目リスト（公開後は削除してOK） |

## 公開手順（GitHub Pages）

1. GitHub で新しいリポジトリを作る（例：`foresta-blu`）。
   - 公開サイトにするため、リポジトリは **Public** にします。
   - README や .gitignore の自動追加は不要です（空のリポジトリでOK）。
2. このフォルダの中身をすべてリポジトリにアップロードする。
   - ブラウザの場合：リポジトリの「uploading an existing file」から、
     フォルダ内のファイル・フォルダをまとめてドラッグ＆ドロップします。
   - `.pages.yml` のようなドットで始まるファイルも忘れずに含めてください。
3. リポジトリの **Settings → Pages** を開く。
   - Source：`Deploy from a branch`
   - Branch：`main` / フォルダ：`/ (root)` を選んで Save。
4. 数分待つと、`https://<GitHubユーザー名>.github.io/foresta-blu/` で公開されます。
   このリンクを渡せば、誰でも閲覧できます。

## 編集手順（Pages CMS）

1. [app.pagescms.org](https://app.pagescms.org) を開き、GitHub アカウントでサインインする。
2. 初回は Pages CMS の GitHub App をインストールし、このリポジトリへのアクセスを許可する。
3. リポジトリを選ぶと、左側に「作品」「キャラクター」「お話」「公式カップリング」
   「イメージソング」の編集メニューが表示されます。
4. 項目を編集して **Save** すると、GitHub にコミットされ、
   GitHub Pages のサイトに自動で反映されます（反映まで1〜数分かかることがあります）。

### 新しいキャラクター・お話を追加するとき

- 一覧の末尾に新しい項目を追加し、**ID は既存と重ならない新しい番号**にしてください
  （例：今の最大ID＋1）。
- `workId`（作品ID）は、所属する作品のIDを入れてください。
  作品IDは「作品」の編集画面で確認できます。
- 画像は管理画面からアップロードでき、`images/` フォルダに保存されます。
- お話の登場キャラクターは、`characterIds`（キャラIDの一覧）と
  「登場キャラクター」（IDと名前）の両方に入れてください。

## ローカルで表示確認する

`index.html` を直接開くと、データ（JSON）の読み込みがブラウザに止められて表示できません。
フォルダ内で簡易サーバーを起動して確認してください。

```bash
cd foresta-blu-site
python3 -m http.server 8000
# ブラウザで http://localhost:8000 を開く
```

## 注意点

- **公開リポジトリの中身は誰でも見られます。** 裏設定や未公開の設定は
  データファイルに入れないでください。公開前の確認は `REVIEW.md` を参照。
- ID を変更すると、キャラクター・お話・曲のつながりが切れてしまいます。
  既存の ID は変更しないでください。
- デザインを変えたいときは `assets/style.css`、表示の仕組みを変えたいときは
  `assets/app.js` を編集します（GitHub 上でも編集できます）。
- 独自ドメインを使いたい場合は、GitHub Pages の Settings → Pages → Custom domain
  から設定できます。
