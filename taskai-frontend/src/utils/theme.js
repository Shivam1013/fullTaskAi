// Central theme manager — used by all pages

export function getTheme() {
  return localStorage.getItem('taskai-theme') || 'dark'
}

export function setTheme(theme) {
  localStorage.setItem('taskai-theme', theme)
  document.documentElement.setAttribute('data-theme', theme)
}

export function toggleTheme() {
  const current = getTheme()
  const next = current === 'dark' ? 'light' : 'dark'
  setTheme(next)
  return next
}

export function applyStoredTheme() {
  const theme = getTheme()
  document.documentElement.setAttribute('data-theme', theme)
  return theme
}
