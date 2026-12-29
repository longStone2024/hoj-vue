import { getSelectedOj } from '@/common/oj'
import { isOjSpecialFeatureEnabled } from '@/common/ojSpecialFeatures'

export function isAlgorithmVisualizationEnabled(origin) {
  const ojOrigin = origin === undefined ? getSelectedOj() : origin
  return !!ojOrigin && isOjSpecialFeatureEnabled(ojOrigin, 'algorithmVisualization')
}

export function getVisualizationPayload(response) {
  return response && response.data ? response.data.data : null
}
