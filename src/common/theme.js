import { getSelectedOj } from '@/common/oj'
import { getSmartHojConfig } from '@/common/smartHoj'

export const THEME_PREFERENCE_KEY = 'hoj:theme-preference'
export const LIGHT_THEME = 'light'
export const DARK_THEME = 'dark'

export function getThemePreference() {
  try {
    return localStorage.getItem(THEME_PREFERENCE_KEY) === DARK_THEME ? DARK_THEME : LIGHT_THEME
  } catch (error) {
    return LIGHT_THEME
  }
}

export function getEffectiveTheme(origin) {
  const activeOrigin = origin === undefined ? getSelectedOj() : origin
  if (activeOrigin && getSmartHojConfig(activeOrigin).enabled) return LIGHT_THEME
  return getThemePreference()
}

export function applyTheme(origin) {
  const activeOrigin = origin === undefined ? getSelectedOj() : origin
  const smartHojEnabled = Boolean(activeOrigin && getSmartHojConfig(activeOrigin).enabled)
  const theme = smartHojEnabled ? LIGHT_THEME : getThemePreference()
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('data-theme', theme)
  }
  if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
    window.dispatchEvent(new CustomEvent('hoj-theme-change', {
      detail: { theme, preference: getThemePreference(), smartHojEnabled }
    }))
  }
  return theme
}

export function setThemePreference(theme, origin) {
  const preference = theme === DARK_THEME ? DARK_THEME : LIGHT_THEME
  try {
    localStorage.setItem(THEME_PREFERENCE_KEY, preference)
  } catch (error) {
    // The current page can still use the requested theme if storage is unavailable.
  }
  applyTheme(origin)
  return preference
}
