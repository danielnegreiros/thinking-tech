import { parse } from 'yaml'
const files = import.meta.glob('../content/**/*.md', { query: '?raw', import: 'default', eager: true })

function read(path, raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  const meta = m ? parse(m[1]) ?? {} : {}
  const slug = path.split('/').pop().replace(/\.md$/, '')
  const tags = Array.isArray(meta.tags) ? meta.tags : meta.tags ? String(meta.tags).split(',').map(tag => tag.trim()).filter(Boolean) : []
  return { ...meta, tags, slug, title: meta.title ?? slug, date: String(meta.date ?? ''), body: m ? raw.slice(m[0].length) : raw }
}

const all = Object.entries(files).map(([p, raw]) => ({ path: p, ...read(p, raw) }))

function challengeArticle(folder, requirement, solution) {
  const solutionBody = solution.body.replace(/^#\s+[^\n]+\r?\n+/, '')
  const body = `${requirement.body}\n\n## Solution\n\n${solutionBody}`
    .replaceAll('../../articles/local_setup.md', '#/articles/local_setup')
    .replaceAll('../01-tls-cert-automation/README.md', '#/articles/01-tls-cert-automation')
    .replaceAll('../imgs/', '/images/challenges/')
    .replaceAll('/01-tls-cert-automation.01.png', '/01-tls-cert-automation.01.png')

  return {
    ...requirement,
    slug: folder,
    title: requirement.title ?? solution.title,
    path: `${folder}/requirements.md`,
    body
  }
}

const challengeFolders = [...new Set(all
  .filter(f => f.path.includes('/challenges/') && /\/(requirements|solution)\.md$/.test(f.path))
  .map(f => f.path.replace(/\/(requirements|solution)\.md$/, '')))]

export const challenges = challengeFolders.map(folder => {
  const requirement = all.find(f => f.path === `${folder}/requirements.md`)
  const solution = all.find(f => f.path === `${folder}/solution.md`)
  if (!requirement || !solution) return null
  const slug = folder.split('/').pop()
  return challengeArticle(slug, requirement, solution)
}).filter(Boolean)

export const profile = all.find(f => f.path.endsWith('/profile.md'))
export const articles = [...all
  .filter(f => f.path.includes('/articles/') && (import.meta.env.DEV || !f.draft)), ...challenges]
  .sort((a, b) => b.date.localeCompare(a.date))
