/**
 * Starter prompts, seeded at install time by background.js and reloadable from the popup.
 * Every variable has a usable default, so a new user can insert any of them right away.
 */
const DefaultPrompts = {
  'zh-TW': [
    {
      name: '財報重點拆解',
      pinned: true,
      category: '投資研究',
      content: `請拆解 [公司或代號|台積電 2330] 最新一季財報。

資料來源：[財報內容|使用我附上的檔案；如果沒有附件，請先告訴我需要哪些資料，不要直接分析]

規則：
- 數字只能取自上述資料，並標明出處（頁碼或段落）。資料沒有的就寫「資料未提供」，不要推估。
- 事實和你的推論分開寫。

請依序輸出：
1. 一句話結論：這季比上季好、差不多，還是變差？
2. 表格：營收、毛利率、營業利益率、EPS 的本期、上期、去年同期與變動幅度。
3. 變動最大的 3 個項目，以及公司自己的解釋。
4. 公司對下一季的說法，附原句。
5. 我接下來最該追問的 3 個問題。`
    },
    {
      name: '個股多空對照',
      category: '投資研究',
      content: `我正在研究 [公司或代號|台積電 2330]，目前的想法是：[我的看法|還沒有看法]。

請不要附和我，也不要給買賣建議。幫我把正反兩面看清楚：
1. 看多的 3 個最強理由，每個附上可以驗證的數據或事件。
2. 看空的 3 個最強理由，同樣附上可驗證的依據。
3. 雙方真正的分歧點是哪一個假設？
4. 接下來 [觀察期間|3 個月] 內，出現什麼訊號代表看多錯了？什麼訊號代表看空錯了？

引用數據請註明日期與來源；無法確認的請標示「待查證」。`
    },
    {
      name: '新聞影響判讀',
      category: '投資研究',
      content: `請幫我判讀這則新聞：

[新聞內容或網址|使用我接下來貼上的新聞；如果還沒貼，請先向我要]

1. 用兩句話說明發生了什麼事，去掉形容詞。
2. 哪些是已發生的事實？哪些是預測、傳聞或公司說法？
3. 直接受影響的產業與公司是誰？影響的是營收、成本，還是只有市場情緒？
4. 這件事是新消息，還是市場早就知道？說明你的判斷依據。
5. 要確認真假，我該去查哪一份原始資料？`
    },
    {
      name: '長文抓重點',
      category: '閱讀學習',
      content: `請幫我讀完以下內容，讓我用 1 分鐘決定要不要看原文。

[內容|使用我附上的檔案或接下來貼上的文字；如果還沒提供，請先向我要]

1. 作者最想說的一件事（一句話）。
2. 支持這件事的 3 個關鍵論點，附原文位置。
3. 最值得記住的數字或例子。
4. 作者沒講清楚或證據不足的地方。
5. 建議我看全文、只看哪一段，還是不用看？說明理由。`
    },
    {
      name: '用白話教我',
      category: '閱讀學習',
      content: `請教會我 [主題|殖利率倒掛]。我的程度是 [程度|完全沒學過]。

1. 先用一句國中生聽得懂的話說明。
2. 舉一個生活中的例子，再舉一個真實例子。
3. 說明最多人誤會的地方，以及為什麼會誤會。
4. 出 3 題小測驗，一次只問一題，等我回答後再告訴我對錯與原因。`
    },
    {
      name: '會議記錄變待辦',
      category: '工作效率',
      content: `請把以下會議內容整理成可以直接發給同事的記錄。

[會議記錄或逐字稿|使用我附上的檔案或接下來貼上的文字；如果還沒提供，請先向我要]

輸出格式：
1. 結論：這場會議決定了什麼（最多 3 點）。
2. 待辦表格：事項、負責人、期限。沒有提到的欄位寫「未定」，不要自己猜。
3. 還沒有結論、需要再討論的事。
4. 如果有前後矛盾或聽不清楚的地方，列出來讓我確認。`
    },
    {
      name: '難回的訊息幫我回',
      category: '工作效率',
      content: `請幫我回覆這則訊息：

[對方的訊息|使用我接下來貼上的訊息；如果還沒貼，請先向我要]

我想達成的結果：[目的|婉拒，但保留之後合作的機會]
對方是：[對象|合作廠商]

請給我 2 個版本：一個溫和、一個直接。
- 每版不超過 120 字，像真人說話，不要客套的開場白。
- 不要替我承諾任何我沒說過的事。
- 最後提醒我，這樣回最可能引起什麼誤會。`
    },
    {
      name: '幫我的計畫挑毛病',
      category: '工作效率',
      content: `這是我的計畫：

[計畫內容|使用我接下來描述的計畫；如果還沒提供，請先向我要]

請假設半年後這個計畫失敗了，倒推原因：
1. 最可能的 3 個失敗原因，依可能性排序。
2. 每個原因最早會出現什麼警訊？
3. 現在花最少力氣就能降低風險的做法是什麼？
4. 我有哪個假設還沒驗證，卻當成事實？
5. 如果只能先做一件事，應該做什麼？

請直接說問題，不用先稱讚。`
    },
    {
      name: '翻譯成自然的語氣',
      category: '工作效率',
      content: `請把以下文字翻譯成 [目標語言|英文]，用在 [使用情境|工作 Email]。

[原文|使用我接下來貼上的文字；如果還沒貼，請先向我要]

- 翻成當地人真的會說的話，不要逐字翻。
- 人名、數字、專有名詞保持正確。
- 先給完整譯文，再列出最多 3 個你刻意調整的地方與原因。`
    },
    {
      name: 'Excel 公式產生器',
      category: '工作效率',
      content: `請幫我寫 [工具|Excel] 公式。

我想做到：[需求|A 欄是日期、B 欄是金額，算出每個月的總和]

1. 先給可以直接貼上的公式，說明要貼在哪一格。
2. 用一句話解釋它怎麼運作。
3. 提醒我遇到空白、文字或錯誤值時會怎樣。
4. 如果需求有兩種理解方式，先問我，不要猜。`
    }
  ],

  'en': [
    {
      name: 'Earnings Report Breakdown',
      pinned: true,
      category: 'Investing',
      content: `Break down the latest quarterly earnings of [company or ticker|NVIDIA (NVDA)].

Source: [report text|use the file I attached; if there is none, tell me what you need before analyzing anything]

Rules:
- Use only numbers found in the source and cite the page or section. If something is missing, write "not provided" instead of estimating.
- Keep facts and your own inferences separate.

Give me:
1. A one-sentence verdict: better, flat, or worse than last quarter?
2. A table of revenue, gross margin, operating margin, and EPS: this quarter, last quarter, a year ago, and the change.
3. The 3 biggest changes and how management explains them.
4. Management's guidance, quoted.
5. The 3 questions I should ask next.`
    },
    {
      name: 'Bull vs. Bear Case',
      category: 'Investing',
      content: `I am researching [company or ticker|NVIDIA (NVDA)]. My current view: [my view|no view yet].

Do not agree with me by default, and do not give buy or sell advice. Show me both sides:
1. The 3 strongest bull arguments, each with verifiable data or events.
2. The 3 strongest bear arguments, held to the same standard.
3. The single assumption the two sides really disagree on.
4. Over the next [time frame|3 months], what would prove the bulls wrong? What would prove the bears wrong?

Give dates and sources for all data, and mark anything unconfirmed as "to verify".`
    },
    {
      name: 'News Impact Check',
      category: 'Investing',
      content: `Help me make sense of this news:

[news text or link|use the article I paste next; if I have not pasted one, ask me for it]

1. Say what happened in two sentences, without adjectives.
2. What is confirmed fact, and what is a forecast, rumor, or company claim?
3. Which industries and companies are directly affected? Is it revenue, cost, or only sentiment?
4. Is this new, or did the market already know? Explain your reasoning.
5. Which primary source should I check to verify it?`
    },
    {
      name: 'Is This Worth Reading?',
      category: 'Learning',
      content: `Read the following so I can decide in one minute whether to read the original.

[content|use the file I attached or the text I paste next; if there is none, ask me for it]

1. The one thing the author most wants to say, in one sentence.
2. The 3 key supporting points, with their location in the text.
3. The number or example most worth remembering.
4. Where the author is vague or short on evidence.
5. Should I read all of it, one section, or none of it? Say why.`
    },
    {
      name: 'Teach Me in Plain English',
      category: 'Learning',
      content: `Teach me [topic|the inverted yield curve]. My level: [level|complete beginner].

1. Start with one sentence a 12-year-old would understand.
2. Give one everyday example, then one real-world example.
3. Explain what most people get wrong about it, and why.
4. Quiz me with 3 questions, one at a time. Wait for my answer before telling me whether I was right.`
    },
    {
      name: 'Meeting Notes to Action Items',
      category: 'Work',
      content: `Turn this meeting into notes I can send to the team as is.

[notes or transcript|use the file I attached or the text I paste next; if there is none, ask me for it]

Format:
1. Decisions made (3 at most).
2. Action table: task, owner, deadline. Write "TBD" for anything not mentioned; do not guess.
3. Open questions that still need discussion.
4. Anything contradictory or unclear that I should confirm.`
    },
    {
      name: 'Reply to a Tricky Message',
      category: 'Work',
      content: `Help me reply to this message:

[their message|use the message I paste next; if I have not pasted one, ask me for it]

What I want to achieve: [goal|decline, but keep the door open]
Who they are: [recipient|a vendor]

Give me 2 versions: one gentle, one direct.
- Under 100 words each. Sound like a person and skip the filler opening.
- Do not promise anything I have not said.
- End by telling me how this reply is most likely to be misread.`
    },
    {
      name: 'Poke Holes in My Plan',
      category: 'Work',
      content: `Here is my plan:

[plan|use the plan I describe next; if I have not described one, ask me for it]

Assume it is six months from now and the plan failed. Work backwards:
1. The 3 most likely causes, ranked by likelihood.
2. The earliest warning sign of each.
3. The cheapest thing I can do now to reduce each risk.
4. Which assumption am I treating as fact without having tested it?
5. If I can do only one thing first, what should it be?

Go straight to the problems; skip the praise.`
    },
    {
      name: 'Natural Translation',
      category: 'Work',
      content: `Translate the following into [target language|Spanish] for [context|a work email].

[original text|use the text I paste next; if I have not pasted any, ask me for it]

- Write what a native speaker would actually say, not a word-for-word version.
- Keep names, numbers, and technical terms accurate.
- Give the full translation first, then up to 3 things you deliberately changed and why.`
    },
    {
      name: 'Spreadsheet Formula Builder',
      category: 'Work',
      content: `Write a formula for [tool|Excel].

What I need: [goal|column A has dates, column B has amounts; total the amounts by month]

1. Give me the formula ready to paste, and say which cell it goes in.
2. Explain how it works in one sentence.
3. Tell me what happens with blanks, text, or error values.
4. If my request can be read two ways, ask me instead of guessing.`
    }
  ],

  /** Any Chinese locale gets the Traditional Chinese set; everything else gets English. */
  getDefaultPrompts(lang) {
    return String(lang || '').startsWith('zh') ? this['zh-TW'] : this['en'];
  }
};
