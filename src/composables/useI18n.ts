import { computed, ref, watch } from 'vue'
import { messages, type SiteMessages } from '../i18n/messages'
import type { LocaleCode } from '../types'

const STORAGE_LOCALE_KEY = 'mypage:locale'

function readInitialLocale(): LocaleCode {
  if (typeof window === 'undefined') return 'mixed'
  try {
    const saved = window.localStorage.getItem(STORAGE_LOCALE_KEY)
    if (saved === 'mixed' || saved === 'zh-HK') return saved
  } catch {
    // Ignore storage access errors
  }
  return 'mixed'
}

const locale = ref<LocaleCode>(readInitialLocale())

function applyLocaleToDom(nextLocale: LocaleCode): void {
  if (typeof document === 'undefined') return
  document.documentElement.lang = nextLocale === 'zh-HK' ? 'zh-HK' : 'en'
}

applyLocaleToDom(locale.value)

watch(locale, (nextLocale) => {
  applyLocaleToDom(nextLocale)
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_LOCALE_KEY, nextLocale)
    } catch {
      // Ignore storage write errors
    }
  }
})

const currentMessages = computed<SiteMessages>(() => messages[locale.value])

function resolvePath(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, segment) => {
    if (acc && typeof acc === 'object' && segment in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[segment]
    }
    return undefined
  }, obj)
}

function t(key: string): string {
  const localized = resolvePath(messages[locale.value], key)
  if (typeof localized === 'string') return localized
  const fallback = resolvePath(messages.mixed, key)
  if (typeof fallback === 'string') return fallback
  return key
}

function toggleLocale(): void {
  locale.value = locale.value === 'mixed' ? 'zh-HK' : 'mixed'
}

function setLocale(nextLocale: LocaleCode): void {
  locale.value = nextLocale
}

export function useI18n() {
  return {
    locale,
    currentMessages,
    t,
    toggleLocale,
    setLocale,
  }
}
