import storage from '@/common/storage'
import { getOjProfileField, setOjProfileField } from '@/common/ojProfiles'
import { getSelectedOj } from '@/common/oj'

const LEGACY_QUICK_JUMP_KEY = 'discussion:quick-jump:enabled'
export const DISCUSSION_QUICK_JUMP_EVENT = 'hoj:discussion-quick-jump-changed'

export function getDiscussionQuickJumpEnabled(origin) {
  const targetOrigin = origin === undefined ? getSelectedOj() : origin
  try {
    const saved = getOjProfileField(targetOrigin, 'discussionQuickJump', undefined)
    if (typeof saved === 'boolean') return saved
    // Migrate the earlier globally scoped preference into the selected OJ profile.
    const legacy = storage.get(LEGACY_QUICK_JUMP_KEY)
    if (legacy !== null && legacy !== undefined) {
      const value = legacy === true || legacy === 'true' || legacy === 1 || legacy === '1'
      setOjProfileField(targetOrigin, 'discussionQuickJump', value)
      storage.remove(LEGACY_QUICK_JUMP_KEY)
      return value
    }
    return false
  } catch (error) {
    return false
  }
}

export function setDiscussionQuickJumpEnabled(enabled, origin) {
  const value = !!enabled
  setOjProfileField(origin === undefined ? getSelectedOj() : origin, 'discussionQuickJump', value)
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(DISCUSSION_QUICK_JUMP_EVENT, { detail: value }))
  }
  return value
}
