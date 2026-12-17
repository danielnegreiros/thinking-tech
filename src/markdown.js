import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js/lib/common'
import dockerfile from 'highlight.js/lib/languages/dockerfile'
hljs.registerLanguage('dockerfile', dockerfile)

const md = new MarkdownIt({ linkify: true, typographer: true })
const esc = md.utils.escapeHtml

md.renderer.rules.fence = (tokens, i) => {
  const code = tokens[i].content
  const lang = tokens[i].info.trim().split(/\s+/)[0]
  if (lang === 'mermaid') return `<div class="diagram" data-src="${esc(code)}">${esc(code)}</div>`
  const html = hljs.getLanguage(lang) ? hljs.highlight(code, { language: lang }).value : esc(code)
  return `<figure class="code"><figcaption><span>${esc(lang || 'text')}</span><button type="button">Copy</button></figcaption><pre><code class="hljs">${html}</code></pre></figure>`
}
md.renderer.rules.table_open = () => '<div class="scroll"><table>'
md.renderer.rules.table_close = () => '</table></div>'
md.renderer.rules.link_open = (tokens, idx, options, env, slf) => {
  const token = tokens[idx]
  const href = token.attrGet('href') ?? ''
  if (/^https?:\/\//.test(href)) {
    token.attrSet('target', '_blank')
    token.attrSet('rel', 'noopener noreferrer')
  }
  return slf.renderToken(tokens, idx, options)
}

export const render = text => md.render(text)

// Mermaid is large, so it loads only on pages that have a diagram.
let run = 0
export async function drawDiagrams(root) {
  const nodes = root.querySelectorAll('.diagram')
  if (!nodes.length) return
  const { default: mermaid } = await import('mermaid')
  const css = getComputedStyle(document.documentElement)
  const v = n => css.getPropertyValue(n).trim()
  mermaid.initialize({ startOnLoad: false, theme: 'base', themeVariables: {
    primaryColor: v('--surface'), primaryTextColor: v('--text'), primaryBorderColor: v('--accent'),
    lineColor: v('--muted'), background: v('--bg') } })
  for (const node of nodes) {
    try {
      node.innerHTML = (await mermaid.render(`m${run++}`, node.dataset.src)).svg
    } catch (e) {
      node.textContent = `Diagram error: ${e.message}`
    }
  }
}
