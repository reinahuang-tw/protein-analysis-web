Protein Property Predictor
============================

簡介
----
純前端網頁工具，輸入蛋白質胺基酸序列後，可計算並顯示多項理化性質。


功能
----
輸入：
  - 胺基酸序列（單字母代碼，20 種標準胺基酸）

輸出：
  - Molecular weight（分子量，Da）
  - Isoelectric point（等電點 pI）
  - Hydrophobicity（疏水性，Kyte-Doolittle 平均值）
  - Amino acid composition（各胺基酸數量與百分比）

其他：
  - 自動檢查無效字元
  - 表格可依 AA、COUNT 欄排序（點表頭切換升序/降序）
  - Clear 可清空輸入與結果


檔案說明
--------
index.html              主頁面
styles.css              樣式
protein-calculator.js   計算邏輯（分子量、pI、疏水性、組成）
app.js                  介面互動與結果顯示


如何執行git config --global user.name
--------
方式 1：直接用瀏覽器開啟
  1. 進入本資料夾
  2. 雙擊 index.html

方式 2：使用本機伺服器（建議）
  1. 開啟 PowerShell
  2. 執行：
     cd "本資料夾完整路徑"
     python -m http.server 8080
  3. 瀏覽器開啟：
     http://localhost:8080/index.html
  4. 停止伺服器：在 PowerShell 按 Ctrl + C


使用方式
--------
1. 在輸入框貼上或輸入胺基酸序列（可含換行，會自動去除空白）
2. 按 Predict
3. 查看結果區塊的數值與組成表格
4. 點表頭 AA 或 COUNT 旁的三角形可切換排序（預設為降序）
5. 按 Clear 可清空內容


計算說明（近似）
----------------
- 分子量：ExPASy 平均殘基質量 + H2O
- pI：Bjellqvist 類似 pKa 值的淨電荷模型
- 疏水性：Kyte-Doolittle 尺度之序列平均


注意事項
--------
- 僅支援標準 20 種胺基酸（A, C, D, E, F, G, H, I, K, L, M, N, P, Q, R, S, T, V, W, Y）
- 結果為教學/快速估算用途，若需正式分析請以專業工具驗證
