// To add a theme: create themes/<name>.css scoped to [data-theme="<name>"],
// import it in main.js and list it here. The picker appears with 2+ themes.
export const themes = { dark: 'Dark', paper: 'Paper', sky: 'Sky' }

const systemTheme = () => window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'paper'

function applyTheme(id) {
  document.documentElement.dataset.theme = id
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.content = id === 'dark' ? '#10141c' : '#fcfdfe'
}

export function initThemes(onChange) {
  const select = document.getElementById('theme')
  let saved
  try { saved = localStorage.getItem('theme') } catch {}

  const current = themes[saved] ? saved : systemTheme()
  applyTheme(current)
  select.innerHTML = Object.entries(themes).map(([id, n]) => `<option value="${id}">${n}</option>`).join('')
  select.value = current
  select.hidden = Object.keys(themes).length < 2

  select.onchange = () => {
    applyTheme(select.value)
    try { localStorage.setItem('theme', select.value) } catch {}
    onChange()
  }

  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const followSystem = event => {
    let hasSaved
    try { hasSaved = Boolean(localStorage.getItem('theme')) } catch {}
    if (hasSaved) return
    const preferred = event.matches ? 'dark' : 'paper'
    applyTheme(preferred)
    select.value = preferred
    onChange()
  }

  if (typeof media.addEventListener === 'function') media.addEventListener('change', followSystem)
  else media.addListener(followSystem)
}
