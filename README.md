## 專案介紹

本專案是一套 BMI 紀錄系統。

使用者輸入身高與體重後，系統會：

- 計算 BMI
- 將資料寫入 SQLite 資料庫
- 自動同步至 Excel 報表
- 保存每次紀錄時間

Excel 可進一步利用樞紐分析、圖表、Power Query 等功能進行資料分析。

## 系統流程

```mermaid
flowchart LR

A[使用者輸入] --> B[BMIcalculate.js]

B --> C[Node.js API]

C --> D[(SQLite)]

D --> E[exportExcel.js]

E --> F[Excel 報表]


GitHub 可以直接顯示流程圖。

---

# 4. 使用技術

```md
## 使用技術

- HTML5
- CSS3
- JavaScript (ES6)
- Node.js
- Express
- SQLite (better-sqlite3)
- ExcelJS