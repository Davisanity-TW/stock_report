import { readFileSync, writeFileSync } from 'node:fs'

const file = 'reports/guai/2026-W50.md'
let text = readFileSync(file, 'utf8')

const intro = /## 2026-12-09\n\n# EP721 \/ 12月9日\n\n[\s\S]*?\n\n## 本集摘要\n\n[\s\S]*?\n\n## 本集重點/
text = text.replace(intro, `## 2026-12-09\n\n<div class="guai-episode-header">EP 721 · 2026年12月9日</div>\n\n## 黃仁勳調查可能外溢到台灣 ODM，buy and sell、客戶是 Neocloud 的壓力最大；挑一兩季就開成績的，暫停在不受 AI 調查影響的題材\n\n他用「西西佛斯是快樂的」談周而復始，強調眼光一樣好的人差在資金控管，就算身處 AI 奇點也可能爆倉。盤面仍在震盪整理，題材少導致衛星與資安被喊出過高的數字，回檔恐殺人；他猜老 AI 復甦時現在強的會去休息。挑股要避開 FOMO 漲價推上去的，選一兩季內就能開出營收獲利的。黃仁勳事件一定會外溢到台灣，彭博追到中國的伺服器出自技嘉；若美方要求暫停出貨配合 DD，buy and sell 模式、客戶是 Neocloud 的 ODM 壓力最大，廣達等現金流好的反而可能脫穎而出。不確定性讓 long-only 買盤縮手，國安基金很扛。他手上 AI hardware 被套也不攤平，先停在衛星、資安與不受調查影響的民間消費題材，並在想 Michael Burry 空 non-AI 高價股這個配對。\n\n## 本集重點`)

text = text.replace(/### (\d+)\. ([^\n]+)\n\n- \*\*類別：\*\* ([^\n]+)\n- \*\*來源時間：\*\* ([^\n]+)\n- \*\*事件內容：\*\* ([\s\S]*?)\n- \*\*主持人觀點：\*\* ([\s\S]*?)(?=\n\n### |\n\n## )/g, (_, n, title, category, time, event, opinion) => `### ${n}. ${title}\n\n<div class="guai-meta"><span class="guai-tag">${category}</span> ${time}</div>\n\n${event}\n\n> **主持人觀點**\n>\n> ${opinion}`)

text = text.replace(/^## 本集重點\n\n/m, '')
writeFileSync(file, text.replace(/\n{3,}/g, '\n\n').trimEnd() + '\n')
