import { useSyncExternalStore } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'

const options = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
]
const subscribe = listener => {
  window.addEventListener('ccna-theme-change', listener)
  return () => window.removeEventListener('ccna-theme-change', listener)
}
const getPreference = () => window.ccnaTheme.getPreference()
const getServerPreference = () => 'system'

export default function AppHeader() {
  const preference = useSyncExternalStore(subscribe, getPreference, getServerPreference)

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex min-h-16 max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <span className="text-sm font-semibold tracking-wide text-ink">CCNA Exam Simulator</span>
        <div role="group" aria-label="Colour theme" className="inline-flex gap-1 rounded-xl border border-line bg-canvas p-1">
          {options.map(option => (
            <button
              key={option.value}
              type="button"
              aria-pressed={preference === option.value}
              onClick={() => window.ccnaTheme.setPreference(option.value)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium sm:text-sm ${preference === option.value
                ? 'bg-action text-on-action shadow-sm'
                : 'text-secondary hover:bg-hover hover:text-ink'}`}
            >
              <option.Icon size={15} aria-hidden="true" />
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
