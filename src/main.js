import './themes/paper.css'
import './themes/sky.css'
import './themes/dark.css'
import './style.css'
import { profile, articles } from './content.js'
import { render, drawDiagrams } from './markdown.js'
import { tileCover } from './cover.js'
import { initThemes } from './themes/index.js'
import Fuse from 'fuse.js'

const app = document.getElementById('app')
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const assetUrl = path => {
  if (!path || /^(?:https?:|data:|\/\/)/.test(path)) return path
  return `${import.meta.env.BASE_URL}${path.replace(/^\.\/?/, '').replace(/^\//, '')}`
}
const fmt = d => d ? new Date(d).toLocaleDateString('en', { dateStyle: 'medium', timeZone: 'UTC' }) : ''
document.getElementById('brand').innerHTML = `<img src="${assetUrl('images/thinking-tech-logo.svg')}" alt="" aria-hidden="true"><span>${esc(profile.site ?? profile.title)}</span>`

const href = a => `#/articles/${encodeURIComponent(a.slug)}`
const minutes = a => Math.max(1, Math.round(a.body.split(/\s+/).length / 220))
const tags = a => a.tags?.length
  ? `<p class="tags" aria-label="Tags">${a.tags.map(tag => `<span>${esc(tag)}</span>`).join('')}</p>`
  : ''
const cover = a => `<div class="cover">${a.cover ? `<img src="${esc(assetUrl(a.cover))}" alt="" loading="lazy">` : tileCover(a.slug)}</div>`
const card = a => `<li><a class="card" href="${href(a)}">${cover(a)}<div>
  ${a.category ? `<p class="card-kicker">${esc(a.category)}</p>` : ''}
  <h2>${esc(a.title)}</h2><p class="card-summary">${esc(a.summary ?? '')}</p>
  ${tags(a)}
  <p class="meta"><time>${fmt(a.date)}</time><span>${minutes(a)} min read</span></p></div></a></li>`
const cards = list => `<ul class="cards">${list.map(card).join('')}</ul>`

const links = () => Object.entries(profile.links ?? {}).map(([n, u]) => `<a href="${esc(u)}">${esc(n)}</a>`).join('')
const avatar = () => profile.avatar ? `<img class="avatar" src="${esc(assetUrl(profile.avatar))}" alt="${esc(profile.title ?? '')}">` : ''
const categories = [...new Set(articles.map(a => a.category).filter(Boolean))].sort()
const catHref = c => `#/category/${encodeURIComponent(c)}`
document.getElementById('cats').innerHTML = categories.map(c => `<a href="${catHref(c)}">${esc(c)}</a>`).join('')
document.getElementById('foot').innerHTML = links()

function homePage() {
  return `<div class="home"><section class="latest"><header class="section-heading"><p>Selected writing</p><h1>Latest articles</h1></header>${cards(articles)}</section>
    <aside class="profile-card">${avatar()}<p class="aside-label">About the author</p><h2>Welcome</h2><p>${esc(profile.tagline ?? '')}</p>
    <p><a class="text-link" href="#/about">More about me <span aria-hidden="true">→</span></a></p><p class="links">${links()}</p></aside></div>`
}
function profilePage() {
  return `<header class="title profile-title">${avatar()}<p class="eyebrow">About</p><h1>${esc(profile.title)}</h1><p class="links">${links()}</p></header>
    <div class="prose">${render(profile.body)}</div>`
}
function listPage() {
  return `<header class="section-heading page-heading"><p>Browse the archive</p><h1>Articles</h1></header>${articles.length ? cards(articles) : '<p>No articles published yet.</p>'}`
}
function articlePage(a) {
  return `<article class="article"><header class="title article-heading"><p class="eyebrow">${esc(a.category ?? 'Essay')}</p><h1>${esc(a.title)}</h1>
    ${tags(a)}
    <p class="meta"><time>${fmt(a.date)}</time><span>${minutes(a)} min read</span></p></header>
    ${cover(a)}<div class="prose">${render(a.body)}</div>
    <p class="back-link"><a href="#/articles"><span aria-hidden="true">←</span> Back to all articles</a></p></article>`
}
function route() {
  const [section, slug] = location.hash.replace(/^#\/?/, '').split('/')
  let title = profile.title, html
  if (!section) html = homePage()
  else if (section === 'about') { html = profilePage(); title = 'About' }
  else if (section === 'category') {
    title = decodeURIComponent(slug ?? '')
    html = `<h1>${esc(title)}</h1>${cards(articles.filter(a => a.category === title))}`
  }
  else if (section === 'articles' && !slug) { html = listPage(); title = 'Articles' }
  else {
    const a = section === 'articles' && articles.find(x => x.slug === decodeURIComponent(slug))
    html = a ? articlePage(a) : '<h1>Page not found</h1><p><a href="#/articles">See all articles</a></p>'
    if (a) title = a.title
  }
  app.innerHTML = html
  document.querySelectorAll('nav a').forEach(l =>
    l.toggleAttribute('data-active', decodeURIComponent(l.hash) === decodeURIComponent(location.hash || '#/')))
  document.title = title
  drawDiagrams(app)
  scrollTo(0, 0)
}
app.addEventListener('click', async e => {
  const button = e.target.closest('.code button')
  if (!button) return
  await navigator.clipboard.writeText(button.closest('.code').querySelector('code').textContent)
  button.textContent = 'Copied'
  setTimeout(() => (button.textContent = 'Copy'), 1500)
})
addEventListener('hashchange', route)
initThemes(route)
route()

const searchIndex = new Fuse(articles.map(article => ({
  article,
  title: article.title,
  summary: article.summary ?? '',
  category: article.category ?? '',
  tags: (article.tags ?? []).join(' '),
  body: article.body.replace(/[#*`>\-_\[\]()]/g, ' ').replace(/\s+/g, ' ').slice(0, 4000)
})), {
  includeScore: true,
  ignoreLocation: true,
  threshold: 0.38,
  minMatchCharLength: 2,
  keys: [
    { name: 'title', weight: 0.5 },
    { name: 'category', weight: 0.15 },
    { name: 'tags', weight: 0.15 },
    { name: 'summary', weight: 0.1 },
    { name: 'body', weight: 0.1 }
  ]
})

const searchDialog = document.getElementById('search-dialog')
const searchOpen = document.getElementById('search-open')
const searchInput = document.getElementById('search-input')
const searchResults = document.getElementById('search-results')

const searchResult = (item, term = '') => {
  const a = item.article ?? item
  const query = term.trim().toLowerCase()
  const plainBody = a.body.replace(/[#*`>\-_\[\]()]/g, ' ').replace(/\s+/g, ' ')
  let context = a.summary ?? plainBody.slice(0, 160)
  if (!a.summary && query) {
    const index = plainBody.toLowerCase().indexOf(query)
    if (index >= 0) context = plainBody.slice(Math.max(0, index - 55), index + 145)
  }
  return `<a class="search-result" href="${href(a)}">
    <span><span class="search-category">${esc(a.category ?? 'Article')}</span><strong>${esc(a.title)}</strong>
    <span class="search-context">${esc(context)}</span></span>
    <span aria-hidden="true">→</span>
  </a>`
}

const renderSearch = term => {
  const cleanTerm = term.trim()
  if (!cleanTerm) {
    searchResults.innerHTML = `<p class="search-label">Latest articles</p>${articles.slice(0, 5).map(a => searchResult({ article: a })).join('')}`
    return
  }
  const matches = searchIndex.search(cleanTerm).slice(0, 8)
  searchResults.innerHTML = matches.length
    ? `<p class="search-label">${matches.length} ${matches.length === 1 ? 'result' : 'results'}</p>${matches.map(match => searchResult(match.item, cleanTerm)).join('')}`
    : `<div class="search-empty"><strong>No close matches</strong><span>Try a broader topic or check the spelling.</span></div>`
}

const openSearch = () => {
  if (typeof searchDialog.showModal === 'function') searchDialog.showModal()
  else searchDialog.setAttribute('open', '')
  renderSearch('')
  requestAnimationFrame(() => searchInput.focus())
}

searchOpen.addEventListener('click', openSearch)
searchInput.addEventListener('input', () => renderSearch(searchInput.value))
searchDialog.addEventListener('click', event => {
  if (event.target === searchDialog) searchDialog.close()
})
searchResults.addEventListener('click', event => {
  if (event.target.closest('.search-result') && searchDialog.open) searchDialog.close()
})
addEventListener('keydown', event => {
  const shortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'
  if (shortcut || (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName))) {
    event.preventDefault()
    openSearch()
  }
  if (event.key === 'Escape' && searchDialog.open) searchDialog.close()
})
