import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'feedback_clustering_theme'

function getInitialTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'dark' || stored === 'light') return stored
  } catch {
    // localStorage không khả dụng (private mode nghiêm ngặt) -> dùng theme mặc định
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/**
 * Quản lý theme sáng/tối, đồng bộ với class "dark" trên <html> (Tailwind darkMode: 'class')
 * và lưu lựa chọn của người dùng vào localStorage.
 */
export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // bỏ qua nếu không lưu được
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }, [])

  return { theme, toggleTheme }
}
