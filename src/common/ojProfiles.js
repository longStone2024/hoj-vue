export const OJ_PROFILES_KEY = 'hoj:oj-profiles'
export const OJ_PROFILE_VERSION = 1

const LEGACY_SETTINGS = [
  ['hoj:difficulty-config:', 'difficultyConfig'],
  ['hoj:smart-hoj-style:', 'smartHojConfig'],
  ['hoj:editor-settings:', 'editorSettings']
]
const GLOBAL_LOCAL_STORAGE_KEYS = new Set([
  OJ_PROFILES_KEY, 'hoj:selectedOj', 'hoj:ojList', 'hoj:theme-preference', 'hoj:vue-frontend-version', 'Web_Language', 'token', 'userInfo'
])

function parseJson(raw, fallback) {
  if (!raw) return fallback
  try {
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : fallback
  } catch (error) {
    return fallback
  }
}

function readRoot() {
  const root = parseJson(localStorage.getItem(OJ_PROFILES_KEY), {})
  if (!root.profiles || typeof root.profiles !== 'object' || Array.isArray(root.profiles)) root.profiles = {}
  root.version = OJ_PROFILE_VERSION
  return root
}

function profileId(origin) {
  return origin || 'default'
}

function profileOriginFromSuffix(suffix) {
  try {
    const origin = decodeURIComponent(suffix)
    return origin === 'default' ? '' : origin
  } catch (error) {
    return suffix === 'default' ? '' : suffix
  }
}

function parseStoredUserInfo() {
  return parseJson(localStorage.getItem('userInfo'), {})
}

function writeRoot(root) {
  root.version = OJ_PROFILE_VERSION
  localStorage.setItem(OJ_PROFILES_KEY, JSON.stringify(root))
}

/** Move earlier per-feature keys and the active flat auth keys into the per-OJ JSON document. */
export function migrateLegacyOjData() {
  let root = readRoot()
  let changed = false
  const removeKeys = []
  const selectedOrigin = localStorage.getItem('hoj:selectedOj') || ''
  const migrationOrigin = selectedOrigin || ''
  const migrationId = profileId(migrationOrigin)

  Object.keys(localStorage).forEach((storageKey) => {
    if (GLOBAL_LOCAL_STORAGE_KEYS.has(storageKey) || storageKey.indexOf('hoj:judge-notifications:') === 0) return
    const legacy = LEGACY_SETTINGS.find(([prefix]) => storageKey.indexOf(prefix) === 0)
    if (legacy) {
      const [prefix, field] = legacy
      const origin = profileOriginFromSuffix(storageKey.slice(prefix.length))
      const id = profileId(origin)
      const profile = root.profiles[id] || {}
      if (!Object.prototype.hasOwnProperty.call(profile, field)) {
        profile[field] = parseJson(localStorage.getItem(storageKey), null)
        root.profiles[id] = profile
        changed = true
      }
      removeKeys.push(storageKey)
      return
    }

    // Preserve older OJ-scoped caches (languages, code drafts, contest UI state)
    // under the active instance as well, rather than losing them on a switch.
    const profile = root.profiles[migrationId] || {}
    if (!profile.localData || typeof profile.localData !== 'object') profile.localData = {}
    if (!Object.prototype.hasOwnProperty.call(profile.localData, storageKey)) {
      profile.localData[storageKey] = parseJson(localStorage.getItem(storageKey), localStorage.getItem(storageKey))
      root.profiles[migrationId] = profile
      changed = true
    }
    removeKeys.push(storageKey)
  })

  
  if (!root.legacyAuthMigrated) {
    if (selectedOrigin) {
      const id = profileId(selectedOrigin)
      const profile = root.profiles[id] || {}
      const token = localStorage.getItem('token')
      const userInfo = localStorage.getItem('userInfo')
      if (!Object.prototype.hasOwnProperty.call(profile, 'token') && token !== null) profile.token = token
      if (!Object.prototype.hasOwnProperty.call(profile, 'userInfo') && userInfo !== null) profile.userInfo = parseJson(userInfo, {})
      root.profiles[id] = profile
    }
    root.legacyAuthMigrated = true
    changed = true
  }

  if (changed) writeRoot(root)
  removeKeys.forEach(key => localStorage.removeItem(key))
  return root
}

export function getOjProfile(origin) {
  const root = migrateLegacyOjData()
  return root.profiles[profileId(origin)] || {}
}

export function getOjProfileField(origin, field, fallback) {
  const profile = getOjProfile(origin)
  return Object.prototype.hasOwnProperty.call(profile, field) ? profile[field] : fallback
}

export function setOjProfileField(origin, field, value) {
  const root = migrateLegacyOjData()
  const id = profileId(origin)
  const profile = root.profiles[id] || {}
  profile[field] = value
  root.profiles[id] = profile
  writeRoot(root)
  return value
}

export function updateOjProfile(origin, patch) {
  const root = migrateLegacyOjData()
  const id = profileId(origin)
  root.profiles[id] = { ...(root.profiles[id] || {}), ...(patch || {}) }
  writeRoot(root)
  return root.profiles[id]
}

export function saveActiveOjSession(origin) {
  if (!origin) return null
  const token = localStorage.getItem('token') || ''
  const userInfo = parseStoredUserInfo()
  return updateOjProfile(origin, { token, userInfo })
}

/** Restore the flat auth keys used by legacy API callers from the selected OJ profile. */
export function activateOjProfile(origin) {
  const root = migrateLegacyOjData()
  if (!origin) {
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    return {}
  }
  const profile = root.profiles[profileId(origin)] || {}
  if (profile.token) localStorage.setItem('token', profile.token)
  else localStorage.removeItem('token')
  if (Object.prototype.hasOwnProperty.call(profile, 'userInfo')) {
    localStorage.setItem('userInfo', JSON.stringify(profile.userInfo || {}))
  } else {
    localStorage.removeItem('userInfo')
  }
  return profile
}
