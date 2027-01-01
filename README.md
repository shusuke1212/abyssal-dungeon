# abyssal-dungeon

**魔法と剣の深層迷宮**　1.1

物性魔法で戦場を作り、武器と罠を組み合わせて本編30階と2周目から開く6つの分岐（計30階）を探索する一人用ブラウザRPGです。スマートフォンの縦画面とPCに対応しています。

## 遊び方

このディレクトリで次のコマンドを実行し、ブラウザで http://127.0.0.1:8000/ を開きます。ビルドは不要です。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

最初は野営地で「罠を補充」を押し、「探索を再開」を選んでください。地下1階で2歩進み、右を向いて「罠を仕込む」を押すと、最初の戦闘を準備できます。

- [操作・攻略・セーブ移行](PLAY.md)
- [更新履歴と残課題](RELEASE.md)
- [テスト結果](TESTS.txt)

セーブはブラウザ内に保存されます。環境を移るときは「システム」からJSONを書き出してください。個人のセーブデータはリポジトリに含めていません。

## 開発

本編は index.html と js、css、assets で構成されます。物性検証用の physical-lab.html は別画面です。README.txt と版番号付きの資料には初期版の仕様も含まれます。

Node.js で `node tests/campaign.cjs` を実行すると全章の進行を検証できます。ブラウザ試験には Playwright と Chromium が必要です。Linuxでの野営地の試験例は `CHROMIUM_PATH=/usr/bin/chromium node tests/browser/camp.cjs` です。

武器96本のアイコンは `assets/weapons/<武器ID>.webp` に256×256ピクセルで保存しています。
