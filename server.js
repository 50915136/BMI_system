// 載入 Express 框架
const express = require("express");
// 載入 better-sqlite3 套件
const Database = require("better-sqlite3");
// 載入 CORS 套件
const cors = require("cors");
// 載入自製 Excel 匯出模組
const exportExcel = require("./exportExcel");
// 建立 Express 應用程式物件
const app = express();

// Middleware（中介軟體）設定
app.use(cors());
// 啟用 JSON資料解析功能
app.use(express.json());
// SQLite資料庫連線
const db = new Database("./Database/BMI_Log.db");
// 建立 BMI 紀錄資料表
// 使用 SQL 建立 BMI_Record 資料表
db.exec(`
CREATE TABLE IF NOT EXISTS BMI_Record
(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    Height REAL NOT NULL,
    Weight REAL NOT NULL,
    BMI REAL NOT NULL,
    RecordTime DATETIME DEFAULT(datetime('now','+8 hours'))
);
`);
// 預先建立 SQL 指令（Prepared Statement）
// 查詢最後一筆 BMI 紀錄
const getLastBMI = db.prepare(`
    SELECT BMI
    FROM BMI_Record
    ORDER BY id DESC
    LIMIT 1
`);
// 預先建立新增 BMI 紀錄 SQL
// 用於將前端傳來的身高、體重、BMI寫入SQLite
const insertBMI = db.prepare(`
    INSERT INTO BMI_Record
    (
        Height,
        Weight,
        BMI
    )
    VALUES
    (?,?,?)
`);
// 建立 POST API
// 路徑：/api/bmi
app.post("/api/bmi",async(req,res)=>{

    // 使用 try-catch 捕捉整個API執行過程可能發生的錯誤
    try
    {
        // 從前端送來的JSON資料中取得欄位
        const {
            height,
            weight
        } = req.body;
        // 檢查前端傳送資料是否完整
        if(
            height == null ||
            weight == null 
        )
        {
            return res.status(400).json({
                // 回傳錯誤訊息給前端
                message:"資料不完整"
            });
        }
        const heightNum = Number(height);
        const weightNum = Number(weight);
        if(!Number.isFinite(heightNum) || !Number.isFinite(weightNum))
        {
            return res.status(400).json({message:"身高與體重必須是數字"});
        }
        if(heightNum <= 0 || weightNum <= 0)
        {
            return res.status(400).json({message:"身高與體重必須大於0"});
        }
        if(heightNum < 50 || heightNum > 250)
        {
            return res.status(400).json({message:"身高必須介於50到250公分"});
        }
        if(weightNum < 2 || weightNum > 300)
        {
            return res.status(400).json({message:"體重必須介於2到300公斤"});
        }

        const bmi = Number((weightNum / ((heightNum / 100) ** 2)).toFixed(2));

        // 將BMI資料新增至SQLite資料表
        const result = insertBMI.run(
            heightNum,
            weightNum,
            bmi
        );
        // 根據剛剛新增的ID
        // 查詢剛新增的完整資料
        const newRecord = db.prepare(`
            SELECT *
            FROM BMI_Record
            WHERE id=?
        `).get(result.lastInsertRowid);
        // 將最新BMI紀錄同步寫入Excel
        try
        {
            await exportExcel(newRecord);
        }
         // Excel同步失敗時
        // 不影響SQLite資料保存
        catch(error)
        {
            console.error(
                "Excel同步失敗:",
                error.message
            );
        }
        // API成功完成
        res.json({
            message:"BMI紀錄新增成功"
        });
    }
     // 捕捉API主要流程錯誤
    catch(error)
    {
        // 將錯誤輸出到Node.js Terminal
        console.error(error);
        // 回傳HTTP 500
        // 代表伺服器內部錯誤
        res.status(500).json({
            message:"BMI紀錄失敗"
        });
    }
});
// 建立 GET API
// 路徑：/api/bmi/history
app.get("/api/bmi/history",(req,res)=>{

    // 使用try-catch捕捉資料庫查詢錯誤
    // 避免SQL錯誤造成伺服器停止
    try
    {
        // 查詢BMI_Record資料表所有紀錄
        const records = db.prepare(`
            SELECT *
            FROM BMI_Record
            ORDER BY id ASC
        `).all();
        // 將查詢結果轉換成JSON格式回傳給前端
        res.json(records);
    }
    // 捕捉資料庫查詢錯誤
    catch(error)
    {
        // 將錯誤資訊輸出到Node.js Terminal
        console.error(error);
        // 回傳HTTP 500錯誤
        // 表示伺服器內部處理失敗
        res.status(500).json({
            message:"查詢失敗"
        });
    }
});
// 啟動Express Server
app.listen(3000,()=>{
    // Server成功啟動後
    // 在Terminal顯示提示訊息
    console.log(
        "Server Start : http://localhost:3000"
    );
});