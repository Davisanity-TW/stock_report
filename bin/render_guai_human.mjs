#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'

const file = process.argv[2]
if (!file) throw new Error('Usage: node bin/render_guai_human.mjs reports/guai/YYYY-Www.md')

const input = readFileSync(file, 'utf8')
const marker = '## 完整結構化摘要'
const markerAt = input.indexOf(marker)
if (markerAt < 0) throw new Error(`Missing marker: ${marker}`)

const head = input.slice(0, markerAt).trimEnd()
const structured = input.slice(markerAt + marker.length)
const blocks = new Map()
const blockRe = /\n### (summary|news|topics|pendingTopics|stockAnalysis|qa)\n```json\n([\s\S]*?)\n```/g
let match
while ((match = blockRe.exec(structured))) blocks.set(match[1], JSON.parse(match[2]))

const line = (label, value) => `- **${label}：** ${value}`
const valueLines = (label, value) => {
  if (Array.isArray(value)) return [`- **${label}：**`, ...value.map(item => `  - ${item}`)]
  return [line(label, value)]
}

const out = [head, '', '## 本集摘要', '', blocks.get('summary') ?? '']
const news = blocks.get('news') ?? []
if (news.length) {
  out.push('', '## 本集重點', '')
  news.forEach((item, index) => {
    out.push(`### ${index + 1}. ${item.title}`, '')
    out.push(`<div class="guai-meta"><span class="guai-tag">${item.category}</span> ${item.sourceRef}</div>`, '', item.event, '', '> **主持人觀點**', '>', `> ${item.opinion}`, '')
  })
}

const topics = blocks.get('topics') ?? []
if (topics.length) {
  out.push('## 題材觀察', '')
  topics.forEach(item => {
    out.push(`### ${item.topicId}`, '', line('情緒', item.sentiment), line('信念程度', item.conviction), line('觀察', item.note), '')
  })
}

const stocks = blocks.get('stockAnalysis') ?? []
if (stocks.length) {
  out.push('## 個股分析', '')
  stocks.forEach(item => {
    const names = (item.names ?? []).join('、')
    const tickers = (item.tickers ?? []).join('、')
    out.push(`### ${names}（${tickers}）`, '', line('情緒', item.sentiment), line('信念程度', item.conviction), line('來源時間', item.sourceRef), line('風險', item.risk), line('分析', item.analysis), '')
  })
}

const qa = blocks.get('qa') ?? []
if (qa.length) {
  out.push('## Q&A', '')
  qa.forEach((item, index) => {
    out.push(`### ${index + 1}. ${item.question}`, '')
    out.push(...valueLines('回答重點', item.answerPoints))
    if (item.keyTakeaway) out.push(line('關鍵結論', item.keyTakeaway))
    if (item.offTopic) out.push(line('備註', item.offTopic))
    out.push('')
  })
}

writeFileSync(file, `${out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`, 'utf8')
