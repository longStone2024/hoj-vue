import { getOjProfileField, setOjProfileField } from '@/common/ojProfiles'

export const OJ_SPECIAL_FEATURES_GROUP = 'Zzzsh'
export const OJ_SPECIAL_FEATURES_PROFILE_FIELD = 'ojSpecialFeatures'
export const OJ_SPECIAL_FEATURES_SETTINGS_EVENT = 'hoj-oj-special-features-changed'

export const OJ_SPECIAL_FEATURES = [
  { key: 'cfSession', labelKey: 'Feature_CfSession' },
  { key: 'problemFavorite', labelKey: 'Feature_ProblemFavorite' },
  { key: 'aiGuide', labelKey: 'Feature_AiGuide' },
  { key: 'aiDebug', labelKey: 'Feature_AiDebug' },
  { key: 'badgeDisplay', labelKey: 'Feature_BadgeDisplay' },
  { key: 'publicTrainingLeaderboard', labelKey: 'Feature_PublicTrainingLeaderboard' },
  { key: 'mentionMe', labelKey: 'Mention_Me' },
  { key: 'submissionPageJump', labelKey: 'Feature_SubmissionPaginationFix' },
  { key: 'attemptedProblems', labelKey: 'Feature_AttemptedProblems' },
  { key: 'oiCompetition', labelKey: 'Feature_OICompetition' },
  { key: 'algorithmLearning', labelKey: 'Feature_AlgorithmLearning' },
  { key: 'algorithmVisualization', labelKey: 'Feature_AlgorithmVisualization' },
  { key: 'networkClipboard', labelKey: 'Feature_NetworkClipboard' },
  { key: 'zzzshUiDesign', labelKey: 'Feature_ZzzshUiDesign', descriptionKey: 'Feature_ZzzshUiDesignDesc' }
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
export function normalizeOjSpecialFeatures(value) {
  const groups = value && typeof value === 'object' ? value : {}
  return { [OJ_SPECIAL_FEATURES_GROUP]: normalizeFeatures(groups[OJ_SPECIAL_FEATURES_GROUP]) }
}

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
  if (!origin) throw new Error('m.SelectOjBeforeSavingSpecialFeatures')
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
