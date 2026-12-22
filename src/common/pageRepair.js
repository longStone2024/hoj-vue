import { getOjProfileField, setOjProfileField } from '@/common/ojProfiles'

export const PAGE_REPAIR_PROFILE_FIELD = 'pageRepair'
export const PAGE_REPAIR_SETTINGS_EVENT = 'hoj-page-repair-settings-changed'
export const DEFAULT_PAGE_REPAIR_CONFIG = {
  otherPagerJump: false,
  defaultShowTags: false,
  navbarAutoFit: true
}

export function normalizePageRepairConfig(input) {
  const source = input && typeof input === 'object' ? input : {}
  return {
    otherPagerJump: source.otherPagerJump === true,
    defaultShowTags: source.defaultShowTags === true,
    // Treat older saved profiles without this option as enabled by default.
    navbarAutoFit: source.navbarAutoFit !== false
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
  if (!origin) throw new Error('m.SelectOjBeforeSavingPageRepair')
  const config = normalizePageRepairConfig(input)
  setOjProfileField(origin, PAGE_REPAIR_PROFILE_FIELD, config)
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(PAGE_REPAIR_SETTINGS_EVENT))
  return config
}
