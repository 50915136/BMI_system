// 取得HTML中的「計算按鈕」元素
const BMICountButton = document.getElementById("BMICount");

// 取得HTML中的「身高輸入框」
const heightInput = document.getElementById("height");

// 取得HTML中的「體重輸入框」
const weightInput = document.getElementById("weight");

// 取得HTML中的結果顯示區域
const resultBMI = document.getElementById("result");

// 建立按鈕事件監聽器
BMICountButton.addEventListener("click", calcBMI);

// BMI計算主要函式
function calcBMI()
{
    // 取得HTML輸入框中的身高與體重資料
    const height = Number(heightInput.value);
    const weight = Number(weightInput.value);
    // 將身高單位由公分(cm)轉換成公尺(m)
    const userHeight = height / 100;
    // 檢查使用者是否有輸入身高與體重
    if(!height || !weight)
    {
        // 在HTML結果區顯示錯誤訊息
        resultBMI.innerText = "請輸入身高與體重";
        // 結束函式
        // 不繼續執行下面BMI計算
        return;
    }

    // 再次將身高轉換成公尺
    const heightMeter = height / 100;
    const bmi = weight / (heightMeter * heightMeter);

    // 將BMI結果四捨五入至小數點後兩位
    const bmiValue =Number(bmi.toFixed(2));
    
    // 先將BMI結果顯示在網頁上
    resultBMI.innerText =
    `
    BMI：${bmiValue}
    <br>
    紀錄中...
    `;
    
    // 使用fetch()向Node.js後端API傳送BMI資料
    fetch("http://localhost:3000/api/bmi",
    {
        // 設定HTTP請求方法
        method:"POST",
        // 設定傳送資料格式
        headers:{"Content-Type":"application/json"},

        // 將JavaScript物件轉換成JSON字串
        body:JSON.stringify(
        {
            height:height,
            weight:weight
        })
    })

    // 第一個.then()
    // 接收後端HTTP回應
    .then(response=>
    {
        return response.json().then(data =>
    {
        if(!response.ok)
        {
            throw new Error(data.message);
        }
        return data;
    });
    })

    // 第二個.then()
    // 取得後端解析完成的資料
    .then(data=>
    {
        // 更新HTML結果區域
        resultBMI.innerHTML =
        `
        BMI：${bmiValue}
        <br>
        已完成紀錄
        `;
    })

    // catch()
    // 捕捉fetch過程中的錯誤
    .catch(error=>
    {
        // 將錯誤訊息輸出到Chrome Console
        // 方便開發者除錯
        console.error("錯誤:",error);
        
        // 顯示紀錄失敗訊息
        // BMI計算本身成功
        // 但是資料沒有成功傳送到後端
        resultBMI.innerHTML =
        `
        BMI：${bmiValue}
        <br>
        ${error.message}
        `;
    });
}