import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import vm from 'node:vm'

const bootstrap = readFileSync(new URL('../pubilc/theme-init.js', import.meta.url), 'utf8')
function launch({ saved = null, dark = false, blockedStorage = false } = {}) {
  const listeners = new Map()
  const mediaListeners = new Set()
  const document = { documentElement: { dataset: {}, style: {} } }
  let stored = saved
  const media = { matches: dark, addEventListener: (_, listener) => mediaListeners.add(listener) }
  const window = {
    matchMedia: () => media,
    localStorage: {
      getItem() { if (blockedStorage) throw Error('Storage blocked'); return stored },
      setItem(_, value) { if (blockedStorage) throw Error('Storage blocked'); stored = value },
    },
    addEventListener(type, listener) {
      if (!listeners.has(type)) listeners.set(type, new Set())
      listeners.get(type).add(listener)
    },
    dispatchEvent(event) { for (const listener of listeners.get(event.type) || []) listener(event) },
  }
  vm.runInNewContext(bootstrap, { window, document, Event })
  return {
    window, document,
    preference: () => window.ccnaTheme.getPreference(),
    theme: () => document.documentElement.dataset.theme,
    stored: () => stored,
    set: value => window.ccnaTheme.setPreference(value),
    system(value) { media.matches = value; for (const listener of mediaListeners) listener() },
    storage(key, newValue) { window.dispatchEvent({ type: 'storage', key, newValue }) },
  }
}

test('first launch uses the system theme before React mounts', () => {
  for (const dark of [false, true]) {
    const app = launch({ dark })
    assert.equal(app.preference(), 'system')
    assert.equal(app.theme(), dark ? 'dark' : 'light')
    assert.equal(app.document.documentElement.style.colorScheme, app.theme())
  }
})
test('explicit selection persists across fresh launches and ignores system changes', () => {
  for (const preference of ['light', 'dark', 'system']) {
    const app = launch({ dark: true })
    app.set(preference)
    const fresh = launch({ saved: app.stored(), dark: true })
    assert.equal(fresh.preference(), preference)
    fresh.system(false)
    assert.equal(fresh.theme(), preference === 'dark' ? 'dark' : 'light')
  }
})
test('System follows live changes and resumes after an explicit selection', () => {
  const app = launch()
  app.system(true)
  assert.equal(app.theme(), 'dark')
  app.set('light')
  app.system(true)
  assert.equal(app.theme(), 'light')
  app.set('system')
  assert.equal(app.theme(), 'dark')
})
test('storage restrictions and invalid saved values do not break theme switching', () => {
  const app = launch({ saved: 'invalid', dark: true, blockedStorage: true })
  assert.equal(app.preference(), 'system')
  app.set('light')
  assert.equal(app.theme(), 'light')
  app.set('invalid')
  assert.equal(app.preference(), 'light')
})
test('theme preferences synchronize across tabs, including cleared storage', () => {
  const app = launch()
  app.storage('unrelated-key', 'dark')
  assert.equal(app.preference(), 'system')
  app.storage('ccna-theme', 'dark')
  assert.equal(app.theme(), 'dark')
  app.storage(null, null)
  assert.equal(app.preference(), 'system')
  assert.equal(app.theme(), 'light')
})

const stylesheet = readFileSync(new URL('../pubilc/theme.css', import.meta.url), 'utf8')
const palettes = [...stylesheet.matchAll(/:root(?:\[data-theme='dark'\])?\s*\{([^}]+)\}/g)]
function luminance(hex) {
  const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return rgb.reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
}
function contrast(a, b) {
  const [low, high] = [luminance(a), luminance(b)].sort((a, b) => a - b)
  return (high + 0.05) / (low + 0.05)
}
for (const [index, match] of palettes.entries()) {
  const palette = Object.fromEntries([...match[1].matchAll(/--([\w-]+):\s*(#[\da-f]+)/g)].map(m => [m[1], m[2]]))
  const theme = index === 0 ? 'light' : 'dark'
  test(`${theme} text and status indicators have accessible contrast`, () => {
    const pairs = ['ink', 'ink-secondary', 'ink-muted'].flatMap(fg =>
      ['canvas', 'surface', 'surface-raised'].map(bg => [fg, bg]))
    for (const name of ['info', 'success', 'danger', 'secondary']) {
      pairs.push([name, `${name}-bg`])
      if (palette[`${name}-raised`]) pairs.push([name, `${name}-raised`])
    }
    for (const bg of ['action', 'action-hover', 'accent', 'accent-hover', 'success-action', 'success-action-hover', 'secondary-action', 'secondary-action-hover']) pairs.push(['on-action', bg])
    for (const [fg, bg] of pairs) assert.ok(contrast(palette[fg], palette[bg]) >= 4.5, `${theme}: ${fg} on ${bg}`)
    for (const name of ['info', 'success', 'danger']) {
      assert.ok(contrast(palette[`${name}-line`], palette[`${name}-bg`]) >= 3, `${theme}: ${name} border`)
    }
  })
}
