import { computed, ref, watch } from 'vue'
import { useI18n } from './useI18n'
import { useTheme } from './useTheme'
import type {
  HkoRhrreadResponse,
  HkoWarningCode,
  HkoWarningInfoResponse,
  HkoWarningItem,
  HkoWarnsumMap,
  WarningSignStyle,
} from '../types'

const SIGN_STYLE_KEY = 'mypage:hko-sign-style'
const HKO_API_BASE = 'https://data.weather.gov.hk/weatherAPI/opendata/weather.php'

const FALLBACK_SAMPLE_WARNINGS: HkoWarningItem[] = [
  {
    name: 'Frost Warning',
    code: 'WFROST',
    actionCode: 'ISSUE',
    issueTime: '2020-09-24T11:15:00+08:00',
    updateTime: '2020-09-24T11:15:00+08:00',
  },
  {
    name: 'Very Hot Weather Warning',
    code: 'WHOT',
    actionCode: 'ISSUE',
    issueTime: '2020-09-24T07:00:00+08:00',
    updateTime: '2020-09-24T07:00:00+08:00',
  },
  {
    name: 'Cold Weather Warning',
    code: 'WCOLD',
    actionCode: 'ISSUE',
    issueTime: '2020-09-24T11:15:00+08:00',
    updateTime: '2020-09-24T11:15:00+08:00',
  },
]

function readInitialSignStyle(): WarningSignStyle {
  if (typeof window === 'undefined') return 'morden'
  try {
    const saved = window.localStorage.getItem(SIGN_STYLE_KEY)
    if (saved === 'morden' || saved === 'original') return saved
  } catch {
    // Ignore storage access errors
  }
  return 'morden'
}

const { locale, currentMessages } = useI18n()
const { mode } = useTheme()

const hkTime = ref('--:--:--')
const hkDate = ref('')
const temperature = ref<number | null>(null)
const humidity = ref<number | null>(null)
const stationName = ref('')
const recordTime = ref('')
const weatherIcons = ref<number[]>([])
const warningMessages = ref<string[]>([])
const activeWarnings = ref<HkoWarningItem[]>([])
const warningStatements = ref<Record<string, string[]>>({})
const sampleWarnings = ref<HkoWarningItem[]>([])
const isPreviewSample = ref(false)
const loading = ref(false)
const error = ref<string | null>(null)
const lastUpdated = ref('')
const signStyle = ref<WarningSignStyle>(readInitialSignStyle())

let syncRefCount = 0
let clockTimer: ReturnType<typeof setInterval> | null = null
let weatherTimer: ReturnType<typeof setInterval> | null = null
let abortController: AbortController | null = null

watch(signStyle, (nextStyle) => {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SIGN_STYLE_KEY, nextStyle)
    } catch {
      // Ignore storage write errors
    }
  }
})

function updateHkClock(): void {
  const now = new Date()
  try {
    hkTime.value = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Hong_Kong',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(now)

    const dateLocale = locale.value === 'zh-HK' ? 'zh-HK' : 'en-HK'
    hkDate.value = new Intl.DateTimeFormat(dateLocale, {
      timeZone: 'Asia/Hong_Kong',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      weekday: 'short',
    }).format(now)
  } catch {
    hkTime.value = now.toTimeString().slice(0, 8)
    hkDate.value = now.toDateString()
  }
}

function findHkoReading<T extends { place: string }>(list: T[] | undefined): T | undefined {
  if (!Array.isArray(list) || list.length === 0) return undefined
  return (
    list.find(
      (item) =>
        item.place === 'Hong Kong Observatory' || item.place === '香港天文台',
    ) ?? list[0]
  )
}

async function fetchWeatherData(): Promise<void> {
  if (abortController) {
    abortController.abort()
  }
  const currentController = new AbortController()
  abortController = currentController
  const { signal } = currentController

  loading.value = true
  error.value = null

  const apiLang = locale.value === 'zh-HK' ? 'tc' : 'en'

  try {
    const [rhrRes, warnRes, infoRes] = await Promise.all([
      fetch(`${HKO_API_BASE}?dataType=rhrread&lang=${apiLang}`, { signal }),
      fetch(`${HKO_API_BASE}?dataType=warnsum&lang=${apiLang}`, { signal }),
      fetch(`${HKO_API_BASE}?dataType=warningInfo&lang=${apiLang}`, { signal }).catch(
        () => null,
      ),
    ])

    if (!rhrRes.ok || !warnRes.ok) {
      throw new Error(`HKO API returned ${rhrRes.status}/${warnRes.status}`)
    }

    const rhrData = (await rhrRes.json()) as HkoRhrreadResponse
    const warnData = (await warnRes.json()) as HkoWarnsumMap

    const tempReading = findHkoReading(rhrData.temperature?.data)
    const humReading = findHkoReading(rhrData.humidity?.data)

    temperature.value = typeof tempReading?.value === 'number' ? tempReading.value : null
    humidity.value = typeof humReading?.value === 'number' ? humReading.value : null
    stationName.value = tempReading?.place ?? currentMessages.value.hk.stationName
    recordTime.value = rhrData.temperature?.recordTime ?? rhrData.updateTime ?? ''
    weatherIcons.value = Array.isArray(rhrData.icon) ? rhrData.icon : []

    warningMessages.value = Array.isArray(rhrData.warningMessage)
      ? rhrData.warningMessage.filter((msg) => typeof msg === 'string' && msg.trim().length > 0)
      : typeof rhrData.warningMessage === 'string' && rhrData.warningMessage.trim().length > 0
        ? [rhrData.warningMessage.trim()]
        : []

    activeWarnings.value =
      warnData && typeof warnData === 'object'
        ? Object.values(warnData).filter(
            (item): item is HkoWarningItem =>
              Boolean(item && typeof item.code === 'string' && item.code.trim() && item.actionCode !== 'CANCEL'),
          )
        : []

    const statements: Record<string, string[]> = {}
    if (infoRes && infoRes.ok) {
      try {
        const infoData = (await infoRes.json()) as HkoWarningInfoResponse
        if (Array.isArray(infoData?.details)) {
          for (const detail of infoData.details) {
            if (Array.isArray(detail.contents) && detail.contents.length > 0) {
              if (detail.subtype) {
                statements[detail.subtype] = detail.contents
              }
              if (detail.warningStatementCode) {
                statements[detail.warningStatementCode] = detail.contents
              }
            }
          }
        }
      } catch {
        // Non-fatal warningInfo parse failure
      }
    }
    warningStatements.value = statements
    lastUpdated.value = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  } catch (err) {
    const isAbortError =
      (err instanceof DOMException && err.name === 'AbortError') ||
      (typeof err === 'object' &&
        err !== null &&
        'name' in err &&
        (err as { name?: string }).name === 'AbortError')
    if (isAbortError || abortController !== currentController) {
      return
    }
    error.value = err instanceof Error ? err.message : 'HKO fetch failed'
  } finally {
    if (abortController === currentController) {
      loading.value = false
      abortController = null
    }
  }
}

watch(locale, () => {
  updateHkClock()
  if (syncRefCount > 0) {
    void fetchWeatherData()
  }
})

function startHkoSync(): void {
  syncRefCount += 1
  if (syncRefCount > 1) return

  updateHkClock()
  clockTimer = setInterval(updateHkClock, 1000)

  void fetchWeatherData()
  weatherTimer = setInterval(() => {
    void fetchWeatherData()
  }, 5 * 60 * 1000)
}

function stopHkoSync(): void {
  if (syncRefCount > 0) {
    syncRefCount -= 1
  }
  if (syncRefCount > 0) return

  if (clockTimer) {
    clearInterval(clockTimer)
    clockTimer = null
  }
  if (weatherTimer) {
    clearInterval(weatherTimer)
    weatherTimer = null
  }
  if (abortController) {
    abortController.abort()
    abortController = null
  }
}

function toggleSignStyle(): void {
  signStyle.value = signStyle.value === 'morden' ? 'original' : 'morden'
}

function setSignStyle(nextStyle: WarningSignStyle): void {
  signStyle.value = nextStyle
}

function getWarningSignUrl(code: string): string {
  const cleanCode = code.trim()
  if (signStyle.value === 'original') {
    return `./data/warning_sign/original/${cleanCode}.gif`
  }
  const folderMode = mode.value === 'light' ? 'light' : 'dark'
  return `./data/warning_sign/morden/${folderMode}/${cleanCode}.png`
}

function getWarningTitle(item: HkoWarningItem): string {
  if (isPreviewSample.value) {
    const localized = currentMessages.value.hk.warnings[item.code as HkoWarningCode]
    if (localized?.name) return localized.name
  }
  return item.name || currentMessages.value.hk.warnings[item.code as HkoWarningCode]?.name || item.code
}

function getWarningDescription(item: HkoWarningItem): string {
  if (Array.isArray(item.contents) && item.contents.length > 0) {
    return item.contents.join(' ')
  }
  if (!isPreviewSample.value) {
    const byCode = warningStatements.value[item.code]
    if (byCode && byCode.length > 0) return byCode.join(' ')
    if (item.subtype && warningStatements.value[item.subtype]?.length) {
      return warningStatements.value[item.subtype].join(' ')
    }
  }
  const fallback = currentMessages.value.hk.warnings[item.code as HkoWarningCode]
  if (fallback?.description) return fallback.description
  return item.name || item.code
}

async function togglePreviewSample(): Promise<void> {
  if (isPreviewSample.value) {
    isPreviewSample.value = false
    return
  }

  if (sampleWarnings.value.length === 0) {
    try {
      const res = await fetch('./data/testing_data.json', { cache: 'no-cache' })
      if (res.ok) {
        const json = (await res.json()) as HkoWarnsumMap
        const parsed = Object.values(json).filter(
          (item): item is HkoWarningItem => Boolean(item && item.code),
        )
        sampleWarnings.value = parsed.length > 0 ? parsed : FALLBACK_SAMPLE_WARNINGS
      } else {
        sampleWarnings.value = FALLBACK_SAMPLE_WARNINGS
      }
    } catch {
      sampleWarnings.value = FALLBACK_SAMPLE_WARNINGS
    }
  }

  isPreviewSample.value = true
}

const displayedWarnings = computed(() =>
  isPreviewSample.value ? sampleWarnings.value : activeWarnings.value,
)

export function useHkoWeather() {
  return {
    hkTime,
    hkDate,
    temperature,
    humidity,
    stationName,
    recordTime,
    weatherIcons,
    warningMessages,
    activeWarnings,
    displayedWarnings,
    isPreviewSample,
    loading,
    error,
    lastUpdated,
    signStyle,
    startHkoSync,
    stopHkoSync,
    fetchWeatherData,
    toggleSignStyle,
    setSignStyle,
    getWarningSignUrl,
    getWarningTitle,
    getWarningDescription,
    togglePreviewSample,
  }
}
