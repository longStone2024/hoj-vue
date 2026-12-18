import { getOjProfileField, setOjProfileField } from '@/common/ojProfiles'

export const OJ_SPECIAL_FEATURES_GROUP = 'Zzzsh'
export const OJ_SPECIAL_FEATURES_PROFILE_FIELD = 'ojSpecialFeatures'
export const OJ_SPECIAL_FEATURES_SETTINGS_EVENT = 'hoj-oj-special-features-changed'

export const OJ_SPECIAL_FEATURES = [
  { key: 'cfSession', label: 'cfSession测评' },
  { key: 'problemFavorite', label: '题目收藏' },
  { key: 'aiGuide', label: 'AI引导' },
  { key: 'aiDebug', label: 'AI调试' },
  { key: 'badgeDisplay', label: '徽章展示' },
  { key: 'backgroundImageHost', label: '背景图床' },
  { key: 'publicTrainingLeaderboard', label: '公开训练榜单' },
  { key: 'mentionMe', label: '@我的' },
  { key: 'submissionPageJump', label: '评测列表 API 总页数不可信（禁用 pager）' }
]

function createDefaultFeatures() {
  return OJ_SPECIAL_FEATURES.reduce((features, feature) => {
    features[feature.key] = false
    return features
  }, {})
}

function normalizeFeatures(value) {
  const source = value && typeof value === 'object' ? value : {}
  return OJ_SPECIAL_FEATURES.reduce((features, feature) => {
    features[feature.key] = source[feature.key] === true
    return features
  }, {})
}

/**
 * Return the per-OJ feature flags, grouped by compatibility family.
 * Example: getOjSpecialFeatures(origin).Zzzsh.cfSession
 */
export function getOjSpecialFeatures(origin) {
  try {
    const stored = getOjProfileField(origin, OJ_SPECIAL_FEATURES_PROFILE_FIELD, null)
    const groups = stored && typeof stored === 'object' ? stored : {}
    return {
      [OJ_SPECIAL_FEATURES_GROUP]: normalizeFeatures(groups[OJ_SPECIAL_FEATURES_GROUP])
    }
  } catch (error) {
    return { [OJ_SPECIAL_FEATURES_GROUP]: createDefaultFeatures() }
  }
}

export function saveOjSpecialFeatures(origin, groups) {
  if (!origin) throw new Error('请先选择 OJ 站点后再保存特殊功能配置')
  const value = {
    [OJ_SPECIAL_FEATURES_GROUP]: normalizeFeatures(groups && groups[OJ_SPECIAL_FEATURES_GROUP])
  }
  setOjProfileField(origin, OJ_SPECIAL_FEATURES_PROFILE_FIELD, value)
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(OJ_SPECIAL_FEATURES_SETTINGS_EVENT))
  return value
}

export function isOjSpecialFeatureEnabled(origin, featureKey) {
  const group = getOjSpecialFeatures(origin)[OJ_SPECIAL_FEATURES_GROUP]
  return Object.prototype.hasOwnProperty.call(group, featureKey) && group[featureKey]
}
