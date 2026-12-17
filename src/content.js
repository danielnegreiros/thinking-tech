import { parse } from 'yaml'
const files = import.meta.glob('../content/**/*.md', { query: '?raw', import: 'default', eager: true })

function read(path, raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  const meta = m ? parse(m[1]) ?? {} : {}
  const slug = path.split('/').pop().replace(/\.md$/, '')
  return { ...meta, slug, title: meta.title ?? slug, date: String(meta.date ?? ''), body: m ? raw.slice(m[0].length) : raw }
}
const all = Object.entries(files).map(([p, raw]) => ({ path: p, ...read(p, raw) }))

export const profile = all.find(f => f.path.endsWith('/profile.md'))
export const articles = all
  .filter(f => f.path.includes('/articles/') && (import.meta.env.DEV || !f.draft))
  .sort((a, b) => b.date.localeCompare(a.date))
