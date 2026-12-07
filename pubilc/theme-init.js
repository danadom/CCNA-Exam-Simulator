// Run before React and styles so the first paint uses the saved/system theme.
(function () {
  const storageKey = 'ccna-theme'
  const valid = value => ['light', 'dark', 'system'].includes(value)
  const system = window.matchMedia('(prefers-color-scheme: dark)')
  let preference = 'system'
  try {
    const saved = window.localStorage.getItem(storageKey)
    if (valid(saved)) preference = saved
  } catch { /* Themes also work when browser storage is unavailable. */ }

  function apply() {
    document.documentElement.dataset.theme = preference === 'system'
      ? (system.matches ? 'dark' : 'light')
      : preference
    document.documentElement.style.colorScheme = document.documentElement.dataset.theme
    window.dispatchEvent(new Event('ccna-theme-change'))
  }

  window.ccnaTheme = {
    getPreference: () => preference,
    setPreference(value) {
      if (!valid(value)) return
      preference = value
      try { window.localStorage.setItem(storageKey, value) } catch { /* Optional persistence. */ }
      apply()
    },
  }
  system.addEventListener('change', () => {
    if (preference === 'system') apply()
  })
  window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return
    preference = valid(event.newValue) ? event.newValue : 'system'
    apply()
  })
  apply()
})()
