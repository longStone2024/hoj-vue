import { getOjProfileField, setOjProfileField } from '@/common/ojProfiles'

const localStorage = window.localStorage
const GLOBAL_KEYS = new Set(['hoj:selectedOj', 'hoj:ojList', 'hoj:oj-profiles', 'hoj:theme-preference', 'hoj:vue-frontend-version', 'Web_Language'])

function activeOrigin() {
  return localStorage.getItem('hoj:selectedOj') || ''
}

function parseValue(value) {
  if (value === null || value === undefined) return null
  try {
    return JSON.parse(value)
  } catch (error) {
    return value
  }
}

function writeLocalData(key, value, remove) {
  const origin = activeOrigin()
  const localData = getOjProfileField(origin, 'localData', {}) || {}
  if (remove) delete localData[key]
  else localData[key] = value
  setOjProfileField(origin, 'localData', localData)
}

export default {
  name: 'storage',

  /** Save an OJ-scoped value in its profile JSON. A few app-wide keys remain global. */
  set(key, value) {
    if (GLOBAL_KEYS.has(key)) {
      localStorage.setItem(key, JSON.stringify(value))
      return
    }
    if (key === 'token') {
      const token = value || ''
      if (token) localStorage.setItem(key, token)
      else localStorage.removeItem(key)
      setOjProfileField(activeOrigin(), 'token', token)
      return
    }
    if (key === 'userInfo') {
      const userInfo = value || {}
      localStorage.setItem(key, JSON.stringify(userInfo))
      setOjProfileField(activeOrigin(), 'userInfo', userInfo)
      return
    }
    writeLocalData(key, value, false)
  },

  /** Get an app-wide key or the value from the currently selected OJ profile. */
  get(key) {
    if (GLOBAL_KEYS.has(key)) return parseValue(localStorage.getItem(key))
    if (key === 'token') return getOjProfileField(activeOrigin(), 'token', localStorage.getItem(key)) || null
    if (key === 'userInfo') return getOjProfileField(activeOrigin(), 'userInfo', parseValue(localStorage.getItem(key)))
    const localData = getOjProfileField(activeOrigin(), 'localData', {}) || {}
    if (Object.prototype.hasOwnProperty.call(localData, key)) return localData[key]
    // One-time fallback for data written by previous app versions before profile migration.
    const legacy = localStorage.getItem(key)
    if (legacy === null) return null
    const value = parseValue(legacy)
    writeLocalData(key, value, false)
    localStorage.removeItem(key)
    return value
  },

  /** Remove an app-wide key or just the currently selected OJ's value. */
  remove(key) {
    if (GLOBAL_KEYS.has(key)) {
      localStorage.removeItem(key)
      return
    }
    if (key === 'token' || key === 'userInfo') {
      localStorage.removeItem(key)
      setOjProfileField(activeOrigin(), key, key === 'token' ? '' : {})
      return
    }
    writeLocalData(key, null, true)
    localStorage.removeItem(key)
  },

  /** Clear transient state while preserving OJ selection, language, theme preference, and profiles. */
  clear() {
    const whitelist = ['hoj:selectedOj', 'hoj:ojList', 'hoj:oj-profiles', 'hoj:theme-preference', 'hoj:vue-frontend-version', 'Web_Language']
    const preserved = whitelist
      .map(key => [key, localStorage.getItem(key)])
      .filter(([, value]) => value !== null)
    localStorage.clear()
    preserved.forEach(([key, value]) => localStorage.setItem(key, value))
  }
}
