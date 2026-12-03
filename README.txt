呼吸治療聯絡資料管理系統 V6

部署（GitHub Pages）
1. 新建 GitHub repository，例如 rt-contact-directory。不要放入真實聯絡名單或任何帳號密碼。
2. 將解壓縮後的 index.html、contacts.html、admin.html、app.js、firebase.js 上傳至 repository 根目錄。不要將資料夾本身當作根目錄。
3. Settings > Pages > Deploy from a branch > main / (root) > Save。
4. 以 Pages 顯示的實際 HTTPS 網址為準。外部廠商：index.html；院內查詢：contacts.html；管理者：admin.html。
5. Firebase Authentication > 設定 > 授權網域，若有需要，新增實際 GitHub Pages 主機名稱（如帳號.github.io，不含路徑）。
6. 在 Firestore > 規則，將 firestore.rules 內容完整貼上並發布。此為較嚴格的 V6 規則；舊規則可供早期測試，但不建議正式使用。
7. Firebase 設定由先前截圖轉錄，如遇 API key invalid，請從專案設定複製完整 firebaseConfig 核對 firebase.js。

驗收（先使用虛擬資料）
A. 以無痕瀏覽器開啟 index.html，新增一筆虛擬公司、服務與聯絡人，送出。
B. 用另一個瀏覽器開啟 admin.html，使用既有 Firebase 帳號登入（密碼不在程式內）。確認待審核提醒為 1，審核完成後消失。
C. 開啟 contacts.html，登入同一帳號，確認公司及聯絡人、即時搜尋、撥號連結。
D. 回到外部登記端，選更新資料、點公司方塊，填寫完整現任名單。審核後正式名單更新，管理端保留歷史資料。
E. 登出後確認 contacts.html、admin.html 均要求登入。另用 Firestore 規則測試器測試未登入者可讀 publicCompanies、不可讀 companies/submissions/history、不可寫正式資料。
F. 刪除虛擬資料；正式公司刪除會保留歷史資料，可再刪除該歷史紀錄。

注意事項
- 本版保留 V5 配色和流程，外部頁面不放管理及查詢入口。外部公司選單只讀公開公司名稱與類別，其餘欄位重新填寫。更新核准會取代原名單，請填完整現任聯絡人。
- 同一 UID 同時用於查詢和管理；查詢頁只提供唯讀介面，但資料庫層級仍有管理權限。
- 正式資料、歷史資料及待審核資料僅指定管理 UID 可讀。外部申請無須登入，仍可能遭冒名、垃圾提交或配額耗盡；審核須核實來源，正式公開前應設定 App Check、評估防濫用機制，並符合院方資安與個資規範。App Check 不等同速率限制。
- 公開公司名稱與類別可被任何人讀取；請不要填入病人資料或非必要個資。
- 已執行 JavaScript 語法檢查，未登入實際 Firebase、未驗證部署及安全規則編譯，也未完成跨裝置或手機實測。請先依驗收步驟確認。
