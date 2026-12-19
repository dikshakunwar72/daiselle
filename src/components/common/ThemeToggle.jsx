import { useThemeStore } from '@/store/themeStore'

/** Sun ↔ moon switch. The choice is remembered between visits. */
export default function ThemeToggle({ className = '' }) {
  const theme = useThemeStore((s) => s.theme)
  const toggleTheme = useThemeStore((s) => s.toggleTheme)
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
      className={`relative grid size-11 place-items-center rounded-full border border-line bg-surface text-heading shadow-soft transition duration-300 ease-petal hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift ${className}`}
    >
      {/* sun */}
      <svg
        viewBox="0 0 24 24"
        className={`absolute size-5 transition-all duration-500 ease-petal ${isDark ? 'scale-50 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100'}`}
        aria-hidden="true"
      >
        <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none">
          <circle cx="12" cy="12" r="4" fill="var(--sunflower)" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M12 2.5v2.2" transform={`rotate(${a} 12 12)`} />
          ))}
        </g>
      </svg>
      {/* moon */}
      <svg
        viewBox="0 0 24 24"
        className={`absolute size-5 transition-all duration-500 ease-petal ${isDark ? 'scale-100 rotate-0 opacity-100' : 'scale-50 -rotate-90 opacity-0'}`}
        aria-hidden="true"
      >
        <path
          d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"
          fill="var(--lavender)"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M17 4.5l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z" fill="currentColor" />
      </svg>
    </button>
  )
}
