// Articles without a `cover` get a tile pattern derived from their slug,
// so each one looks different, stays stable and follows the theme colors.
export function tileCover(slug) {
  let h = 2166136261
  for (const c of slug) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
  const next = n => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return (h >>> 16) % n }
  const fills = ['--accent', '--pop', '--sun', '--text', '--surface']
  const shapes = ['M0 0H100A100 100 0 0 1 0 100Z', 'M0 50a50 50 0 0 1 100 0Z', 'M0 0L100 100H0Z',
    'M50 10a40 40 0 1 0 .1 0Z']
  let out = ''
  for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) {
    const bg = next(5), fg = (bg + 1 + next(4)) % 5
    out += `<g transform="translate(${x * 100} ${y * 100})"><rect width="100" height="100" style="fill:var(${fills[bg]})"/><path d="${shapes[next(4)]}" transform="rotate(${next(4) * 90} 50 50)" style="fill:var(${fills[fg]})"/></g>`
  }
  return `<svg viewBox="0 0 500 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${out}</svg>`
}
