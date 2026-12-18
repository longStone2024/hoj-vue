import { getOjProfileField, setOjProfileField } from '@/common/ojProfiles'

export const PAGE_REPAIR_PROFILE_FIELD = 'pageRepair'
export const PAGE_REPAIR_SETTINGS_EVENT = 'hoj-page-repair-settings-changed'
export const DEFAULT_PAGE_REPAIR_CONFIG = {
  submissionJump: false,
  otherPagerJump: false,
  defaultShowTags: false
}

export function normalizePageRepairConfig(input) {
  const source = input && typeof input === 'object' ? input : {}
  return {
    submissionJump: source.submissionJump === true,
    otherPagerJump: source.otherPagerJump === true,
    defaultShowTags: source.defaultShowTags === true
  }
}

export function getPageRepairConfig(origin) {
  try {
    return normalizePageRepairConfig(getOjProfileField(origin, PAGE_REPAIR_PROFILE_FIELD, null))
  } catch (error) {
    return { ...DEFAULT_PAGE_REPAIR_CONFIG }
  }
}

export function savePageRepairConfig(origin, input) {
  if (!origin) throw new Error('请先选择 OJ 站点后再保存页面修复配置')
  const config = normalizePageRepairConfig(input)
  setOjProfileField(origin, PAGE_REPAIR_PROFILE_FIELD, config)
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(PAGE_REPAIR_SETTINGS_EVENT))
  return config
}
