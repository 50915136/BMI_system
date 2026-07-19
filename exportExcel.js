// 載入ExcelJS套件
const ExcelJS = require("exceljs");
// 載入better-sqlite3套件
const Database = require("better-sqlite3");
// 載入Node.js內建path模組
const path = require("path");

// 建立SQLite資料庫連線
const db = new Database(path.join(
        __dirname,
        "Database",
        "BMI_Log.db"
    )
);
// 設定Excel報表檔案位置
const excelFile =path.join(
    __dirname,
    "BMI_Report.xlsx"
);

// Excel同步鎖
// 防止多個同步程序同時修改Excel檔案
let isExporting=false;

// Excel同步主要函式
// 將SQLite新增的一筆BMI紀錄
// 寫入BMI_Report.xlsx
async function exportExcel(record)
{
    // try-catch錯誤處理區
    // 用途：捕捉Excel操作過程可能發生的錯誤
    try
    {
    // 建立新的Excel工作簿物件
    const workbook = new ExcelJS.Workbook();
    // 嘗試讀取已存在的Excel檔案
    try
    {
        await workbook.xlsx.readFile(excelFile);
    }
    catch(error)
    {
        // 第一次執行時可能沒有BMI_Report.xlsx
        // 忽略錯誤
        // 後續會建立新的Excel檔案
    }
    // 如果工作表已存在：直接使用
    // 如果不存在：後面建立新的工作表
    let worksheet = workbook.getWorksheet("BMI_Record");
    if(!worksheet)
    {
        worksheet = workbook.addWorksheet("BMI_Record");
    }
    // 檢查工作表是否有資料
    // 如果為0：表示第一次寫入
    // 需要建立欄位名稱
    if(worksheet.rowCount === 0)
    {
        worksheet.addRow([
            "ID",
            "身高(cm)",
            "體重(kg)",
            "BMI",
            "紀錄時間"
        ]);
    }
    // 新增一筆BMI紀錄
    // addRow():在Excel最後一列新增資料
    worksheet.addRow([
    record.id,
    record.Height,
    record.Weight,
    record.BMI,
    record.RecordTime
    ]);
    // 儲存Excel檔案
    await workbook.xlsx.writeFile(excelFile);
    // 在Node.js終端機顯示同步成功訊息
    // 方便開發者確認：哪一筆BMI資料成功同步
    console.log("Excel新增紀錄 ID:",record.id);
    }
    // 顯示錯誤原因
    catch(error)
    {
        console.error("Excel同步錯誤:",error.message);
    }
    // finally一定會執行
    // 作用：解除Excel同步鎖
    // 讓下一次BMI計算可以再次同步
    finally
    {
        isExporting=false;
    }
}
// 匯出函式
// 將exportExcel函式提供給其他JavaScript檔案使用
module.exports = exportExcel;