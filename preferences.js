// Resolve before the stylesheet so the page does not flash the other theme.
(() => {
  const root = document.documentElement
  function stored(key, allowed, fallback) {
    try {
      const value = localStorage.getItem('duo-site-' + key)
      if (allowed.includes(value)) return value
    } catch { /* The website works without persistent storage. */ }
    return fallback
  }
  root.dataset.preference = stored('theme', ['light','dark'], 'system')
  root.dataset.locale = stored('language', ['en','zh','ja'], 'auto')
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  root.dataset.theme = root.dataset.preference === 'system' ? (systemDark ? 'dark' : 'light') : root.dataset.preference
})()
