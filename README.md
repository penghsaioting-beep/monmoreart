# MOnmoreART｜課程網站與報名系統

MOnmoreART 是 MO 老師的繪畫課程網站。這個系統讓學員在手機上看課、報名，也讓老師用一個管理頁處理名單、匯款、點名和網站內容。

**網站**：https://penghsaioting-beep.github.io/monmoreart/

| 課程 | 報名方式 | 開班方式 |
|---|---|---|
| 成人繪畫班 | 單堂、單期（6 堂）、三期（18 堂） | 每班滿 6 人 |
| 家教課 | 一對一或一對二，單堂或 6 堂 | 與老師約時間 |
| 工作坊 | 戶外寫生、室內主題，單場報名 | 每場滿 4 人 |

## 系統一覽

系統沒有自架伺服器：網站放在 GitHub Pages，報名和管理使用 Google 表單、試算表和 Apps Script。

```mermaid
flowchart TB
  S([學員]) -->|看課程| W[官方網站]
  W -->|填表| F[Google 表單]
  F -->|報名資料| B[後台程式]
  B <-->|讀寫| D[(Google 試算表)]
  T([老師]) -->|管理| A[老師管理頁]
  A --> B
  D -->|課程、價格、狀態| W
```

完整的模組、資料流和自動機制，請看 [SYSTEM.md](SYSTEM.md)。

## 文件

| 文件 | 內容 | 適合誰 |
|---|---|---|
| [README.md](README.md) | 專案介紹、檔案結構 | 第一次接觸專案的人 |
| [SYSTEM.md](SYSTEM.md) | 系統架構、資料儲存、觸發機制、錯誤處理 | 接手的工程師 |
| [DATA.md](DATA.md) | 網站頁面、試算表分頁與欄位 | 修改網站內容或程式的人 |

## 檔案結構

```text
monmoreart/
├── index.html                首頁
├── course.html               課程頁，三種模板共用
├── css/style.css             全站樣式
├── js/
│   ├── mo.js                 讀取試算表、共用元件
│   ├── home.js               首頁
│   └── course.js             課程頁
├── data/site-data.js         備用資料，自動產生，請勿手動修改
├── photos/  video/  icons/   網站圖片、影片、圖示
├── tools/
│   ├── update_site_data.py   更新備用資料
│   └── check_site.py         檢查頁面、表單和照片連結
└── .github/workflows/
    └── daily.yml             每日更新與每週檢查的排程
```

後台程式和操作說明放在老師的私人 Google 雲端，不在這個 repo。

## 修改方式

| 想修改 | 在哪裡改 | 需要改程式嗎 |
|---|---|---|
| 課程、場次、價格、文字、照片 | 老師管理頁 | 不需要 |
| 版面、樣式、網頁功能 | 這個 repo | 需要 |
| 報名規則、名額計算、自動通知 | 私人雲端的 Apps Script | 需要 |

修改 `css/` 或 `js/` 後，要同時更新 `index.html` 和 `course.html` 裡的 `?v=` 版本號，學員才會看到新版。

在自己的電腦預覽：

```bash
python3 -m http.server 8000
```

## 公開範圍

這個 repo 和網站資料試算表都是公開的。學員資料、匯款資料、密碼、金鑰、管理頁網址和私人檔案連結都不能放進來。
