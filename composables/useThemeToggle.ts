import { useTheme } from 'vuetify'

export function useThemeToggle() {
  const theme = useTheme()

  const toggleTheme = () => {
    const isDark = theme.global.current.value.dark
    theme.global.name.value = isDark ? 'light' : 'dark'
  }

  return { toggleTheme }
}
