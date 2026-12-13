import { readFileSync, writeFileSync } from 'node:fs'

const files = process.argv.slice(2)
for (const file of files) {
  let input = readFileSync(file, 'utf8')
  const marker = '## 完整結構化摘要'
  while (input.includes(marker)) {
    const at = input.indexOf(marker)
    const before = input.slice(0, at).trimEnd()
    const afterMarker = input.slice(at + marker.length)
    const nextDate = afterMarker.search(/\n## \d{4}-\d{2}-\d{2}\n/)
    const structured = nextDate >= 0 ? afterMarker.slice(0, nextDate) : afterMarker
    const tail = nextDate >= 0 ? afterMarker.slice(nextDate).trimStart() : ''
    const blocks = new Map()
    const re = /\n### (summary|news|topics|pendingTopics|stockAnalysis|qa)\n```json\n([\s\S]*?)\n```/g
    let match
    while ((match = re.exec(structured))) blocks.set(match[1], JSON.parse(match[2]))
    const line = (label, value) => `- **${label}：** ${value}`
    const valueLines = (label, value) => Array.isArray(value) ? [`- **${label}：**`, ...value.map(x => `  - ${x}`)] : [line(label, value)]
    const out = [before, '', '## 本集摘要', '', blocks.get('summary') ?? '']
    const news = blocks.get('news') ?? []
    if (news.length) {
      out.push('', '## 本集重點', '')
      news.forEach((x, i) => out.push(`### ${i + 1}. ${x.title}`, '', `<div class="guai-meta"><span class="guai-tag">${x.category}</span> ${x.sourceRef}</div>`, '', x.event, '', '> **主持人觀點**', '>', `> ${x.opinion}`, ''))
    }
    const topics = blocks.get('topics') ?? []
    if (topics.length) { out.push('## 題材觀察', ''); topics.forEach(x => out.push(`### ${x.topicId}`, '', line('情緒', x.sentiment), line('信念程度', x.conviction), line('觀察', x.note), '')) }
    const stocks = blocks.get('stockAnalysis') ?? []
    if (stocks.length) { out.push('## 個股分析', ''); stocks.forEach(x => out.push(`### ${(x.names ?? []).join('、')}（${(x.tickers ?? []).join('、')}）`, '', line('情緒', x.sentiment), line('信念程度', x.conviction), line('來源時間', x.sourceRef), line('風險', x.risk), line('分析', x.analysis), '')) }
    const qa = blocks.get('qa') ?? []
    if (qa.length) { out.push('## Q&A', ''); qa.forEach((x, i) => { out.push(`### ${i + 1}. ${x.question}`, '', ...valueLines('回答重點', x.answerPoints)); if (x.keyTakeaway) out.push(line('關鍵結論', x.keyTakeaway)); if (x.offTopic) out.push(line('備註', x.offTopic)); out.push('') }) }
    input = `${out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n${tail}`
  }
  writeFileSync(file, input.replace(/\n{3,}/g, '\n\n').trimEnd() + '\n')
}
