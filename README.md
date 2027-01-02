# 數學圖形工具

mathedu.tw @math.epi 提供。給數學老師用的畫圖工具：選圖形、填條件就畫好，產生 TikZ。考卷和講義工作台共用這一份。

- 怎麼接進工作台：[介面說明.md](介面說明.md)
- 用到的第三方套件：[THIRD-PARTY.md](THIRD-PARTY.md)
- `example.html`：模擬工作台打開工具，用來檢查傳進傳出

## 使用規則

- 可以內嵌到任何網頁程式使用，**必須標示來源「mathedu.tw @math.epi 提供」**（工具畫面右上方固定顯示，請勿移除）。
- 不得營利或商業使用，不得複製後當作自己的作品。
- 程式碼裡標有 `© math.epi` 的註解請保留。
- 第三方套件的授權見 [THIRD-PARTY.md](THIRD-PARTY.md)。

## 資料夾

| 資料夾 | 用途 |
|---|---|
| `test/` | 測試版，放壓縮後的檔案，由原始碼產生，不要直接改 |
| `stable/` | 穩定版，工作台的正式站用這一份，不要直接改 |
| `versions/` | 每個發布過的版本都留一份 |

## 發布穩定版

更新穩定版等於更新工作台的正式站，要維護者同意才能做。

```sh
sh release.sh publish 1.0.1   # test 改成 1.0.1，存進 versions，換成穩定版
sh release.sh restore 1.0.0   # 退回：把 versions 裡的 1.0.0 放回穩定版
```

執行後再 commit、push，GitHub Pages 幾分鐘內更新。同一個版號不能發布兩次。

## GitHub Pages

Settings → Pages → Source 選「Deploy from a branch」，Branch 選 `main`、資料夾選 `/ (root)`。

## 注意

這是公開的程式庫，不可以放題目內容、密碼，或製作題庫的網址。
