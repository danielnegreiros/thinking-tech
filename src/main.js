import './themes/paper.css'
import './themes/sky.css'
import './style.css'
import { profile, articles } from './content.js'
import { render, drawDiagrams } from './markdown.js'
import { tileCover } from './cover.js'
import { initThemes } from './themes/index.js'

const app = document.getElementById('app')
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
const fmt = d => d ? new Date(d).toLocaleDateString('en', { dateStyle: 'medium', timeZone: 'UTC' }) : ''
document.getElementById('brand').textContent = profile.site ?? profile.title

const href = a => `#/articles/${encodeURIComponent(a.slug)}`
const minutes = a => Math.max(1, Math.round(a.body.split(/\s+/).length / 220))
const cover = a => `<div class="cover">${a.cover ? `<img src="${esc(a.cover)}" alt="" loading="lazy">` : tileCover(a.slug)}</div>`
const card = a => `<li><a class="card" href="${href(a)}">${cover(a)}<div>
  <h2>${esc(a.title)}</h2><p>${esc(a.summary ?? '')}</p>
  <p class="meta"><time>${fmt(a.date)}</time><span>${minutes(a)} min read</span></p></div></a></li>`
const cards = list => `<ul class="cards">${list.map(card).join('')}</ul>`

const links = () => Object.entries(profile.links ?? {}).map(([n, u]) => `<a href="${esc(u)}">${esc(n)}</a>`).join('')
const avatar = () => profile.avatar ? `<img class="avatar" src="${esc(profile.avatar)}" alt="">` : ''
const categories = [...new Set(articles.map(a => a.category).filter(Boolean))].sort()
const catHref = c => `#/category/${encodeURIComponent(c)}`
document.getElementById('cats').innerHTML = categories.map(c => `<a href="${catHref(c)}">${esc(c)}</a>`).join('')
document.getElementById('foot').innerHTML = links()

function homePage() {
  return `<div class="home"><section><h1 class="section">Latest articles</h1>${cards(articles)}</section>
    <aside>${avatar()}<h2>Welcome</h2><p>${esc(profile.tagline ?? '')}</p>
    <p><a href="#/about">More about me</a></p><p class="links">${links()}</p></aside></div>`
}
function profilePage() {
  return `<header class="title">${avatar()}<h1>${esc(profile.title)}</h1><p class="links">${links()}</p></header>
    <div class="prose">${render(profile.body)}</div>`
}
function listPage() {
  return `<h1>Articles</h1>${articles.length ? cards(articles) : '<p>No articles published yet.</p>'}`
}
function articlePage(a) {
  return `<article><header class="title"><h1>${esc(a.title)}</h1>
    <p class="meta"><time>${fmt(a.date)}</time><span>${minutes(a)} min read</span></p></header>
    ${cover(a)}<div class="prose">${render(a.body)}</div>
    <p><a href="#/articles">Back to all articles</a></p></article>`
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
