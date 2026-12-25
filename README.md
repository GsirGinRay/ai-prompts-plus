# AI 提示詞+ / AI Prompts+

**同一套分析，下次只要換個代號。**
在 ChatGPT、Claude、Gemini、Grok 的輸入框旁，直接叫出你的提示詞。

[**安裝到 Chrome（免費）**](https://chromewebstore.google.com/detail/ai-%E6%8F%90%E7%A4%BA%E8%A9%9E%2B/dpdaigiggolhaicbejodcglmmifenlaf) · [English](#english) · [隱私權政策](#privacy-policy)

![按 Alt+P 搜尋「財報」，填入聯發科 2454，按 Enter 插入](screenshot/zh-tw-demo.gif)

## 繁體中文

### 它解決什麼問題

好用的提示詞通常很長。每次分析一檔股票、整理一場會議，你都要找出上次那段文字、複製、貼上，再逐一改掉裡面的名字，還可能漏改一處。

用 AI 提示詞+，會變的地方設成欄位，其他內容固定不動：

1. 在 AI 對話頁按 `Alt+P`（Mac 為 `Ctrl+Shift+P`）
2. 輸入「財報」，按 `Enter`
3. 填入「聯發科 2454」，按 `Enter`

完整提示詞就會放進輸入框，由你檢查後再送出。全程不用碰滑鼠，下次還會帶入你上次填的內容。

**適合你：** 每週會重複做類似的分析、寫作或整理，或同時使用好幾個 AI。
**可能不需要：** 你只是偶爾問 AI 幾個問題，或只用一個平台而且它內建的功能已經夠用。

### 安裝後就能用的 10 個範例

| 投資研究 | 閱讀學習 | 工作效率 |
| --- | --- | --- |
| 財報重點拆解 | 長文抓重點 | 會議記錄變待辦 |
| 個股多空對照 | 用白話教我 | 難回的訊息幫我回 |
| 新聞影響判讀 | | 幫我的計畫挑毛病 |
| | | 翻譯成自然的語氣 |
| | | Excel 公式產生器 |

每個欄位都有預設值，不填也能直接插入。投資類範例會要求 AI 附上出處、不給買賣建議；AI 仍可能出錯，重要數字請自行查證。

### 做一個自己的提示詞

把會變的地方用中括號包起來，直線後面是預設值：

```text
請比較 [公司A|台積電] 和 [公司B|聯電] 最近一季的毛利率，並說明差異原因。
```

![填寫欄位時，下方即時顯示完整提示詞](screenshot/zh-tw-04-variable-colors.png)

### 其他功能

- 搜尋、分類、置頂、排序、建立副本
- 欄位可貼上多行內容（`Shift+Enter` 換行），並即時預覽完整提示詞
- 插入時保留你已經打好的草稿與附件，不會自動送出
- 匯入與匯出 JSON 備份
- 繁體中文與英文介面

### 你的資料留在自己的電腦

提示詞只存在瀏覽器本機，沒有帳號、沒有後端、沒有追蹤。一般權限只要求 `storage`，網站權限僅限上述四個平台。詳見[隱私權政策](#privacy-policy)，程式碼也全部公開在這裡。

### 需要更多提示詞？

[下載完整提示詞庫](https://github.com/GsirGinRay/ai-prompts-plus/releases/download/prompt-library/ai-prompts-plus-full.json)，再到擴充功能按「匯入提示詞」。內容涵蓋投資、工作、學習與創作，目前為中文版。重複匯入只會更新官方提示詞，不會動到你自己建立的內容。

也可以加入 [AI 投資學院+ 免費社群](https://link.brain168.com/ai-invest)，交流用法。

### 問題與建議

歡迎到 [Issues](https://github.com/GsirGinRay/ai-prompts-plus/issues) 回報。如果它替你省下時間，請給一顆 ⭐，讓更多人找得到它。

## English

**Run the same analysis next time by changing one word.**
Open your own prompts right beside the composer in ChatGPT, Claude, Gemini, and Grok.

[**Add to Chrome (free)**](https://chromewebstore.google.com/detail/ai-%E6%8F%90%E7%A4%BA%E8%A9%9E%2B/dpdaigiggolhaicbejodcglmmifenlaf)

![Press Alt+P, search for "earn", type Apple, and press Enter to insert](screenshot/en-demo.gif)

### The problem it solves

Good prompts are long. Reusing one means finding it, copying it, and changing every name inside it, usually missing one.

AI Prompts+ turns the parts that change into fields and leaves the rest alone:

1. Press `Alt+P` (`Ctrl+Shift+P` on Mac) on any supported AI site
2. Type "earnings" and press `Enter`
3. Type "Apple" and press `Enter`

The full prompt lands in the composer for you to review and send. You never touch the mouse, and your last values are filled in next time.

**A good fit if** you repeat similar research, writing, or summaries every week, or switch between several AI tools.
**You may not need it if** you only ask the occasional question, or one platform's built-in features already cover you.

### Make your own

Put square brackets around whatever changes. Text after the bar is the default:

```text
Compare the latest gross margin of [company A|Apple] and [company B|Microsoft], and explain the difference.
```

![Fields with a live preview of the full prompt](screenshot/en-04-variable-colors.png)

### Also included

- 10 starter prompts that work without filling anything in
- Search, categories, pinning, sorting, and duplicates
- Multi-line fields (`Shift+Enter`) with a live preview of the full prompt
- Your draft and attachments stay in place, and nothing is ever sent for you
- JSON import and export
- English and Traditional Chinese interface

Prompts stay in your browser: no account, no backend, no tracking. See the [Privacy Policy](#privacy-policy). The larger downloadable prompt library is currently in Chinese only.

If it saves you time, a ⭐ helps others find it. Bugs and ideas are welcome in [Issues](https://github.com/GsirGinRay/ai-prompts-plus/issues).

## 開發 / Development

No build step. Clone the repository, open `chrome://extensions/`, enable Developer mode, choose “Load unpacked,” and select `GPTprompt/`.

```bash
node --test tests/*.test.js
```

## Privacy Policy

Last updated: October 13, 2026 / 最後更新：2026 年 10 月 13 日

### 繁體中文

AI 提示詞+ 的單一用途，是讓使用者在 ChatGPT、Claude、Google Gemini 與 Grok 建立、管理及插入提示詞模板，供使用者檢查後手動送出。

- **本機資料**：提示詞名稱、分類、內容、變數與預設值、介面設定、建立與更新時間、置頂狀態、使用次數及最近使用時間，以及每則提示詞上次填寫的變數值（用於下次自動帶入，刪除該提示詞時一併清除），皆保存在使用者裝置的 chrome.storage.local，不會透過 Chrome 同步或上傳。開發者沒有接收這些資料的後端。
- **AI 平台**：只有使用者明確點擊「插入提示詞」時，所選模板與填入的變數內容才會寫入目前 AI 平台的輸入框。擴充功能不會自動按下送出鍵；是否送出由使用者決定。擴充功能不讀取或上傳既有對話與附件，也不會把提示詞或目前對話網址傳給開發者。
- **權限**：storage 用於保存本機提示詞與設定；ChatGPT、Claude、Gemini、Grok 的網站權限僅用於顯示提示詞介面及執行使用者要求的插入操作。擴充功能不要求瀏覽紀錄、分頁或身分驗證等非必要權限，也不執行遠端程式碼。
- **第三方與 Limited Use**：擴充功能沒有分析、遙測、廣告 SDK、後端 API 或資料經紀服務。資料只用於提供或改善上述單一功能，不出售或移轉給廣告平台、資料經紀商或資訊轉售者，也不用於個人化廣告、信用評估或貸款。開發者或其他人員不會閱讀使用者的提示詞或對話。
- **使用者控制**：使用者可隨時編輯、刪除、匯入或匯出提示詞。移除擴充功能時，Chrome 會依其機制移除本機資料；建議移除前先匯出需要保留的內容。

問題可透過 [GitHub Issues](https://github.com/GsirGinRay/ai-prompts-plus/issues) 聯絡。

### English

AI Prompts+ has one purpose: helping users create, manage, and insert prompt templates on ChatGPT, Claude, Google Gemini, and Grok for review before manual sending.

- **Local data**: Prompt names, categories, content, variables and defaults, interface preferences, timestamps, pin state, local usage counts, last-used times, and the last values entered for each prompt's variables (used to prefill them next time and cleared when that prompt is deleted) are stored on the user's device with chrome.storage.local and are not synced or uploaded. The developer operates no backend that receives this data.
- **AI platforms**: Only when the user explicitly selects “Insert Prompt” does the chosen template and supplied variable content enter the active AI site's composer. The extension never presses the send button automatically; the user decides whether to send it. The extension does not read or upload existing conversations or attachments and does not send prompts or the current conversation URL to the developer.
- **Permissions**: storage saves local prompts and settings. Host access to ChatGPT, Claude, Gemini, and Grok is used only to display the prompt interface and perform user-requested insertion. The extension does not request browsing history, tabs, identity, or other unnecessary permissions and executes no remote code.
- **Third parties and Limited Use**: There is no analytics, telemetry, advertising SDK, backend API, or data broker. Information is used only to provide or improve the disclosed single purpose; it is not sold or transferred to advertising platforms, data brokers, or information resellers; it is not used for personalized advertising, creditworthiness, or lending; and humans are not allowed to read users' prompts or conversations.
- **User control**: Users can edit, delete, import, or export prompts at any time. Chrome removes extension-local data according to its uninstall behavior; export anything that should be retained before uninstalling.

Questions may be submitted through [GitHub Issues](https://github.com/GsirGinRay/ai-prompts-plus/issues).

## Changelog / 更新日誌

See [CHANGELOG.md](CHANGELOG.md).

## License / 授權

[MIT License](LICENSE)
