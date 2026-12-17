// To add a theme: create themes/<name>.css scoped to [data-theme="<name>"],
// import it in main.js and list it here. The picker appears with 2+ themes.
export const themes = { sky: 'Sky', paper: 'Paper' }

export function initThemes(onChange) {
  const select = document.getElementById('theme')
  let saved
  try { saved = localStorage.getItem('theme') } catch {}
  const current = themes[saved] ? saved : Object.keys(themes)[0]
  document.documentElement.dataset.theme = current
  select.innerHTML = Object.entries(themes).map(([id, n]) => `<option value="${id}">${n}</option>`).join('')
  select.value = current
  select.hidden = Object.keys(themes).length < 2
  select.onchange = () => {
    document.documentElement.dataset.theme = select.value
    try { localStorage.setItem('theme', select.value) } catch {}
    onChange()
  }
}
