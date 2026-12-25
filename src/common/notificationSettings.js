import { getOjProfileField, setOjProfileField } from '@/common/ojProfiles'

export const OJ_NOTIFICATION_SETTINGS_EVENT = 'hoj-notification-settings-changed'
export const JUDGE_NOTIFICATION_QUEUE_PREFIX = 'hoj:judge-notifications:'
const JUDGE_NOTIFICATION_SENT_SUFFIX = ':sent'
const JUDGE_NOTIFICATION_LOCK_SUFFIX = ':lock'

export const DEFAULT_NOTIFICATION_SETTINGS = {
  judgeResult: false,
  growthNotification: true,
  hideUnreadMessages: false,
  unreadFrequencySeconds: 120,
  systemNotifications: false,
  keepActive: false
}

export function normalizeNotificationSettings(input) {
  const source = input && typeof input === 'object' ? input : {}
  const frequency = Number(source.unreadFrequencySeconds)
  return {
    judgeResult: source.judgeResult === true,
    growthNotification: source.growthNotification !== false,
    hideUnreadMessages: source.hideUnreadMessages === true,
    unreadFrequencySeconds: Number.isFinite(frequency)
      ? Math.min(86400, Math.max(1, Math.floor(frequency)))
      : DEFAULT_NOTIFICATION_SETTINGS.unreadFrequencySeconds,
    systemNotifications: source.systemNotifications === true,
    keepActive: source.systemNotifications === true && source.keepActive === true
  }
}

export function getNotificationSettings(origin) {
  try {
    return normalizeNotificationSettings(getOjProfileField(origin, 'notifications', null))
  } catch (error) {
    return { ...DEFAULT_NOTIFICATION_SETTINGS }
  }
}

export function saveNotificationSettings(origin, input) {
  if (!origin) throw new Error('m.SelectOjBeforeSavingNotifications')
  const settings = normalizeNotificationSettings(input)
  setOjProfileField(origin, 'notifications', settings)
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(OJ_NOTIFICATION_SETTINGS_EVENT))
  return settings
}

function queueKey(origin) {
  return `${JUDGE_NOTIFICATION_QUEUE_PREFIX}${encodeURIComponent(origin || 'default')}`
}

function readJsonArray(key) {
  try {
    const result = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(result) ? result : []
  } catch (error) {
    return []
  }
}

export function getJudgeNotificationQueue(origin) {
  const key = queueKey(origin)
  let queue = readJsonArray(key)
  if (!queue.length) {
    // Older builds may have mistaken this queue for an OJ-scoped cache and
    // migrated it into localData. Restore it once for in-flight submissions.
    try {
      const localData = getOjProfileField(origin, 'localData', {})
      const migratedQueue = localData && localData[key]
      if (Array.isArray(migratedQueue)) {
        queue = migratedQueue
        localStorage.setItem(key, JSON.stringify(queue))
        const restoredLocalData = { ...localData }
        delete restoredLocalData[key]
        setOjProfileField(origin, 'localData', restoredLocalData)
      }
    } catch (error) {}
  }
  return queue.filter(item => item && (item.submitId || item.clientId))
}

export function createPendingJudgeNotification(origin, problemId) {
  if (!origin) return null
  try {
    const queue = getJudgeNotificationQueue(origin)
    const clientId = `pending-${Date.now()}-${Math.random().toString(36).slice(2)}`
    queue.push({
      clientId,
      submitId: '',
      problemId: String(problemId || ''),
      href: '',
      createdAt: Date.now()
    })
    localStorage.setItem(queueKey(origin), JSON.stringify(queue.slice(-100)))
    return clientId
  } catch (error) {
    return null
  }
}

export function bindPendingJudgeNotification(origin, clientId, submitId) {
  if (!origin || !clientId || !submitId) return false
  try {
    const queue = getJudgeNotificationQueue(origin)
    const entry = queue.find(item => item.clientId === clientId)
    if (!entry) return enqueueJudgeNotification(origin, {
      submitId,
      problemId: '',
      href: `/submission-detail/${encodeURIComponent(submitId)}`
    })
    entry.submitId = String(submitId)
    entry.href = `/submission-detail/${encodeURIComponent(submitId)}`
    delete entry.clientId
    localStorage.setItem(queueKey(origin), JSON.stringify(queue))
    return true
  } catch (error) {
    return false
  }
}

export function removePendingJudgeNotification(origin, clientId) {
  if (!origin || !clientId) return
  try {
    const queue = getJudgeNotificationQueue(origin)
    localStorage.setItem(queueKey(origin), JSON.stringify(queue.filter(item => item.clientId !== clientId)))
  } catch (error) {}
}

export function enqueueJudgeNotification(origin, entry) {
  if (!origin || !entry || !entry.submitId) return false
  try {
    const queue = getJudgeNotificationQueue(origin)
    if (queue.some(item => String(item.submitId) === String(entry.submitId))) return true
    queue.push({
      submitId: String(entry.submitId),
      problemId: String(entry.problemId || ''),
      href: entry.href || `/submission-detail/${encodeURIComponent(entry.submitId)}`,
      createdAt: Date.now()
    })
    localStorage.setItem(queueKey(origin), JSON.stringify(queue.slice(-100)))
    return true
  } catch (error) {
    return false
  }
}

/** Queue a fresh result notification cycle for a submission that is being rejudged. */
export function requeueJudgeNotification(origin, entry) {
  if (!origin || !entry || !entry.submitId) return false
  try {
    const submitId = String(entry.submitId)
    const queue = getJudgeNotificationQueue(origin).filter(item => String(item.submitId) !== submitId)
    queue.push({
      submitId,
      problemId: String(entry.problemId || ''),
      href: entry.href || `/submission-detail/${encodeURIComponent(submitId)}`,
      createdAt: Date.now(),
      cycleId: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      awaitingResult: true
    })
    const sentKey = `${queueKey(origin)}${JUDGE_NOTIFICATION_SENT_SUFFIX}`
    const sent = readJsonArray(sentKey).map(String).filter(id => id !== submitId)
    localStorage.setItem(queueKey(origin), JSON.stringify(queue.slice(-100)))
    localStorage.setItem(sentKey, JSON.stringify(sent))
    return true
  } catch (error) {
    return false
  }
}

export function activateRequeuedJudgeNotification(origin, submitId) {
  if (!origin || !submitId) return false
  try {
    const queue = getJudgeNotificationQueue(origin)
    const entry = queue.find(item => String(item.submitId) === String(submitId))
    if (!entry) return false
    delete entry.awaitingResult
    entry.createdAt = Date.now()
    localStorage.setItem(queueKey(origin), JSON.stringify(queue))
    return true
  } catch (error) {
    return false
  }
}

export function removeJudgeNotification(origin, submitId) {
  try {
    const queue = getJudgeNotificationQueue(origin)
    const nextQueue = queue.filter(item => String(item.submitId) !== String(submitId))
    localStorage.setItem(queueKey(origin), JSON.stringify(nextQueue))
    return nextQueue
  } catch (error) {
    return []
  }
}

function wait(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds))
}

async function withFallbackStorageLock(origin, callback) {
  const key = `${queueKey(origin)}${JUDGE_NOTIFICATION_LOCK_SUFFIX}`
  const token = `${Date.now()}-${Math.random().toString(36).slice(2)}`
  for (let attempt = 0; attempt < 40; attempt += 1) {
    let current = null
    try {
      current = JSON.parse(localStorage.getItem(key) || 'null')
    } catch (error) {}
    if (!current || current.expiresAt < Date.now()) {
      try {
        localStorage.setItem(key, JSON.stringify({ token, expiresAt: Date.now() + 5000 }))
        await wait(40 + Math.floor(Math.random() * 40))
        const confirmed = JSON.parse(localStorage.getItem(key) || 'null')
        if (confirmed && confirmed.token === token) {
          try {
            return await callback()
          } finally {
            const latest = JSON.parse(localStorage.getItem(key) || 'null')
            if (latest && latest.token === token) localStorage.removeItem(key)
          }
        }
      } catch (error) {
        return false
      }
    }
    await wait(40 + Math.floor(Math.random() * 60))
  }
  return false
}

/**
 * Atomically claims a completed queue entry across same-origin windows before it
 * can produce a result notification. Web Locks is used where available, with a
 * short localStorage lease fallback for browsers without it.
 */
export async function claimJudgeNotificationOnce(origin, submitId, expectedCycleId) {
  if (!origin || !submitId) return false
  const claim = () => {
    const id = String(submitId)
    const queue = getJudgeNotificationQueue(origin)
    const entry = queue.find(item => String(item.submitId) === id)
    if (!entry || entry.awaitingResult || (expectedCycleId !== undefined && entry.cycleId !== expectedCycleId)) return false
    const sentKey = `${queueKey(origin)}${JUDGE_NOTIFICATION_SENT_SUFFIX}`
    const sent = readJsonArray(sentKey).map(String)
    if (sent.includes(id)) {
      removeJudgeNotification(origin, id)
      return false
    }
    try {
      localStorage.setItem(sentKey, JSON.stringify(sent.concat(id).slice(-500)))
      removeJudgeNotification(origin, id)
      return true
    } catch (error) {
      return false
    }
  }

  if (typeof navigator !== 'undefined' && navigator.locks && navigator.locks.request) {
    try {
      return await navigator.locks.request(`hoj-judge-notification:${encodeURIComponent(origin)}`, claim)
    } catch (error) {
      return withFallbackStorageLock(origin, claim)
    }
  }
  return withFallbackStorageLock(origin, claim)
}
